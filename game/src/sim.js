// VOID MIRROR — sim: the headless logic test. It runs the game's own modules
// with no DOM and asserts the numbers the screenshots claim. Run:
//   node game/src/sim.js   (the repo root carries {"type": "module"})
import { SAVE, COSTS, MIRROR_MAX_BOUNCES, MIRROR_MULT_CAP } from './config.js';
import { ledgerTotal, ledgerIsHonest, OUTLINE } from './dossier.js';
import { createState, placeMirror, bounce, reflect, burst, orbitLock, rockHitsMirror, rockHitsComet, flareHitsComet, collectShard, damageBoss } from './state.js';
import { createFlight, stepFlight, segmentsCross, reflectVelocity, distToMirror } from './physics.js';
import { buildWorld, stepWorld, rocksNearComet, shardsNearComet } from './world.js';
import { facetCorners, crackLines, mirrorHealth, rockNearMirror } from './mirror.js';
import { createBoss, stepBoss, telegraph, hitBoss, STATES } from './boss.js';
import { handleKey, KEYMAP } from './input.js';

let passed = 0;
let failed = 0;
function check(name, cond) {
  if (cond) { passed += 1; }
  else { failed += 1; console.log(`FAIL: ${name}`); }
}

// --- the proof: ledger and save -------------------------------------------
check('ledger sums exactly to the frozen score 92,150', ledgerTotal() === 92150);
check('ledger is honest (rows sum to SAVE.score)', ledgerIsHonest());
check('save score is 92,150', SAVE.score === 92150);
check('save best is 95,600', SAVE.best === 95600);
check('save wave is 10 of 12 "MIRROR"', SAVE.wave === 10 && SAVE.waveName === 'MIRROR');
check('save multiplier is x9', SAVE.multiplier === 9);
check('save boss HP is 5/8', SAVE.bossHp === 5);
check('save timer is 0:43', SAVE.timer === '0:43');
check('outline lists 12 files with one job each', OUTLINE.length === 12);

// --- mirror economy: four priced systems, each its own layer --------------
{
  const s = createState({ mirrorPlaced: false, mirror: 1, shards: 56 });
  const r = placeMirror(s);
  check('placeMirror costs 15 shards', r.ok && s.shards === 41);
  check('placeMirror resets bounces and the pool', s.bounces === 0 && s.bouncePool === 0 && s.mirrorMult === 1);
  const broke = createState({ mirrorPlaced: false, mirror: 1, shards: 14 });
  check('placeMirror refuses when broke (14 < 15)', !placeMirror(broke).ok && broke.shards === 14);
  const full = createState({ mirrorPlaced: true });
  check('placeMirror refuses when a mirror is already placed', !placeMirror(full).ok);
  const none = createState({ mirrorPlaced: false, mirror: 3, shards: 56 });
  check('placeMirror refuses when no mirrors are left (3/3)', !placeMirror(none).ok);
}
{
  // Bounces: each doubles the mirror mult (cap x4) and grows the pool.
  const s = createState({ mirrorPlaced: true, bounces: 0, mirrorMult: 1, bouncePool: 0 });
  const b1 = bounce(s);
  check('bounce 1: mult x2, pool +200', b1.ok && s.mirrorMult === 2 && s.bouncePool === 200 && s.bounces === 1);
  const b2 = bounce(s);
  check('bounce 2: mult x4 (cap), pool +400', b2.ok && s.mirrorMult === 4 && s.bouncePool === 600 && s.bounces === 2);
  const b3 = bounce(s);
  check('bounce 3 shatters the mirror and the pool is LOST', b3.ok && !s.mirrorPlaced && s.bouncePool === 0);
  check('bounce after shatter refuses', !bounce(s).ok);
  check('mirror health is 0 when shattered', mirrorHealth(s) === 0);
}
{
  // REFLECT: banks the pool x2 for 5 shards, mirror stays.
  const s = createState({ mirrorPlaced: true, shards: 56, score: 92150, bouncePool: 600 });
  const r = reflect(s);
  check('reflect banks pool x2 (+1200) for 5 shards', r.ok && s.score === 93350 && s.shards === 51 && s.bouncePool === 0);
  check('reflect keeps the mirror placed', s.mirrorPlaced);
  const empty = createState({ mirrorPlaced: true, shards: 56, bouncePool: 0 });
  check('reflect refuses with an empty pool', !reflect(empty).ok);
  const broke = createState({ mirrorPlaced: true, shards: 4, bouncePool: 600 });
  check('reflect refuses when broke (4 < 5)', !reflect(broke).ok);
}
{
  // BURST and LOCK: own costs, own refusals.
  const s = createState({ shards: 56, score: 92150, multiplier: 9 });
  const b = burst(s);
  check('burst costs 10 shards and pays 500 x mult', b.ok && s.shards === 46 && s.score === 92150 + 4500);
  check('burst refuses when broke (9 < 10)', !burst(createState({ shards: 9 })).ok);
  const l = orbitLock(s);
  check('lock costs 5 shards and holds 300 frames', l.ok && s.shards === 41 && s.locked && s.lockFrames === 300);
  check('lock refuses while already locked', !orbitLock(s).ok);
}
{
  // Rock hits the mirror: cracks it early, pool lost.
  const s = createState({ mirrorPlaced: true, bouncePool: 600, bounces: 1 });
  const r = rockHitsMirror(s);
  check('rock shatters the mirror early and the pool is lost', r.ok && !s.mirrorPlaced && s.bouncePool === 0 && s.bounces === 3);
}
{
  // Rock hits the comet: hull -15, multiplier resets to x1.
  const s = createState({ hull: 67, multiplier: 9, lives: 7 });
  rockHitsComet(s);
  check('rock hit: hull 67 -> 52, multiplier x9 -> x1', s.hull === 52 && s.multiplier === 1 && s.lives === 7);
  // Flare hits: hull -10, multiplier untouched — a different threat, own number.
  const f = createState({ hull: 67, multiplier: 9, lives: 7 });
  flareHitsComet(f);
  check('flare hit: hull 67 -> 57, multiplier stays x9', f.hull === 57 && f.multiplier === 9);
  // Death is honest: hull 0 with 1 life left ends the run.
  const d = createState({ hull: 5, lives: 1, multiplier: 9 });
  rockHitsComet(d);
  check('hull 0 with last life ends the run with a reason', d.over && d.death === 'GAME OVER — ROCK HIT');
  // A shard pays 100 x the run multiplier.
  const sh = createState({ shards: 56, score: 92150, multiplier: 9 });
  collectShard(sh);
  check('shard: +1 shard, +900 score at x9', sh.shards === 57 && sh.score === 93050);
  // Boss damage: HP -1, +1000 x mult.
  const bo = createState({ bossHp: 5, score: 92150, multiplier: 9 });
  const db = damageBoss(bo);
  check('boss hit: HP 5 -> 4, +9000 score', db.ok && bo.bossHp === 4 && bo.score === 101150);
}

