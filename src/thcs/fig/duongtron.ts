/** Figures with circles: points in ordinary coordinates (y goes up), circles, arcs, tinted regions; labels look for a free place by themselves. */
import { dot, path, seg, svg, text, type P } from './base';
import { dist, go, on, type Pts } from './tamgiac';
import type { Svg } from '../types';

/** A corner of a region, or an arc that leads to the next one. */
export type Turn = P | { to: P; r: number; /** Counterclockwise. */ ccw?: boolean; /** More than half a circle. */ big?: boolean };
export const arcTo = (c: P, r: number, from: number, to: number): Turn => ({ to: go(c, to, r), r, ccw: to > from, big: Math.abs(to - from) > 180 });
export const disc = (c: P, r: number): Turn[] => [go(c, 0, r), arcTo(c, r, 0, 180), arcTo(c, r, 180, 360)];
/** From angle a counterclockwise to angle b. */
export const sector = (c: P, r: number, a: number, b: number): Turn[] => [c, go(c, a, r), arcTo(c, r, a, b)];
/** Between a chord and its arc. */
export const bow = (c: P, r: number, a: number, b: number): Turn[] => [go(c, a, r), arcTo(c, r, a, b)];
/** A part of a ring. */
export const band = (c: P, R: number, r: number, a: number, b: number): Turn[] => [go(c, a, R), arcTo(c, R, a, b), go(c, b, r), arcTo(c, r, b, a)];
/** Where two circles meet; the one on the left of the way from a to b comes first. */
export const cross = (a: P, R: number, b: P, r: number): [P, P] => { const d = dist(a, b); const x = (R * R - r * r + d * d) / (2 * d); const y = Math.sqrt(Math.max(0, R * R - x * x)); const u = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; const m = go(a, u, x); return [go(m, u + 90, y), go(m, u - 90, y)]; };
/** Where the tangents from m touch the circle; the one on the left of the way from m to c comes first. */
export const touch = (m: P, c: P, r: number): [P, P] => { const d = dist(m, c); const u = Math.atan2(m[1] - c[1], m[0] - c[0]) * 180 / Math.PI; const k = Math.acos(r / d) * 180 / Math.PI; return [go(c, u - k, r), go(c, u + k, r)]; };

