// VOID MIRROR — state: the run state and the four priced actions.
// Pure logic, no DOM. Every action returns { ok, reason } so the sim and the
// HUD can say exactly why a press did nothing — a clear reason for every death
// and every refusal is criterion 3.
import {
  SAVE, COSTS, MIRROR_MAX_BOUNCES, MIRROR_MULT_CAP, MIRROR_BOUNCE_SCORE,
  BOSS_MAX_HP, FLARE_COUNT, FLARE_WARN_S,
} from './config.js';

/** A fresh run state, seeded from the frozen save. Overrides are for tests. */
export function createState(overrides = {}) {
  const s = {
    wave: SAVE.wave,
    waveName: SAVE.waveName,
    score: SAVE.score,
    best: SAVE.best,
    runs: SAVE.runs,
    lives: SAVE.lives,
    shards: SAVE.shards,
    hull: SAVE.hull,
    mirror: SAVE.mirror,
    mirrorMax: SAVE.mirrorMax,
    bounces: SAVE.bounces,
    multiplier: SAVE.multiplier,
    mirrorMult: SAVE.mirrorMult,
    bossHp: SAVE.bossHp,
    timerS: 43,
    // Live-mirror layer (separate from the run layer above).
    mirrorPlaced: true, // the frozen frame is mid-mirror: placed, 2 bounces in
    mirrorCracks: 2, // one crack per bounce so far
    bouncePool: 14600, // bounce earnings so far, unbanked — REFLECT banks it x2
    locked: false,
    lockFrames: 0,
    frames: 0,
    over: false,
    death: '',
    flares: FLARE_COUNT,
    flareWarnS: FLARE_WARN_S,
  };
  return Object.assign(s, overrides);
}

/** [M] MIRROR — place a mirror for 15 shards. One mirror at a time. */
export function placeMirror(s) {
  if (s.mirrorPlaced) return { ok: false, reason: 'MIRROR ALREADY PLACED' };
  if (s.shards < COSTS.MIRROR) return { ok: false, reason: 'NEED 15 SHARDS' };
  if (s.mirror >= s.mirrorMax) return { ok: false, reason: 'NO MIRRORS LEFT' };
  s.shards -= COSTS.MIRROR;
  s.mirror += 1;
  s.mirrorPlaced = true;
  s.bounces = 0;
  s.mirrorCracks = 0;
  s.mirrorMult = 1;
  s.bouncePool = 0;
  return { ok: true, reason: 'MIRROR PLACED' };
}

/** One bounce off the mirror: the mirror mult doubles (cap x4), the pool grows.
 * The third bounce shatters the mirror and the unbanked pool is LOST — that is
 * the risk REFLECT exists to answer. */
export function bounce(s) {
  if (!s.mirrorPlaced) return { ok: false, reason: 'NO MIRROR' };
  if (s.bounces >= MIRROR_MAX_BOUNCES) return { ok: false, reason: 'MIRROR GONE' };
  s.bounces += 1;
  s.mirrorCracks += 1;
  s.mirrorMult = Math.min(s.mirrorMult * 2, MIRROR_MULT_CAP);
  s.bouncePool += MIRROR_BOUNCE_SCORE * s.mirrorMult;
  if (s.bounces >= MIRROR_MAX_BOUNCES) {
    s.mirrorPlaced = false;
    s.bouncePool = 0; // shattered before banking — the pool is lost
    return { ok: true, reason: 'MIRROR SHATTERED — POOL LOST' };
  }
  return { ok: true, reason: `BOUNCE ${s.bounces}/${MIRROR_MAX_BOUNCES} — MIRROR x${s.mirrorMult}` };
}

/** [N] REFLECT — bank the bounce pool x2 for 5 shards. The mirror stays. */
export function reflect(s) {
  if (!s.mirrorPlaced) return { ok: false, reason: 'NO MIRROR TO REFLECT' };
  if (s.shards < COSTS.REFLECT) return { ok: false, reason: 'NEED 5 SHARDS' };
  if (s.bouncePool <= 0) return { ok: false, reason: 'POOL EMPTY' };
  s.shards -= COSTS.REFLECT;
  const banked = s.bouncePool * 2;
  s.score += banked;
  s.bouncePool = 0;
  return { ok: true, reason: `BANKED ${banked}` };
}

/** [B] BURST — 10 shards, clears the rocks in front of the comet. */
export function burst(s) {
  if (s.shards < COSTS.BURST) return { ok: false, reason: 'NEED 10 SHARDS' };
  s.shards -= COSTS.BURST;
  s.score += 500 * s.multiplier;
  return { ok: true, reason: `BURST +${500 * s.multiplier}` };
}

/** [O] ORBIT LOCK — 5 shards, holds the comet on its orbit for 5 seconds. */
export function orbitLock(s) {
  if (s.shards < COSTS.LOCK) return { ok: false, reason: 'NEED 5 SHARDS' };
  if (s.locked) return { ok: false, reason: 'LOCK ALREADY UP' };
  s.shards -= COSTS.LOCK;
  s.locked = true;
  s.lockFrames = 300; // 5s at 60fps
  return { ok: true, reason: 'ORBIT LOCKED 5S' };
}

/** A rock hits the mirror: it cracks early — before 3 bounces — pool lost. */
export function rockHitsMirror(s) {
  if (!s.mirrorPlaced) return { ok: false, reason: 'NO MIRROR' };
  s.mirrorPlaced = false;
  s.bouncePool = 0;
  s.bounces = MIRROR_MAX_BOUNCES;
  s.mirrorCracks = MIRROR_MAX_BOUNCES;
  return { ok: true, reason: 'ROCK SHATTERED THE MIRROR — POOL LOST' };
}

/** A rock hits the comet: hull -15, the multiplier resets to x1. */
export function rockHitsComet(s) {
  s.hull -= 15;
  s.multiplier = 1;
  if (s.hull <= 0) {
    s.hull = 0;
    s.lives -= 1;
    if (s.lives <= 0) {
      s.over = true;
      s.death = 'GAME OVER — ROCK HIT';
    } else {
      s.hull = 50;
      s.death = 'HULL DOWN — LIFE LOST';
    }
  }
  return { ok: true, reason: 'HULL -15 — MULTIPLIER x1' };
}

/** A flare lands: hull -10, no multiplier reset — a different threat, own number. */
export function flareHitsComet(s) {
  s.hull -= 10;
  if (s.hull <= 0) {
    s.hull = 0;
    s.lives -= 1;
    if (s.lives <= 0) {
      s.over = true;
      s.death = 'GAME OVER — FLARE HIT';
    } else {
      s.hull = 50;
      s.death = 'FLARE HIT — LIFE LOST';
    }
  }
  return { ok: true, reason: 'HULL -10' };
}

/** A shard is collected: +1 shard, +100 x the run multiplier. */
export function collectShard(s) {
  s.shards += 1;
  s.score += 100 * s.multiplier;
  return { ok: true, reason: `SHARD +${100 * s.multiplier}` };
}

/** Boss damage: one hit point off THE VOID KING. */
export function damageBoss(s) {
  if (s.bossHp <= 0) return { ok: false, reason: 'BOSS ALREADY DOWN' };
  s.bossHp -= 1;
  s.score += 1000 * s.multiplier;
  return { ok: true, reason: `BOSS HP ${s.bossHp}/${BOSS_MAX_HP}` };
}
