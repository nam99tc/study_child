/** Shared by T8.1 and T8.2: exact polynomials in several letters written as plain text ("(2x-3y)^2"), and area and volume pictures. */
import { parse, type Node } from '../expr';
import { fa, fr, gcd } from '../kit';
import type { Field, Rand, Rich, Svg } from '../types';
import { circ, path, poly as shape, rect, seg, svg, text, type P as Pt } from './base';

/* ---------- Exact polynomials ---------- */
type F = readonly [number, number];
const F = (p: number, q = 1): F => { const g = (gcd(p, q) || 1) * (q < 0 ? -1 : 1); return [p / g || 0, q / g]; };
interface Mono { c: F; e: Record<string, number> }
export type Pol = Mono[];
const sig = (e: Record<string, number>) => Object.keys(e).filter((v) => e[v]).sort().map((v) => `${v}${e[v]}`).join('');
const size = (e: Record<string, number>) => Object.values(e).reduce((a, b) => a + b, 0);
function tidy(l: Pol): Pol {
  const m = new Map<string, Mono>();
  for (const t of l) { const k = sig(t.e); const o = m.get(k); m.set(k, { e: t.e, c: o ? F(o.c[0] * t.c[1] + t.c[0] * o.c[1], o.c[1] * t.c[1]) : t.c }); }
  const out = [...m.values()].filter((t) => t.c[0]); const vars = [...new Set(out.flatMap((t) => Object.keys(t.e)))].sort();
  return out.sort((a, b) => size(b.e) - size(a.e) || vars.map((v) => (b.e[v] ?? 0) - (a.e[v] ?? 0)).find((d) => d) || 0);
}
const times = (a: Pol, b: Pol): Pol => tidy(a.flatMap((x) => b.map((y) => ({ c: F(x.c[0] * y.c[0], x.c[1] * y.c[1]), e: Object.fromEntries([...new Set([...Object.keys(x.e), ...Object.keys(y.e)])].map((v) => [v, (x.e[v] ?? 0) + (y.e[v] ?? 0)])) }))));
const flip = (a: Pol): Pol => a.map((t) => ({ ...t, c: F(-t.c[0], t.c[1]) }));
const made = new Map<string, Node>();
const node = (s: string): Node => { let n = made.get(s); if (!n) { const got = parse(s); if (!got) throw new Error(`not an expression: ${s}`); n = got; made.set(s, n); } return n; };
function work(n: Node): Pol {
  switch (n.t) {
    case 'n': { const q = Number.isInteger(n.v) ? 1 : 1000; return tidy([{ c: F(Math.round(n.v * q), q), e: {} }]); }
    case 'v': return [{ c: F(1), e: { [n.name]: 1 } }];
    case 'neg': return flip(work(n.a));
    case '+': return tidy([...work(n.a), ...work(n.b)]);
    case '-': return tidy([...work(n.a), ...flip(work(n.b))]);
    case '*': return times(work(n.a), work(n.b));
    case '/': { const [a, b] = [work(n.a), work(n.b)]; if (b.length !== 1) throw new Error('divide by one term only'); return tidy(a.map((t) => { const e = { ...t.e }; for (const v of Object.keys(b[0].e)) { e[v] = (e[v] ?? 0) - b[0].e[v]; if (e[v] < 0) throw new Error('does not divide'); } return { c: F(t.c[0] * b[0].c[1], t.c[1] * b[0].c[0]), e }; })); }
    case '^': { const k = work(n.b)[0]?.c[0] ?? 0; let out: Pol = [{ c: F(1), e: {} }]; for (let i = 0; i < k; i++) out = times(out, work(n.a)); return out; }
    default: throw new Error('not a polynomial');
  }
}
/** The polynomial, multiplied out and collected. */
export const P = (s: string): Pol => work(node(s));
const letters = (e: Record<string, number>) => Object.keys(e).filter((v) => e[v]).sort().map((v) => (e[v] === 1 ? v : `${v}^${e[v] > 9 ? `{${e[v]}}` : e[v]}`)).join('');
const one = (t: Mono) => { const w = letters(t.e); const s = t.c[0] < 0 ? '-' : ''; const a = fr(Math.abs(t.c[0]), t.c[1]); return s + (w ? (a === '1' ? w : a + w) : a); };
const link = (l: string[]) => l.map((t, i) => (i ? (t[0] === '-' ? ` - ${t.slice(1)}` : ` + ${t}`) : t)).join('') || '0';
/** LaTeX, multiplied out, highest degree first. */
export const tx = (s: string) => link(P(s).map(one));
/** The same as an answer to be marked: "3x^2y-2xy". */
export const an = (s: string) => P(s).map((t, i) => { const w = letters(t.e).replace(/[{}]/g, ''); const [p, q] = [Math.abs(t.c[0]), t.c[1]]; const b = (w ? (p === 1 ? '' : p) + w : String(p)) + (q === 1 ? '' : `/${q}`); return (t.c[0] < 0 ? '-' : i ? '+' : '') + b; }).join('') || '0';
/** Terms in the given order, not collected: J('3x^2', '-2xy', '5x^2'). */
export const J = (...l: string[]) => link(l.filter((s) => P(s).length).map(tx));
/** The coefficient of a one-term expression, and its degree; for longer ones the degree of the whole. */
export const coef = (s: string): F => P(s)[0]?.c ?? F(0);
export const deg = (s: string) => Math.max(0, ...P(s).map((t) => size(t.e)));
export const count = (s: string) => P(s).length;
export const same = (a: string, b: string) => tx(a) === tx(b);
/** Terms as separate sources, highest degree first. */
export const split = (s: string) => P(s).map((t) => `(${an2(t)})`);
const an2 = (t: Mono) => `${t.c[0]}/${t.c[1]}${letters(t.e).replace(/[{}]/g, '').replace(/([a-z])(\^\d+)?/g, '*$1$2')}`;
export const at = (s: string, v: Record<string, number>) => { const f = P(s).reduce((a, t) => { const k = Object.keys(t.e).reduce((m, x) => m * (v[x] ?? NaN) ** t.e[x], 1); return a + (t.c[0] * k) / t.c[1]; }, 0); return Math.round(f * 1e6) / 1e6; };
/** Brackets when it is a sum or starts with a minus. */
export const bk = (s: string) => { const t = tx(s); return /^-| [+-] /.test(t) ? `(${t})` : t; };
/** 2x^2y \cdot (-3xy) \cdot ... */
export const dots = (...l: string[]) => l.map((s, i) => (i || count(s) > 1 ? bk(s) : tx(s))).join(' \\cdot ');
/** Like terms put together, in order of first appearance: (3x^2 - 5x^2) + (2xy + xy) - 7. */
export function bunch(...l: string[]): string {
  const m = new Map<string, string[]>(); for (const s of l) { const t = P(s)[0]; if (!t) continue; const k = sig(t.e); m.set(k, [...(m.get(k) ?? []), s]); }
  return link([...m.values()].map((g) => (g.length > 1 ? `(${J(...g)})` : tx(g[0]))));
}

