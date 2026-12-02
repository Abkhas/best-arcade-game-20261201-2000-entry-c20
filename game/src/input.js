// VOID MIRROR — input: the keys. One file, one job: a keypress becomes an
// action, and the action's own reason comes back for the HUD. Controls answer
// on the same frame — criterion 3.
import { placeMirror, reflect, burst, orbitLock } from './state.js';

export const KEYMAP = Object.freeze({
  m: 'mirror',
  n: 'reflect',
  b: 'burst',
  o: 'lock',
});

/** Dispatch one keypress to its priced action. Unknown keys do nothing. */
export function handleKey(s, key) {
  const k = String(key || '').toLowerCase();
  if (k === 'm') return placeMirror(s);
  if (k === 'n') return reflect(s);
  if (k === 'b') return burst(s);
  if (k === 'o') return orbitLock(s);
  return { ok: false, reason: '' };
}

/** The on-screen key hints — one line per system, each with its own cost. */
export function keyHints() {
  return [
    '[M] MIRROR 15',
    '[N] REFLECT 5',
    '[B] BURST 10',
    '[O] LOCK 5',
  ];
}
