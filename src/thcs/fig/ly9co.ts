/** Figures for L9.1 (instruments of class 9) and L9.2 (mechanical energy, work, power). */
import type { Svg } from '../types';
import { arrow, circ, dot, path, plane, poly, rect, seg, svg, text, type P } from './base';

const vn = (x: number) => { const [w, p] = String(Math.round(x * 1000) / 1000).split('.'); return (w.length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, ' ') : w) + (p ? `,${p}` : ''); };
const at = (x: number, y: number, ...body: string[]) => `<g transform="translate(${x} ${y})">${body.join('')}</g>`;
const polar = (c: P, r: number, deg: number): P => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] - r * Math.sin((deg * Math.PI) / 180)];

/* ---------- L9.1: instruments, each drawn in a box 130 x 100 ---------- */
const lens = (thin: boolean) => (thin ? path('M65 10Q88 50 65 90Q42 50 65 10Z', 'l1 p2') : path('M46 10H84Q66 50 84 90H46Q64 50 46 10Z', 'l1 p2')) + seg([10, 50], [120, 50], 'soft dash');
const ring = (r: number, step: number, c: P) => Array.from({ length: 360 / step }, (_, i) => seg(polar(c, r, i * step), polar(c, r - ((i * step) % 30 ? 4 : 8), i * step), 'l1')).join('');
export const TOOLS: Record<string, { art: string; alt: string }> = {
  'Nguồn sáng': { alt: 'Một hộp đèn có dây điện, phát ra một chùm sáng hẹp từ khe ở đầu hộp', art: rect(24, 32, 54, 36, 'l1 fs', 4) + rect(78, 42, 8, 16, 'l1 f1') + path('M24 50C10 50 16 78 4 80', 'l1') + arrow([87, 50], [126, 50], 'l3 thick', 9) + circ([50, 50], 9, 'l5 p5') },
  'Bản bán trụ': { alt: 'Khối trong suốt có mặt trên là nửa hình tròn, một mặt bên phẳng', art: path('M18 40A47 34 0 0 1 112 40Z', 'l1 p2') + path('M18 40V62H112V40', 'l1 p2') + dot([65, 40], 'f1', 2.5) },
  'Bảng chia độ': { alt: 'Một tấm tròn có vạch chia góc quanh mép và hai đường kính vuông góc', art: circ([65, 50], 45, 'l1 f0') + ring(45, 10, [65, 50]) + seg([28, 50], [102, 50], 'soft') + seg([65, 13], [65, 87], 'soft') },
  'Lăng kính': { alt: 'Khối trong suốt có hai đáy là hình tam giác', art: poly([[14, 78], [36, 28], [58, 78]], 'l1 p2') + poly([[36, 28], [90, 16], [112, 66], [58, 78]], 'l1 p2') },
  'Thấu kính hội tụ': { alt: 'Khối thủy tinh nhìn từ bên cạnh, rìa mỏng, giữa dày', art: lens(true) },
  'Thấu kính phân kì': { alt: 'Khối thủy tinh nhìn từ bên cạnh, rìa dày, giữa mỏng', art: lens(false) },
  'Màn chắn': { alt: 'Một tấm phẳng màu trắng dựng thẳng trên chân đế, trên màn hiện hình mũi tên ngược', art: rect(30, 8, 70, 64, 'l1 f0') + arrow([65, 24], [65, 58], 'l3', 9) + seg([65, 72], [65, 88], 'l1 thick') + rect(44, 87, 42, 7, 'l1 f1', 2) },
  'Giá quang học': { alt: 'Một thanh ray thẳng có thước chia, trên ray có ba con trượt để cắm dụng cụ', art: rect(6, 62, 118, 12, 'l1 fs') + Array.from({ length: 12 }, (_, i) => seg([10 + i * 10, 74], [10 + i * 10, i % 5 ? 70 : 66], 'l1')).join('') + [24, 62, 100].map((x) => rect(x - 8, 52, 16, 12, 'l1 p5', 2) + seg([x, 52], [x, 26], 'l1 thick')).join('') + rect(14, 74, 8, 14, 'l1 f1') + rect(108, 74, 8, 14, 'l1 f1') },
  'Điện kế': { alt: 'Mặt đồng hồ kim có chữ G, vạch số 0 nằm chính giữa thang đo', art: rect(18, 6, 94, 88, 'l1 fs', 8) + rect(25, 13, 80, 50, 'l1 f0', 4) + path('M39 45A30 30 0 0 1 91 45', 'l1') + [30, 50, 70, 90, 110, 130, 150].map((a) => seg(polar([65, 60], 30, a), polar([65, 60], 34, a))).join('') + text([65, 23.5], '0', { size: 10 }) + seg([65, 60], [65, 35], 'l3') + text([94, 60], 'G', { size: 14 }) + circ([42, 78], 6, 'l3 f3') + circ([88, 78], 6, 'l1 f1') },
  'Đồng hồ đo điện đa năng': { alt: 'Máy cầm tay có màn hình số, núm xoay ở giữa và hai dây đo màu đỏ, đen', art: rect(34, 4, 56, 92, 'l1 fs', 6) + rect(41, 11, 42, 20, 'l1 f0', 2) + text([62, 26], '0,00', { size: 13 }) + circ([62, 56], 16, 'l1 f0') + Array.from({ length: 12 }, (_, i) => dot(polar([62, 56], 20, i * 30), 'f1', 1.2)).join('') + seg([62, 56], polar([62, 56], 13, 60), 'l3 thick') + circ([52, 86], 4, 'l1 f1') + circ([72, 86], 4, 'l3 f3') + path('M52 86C44 100 16 96 14 70L12 40', 'l1') + path('M72 86C84 100 110 96 112 70L114 40', 'l3') + seg([12, 40], [11, 24], 'l1 thick') + seg([114, 40], [115, 24], 'l3 thick') },
  'Cuộn dây dẫn': { alt: 'Dây dẫn quấn nhiều vòng quanh một ống rỗng, hai đầu dây nối với hai đèn LED mắc song song, ngược chiều nhau', art: rect(18, 26, 94, 34, 'l1 f0', 3) + Array.from({ length: 11 }, (_, i) => path(`M${28 + i * 7} 26q6 17 0 34`, 'l5 thick')).join('') + path('M28 60V94H56M67 94H98V60M28 76H59M70 76H98', 'l5') + poly([[56, 88], [56, 100], [67, 94]], 'l3 p3') + seg([67, 88], [67, 100], 'l3') + poly([[70, 70], [70, 82], [59, 76]], 'l3 p3') + seg([59, 70], [59, 82], 'l3') },
  'Thanh nam châm': { alt: 'Một thanh thẳng, nửa ghi chữ N, nửa ghi chữ S', art: rect(14, 34, 51, 30, 'l1 p3') + rect(65, 34, 51, 30, 'l1 p2') + text([40, 55], 'N', { size: 18, cls: 't3' }) + text([91, 55], 'S', { size: 18, cls: 't2' }) },
};
export const TOOL_NAMES = Object.keys(TOOLS);
export const tool = (name: string): Svg => svg(130, 100, TOOLS[name].alt, TOOLS[name].art);
export const toolBig = (name: string): Svg => svg(208, 160, TOOLS[name].alt, `<g transform="scale(1.6)">${TOOLS[name].art}</g>`);
const SHORT: Record<string, string> = { 'Đồng hồ đo điện đa năng': 'Đồng hồ đa năng' };
export const toolBoard: Svg = svg(580, 400, 'Mười hai dụng cụ hay dùng ở lớp 9', ...TOOL_NAMES.map((d, i) => at(6 + (i % 4) * 144, 4 + Math.floor(i / 4) * 134, TOOLS[d].art, text([65, 117], SHORT[d] ?? d, { size: 14 }))));

