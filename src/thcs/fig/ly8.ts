/** Figures for L8.1 (electrical devices) and L8.2 (density, pressure, buoyancy). */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

const vn = (x: number) => String(Math.round(x * 1000) / 1000).replace('.', ',').replace('-', '−');
const at = (x: number, y: number, ...body: string[]) => `<g transform="translate(${x} ${y})">${body.join('')}</g>`;

/* ---------- L8.1: devices, each drawn in a box 130 x 100 ---------- */
const face = (letter: string) => [rect(20, 8, 90, 84, 'l1 fs', 8), rect(28, 16, 74, 44, 'l1 f0', 4), path('M38 52A32 32 0 0 1 92 52', 'l1'), ...[0, 1, 2, 3, 4].map((i) => { const a = (150 - i * 30) * Math.PI / 180; return seg([65 + 31 * Math.cos(a), 67 - 31 * Math.sin(a)], [65 + 37 * Math.cos(a), 67 - 37 * Math.sin(a)]); }), seg([65, 58], [50, 34], 'l3'), text([88, 34], letter, { size: 15 }), circ([42, 77], 6, 'l3 f3'), circ([88, 77], 6, 'l1 f1'), text([42, 71], '', { size: 8 })].filter((s) => !s.includes('></text>')).join('');
export const DEVICES: Record<string, { art: string; alt: string }> = {
  'Pin': { alt: 'Một viên pin tròn, một đầu có núm nhô ra', art: rect(16, 32, 88, 36, 'l1 p2', 4) + rect(80, 32, 24, 36, 'l1 p5', 4) + rect(104, 42, 8, 16, 'f1', 2) + text([92, 56], '+', { size: 18, cls: 't3' }) + text([26, 56], '−', { size: 18, cls: 't2' }) + text([54, 55], '1,5 V', { size: 13 }) },
  'Biến áp nguồn': { alt: 'Một hộp có núm xoay ghi 3, 6, 9, 12, hai chốt lấy điện và dây có phích cắm', art: rect(30, 10, 92, 80, 'l1 fs', 6) + circ([62, 46], 13, 'l1 f0') + seg([62, 46], [71, 37], 'l3 thick') + text([44, 34], '3', { size: 11 }) + text([62, 27], '6', { size: 11 }) + text([80, 34], '9', { size: 11 }) + text([86, 54], '12', { size: 11 }) + text([62, 80], 'V', { size: 12 }) + circ([106, 36], 5.5, 'l3 f3') + circ([106, 66], 5.5, 'l1 f1') + path('M30 72C10 72 24 40 10 38', 'l1') + rect(4, 22, 13, 16, 'l1 f1', 3) + seg([7.5, 22], [7.5, 13]) + seg([13.5, 22], [13.5, 13]) },
  'Ampe kế': { alt: 'Một đồng hồ kim có chữ A và hai chốt cắm dây', art: face('A') },
  'Vôn kế': { alt: 'Một đồng hồ kim có chữ V và hai chốt cắm dây', art: face('V') },
  'Joulemeter': { alt: 'Một hộp có màn hình hiện số kèm chữ J, có chốt vào và chốt ra', art: rect(12, 10, 106, 80, 'l1 fs', 6) + rect(24, 20, 82, 28, 'l1 f0', 3) + text([65, 40], '125,0 J', { size: 16, cls: 't2' }) + [[26, 'f3'], [44, 'f1'], [86, 'f3'], [104, 'f1']].map(([x, c]) => circ([x as number, 62], 4.5, `l1 ${c}`)).join('') + text([35, 82], 'vào', { size: 12 }) + text([95, 82], 'ra', { size: 12 }) },
  'Cầu chì': { alt: 'Một ống thủy tinh nhỏ có hai đầu kim loại, bên trong có sợi dây mảnh', art: rect(30, 36, 70, 28, 'l1 f0', 3) + rect(16, 33, 20, 34, 'l1 fs', 3) + rect(94, 33, 20, 34, 'l1 fs', 3) + path('M36 50C46 44 54 56 65 50S84 44 94 50', 'l3') + text([65, 86], '5 A', { size: 13 }) },
  'Cầu dao tự động': { alt: 'Một hộp đứng có cần gạt với hai vị trí ON và OFF, ghi 20 A', art: rect(38, 4, 54, 92, 'l1 fs', 4) + rect(52, 34, 26, 32, 'l1 f0', 3) + rect(57, 36, 16, 15, 'l1 f1', 2) + text([65, 28], 'ON', { size: 12 }) + text([65, 79], 'OFF', { size: 12 }) + text([65, 92], '20 A', { size: 11 }) + circ([65, 11], 3.5, 'l1') },
  'Công tắc': { alt: 'Một thanh kim loại có tay cầm, gạt lên xuống để nối hai chốt trên đế', art: rect(12, 70, 106, 14, 'l1 p5', 3) + rect(26, 54, 9, 16, 'l1 fs') + rect(92, 54, 9, 16, 'l1 fs') + seg([31, 56], [86, 24], 'l1 thick') + seg([86, 24], [104, 13.5], 'l3 fat') + dot([31, 56], 'f1', 4) },
  'Biến trở': { alt: 'Một ống quấn nhiều vòng dây, phía trên có con chạy trượt trên thanh ngang', art: rect(20, 48, 90, 28, 'l1 p5', 3) + Array.from({ length: 13 }, (_, i) => seg([28 + i * 6.2, 48], [25 + i * 6.2, 76], 'l1')).join('') + seg([14, 24], [116, 24], 'l1 thick') + rect(68, 16, 18, 16, 'l1 f1', 2) + poly([[72, 32], [82, 32], [77, 47]], 'l1 f1') + seg([20, 76], [20, 90]) + seg([110, 76], [110, 90]) },
  'Bóng đèn pin': { alt: 'Một bóng thủy tinh nhỏ có dây tóc, đuôi xoáy', art: circ([65, 32], 26, 'l1 f0') + path('M57 58V40L61 30L65 38L69 30L73 40V58', 'l3') + rect(53, 57, 24, 24, 'l1 fs', 2) + seg([53, 65], [77, 62]) + seg([53, 72], [77, 69]) + seg([53, 79], [77, 76]) + rect(60, 81, 10, 7, 'f1', 2) },
  'Đèn LED': { alt: 'Một bóng nhựa nhỏ hình vòm có hai chân, chân này dài hơn chân kia', art: path('M48 50V28A17 17 0 0 1 82 28V50Z', 'l1 p3') + rect(44, 50, 42, 7, 'l1 p3', 2) + seg([58, 57], [58, 94], 'l1 thick') + seg([72, 57], [72, 82], 'l1 thick') + arrow([92, 24], [108, 14], 'l5', 7) + arrow([94, 38], [111, 34], 'l5', 7) },
};
export const DEVICE_NAMES = Object.keys(DEVICES);
export const device = (name: string): Svg => svg(130, 100, DEVICES[name].alt, DEVICES[name].art);
export const deviceBig = (name: string): Svg => svg(208, 160, DEVICES[name].alt, `<g transform="scale(1.6)">${DEVICES[name].art}</g>`);
export const deviceBoard: Svg = svg(580, 400, 'Các thiết bị điện hay dùng trong phòng thực hành', ...DEVICE_NAMES.map((d, i) => at(6 + (i % 4) * 144, 4 + Math.floor(i / 4) * 134, DEVICES[d].art, text([65, 117], d, { size: 14 }))));
/** Power supply with four settings; `at` is the chosen one. */
export function supply(list: number[], on: number): Svg {
  const c: P = [150, 96]; const pos = list.map((_, i): P => { const a = ((210 - (i * 240) / (list.length - 1)) * Math.PI) / 180; return [Math.cos(a), -Math.sin(a)]; }); const p = pos[list.indexOf(on)];
  return svg(300, 180, `Biến áp nguồn có các nấc ${list.map(vn).join('; ')} V; núm đang chỉ nấc ${vn(on)} V`, rect(50, 10, 236, 160, 'l1 fs', 10), circ(c, 32, 'l1 f0'), seg(c, [c[0] + 27 * p[0], c[1] + 27 * p[1]], 'l3 thick'), dot(c, 'f1', 4), ...pos.flatMap((q, i) => [seg([c[0] + 34 * q[0], c[1] + 34 * q[1]], [c[0] + 39 * q[0], c[1] + 39 * q[1]]), text([c[0] + 60 * q[0], c[1] + 55 * q[1] + 5], `${vn(list[i])} V`, { size: 14, cls: list[i] === on ? 't3' : 't1' })]), circ([250, 66], 9, 'l3 f3'), circ([250, 126], 9, 'l1 f1'), text([250, 48], '+', { size: 17, cls: 't3' }), text([250, 154], '−', { size: 17 }), path('M50 130C18 130 34 70 16 62', 'l1'), rect(6, 36, 20, 26, 'l1 f1', 4), seg([11, 36], [11, 22]), seg([21, 36], [21, 22]));
}

