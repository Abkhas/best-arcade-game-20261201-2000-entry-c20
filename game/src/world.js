// VOID MIRROR — world: the field for wave 10: planets, rocks, shards, flares.
// Deterministic layout from one seed, so the same wave always looks the same
// and the shots freeze the same field the sim plays.
import { PLANETS, BOSS, FLARE_COUNT, FLARE_WARN_S } from './config.js';
import { lcg } from './physics.js';

/** The wave-10 field: 12 rocks, 18 shards, 2 flares, boss on his throne. */
export function buildWorld(seed = 1021) {
  const rand = lcg(seed);
  const rocks = [];
  for (let i = 0; i < 12; i++) {
    rocks.push({
      x: Math.round(120 + rand() * 1040),
      y: Math.round(150 + rand() * 420),
      r: 10 + Math.round(rand() * 12),
      vx: (rand() - 0.5) * 1.6,
      vy: (rand() - 0.5) * 1.2,
    });
  }
  const shards = [];
  for (let i = 0; i < 18; i++) {
    shards.push({
      x: Math.round(140 + rand() * 1000),
      y: Math.round(160 + rand() * 400),
      taken: false,
    });
  }
  const flares = [];
  for (let i = 0; i < FLARE_COUNT; i++) {
    flares.push({ x: Math.round(300 + rand() * 680), y: 60, warnS: FLARE_WARN_S - i * 2, incoming: true });
  }
  return { planets: PLANETS, boss: BOSS, rocks, shards, flares, seed };
}

/** One frame of the world: rocks drift, flares count down, shards wait. */
export function stepWorld(w, dt = 1) {
  for (const r of w.rocks) {
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    if (r.x < 40 || r.x > 1240) r.vx *= -1;
    if (r.y < 120 || r.y > 660) r.vy *= -1;
  }
  for (const f of w.flares) {
    if (f.incoming) f.warnS -= dt / 60;
  }
  return w;
}

/** Rocks close enough to hit the comet (within rock radius + 12). */
export function rocksNearComet(w, x, y) {
  return w.rocks.filter((r) => Math.hypot(r.x - x, r.y - y) < r.r + 12);
}

/** Shards close enough to collect (within 18px). */
export function shardsNearComet(w, x, y) {
  return w.shards.filter((sh) => !sh.taken && Math.hypot(sh.x - x, sh.y - y) < 18);
}
