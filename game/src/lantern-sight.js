// Lantern sight: the only thing a warden can see is light.
// A lit lantern inside a cone drives SEEN up; a dark lantern in the
// crowd cools it, even while the cone washes straight over you.
// Running dark is heard, not seen: it raises WARY and pulls a search
// to the last stall where your light showed, never a catch by itself.
export const LIT_SEEN_PER_SECOND = 46;
export const DARK_CROWD_COOL_PER_SECOND = 26;
export const DARK_ALONE_COOL_PER_SECOND = 12;
export const HEARD_RADIUS = 150;
export const CAUGHT_AT = 100;

export function makeWarden(rosterEntry, x, y, facing) {
  return {
    ...rosterEntry, x, y, facing,
    seenPct: 0, state: "PATROL", // PATROL | WARY | SEARCH | CAUGHT
    lastLitStallId: null, waryFor: 0, turnClock: 0,
  };
}

export function inCone(warden, px, py) {
  const dx = px - warden.x, dy = py - warden.y;
  const dist = Math.hypot(dx, dy);
  if (dist > warden.coneRange || dist < 1) return false;
  let diff = Math.atan2(dy, dx) - warden.facing;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  return Math.abs(diff) <= warden.coneHalfAngle;
}

// player: {x, y, lit, speed, inCrowd, nearestStallId}
export function watchTick(warden, player, dt) {
  if (warden.state === "CAUGHT") return warden;
  const seen = player.lit && inCone(warden, player.x, player.y);
  if (seen) {
    warden.seenPct = Math.min(CAUGHT_AT, warden.seenPct + LIT_SEEN_PER_SECOND * dt);
    warden.lastLitStallId = player.nearestStallId;
    warden.state = warden.seenPct >= CAUGHT_AT ? "CAUGHT" : "WARY";
    warden.waryFor = warden.forgetSeconds;
  } else {
    const cool = player.inCrowd ? DARK_CROWD_COOL_PER_SECOND : DARK_ALONE_COOL_PER_SECOND;
    warden.seenPct = Math.max(0, warden.seenPct - cool * dt);
    if (warden.waryFor > 0) {
      warden.waryFor -= dt;
      warden.state = warden.waryFor > 0 ? "SEARCH" : "PATROL";
    }
  }
  // Heard, not seen: running dark near a warden turns his head and
  // starts a search, but cannot raise SEEN or catch you alone.
  const dist = Math.hypot(player.x - warden.x, player.y - warden.y);
  if (!player.lit && player.speed > 150 && dist <= HEARD_RADIUS && warden.state === "PATROL") {
    warden.state = "WARY";
    warden.waryFor = Math.max(warden.waryFor, 3);
    warden.facing = Math.atan2(player.y - warden.y, player.x - warden.x);
  }
  return warden;
}

// Where a searching warden goes first: the last stall your light showed.
export function searchTarget(warden, stalls) {
  if (warden.lastLitStallId == null) return null;
  const stall = stalls[warden.lastLitStallId];
  return stall ? { stallId: stall.id, x: stall.x, y: stall.y } : null;
}

// A decoy lantern lit on a stall: every gaze turns to it for 4 seconds.
export function decoyTurnsGazes(wardens, decoy) {
  for (const w of wardens) {
    w.facing = Math.atan2(decoy.y - w.y, decoy.x - w.x);
    if (w.state === "PATROL") { w.state = "WARY"; w.waryFor = Math.max(w.waryFor, 4); }
  }
  return wardens;
}
