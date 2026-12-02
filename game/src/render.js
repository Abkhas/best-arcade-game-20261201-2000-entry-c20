// VOID MIRROR — render: the painter. Rose night, silver mirror, one HUD line
// per system, planet names ON their discs, no floating labels, no tutorial
// banner. Every scene is drawn from the same frozen state, so the cover, the
// pick screen, the game over and the moment all agree on the numbers.
import { CANVAS_W, CANVAS_H, SAVE, LEDGER, PLANETS, BOSS, MIRROR_SEG, PALETTE, NEXT } from './config.js';
import { facetCorners, crackLines } from './mirror.js';
import { lcg } from './physics.js';

const FONT = 'DejaVu Sans, Arial, Helvetica, sans-serif';

/** Text with a dark stroke so it reads on any glow behind it. */
function text(ctx, s, x, y, size, color, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 8);
  ctx.strokeStyle = 'rgba(18,4,12,0.85)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

/** The rose night: deep gradient, soft nebula clouds, a seeded starfield. */
function drawBackground(ctx) {
  const g = ctx.createRadialGradient(640, 330, 80, 640, 360, 900);
  g.addColorStop(0, PALETTE.skyCore);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyEdge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Nebula clouds — soft, dim, never under a headline.
  const clouds = [
    [220, 480, 260, PALETTE.nebulaRose, 0.16],
    [1060, 480, 240, PALETTE.nebulaRose, 0.14],
    [640, 120, 200, PALETTE.nebulaPale, 0.10],
    [150, 120, 170, PALETTE.nebulaPale, 0.08],
    [1120, 140, 170, PALETTE.nebulaRose, 0.10],
  ];
  for (const [x, y, r, c, a] of clouds) {
    const cg = ctx.createRadialGradient(x, y, 0, x, y, r);
    cg.addColorStop(0, c);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = cg;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.globalAlpha = 1;

  // Seeded starfield — the same stars on every shot.
  const rand = lcg(7);
  for (let i = 0; i < 220; i++) {
    const x = rand() * CANVAS_W;
    const y = rand() * CANVAS_H;
    const r = 0.6 + rand() * 1.8;
    ctx.globalAlpha = 0.25 + rand() * 0.65;
    ctx.fillStyle = rand() > 0.75 ? PALETTE.rose : PALETTE.silver;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** One painted planet: halo, radial-gradient disc, bands clipped to the disc,
 * crescent highlight, and its name ON the disc — never floating. */
function drawPlanet(ctx, p, showName = true) {
  const halo = ctx.createRadialGradient(p.x, p.y, p.r * 0.8, p.x, p.y, p.r * 1.9);
  halo.addColorStop(0, p.halo);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  const disc = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.1, p.x, p.y, p.r);
  disc.addColorStop(0, p.base);
  disc.addColorStop(0.7, p.base);
  disc.addColorStop(1, p.deep);
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();

  // Bands, clipped to the disc so nothing pokes out like eyebrows.
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = p.band;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - p.r * 0.25, p.r * 0.95, p.r * 0.16, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + p.r * 0.3, p.r * 0.9, p.r * 0.13, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  // Crescent highlight on the upper-left rim.
  ctx.strokeStyle = p.halo;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r - 3, Math.PI * 0.95, Math.PI * 1.55);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // The orbit ring — the slingshot path, one thin line.
  ctx.strokeStyle = 'rgba(232,236,244,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r + 38, 0, Math.PI * 2);
  ctx.stroke();

  if (showName) text(ctx, p.name, p.x, p.y, Math.round(p.r * 0.26), PALETTE.silver);
}

/** THE VOID KING: black eclipsed disc, rose corona, HP bar beneath it. */
function drawBoss(ctx, showBar = true) {
  const disc = ctx.createRadialGradient(BOSS.x - 12, BOSS.y - 14, 4, BOSS.x, BOSS.y, BOSS.r);
  disc.addColorStop(0, '#2a0a18');
  disc.addColorStop(1, '#000000');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(BOSS.x, BOSS.y, BOSS.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(239,138,154,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(BOSS.x, BOSS.y, BOSS.r + 6, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, BOSS.name, BOSS.x, 28, 16, PALETTE.rose);
  if (showBar) {
    const w = 100;
    const x0 = BOSS.x - w / 2;
    ctx.fillStyle = 'rgba(18,4,12,0.8)';
    ctx.fillRect(x0, 148, w, 10);
    ctx.fillStyle = PALETTE.rose;
    ctx.fillRect(x0, 148, (w * BOSS.hp) / BOSS.maxHp, 10);
    text(ctx, `HP ${BOSS.hp}/${BOSS.maxHp}`, BOSS.x, 176, 14, PALETTE.silver);
  }
}

/** The mirror facet: bright silver shard, one crack line per bounce. */
function drawMirror(ctx, bounces) {
  const corners = facetCorners();
  const grad = ctx.createLinearGradient(corners[0].x, corners[0].y, corners[2].x, corners[2].y);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.5, '#b9c0cd');
  grad.addColorStop(1, '#5d6577');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y);
  for (let i = 1; i < corners.length; i++) ctx.lineTo(corners[i].x, corners[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Dark bottom edge — the facet is a shard, not a plank.
  ctx.strokeStyle = 'rgba(18,4,12,0.6)';
  ctx.beginPath();
  ctx.moveTo(corners[2].x, corners[2].y);
  ctx.lineTo(corners[3].x, corners[3].y);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(18,4,12,0.9)';
  ctx.lineWidth = 2;
  for (const c of crackLines(bounces)) {
    ctx.beginPath();
    ctx.moveTo(c.x1, c.y1);
    ctx.lineTo(c.x2, c.y2);
    ctx.stroke();
  }
}

/** The comet: white-hot core, silver trail, rose sparks. */
function drawComet(ctx, trail, x, y) {
  ctx.strokeStyle = 'rgba(232,236,244,0.9)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(trail[0].x, trail[0].y);
  for (let i = 1; i < trail.length; i++) ctx.lineTo(trail[i].x, trail[i].y);
  ctx.stroke();
  const core = ctx.createRadialGradient(x, y, 0, x, y, 22);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.5, '#f2c14e');
  core.addColorStop(1, 'rgba(242,193,78,0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
}

/** The HUD: score top-left, wave/timer/flares top-right, one vitals rail at
 * the bottom, one mirror line — every text is a system, nothing is a banner. */
function drawHUD(ctx, s) {
  text(ctx, 'VOID MIRROR', 28, 30, 16, PALETTE.rose, 'left');
  text(ctx, `SCORE ${s.score.toLocaleString('en-US')}`, 28, 62, 34, PALETTE.silver, 'left');
  text(ctx, `BEST ${s.best.toLocaleString('en-US')}`, 28, 88, 16, PALETTE.silverDim, 'left');
  text(ctx, `WAVE ${s.wave} OF 12`, 1252, 30, 16, PALETTE.silver, 'right');
  text(ctx, s.timerS !== undefined ? `0:${String(s.timerS).padStart(2, '0')}` : SAVE.timer, 1252, 62, 34, PALETTE.silver, 'right');
  text(ctx, `FLARES ${s.flares} INCOMING · ${s.flareWarnS}s`, 1252, 88, 16, PALETTE.rose, 'right');
  text(ctx, `NEXT: ${NEXT.boss} ${NEXT.inS}s`, 1252, 112, 16, PALETTE.rose, 'right');
  text(ctx, `[M] MIRROR 15 · [N] REFLECT 5 · [B] BURST 10 · [O] LOCK 5`, 28, 655, 14, PALETTE.silverDim, 'left');
  text(ctx, `LIVES ${s.lives} · HULL ${s.hull}% · SHARDS ${s.shards} · RUNS ${s.runs}`, 28, 688, 16, PALETTE.silver, 'left');
  text(ctx, `MIRROR ${s.mirror}/${s.mirrorMax} · BOUNCES ${s.bounces}/3 · MIRROR x${s.mirrorMult}`, 1252, 688, 16, PALETTE.gold, 'right');
}

/** The shared field: background, planets, boss, mirror, comet, HUD. */
function drawField(ctx, s, opts = {}) {
  drawBackground(ctx);
  for (const p of PLANETS) drawPlanet(ctx, p, opts.showPlanetNames !== false);
  drawBoss(ctx, opts.showBossBar !== false);
  drawMirror(ctx, s.bounces);
  // The trail: in from down-right, bounce on the mirror, back down-right —
  // the reflection of the incoming velocity (-2.4,-3.1) off the tilted facet.
  // A sharp V with its vertex on the mirror, clear of the headline above.
  const trail = opts.trail || [
    { x: 700, y: 428 }, { x: 656, y: 390 }, { x: 612, y: 352 }, { x: 618, y: 395 }, { x: 626, y: 440 },
  ];
  drawComet(ctx, trail, 612, 352);
  drawHUD(ctx, s);
}

/** Shot 1 — cover: the comet mid-bounce, "MIRROR x9" the biggest text. */
export function renderCover(ctx, s = { ...SAVE, timerS: 43, flares: 2, flareWarnS: 5 }) {
  drawField(ctx, s);
  text(ctx, `MIRROR x${s.multiplier}`, 640, 250, 64, PALETTE.silver);
}

/** Shot 2 — pick 1 of 3: three clean cards, no overlapping text, no boss bar. */
export function renderDecision(ctx, s = { ...SAVE, timerS: 43, flares: 2, flareWarnS: 5 }) {
  drawBackground(ctx);
  for (const p of PLANETS) drawPlanet(ctx, p, false); // names hidden: no stray fragments
  drawBoss(ctx, false);
  drawMirror(ctx, s.bounces);
  drawHUD(ctx, s);
  text(ctx, 'PICK 1 OF 3', 640, 190, 40, PALETTE.silver);
  const cards = [
    { title: 'THICKER MIRROR', effect: '+1 BOUNCE', cost: 'COST 15 SHARDS', key: '[1]' },
    { title: '+1 MIRROR', effect: 'MIRRORS 3/3', cost: 'COST 25 SHARDS', key: '[2]' },
    { title: 'CHEAPER REFLECT', effect: 'REFLECT 3 SHARDS', cost: 'COST 10 SHARDS', key: '[3]' },
  ];
  const xs = [110, 490, 870];
  for (let i = 0; i < 3; i++) {
    const x = xs[i];
    ctx.fillStyle = 'rgba(18,4,12,0.82)';
    ctx.strokeStyle = 'rgba(232,236,244,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, 230, 300, 240, 10);
    ctx.fill();
    ctx.stroke();
    text(ctx, cards[i].key, x + 150, 268, 16, PALETTE.silverDim);
    text(ctx, cards[i].title, x + 150, 310, 26, PALETTE.silver);
    text(ctx, cards[i].effect, x + 150, 360, 18, PALETTE.rose);
    text(ctx, cards[i].cost, x + 150, 420, 18, PALETTE.gold);
  }
  text(ctx, 'TWO MIRROR CARDS — BOUNCE CAP +1', 640, 505, 18, PALETTE.silverDim);
}

/** Shot 3 — game over + proof: the ledger sums exactly to the final score. */
export function renderGameOver(ctx, s = { ...SAVE, timerS: 43, flares: 2, flareWarnS: 5 }) {
  drawBackground(ctx);
  for (const p of PLANETS) drawPlanet(ctx, p, true);
  drawMirror(ctx, s.bounces); // boss omitted: its disc covered the headline before
  ctx.fillStyle = 'rgba(18,4,12,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'GAME OVER — MIRROR SHATTERED', 640, 110, 44, PALETTE.rose);
  text(ctx, `FINAL SCORE ${s.score.toLocaleString('en-US')}`, 640, 160, 30, PALETTE.gold);
  ctx.fillStyle = 'rgba(18,4,12,0.85)';
  ctx.strokeStyle = 'rgba(232,236,244,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(440, 190, 400, 380, 10);
  ctx.fill();
  ctx.stroke();
  let y = 232;
  for (const row of LEDGER) {
    text(ctx, row.label, 465, y, 20, PALETTE.silver, 'left');
    text(ctx, row.value.toLocaleString('en-US'), 815, y, 20, PALETTE.silver, 'right');
    y += 44;
  }
  ctx.strokeStyle = 'rgba(232,236,244,0.4)';
  ctx.beginPath();
  ctx.moveTo(465, y - 18);
  ctx.lineTo(815, y - 18);
  ctx.stroke();
  text(ctx, 'TOTAL', 465, y + 8, 22, PALETTE.gold, 'left');
  text(ctx, s.score.toLocaleString('en-US'), 815, y + 8, 22, PALETTE.gold, 'right');
  text(ctx, `MIRROR ${s.mirror}/${s.mirrorMax} USED · BOUNCES ${s.bounces} · BEST ${s.best.toLocaleString('en-US')}`, 640, 585, 18, PALETTE.silverDim);
  text(ctx, 'PRESS R TO RESTART — INSTANT', 640, 640, 16, PALETTE.silver);
}

/** Shot 4 — the mirror moment: the crack spreading, the headline on a dark zone. */
export function renderMoment(ctx, s = { ...SAVE, timerS: 43, flares: 2, flareWarnS: 5 }) {
  drawField(ctx, s);
  // Small impact star on the mirror edge — never over a label.
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r1 = 8;
    const r2 = 20;
    ctx.moveTo(612 + Math.cos(a) * r1, 352 + Math.sin(a) * r1);
    ctx.lineTo(612 + Math.cos(a) * r2, 352 + Math.sin(a) * r2);
  }
  ctx.stroke();
  // Headline in the dark zone between the boss bar and the mirror — never over
  // the brightest glow (the v20 lesson). 36px at y 240: it clears RUBELLE's
  // name (ends x ~340) and ARGENTA (starts x ~927), and sits 58px above the
  // mirror — the 44px version collided with RUBELLE's name.
  text(ctx, 'MIRROR BOUNCES 14,600', 640, 240, 36, PALETTE.silver);
}

/** One entry point: draw a named scene from the frozen state. */
export function renderScene(ctx, scene, s) {
  if (scene === 'decision') return renderDecision(ctx, s);
  if (scene === 'gameover') return renderGameOver(ctx, s);
  if (scene === 'moment') return renderMoment(ctx, s);
  return renderCover(ctx, s);
}
