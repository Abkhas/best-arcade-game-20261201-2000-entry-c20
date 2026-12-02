# VOID MIRROR — Make the best arcade game

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c20/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-c20/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

The comet flies the same orbit/gravity slingshot as the VOIDSLING family — but
it can bend its own trail. Press **[M] MIRROR** (15 shards) to place a mirror:
every time the comet's trail bounces off it, the multiplier **doubles** (×2, up
to ×4). The mirror cracks after **3 bounces**. Press **[N] REFLECT** (5 shards)
to bank the mirror's bounce pool **×2** before it cracks. **[B] BURST**
(10 shards) and **[O] ORBIT LOCK** (5 shards) round out four priced systems,
each a separate layer with its own on-screen arithmetic.

Boss: **THE VOID KING**, HP 5/8 — PULL → DEVOUR → COOL, every state telegraphed
with its own countdown. Second threat: **FLARES** (2 INCOMING, 5s) plus rocks
that can shatter the mirror early.

## The frozen run

WAVE 10 OF 12 "MIRROR" — SCORE **92,150**, BEST 95,600, RUNS 44, LIVES 7,
SHARDS 56, HULL 67%, MIRROR 2/3, BOUNCES 2, ×9, BOSS HP 5/8, timer 0:43.

Game-over ledger (sums exactly to 92,150):

| | |
|---|---:|
| SLINGSHOT CHAIN | 23,300 |
| STAR SHARDS | 17,900 |
| MIRROR BOUNCES | 14,600 |
| PERFECT BOUNCES | 10,800 |
| WAVE CLEARS | 9,200 |
| BOSS DAMAGE | 8,100 |
| FLARE DODGES | 8,250 |
| **TOTAL** | **92,150** |

## How to play

Open `game/index.html` in a desktop browser. Steer with the mouse (slingshot
drag) or arrow keys. `[M]` mirror, `[N]` reflect, `[B]` burst, `[O]` lock,
`[P]` pick screen, `[R]` instant restart. The mirror doubles what you bounce
— but an unbanked pool dies with the mirror, so reflect before the third crack.

## Source outline

- `game/src/config.js` — every number the game, HUD and shots agree on
- `game/src/dossier.js` — the save, the ledger and the outline, as one source of truth
- `game/src/state.js` — the run state and the four priced actions
- `game/src/physics.js` — orbit flight, slingshot passes and trail steps
- `game/src/world.js` — the field: planets, rocks, shards and flares for wave 10
- `game/src/mirror.js` — the mirror facet: bounces, cracks, shatter and banking
- `game/src/boss.js` — THE VOID KING: PULL, DEVOUR, COOL and its telegraphs
- `game/src/input.js` — the keys: M mirror, N reflect, B burst, O lock
- `game/src/render.js` — the painter: rose night, silver mirror, HUD, cards, ledger
- `game/src/main.js` — the browser loop: canvas, input, frames
- `game/src/sim.js` — the headless logic test: economy, bounces, boss, finiteness
- `game/index.html` — the page: one canvas, one module script, no network
