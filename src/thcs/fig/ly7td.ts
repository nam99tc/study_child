/** Figures for motion and measuring time (physics, class 7): cars, light gates, digital timer, oscilloscope, tables of readings. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, plane, poly, rect, seg, svg, text, type P } from './base';

export const vn = (x: number) => String(Math.round(x * 1e6) / 1e6).replace('.', ',');
/** Always the same number of places, as a digital display shows it. */
export const fixed = (x: number, places: number) => x.toFixed(places).replace('.', ',');
/** Arrow heads at both ends, for a length. */
export const span = (a: P, b: P, cls = 'l1') => arrow(a, b, cls, 7) + arrow(b, a, cls, 7);

/** A table of readings; the first column holds the names of the quantities. */
export function table(rows: string[][], alt = 'Bảng số liệu', cell = 56): Svg {
  const first = Math.max(...rows.map((r) => r[0].length)) * 8 + 18; const H = 34; const W = first + (rows[0].length - 1) * cell + 4;
  const X = (j: number) => 2 + (j ? first + (j - 1) * cell : 0);
  return svg(Math.ceil(W), rows.length * H + 4, `${alt}: ${rows.map((r) => r.join('; ')).join('. ')}`, rect(2, 2, W - 4, H, 'fs'),
    ...rows.flatMap((r, i) => r.map((c, j) => text([j ? X(j) + cell / 2 : 11, i * H + 24], c, { size: 14, at: j ? 'middle' : 'start' }))),
    ...rows.slice(1).map((_, i) => seg([2, 2 + (i + 1) * H], [W - 2, 2 + (i + 1) * H], 'soft')),
    ...rows[0].slice(1).map((_, j) => seg([X(j + 1), 2], [X(j + 1), rows.length * H + 2], 'soft')), rect(2, 2, W - 4, rows.length * H, 'l1', 4));
}
/** A car seen from the side, wheels on height y, front to the right (or left). */
export const car = (x: number, y: number, c = 2, left = false) => `<g transform="translate(${x} ${y})${left ? ' scale(-1 1)' : ''}">${path('M-26 -6v-9l9 -2 8 -10h18l9 10 9 3v8z', `l${c} p${c}`)}${path('M-9 -18l4 -6h5v6zM4 -24h4l5 6h-9z', `l${c} f0`)}${circ([-14, -5], 5, 'l1 f0')}${circ([15, -5], 5, 'l1 f0')}</g>`;
export const bike = (x: number, y: number, c = 4, left = false) => `<g transform="translate(${x} ${y})${left ? ' scale(-1 1)' : ''}">${circ([-13, -9], 9, 'l1')}${circ([13, -9], 9, 'l1')}${path('M-13 -9L-5 -22H8L0 -9H-13M0 -9L-6 -25M13 -9L7 -26H12', `l${c}`)}${path('M-6 -27L2 -42L9 -28M-6 -27L1 -18L0 -9', 'l1')}${circ([4, -48], 5, 'l1 f0')}</g>`;