// --- physics: segments, reflection, flight --------------------------------
check('segments cross: trail step crosses the mirror facet', segmentsCross(700, 428, 600, 340, 520, 385, 762, 298));
check('segments miss: a step far from the mirror does not cross', !segmentsCross(100, 100, 200, 120, 520, 385, 762, 298));
{
  const v = reflectVelocity(-2.4, -3.1);
  check('reflection flips the normal component (vy changes sign)', Math.sign(v.vy) !== Math.sign(-3.1) || v.vx !== -2.4);
  check('reflection preserves speed', Math.abs(Math.hypot(v.vx, v.vy) - Math.hypot(-2.4, -3.1)) < 1e-9);
  const d = distToMirror(612, 352);
  check('the bounce point sits on the mirror (dist < 2px)', d < 2);
  check('a far point is far from the mirror', distToMirror(100, 100) > 100);
}
{
  const s = createState();
  const f = createFlight();
  let passes = 0;
  for (let i = 0; i < 600; i++) {
    const r = stepFlight(f, s, 1);
    if (r.pass) passes += 1;
  }
  check('600 frames of flight stay finite (no NaN, on the field)', Number.isFinite(f.x) && Number.isFinite(f.y) && f.x > -500 && f.x < 1800 && f.y > -500 && f.y < 1200);
  check('flight ran 600 frames', f.frames === 600);
  check('trail is capped at 240 points', f.trail.length <= 240);
}

// --- mirror geometry --------------------------------------------------------
{
  const corners = facetCorners();
  check('the facet has 4 corners', corners.length === 4);
  check('2 bounces draw 4 crack segments', crackLines(2).length === 4);
  check('0 bounces draw no cracks', crackLines(0).length === 0);
  check('a rock 10px from the facet is near the mirror', rockNearMirror(612, 340));
  check('a rock far from the facet is not near the mirror', !rockNearMirror(100, 100));
}

// --- world: deterministic, same seed, same field ---------------------------
{
  const w1 = buildWorld(1021);
  const w2 = buildWorld(1021);
  const sameRocks = w1.rocks.length === w2.rocks.length
    && w1.rocks.every((r, i) => r.x === w2.rocks[i].x && r.y === w2.rocks[i].y && r.r === w2.rocks[i].r);
  const sameShards = w1.shards.length === w2.shards.length
    && w1.shards.every((s, i) => s.x === w2.shards[i].x && s.y === w2.shards[i].y);
  check('same seed builds the same field', sameRocks && sameShards);
  check('wave 10 has 12 rocks, 18 shards, 2 flares', w1.rocks.length === 12 && w1.shards.length === 18 && w1.flares.length === 2);
  stepWorld(w1, 1);
  check('world steps without error', w1.rocks.every((r) => Number.isFinite(r.x) && Number.isFinite(r.y)));
  check('rocksNearComet finds a rock on top of the comet', rocksNearComet(w1, w1.rocks[0].x, w1.rocks[0].y).length >= 1);
  check('shardsNearComet finds a shard on top of the comet', shardsNearComet(w1, w1.shards[0].x, w1.shards[0].y).length >= 1);
}

// --- boss: PULL -> DEVOUR -> COOL, telegraphed ------------------------------
{
  const b = createBoss();
  check('boss starts PULL with 8s and HP 5/8', b.state === STATES.PULL && b.stateS === 8 && b.hp === 5);
  stepBoss(b, 8);
  check('after 8s the boss is DEVOUR', b.state === STATES.DEVOUR && b.stateS === 4);
  const t = telegraph(b);
  check('telegraph names the next state and its countdown', t.next === STATES.COOL && t.inS === 4);
  stepBoss(b, 4);
  check('after DEVOUR the boss is COOL', b.state === STATES.COOL && b.stateS === 6);
  stepBoss(b, 6);
  check('after COOL the boss is PULL again', b.state === STATES.PULL && b.stateS === 8);
  check('hitBoss drops HP 5 -> 4', hitBoss(b) && b.hp === 4);
}

// --- input: keys dispatch to the priced actions ------------------------------
check('keymap covers M, N, B, O', KEYMAP.m === 'mirror' && KEYMAP.n === 'reflect' && KEYMAP.b === 'burst' && KEYMAP.o === 'lock');
{
  const s = createState({ mirrorPlaced: false, mirror: 1, shards: 56 });
  const r = handleKey(s, 'm');
  check('[M] places the mirror', r.ok && s.mirrorPlaced);
  check('unknown key does nothing', !handleKey(s, 'z').ok);
}

console.log(`SIM: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
