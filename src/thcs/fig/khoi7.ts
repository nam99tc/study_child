/** Solids with flat faces and their nets: boxes, upright and lying prisms, tanks with water, solids put together. Hidden edges are worked out, not drawn by hand. */
import type { Svg } from '../types';
import { arrow, poly, right, seg, side, svg, text, ticks, type P } from './base';

/** x to the right, y away from the reader, z up. */
export type P3 = [number, number, number];
export interface Solid { pts: P3[]; faces: number[][] }
type Cam = [number, number];
/** How far one step back moves a point to the right and up. */
const CAM: Cam = [0.44, 0.34];

/** A flat shape pushed up from the floor, or pushed back from the reader (the prism then lies down). */
export function extrude(base: P[], h: number, way: 'up' | 'back' = 'up'): Solid {
  const n = base.length; const at = (p: P, t: number): P3 => (way === 'up' ? [p[0], p[1], t] : [p[0], t, p[1]]); const ring = base.map((_, i) => i);
  return { pts: [...base.map((p) => at(p, 0)), ...base.map((p) => at(p, h))], faces: [ring, ring.map((i) => i + n), ...ring.map((i) => [i, (i + 1) % n, ((i + 1) % n) + n, i + n])] };
}
/** Front left, front right, back right, back left; then the same four above. */
export const boxOf = (a: number, b: number, c: number, o: P3 = [0, 0, 0]): Solid => { const s = extrude([[0, 0], [a, 0], [a, b], [0, b]], c); return { ...s, pts: s.pts.map((p) => [p[0] + o[0], p[1] + o[1], p[2] + o[2]]) }; };
export const moved = (s: Solid, o: P3): Solid => ({ ...s, pts: s.pts.map((p) => [p[0] + o[0], p[1] + o[1], p[2] + o[2]]) });
/** A pyramid, to be told apart from prisms. */
export const pyramid = (base: P[], top: P3): Solid => { const n = base.length; return { pts: [...base.map(([x, y]): P3 => [x, y, 0]), top], faces: [base.map((_, i) => i), ...base.map((_, i) => [i, (i + 1) % n, n])] }; };

const flat = (p: P3, k: Cam): P => [p[0] + k[0] * p[1], -(p[2] + k[1] * p[1])];
const mean = (l: P3[]): P3 => [0, 1, 2].map((i) => l.reduce((s, p) => s + p[i], 0) / l.length) as P3;
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dotp = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Which faces of a convex solid are seen. */
const seen = (s: Solid, k: Cam) => { const c = mean(s.pts); return s.faces.map((f) => { let m = cross(sub(s.pts[f[1]], s.pts[f[0]]), sub(s.pts[f[2]], s.pts[f[1]])); if (dotp(m, sub(s.pts[f[0]], c)) < 0) m = [-m[0], -m[1], -m[2]]; return dotp(m, [k[0], -1, k[1]]) > 1e-9; }); };
const edges = (s: Solid) => { const all = new Map<string, { e: [number, number]; f: number[] }>(); s.faces.forEach((f, i) => f.forEach((a, j) => { const b = f[(j + 1) % f.length]; const id = a < b ? `${a}-${b}` : `${b}-${a}`; const x = all.get(id) ?? { e: [a, b] as [number, number], f: [] }; x.f.push(i); all.set(id, x); })); return [...all.values()]; };

