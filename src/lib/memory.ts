/** What a child remembers of one item: box 1 to 6, the day it is due, the day it was last answered, misses. */
export type Mem = [box: number, due: number, last: number, miss: number];

/** Days until an item in each box comes back. */
const WAIT = [1, 3, 7, 16, 35, 60];
/** Boxes from here on mean "still known after more than a week". */
export const STRONG = 3;

export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);

/** A miss always counts; a right answer only moves an item on when it is due, so a quick repeat proves nothing. */
export function remember(m: Mem | undefined, ok: boolean, today: number): Mem {
  if (!ok) return m && m[0] === 1 && m[2] === today && m[3] ? m : [1, today + 1, today, Math.min(9, (m?.[3] ?? 0) + 1)];
  if (!m) return [1, today + WAIT[0], today, 0];
  if (today < m[1]) return m;
  const box = Math.min(WAIT.length, m[0] + 1);
  return [box, today + WAIT[box - 1], today, box >= STRONG ? 0 : m[3]];
}

/** Ids due today, weakest and oldest first. */
export const dueIds = (mem: Record<string, Mem>, today: number) =>
  Object.entries(mem).filter(([, m]) => m[1] <= today).sort(([, a], [, b]) => a[0] - b[0] || a[1] - b[1]).map(([id]) => id);

export function parseMem(v: unknown): Record<string, Mem> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return {};
  return Object.fromEntries(Object.entries(v).filter((e): e is [string, Mem] =>
    Array.isArray(e[1]) && e[1].length === 4 && e[1].every(Number.isInteger) && e[1][0] >= 1 && e[1][0] <= WAIT.length));
}
