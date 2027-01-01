/** Shared by T7.1 and T7.2: exact fractions, number lines with fractions on them, sets inside sets. */
import { fr, gcd, n } from '../kit';
import type { Rand, Rich, Svg } from '../types';
import { arrow, circ, path, rect, seg, svg, text } from './base';

/* ---------- Exact fractions ---------- */
/** p/q in lowest terms, q > 0. */
export type F = readonly [number, number];
export const F = (p: number, q = 1): F => { const g = (gcd(p, q) || 1) * (q < 0 ? -1 : 1); return [p / g || 0, q / g]; };
export const add = (a: F, b: F) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const neg = (a: F) => F(-a[0], a[1]);
export const sub = (a: F, b: F) => add(a, neg(b));
export const mul = (a: F, b: F) => F(a[0] * b[0], a[1] * b[1]);
export const inv = (a: F) => F(a[1], a[0]);
export const div = (a: F, b: F) => mul(a, inv(b));
export const pow = (a: F, k: number) => F(a[0] ** k, a[1] ** k);
export const val = (a: F) => a[0] / a[1];
export const same = (a: F, b: F) => a[0] === b[0] && a[1] === b[1];
/** "-\frac{3}{4}" */
export const tx = (a: F) => fr(a[0], a[1]);
/** The same in brackets when negative. */
export const bx = (a: F) => (a[0] < 0 ? (a[1] === 1 ? `(${tx(a)})` : `\\left(${tx(a)}\\right)`) : tx(a));
/** A base to be raised: whole positive numbers need no brackets. */
export const base = (a: F) => (a[1] === 1 && a[0] >= 0 ? tx(a) : a[1] === 1 ? `(${tx(a)})` : `\\left(${tx(a)}\\right)`);
/** " + \frac{1}{2}" or " - \frac{1}{2}", to go on with a sum. */
export const more = (a: F) => (a[0] < 0 ? ` - ${tx(neg(a))}` : ` + ${tx(a)}`);
/** Not reduced, minus in front. */
export const raw = (p: number, q: number) => (q === 1 ? n(p) : `${p < 0 ? '-' : ''}\\frac{${n(Math.abs(p))}}{${n(q)}}`);
/** For marking. */
export const ans = (a: F) => (a[1] === 1 ? String(a[0]) : `${a[0]}/${a[1]}`);
/** Written as a decimal; only for denominators made of 2 and 5. */
export const dec = (a: F) => n(val(a));
export const ends = (q: number) => { while (q % 2 === 0) q /= 2; while (q % 5 === 0) q /= 5; return q === 1; };
/** a = b = c without writing the same thing twice in a row. */
export const chain = (...l: string[]) => l.filter((x, i) => x !== l[i - 1]).join(' = ');
export const until = <T>(make: () => T, ok: (x: T) => boolean): T => { for (let i = 0; i < 20000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers found'); };
export const sign = (r: Rand) => r.pick([1, -1]);
/** A proper reduced fraction, positive. */
export const small = (r: Rand, dens: number[]): F => { const q = r.pick(dens); return until(() => F(r.int(1, q - 1), q), (x) => x[1] === q); };
/** Remarks on wrong numbers; those equal to a right one, or repeated, are left out. */
export function slips(right: F[], list: (readonly [F, Rich])[]): Record<string, Rich> {
  const out: Record<string, Rich> = {}; const seen = [...right];
  for (const [v, t] of list) { if (!v[1] || !Number.isFinite(v[0]) || seen.some((x) => same(x, v))) continue; seen.push(v); out[ans(v)] = t; }
  return out;
}

/* ---------- Figures ---------- */
const uni = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', ',').replace('-', '−');
/** A fraction drawn upright with its middle at x; y is the line of the numerator. */
export const stack = (x: number, y: number, [p, q]: F | readonly [number, number], cls = 't1') => { const w = Math.max(String(Math.abs(p)).length, String(q).length) * 9 + 4; return text([x, y], String(Math.abs(p)), { size: 14, cls }) + rect(x - w / 2, y + 4, w, 1.4, cls.replace('t', 'f')) + text([x, y + 19], String(q), { size: 14, cls }) + (p < 0 ? text([x - w / 2 - 6, y + 9], '−', { size: 14, cls }) : ''); };
export interface Mark { at: number; /** Above the line. */ name?: string; /** Below: a fraction or a word. */ under?: readonly [number, number] | string; /** 2 blue, 3 red, 4 green, 5 orange. */ c?: number; open?: boolean }
/** A number line cut into `div` parts per unit; whole numbers in `skip` stay without a label. */
export function axis(o: { from: number; to: number; step?: number; div?: number; w?: number; marks?: Mark[]; jumps?: { a: number; b: number; label: string; c?: number }[]; skip?: number[]; alt: string }): Svg {
  const W = o.w ?? 460; const step = o.step ?? 1; const div = o.div ?? 1; const high = !!o.jumps?.length; const y = high ? 84 : 40; const X = (v: number) => 30 + ((v - o.from) / (o.to - o.from)) * (W - 66);
  const out = [arrow([8, y], [W - 6, y])]; const N = Math.round(((o.to - o.from) / step) * div); const low = o.marks?.some((m) => m.under);
  for (let i = 0; i <= N; i++) { const v = o.from + (i * step) / div; const big = i % div === 0; out.push(seg([X(v), y - (big ? 7 : 4)], [X(v), y + (big ? 7 : 4)])); if (big && !o.skip?.some((s) => Math.abs(s - v) < 1e-9)) out.push(text([X(v), y + 24], uni(v), { size: 14, cls: 'ts' })); }
  o.jumps?.forEach((j) => { const [a, b] = [X(j.a), X(j.b)]; const h = Math.min(46, 16 + Math.abs(b - a) * 0.22); const c = j.c ?? 3; const len = Math.hypot((b - a) / 2, 2 * h); const top = y - 8 - h; out.push(path(`M${a.toFixed(1)} ${y - 8}Q${((a + b) / 2).toFixed(1)} ${y - 8 - 2 * h} ${b.toFixed(1)} ${y - 8}`, `l${c}`), arrow([b - (10 * (b - a)) / 2 / len, y - 8 - (20 * h) / len], [b, y - 7], `l${c}`, 9), text([(a + b) / 2, top - 6], j.label, { size: 14, cls: `t${c}` })); });
  o.marks?.forEach((m) => { const c = m.c ?? 3; out.push(circ([X(m.at), y], 5, m.open ? `l${c} f0` : `f${c}`)); if (m.name) out.push(text([X(m.at), y - 13], m.name, { cls: `t${c}` })); if (m.under) out.push(typeof m.under === 'string' ? text([X(m.at), y + 26], m.under, { size: 14, cls: `t${c}` }) : stack(X(m.at), y + 24, m.under, `t${c}`)); });
  return svg(W, y + (low ? 50 : 34), o.alt, ...out);
}
/** Sets inside sets, the largest first; `items` are examples that are not in the next smaller set. */
export function nest(sets: { name: string; items: string; c: number }[], alt: string): Svg {
  const [W, H] = [420, 60 + sets.length * 50]; const out: string[] = [];
  sets.forEach((s, i) => { const [x, y] = [8 + i * 16, 8 + i * 50]; const [w, h] = [W - 16 - i * 32, H - 16 - i * 58]; out.push(rect(x, y, w, h, `l${s.c} p${s.c}`, 14), text([x + 16, y + 27], s.name, { size: 20, at: 'start', cls: `t${s.c}` }), text([x + 48, y + 26], s.items, { size: 15, at: 'start' })); });
  return svg(W, H, alt, ...out);
}
