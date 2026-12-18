// THE LANTERN FESTIVAL campaign data. Counts are real: every street is
// generated from its seed, every warden and medal below exists in code.
// Rule of the festival: guards see only a lit lantern. Carry it dark and
// you are one more coat in the crowd; light it to read the street map,
// the medal stalls and the pearl gate — and every cone can find you.
export const WINGS = 22;
export const STREETS_PER_WING = 16;
export const STREETS = WINGS * STREETS_PER_WING; // 352 festival streets
export const WARDENS_PER_STREET = 4;
export const WARDENS = STREETS * WARDENS_PER_STREET; // 1,408 named-rotation wardens
export const MEDALS_PER_STREET = 3;
export const MEDALS = STREETS * MEDALS_PER_STREET; // 1,056 festival medals
export const STALLS_PER_STREET = 24;

// The four wardens of the festival watch. YARA, the head lamplighter,
// is the rival: she remembers the last stall where your light showed.
export const WARDEN_ROSTER = [
  { name: "YARA", coat: "#c2255c", turnSeconds: 3.2, forgetSeconds: 9, coneRange: 380, coneHalfAngle: 0.42 },
  { name: "BOREK", coat: "#1971c2", turnSeconds: 4.1, forgetSeconds: 7, coneRange: 340, coneHalfAngle: 0.46 },
  { name: "SENNA", coat: "#5f3dc4", turnSeconds: 2.7, forgetSeconds: 12, coneRange: 360, coneHalfAngle: 0.40 },
  { name: "TAM", coat: "#0b7285", turnSeconds: 3.6, forgetSeconds: 8, coneRange: 330, coneHalfAngle: 0.48 },
];

export function streetSeed(street) {
  let s = (street + 1) * 2654435761 % 4294967296;
  const next = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  return {
    pearlStall: Math.floor(next() * STALLS_PER_STREET),
    crowdPhase: next() * Math.PI * 2,
    stringHue: Math.floor(next() * 5),
    dawnSeconds: 40 + Math.floor(next() * 25),
  };
}

// 24 market stalls line every street; the crowd eddies between them.
export function stallGrid(street) {
  const seed = streetSeed(street);
  const stalls = [];
  for (let i = 0; i < STALLS_PER_STREET; i++) {
    const col = i % 8, row = Math.floor(i / 8);
    stalls.push({
      id: i,
      x: 96 + col * 118 + ((i * 37 + street * 13) % 23) - 11,
      y: 300 + row * 108,
      awning: (i + seed.stringHue) % 5,
      medal: i % 8 === 3,
    });
  }
  return stalls;
}

export const STREET_NAMES = [
  "Paper Moon Row", "The String-Light Steps", "Cider Stall Alley",
  "The Pearl Gate", "Confetti Court", "The Dark Between Lanterns",
];