export interface Stage { at: (p: P3) => P; W: number; H: number }
/** Fits everything into the width and the greatest height; pad: left, top, right, bottom. */
export function stage(pts: P3[], o: { W?: number; H?: number; pad?: [number, number, number, number]; cam?: Cam } = {}): Stage {
  const [W, top, pad, k] = [o.W ?? 320, o.H ?? 240, o.pad ?? [44, 28, 44, 30], o.cam ?? CAM]; const q = pts.map((p) => flat(p, k));
  const [x0, x1, y0, y1] = [Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[1]))];
  const s = Math.min((W - pad[0] - pad[2]) / (x1 - x0), (top - pad[1] - pad[3]) / (y1 - y0)); const left = pad[0] + (W - pad[0] - pad[2] - (x1 - x0) * s) / 2;
  return { at: (p) => { const [x, y] = flat(p, k); return [left + (x - x0) * s, pad[1] + (y - y0) * s]; }, W, H: Math.round((y1 - y0) * s + pad[1] + pad[3]) };
}
/** One convex solid. `glass`: nothing is coloured, hidden edges are dashed; `firm`: no hidden edges, for solids in front of each other. */
export function draw(st: Stage, s: Solid, o: { tint?: Record<number, string>; firm?: string; cam?: Cam; line?: string } = {}): string {
  const vis = seen(s, o.cam ?? CAM); const p = s.pts.map(st.at); const ink = o.line ?? 'l1';
  const fills = s.faces.map((f, i) => (o.firm && vis[i] ? poly(f.map((j) => p[j]), o.firm) : o.tint?.[i] ? poly(f.map((j) => p[j]), o.tint[i]) : '')).join('');
  const es = edges(s).map((x) => ({ ...x, v: x.f.some((i) => vis[i]) }));
  return fills + (o.firm ? '' : es.filter((x) => !x.v).map((x) => seg(p[x.e[0]], p[x.e[1]], `${ink} dash`)).join('')) + es.filter((x) => x.v).map((x) => seg(p[x.e[0]], p[x.e[1]], ink)).join('');
}
export const centre = (st: Stage, s: Solid): P => st.at(mean(s.pts));
/** Names at the corners, each in the widest gap between the edges that meet there, so no edge runs through a letter. */
export function names(st: Stage, s: Solid, list: string[]): string {
  const c = centre(st, s); const p = s.pts.map(st.at); const es = edges(s);
  return p.map((q, i) => {
    const dirs = es.filter((x) => x.e.includes(i)).map((x) => p[x.e[0] === i ? x.e[1] : x.e[0]]).map((r) => Math.atan2(r[1] - q[1], r[0] - q[0])).sort((a, b) => a - b); const out = Math.atan2(q[1] - c[1], q[0] - c[0]);
    const gaps = dirs.map((a, k) => { const b = k + 1 < dirs.length ? dirs[k + 1] : dirs[0] + 2 * Math.PI; return { m: (a + b) / 2, g: b - a + 0.15 * Math.cos((a + b) / 2 - out) }; }); const u = gaps.reduce((x, y) => (y.g > x.g ? y : x)).m;
    return text([q[0] + 15 * Math.cos(u), q[1] + 14 * Math.sin(u) + 5.5], list[i], { size: 16 });
  }).join('');
}
/** Letters on a light edge, for a size that an edge may pass behind. */
const halo = (t: string, on = 'var(--paper)') => t.replace(/ class="(t\d)">/g, ` style="paint-order:stroke;stroke:${on};stroke-width:4px;stroke-linejoin:round" class="$1">`);
const BLUE = 'color-mix(in srgb, var(--c2) 22%, var(--paper))';
/** A length written beside an edge, outside the solid. */
export const long = (st: Stage, a: P3, b: P3, t: string, from: P, d = 15, cls = 't2') => halo(side(st.at(a), st.at(b), t, from, d, cls));

/** A box with its three sizes: along the front, going back, upwards. */
export function boxFig(a: number, b: number, c: number, o: { t?: [string, string, string]; names?: string[]; alt?: string; W?: number; H?: number; tint?: Record<number, string>; extra?: (st: Stage, s: Solid) => string } = {}): Svg {
  const s = boxOf(a, b, c); const t = o.t; const wide = (x?: string) => (x ? Math.max(30, x.length * 8 + 16) : 30);
  const st = stage(s.pts, { W: o.W, H: o.H, pad: [wide(t?.[2]), 26, wide(t?.[1]), 32] }); const m = centre(st, s);
  return svg(st.W, st.H, o.alt ?? 'Hình hộp chữ nhật', draw(st, s, { tint: o.tint }), o.extra?.(st, s) ?? '', o.names ? names(st, s, o.names) : '', t ? long(st, s.pts[0], s.pts[1], t[0], m, 17) + long(st, s.pts[1], s.pts[2], t[1], m, 19) + long(st, s.pts[0], s.pts[4], t[2], m, 15) : '');
}

