/** Triangles with marks: points in ordinary coordinates (y goes up), scaled to the canvas; labels look for a free place by themselves. */
import { dot, path, seg, svg, text, type P } from './base';
import type { Svg } from '../types';

export type Pts = Record<string, P>;
const RAD = Math.PI / 180;
export const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** The point at distance r from c, in direction deg (counterclockwise from the right). */
export const go = (c: P, deg: number, r: number): P => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
/** a + t(b - a): t = 1/2 is the midpoint, t = 2 doubles the segment, t < 0 lies on the opposite ray. */
export const on = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** The point at distance r from a on ray ab. */
export const cut = (a: P, b: P, r: number): P => on(a, b, r / dist(a, b));
export const foot = (p: P, a: P, b: P): P => on(a, b, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2);
/** Where lines ab and cd meet. */
export const meet = (a: P, b: P, c: P, d: P): P => { const [ux, uy, vx, vy] = [b[0] - a[0], b[1] - a[1], d[0] - c[0], d[1] - c[1]]; return on(a, b, ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / (ux * vy - uy * vx)); };
/** Where the bisector of angle bac meets line bc. */
export const bisect = (a: P, b: P, c: P): P => on(b, c, dist(a, b) / (dist(a, b) + dist(a, c)));
/** The third corner over bc, seen from b under angle B and from c under angle C. */
export const apex = (B: number, C: number, base = 10): Pts => { const x = (base * Math.tan(C * RAD)) / (Math.tan(B * RAD) + Math.tan(C * RAD)); return { A: B === 90 ? [0, base * Math.tan(C * RAD)] : C === 90 ? [base, base * Math.tan(B * RAD)] : [x, x * Math.tan(B * RAD)], B: [0, 0], C: [base, 0] }; };
/** The same shape elsewhere: names of the copies in the order of `from`, turned by deg, mirrored if wanted, shifted so that its box starts at (x, y). */
export function copy(pts: Pts, from: string, to: string, x: number, y = 0, deg = 0, flip = false): Pts {
  const l = [...from].map((k): P => { const [a, b] = pts[k]; const [u, v] = [flip ? -a : a, b]; return [u * Math.cos(deg * RAD) - v * Math.sin(deg * RAD), u * Math.sin(deg * RAD) + v * Math.cos(deg * RAD)]; });
  const [mx, my] = [Math.min(...l.map((p) => p[0])), Math.min(...l.map((p) => p[1]))]; return Object.fromEntries([...to].map((k, i) => [k, [l[i][0] - mx + x, l[i][1] - my + y] as P]));
}