/** The dial of a multimeter: groups of ranges round the knob; `on` is the chosen place. */
export const RANGES: [string, string, string][] = [['OFF', '', '1'], ['DCV 2', '2', '3'], ['DCV 20', '20', '3'], ['DCV 200', '200', '3'], ['DCV 1000', '1000', '3'], ['ACV 200', '200', '2'], ['ACV 750', '750', '2'], ['DCA 20 mA', '20m', '4'], ['DCA 200 mA', '200m', '4'], ['DCA 10 A', '10A', '4'], ['Ω 200', '200', '5'], ['Ω 2k', '2k', '5'], ['Ω 20k', '20k', '5'], ['Ω 200k', '200k', '5']];
export function meter(on = 'OFF', show = ''): Svg {
  const c: P = [190, 202]; const step = 360 / RANGES.length; const a = (i: number) => 90 - i * step; const k = RANGES.findIndex((x) => x[0] === on);
  const group = (name: string, from: number, to: number, cls: string) => { const [s, e] = [a(from) + 8, a(to) - 8]; const [p, q] = [polar(c, 98, s), polar(c, 98, e)]; const m = polar(c, 128, (s + e) / 2); return path(`M${p[0].toFixed(1)} ${p[1].toFixed(1)}A98 98 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`, `l${cls}`) + text([m[0], m[1] + 5], name, { size: 17, cls: `t${cls}` }); };
  return svg(380, 360, `Mặt đồng hồ đo điện đa năng, núm xoay đang ở nấc ${on}`, rect(10, 6, 360, 348, 'l1 fs', 14), rect(130, 14, 120, 38, 'l1 f0', 4), text([190, 41], show || (on === 'OFF' ? '' : '0,00'), { size: 22 }).replace(/<text[^>]*><\/text>/, ''),
    group('DCV', 1, 4, '3'), group('ACV', 5, 6, '2'), group('DCA', 7, 9, '4'), group('Ω', 10, 13, '5'),
    ...RANGES.map(([, t, cls], i) => { const p = polar(c, 76, a(i)); return text([p[0], p[1] + 5], t || 'OFF', { size: 13, cls: `t${cls}` }); }), circ(c, 42, 'l1 f0'), arrow(polar(c, -22, a(k)), polar(c, 38, a(k)), 'l1 thick', 12));
}

