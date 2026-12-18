// Crowd cover: the festival crowd is the hiding place. Dark among
// coats, you cool fast; dark alone on open cobbles, you cool slowly
// and your footsteps carry. Lit anywhere, you are a beacon.
export function crowdDensityAt(x, y, phase) {
  const eddy = Math.sin(x / 140 + phase) + Math.cos(y / 90 - phase);
  const stallRow = Math.max(0, 1 - Math.abs(((y - 300) % 108 + 108) % 108 - 54) / 54);
  return Math.max(0, Math.min(1, 0.45 + eddy * 0.22 + stallRow * 0.25));
}

export function isInCrowd(x, y, phase) {
  return crowdDensityAt(x, y, phase) >= 0.5;
}

// What the street map shows depends on your light: lit, every medal
// stall and the pearl gate are marked; dark, the map fades to memory.
export function mapVisibility(lit, secondsSinceLit) {
  if (lit) return 1;
  return Math.max(0.15, 1 - secondsSinceLit / 12);
}

export function nearestStallId(stalls, x, y) {
  let best = null, bestDist = Infinity;
  for (const s of stalls) {
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < bestDist) { bestDist = d; best = s.id; }
  }
  return best;
}
