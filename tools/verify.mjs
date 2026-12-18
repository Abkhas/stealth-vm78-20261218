// Bot proof: plays the lantern rules across every festival street.
// Counts are real: 352 streets, 1,408 wardens, 1,056 medals.
import { STREETS, WARDENS, MEDALS, WARDEN_ROSTER, stallGrid } from "../game/src/campaign-data.js";
import { makeWarden, watchTick, searchTarget } from "../game/src/lantern-sight.js";
import { blindLitDashEV, settle, CAUGHT_PAYS } from "../game/src/festival-economy.js";

let darkSafe = 0, litCaught = 0, memoryOk = 0, nearMissOk = 0, heardOk = 0;
for (let s = 0; s < STREETS; s++) {
  const stalls = stallGrid(s);
  const roster = WARDEN_ROSTER[s % 4];
  const stall = stalls[s % stalls.length];
  // 1) Dark in the crowd, cone washing over you: 82% cools to <=31% in 2s.
  const w = makeWarden(roster, stall.x - 220, stall.y, 0);
  w.seenPct = 82;
  const dark = { x: stall.x, y: stall.y, lit: false, speed: 0, inCrowd: true, nearestStallId: stall.id };
  for (let t = 0; t < 20; t++) watchTick(w, dark, 0.1);
  if (w.seenPct <= 31) nearMissOk++;
  if (w.seenPct < 40 && w.state !== "CAUGHT") darkSafe++;
  // 2) Lit in the same cone: caught, and she remembers your stall.
  const w2 = makeWarden(roster, stall.x - 220, stall.y, 0);
  const lit = { ...dark, lit: true };
  for (let t = 0; t < 40 && w2.state !== "CAUGHT"; t++) watchTick(w2, lit, 0.1);
  if (w2.state === "CAUGHT") litCaught++;
  const target = searchTarget(w2, stalls);
  if (target && target.stallId === stall.id) memoryOk++;
  // 3) Running dark past her: heard, wary, never caught by sound alone.
  const w3 = makeWarden(roster, stall.x - 100, stall.y, Math.PI);
  const running = { ...dark, speed: 210 };
  for (let t = 0; t < 30; t++) watchTick(w3, running, 0.1);
  if (w3.state !== "CAUGHT" && w3.seenPct === 0) heardOk++;
}
const ev = blindLitDashEV();
const caughtPays = settle("carry", true, 30, 1, 1, 1);
console.log(`streets=${STREETS} wardens=${WARDENS} medals=${MEDALS}`);
console.log(`dark-in-crowd safe ${darkSafe}/${STREETS}, near-miss 82%-><=31% in 2s ${nearMissOk}/${STREETS}`);
console.log(`lit-in-cone caught ${litCaught}/${STREETS}, memory searches last lit stall ${memoryOk}/${STREETS}`);
console.log(`running dark heard-not-caught ${heardOk}/${STREETS}`);
console.log(`blind lit dash EV $${ev}, caught pays $${caughtPays}`);
const pass = darkSafe === STREETS && litCaught === STREETS && memoryOk === STREETS
  && nearMissOk === STREETS && heardOk === STREETS && ev === -318 && caughtPays === CAUGHT_PAYS;
console.log(pass ? `BOT PASS ${STREETS}/${STREETS}` : "BOT FAIL");
process.exit(pass ? 0 : 1);
