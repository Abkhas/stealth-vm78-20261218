# THE LANTERN FESTIVAL

![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)
![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm78-20261218/rank.svg)
![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm78-20261218/reward.svg)

Entry for [best stealth game](https://make.fun/c/best-stealth-game-20261216-1200) on make.fun.

**GUARDS SEE ONLY A LIT LANTERN. CARRY IT DARK.** You are a thief in a
lantern festival at dusk, one more coat in the crowd — until you light
your lantern. Lit, the street map shows: medal stalls, the pearl gate,
the way east. Lit, every warden cone can find you, and SEEN climbs
46%/s to caught. Snuff it and the crowd takes you back: dark among
coats, a cone can wash straight over you while SEEN cools 26%/s —
a near miss at 82% is 30% two seconds later. Running dark is heard
within 150px, never seen: it turns heads and starts searches, but
sound alone cannot catch you.

Four named wardens — YARA (head lamplighter, turns 3.2s, forgets 9s),
BOREK (4.1s/7s), SENNA (2.7s/12s), TAM (3.6s/8s) — patrol one giant
festival street of stalls, string lights and layered crowd. YARA
remembers the last stall where your light showed and searches there
first: light once, then be crowd somewhere else.

The decision: **bank $320 unseen** at the west stall, or **carry the
Festival Pearl $660** dark to the dawn gate — caught lit pays $0,
lose all. A decoy lantern (-$40) turns every gaze to its light for
4 seconds; the bell rope (-$45) swings every cone east; relighting
costs -$15; dawn costs -$2/s; dashing lit through cones you did not
read is negative-EV (-$318).

352 streets (22 wings x 16) · 1,408 wardens · 1,056 medals · 24 stalls
per street · bot proof 352/352: dark-in-crowd safe everywhere,
lit-in-cone caught everywhere, memory searches the last lit stall,
running dark heard-not-caught (`node tools/verify.mjs`).

Play: open `game/index.html`. WASD/arrows move, L light/snuff,
Shift run, 1 bank, 2 decoy, 3 bell, 4 carry, N next street, R retry.