/* ---------- L9.2: small pieces ---------- */
const car = (x: number, y: number, cls = '2') => at(x, y, path('M-30 -7V-17L-20 -19L-11 -31H12L22 -19L30 -16V-7Z', `l${cls} p${cls}`), circ([-17, -7], 7, 'l1 f1'), circ([17, -7], 7, 'l1 f1'));
const ground = (x0: number, x1: number, y: number) => seg([x0, y], [x1, y], 'l1 thick') + Array.from({ length: Math.floor((x1 - x0) / 14) }, (_, i) => seg([x0 + 10 + i * 14, y], [x0 + 2 + i * 14, y + 8], 'soft')).join('');
/** A length between two points, arrows at both ends. */
const span = (a: P, b: P, cls = 'l2') => arrow(a, b, cls, 7) + arrow(b, a, cls, 7);

/** The same car at v, 2v, 3v and its kinetic energy as blocks. */
export const speedCars: Svg = svg(380, 236, 'Cùng một xe: tốc độ v thì động năng 1 phần, tốc độ 2v thì 4 phần, tốc độ 3v thì 9 phần', ...[1, 2, 3].flatMap((k, i) => {
  const x = 62 + i * 126; const y = 196;
  return [car(x, y), arrow([x - 16 * k, y - 42], [x + 16 * k, y - 42], 'l3', 8), text([x, y + 24], `${k === 1 ? '' : k}v`, { size: 16, cls: 't3' }),
    ...Array.from({ length: k * k }, (_, j) => rect(x - (k * 20) / 2 + (j % k) * 20, 132 - (Math.floor(j / k) + 1) * 20, 20, 20, 'l5 p5')), text([x, 124 - k * 20], `${k * k} phần`, { size: 15, cls: 't5' })];
}));

/** A small graph without numbers, to be told apart by its shape. */
export function mini(f: (x: number) => number, nameX: string, nameY: string, alt: string): Svg {
  const X = (x: number) => 34 + x * 150; const Y = (y: number) => 124 - y * 96;
  return svg(220, 150, alt, arrow([34, 124], [204, 124]), arrow([34, 124], [34, 12]), text([208, 143], nameX, { size: 14, at: 'end' }), text([42, 20], nameY, { size: 14, at: 'start' }), text([26, 140], '0', { size: 12 }), poly(Array.from({ length: 41 }, (_, i): P => [X(i / 40), Y(f(i / 40))]), 'l2 thick', false));
}
export const curve = (points: P[], y: [number, number], stepY: number, x: [number, number], stepX: number, f: (x: number) => number, nameX: string, nameY: string, alt: string): Svg => plane({ x, y, stepX, stepY, fns: [{ f }], pts: points.map((p) => ({ at: p, guide: true })), nameX, nameY, alt, w: 350, h: 270 });

