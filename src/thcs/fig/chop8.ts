/** Regular pyramids with a triangle or a square below: the solid with its height and slant height, its nets, and side faces laid flat. */
import type { Svg } from '../types';
import { angle, dot, poly, right, seg, svg, tag, text, type P } from './base';
import { centre, draw, long, pyramid, stage, type P3, type Solid } from './khoi7';

export type Sides = 3 | 4;
/** The triangle turns one corner to the reader, the square one side. */
const CAMS: Record<Sides, P> = { 3: [0.36, 0.36], 4: [0.44, 0.34] };
const R3 = Math.sqrt(3) / 2;
/** Corners A, B, C(, D); B C is the side on the right that carries the slant height. */
export const ground = (k: Sides, a: number): P[] => (k === 3 ? [[0, a * R3], [a / 2, 0], [a, a * R3]] : [[0, 0], [a, 0], [a, a], [0, a]]);
export const middle = (k: Sides, a: number): P => (k === 3 ? [a / 2, (a * R3 * 2) / 3] : [a / 2, a / 2]);
export const regular = (k: Sides, a: number, h: number): Solid => { const [x, y] = middle(k, a); return pyramid(ground(k, a), [x, y, h]); };
/** Letters keep a light edge where a line passes behind. */
export const halo = (t: string, on = 'var(--paper)') => t.replace(/ class="(t\w)">/g, ` style="paint-order:stroke;stroke:${on};stroke-width:4px;stroke-linejoin:round" class="$1">`);

export interface PyrOpt {
  /** Corners in order, then the top. */
  names?: string[]; o?: string; m?: string;
  /** Lengths: side of the base, height, slant height, side edge. */
  a?: string; h?: string; d?: string; b?: string;
  /** Draw the height, the slant height, the line between their feet, the diagonals of a square base. */
  high?: boolean; slant?: boolean; foot?: boolean; cross?: boolean;
  W?: number; H?: number; alt?: string; tint?: Record<number, string>; plain?: boolean;
}
export function pyrFig(k: Sides, a: number, h: number, o: PyrOpt = {}): Svg {
  const cam = CAMS[k]; const tall = Math.min(1.3 * a, Math.max((k === 3 ? 0.75 : o.names ? 0.85 : 0.62) * a, h)); const s = regular(k, a, tall);
  const st = stage(s.pts, { W: o.W ?? 320, H: o.H ?? 250, cam, pad: o.plain ? [8, 8, 8, 8] : [46, 28, 46, 32] }); const at = st.at; const c = centre(st, s);
  const [x, y] = middle(k, a); const O: P3 = [x, y, 0]; const top = s.pts[k]; const [B, C] = [s.pts[1], s.pts[2]]; const M: P3 = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2, 0];
  const [po, pm, pt] = [at(O), at(M), at(top)]; const out = [draw(st, s, { cam, tint: o.tint })];
  const between = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  if (o.cross) out.push(seg(at(s.pts[0]), at(s.pts[2]), 'soft dash'), seg(at(s.pts[1]), at(s.pts[3]), 'soft dash'));
  if (o.foot) out.push(seg(po, pm, 'l5 dash'));
  if (o.high || o.h) out.push(seg(pt, po, 'l3 dash'), right(pt, po, pm, 9), dot(po, 'f3', 3));
  if (o.slant || o.d) out.push(seg(pt, pm, 'l4'), right(pt, pm, at(C), 9), dot(pm, 'f4', 3));
  if (o.h) { const p = between(pt, po, 0.6); out.push(halo(text([p[0] - 6, p[1] + 5], o.h, { size: 15, cls: 't3', at: 'end' }))); }
  if (o.d) { const p = between(pt, pm, k === 3 ? 0.68 : 0.62); out.push(halo(text([p[0] + 7, p[1] + 5], o.d, { size: 15, cls: 't4', at: 'start' }))); }
  if (o.a) out.push(k === 3 ? long(st, s.pts[1], s.pts[2], o.a, c, 17) : long(st, s.pts[0], s.pts[1], o.a, c, 17));
  if (o.b) out.push(long(st, s.pts[0], top, o.b, c, 15, 't5'));
  if (o.o) out.push(halo(text([po[0] - 5, po[1] + 17], o.o, { size: 15, cls: 't3', at: 'end' })));
  if (o.m) out.push(halo(text([pm[0] + 7, pm[1] + 17], o.m, { size: 15, cls: 't4', at: 'start' })));
  if (o.names) s.pts.forEach((p, i) => { const q = at(p); const low = k === 3 ? i === 1 : i < 2; out.push(i === k ? text([q[0], q[1] - 8], o.names![i]) : low ? text([q[0] + (k === 3 ? 0 : i ? 5 : -5), q[1] + 19], o.names![i]) : tag(q, o.names![i], i === 3 ? [q[0] + 10, q[1] + 6] : [q[0] + (i ? -10 : 10), q[1]], 14)); });
  return svg(st.W, st.H, o.alt ?? (k === 3 ? 'Hình chóp tam giác đều' : 'Hình chóp tứ giác đều'), ...out);
}