/* ---------- L8.2: density ---------- */
/** A box seen from the front, right and above. */
export const solid = (x: number, y: number, w: number, h: number, d: number, cls = 'l1 p5') => { const k = d * 0.5; return rect(x, y, w, h, cls) + poly([[x, y], [x + k, y - k], [x + w + k, y - k], [x + w, y]], cls) + poly([[x + w, y], [x + w + k, y - k], [x + w + k, y + h - k], [x + w, y + h]], cls); };
export const twoCubes: Svg = svg(360, 168, 'Khối nhôm và khối sắt cùng thể tích 1 dm³, khối nhôm 2,7 kg, khối sắt 7,8 kg', solid(40, 46, 74, 74, 50, 'l1 p2'), solid(220, 46, 74, 74, 50, 'l1 p5'), text([77, 90], '2,7 kg', { size: 17 }), text([257, 90], '7,8 kg', { size: 17 }), text([90, 146], 'Nhôm, 1 dm³', { size: 15 }), text([270, 146], 'Sắt, 1 dm³', { size: 15 }));
/** Measuring cylinder; `v` the level, `max` the last mark, `div` the smallest division, a label every `big`. */
function tube(x: number, v: number, max: number, div: number, big: number, stone: boolean): string {
  const [y0, y1] = [34, 214]; const Y = (k: number) => y1 - (k / max) * (y1 - y0); const out = [rect(x, Y(v), 60, y1 - Y(v) + 8, 'p2'), path(`M${x} 18V222H${x + 60}V18`, 'l1'), rect(x - 12, 222, 84, 8, 'l1 fs', 2), seg([x, Y(v)], [x + 60, Y(v)], 'l2')];
  if (stone) out.push(path(`M${x + 19} 220C${x + 11} 208 ${x + 19} 193 ${x + 30} 192C${x + 44} 190 ${x + 50} 206 ${x + 42} 220Z`, 'l1 fs'));
  for (let k = 0; k * div <= max + 1e-9; k++) { const m = k * div; const b = m % big === 0; out.push(seg([x + 60, Y(m)], [x + 60 - (b ? 18 : 10), Y(m)], b ? 'l1' : 'soft')); if (b && m) out.push(text([x + 67, Y(m) + 4.5], vn(m), { size: 13, at: 'start' })); }
  return out.join('');
}
export const tubes = (v1: number, v2: number, max: number, div: number, big: number): Svg => svg(340, 262, `Hai bình chia độ cùng loại, giới hạn đo ${max} cm³, độ chia nhỏ nhất ${div} cm³: trước và sau khi thả vật vào`, tube(40, v1, max, div, big, false), tube(210, v2, max, div, big, true), text([74, 252], 'Trước', { size: 14 }), text([244, 252], 'Sau khi thả vật', { size: 14 }), text([102, 16], 'cm³', { size: 12, at: 'start', cls: 'ts' }), text([272, 16], 'cm³', { size: 12, at: 'start', cls: 'ts' }));
const balance = (x: number, m: number, full: boolean, name: string) => path(`M${x + 44} 34V104H${x + 106}V34`, 'l1') + (full ? rect(x + 45, 58, 60, 45, 'p2') + seg([x + 44, 58], [x + 106, 58], 'l2') : '') + rect(x + 20, 105, 110, 8, 'l1 fs', 3) + rect(x + 10, 116, 130, 44, 'l1 fs', 6) + rect(x + 32, 124, 86, 27, 'l1 f0', 3) + text([x + 75, 144], `${vn(m)} g`, { size: 17, cls: 't2' }) + text([x + 75, 182], name, { size: 14 });
export const weighings = (cup: number, all: number, liquid: string): Svg => svg(350, 192, `Cân cốc rỗng được ${vn(cup)} g, cân cốc có ${liquid} được ${vn(all)} g`, balance(10, cup, false, 'Cốc rỗng'), balance(180, all, true, `Cốc có ${liquid}`));
export const hollow: Svg = svg(300, 176, 'Mặt cắt một quả cầu rỗng: lớp vỏ kim loại dày bao quanh phần rỗng', circ([92, 88], 72, 'l1 p5'), circ([92, 88], 44, 'l1 f0'), text([92, 93], 'rỗng', { size: 15 }), seg([150, 62], [186, 50], 'soft'), text([190, 54], 'phần kim loại', { size: 14, at: 'start' }), seg([116, 104], [186, 122], 'soft'), text([190, 127], 'phần rỗng', { size: 14, at: 'start' }));

