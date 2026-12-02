// VOID MIRROR — main: the browser loop. One canvas, one module, no network.
// The loop steps the flight and the world, answers keys on the same frame,
// and draws the live scene — the same painter the frozen shots come from.
import { createState } from './state.js';
import { createFlight, stepFlight } from './physics.js';
import { buildWorld, stepWorld, rocksNearComet, shardsNearComet } from './world.js';
import { checkBounce, rockNearMirror } from './mirror.js';
import { createBoss, stepBoss } from './boss.js';
import { handleKey } from './input.js';
import { renderScene } from './render.js';
import { bounce, rockHitsMirror, rockHitsComet, collectShard } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createState();
const flight = createFlight();
const world = buildWorld();
const boss = createBoss();
let scene = 'cover';
let lastAction = '';

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'r' && state.over) {
    location.reload();
    return;
  }
  const res = handleKey(state, k);
  if (res.ok) lastAction = res.reason;
  if (k === 'p') scene = 'decision';
  if (k === 'escape') scene = 'cover';
});

let lastT = 0;
function frame(t) {
  const dt = Math.min((t - lastT) / 16.7, 2) || 1;
  lastT = t;
  if (!state.over) {
    stepFlight(flight, state, dt);
    checkBounce(flight, state, bounce);
    stepWorld(world, dt);
    for (const r of rocksNearComet(world, flight.x, flight.y)) {
      rockHitsComet(state);
      r.x = -100; // the rock is spent
    }
    for (const sh of shardsNearComet(world, flight.x, flight.y)) {
      sh.taken = true;
      collectShard(state);
    }
    for (const r of world.rocks) {
      if (rockNearMirror(r.x, r.y)) {
        rockHitsMirror(state);
        r.x = -100;
      }
    }
    if (Math.floor(t / 1000) !== Math.floor((t - 16.7) / 1000)) stepBoss(boss, 1);
    state.frames += 1;
    if (state.frames > 600 * 60) state.over = true;
  }
  renderScene(ctx, state.over ? 'gameover' : scene, state);
  if (lastAction) {
    ctx.font = '700 16px DejaVu Sans, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f2c14e';
    ctx.fillText(lastAction, 28, 625);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
