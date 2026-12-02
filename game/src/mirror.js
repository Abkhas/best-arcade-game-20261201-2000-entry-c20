// VOID MIRROR — mirror: the facet itself — its geometry, its bounces, its
// cracks. One file, one job: everything about the mirror lives here, so the
// render, the physics and the sim all agree on where it is and what it does.
import { MIRROR_SEG, MIRROR_MAX_BOUNCES } from './config.js';
import { segmentsCross, reflectVelocity, distToMirror } from './physics.js';

export const SEG = MIRROR_SEG;

/** The mirror's facet corners (a tilted silver shard, 26px thick). */
export function facetCorners() {
  const { x1, y1, x2, y2 } = MIRROR_SEG;
  const mx = x2 - x1;
  const my = y2 - y1;
  const len = Math.hypot(mx, my) || 1;
  const nx = (-my / len) * 13;
  const ny = (mx / len) * 13;
  return [
    { x: x1 + nx, y: y1 + ny },
    { x: x2 + nx, y: y2 + ny },
    { x: x2 - nx, y: y2 - ny },
    { x: x1 - nx, y: y1 - ny },
  ];
}

/** Crack lines across the facet — one per bounce, so the damage is readable. */
export function crackLines(bounces) {
  const lines = [];
  const { x1, y1, x2, y2 } = MIRROR_SEG;
  for (let i = 0; i < bounces; i++) {
    const t = 0.25 + i * 0.25;
    const cx = x1 + (x2 - x1) * t;
    const cy = y1 + (y2 - y1) * t;
    lines.push({ x1: cx - 14, y1: cy - 18, x2: cx + 10, y2: cy + 16 });
    lines.push({ x1: cx + 10, y1: cy + 16, x2: cx + 26, y2: cy - 4 });
  }
  return lines;
}

/** Did the comet's last trail step cross the mirror? If so, bounce it. */
export function checkBounce(f, s, onBounce) {
  const last = f.trail[f.trail.length - 2];
  const cur = f.trail[f.trail.length - 1];
  if (!last || !cur) return false;
  if (!s.mirrorPlaced) return false;
  const crossed = segmentsCross(last.x, last.y, cur.x, cur.y, MIRROR_SEG.x1, MIRROR_SEG.y1, MIRROR_SEG.x2, MIRROR_SEG.y2);
  if (!crossed) return false;
  const v = reflectVelocity(f.vx, f.vy);
  f.vx = v.vx;
  f.vy = v.vy;
  return onBounce(s);
}

/** A rock close to the facet (within 14px) shatters it early. */
export function rockNearMirror(x, y) {
  return distToMirror(x, y) < 14;
}

/** How much mirror is left, as a fraction — 1.0 fresh, 0.0 shattered. */
export function mirrorHealth(s) {
  return Math.max(0, (MIRROR_MAX_BOUNCES - s.bounces) / MIRROR_MAX_BOUNCES);
}