/** The colour goes with the number written on an arrow, so it never gives the answer away. */
const ink = (name: string) => [3, 2, 4, 5][(Number(name) || 1) - 1];

/* ---------- Pressure ---------- */
/** The same brick on sand in three positions; the smaller the face below, the deeper it sinks. */
export const bricks: Svg = (() => {
  const one = (x: number, w: number, h: number, d: number, sink: number, name: string) => { const base = 118; return solid(x, base + sink - h, w, h, d, 'l1 p5') + rect(x - 14, base, 14, 34, 'p7') + rect(x + w, base, 14 + d / 2, 34, 'p7') + rect(x - 14, base + sink, w + 28 + d / 2, 34 - sink, 'p7') + seg([x - 14, base], [x, base]) + seg([x + w, base], [x + w + 14 + d / 2, base]) + seg([x, base], [x, base + sink]) + seg([x, base + sink], [x + w, base + sink]) + seg([x + w, base], [x + w, base + sink]) + text([x + w / 2 + 4, 172], name, { size: 13 }); };
  return svg(440, 182, 'Một viên gạch đặt trên cát theo ba cách: nằm phẳng lún ít nhất, dựng đứng lún nhiều nhất', one(24, 90, 24, 45, 4, 'Mặt lớn nhất'), one(186, 90, 45, 24, 8, 'Mặt vừa'), one(354, 45, 90, 24, 16, 'Mặt nhỏ nhất'));
})();
/** Who presses what: four arrows round the place of contact. names[0] is the pressing force, at right angles into the surface. */
export function pressing(kind: 'floor' | 'wall' | 'slope', names: string[], flip = false): Svg {
  const W = 320; const m = (p: P): P => (flip ? [W - p[0], p[1]] : p); const L = 62; const out: string[] = [];
  const draw = (o: P, dirs: P[], off: P) => dirs.forEach((d, i) => { if (!names[i]) return; const k = Math.hypot(...d); const u: P = [d[0] / k, d[1] / k]; const e: P = [o[0] + L * u[0], o[1] + L * u[1]]; out.push(arrow(m(o), m(e), `l${ink(names[i])} thick`, 12)); const k2 = i > 1 ? 14 : 0; const t = m([e[0] + (i > 1 ? 4 : 14) * u[0] + k2 * off[0], e[1] + (i > 1 ? 4 : 14) * u[1] + k2 * off[1]]); out.push(text([t[0], t[1] + 6], names[i], { size: 17 })); });
  if (kind === 'floor') { out.push(rect(20, 130, 280, 84, 'fs'), seg([20, 130], [300, 130], 'l1 thick'), rect(125, 78, 70, 52, 'l1 p5')); draw([160, 130], [[0, 1], [0, -1], [1, 0], [-1, 0]], [0, -1]); }
  if (kind === 'wall') { const a = m([190, 0])[0]; out.push(rect(flip ? 20 : 190, 14, 110, 206, 'fs'), seg([a, 14], [a, 220], 'l1 thick'), poly([m([138, 88]), m([190, 88]), m([190, 144]), m([138, 144])], 'l1 p5')); draw([190, 116], [[1, 0], [-1, 0], [0, 1], [0, -1]], [-1, 0]); }
  if (kind === 'slope') {
    const a = (28 * Math.PI) / 180; const [c, s] = [Math.cos(a), Math.sin(a)]; const o: P = [160, 128]; const pt = (u: number, v: number): P => m([o[0] + u * c + v * s, o[1] + u * s - v * c]);
    out.push(poly([pt(-150, 0), pt(150, 0), m([o[0] + 150 * c, 222]), m([o[0] - 150 * c, 222])], 'fs'), seg(pt(-150, 0), pt(150, 0), 'l1 thick'), poly([pt(-34, 0), pt(34, 0), pt(34, 48), pt(-34, 48)], 'l1 p5')); draw(o, [[-s, c], [s, -c], [c, s], [-c, -s]], [s, -c]);
  }
  return svg(W, 226, kind === 'floor' ? 'Vật nằm trên mặt sàn ngang, bốn mũi tên quanh chỗ tiếp xúc' : kind === 'wall' ? 'Vật bị ép vào bức tường thẳng đứng, bốn mũi tên quanh chỗ tiếp xúc' : 'Vật nằm trên mặt phẳng nghiêng, các mũi tên quanh chỗ tiếp xúc', ...out);
}
/** An open tank; points are given by name, place across (0 to 1) and depth in the units of `deep`. */
export function tank(pts: { t: string; x: number; h: number }[], deep: number, o: { ruler?: string; shape?: 'box' | 'step'; hot?: number } = {}): Svg {
  const [x0, x1, y0, y1] = [70, 320, 40, 220]; const Y = (h: number) => y0 + (h / deep) * (y1 - y0); const out: string[] = [];
  if (o.shape === 'step') out.push(poly([[x0, y0], [200, y0], [200, 130], [x1, 130], [x1, y1], [x0, y1]], 'p2'), path(`M${x0} 22V${y1}H${x1}V130H200V22`, 'l1 thick'), seg([x0, y0], [200, y0], 'l2'));
  else out.push(rect(x0, y0, x1 - x0, y1 - y0, 'p2'), path(`M${x0} 22V${y1}H${x1}V22`, 'l1 thick'), seg([x0, y0], [x1, y0], 'l2'));
  if (o.ruler) { out.push(arrow([56, y0 + 2], [56, y1], 'l1', 8), text([50, 134], o.ruler, { size: 14, at: 'end' })); }
  for (const p of pts) { const c: P = [x0 + p.x * (x1 - x0), Y(p.h)]; out.push(dot(c, 'f3', 5), text([c[0] + 10, c[1] + 6], p.t, { size: 17, at: 'start' })); }
  return svg(344, 234, `Bình đựng chất lỏng đứng yên với các điểm ${pts.map((p) => p.t).join(', ')} ở những độ sâu khác nhau`, ...out);
}
/** Vessels of different shapes with levels given as 0..1. */
export function vessels(levels: number[], names: string[], order: number[] = [0, 1, 2]): Svg {
  const [yb, yt] = [170, 30]; const half = [(_: number) => 34, (t: number) => 20 + 32 * t, (t: number) => 50 - 32 * t]; const out: string[] = [];
  levels.forEach((l, i) => { const c = 74 + i * 134; const w = half[order[i]]; const Y = (t: number) => yb - t * (yb - yt); out.push(poly([[c - w(0), yb], [c + w(0), yb], [c + w(l), Y(l)], [c - w(l), Y(l)]], 'p2'), seg([c - w(l), Y(l)], [c + w(l), Y(l)], 'l2'), poly([[c - w(1), yt], [c - w(0), yb], [c + w(0), yb], [c + w(1), yt]], 'l1 thick', false), text([c, 194], names[i], { size: 15 })); });
  return svg(416, 204, `Ba bình hình dạng khác nhau, tỉ lệ độ cao mực nước ${levels.map((l) => vn(l * 10)).join(' : ')}`, ...out);
}
/** Water pushes on every side and more strongly the deeper it is. */
export const pushes: Svg = svg(360, 210, 'Nước đẩy vuông góc vào thành và đáy bình, càng sâu mũi tên càng dài', rect(100, 30, 160, 140, 'p2'), path('M100 14V170H260V14', 'l1 thick'), seg([100, 30], [260, 30], 'l2'), ...[[60, 12], [95, 26], [130, 40], [160, 52]].flatMap(([y, l]) => [arrow([98, y], [98 - l, y], 'l3', 7), arrow([262, y], [262 + l, y], 'l3', 7)]), ...[122, 151, 180, 209, 238].map((x) => arrow([x, 172], [x, 204], 'l3', 7)), circ([180, 104], 10, 'l1 f0'), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i * Math.PI) / 4; return arrow([180 + 32 * Math.cos(a), 104 + 32 * Math.sin(a)], [180 + 12 * Math.cos(a), 104 + 12 * Math.sin(a)], 'l5', 6); }));
export const dam = (shape: 'wide' | 'even' | 'top'): Svg => { const [a, b] = shape === 'wide' ? [16, 62] : shape === 'even' ? [38, 38] : [62, 16]; return svg(210, 134, shape === 'wide' ? 'Đập có chân dày hơn đỉnh' : shape === 'even' ? 'Đập dày như nhau từ đỉnh tới chân' : 'Đập có đỉnh dày hơn chân', rect(8, 34, 92, 82, 'p2'), seg([8, 34], [100, 34], 'l2'), poly([[100, 14], [100 + a, 14], [100 + b, 116], [100, 116]], 'l1 fs'), seg([4, 116], [206, 116], 'l1 thick'), text([52, 82], 'nước', { size: 14, cls: 't2' })); };
/** Hydraulic press: a narrow and a wide cylinder joined below. */
export function press(o: { f1?: string; f2?: string; s1?: string; s2?: string } = {}): Svg {
  return svg(380, 230, 'Máy thủy lực: xi lanh nhỏ và xi lanh lớn thông nhau ở đáy, chứa đầy dầu', poly([[70, 104], [110, 104], [110, 176], [210, 176], [210, 104], [330, 104], [330, 210], [70, 210]], 'p5'), path('M70 60V210H330V60M110 60V176H210V60', 'l1 thick'), rect(71, 92, 38, 12, 'l1 f1'), rect(211, 92, 118, 12, 'l1 f1'), arrow([90, 40], [90, 90], 'l3 thick', 11), arrow([270, 90], [270, 22], 'l2 thick', 12), text([82, 34], o.f1 ?? 'F₁', { size: 16, at: 'end', cls: 't3' }), text([282, 36], o.f2 ?? 'F₂', { size: 16, at: 'start', cls: 't2' }), text([62, 132], o.s1 ?? 'S₁', { size: 15, at: 'end' }), text([270, 128], o.s2 ?? 'S₂', { size: 15 }), text([200, 199], 'dầu', { size: 14 }));
}
export const paperCup: Svg = svg(260, 200, 'Cốc nước đầy úp ngược, miệng cốc đậy tờ giấy; không khí đẩy tờ giấy từ dưới lên', path('M88 30H172L184 138H76Z', 'l1 p2'), rect(62, 138, 136, 4, 'l1 f0'), ...[90, 117, 143, 170].map((x) => arrow([x, 178], [x, 146], 'l3', 9)), text([130, 94], 'nước', { size: 15, cls: 't2' }), text([204, 146], 'giấy', { size: 14, at: 'start' }), text([130, 196], 'không khí', { size: 14, cls: 't3' }));
export const torricelli: Svg = svg(320, 250, 'Ống Torricelli: cột thủy ngân cao 760 mm trong ống kín đầu trên, cắm vào chậu thủy ngân', path('M60 180V226H210V180', 'l1 thick'), rect(62, 192, 146, 33, 'metal'), seg([62, 192], [208, 192], 'l1'), rect(125, 56, 20, 154, 'metal'), path('M124 212V22A11 11 0 0 1 146 22V212', 'l1'), seg([124, 56], [146, 56], 'l1'), arrow([172, 124], [172, 57], 'l3', 8), arrow([172, 124], [172, 191], 'l3', 8), text([180, 128], '760 mm', { size: 15, at: 'start', cls: 't3' }), text([156, 34], 'chân không', { size: 14, at: 'start' }), arrow([88, 146], [88, 188], 'l2', 8), text([72, 138], 'không khí ép', { size: 13, cls: 't2' }), text([135, 244], 'thủy ngân', { size: 14 }));
export const sucker: Svg = svg(300, 176, 'Giác mút bám vào tường: không khí bên ngoài ép giác mút vào tường', rect(20, 10, 40, 156, 'fs'), seg([60, 10], [60, 166], 'l1 thick'), path('M61 38C108 58 108 118 61 138L61 128C88 110 88 66 61 48Z', 'l1 p3'), rect(96, 82, 26, 12, 'l1 fs', 3), ...[[124, 44, 94, 60], [140, 70, 106, 76], [140, 106, 106, 100], [124, 132, 94, 116]].map(([a, b, c, d]) => arrow([a, b], [c, d], 'l2', 9)), text([150, 82], 'không khí ngoài', { size: 14, at: 'start', cls: 't2' }), text([150, 101], 'ép mạnh', { size: 14, at: 'start', cls: 't2' }), seg([70, 88], [92, 158], 'soft'), text([96, 166], 'còn rất ít không khí', { size: 13, at: 'start' }));

