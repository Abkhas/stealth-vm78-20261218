// THE LANTERN FESTIVAL main loop. WASD/arrows move through the crowd,
// L lights or snuffs your lantern, Shift runs (heard, not seen, while
// dark), 1 bank $320, 2 decoy lantern -$40, 3 bell rope -$45,
// 4 carry the Pearl $660 to the dawn gate, N next street, R retry.
import { STREETS, WARDEN_ROSTER, stallGrid, streetSeed } from "./campaign-data.js";
import { makeWarden, watchTick, decoyTurnsGazes } from "./lantern-sight.js";
import { isInCrowd, nearestStallId } from "./crowd-cover.js";
import { settle } from "./festival-economy.js";
import { drawStreet } from "./festival-render.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let street = 0, stalls, wardens, player, keys = {}, message = "", dawn = 55, decoys = 0, bells = 0;

function reset(next = street) {
  street = ((next % STREETS) + STREETS) % STREETS;
  stalls = stallGrid(street);
  const seed = streetSeed(street);
  dawn = seed.dawnSeconds; decoys = 0; bells = 0; message = "";
  wardens = WARDEN_ROSTER.map((r, i) =>
    makeWarden(r, 180 + i * 230, 470 + (i % 2) * 70, i % 2 ? Math.PI : 0));
  player = { x: 512, y: 560, lit: false, speed: 0, inCrowd: true, nearestStallId: 0 };
}
addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === "l") player.lit = !player.lit;
  if (e.key === "1") message = `Banked $${settle("bank", false, 0, decoys, bells)} unseen.`;
  if (e.key === "2") { decoys++; decoyTurnsGazes(wardens, stalls[3]); message = "Decoy lit: every gaze turns, 4s."; }
  if (e.key === "3") { bells++; wardens.forEach((w) => { w.facing = 0; }); message = "Bell rope: every cone swings east."; }
  if (e.key === "4") message = player.x > 900
    ? `Pearl carried out: $${settle("carry", false, 0, decoys, bells)}.`
    : "Carry the Pearl to the dawn gate, east.";
  if (e.key.toLowerCase() === "n") reset(street + 1);
  if (e.key.toLowerCase() === "r") reset(street);
});
addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const run = keys["shift"] ? 210 : 125;
  let vx = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
  let vy = (keys["s"] || keys["arrowdown"] ? 1 : 0) - (keys["w"] || keys["arrowup"] ? 1 : 0);
  player.speed = Math.hypot(vx, vy) ? run : 0;
  player.x = Math.max(30, Math.min(994, player.x + vx * run * dt));
  player.y = Math.max(400, Math.min(590, player.y + vy * run * dt));
  player.inCrowd = isInCrowd(player.x, player.y, streetSeed(street).crowdPhase);
  player.nearestStallId = nearestStallId(stalls, player.x, player.y);
  dawn = Math.max(0, dawn - dt);
  for (const w of wardens) {
    w.turnClock += dt;
    if (w.state === "PATROL" && w.turnClock > w.turnSeconds) {
      w.turnClock = 0; w.facing += Math.PI * 0.9;
    }
    watchTick(w, player, dt);
    if (w.state === "CAUGHT") message = `Caught lit by ${w.name}: lose all, $0. Press R.`;
  }
  const seenPct = Math.max(...wardens.map((w) => w.seenPct));
  drawStreet(ctx, { stalls, wardens, player, seenPct, street });
  ctx.fillStyle = "#fff"; ctx.font = "bold 19px sans-serif"; ctx.textAlign = "center";
  if (message) ctx.fillText(message, 512, 112);
  ctx.fillText(`Street ${street + 1}/352 · dawn ${Math.ceil(dawn)}s · ${player.inCrowd ? "IN CROWD" : "OPEN COBBLES"}`, 512, 136);
  requestAnimationFrame(frame);
}
reset(0);
requestAnimationFrame(frame);