/** The base of a prism: corners in order round the shape, what to write beside each side, and lines drawn inside it. */
export interface Base { pts: P[]; t: (string | null)[]; inner?: { a: P; b: P; t?: string; /** The foot b is at a right angle with this side point. */ foot?: P; d?: P; /** Where the text stands, from a (0) to b (1). */ k?: number; /** The text on the left of the line. */ left?: boolean }[]; /** Equal sides, one stroke each. */ eq?: number[]; /** Sides whose size is written on the base itself, where the outside is taken. */ within?: number[]; /** Right angles at these corners. */ sq?: number[] }
export function prismFig(b: Base, h: number, o: { way?: 'up' | 'back'; th?: string; names?: string[]; alt?: string; W?: number; H?: number; plain?: boolean; colour?: string } = {}): Svg {
  const way = o.way ?? 'up'; const n = b.pts.length; const cam: Cam = way === 'up' ? [0.34, 0.58] : CAM; const s = extrude(b.pts, h, way);
  const st = stage(s.pts, { W: o.W, H: o.H, cam, pad: o.plain ? [8, 8, 8, 8] : [66, 32, 60, 32] }); const all = centre(st, s);
  // Sizes stand on the base that is fully seen: the top of an upright prism, the front of a lying one.
  const lift = way === 'up' ? h : 0; const on = (p: P): P3 => (way === 'up' ? [p[0], p[1], lift] : [p[0], 0, p[1]]); const face = way === 'up' ? 1 : 0;
  const mid: P = st.at(on([b.pts.reduce((x, p) => x + p[0], 0) / n, b.pts.reduce((x, p) => x + p[1], 0) / n]));
  const out = [draw(st, s, { cam, tint: o.plain ? undefined : { [face]: o.colour ?? 'p2' } })];
  for (const l of b.inner ?? []) { const [p, q] = [st.at(on(l.a)), st.at(on(l.b))]; out.push(seg(p, q, 'l3 dash')); if (l.foot) out.push(right(p, q, st.at(on(l.foot)), 8)); if (l.t) out.push(halo(text([p[0] + (q[0] - p[0]) * (l.k ?? (way === 'up' ? 0.45 : 0.72)) + (l.d?.[0] ?? (l.left ? -5 : 5)), p[1] + (q[1] - p[1]) * (l.k ?? (way === 'up' ? 0.45 : 0.72)) + (l.d?.[1] ?? 5)], l.t, { size: 15, cls: 't3', at: l.left ? 'end' : 'start' }), BLUE)); }
  for (const i of b.sq ?? []) out.push(right(st.at(on(b.pts[(i + n - 1) % n])), st.at(on(b.pts[i])), st.at(on(b.pts[(i + 1) % n])), 9));
  b.t.forEach((t, i) => { if (!t) return; const [p, q] = [st.at(on(b.pts[i])), st.at(on(b.pts[(i + 1) % n]))]; const turn = b.within?.includes(i); out.push(halo(side(p, q, t, turn ? [p[0] + q[0] - mid[0], p[1] + q[1] - mid[1]] : mid, b.eq?.includes(i) ? 19 : 14), turn ? BLUE : undefined)); });
  for (const i of b.eq ?? []) out.push(ticks(st.at(on(b.pts[i])), st.at(on(b.pts[(i + 1) % n]))));
  if (o.th) {
    // The edge furthest to the left of an upright prism, the lowest one on the right of a lying one.
    const order = b.pts.map((_, i) => i); const e = way === 'up' ? order.reduce((x, i) => (st.at(s.pts[i])[0] < st.at(s.pts[x])[0] ? i : x)) : order.reduce((x, i) => (b.pts[i][0] - b.pts[i][1] * 1.2 > b.pts[x][0] - b.pts[x][1] * 1.2 ? i : x));
    out.push(halo(side(st.at(s.pts[e]), st.at(s.pts[e + n]), o.th, all, 17, 't4')));
  }
  if (o.names) out.push(names(st, s, o.names));
  return svg(st.W, st.H, o.alt ?? 'Hình lăng trụ đứng', ...out);
}