/* ---------- Buoyancy ---------- */
/** One spring balance with its body; `v` is what the pointer shows. */
function spring(x: number, v: number, max: number, div: number, wet: string | null): string {
  const [y0, y1] = [44, 144]; const Y = (k: number) => y0 + (k / max) * (y1 - y0); const out = [seg([x - 34, 8], [x + 34, 8], 'l1 thick'), seg([x, 8], [x, 26]), rect(x - 20, 26, 40, 132, 'l1 f0', 6)];
  for (let k = 0; k * div <= max + 1e-9; k++) { const big = k % 2 === 0; out.push(seg([x - 20, Y(k * div)], [x - (big ? 6 : 12), Y(k * div)], big ? 'l1' : 'soft')); if (big) out.push(text([x - 26, Y(k * div) + 4.5], vn(k * div), { size: 12, at: 'end' })); }
  out.push(poly([[x - 4, Y(v)], [x + 16, Y(v) - 5], [x + 16, Y(v) + 5]], 'l3 f3'), text([x - 26, 24], 'N', { size: 12, at: 'end', cls: 'ts' }), seg([x, 158], [x, 196]));
  if (wet) out.push(rect(x - 48, 176, 96, 76, 'p2'), path(`M${x - 48} 166V252H${x + 48}V166`, 'l1'), seg([x - 48, 176], [x + 48, 176], 'l2'), text([x, 270], wet, { size: 14 }));
  out.push(rect(x - 17, 196, 34, 34, 'l1 p5', 3));
  return out.join('');
}
export const springs = (p: number, f: number, max: number, div: number, liquid: string): Svg => svg(330, 278, `Lực kế thứ nhất treo vật trong không khí chỉ ${vn(p)} N, lực kế thứ hai treo vật chìm hẳn trong ${liquid} chỉ ${vn(f)} N`, spring(90, p, max, div, null), text([90, 270], 'không khí', { size: 14 }), spring(250, f, max, div, liquid));
/** A body in a liquid with four numbered arrows; names[0] points straight up. */
export function lifting(names: string[], tilt: number): Svg {
  const o: P = [170, 122]; const u = (tilt * Math.PI) / 180; const L = 56; const dirs: P[] = [[0, -1], [0, 1], [-1, 0], [1, 0]]; const c = ([a, b]: P): P => [o[0] + a * Math.cos(u) - b * Math.sin(u), o[1] + a * Math.sin(u) + b * Math.cos(u)];
  return svg(340, 226, 'Một vật nằm hẳn trong nước, bốn mũi tên theo bốn hướng', rect(40, 34, 260, 180, 'p2'), path('M40 18V214H300V18', 'l1 thick'), seg([40, 34], [300, 34], 'l2'), poly([c([-40, -20]), c([40, -20]), c([40, 20]), c([-40, 20])], 'l1 p5'), ...dirs.flatMap((d, i) => { const e: P = [o[0] + (L + (i > 1 ? 18 : 0)) * d[0], o[1] + (L + (i > 1 ? 18 : 0)) * d[1]]; return [arrow(o, e, `l${ink(names[i])} thick`, 12), text([e[0] + (d[0] ? 14 * d[0] : 14), e[1] + (d[0] ? 6 : 6)], names[i], { size: 17 })]; }));
}
/** Bodies in one tank: sink = share of the height under water when floating, or 'mid', 'low'. Arrows for the two forces are optional. */
export function bath(list: { t: string; how: number | 'mid' | 'low'; force?: [number, number]; cls?: string }[], liquid = ''): Svg {
  const W = 40 + list.length * 116; const out = [rect(20, 58, W - 40, 142, 'p2'), path(`M20 30V200H${W - 20}V30`, 'l1 thick'), seg([20, 58], [W - 20, 58], 'l2')];
  list.forEach((b, i) => { const s = 44; const x = 20 + 116 * (i + 0.5); const y = b.how === 'mid' ? 104 : b.how === 'low' ? 155 : 58 - s * (1 - b.how); const c: P = [x, y + s / 2]; out.push(rect(x - s / 2, y, s, s, b.cls ?? 'l1 p5', 3)); if (b.force) { const [up, down] = b.force; out.push(arrow([x - 7, c[1]], [x - 7, c[1] - up], 'l3 thick', 10), arrow([x + 7, c[1]], [x + 7, c[1] + down], 'l2 thick', 10)); } out.push(text([x + s / 2 + (b.force ? 4 : 5), y + (b.force ? 26 : 27)], b.force ? '' : b.t, { size: 17, at: 'start' })); if (b.force) out.push(text([x, 222], b.t, { size: 14 })); });
  if (liquid) out.push(text([W / 2, 222], liquid, { size: 14 }));
  return svg(W, 230, `Các vật trong bình: ${list.map((b) => `${b.t} ${b.how === 'mid' ? 'lơ lửng' : b.how === 'low' ? 'nằm ở đáy' : 'nổi trên mặt'}`).join(', ')}`, ...out.filter((s) => !s.includes('></text>')));
}
/** A floating block; `f` is the share of its height below the surface. */
export function floating(f: number, up = '', down = ''): Svg {
  const [h, y] = [90, 70]; const top = y - h * (1 - f); const bot = top + h; return svg(340, 206, 'Một khối hộp nổi, một phần nằm dưới mặt chất lỏng', rect(20, y, 300, 126, 'p2'), path('M20 40V196H320V40', 'l1 thick'), rect(110, top, 120, h, 'l1 p5'), rect(111, y, 118, bot - y - 1, 'p2'), seg([20, y], [110, y], 'l2'), seg([230, y], [320, y], 'l2'), seg([110, y], [230, y], 'l1 dash'), ...(up ? [text([170, (top + y) / 2 + 5], up, { size: 14 })] : []), ...(down ? [text([170, (y + bot) / 2 + 5], down, { size: 14 })] : []));
}