export interface Draw {
  /** Segments: "AB BC CA:2 AM:4d", a digit for the colour, d for a dashed line. */
  s: string;
  /** Equal segments, groups set apart by commas: "AB DE, BC EF". */
  t?: string;
  /** Angles: "BAC=50° ABC:2 ACB:2*2" (label, colour, number of arcs). */
  a?: string;
  /** Right angles. */
  r?: string;
  /** Lengths written beside segments. */
  l?: Record<string, string>;
  /** Names not to be written. */
  no?: string;
  w?: number; h?: number; alt?: string;
}
const letters = (t: string) => t.match(/[A-Za-z]/g) ?? [];
/** Capital letters are points with a dot, small letters only name a ray or a line. */
export function draw(pts: Pts, o: Draw): Svg {
  const all = Object.values(pts); const [x0, x1, y0, y1] = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))];
  const [mw, mh, px, py] = [o.w ?? 320, (o.h ?? 210) + (o.l ? 20 : 0), 30, o.l ? 36 : 26]; const k = Math.min((mw - 2 * px) / (x1 - x0 || 1), (mh - 2 * py) / (y1 - y0 || 1)); const W = Math.max(150, Math.round((x1 - x0) * k + 2 * px)), H = Math.round((y1 - y0) * k + 2 * py); const left = (W - (x1 - x0) * k) / 2;
  const q: Pts = Object.fromEntries(Object.entries(pts).map(([n, p]) => [n, [left + (p[0] - x0) * k, H - py - (p[1] - y0) * k] as P])); const out: string[] = []; const ink: [P, P][] = []; const boxes: [number, number, number, number][] = [];
  const get = (name: string) => { if (!q[name]) throw new Error(`no point ${name}`); return q[name]; };
  for (const w of o.s.split(' ')) { const [n, c = '1'] = w.split(':'); const [a, b] = letters(n).map(get); ink.push([a, b]); out.push(seg(a, b, `l${c[0]}${c.includes('d') ? ' dash' : ''}`)); }
  const hits = (b: number[], [p, z]: [P, P]) => { let [t0, t1] = [0, 1]; for (const [d, lo, hi] of [[z[0] - p[0], b[0] - p[0], b[2] - p[0]], [z[1] - p[1], b[1] - p[1], b[3] - p[1]]]) { if (Math.abs(d) < 1e-9) { if (lo > 0 || hi < 0) return false; } else { const [u, v] = d > 0 ? [lo / d, hi / d] : [hi / d, lo / d]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } } return t0 < t1; };
  /** Tries the places in turn and keeps the cheapest one. */
  const put = (label: string, places: [P, number][], size: number, cls: string) => {
    const [hw, hh] = [(label.length * size * 0.56) / 2, size * 0.38]; let best = 1e9; let at: P = places[0][0]; let area = [0, 0, 0, 0];
    for (const [c, cost] of places) { const b = [c[0] - hw - 1.5, c[1] - hh - 1.5, c[0] + hw + 1.5, c[1] + hh + 1.5]; const bad = cost + ink.filter((s) => hits(b, s)).length * 100 + boxes.filter((e) => e[0] < b[2] && b[0] < e[2] && e[1] < b[3] && b[1] < e[3]).length * 120 + (b[0] < 0 || b[1] < 0 || b[2] > W || b[3] > H ? 200 : 0); if (bad < best) { best = bad; at = c; area = b; } }
    boxes.push(area as [number, number, number, number]); out.push(text([at[0], at[1] + size * 0.35], label, { size, cls }));
  };
  const turn = (p: P, c: P) => Math.atan2(p[1] - c[1], p[0] - c[0]); const near = (c: P, u: number, r: number): P => [c[0] + r * Math.cos(u), c[1] + r * Math.sin(u)];
  for (const w of o.r?.split(' ') ?? []) { const [a, b, c] = letters(w).map(get); const [u, v] = [near(b, turn(a, b), 10), near(b, turn(c, b), 10)]; const m: P = [u[0] + v[0] - b[0], u[1] + v[1] - b[1]]; ink.push([u, m], [m, v]); out.push(seg(u, m), seg(m, v)); }
  const seen: Record<string, number> = {}; const later: (() => void)[] = [];
  for (const w of o.a?.split(' ') ?? []) {
    const [, n, label = '', c = '3', times = '1'] = /^([A-Za-z]{3})(?:=([^:*]+))?(?::(\d))?(?:\*(\d))?$/.exec(w)!; const [a, b, e] = letters(n).map(get); const s = turn(a, b); let d = turn(e, b) - s; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const corner = letters(n)[1]; const i = seen[corner] ?? 0; seen[corner] = i + 1; const r = (Math.abs(d) < 0.5 ? 32 : Math.abs(d) < 0.9 ? 24 : 18) + i * 5;
    for (let m = 0; m < Number(times); m++) { const g = r + m * 4; const [u, v] = [near(b, s, g), near(b, s + d, g)]; out.push(path(`M${u[0].toFixed(1)} ${u[1].toFixed(1)}A${g} ${g} 0 0 ${d > 0 ? 1 : 0} ${v[0].toFixed(1)} ${v[1].toFixed(1)}`, `l${c}`)); for (let z = 0; z < 8; z++) ink.push([near(b, s + (d * z) / 8, g), near(b, s + (d * (z + 1)) / 8, g)]); }
    if (label) later.push(() => put(label, Array.from({ length: 26 }, (_, z): [P, number][] => [0, -0.12, 0.12, -0.22, 0.22].map((off) => [near(b, s + d * (0.5 + off), r + Number(times) * 4 + 5 + z * 2.5), z + Math.abs(off) * 20])).flat(), 14, `t${c}`));
  }
  (o.t?.split(', ') ?? []).forEach((group, i) => { for (const w of group.split(' ')) { const [a, b] = letters(w).map(get); const u = turn(b, a); for (let z = 0; z <= i; z++) { const c = near(on(a, b, 0.5), u, (z - i / 2) * 5); const [p, e] = [near(c, u + 1.35, 6), near(c, u + 1.35, -6)]; ink.push([p, e]); out.push(seg(p, e)); } } });
  later.forEach((f) => f());
  for (const [n, p] of Object.entries(q)) {
    if (/[A-Z]/.test(n)) out.push(dot(p, 'f1', 2.8)); if (o.no?.includes(n)) continue;
    const dirs = ink.flatMap(([a, b]) => { const f = [a, b].filter((e) => dist(e, p) > 3); const len = dist(a, b); if (dist(a, p) + dist(b, p) - len > 0.2) return []; return f.map((e) => turn(e, p)); }).sort((a, b) => a - b);
    let want = -Math.PI / 2, gap = 0; dirs.forEach((d, i) => { const e = i + 1 < dirs.length ? dirs[i + 1] : dirs[0] + 2 * Math.PI; if (e - d > gap) { gap = e - d; want = (d + e) / 2; } });
    put(n, [12, 14, 17, 21].flatMap((r, j) => Array.from({ length: 24 }, (_, z): [P, number] => { const u = want + (z * Math.PI) / 12; return [near(p, u, r), j * 4 + Math.min(z, 24 - z) * 1.5]; })), 15, 't1');
  }
  for (const [n, label] of Object.entries(o.l ?? {})) { const [a, b] = letters(n).map(get); const u = turn(b, a) + Math.PI / 2; const hw = label.length * 3.9; put(label, [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].flatMap((t, i) => [1, -1].flatMap((side) => [0, 4, 8, 14, 20].map((more, j): [P, number] => [near(on(a, b, t), u, side * (8 + hw * Math.abs(Math.cos(u)) + more)), i * 3 + j * 3]))), 14, 't2'); }
  return svg(W, H, o.alt ?? `Hình vẽ có các điểm ${Object.keys(pts).filter((n) => /[A-Z]/.test(n)).join(', ')}`, ...out);
}
