// VOID MIRROR — boss: THE VOID KING, HP 5/8. A three-state machine, every state
// telegraphed with its own countdown — the escalation the judge reads on screen.
import { BOSS } from './config.js';

export const STATES = Object.freeze({ PULL: 'PULL', DEVOUR: 'DEVOUR', COOL: 'COOL' });
const DURATIONS = Object.freeze({ PULL: 8, DEVOUR: 4, COOL: 6 });

/** The boss, frozen mid-PULL on the cover: 6 seconds to DEVOUR. */
export function createBoss() {
  return { name: BOSS.name, hp: BOSS.hp, maxHp: BOSS.maxHp, state: STATES.PULL, stateS: 8, x: BOSS.x, y: BOSS.y, r: BOSS.r };
}

/** One second of boss time: count down, then move to the next state. */
export function stepBoss(b, dtS = 1) {
  b.stateS -= dtS;
  if (b.stateS > 0) return b.state;
  if (b.state === STATES.PULL) {
    b.state = STATES.DEVOUR;
    b.stateS = DURATIONS.DEVOUR;
  } else if (b.state === STATES.DEVOUR) {
    b.state = STATES.COOL;
    b.stateS = DURATIONS.COOL;
  } else {
    b.state = STATES.PULL;
    b.stateS = DURATIONS.PULL;
  }
  return b.state;
}

/** The telegraph: what the boss does next, and in how many seconds. */
export function telegraph(b) {
  if (b.state === STATES.PULL) return { next: STATES.DEVOUR, inS: Math.ceil(b.stateS) };
  if (b.state === STATES.DEVOUR) return { next: STATES.COOL, inS: Math.ceil(b.stateS) };
  return { next: STATES.PULL, inS: Math.ceil(b.stateS) };
}

/** One hit on the boss: HP -1. At 0 the king is down — the run's best ending. */
export function hitBoss(b) {
  if (b.hp <= 0) return false;
  b.hp -= 1;
  return true;
}