const len = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The net of a prism: side faces in a row, a base on the top and one on the bottom. `fault` spoils it on purpose. */
export function netFig(b: Base, h: number, o: { on?: [number, number]; fault?: 'same' | 'less' | 'more' | 'single'; sizes?: boolean; th?: string; W?: number; H?: number; alt?: string } = {}): Svg {
  const n = b.pts.length; const w = b.pts.map((p, i) => len(p, b.pts[(i + 1) % n])); const [u, d] = o.on ?? [0, 0];
  const row = o.fault === 'less' ? w.slice(0, -1) : o.fault === 'more' ? [...w, w[0]] : w; const x = row.reduce<number[]>((l, v) => [...l, l[l.length - 1] + v], [0]);
  /** Base laid against side i, above (-1) or below (+1) the row. */
  const lay = (i: number, s: 1 | -1): P[] => { const [p, q] = [b.pts[i], b.pts[(i + 1) % n]]; const [c, e] = [(q[0] - p[0]) / w[i], (q[1] - p[1]) / w[i]]; return b.pts.map((r) => { const [dx, dy] = [r[0] - p[0], r[1] - p[1]]; return [x[i] + dx * c + dy * e, (s > 0 ? h : 0) + s * (-dx * e + dy * c)]; }); };
  const shapes = [lay(u, -1), ...(o.fault === 'single' ? [] : [o.fault === 'same' ? lay(d, -1) : lay(d, 1)])]; const strip: P[][] = row.map((v, i) => [[x[i], 0], [x[i] + v, 0], [x[i] + v, h], [x[i], h]]);
  const every = [...shapes.flat(), ...strip.flat()]; const [x0, x1, y0, y1] = [Math.min(...every.map((p) => p[0])), Math.max(...every.map((p) => p[0])), Math.min(...every.map((p) => p[1])), Math.max(...every.map((p) => p[1]))];
  const [W, top] = [o.W ?? 340, o.H ?? 250]; const pad = o.sizes || o.th ? [(o.th?.length ?? 0) > 3 ? 62 : 30, 12, 14, 12] : [8, 8, 8, 8]; const s = Math.min((W - pad[0] - pad[2]) / (x1 - x0), (top - pad[1] - pad[3]) / (y1 - y0)); const left = pad[0] + (W - pad[0] - pad[2] - (x1 - x0) * s) / 2;
  const at = (p: P): P => [left + (p[0] - x0) * s, pad[1] + (p[1] - y0) * s]; const out = [...strip.map((r) => poly(r.map(at), 'l1 p4')), ...shapes.map((r) => poly(r.map(at), 'l1 p2'))];
  if (o.sizes) strip.forEach((r, i) => { const t = b.t[i] ?? b.t.find((v, j) => v && Math.abs(w[j] - w[i]) < 1e-6); if (t) out.push(text([at([x[i] + row[i] / 2, 0])[0], at([0, h])[1] - 8], t.length * 8.6 + 4 > row[i] * s ? t.split(' ')[0] : t, { size: 14, cls: 't2' })); });
  if (o.th) out.push(text([at([0, 0])[0] - 7, at([0, h / 2])[1] + 5], o.th, { size: 15, cls: 't4', at: 'end' }));
  return svg(W, Math.round((y1 - y0) * s + pad[1] + pad[3]), o.alt ?? 'Hình khai triển', ...out);
}

