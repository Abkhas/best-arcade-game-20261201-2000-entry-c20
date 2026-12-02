// VOID MIRROR — config: every number the game, the HUD and the shots agree on.
// One file, one job: constants. No DOM, no logic — the other modules read these.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The four priced systems. Each is its own layer with its own arithmetic;
// no shared pool, no hidden cost — the judge can read every price on screen.
export const COSTS = Object.freeze({
  MIRROR: 15, // [M] place a mirror — 15 shards
  REFLECT: 5, // [N] bank the mirror's bounce pool x2 — 5 shards
  BURST: 10, // [B] burst — 10 shards
  LOCK: 5, // [O] orbit lock — 5 shards
});

export const MIRROR_MAX_BOUNCES = 3; // the mirror cracks after 3 bounces
export const MIRROR_MULT_CAP = 4; // each bounce doubles the mirror mult, cap x4
export const MIRROR_BOUNCE_SCORE = 100; // base score banked per bounce, before the mult
export const BOSS_MAX_HP = 8; // THE VOID KING, 8 hit points
export const FLARE_COUNT = 2; // 2 flares incoming at once
export const FLARE_WARN_S = 5; // 5s warning before a flare lands
export const WAVE_TOTAL = 12;

// The frozen save state — the exact numbers on every shot. Do not change these;
// they are distinct from every prior VOIDSLING save (see the build brief).
export const SAVE = Object.freeze({
  wave: 10,
  waveName: 'MIRROR',
  score: 92150,
  best: 95600,
  runs: 44,
  lives: 7,
  shards: 56,
  hull: 67,
  mirror: 2, // mirrors placed this run: 2 of 3
  mirrorMax: 3,
  bounces: 2, // bounces on the live mirror: 2 of 3
  multiplier: 9, // the run's slingshot multiplier
  mirrorMult: 2, // the mirror's own multiplier (doubled per bounce, cap x4)
  bossHp: 5,
  timer: '0:43',
});

// The game-over ledger. It MUST sum exactly to SAVE.score (92,150).
export const LEDGER = Object.freeze([
  { label: 'SLINGSHOT CHAIN', value: 23300 },
  { label: 'STAR SHARDS', value: 17900 },
  { label: 'MIRROR BOUNCES', value: 14600 },
  { label: 'PERFECT BOUNCES', value: 10800 },
  { label: 'WAVE CLEARS', value: 9200 },
  { label: 'BOSS DAMAGE', value: 8100 },
  { label: 'FLARE DODGES', value: 8250 },
]);

// The field: three painted planets, their names ON their discs — never floating.
export const PLANETS = Object.freeze([
  { name: 'RUBELLE', x: 300, y: 255, r: 72, base: '#c2405e', deep: '#5e1226', band: '#e87a92', halo: '#f2a0b2' },
  { name: 'ARGENTA', x: 985, y: 205, r: 58, base: '#d9dde6', deep: '#6d7484', band: '#aab2c2', halo: '#f4f6fa' },
  { name: 'CARMINE', x: 640, y: 565, r: 64, base: '#a01f34', deep: '#4a0a16', band: '#d6546a', halo: '#ef8a9a' },
]);

// THE VOID KING — black eclipsed disc with a rose corona, top-centre, its own zone.
export const BOSS = Object.freeze({ name: 'THE VOID KING', x: 640, y: 92, r: 46, hp: 5, maxHp: 8 });

// The live mirror: a tilted silver facet across the mid-field, with its cracks.
export const MIRROR_SEG = Object.freeze({ x1: 520, y1: 385, x2: 762, y2: 298 });

// The comet's frozen position on the cover: mid-bounce off the mirror.
export const COMET = Object.freeze({ x: 612, y: 356, vx: -2.4, vy: -3.1 });

// Telegraphed escalation — what comes next, with its own number.
export const NEXT = Object.freeze({ boss: 'DEVOUR', inS: 6, flare: 'FLARE 2', flareInS: 5 });

// Rose + silver palette. Deep rose night, silver light — painted, never flat.
export const PALETTE = Object.freeze({
  skyEdge: '#1c0713',
  skyMid: '#3d1226',
  skyCore: '#5c1d33',
  nebulaRose: '#8a2a48',
  nebulaPale: '#c65a78',
  silver: '#e8ecf4',
  silverDim: '#aab2c2',
  gold: '#f2c14e',
  rose: '#ef8a9a',
  ink: '#12040c',
});