/** Two light gates over a track, joined to the timer. `s`: text of the distance; `show`: what the display reads. */
export function gates(o: { s?: string; show?: string; mode?: string; marks?: boolean } = {}): Svg {
  const [a, b] = [130, 290]; const gate = (x: number) => rect(x - 8, 56, 16, 84, 'l1 fs', 3) + dot([x, 82], 'f3', 4);
  return svg(380, 256, `Bộ thí nghiệm: xe có tấm chắn sáng chạy trên đường ray qua cổng quang điện A rồi cổng B, hai cổng nối với đồng hồ đo thời gian hiện số${o.show ? ` đang chỉ ${o.show}` : ''}`,
    path('M130 148V222H146', 'l2'), path('M290 148V222H274', 'l2'),
    rect(16, 140, 350, 8, 'l1 fs'), gate(a), gate(b), text([a, 46], o.marks ? '1' : 'Cổng A', { size: 14, cls: 't3' }), text([b, 46], o.marks ? '1' : 'Cổng B', { size: 14, cls: 't3' }),
    rect(34, 116, 52, 16, 'l1 p2', 3), circ([45, 135], 5, 'l1 f0'), circ([75, 135], 5, 'l1 f0'), rect(54, 70, 12, 46, 'l1 f1'), text([60, 60], o.marks ? '2' : 'Tấm chắn sáng', { size: 12, cls: o.marks ? 't3' : 'ts' }), arrow([94, 124], [116, 124], 'l5', 8),
    span([a, 168], [b, 168]), text([210, 162], o.s ?? 's', { size: 14, cls: 't2' }),
    rect(146, 184, 128, 66, 'l1 p7', 6), rect(156, 192, 108, 30, 'l1 f0', 3), text([210, 213], o.show ?? '0,000', { size: 18, cls: 't3' }), text([210, 241], o.marks ? '3' : `MODE ${o.mode ?? 'A↔B'}`, { size: 13, cls: o.marks ? 't3' : 't1' }));
}
/** The front of the digital timer, with the knob at one mode. */
export function timer(o: { mode: 'A' | 'B' | 'A+B' | 'A↔B' | 'T'; show: string; range?: '9,999 s' | '99,99 s' }): Svg {
  const modes = ['A', 'B', 'A+B', 'A↔B', 'T']; const c: P = [234, 92]; const at = (i: number, d: number): P => { const u = ([180, 225, 270, 318, 360][i] * Math.PI) / 180; return [c[0] + d * Math.cos(u), c[1] + d * Math.sin(u)]; }; const k = modes.indexOf(o.mode);
  return svg(330, 160, `Mặt đồng hồ đo thời gian hiện số: số chỉ ${o.show}, chế độ ${o.mode}${o.range ? `, thang đo ${o.range}` : ''}`,
    rect(4, 4, 322, 150, 'l1 fs', 10), rect(18, 20, 130, 48, 'l1 f0', 4), text([83, 53], o.show, { size: 26, cls: 't3' }), text([156, 50], 's', { size: 16, at: 'start' }),
    circ(c, 24, 'l1 f0'), seg(c, at(k, 21), 'l3 thick'), ...modes.map((m, i) => { const p = at(i, [36, 42, 37, 54, 36][i]); return text([p[0], p[1] + 5], m, { size: 13, cls: i === k ? 't3' : 't1' }); }), text([234, 138], 'MODE', { size: 13 }),
    rect(18, 86, 56, 24, 'l1 p5', 4), text([46, 103], 'RESET', { size: 12 }), text([18, 136], `THANG ĐO ${o.range ?? '9,999 s'}`, { size: 13, at: 'start' }));
}
/** The screen of an oscilloscope, 10 x 6 squares; f gives the height in squares at x = 0..10. */
export const scope = (f: (x: number) => number, alt = 'Màn hình dao động kí', cell = 22): Svg => {
  const [w, h] = [10 * cell, 6 * cell]; const line = Array.from({ length: 241 }, (_, i): P => { const x = i / 24; return [8 + x * cell, 8 + h / 2 - f(x) * cell]; });
  return svg(w + 16, h + 16, alt, rect(8, 8, w, h, 'f0'), ...Array.from({ length: 9 }, (_, i) => seg([8 + (i + 1) * cell, 8], [8 + (i + 1) * cell, 8 + h], 'grid')), ...Array.from({ length: 5 }, (_, i) => seg([8, 8 + (i + 1) * cell], [8 + w, 8 + (i + 1) * cell], i === 2 ? 'soft' : 'grid')), rect(8, 8, w, h, 'l1', 3), poly(line, 'l4 thick', false));
};
export const wave = (times: number, high: number) => (x: number) => high * Math.sin((2 * Math.PI * times * x) / 10);