export interface Scene {
  /** Circles: centre, radius, class. */
  c?: [P, number, string?][];
  /** Arcs counterclockwise from one angle to another: centre, radius, from, to, class. */
  arc?: [P, number, number, number, string?][];
  /** Regions under everything else: class, then one or more outlines (a hole is an outline inside another). */
  f?: [string, ...Turn[][]][];
  /** Segments: "AB BC:2 AM:4d", a digit for the colour, d for a dashed line. */
  s?: string;
  /** Equal segments, groups set apart by commas: "AB DE, BC EF". */
  t?: string;
  /** Angles: "BAC=50° ABC:2 ACB:2*2" (label, colour, number of arcs). */
  a?: string;
  /** Right angles. */
  r?: string;
  /** Lengths written beside segments. */
  l?: Record<string, string>;
  /** Free words: place, text, class. */
  x?: [P, string, string?][];
  /** Names not to be written; with "." in front the dot is left out too. */
  no?: string;
  /** Extra corners that must be inside the picture. */
  fit?: P[];
  w?: number; h?: number; alt?: string;
}
const letters = (t: string): string[] => t.match(/[A-Za-z]'?/g) ?? [];
/** Capital letters are points with a dot, small letters only name a ray or a line. */
export function scene(pts: Pts, o: Scene): Svg {
  const round = [...(o.c ?? []).map(([c, r]) => [c, r, 0, 360] as const), ...(o.arc ?? []).map(([c, r, a, b]) => [c, r, a, b] as const)];
  const edge = round.flatMap(([c, r, a, b]) => [a, b, ...[-360, -270, -180, -90, 0, 90, 180, 270, 360, 450, 540].filter((x) => x > a && x < b)].map((x) => go(c, x, r)));
  const all = [...Object.values(pts), ...edge, ...(o.fit ?? []), ...(o.f ?? []).flatMap(([, ...l]) => l.flat().map((t) => (Array.isArray(t) ? t : t.to)))]; const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])]; const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const [mw, mh, px, py] = [o.w ?? 320, o.h ?? 230, 28, 25]; const k = Math.min((mw - 2 * px) / (x1 - x0 || 1), (mh - 2 * py) / (y1 - y0 || 1)); const W = Math.max(150, Math.round((x1 - x0) * k + 2 * px)), H = Math.round((y1 - y0) * k + 2 * py); const left = (W - (x1 - x0) * k) / 2;
  const at = (p: P): P => [left + (p[0] - x0) * k, H - py - (p[1] - y0) * k]; const q: Pts = Object.fromEntries(Object.entries(pts).map(([n, p]) => [n, at(p)])); const out: string[] = []; const ink: [P, P][] = []; const boxes: [number, number, number, number][] = [];
  const f1 = (x: number) => x.toFixed(3).replace(/\.?0+$/, ''); const get = (name: string) => { if (!q[name]) throw new Error(`no point ${name}`); return q[name]; };
  for (const [cls, ...l] of o.f ?? []) out.push(`<path fill-rule="evenodd" d="${l.map((turns) => `${turns.map((t, i) => { if (Array.isArray(t)) { const p = at(t); return `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`; } const p = at(t.to); return `A${f1(t.r * k)} ${f1(t.r * k)} 0 ${t.big ? 1 : 0} ${t.ccw ? 0 : 1} ${f1(p[0])} ${f1(p[1])}`; }).join('')}Z`).join('')}" class="${cls}"/>`);
  for (const [c, r, cls] of o.c ?? []) { const p = at(c); out.push(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r * k)}" class="${cls ?? 'l1'}"/>`); }
  for (const [c, r, a, b, cls] of o.arc ?? []) { const [s, e] = [at(go(c, a, r)), at(go(c, b, r))]; out.push(path(`M${f1(s[0])} ${f1(s[1])}A${f1(r * k)} ${f1(r * k)} 0 ${b - a > 180 ? 1 : 0} 0 ${f1(e[0])} ${f1(e[1])}`, cls ?? 'l1')); }
  for (const [c, r, a, b] of round) { const m = Math.max(2, Math.ceil((b - a) / 5)); for (let z = 0; z < m; z++) ink.push([at(go(c, a + ((b - a) * z) / m, r)), at(go(c, a + ((b - a) * (z + 1)) / m, r))]); }
  for (const w of o.s?.split(' ') ?? []) { const [n, c = '1'] = w.split(':'); const [a, b] = letters(n).map(get); ink.push([a, b]); out.push(seg(a, b, `l${c[0]}${c.includes('d') ? ' dash' : ''}`)); }
  const hits = (b: number[], [p, z]: [P, P]) => { let [t0, t1] = [0, 1]; for (const [d, lo, hi] of [[z[0] - p[0], b[0] - p[0], b[2] - p[0]], [z[1] - p[1], b[1] - p[1], b[3] - p[1]]]) { if (Math.abs(d) < 1e-9) { if (lo > 0 || hi < 0) return false; } else { const [u, v] = d > 0 ? [lo / d, hi / d] : [hi / d, lo / d]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } } return t0 < t1; };
  /** Tries the places in turn and keeps the cheapest one. */
  const put = (label: string, places: [P, number][], size: number, cls: string) => {
    const [hw, hh] = [(label.length * size * 0.56) / 2, size * 0.38]; let best = 1e9; let spot: P = places[0][0]; let area = [0, 0, 0, 0];
    for (const [c, cost] of places) { if (cost >= best) continue; const b = [c[0] - hw - 1.5, c[1] - hh - 1.5, c[0] + hw + 1.5, c[1] + hh + 1.5]; let crossed = 0; for (const s of ink) if (hits(b, s) && ++crossed === 3) break; const bad = cost + crossed * 100 + boxes.filter((e) => e[0] < b[2] && b[0] < e[2] && e[1] < b[3] && b[1] < e[3]).length * 130 + (b[0] < 0 || b[1] < 0 || b[2] > W || b[3] > H ? 220 : 0); if (bad < best) { best = bad; spot = c; area = b; } }
    boxes.push(area as [number, number, number, number]); out.push(text([spot[0], spot[1] + size * 0.35], label, { size, cls }));
  };
  const turn = (p: P, c: P) => Math.atan2(p[1] - c[1], p[0] - c[0]); const near = (c: P, u: number, r: number): P => [c[0] + r * Math.cos(u), c[1] + r * Math.sin(u)];
  for (const w of o.r?.split(' ') ?? []) { const [a, b, c] = letters(w).map(get); const [u, v] = [near(b, turn(a, b), 9), near(b, turn(c, b), 9)]; const m: P = [u[0] + v[0] - b[0], u[1] + v[1] - b[1]]; ink.push([u, m], [m, v]); out.push(seg(u, m), seg(m, v)); }
  const seen: Record<string, number> = {}; const later: (() => void)[] = [];
  for (const w of o.a?.split(' ') ?? []) {
    const [, n, label = '', c = '3', times = '1'] = /^((?:[A-Za-z]'?){3})(?:=([^:*]+))?(?::(\d))?(?:\*(\d))?$/.exec(w)!; const [a, b, e] = letters(n).map(get); const s = turn(a, b); let d = turn(e, b) - s; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const corner = letters(n)[1]; const i = seen[corner] ?? 0; seen[corner] = i + 1; const r = (Math.abs(d) < 0.5 ? 32 : Math.abs(d) < 0.9 ? 24 : 17) + i * 5;
    for (let m = 0; m < Number(times); m++) { const g = r + m * 4; const [u, v] = [near(b, s, g), near(b, s + d, g)]; out.push(path(`M${f1(u[0])} ${f1(u[1])}A${g} ${g} 0 0 ${d > 0 ? 1 : 0} ${f1(v[0])} ${f1(v[1])}`, `l${c}`)); for (let z = 0; z < 8; z++) ink.push([near(b, s + (d * z) / 8, g), near(b, s + (d * (z + 1)) / 8, g)]); }
    if (label) later.push(() => put(label, Array.from({ length: 26 }, (_, z): [P, number][] => [0, -0.12, 0.12, -0.22, 0.22].map((off) => [near(b, s + d * (0.5 + off), r + Number(times) * 4 + 5 + z * 2.5), z + Math.abs(off) * 20])).flat(), 14, `t${c}`));
  }
  (o.t?.split(', ') ?? []).forEach((group, i) => { for (const w of group.split(' ')) { const [a, b] = letters(w).map(get); const u = turn(b, a); for (let z = 0; z <= i; z++) { const c = near(on(a, b, 0.5), u, (z - i / 2) * 5); const [p, e] = [near(c, u + 1.35, 6), near(c, u + 1.35, -6)]; ink.push([p, e]); out.push(seg(p, e)); } } });
  later.forEach((g) => g());
  const centres = round.map(([c, r]) => [at(c), r * k] as const); const hidden = letters(o.no ?? ''); const bare = new Set((o.no ?? '').split(' ').filter((x) => x[0] === '.').flatMap(letters));
  for (const [n, p] of Object.entries(q)) {
    if (/[A-Z]/.test(n) && !bare.has(n)) out.push(dot(p, 'f1', 2.8)); if (hidden.includes(n)) continue;
    const dirs = ink.flatMap(([a, b]) => { const len = dist(a, b); if (dist(a, p) + dist(b, p) - len > 0.25) return []; return [a, b].filter((e) => dist(e, p) > 1).map((e) => turn(e, p)); }).sort((a, b) => a - b);
    let want = -Math.PI / 2, gap = 0; dirs.forEach((d, i) => { const e = i + 1 < dirs.length ? dirs[i + 1] : dirs[0] + 2 * Math.PI; if (e - d > gap) { gap = e - d; want = (d + e) / 2; } });
    const home = centres.find(([c, r]) => Math.abs(dist(c, p) - r) < 1.5); if (home && dist(home[0], p) > 5) want = turn(p, home[0]);
    put(n, [12, 14, 17, 21, 26].flatMap((r, j) => Array.from({ length: 24 }, (_, z): [P, number] => { const u = want + (z * Math.PI) / 12; return [near(p, u, r), j * 7 + Math.min(z, 24 - z) * 1.5]; })), 15, 't1');
  }
  for (const [n, label] of Object.entries(o.l ?? {})) { const [a, b] = letters(n).map(get); const u = turn(b, a) + Math.PI / 2; const hw = label.length * 3.9; put(label, [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74].flatMap((t, i) => [1, -1].flatMap((side) => [0, 4, 8, 14].map((more, j): [P, number] => [near(on(a, b, t), u, side * (8 + hw * Math.abs(Math.cos(u)) + more)), i * 3 + j * 3]))), 14, 't2'); }
  for (const [p, t, cls] of o.x ?? []) { const c = at(p); put(t, [[c, 0], ...[6, 11, 16].flatMap((r) => Array.from({ length: 8 }, (_, z): [P, number] => [near(c, (z * Math.PI) / 4, r), r]))] as [P, number][], 14, cls ?? 't2'); }
  return svg(W, H, o.alt ?? `Hình vẽ có các điểm ${Object.keys(pts).filter((n) => /[A-Z]/.test(n)).join(', ')}`, ...out);
}
