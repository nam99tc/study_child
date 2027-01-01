/** Small helpers that build figures as SVG text. Colours come from CSS classes (see thcs.css), so figures follow the light and dark look. */
import type { Svg } from '../types';

export type P = [number, number];
const r1 = (n: number) => Math.round(n * 10) / 10;
export const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** The canvas; keep every mark and label inside w × h. `alt` says in words what is drawn. */
/** On a phone a wide figure is moved sideways once its smallest letters would go under 9 px. */
const least = (w: number, s: string) => { const sizes = [...s.matchAll(/font-size="([\d.]+)"/g)].map((m) => +m[1]); return sizes.length ? Math.min(w, Math.ceil((9 * w) / Math.min(...sizes))) : 0; };
export const svg = (w: number, h: number, alt: string, ...body: string[]): Svg => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt).replace(/"/g, '&quot;')}" style="max-width:${w}px;min-width:${least(w, body.join(''))}px">${body.join('')}</svg>`;
/** Class names: l1 ink, l2 blue, l3 red, l4 green, l5 orange, soft grey; dash; thick; f1..f5 the same as fills, f0 paper. */
export const seg = (a: P, b: P, cls = 'l1') => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" class="${cls}"/>`;
export const poly = (pts: P[], cls = 'l1', closed = true) => `<${closed ? 'polygon' : 'polyline'} points="${pts.map((p) => p.map(r1).join(',')).join(' ')}" class="${cls}"/>`;
export const path = (d: string, cls = 'l1') => `<path d="${d}" class="${cls}"/>`;
export const circ = (c: P, r: number, cls = 'l1') => `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}" class="${cls}"/>`;
export const rect = (x: number, y: number, w: number, h: number, cls = 'l1', round = 0) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${round}" class="${cls}"/>`;
export const dot = (p: P, cls = 'f1', r = 3.5) => circ(p, r, cls);
/** Text; at: start, middle or end. */
export const text = (p: P, t: string, o: { at?: 'start' | 'middle' | 'end'; size?: number; cls?: string } = {}) => `<text x="${r1(p[0])}" y="${r1(p[1])}" text-anchor="${o.at ?? 'middle'}" font-size="${o.size ?? 16}" class="${o.cls ?? 't1'}">${esc(t)}</text>`;
export function arrow(a: P, b: P, cls = 'l1', size = 9): string {
  const u = Math.atan2(b[1] - a[1], b[0] - a[0]); const wing = (s: number): P => [b[0] - size * Math.cos(u + s), b[1] - size * Math.sin(u + s)];
  return seg(a, b, cls) + poly([b, wing(0.4), wing(-0.4)], cls.replace(/\bl(\d)/, 'f$1').replace('dash', ''));
}
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** A label beside a point, pushed away from `from` (often the middle of the figure). */
export function tag(p: P, name: string, from: P, d = 17, cls = 't1'): string {
  const u = Math.atan2(p[1] - from[1], p[0] - from[0]);
  return text([p[0] + d * Math.cos(u), p[1] + d * Math.sin(u) + 5.5], name, { cls });
}
/** The small square of a right angle at b, between ba and bc. */
export function right(a: P, b: P, c: P, s = 11): string {
  const u = (q: P): P => { const n = Math.hypot(q[0] - b[0], q[1] - b[1]); return [((q[0] - b[0]) / n) * s, ((q[1] - b[1]) / n) * s]; };
  const [p, q] = [u(a), u(c)];
  return poly([[b[0] + p[0], b[1] + p[1]], [b[0] + p[0] + q[0], b[1] + p[1] + q[1]], [b[0] + q[0], b[1] + q[1]]], 'l1', false);
}
/** An arc at b from ba to bc, the smaller way round, with an optional label; n arcs for equal angles. */
export function angle(a: P, b: P, c: P, o: { r?: number; label?: string; n?: number; cls?: string } = {}): string {
  const r = o.r ?? 24; const [s, e] = [Math.atan2(a[1] - b[1], a[0] - b[0]), Math.atan2(c[1] - b[1], c[0] - b[0])];
  let d = e - s; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const arc = (k: number) => path(`M${r1(b[0] + k * Math.cos(s))} ${r1(b[1] + k * Math.sin(s))}A${k} ${k} 0 0 ${d > 0 ? 1 : 0} ${r1(b[0] + k * Math.cos(e))} ${r1(b[1] + k * Math.sin(e))}`, o.cls ?? 'l3');
  const m = s + d / 2; const far = r + 16 + (o.label?.length ?? 0) * 2;
  return Array.from({ length: o.n ?? 1 }, (_, i) => arc(r + i * 4)).join('') + (o.label ? text([b[0] + far * Math.cos(m), b[1] + far * Math.sin(m) + 5], o.label, { size: 14, cls: 't3' }) : '');
}
/** Little strokes that say two sides are equal. */
export function ticks(a: P, b: P, n = 1): string {
  const m = mid(a, b); const u = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return Array.from({ length: n }, (_, i) => { const k = (i - (n - 1) / 2) * 5; const c: P = [m[0] + k * Math.cos(u), m[1] + k * Math.sin(u)]; const v: P = [6 * Math.sin(u), -6 * Math.cos(u)]; return seg([c[0] - v[0], c[1] - v[1]], [c[0] + v[0], c[1] + v[1]]); }).join('');
}
/** The length of a side, written beside it, away from `from`. */
export function side(a: P, b: P, t: string, from: P, d = 15, cls = 't2'): string {
  const m = mid(a, b); let n = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  if (Math.hypot(m[0] + Math.cos(n) - from[0], m[1] + Math.sin(n) - from[1]) < Math.hypot(m[0] - from[0], m[1] - from[1])) n += Math.PI;
  return text([m[0] + (d + t.length * 3 * Math.abs(Math.cos(n))) * Math.cos(n), m[1] + d * Math.sin(n) + 5], t, { size: 15, cls });
}

export interface Plane { x: [number, number]; y: [number, number]; fns?: { f: (x: number) => number; cls?: string; label?: string; from?: number; to?: number }[]; pts?: { at: P; label?: string; cls?: string; guide?: boolean; /** Moves the label from its usual place. */ dx?: number; dy?: number }[]; segs?: { a: P; b: P; cls?: string }[]; stepX?: number; stepY?: number; nameX?: string; nameY?: string; w?: number; h?: number; grid?: boolean; alt?: string }
/** Axes with a grid, graphs, points. Also for s-t graphs and other measured curves (nameX: "t (h)"). */
export function plane(o: Plane): Svg {
  const [W, H] = [o.w ?? 340, o.h ?? 300]; const [x0, x1] = o.x, [y0, y1] = o.y; const pad = { l: x0 < 0 ? 16 : 40, r: 30, t: 26, b: y0 < 0 ? 16 : 34 };
  const X = (x: number) => pad.l + ((x - x0) / (x1 - x0)) * (W - pad.l - pad.r); const Y = (y: number) => H - pad.b - ((y - y0) / (y1 - y0)) * (H - pad.t - pad.b);
  const [sx, sy] = [o.stepX ?? 1, o.stepY ?? 1]; const [ax, ay] = [X(Math.max(x0, Math.min(0, x1))), Y(Math.max(y0, Math.min(0, y1)))];
  const show = (n: number) => String(Math.round(n * 1000) / 1000).replace('.', ',').replace('-', '−'); const out: string[] = [];
  const steps = (a: number, b: number, s: number) => { const l: number[] = []; for (let k = Math.ceil(a / s - 1e-9); k * s <= b + 1e-9; k++) l.push(k * s); return l; };
  // Numbers keep clear of each other and of the names of points.
  const names = (o.pts ?? []).filter((p) => p.label).map((p): P => { const px = X(p.at[0]); return [px + (px > W - 60 ? -13 : 13) + (p.dx ?? 0), Y(p.at[1]) - 13 + (p.dy ?? 0)]; }); const free = (x: number, y: number) => !names.some((n) => Math.abs(n[0] - x) < 15 && Math.abs(n[1] - y) < 13); const every = (X(sx) - X(0)) < 22 ? 2 : 1;
  for (const x of steps(x0, x1, sx)) { if (o.grid !== false) out.push(seg([X(x), Y(y0)], [X(x), Y(y1)], 'grid')); if (Math.abs(x) > 1e-9 && Math.round(x / sx) % every === 0 && free(X(x), ay + 12)) out.push(text([X(x), ay + 17], show(x), { size: 12, cls: 'ts' })); }
  for (const y of steps(y0, y1, sy)) { if (o.grid !== false) out.push(seg([X(x0), Y(y)], [X(x1), Y(y)], 'grid')); if (Math.abs(y) > 1e-9 && free(ax - 13, Y(y)) && !(Math.abs(Y(y) - ay) < 25 && y < 0 && ax > X(x0))) out.push(text([ax - 6, Y(y) + 4], show(y), { size: 12, at: 'end', cls: 'ts' })); }
  out.push(arrow([X(x0), ay], [W - 12, ay], 'l1'), arrow([ax, Y(y0)], [ax, 10], 'l1'), text([ax - 7, ay + 15], '0', { size: 12, at: 'end', cls: 'ts' }));
  out.push(text([W - 4, ay - 9], o.nameX ?? 'x', { size: 14, at: 'end' }), text([ax + 9, 18], o.nameY ?? 'y', { size: 14, at: 'start' }));
  for (const g of o.fns ?? []) {
    const [a, b] = [g.from ?? x0, g.to ?? x1]; let run: P[] = []; let last: P | null = null; const flush = () => { if (run.length > 1) out.push(poly(run, `${g.cls ?? 'l2'} thick`, false)); run = []; };
    for (let i = 0; i <= 160; i++) { const x = a + ((b - a) * i) / 160; const y = g.f(x); if (Number.isFinite(y) && y >= y0 - 1e-9 && y <= y1 + 1e-9) { run.push([X(x), Y(y)]); last = [X(x), Y(y)]; } else flush(); }
    flush(); if (g.label && last) out.push(text([Math.min(W - 6, (last as P)[0] + 4), Math.max(14, (last as P)[1] - 8)], g.label, { size: 13, at: 'end', cls: (g.cls ?? 'l2').replace('l', 't') }));
  }
  for (const s of o.segs ?? []) out.push(seg([X(s.a[0]), Y(s.a[1])], [X(s.b[0]), Y(s.b[1])], s.cls ?? 'l2 thick'));
  for (const p of o.pts ?? []) { const [px, py] = [X(p.at[0]), Y(p.at[1])]; if (p.guide) out.push(seg([px, py], [px, ay], 'soft dash'), seg([px, py], [ax, py], 'soft dash')); out.push(dot([px, py], p.cls ?? 'f3', 4)); if (p.label) out.push(text([px + (px > W - 60 ? -8 : 8) + (p.dx ?? 0), py - 8 + (p.dy ?? 0)], p.label, { size: 14, at: px > W - 60 ? 'end' : 'start', cls: 't3' })); }
  return svg(W, H, o.alt ?? 'Đồ thị trên mặt phẳng tọa độ', ...out);
}
/** A number line; open or closed ends, a coloured part, named points. */
export function line(o: { from: number; to: number; step?: number; pts?: { at: number; label?: string; open?: boolean }[]; part?: [number, number]; w?: number; labels?: (n: number) => string | null; alt?: string }): Svg {
  const W = o.w ?? 420; const X = (n: number) => 24 + ((n - o.from) / (o.to - o.from)) * (W - 60); const s = o.step ?? 1; const out = [arrow([8, 44], [W - 6, 44])];
  if (o.part) out.push(seg([X(Math.max(o.from, o.part[0])) - (o.part[0] < o.from ? 14 : 0), 44], [X(Math.min(o.to, o.part[1])) + (o.part[1] > o.to ? 22 : 0), 44], 'l2 fat'));
  for (let k = 0; o.from + k * s <= o.to + 1e-9; k++) { const n = Math.round((o.from + k * s) * 1e6) / 1e6; const l = o.labels ? o.labels(n) : String(n).replace('.', ',').replace('-', '−'); out.push(seg([X(n), 38], [X(n), 50])); if (l) out.push(text([X(n), 68], l, { size: 14, cls: 'ts' })); }
  for (const p of o.pts ?? []) { out.push(circ([X(p.at), 44], 6, p.open ? 'l3 f0' : 'f3')); if (p.label) out.push(text([X(p.at), 26], p.label, { cls: 't3' })); }
  return svg(W, 80, o.alt ?? 'Tia số', ...out);
}
/** Columns side by side; `series` names and colours the groups. */
export function columns(o: { items: string[]; series: { name?: string; v: number[]; cls?: string }[]; nameY?: string; step?: number; w?: number; h?: number; values?: boolean; alt?: string }): Svg {
  const [W, H] = [o.w ?? Math.max(300, o.items.length * o.series.length * 34 + 90), o.h ?? 250]; const top = Math.max(1, ...o.series.flatMap((s) => s.v)); const step = o.step ?? Math.max(1, Math.ceil(top / 5)); const max = Math.ceil(top / step) * step;
  const named = o.series.some((s) => s.name); const [l, b, t] = [44, 34, named || (o.nameY?.length ?? 0) > 12 ? 44 : 26]; const Y = (v: number) => H - b - (v / max) * (H - b - t); const slot = (W - l - 12) / o.items.length; const bw = Math.min(38, (slot * 0.76) / o.series.length); const out: string[] = [];
  for (let v = 0; v <= max + 1e-9; v += step) out.push(seg([l, Y(v)], [W - 10, Y(v)], v ? 'grid' : 'l1'), text([l - 6, Y(v) + 4], String(Math.round(v * 100) / 100).replace('.', ','), { size: 12, at: 'end', cls: 'ts' }));
  o.items.forEach((name, i) => { const c = l + slot * (i + 0.5); out.push(text([c, H - 13], name, { size: 13 })); o.series.forEach((s, j) => { const x = c + (j - o.series.length / 2) * bw; out.push(rect(x + 1.5, Y(s.v[i]), bw - 3, Math.max(0, Y(0) - Y(s.v[i])), s.cls ?? ['f2', 'f5', 'f4'][j], 3)); if (o.values !== false) out.push(text([x + bw / 2, Y(s.v[i]) - 5], String(s.v[i]).replace('.', ','), { size: 12 })); }); });
  if (o.nameY) out.push(text([6, 14], o.nameY, { size: 12, at: 'start', cls: 'ts' }));
  if (named) { let x = W - 14; [...o.series].reverse().forEach((s, k) => { const j = o.series.length - 1 - k; x -= (s.name?.length ?? 0) * 7.4; out.push(text([x, 14], s.name ?? '', { size: 13, at: 'start' })); x -= 18; out.push(rect(x, 4, 12, 12, s.cls ?? ['f2', 'f5', 'f4'][j], 2)); x -= 14; }); }
  return svg(W, H, o.alt ?? 'Biểu đồ cột', ...out);
}
/** Shares of a whole; the numbers may be any amounts. */
export function pie(items: { name: string; v: number; label?: string }[], alt = 'Biểu đồ hình quạt tròn'): Svg {
  const sum = items.reduce((n, x) => n + x.v, 0); let at = -Math.PI / 2; const c: P = [105, 105]; const cls = ['f2', 'f5', 'f4', 'f3', 'f6', 'f7']; const out: string[] = [];
  items.forEach((x, i) => { const d = (x.v / sum) * 2 * Math.PI; const p = (a: number, r = 95): P => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; const [s, e] = [p(at), p(at + d)]; out.push(d > 6.28 ? circ(c, 95, cls[i]) : path(`M${c[0]} ${c[1]}L${r1(s[0])} ${r1(s[1])}A95 95 0 ${d > Math.PI ? 1 : 0} 1 ${r1(e[0])} ${r1(e[1])}Z`, `${cls[i]} edge`)); const m = p(at + d / 2, 62); if (x.label !== '') out.push(text([m[0], m[1] + 5], x.label ?? `${Math.round((x.v / sum) * 1000) / 10}%`.replace('.', ','), { size: 14, cls: 'tw' })); out.push(rect(222, 26 + i * 26, 14, 14, cls[i], 3), text([244, 38 + i * 26], x.name, { size: 14, at: 'start' })); at += d; });
  return svg(250 + Math.max(...items.map((x) => x.name.length)) * 8, 210, alt, ...out);
}