/** Six (or other) squares on a grid, "XX..|.XXX|...X"; `t` writes in them, in reading order. */
export const cells = (s: string): P[] => s.split('|').flatMap((l, y) => [...l].flatMap((c, x): P[] => (c === 'X' ? [[x, y]] : [])));
export function squares(list: P[], o: { t?: string[]; cell?: number; mark?: Record<number, string>; alt?: string } = {}): Svg {
  const u = o.cell ?? 30; const [x0, y0] = [Math.min(...list.map((p) => p[0])), Math.min(...list.map((p) => p[1]))]; const [w, h] = [Math.max(...list.map((p) => p[0])) - x0 + 1, Math.max(...list.map((p) => p[1])) - y0 + 1]; const W = Math.max(5 * u + 12, w * u + 12); const left = (W - w * u) / 2;
  return svg(W, h * u + 12, o.alt ?? 'Hình gồm các ô vuông bằng nhau', ...list.map(([x, y], i) => poly([[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]): P => [left + (x - x0 + a) * u, 6 + (y - y0 + b) * u]), `l1 ${o.mark?.[i] ?? 'p2'}`) + (o.t ? text([left + (x - x0 + 0.5) * u, 6 + (y - y0 + 0.5) * u + 6], o.t[i], { size: 17 }) : '')));
}
/** Rolls a cube over the squares; tells which face each one covers (0 and 1, 2 and 3, 4 and 5 are opposite), or null when they do not fold into a cube. */
export function fold(list: P[]): number[] | null {
  type Die = { d: number; u: number; n: number; s: number; e: number; w: number }; const got = new Map<string, number>(); const has = new Set(list.map(String));
  const go = (p: P, o: Die) => { if (got.has(String(p))) return; got.set(String(p), o.d); const next: [P, Die][] = [[[p[0] + 1, p[1]], { ...o, d: o.e, e: o.u, u: o.w, w: o.d }], [[p[0] - 1, p[1]], { ...o, d: o.w, w: o.u, u: o.e, e: o.d }], [[p[0], p[1] - 1], { ...o, d: o.n, n: o.u, u: o.s, s: o.d }], [[p[0], p[1] + 1], { ...o, d: o.s, s: o.u, u: o.n, n: o.d }]]; next.forEach(([q, r]) => { if (has.has(String(q))) go(q, r); }); };
  go(list[0], { d: 0, u: 1, n: 2, s: 3, e: 4, w: 5 }); const out = list.map((p) => got.get(String(p)) ?? -1);
  return list.length === 6 && new Set(out).size === 6 && !out.includes(-1) ? out : null;
}

