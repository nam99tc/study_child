import type { Opt, Pic, Problem, Rand } from './types';

export function rand(rnd: () => number = Math.random): Rand {
  const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
  return {
    int, pick: (a) => a[int(0, a.length - 1)], yes: (c = 0.5) => rnd() < c,
    mix: (items) => { const a = [...items]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };
}
/** Repeatable numbers for tests and for listing what must be recorded. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** 12000 -> "12 000", 3.5 -> "3,5"; the space never breaks a line. */
export function f(n: number): string {
  const [whole, part] = String(Math.round(n * 1e6) / 1e6).split('.');
  return whole.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (part ? `,${part}` : '');
}
export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** "3/4" in lowest terms, or a whole number. */
export const frac = (n: number, d: number) => { const g = gcd(n, d); return d / g === 1 ? f(n / g) : `${n / g}/${d / g}`; };

const uniq = (right: string, wrongs: string[], n: number) => [...new Set(wrongs)].filter((w) => w !== right).slice(0, n);

/** Pick from written answers; the first is right, the others are mistakes worth making. */
export function choose(ask: string, right: string, wrongs: string[], why: string, pic?: Pic): Problem {
  return { ask, pic, answer: right, why, options: [right, ...uniq(right, wrongs, 3)].map((t): Opt => ({ id: t, text: t })) };
}
/** Pick a picture. */
export function choosePic(ask: string, right: { id: string; pic: Pic }, wrongs: { id: string; pic: Pic }[], why: string, pic?: Pic): Problem {
  const seen = new Set([right.id]);
  const rest = wrongs.filter((w) => !seen.has(w.id) && seen.add(w.id)).slice(0, 3);
  return { ask, pic, answer: right.id, why, options: [right, ...rest] };
}

/** Wrong numbers close to the right one: the usual slips. `slips` come first. */
export function near(r: Rand, n: number, slips: number[] = [], min = 0): number[] {
  const step = n >= 1000 ? 100 : n >= 100 ? 10 : 1;
  const extra = Number.isInteger(n) ? [n + 1, n - 1, n + 10, n - 10, n + 2, n - 2, n + step, n - step].filter((x) => n >= 20 || Math.abs(x - n) < 10) : [n + 1, n - 1, n * 10, n / 10, n + 0.1, n - 0.1];
  const ok = (x: number) => x !== n && x >= min && Number.isFinite(x) && (!Number.isInteger(n) || Number.isInteger(x));
  return [...slips.filter(ok), ...r.mix(extra.filter(ok))].map((x) => Math.round(x * 1e6) / 1e6);
}
/** A number answer: picked at first, typed later on. `unit` is only shown, never typed. */
export function num(r: Rand, ask: string, n: number, why: string, o: { pic?: Pic; slips?: number[]; unit?: string; min?: number } = {}): Problem {
  const answer = f(n);
  return { ask, pic: o.pic, answer, why, unit: o.unit, typed: true, options: [answer, ...uniq(answer, near(r, n, o.slips, o.min).map(f), 3)].map((t): Opt => ({ id: t, text: o.unit ? `${t} ${o.unit}` : t })) };
}

export const NAMES = ['Bim', 'Mơ', 'Tia', 'Đậu', 'Bơ', 'Cam'] as const;
export const two = (r: Rand) => r.mix(NAMES).slice(0, 2) as [string, string];
/** Countable things children know, with the word used for counting them. */
export const THINGS = [
  { icon: 'red-apple', name: 'quả táo' }, { icon: 'banana', name: 'quả chuối' }, { icon: 'strawberry', name: 'quả dâu' }, { icon: 'bone', name: 'khúc xương' },
  { icon: 'balloon', name: 'quả bóng bay' }, { icon: 'candy', name: 'cái kẹo' }, { icon: 'cookie', name: 'cái bánh' }, { icon: 'pencil', name: 'cái bút chì' },
  { icon: 'soccer-ball', name: 'quả bóng' }, { icon: 'star', name: 'ngôi sao' }, { icon: 'tulip', name: 'bông hoa' }, { icon: 'fish', name: 'con cá' }, { icon: 'baby-chick', name: 'chú gà con' },
] as const;
/** Things you can hold, give and share. */
export const GIFTS = THINGS.filter((t) => !['star', 'fish', 'baby-chick'].includes(t.icon));
export const COLORS = { đỏ: '#ef3e4a', 'xanh lá': '#35b64a', 'xanh dương': '#2f7df6', vàng: '#ffc928', cam: '#ff8a1f', tím: '#7a5cf0', hồng: '#ff7fc0' } as const;
export const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** Fixed casts for word problems: names and things that always go together keep the number of recordings small. */
export const CAST = [['Bim', 'Mơ', 'quả táo'], ['Tia', 'Đậu', 'cái kẹo'], ['Bơ', 'Cam', 'bông hoa'], ['Mơ', 'Tia', 'cái bút chì'], ['Đậu', 'Bim', 'khúc xương'], ['Cam', 'Bơ', 'quả bóng bay']].map(([a, b, name]) => ({ a, b, ...THINGS.find((t) => t.name === name)! }));
