// VOID MIRROR — physics: orbit flight, slingshot passes and trail steps.
// Deterministic: the same seed and the same inputs give the same flight, so the
// sim can replay a run headlessly and the shots can freeze the same frame twice.
import { PLANETS, MIRROR_SEG, COMET } from './config.js';

/** A tiny seeded generator — no Math.random anywhere in the flight path. */
export function lcg(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

/** The comet's flight state: position, velocity, trail, frames flown. */
export function createFlight() {
  return {
    x: COMET.x,
    y: COMET.y,
    vx: COMET.vx,
    vy: COMET.vy,
    trail: [{ x: COMET.x + 60, y: COMET.y + 42 }, { x: COMET.x + 30, y: COMET.y + 22 }, { x: COMET.x, y: COMET.y }],
    frames: 0,
    passes: 0,
  };
}

/** One frame of flight: gravity pulls toward the nearest planet, the trail
 * follows, and a slingshot pass — crossing a planet's ring band outward —
 * raises the run multiplier by one (cap x20). Returns the pass, if any. */
export function stepFlight(f, s, dt = 1) {
  // Nearest planet pulls the comet (weak, so the orbit stays readable).
  let nearest = PLANETS[0];
  let best = Infinity;
  for (const p of PLANETS) {
    const d = Math.hypot(p.x - f.x, p.y - f.y);
    if (d < best) { best = d; nearest = p; }
  }
  const dx = nearest.x - f.x;
  const dy = nearest.y - f.y;
  const dist = Math.max(best, 1);
  const pull = 0.02 * dt;
  f.vx += (dx / dist) * pull;
  f.vy += (dy / dist) * pull;

  const px = f.x;
  const py = f.y;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  f.frames += 1;
  f.trail.push({ x: f.x, y: f.y });
  if (f.trail.length > 240) f.trail.shift();

  // Slingshot pass: the comet crossed the planet's ring band (r+30..r+60)
  // moving outward — one readable rule, one number on screen.
  const wasIn = best > nearest.r + 30 && best < nearest.r + 60;
  const nowOut = Math.hypot(nearest.x - f.x, nearest.y - f.y) >= nearest.r + 60;
  if (wasIn && nowOut && f.frames > 30) {
    f.passes += 1;
    s.multiplier = Math.min(s.multiplier + 1, 20);
    s.score += 50 * s.multiplier;
    return { pass: true, planet: nearest.name, mult: s.multiplier };
  }
  return { pass: false };
}

/** Segment intersection: does the trail step (ax,ay)-(bx,by) cross the mirror?
 * A touch counts as a crossing — a step that lands exactly on the facet still
 * bounces, otherwise the comet could sit on the mirror and never bounce. */
export function segmentsCross(ax, ay, bx, by, cx, cy, dx, dy) {
  const d1 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx);
  const d2 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
  const d3 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const d4 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
  return ((d1 >= 0 && d2 <= 0) || (d1 <= 0 && d2 >= 0)) && ((d3 >= 0 && d4 <= 0) || (d3 <= 0 && d4 >= 0));
}

/** The mirror bounce: reflect the velocity across the mirror's normal. */
export function reflectVelocity(vx, vy) {
  const mx = MIRROR_SEG.x2 - MIRROR_SEG.x1;
  const my = MIRROR_SEG.y2 - MIRROR_SEG.y1;
  const len = Math.hypot(mx, my) || 1;
  // Unit normal to the mirror facet.
  const nx = -my / len;
  const ny = mx / len;
  const dot = vx * nx + vy * ny;
  return { vx: vx - 2 * dot * nx, vy: vy - 2 * dot * ny };
}

/** Distance from a point to the mirror segment — for rock hits and the HUD. */
export function distToMirror(x, y) {
  const { x1, y1, x2, y2 } = MIRROR_SEG;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((x - x1) * dx + (y - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(x - cx, y - cy);
}