/** An open tank with water up to `z`; `was` is the level before, dashed. */
export function tank(a: number, b: number, c: number, z: number, o: { t?: [string, string, string]; tz?: string; was?: number; twas?: string; inside?: { s: Solid; cls: string }[]; alt?: string; W?: number; H?: number } = {}): Svg {
  const s = boxOf(a, b, c); const st = stage([...s.pts, ...(o.inside ?? []).flatMap((x) => x.s.pts)], { W: o.W ?? 340, H: o.H, pad: [66, 16, 92, 32] }); const m = centre(st, s); const at = st.at; const out: string[] = [];
  if (z > 0) out.push(poly([at([0, 0, 0]), at([a, 0, 0]), at([a, b, 0]), at([a, b, z]), at([0, b, z]), at([0, 0, z])], 'p7'));
  out.push((o.inside ?? []).map((x) => draw(st, x.s, { firm: x.cls })).join(''));
  out.push(draw(st, s)); const ring = (v: number, cls: string) => poly([at([0, 0, v]), at([a, 0, v]), at([a, b, v]), at([0, b, v])], cls);
  if (z > 0) out.push(ring(z, 'l7')); if (o.was !== undefined) out.push(ring(o.was, 'l5 dash'));
  const close = o.was !== undefined && Math.abs(at([0, 0, z])[1] - at([0, 0, o.was])[1]) < 17; const mark = (v: number, t: string, cls: string, dy = 0) => { const p = at([a, b, v]); out.push(seg(p, [p[0] + 12, p[1]], cls.replace('t', 'l')), text([p[0] + 16, p[1] + 5 + dy], t, { size: 14, at: 'start', cls })); };
  if (o.tz) mark(z, o.tz, 't7', close ? (z > (o.was ?? 0) ? -6 : 7) : 0); if (o.twas && o.was !== undefined) mark(o.was, o.twas, 't5', close ? (z > o.was ? 7 : -6) : 0);
  if (o.t) out.push(long(st, s.pts[0], s.pts[1], o.t[0], m, 17), long(st, s.pts[1], s.pts[2], o.t[1], m, 17), long(st, s.pts[0], s.pts[4], o.t[2], m, 16));
  return svg(st.W, st.H, o.alt ?? 'Bể nước dạng hình hộp chữ nhật', ...out);
}
/** Solids standing together, drawn in the given order (the far ones first), with lengths beside chosen lines. */
export function heap(list: { s: Solid; cls: string }[], dims: { a: P3; b: P3; t: string; /** Which way the text goes from the middle of the line. */ d: P; cls?: string; arrow?: boolean }[], o: { W?: number; H?: number; pad?: [number, number, number, number]; alt: string; extra?: (st: Stage) => string }): Svg {
  const st = stage(list.flatMap((x) => x.s.pts), { W: o.W ?? 340, H: o.H ?? 250, pad: o.pad ?? [66, 24, 60, 34] });
  return svg(st.W, st.H, o.alt, ...list.map((x) => draw(st, x.s, { firm: x.cls })), o.extra?.(st) ?? '', ...dims.map((x) => { const [p, q] = [st.at(x.a), st.at(x.b)]; const m: P = [(p[0] + q[0]) / 2 + x.d[0], (p[1] + q[1]) / 2 + x.d[1]]; const off: P = [x.d[0] * 0.45, x.d[1] * 0.45]; const [e, f]: [P, P] = [[p[0] + off[0], p[1] + off[1]], [q[0] + off[0], q[1] + off[1]]]; return (x.arrow ? arrow(e, f, 'soft', 6) + arrow(f, e, 'soft', 6) : '') + halo(text([m[0], m[1] + 5], x.t, { size: 15, cls: x.cls ?? 't2', at: Math.abs(x.d[0]) < 6 ? 'middle' : x.d[0] < 0 ? 'end' : 'start' })); }));
}
/** A bar with a square or rectangular hole right through it, seen from the front: outside w × v, hole from x1 to x2 and z1 to z2. */
export function pipe(w: number, v: number, x1: number, x2: number, z1: number, z2: number, l: number, t: { w: string; v: string; l: string; iw: string; /** Left out for a square hole. */ iv?: string }, alt: string): Svg {
  const s = boxOf(w, l, v); const st = stage(s.pts, { W: 340, H: 230, pad: [64, 14, 60, 34] }); const at = st.at; const m = centre(st, s); const f = (x: number, z: number) => at([x, 0, z]); const back = at([x1, l, z1]); const c = f(x1, z1);
  // Inside the hole one sees its left wall and its floor; the line between them runs back from the corner.
  const k = Math.min((f(x2, z1)[0] - c[0]) / (back[0] - c[0]), (c[1] - f(x1, z2)[1]) / (c[1] - back[1]), 1); const e: P = [c[0] + k * (back[0] - c[0]), c[1] + k * (back[1] - c[1])];
  return svg(st.W, st.H, alt, draw(st, s, { firm: 'p2' }), poly([f(x1, z1), f(x2, z1), f(x2, z2), f(x1, z2)], 'l1 metal'), seg(c, e), long(st, s.pts[0], s.pts[1], t.w, m, 17), long(st, s.pts[1], s.pts[2], t.l, m, 17), long(st, s.pts[0], s.pts[4], t.v, m, 16), text([f(x1, z2)[0] + 6, f(x1, z2)[1] + 17], t.iw, { size: 14, at: 'start' }), t.iv ? text([f(x2, z1)[0] + 5, (f(x2, z1)[1] + f(x2, z2)[1]) / 2 + 5], t.iv, { size: 14, cls: 't3', at: 'start' }) : '');
}