/** Levels in a room or a building. `zero`: from where the height is measured; `from`/`to` in metres above the ground. */
export function levels(o: { marks: { h: number; name: string }[]; obj: { h: number; t: string }; dims?: { from: number; to: number; t: string }[]; alt: string }): Svg {
  const top = Math.max(o.obj.h, ...o.marks.map((m) => m.h)); const Y = (h: number) => 208 - (h / top) * 150; const x0 = 176;
  return svg(410, 232, o.alt, ground(20, 276, 208), text([282, 213], 'mặt đất', { size: 14, at: 'start' }),
    ...o.marks.flatMap((m) => [rect(x0 - 30, Y(m.h), 130, 5, 'l1 p5'), text([282, Y(m.h) + 9], m.name, { size: 14, at: 'start' })]),
    rect(x0 + 24, Y(o.obj.h) - 26, 34, 26, 'l1 p2', 3), text([x0 + 41, Y(o.obj.h) - 33], o.obj.t, { size: 14, cls: 't2' }),
    ...(o.dims ?? []).flatMap((d, i) => { const x = 126 - i * 64; return [seg([x - 6, Y(d.to)], [x0 + 24, Y(d.to)], 'soft dash'), seg([x - 6, Y(d.from)], [x0 - 30, Y(d.from)], 'soft dash'), span([x, Y(d.from)], [x, Y(d.to)], 'l3'), text([x - 6, (Y(d.from) + Y(d.to)) / 2 + 5], d.t, { size: 14, at: 'end', cls: 't3' })]; }));
}

/** Stacked columns: kinetic, potential, heat. The three numbers of a column are shares of one total. */
export function shares(cols: { name: string; d: number; t: number; q?: number }[], o: { alt: string; w?: number; small?: boolean }): Svg {
  const heat = cols.some((c) => c.q); const W = o.w ?? Math.max(300, cols.length * 62 + 40); const top = Math.max(...cols.map((c) => c.d + c.t + (c.q ?? 0))); const k = (o.small ? 74 : 110) / top; const base = o.small ? 122 : 170; const slot = (W - 30) / cols.length;
  const key: [string, string][] = [['f2', 'động năng'], ['f5', 'thế năng'], ...(heat ? [['f3', 'nhiệt'] as [string, string]] : [])];
  let x = 12; const legend = key.flatMap(([cls, t]) => { const r = [rect(x, 8, 12, 12, cls, 2), text([x + 17, 19], t, { size: 13, at: 'start' })]; x += 30 + t.length * 7.6; return r; });
  return svg(W, base + 24, o.alt, ...legend, seg([12, base], [W - 12, base]), ...cols.flatMap((c, i) => {
    const cx = 15 + slot * (i + 0.5); let y = base; const bar = (v: number, cls: string) => { y -= v * k; return v ? rect(cx - 17, y, 34, v * k, cls) : ''; };
    return [bar(c.d, 'f2'), bar(c.t, 'f5'), bar(c.q ?? 0, 'f3'), rect(cx - 17, base - top * k, 34, top * k, 'l1'), text([cx, base + 17], c.name, { size: 13 })];
  }));
}

