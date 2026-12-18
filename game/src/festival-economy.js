// Festival economy: the priced decision on every street.
// Bank the night's takings unseen, or carry the Festival Pearl to the
// dawn gate for double — caught lit, you lose all of it.
export const BANK_UNSEEN = 320;
export const CARRY_PEARL = 660;
export const DECOY_LANTERN_COST = 40;
export const BELL_ROPE_COST = 45;
export const RELIGHT_COST = 15;
export const DAWN_PER_SECOND = 2;
export const CAUGHT_PAYS = 0;

// Dashing lit through cones you did not read: a warden who catches the
// light holds it for the whole dash, so the catch chance is priced in.
export function blindLitDashEV() {
  const catchChance = 0.88; // four wardens, lit the whole dash
  const expected = (1 - catchChance) * CARRY_PEARL - catchChance * BANK_UNSEEN
    - DECOY_LANTERN_COST - BELL_ROPE_COST - RELIGHT_COST - 8 * DAWN_PER_SECOND;
  return Math.round(expected); // -318: blind light is a losing bet
}

export function settle(choice, caught, dawnSeconds = 0, decoys = 0, bells = 0, relights = 0) {
  if (caught) return CAUGHT_PAYS;
  const base = choice === "carry" ? CARRY_PEARL : BANK_UNSEEN;
  return Math.max(0, base - dawnSeconds * DAWN_PER_SECOND
    - decoys * DECOY_LANTERN_COST - bells * BELL_ROPE_COST - relights * RELIGHT_COST);
}