/** A road with a dashed middle line, its surface between y and y + h. */
export const road = (x: number, y: number, w: number, h = 34) => rect(x, y, w, h, 'fs') + seg([x, y], [x + w, y], 'l1') + seg([x, y + h], [x + w, y + h], 'l1') + seg([x + 6, y + h / 2], [x + w - 6, y + h / 2], 'soft dash');
/** Speed signs in their real colours: highest speed, end of it, lowest speed. */
export const sign = (v: number, k: 'max' | 'end' | 'min' = 'max'): Svg => svg(120, 120, { max: `Biển báo hình tròn viền đỏ, nền trắng, số ${v} màu đen`, end: `Biển báo hình tròn nền trắng, số ${v} bị các vạch chéo đen gạch qua`, min: `Biển báo hình tròn nền xanh, số ${v} màu trắng` }[k],
  `<circle cx="60" cy="60" r="${k === 'max' ? 47 : 52}" style="fill:${k === 'min' ? '#0f5ea8' : '#fff'};stroke:${k === 'max' ? '#cc1f2f' : k === 'min' ? '#fff' : '#1a1a1a'};stroke-width:${k === 'max' ? 12 : 2}"/>`,
  `<text x="60" y="75" text-anchor="middle" font-size="42" style="fill:${k === 'min' ? '#fff' : '#1a1a1a'};font-weight:700">${v}</text>`, k === 'end' ? [-9, -3, 3, 9].map((d) => `<path d="M${26 + d} ${94 + d}L${94 + d} ${26 + d}" style="stroke:#1a1a1a;stroke-width:2.4"/>`).join('') : '');
/** Speed axis with km/h above and m/s below. */
export const twoScales = svg(380, 92, 'Thước đôi: 18 km/h ứng với 5 m/s, 36 km/h ứng với 10 m/s, 72 km/h ứng với 20 m/s', arrow([14, 46], [370, 46]), ...[0, 1, 2, 3, 4, 5].flatMap((i) => [seg([24 + i * 60, 38], [24 + i * 60, 54]), text([24 + i * 60, 29], String(i * 18), { size: 14, cls: 't2' }), text([24 + i * 60, 72], String(i * 5), { size: 14, cls: 't3' })]), text([374, 29], 'km/h', { size: 13, at: 'end', cls: 't2' }), text([374, 72], 'm/s', { size: 13, at: 'end', cls: 't3' }));

/** Distance-time graph from the corners of each line. */
export interface Trip { pts: P[]; cls?: string; name?: string; /** Letters at the corners. */ marks?: string[]; dx?: number; dy?: number }
export function st(trips: Trip[], o: { x: number; y: number; stepX: number; stepY: number; tu: string; su: string; w?: number; h?: number; alt?: string }): Svg {
  return plane({ x: [0, o.x], y: [0, o.y], stepX: o.stepX, stepY: o.stepY, nameX: `t (${o.tu})`, nameY: `s (${o.su})`, w: o.w ?? 370, h: o.h ?? 300, alt: o.alt ?? 'Đồ thị quãng đường theo thời gian',
    segs: trips.flatMap((t) => t.pts.slice(1).map((p, i) => ({ a: t.pts[i], b: p, cls: `${t.cls ?? 'l2'} thick` }))),
    pts: trips.flatMap((t) => [...(t.marks ? t.pts.map((p, i) => ({ at: p, label: t.marks![i], cls: (t.cls ?? 'l2').replace('l', 'f'), dx: -14, dy: -1 })).filter((p) => p.label) : []), ...(t.name ? [{ at: t.pts[t.pts.length - 1], label: t.name, cls: (t.cls ?? 'l2').replace('l', 'f'), dx: t.dx, dy: t.dy }] : [])]) });
}
/** A small graph without numbers: slopes and lengths of the pieces. */
export function shape(parts: [slope: number, time: number][], alt = 'Dạng đồ thị quãng đường theo thời gian'): Svg {
  const T = parts.reduce((a, p) => a + p[1], 0); const S = Math.max(1, parts.reduce((a, p) => a + p[0] * p[1], 0)); let [t, s] = [0, 0]; const pts: P[] = [[30, 126]];
  for (const [v, d] of parts) { t += d; s += v * d; pts.push([30 + (t / T) * 160, 126 - (s / S) * 96]); }
  return svg(220, 150, alt, arrow([30, 126], [212, 126]), arrow([30, 126], [30, 8]), text([22, 22], 's', { size: 14 }), text([206, 144], 't', { size: 14 }), text([22, 142], '0', { size: 12, cls: 'ts' }), poly(pts, 'l2 thick', false));
}