/** A pendulum let go at A, O lowest, B highest on the other side. */
export const pendulum: Svg = (() => {
  const c: P = [160, 22]; const L = 142; const p = (deg: number): P => [c[0] + L * Math.sin((deg * Math.PI) / 180), c[1] + L * Math.cos((deg * Math.PI) / 180)]; const [a, m, b] = [p(-42), p(0), p(42)];
  return svg(320, 210, 'Con lắc dao động từ A qua vị trí thấp nhất O sang B, A và B cao ngang nhau', rect(110, 10, 100, 8, 'l1 fs'), dot(c, 'f1', 3), path(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}A${L} ${L} 0 0 0 ${b[0].toFixed(1)} ${b[1].toFixed(1)}`, 'soft dash'), seg(c, a), seg(c, m, 'soft dash'), seg(c, b, 'soft dash'), seg([20, m[1]], [300, m[1]], 'soft'), seg([20, a[1]], [300, a[1]], 'soft dash'), span([30, m[1]], [30, a[1]], 'l3'), text([38, (a[1] + m[1]) / 2 + 5], 'h', { size: 15, at: 'start', cls: 't3' }), circ(a, 10, 'l1 f2'), circ(m, 10, 'l1 f0'), circ(b, 10, 'l1 f0'), text([a[0] - 4, a[1] - 16], 'A', { at: 'end' }), text([m[0], m[1] + 28], 'O'), text([b[0] + 4, b[1] - 16], 'B', { at: 'start' }));
})();
/** A track: A is the start, B the lowest point, C a lower hill, D level with B. */
export const track: Svg = svg(400, 200, 'Đường trượt: xuất phát ở A cao nhất, xuống B thấp nhất, lên C thấp hơn A, rồi xuống D ngang với B', ground(10, 392, 176), path('M30 34C74 34 88 172 142 172S206 92 244 92S310 172 380 172', 'l1 thick'), circ([30, 25], 9, 'l1 f2'), text([46, 26], 'A', { at: 'start' }), dot([142, 172]), text([142, 160], 'B'), dot([244, 92]), text([244, 80], 'C'), dot([364, 171.5]), text([364, 158], 'D'));
/** A ball thrown straight up: M on the way, N the highest point. */
export const tossed: Svg = svg(230, 220, 'Quả bóng ném thẳng đứng lên từ K, đi qua M, lên tới điểm cao nhất N', ground(20, 210, 200), circ([110, 190], 9, 'l1 f2'), circ([110, 112], 9, 'l1 f0'), circ([110, 34], 9, 'l1 f0'), seg([110, 180], [110, 122], 'soft dash'), seg([110, 102], [110, 44], 'soft dash'), arrow([146, 190], [146, 140], 'l3'), text([156, 170], 'ném lên', { size: 14, at: 'start', cls: 't3' }), text([92, 195], 'K', { at: 'end' }), text([92, 117], 'M', { at: 'end' }), text([92, 39], 'N', { at: 'end' }));
/** Something let go at the top P, passing Q, about to reach R on the ground. */
export const dropped: Svg = svg(230, 220, 'Quả bóng thả rơi từ P, đi qua Q, tới R ngay trước khi chạm đất', ground(20, 210, 200), circ([110, 34], 9, 'l1 f2'), circ([110, 112], 9, 'l1 f0'), circ([110, 190], 9, 'l1 f0'), seg([110, 44], [110, 102], 'soft dash'), seg([110, 122], [110, 180], 'soft dash'), arrow([146, 40], [146, 90], 'l3'), text([156, 70], 'rơi', { size: 14, at: 'start', cls: 't3' }), text([92, 39], 'P', { at: 'end' }), text([92, 117], 'Q', { at: 'end' }), text([92, 195], 'R', { at: 'end' }));
/** A slope with height and, when given, the speeds at both ends. */
export function slope(o: { h: string; low: string; top?: string }): Svg {
  return svg(360, 210, `Vật trượt từ đỉnh dốc cao ${o.h} xuống chân dốc`, ground(20, 340, 172), poly([[70, 40], [70, 172], [270, 172]], 'l1 fs'), at(70, 40, `<g transform="rotate(33.4)">${rect(12, -22, 34, 22, 'l1 p2', 2)}</g>`), rect(286, 150, 34, 22, 'l1 f0 dash', 2), span([52, 172], [52, 40], 'l3'), text([44, 111], o.h, { size: 14, at: 'end', cls: 't3' }), text([110, 34], o.top ?? 'thả nhẹ', { size: 14, at: 'start', cls: 't2' }), arrow([286, 138], [330, 138], 'l2'), text([308, 128], o.low, { size: 14, cls: 't2' }));
}

/* ---------- work ---------- */
type Way = 'right' | 'up' | 'down' | 'left' | 'none';
const WAY: Record<Way, P> = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1], none: [0, 0] };
/** A box with one force (red) and the way it moves (blue). */
export function push(f: Way, s: Way, alt: string): Svg {
  const c: P = [96, f === 'down' ? 66 : 84]; const [a, b] = [WAY[f], WAY[s]]; const edge = (w: P, k: number): P => [c[0] + w[0] * k, c[1] + w[1] * k]; const start = edge(a, 24); const tip = edge(a, 66);
  const side: P = s === 'right' || s === 'left' || s === 'none' ? [0, f === 'down' ? -40 : 40] : [48, 0]; const m: P = [c[0] + side[0], c[1] + side[1]];
  return svg(220, 150, alt, rect(c[0] - 24, c[1] - 24, 48, 48, 'l1 p5', 3), arrow(start, tip, 'l3 thick', 11), text([tip[0] + (a[0] ? a[0] * 12 : 14), tip[1] + (a[1] < 0 ? 12 : a[1] > 0 ? -2 : 5)], 'F', { cls: 't3' }),
    s === 'none' ? text([c[0], 136], 'đứng yên', { size: 14, cls: 't2' }) : arrow([m[0] - b[0] * 34, m[1] - b[1] * 34], [m[0] + b[0] * 34, m[1] + b[1] * 34], 'l2 thick', 11) + text(b[0] ? [m[0] + b[0] * 48 , m[1] + 5] : [m[0] + 14, m[1] + 5], 's', { cls: 't2' }));
}
/** A crate pulled along the floor from the solid place to the dashed one. */
export const pull = (F: string, s: string): Svg => svg(380, 170, `Thùng gỗ được kéo bằng lực ${F} theo phương ngang, đi được ${s}`, ground(14, 366, 118), rect(34, 66, 60, 50, 'l1 p5', 3), rect(254, 66, 60, 50, 'l1 dash', 3), arrow([94, 96], [176, 96], 'l3 thick', 11), text([100, 82], `F = ${F}`, { size: 14, at: 'start', cls: 't3' }), seg([94, 118], [94, 152], 'soft dash'), seg([314, 118], [314, 152], 'soft dash'), span([94, 146], [314, 146], 'l2'), text([204, 164], `s = ${s}`, { size: 14, cls: 't2' }));
/** A load lifted straight up by a rope. */
export const lift = (m: string, h: string): Svg => svg(280, 220, `Nâng vật ${m} thẳng đứng lên cao ${h}`, ground(20, 260, 198), rect(96, 158, 56, 40, 'l1 p5', 3), text([124, 183], m, { size: 13 }), rect(96, 46, 56, 40, 'l1 dash', 3), arrow([124, 158], [124, 104], 'l3 thick', 11), text([134, 132], 'F', { at: 'start', cls: 't3' }), seg([152, 86], [204, 86], 'soft dash'), span([192, 198], [192, 86], 'l2'), text([202, 146], h, { size: 14, at: 'start', cls: 't2' }));

/** Work done against time for one or two machines (straight lines from the origin). */
export function workTime(m: { p: number; name: string; cls: string }[], T: number, stepT: number, A: number, stepA: number, unit = 'J'): Svg {
  return plane({ x: [0, T], y: [0, A], stepX: stepT, stepY: stepA, nameX: 't (s)', nameY: `A (${unit})`, w: 370, h: 290, fns: m.map((k) => ({ f: (x: number) => k.p * x, cls: k.cls, to: Math.min(T, A / k.p), label: k.name })), alt: `Đồ thị công theo thời gian của ${m.map((k) => k.name).join(' và ')}` });
}
/** Energy put in, the useful part and the lost part; `share` of it is useful (0 to 1), drawn to scale. */
export function flow(all: string, good: string, lost: string, share: number): Svg {
  const g = 72 * share; const b = 40 + g; const x = 272 - g;
  return svg(370, 176, `Dòng năng lượng toàn phần ${all} tách làm hai: mũi tên sang phải là ${good}, mũi tên xuống dưới là ${lost}`, poly([[14, 40], [330, 40], [330, 28], [360, 40 + g / 2], [330, b + 12], [330, b], [14, b]], 'l4 p4'), poly([[14, b], [x, b], [x, 134], [x + 10, 134], [(x + 200) / 2, 162], [190, 134], [200, 134], [200, 112], [14, 112]], 'l3 p3'), text([14, 28], `toàn phần ${all}`, { size: 14, at: 'start' }), text([262, 45 + g / 2], good, { size: 14, cls: 't4' }), text([x + 16, 152], lost, { size: 14, at: 'start', cls: 't3' }));
}
export { vn };