const fitted = (shapes: P[][], W: number, H: number, pad: number) => { const all = shapes.flat(); const [x0, x1, y0, y1] = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))]; const s = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0)); return (p: P): P => [(W - (x1 - x0) * s) / 2 + (p[0] - x0) * s, (H - (y1 - y0) * s) / 2 + (p[1] - y0) * s]; };
const spun = (l: P[], t: number): P[] => l.map(([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]);
/** A regular polygon round the origin, one side flat below. */
const ring = (k: number, a: number): P[] => { const R = a / 2 / Math.sin(Math.PI / k); return Array.from({ length: k }, (_, i) => { const u = Math.PI / 2 - Math.PI / k + (i * 2 * Math.PI) / k; return [R * Math.cos(u), R * Math.sin(u)]; }); };
/** The top of the triangle standing outside on side p q. */
const outer = (p: P, q: P, d: number): P => { const m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; const n = Math.hypot(m[0], m[1]); return [m[0] + (m[0] / n) * d, m[1] + (m[1] / n) * d]; };
/** The base in the middle with a triangle on each side; `flaps`: height of each one, 0 for none. */
export function starNet(k: number, a: number, flaps: number[], o: { a?: string; d?: string; turn?: number; W?: number; H?: number; alt?: string } = {}): Svg {
  const b = spun(ring(k, a), o.turn ?? 0); const sides = b.map((p, i): [P, P] => [p, b[(i + 1) % k]]); const tops = sides.map(([p, q], i) => (flaps[i] ? outer(p, q, flaps[i]) : null)); const shapes = [b, ...sides.flatMap(([p, q], i) => (tops[i] ? [[p, q, tops[i] as P]] : []))];
  const [W, H] = [o.W ?? 220, o.H ?? 160]; const at = fitted(shapes, W, H, 10); const out = shapes.map((s, i) => poly(s.map(at), `l1 ${i ? 'p4' : 'p2'}`));
  if (o.a) { const [p, q] = sides[0].map(at); out.push(text([(p[0] + q[0]) / 2, p[1] - 8], o.a, { size: 15, cls: 't2' })); }
  if (o.d) { const i = k === 3 ? 2 : 3; const [p, q] = sides[i]; const [m, t] = [at([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]), at(tops[i] as P)]; out.push(seg(t, m, 'l3 dash'), right(t, m, at(p), 8), halo(text([(m[0] + t[0]) / 2 + (k === 3 ? -4 : 0), (m[1] + t[1]) / 2 + (k === 3 ? 18 : -7)], o.d, { size: 15, cls: 't3' }))); }
  return svg(W, H, o.alt ?? 'Một đáy ở giữa, các tam giác ở quanh đáy', ...out);
}
/** `n` equal triangles in a fan round the top, a base of k sides on one of them. */
export function fanNet(k: number, n: number, a: number, d: number, o: { on?: number; turn?: number; W?: number; H?: number; alt?: string } = {}): Svg {
  const l = Math.hypot(d, a / 2); const u = 2 * Math.atan(a / 2 / d); const p = (i: number): P => [l * Math.cos(Math.PI / 2 + (n / 2 - i) * u), l * Math.sin(Math.PI / 2 + (n / 2 - i) * u)]; const on = o.on ?? 1;
  const [A, B] = [p(on), p(on + 1)]; const m: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; const nrm: P = [m[0] / d, m[1] / d]; const r = a / 2 / Math.tan(Math.PI / k); const c: P = [m[0] + nrm[0] * r, m[1] + nrm[1] * r]; const t = Math.atan2(-nrm[1], -nrm[0]) - Math.PI / 2;
  const base = spun(ring(k, a), t).map(([x, y]): P => [x + c[0], y + c[1]]); const shapes = [base, ...Array.from({ length: n }, (_, i): P[] => [[0, 0], p(i), p(i + 1)])].map((s) => spun(s, o.turn ?? 0));
  const [W, H] = [o.W ?? 220, o.H ?? 160]; const at = fitted(shapes, W, H, 8);
  return svg(W, H, o.alt ?? 'Các tam giác xòe quanh một đỉnh, đáy gắn vào một tam giác', ...shapes.map((s, i) => poly(s.map(at), `l1 ${i ? 'p4' : 'p2'}`)));
}
/** Side faces opened round the top S: `names` under the corners; a straight way from one outer edge to the other, at shares m and n of them. */
export function opened(n: number, deg: number, o: { names: string[]; m?: number; n?: number; M?: string; N?: string; sm?: string; sn?: string; total?: string; each?: string; foot?: string; W?: number; H?: number; alt?: string }): Svg {
  const u = (deg * Math.PI) / 180; const p = (i: number, t = 1): P => { const v = Math.PI / 2 + (n / 2 - i) * u; return [t * Math.cos(v), t * Math.sin(v)]; }; const S: P = [0, 0]; const rim = Array.from({ length: n + 1 }, (_, i) => p(i)); const [W, H] = [o.W ?? 340, o.H ?? 250]; const at = fitted([[S, ...rim]], W, H, 34);
  const [m, w] = [p(0, o.m ?? 1), p(n, o.n ?? 1)]; const [pm, pn, ps] = [at(m), at(w), at(S)]; const out = rim.slice(0, -1).map((q, i) => poly([S, q, rim[i + 1]].map(at), 'l1 p2'));
  out.push(seg(pm, pn, 'l3 thick'), dot(pm, 'f3'), dot(pn, 'f3'), text([ps[0], ps[1] - 10], 'S'));
  rim.forEach((q, i) => out.push(tag(at(q), o.names[i], ps, 17)));
  if (o.M) out.push(halo(tag(pm, o.M, [pm[0] + 10, pm[1] + 2], 15, 't3'))); if (o.N) out.push(halo(tag(pn, o.N, [pn[0] - 10, pn[1] + 2], 15, 't3')));
  const near = (q: P, t: string, left: boolean) => { const c: P = [(ps[0] + q[0]) / 2, (ps[1] + q[1]) / 2]; return halo(text([c[0] + (left ? -9 : 9), c[1]], t, { size: 14, cls: 't2', at: left ? 'end' : 'start' })); };
  if (o.sm) out.push(near(pm, o.sm, true)); if (o.sn) out.push(near(pn, o.sn, false));
  if (o.total) out.push(angle(at(rim[0]), ps, at(rim[n]), { r: 26 }), halo(text([ps[0], ps[1] + 46], o.total, { size: 14, cls: 't3' }), 'color-mix(in srgb, var(--c2) 14%, var(--paper))'));
  if (o.foot) { const f = at(p(1, Math.cos(u))); out.push(right(at(rim[0]), f, ps, 9), halo(tag(f, o.foot, [f[0] - 8, f[1] - 8], 17, 't3'))); }
  return svg(W, H, o.alt ?? 'Các mặt bên trải phẳng quanh đỉnh S', ...out);
}
/** Two regular pyramids on one square base, one up and one down. */
export const twin = (a: number, h: number, g: number): Solid => ({ pts: [...ground(4, a).map(([x, y]): P3 => [x, y, 0]), [a / 2, a / 2, h], [a / 2, a / 2, -g]], faces: [0, 1, 2, 3].flatMap((i) => [[i, (i + 1) % 4, 4], [i, (i + 1) % 4, 5]]) });
