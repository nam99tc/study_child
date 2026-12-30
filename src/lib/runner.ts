/** Jump-and-grab game rules in a 1000-wide world. Items sit at jump height; running underneath is safe. */
export interface RunnerItem { key: number; optionId: string; x: number; gone: boolean }
export interface RunnerState { y: number; vy: number; items: RunnerItem[]; order: string[]; next: number; speed: number }
export type RunnerHit = { key: number; optionId: string } | null;

export const PUP_X = 220;
export const ITEM_Y = 190;
export const GAP = 340;
/** First item starts close, so play begins at once. */
const NEAR = 700;
const EDGE = 1050;
const GRAVITY = 1500;
const JUMP = 800;
const REACH_X = 75;
const REACH_Y = 80;

export function startRunner(order: string[], speed: number, from = NEAR): RunnerState {
  const items = order.map((optionId, i) => ({ key: i, optionId, x: from + i * GAP, gone: false }));
  return { y: 0, vy: 0, items, order, next: order.length, speed };
}

export const jump = (s: RunnerState): RunnerState => (s.y === 0 ? { ...s, y: 0.01, vy: JUMP } : s);

export function stepRunner(s: RunnerState, dtSec: number): { state: RunnerState; hit: RunnerHit } {
  // A background tab can deliver a huge gap; never let items teleport through the pup.
  const dt = Math.min(dtSec, 0.05);
  let { y, vy, next } = s;
  if (y > 0) {
    vy -= GRAVITY * dt;
    y = Math.max(0, y + vy * dt);
    if (y === 0) vy = 0;
  }
  let hit: RunnerHit = null;
  let items = s.items.map((it) => {
    const x = it.x - s.speed * dt;
    if (!hit && !it.gone && Math.abs(x - PUP_X) < REACH_X && Math.abs(y - ITEM_Y) < REACH_Y) {
      hit = { key: it.key, optionId: it.optionId };
      return { ...it, x, gone: true };
    }
    return { ...it, x };
  });
  // Items that leave on the left come round again, so a miss is never final.
  items = items.filter((it) => it.x > -120);
  while (items.length < s.order.length) {
    const last = items.reduce((m, it) => Math.max(m, it.x), EDGE - GAP);
    items.push({ key: next, optionId: s.order[next % s.order.length], x: Math.max(EDGE, last + GAP), gone: false });
    next++;
  }
  return { state: { ...s, y, vy, items, next }, hit };
}