/* ---------- Written as it stands: products and powers are kept ---------- */
function print(n: Node, tex: boolean): string {
  const sum = (m: Node, minus: boolean): [boolean, Node][] => (m.t === '+' ? [...sum(m.a, minus), ...sum(m.b, minus)] : m.t === '-' ? [...sum(m.a, minus), ...sum(m.b, !minus)] : m.t === 'neg' ? sum(m.a, !minus) : [[minus, m]]);
  const parts = (m: Node): Node[] => (m.t === '*' ? [...parts(m.a), ...parts(m.b)] : [m]);
  const wrap = (s: string) => (s.includes('\\frac') ? `\\left(${s}\\right)` : `(${s})`);
  const isSum = (m: Node): boolean => m.t === '+' || m.t === '-' || m.t === 'neg';
  const alone = (m: Node): string => {
    if (isSum(m)) { const s = print(m, tex); return / [+-] |^-/.test(tex ? s : s.replace(/(?<=.)([+-])/g, ' $1 ')) ? wrap(s) : s; }
    if (m.t === 'n') return tex ? fr(Math.round(m.v * 1000), 1000) : String(m.v);
    if (m.t === 'v') return m.name;
    if (m.t === '^') { const k = print(m.b, tex); const b = m.a.t === 'v' || (m.a.t === 'n' && m.a.v >= 0) ? alone(m.a) : wrap(print(m.a, tex)); return `${b}^${tex && k.length > 1 ? `{${k}}` : k}`; }
    if (m.t === '/') return tex ? `\\frac{${print(m.a, tex)}}{${print(m.b, tex)}}` : `${alone(m.a)}/${alone(m.b)}`;
    return print(m, tex);
  };
  const term = (m: Node): { minus: boolean; s: string; zero: boolean } => {
    let l = parts(m); let minus = false; if (l[0].t === 'neg') { minus = true; l = [...parts(l[0].a), ...l.slice(1)]; }
    if (l.some((x) => x.t === 'n' && x.v === 0)) return { minus: false, s: '0', zero: true };
    const rest = l.filter((x) => !(x.t === 'n' && x.v === 1)); l = rest.length ? rest : [l[0]];
    return { minus, zero: false, s: l.reduce((s, x) => { const t = alone(x); return s + (s && (/^\d/.test(t) || /^\(-?\d+\)/.test(t)) && /[\d})]$/.test(s) ? (tex ? ' \\cdot ' : '*') : '') + t; }, '') };
  };
  const list = sum(n, false).map(([m, x]) => { const t = term(x); return { ...t, minus: m !== t.minus }; }).filter((t) => !t.zero);
  return list.map((t, i) => (i ? (tex ? ` ${t.minus ? '-' : '+'} ` : t.minus ? '-' : '+') : t.minus ? '-' : '') + t.s).join('') || '0';
}
/** LaTeX of the expression as written, without 1x, 0x or "+ -". */
export const fx = (s: string) => print(node(s), true);
/** The same as an answer. */
export const fs = (s: string) => print(node(s), false);
/** For labels in figures: "2x² − 3xy". */
export const uni = (s: string) => fs(s).replace(/\^2(?!\d)/g, '²').replace(/\^3(?!\d)/g, '³').replace(/\^4(?!\d)/g, '⁴').replace(/\*/g, '·').replace(/(?<=[^(])([+-])/g, ' $1 ').replace(/-/g, '−');

/* ---------- Questions ---------- */
/** Options from expressions with a remark for each wrong one; those equal to the right one are dropped unless `keep`. */
export function pick(right: string, wrong: [string, Rich][], how: (s: string) => string = tx, keep = false): { field: Field; slips: Record<string, Rich> } {
  const show = (s: string) => `$${how(s)}$`; const list = [show(right)]; const used = [right]; const slips: Record<string, Rich> = {};
  for (const [w, why] of wrong) { if (list.length > 3) break; if (list.includes(show(w)) || (!keep && used.some((u) => same(u, w)))) continue; list.push(show(w)); used.push(w); slips[show(w)] = why; }
  return { field: { k: 'choice', options: list }, slips };
}
/** Remarks on typed expressions; those equal to the right one, or repeated, are left out. */
export function marks(right: string, list: [string, Rich][]): Record<string, Rich> {
  const out: Record<string, Rich> = {}; const used = [right];
  for (const [w, why] of list) { if (used.some((u) => same(u, w))) continue; used.push(w); out[an(w)] = why; }
  return out;
}
export const slipsN = (right: number, list: [number, Rich][]) => { const out: Record<string, Rich> = {}; const used = [right]; for (const [v, why] of list) if (!used.some((u) => Math.abs(u - v) < 1e-9)) { used.push(v); out[String(Math.round(v * 1e6) / 1e6)] = why; } return out; };
export const until = <T>(make: () => T, ok: (x: T) => boolean): T => { for (let i = 0; i < 20000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers found'); };
export const non0 = (r: Rand, m: number) => r.int(1, m) * r.pick([1, -1]);
export const box2 = (label: Rich, s: string, form?: 'product' | 'expanded') => ({ label, answer: form === 'product' ? fs(s) : an(s), type: 'expr' as const, ...(form ? { form } : {}) });
/** a = b = c without writing the same thing twice in a row. */
export const chain = (...l: string[]) => l.filter((x, i) => x !== l[i - 1]).join(' = ');
/** A line of several steps with the first wrong one to be found. */
export const firstWrong = (total: number, where: number): Field => { const l = Array.from({ length: total }, (_, i) => `Bước ${i + 1}`); return { k: 'choice', options: [l[where - 1], ...l.filter((_, i) => i !== where - 1)], show: l }; };
export { fa, fr };

/* ---------- Figures ---------- */
/** A rectangle cut into cells: sides on the left and on top, areas inside. */
export function tiles(o: { cols: [string, number][]; rows: [string, number][]; cells: string[][]; cls?: string[][]; alt: string }): Svg {
  const [l, t] = [Math.max(30, ...o.rows.map((r) => r[0].length * 8.5 + 16)), 30]; const [w, h] = [o.cols.reduce((n, c) => n + c[1], 0), o.rows.reduce((n, c) => n + c[1], 0)]; const out: string[] = []; let y = t;
  o.rows.forEach(([rn, rh], i) => { let x = l; out.push(text([l - 9, y + rh / 2 + 5], rn, { at: 'end', cls: 't3' })); o.cols.forEach(([cn, cw], j) => { if (!i) out.push(text([x + cw / 2, t - 9], cn, { cls: 't2' })); out.push(rect(x, y, cw, rh, `l1 ${o.cls?.[i]?.[j] ?? ['p2', 'p5', 'p4', 'p3'][(i * 2 + j) % 4]}`), text([x + cw / 2, y + rh / 2 + 6], o.cells[i][j])); x += cw; }); y += rh; });
  return svg(l + w + 14, t + h + 8, o.alt, ...out);
}
/** A square a × a without a square b × b in its corner, next to the rectangle (a + b) × (a − b) made of the same two pieces. */
export function cutSquare(named = true, a = 120, b = 45): Svg {
  const [x, y] = [34, 34]; const c = a - b; const X = x + a + 78;
  return svg(X + a + b + 34, y + a + 36, 'Hình vuông cạnh a bớt hình vuông cạnh b ở góc, cắt làm hai mảnh rồi ghép thành hình chữ nhật có hai cạnh a + b và a − b',
    rect(x, y, a, c, 'l1 p2'), rect(x, y + c, c, b, 'l1 p5'), rect(x + c, y + c, b, b, 'soft dash'),
    text([x + a / 2, y - 9], 'a', { cls: 't2' }), text([x - 10, y + a / 2 + 5], 'a', { at: 'end', cls: 't2' }), text([x + a + 6, y + c + b / 2 + 5], 'b', { at: 'start', cls: 't3' }), text([x + c + b / 2, y + a + 18], 'b', { cls: 't3' }), text([x + a + 6, y + c / 2 + 5], 'a − b', { at: 'start', size: 14, cls: 't4' }), text([x + a / 2, y + c / 2 + 5], '1'), text([x + c / 2, y + c + b / 2 + 5], '2'), text([x + c / 2, y + a + 18], 'a − b', { size: 14, cls: 't4' }),
    rect(X, y, a, c, 'l1 p2'), rect(X + a, y, b, c, 'l1 p5'), text([X + a / 2, y + c / 2 + 5], '1'), text([X + a + b / 2, y + c / 2 + 5], '2'), text([X + a / 2, y - 9], 'a', { cls: 't2' }), text([X + a + b / 2, y - 9], 'b', { cls: 't3' }), ...(named ? [text([X + (a + b) / 2, y + c + 20], '(a + b)(a − b)')] : []), text([X + a + b + 6, y + c / 2 + 5], 'a−b', { at: 'start', size: 12, cls: 't4' }));
}
/** A box seen from the front, right and above; (x, y) is the front lower left corner. */
export function block(x: number, y: number, w: number, h: number, d: number, cls: string): string {
  const [u, v] = [d * 0.5, d * 0.38]; const p = (a: number, b: number, c: number): Pt => [x + a + (c ? u : 0), y - b - (c ? v : 0)];
  return shape([p(0, 0, 0), p(w, 0, 0), p(w, h, 0), p(0, h, 0)], `l1 ${cls}`) + shape([p(0, h, 0), p(w, h, 0), p(w, h, 1), p(0, h, 1)], `l1 ${cls}`) + shape([p(w, 0, 0), p(w, 0, 1), p(w, h, 1), p(w, h, 0)], `l1 ${cls}`);
}
/** The eight pieces of a cube with edge a + b. */
export function cubePieces(a = 74, b = 26): Svg {
  const y = 128; const list: [string, string, number, number, number, string, number][] = [['1 khối', 'a³', a, a, a, 'p2', 1], ['3 tấm', 'a²b', b, a, a, 'p5', 3], ['3 thanh', 'ab²', b, b, a, 'p4', 3], ['1 khối', 'b³', b, b, b, 'p3', 1]]; let x = 16; const out: string[] = [];
  for (const [k, name, w, h, d, cls, m] of list) { const step = w + d * 0.5 + 8; const all = step * m - 8; const c = x + all / 2; for (let i = 0; i < m; i++) out.push(block(x + i * step, y, w, h, d, cls)); const W = Math.max(all, 56); out.push(text([c, y + 22], k, { size: 14 }), text([c, y + 42], name, { cls: 't2' })); x += W + 26; }
  return svg(x, 180, 'Khối lập phương cạnh a + b cắt thành 8 khối: một khối a³, ba tấm a²b, ba thanh ab², một khối b³', ...out);
}
/** a³ − b³ cut into three slabs, all of thickness a − b. */
export function cubeCut(a = 96, b = 44): Svg {
  const y = 138; const c = a - b; const out: string[] = []; 
  // The big cube with the small one missing at the front upper right corner.
  const x = 34; const q = (i: number, j: number, k: number): Pt => [x + i + k * 0.5, y - j - k * 0.38];
  out.push(shape([q(0, 0, 0), q(a, 0, 0), q(a, c, 0), q(c, c, 0), q(c, a, 0), q(0, a, 0)], 'l1 p2'), shape([q(a, 0, 0), q(a, 0, a), q(a, a, a), q(a, a, b), q(a, c, b), q(a, c, 0)], 'l1 p2'), shape([q(0, a, 0), q(c, a, 0), q(c, a, b), q(a, a, b), q(a, a, a), q(0, a, a)], 'l1 p2'), shape([q(c, c, 0), q(a, c, 0), q(a, c, b), q(c, c, b)], 'l1 p3'), shape([q(c, c, b), q(a, c, b), q(a, a, b), q(c, a, b)], 'l1 p3'), shape([q(c, c, 0), q(c, c, b), q(c, a, b), q(c, a, 0)], 'l1 p3'));
  out.push(text([x + a / 2, y + 20], 'a', { cls: 't2' }), text([x - 9, y - a / 2 + 5], 'a', { at: 'end', cls: 't2' }), text([x + a / 2 + 14, y + 44], 'a³ − b³'));
  let X = x + a * 1.5 + 34; out.push(text([X - 17, y - 40], '=', { size: 20 }));
  const list: [number, number, string, string][] = [[a, a, 'a²(a − b)', 'p2'], [a, b, 'ab(a − b)', 'p5'], [b, b, 'b²(a − b)', 'p4']];
  list.forEach(([h, d, name, cls], i) => { out.push(block(X, y, c, h, d, cls)); const wide = Math.max(c + d * 0.5, 74); out.push(text([X + c / 2 + 8, y + 44], name, { size: 14 }), text([X + c / 2, y + 20], 'a − b', { size: 13, cls: 't4' })); X += wide + (i < 2 ? 34 : 6); if (i < 2) out.push(text([X - 16, y - 40], '+', { size: 20 })); });
  return svg(X + 6, y + 56, 'Khối lập phương cạnh a khoét bỏ khối lập phương cạnh b ở góc, cắt thành ba khối hộp cùng có một cạnh a − b', ...out);
}
/** An expression with coloured parts and a name under each. */
export function parts(l: { t: string; name?: string; cls?: string; w?: number }[], alt: string): Svg {
  let x = 14; const out: string[] = []; for (const o of l) { const w = Math.max(o.w ?? o.t.length * 15 + 8, (o.name?.length ?? 0) * 8 + 10); out.push(text([x + w / 2, 38], o.t, { size: 26, cls: `t${o.cls ?? 1}` })); if (o.name) out.push(path(`M${x + 4} 48V54H${x + w - 4}V48`, `l${o.cls ?? 1}`), text([x + w / 2, 74], o.name, { size: 14, cls: `t${o.cls ?? 1}` })); x += w + 4; }
  return svg(x + 12, 84, alt, ...out);
}
/** Terms in rounded cards; the same colour means the same group. */
export function cards(rows: { t: string; cls: string }[][], alt: string): Svg {
  const W = Math.max(...rows.map((r) => r.reduce((n, c) => n + c.t.length * 10 + 28, 0))) + 16; const out: string[] = [];
  rows.forEach((r, i) => { let x = 10; r.forEach((c) => { const w = c.t.length * 10 + 18; out.push(rect(x, 8 + i * 48, w, 36, `l${c.cls} p${c.cls}`, 8), text([x + w / 2, 32 + i * 48], c.t)); x += w + 10; }); });
  return svg(W, rows.length * 48 + 8, alt, ...out);
}
/** Outline of a plot with straight corners, metres turned into pixels by the caller. */
export const plot = (w: number, h: number, alt: string, ...body: string[]) => svg(w, h, alt, ...body);
export { circ, rect, seg, shape, text };
