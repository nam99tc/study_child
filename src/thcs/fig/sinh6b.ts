/** Shared by S6.3 and S6.4: small living things, viruses, fungi, plants, tables, and two-way keys built from facts. */
import { opts } from '../kit';
import type { Ex, Rand, Svg } from '../types';
import { circ, path, poly, rect, seg, svg, text, type P } from './base';
import { called, group, oval, tube, up, type Part } from './life6';

/** Scientific name, in italics. */
export const sci = (s: string) => `$\\textit{${s}}$`;
const polar = (c: P, r: number, a: number): P => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
const around = (k: number, f: (a: number, i: number) => string, from = 0) => Array.from({ length: k }, (_, i) => f(from + (i / k) * 2 * Math.PI, i)).join('');

/* ---------- table as a picture ---------- */
/** Rows of short texts; the first row is the heading. `w` are the column widths. */
export function sheet(rows: string[][], w: number[], alt: string): Svg {
  const W = w.reduce((a, b) => a + b, 0) + 2; const h = 30; const x = w.map((_, i) => 1 + w.slice(0, i).reduce((a, b) => a + b, 0));
  return svg(W, rows.length * h + 2, alt, rect(1, 1, W - 2, h, 'fs'), ...rows.flatMap((r, i) => r.map((c, j) => rect(x[j], 1 + i * h, w[j], h, 'soft') + text([x[j] + w[j] / 2, 21 + i * h], c, { size: 14, cls: i && j ? 't1' : 't2' }))));
}

/* ---------- viruses and bacteria ---------- */
const hex = (c: P, r: number, cls: string) => poly(Array.from({ length: 6 }, (_, i) => polar(c, r, -Math.PI / 2 + (i * Math.PI) / 3)), cls);
const VIRUS: Part[] = [
  { name: 'vật chất di truyền', at: [90, 92], side: 'l', y: 104, note: 'Vật chất di truyền (DNA hoặc RNA) nằm trong cùng, mang thông tin để tạo ra virus mới.' },
  { name: 'vỏ protein', at: [122, 72], side: 'r', y: 52, note: 'Vỏ protein bọc ngay bên ngoài vật chất di truyền và bảo vệ nó. Virus nào cũng có lớp này.' },
  { name: 'vỏ ngoài', at: [149, 108], side: 'r', y: 116, note: 'Vỏ ngoài bọc lấy vỏ protein, chỉ có ở một số virus như virus cúm, HIV.' },
  { name: 'gai', at: [48, 25], side: 'l', y: 28, note: 'Gai nhô ra trên bề mặt, giúp virus bám vào tế bào mà nó sắp xâm nhập.' },
];
const virusDraw = around(14, (a) => seg(polar([90, 90], 62, a), polar([90, 90], 74, a), 'l3') + circ(polar([90, 90], 77, a), 5, 'l3 p3'), 0.1) + circ([90, 90], 62, 'l5 p5') + hex([90, 90], 42, 'l2 p2') + path('M70 74C80 62 88 84 98 72C110 62 114 82 102 88C92 94 82 84 74 94C68 104 82 112 90 104C98 96 108 100 106 110', 'l6');
export const virusParts = VIRUS;
export const virus = (parts: Part[], named = false) => called(180, 180, 'Sơ đồ một virus có vỏ ngoài', virusDraw, parts, named);

const BACT: Part[] = [
  { name: 'lông', at: [110, 23], side: 'l', y: 20, note: 'Lông ngắn và nhiều, giúp vi khuẩn bám vào bề mặt. Không phải vi khuẩn nào cũng có.' },
  { name: 'thành tế bào', at: [172, 45], side: 'r', y: 22, note: 'Thành tế bào ở ngoài, giữ hình dạng và bảo vệ tế bào.' },
  { name: 'màng tế bào', at: [40, 90], side: 'l', y: 74, note: 'Màng tế bào nằm sát phía trong thành tế bào, kiểm soát các chất ra vào.' },
  { name: 'tế bào chất', at: [62, 108], side: 'l', y: 128, note: 'Tế bào chất là phần bên trong màng, nơi diễn ra nhiều hoạt động sống.' },
  { name: 'vùng nhân', at: [118, 88], side: 'r', y: 142, note: 'Vùng nhân chứa vật chất di truyền, không có màng bao bọc. Vì vậy vi khuẩn là sinh vật nhân sơ.' },
  { name: 'roi', at: [238, 76], side: 'r', y: 62, note: 'Roi dài, giúp vi khuẩn di chuyển. Không phải vi khuẩn nào cũng có roi.' },
];
const bactDraw = Array.from({ length: 12 }, (_, i) => seg([58 + i * 10.4, 44], [54 + i * 11.2, 23], 'soft') + seg([58 + i * 10.4, 126], [54 + i * 11.2, 146], 'soft')).join('') + path('M200 86C212 62 222 108 236 80C246 62 252 92 262 84', 'l1') + rect(26, 42, 176, 86, 'l1 p5', 43) + rect(34, 50, 160, 70, 'l5 f0', 35)
  + path('M84 84C90 62 104 72 112 80C120 90 132 62 144 76C154 90 136 104 126 94C114 84 106 110 94 102C84 96 90 76 104 90C112 98 126 80 138 84', 'l6') + [[56, 72], [66, 92], [74, 66], [158, 100], [168, 76], [160, 64], [146, 110], [100, 112], [52, 86], [176, 90], [120, 60]].map(([x, y]) => circ([x, y], 2, 'f1')).join('');
export const bactParts = BACT;
export const bacterium = (parts: Part[], named = false) => called(264, 168, 'Sơ đồ một vi khuẩn', bactDraw, parts, named);

/** Drawn in a box of 116 × 100. */
export const LIFE: Record<string, string> = {
  rod: rect(18, 32, 80, 34, 'l1 p5', 17) + path('M42 50C44 40 56 40 54 50C54 58 66 58 68 48', 'l6') + path('M98 49C103 38 108 60 114 48', 'l1'),
  ball: [[44, 38], [66, 34], [54, 56], [76, 54], [40, 72], [64, 74]].map(([x, y]) => circ([x, y], 11, 'l1 p5')).join(''),
  spiral: tube('M10 58C18 26 28 26 34 50C40 74 50 74 56 50C62 26 72 26 78 50C84 74 94 74 104 42', 9, 5),
  helix: rect(14, 32, 88, 34, 'l2 p2', 5) + Array.from({ length: 10 }, (_, i) => path(`M${22 + i * 8} 32C${16 + i * 8} 44 ${16 + i * 8} 54 ${22 + i * 8} 66`, 'l2')).join('') + path('M8 49C16 38 22 60 30 49C38 38 44 60 52 49C60 38 66 60 74 49C82 38 88 60 108 49', 'l6'),
  cube: around(6, (a) => seg(polar([58, 50], 36, a), polar([58, 50], 45, a), 'l3') + circ(polar([58, 50], 46, a), 3, 'l3 f3'), -Math.PI / 2) + hex([58, 50], 36, 'l2 p2') + poly([[58, 28], [77, 61], [39, 61]], 'l2') + around(3, (a) => seg(polar([58, 50], 22, a), polar([58, 50], 36, a), 'l2'), -Math.PI / 2) + around(3, (a) => { const v = polar([58, 50], 36, a); return seg(v, polar([58, 50], 22, a - Math.PI / 3), 'l2') + seg(v, polar([58, 50], 22, a + Math.PI / 3), 'l2'); }, -Math.PI / 6),
  phage: hex([58, 24], 22, 'l2 p2') + path('M48 22C54 14 60 30 68 20', 'l6') + rect(53, 46, 10, 30, 'l2 p2') + [52, 58, 64, 70].map((y) => seg([53, y], [63, y], 'l2')).join('') + rect(47, 76, 22, 5, 'l2 f2') + path('M50 80L34 64L22 96M66 80L82 64L94 96M56 81L46 97M60 81L70 97', 'l2'),
  euglena: group('translate(2 22) scale(.46)', path('M64 56C78 24 150 18 204 40C222 48 232 54 240 62C226 78 150 104 92 88C74 82 66 72 64 56Z', 'l5 p5') + path('M66 54C52 34 40 66 26 48C18 38 12 50 4 42', 'l1') + circ([84, 46], 5, 'l3 f3') + circ([168, 60], 15, 'l6 p6') + [[112, 40, -10], [142, 36, 0], [196, 48, 20], [116, 62, 0], [136, 80, 6], [112, 82, 10], [168, 86, -6], [204, 66, -15], [140, 58, 20]].map(([x, y, t]) => oval([x, y], 10, 5, 'l4 p4', t)).join('')),
  paramecium: Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 2 * Math.PI; return seg([58 + 44 * Math.cos(a), 50 + 21 * Math.sin(a)], [58 + 51 * Math.cos(a), 50 + 27 * Math.sin(a)], 'soft'); }).join('') + path('M14 50C14 30 42 27 64 29C90 31 104 40 103 52C102 66 80 73 56 72C32 71 14 66 14 50Z', 'l5 p5') + path('M46 71C48 58 56 54 66 54', 'l1') + oval([74, 45], 12, 7, 'l6 p6', 10) + circ([32, 48], 6, 'l7 p7') + circ([90, 56], 5, 'l7 p7'),
  amoeba: path('M12 40C24 26 34 38 44 24C54 10 66 18 66 30C78 28 92 14 102 26C110 38 88 42 90 54C94 68 108 74 98 84C86 92 76 74 62 80C46 88 40 92 32 82C26 72 40 66 30 58C20 54 4 52 12 40Z', 'l5 p5') + circ([60, 50], 10, 'l6 p6') + circ([42, 48], 5, 'l7 p7') + circ([76, 60], 6, 'l1 p4'),
  chlorella: circ([58, 50], 32, 'l1 p5') + path('M40 30C24 44 28 74 54 76C80 78 88 56 80 44C74 62 48 64 46 46C46 40 44 32 40 30Z', 'l4 p4') + circ([62, 40], 8, 'l6 p6'),
  diatom: path('M8 50C30 22 86 22 108 50C86 78 30 78 8 50Z', 'l5 p5') + seg([14, 50], [102, 50], 'l5') + [24, 34, 44, 72, 82, 92].map((x) => { const h = 21 * Math.sin((Math.PI * (x - 8)) / 100); return seg([x, 50 - h + 3], [x, 44], 'l5') + seg([x, 56], [x, 50 + h - 3], 'l5'); }).join('') + circ([58, 50], 7, 'l6 p6'),
  yeast: oval([50, 54], 28, 22, 'l1 p5') + oval([82, 34], 14, 11, 'l1 p5', -30) + circ([44, 50], 7, 'l6 p6') + circ([60, 60], 8, 'l7 p7'),
  mould: seg([6, 84], [110, 84], 'l5') + path('M34 84C30 92 26 94 22 98M36 84C38 92 40 94 44 98M80 84C76 92 72 94 70 98M82 84C84 92 88 94 92 98', 'l5') + [[24, 30], [42, 18], [70, 24], [92, 36]].map(([x, y], i) => path(`M${i < 2 ? 35 : 81} 84C${i < 2 ? 35 : 81} 60 ${x} 56 ${x} ${y + 9}`, 'l5') + circ([x, y], 10, 'l1 p6') + [[-3, -3], [3, -3], [0, 3], [-5, 2], [5, 2]].map(([a, b]) => circ([x + a, y + b], 1.4, 'f1')).join('')).join(''),
  mushroom: path('M50 48H66C65 64 67 78 70 90H46C49 78 51 64 50 48Z', 'l5 p5') + path('M18 50C18 22 38 10 58 10C78 10 98 22 98 50C84 56 32 56 18 50Z', 'l5 p5') + path('M40 90C34 94 30 94 26 98M52 90C50 94 50 96 48 99M64 90C66 94 66 96 68 99M74 90C80 94 84 94 90 98', 'soft'),
  plant: seg([58, 92], [58, 30], 'l4 thick') + [[58, 70, -1, 24], [58, 60, 1, 24], [58, 46, -1, 18], [58, 40, 1, 18]].map(([x, y, s, k]) => path(`M${x} ${y}C${x + s * k * 0.4} ${y - k * 0.9} ${x + s * k * 1.2} ${y - k * 0.8} ${x + s * k * 1.5} ${y - k * 0.35}C${x + s * k} ${y + 4} ${x + s * k * 0.5} ${y + 4} ${x} ${y}Z`, 'l4 p4')).join('') + around(5, (a) => circ(polar([58, 20], 8, a), 6, 'l3 p3'), -Math.PI / 2) + circ([58, 20], 5, 'l5 f5') + path('M58 90C50 94 46 96 42 99M58 90C66 94 70 96 74 99', 'l5'),
  fish: path('M12 50C28 26 66 24 86 46L106 32V70L86 54C66 76 28 74 12 50Z', 'l2 p2') + circ([28, 46], 3, 'f1') + path('M42 36C48 46 48 54 42 64M50 30C58 22 68 22 74 34M58 48C62 52 62 56 58 60M70 44C74 48 74 52 70 56', 'l2'),
};
/** Pictures side by side with a line of text under each. */
export const row = (items: [key: string, name: string][], alt: string, w = 124) => svg(items.length * w + 4, 126, alt, ...items.map(([k, name], i) => group(`translate(${i * w + w / 2 - 56} 0)`, LIFE[k]) + text([i * w + w / 2 + 2, 118], name, { size: 14 })));
export const one = (k: string, alt: string) => svg(116, 102, alt, LIFE[k]);

const spot = (kind: 'rod' | 'ball' | 'spiral' | 'comma', x: number, y: number, turn: number) => group(`translate(${x} ${y}) rotate(${turn})`, kind === 'rod' ? rect(-15, -6, 30, 12, 'l1 p2', 6) : kind === 'ball' ? circ([0, 0], 8, 'l1 p5') : kind === 'comma' ? path('M-12 -4C-8 -12 8 -12 13 4C14 10 6 10 4 5C0 -2 -4 0 -8 2C-13 3 -14 0 -12 -4Z', 'l1 p3') : tube('M-22 0C-18 -12 -14 -12 -11 0C-8 12 -4 12 0 0C4 -12 8 -12 11 0C14 12 18 12 22 0', 6, 4));
/** A field of view with the given numbers of rods, balls and spirals. */
export function field(r: Rand, counts: Record<'rod' | 'ball' | 'spiral', number>): Svg {
  const list = r.mix((['rod', 'ball', 'spiral'] as const).flatMap((k) => Array.from({ length: counts[k] }, () => k)));
  const places = r.mix([70, 122, 174, 226].flatMap((x) => [62, 112, 162, 212].map((y): P => [x, y])).filter(([x, y]) => Math.hypot(x - 148, y - 137) < 112));
  return svg(296, 274, 'Vi khuẩn có nhiều hình dạng khác nhau nhìn qua kính hiển vi', circ([148, 137], 133, 'l1 f0'), ...list.map((k, i) => spot(k, places[i][0] + r.int(-4, 4), places[i][1] + r.int(-4, 4), r.int(-7, 7) * 10)));
}
export const shapes = svg(4 * 124, 118, 'Ba hình dạng chính của vi khuẩn và dạng dấu phẩy', ...(['ball', 'rod', 'spiral', 'comma'] as const).map((k, i) => { const x = i * 124 + 62; const at: [number, number, number][] = k === 'spiral' ? [[0, 28, -8], [0, 66, 10]] : k === 'ball' ? [[-22, 30, 0], [0, 48, 0], [24, 32, 0], [-14, 72, 0], [18, 70, 0]] : [[-20, 26, -25], [20, 40, 30], [-14, 68, 10], [24, 76, -40]]; return at.map(([a, b, t]) => spot(k, x + a, b, t)).join('') + text([x, 110], ['hình cầu', 'hình que', 'hình xoắn', 'hình dấu phẩy'][i], { size: 14 }); }));

/* ---------- fungi ---------- */
const CAP: Part[] = [
  { name: 'mũ nấm', at: [120, 34], side: 'l', y: 24, note: 'Mũ nấm ở trên cùng, che cho các phiến nấm bên dưới.' },
  { name: 'phiến nấm', at: [76, 86], side: 'l', y: 92, note: 'Phiến nấm là các lá mỏng xếp dưới mũ, nơi sinh ra bào tử.' },
  { name: 'vòng cuống', at: [130, 114], side: 'r', y: 104, note: 'Vòng cuống là vành mỏng quanh cuống, chỉ có ở một số loài nấm.' },
  { name: 'cuống nấm', at: [112, 150], side: 'r', y: 148, note: 'Cuống nấm nâng mũ lên cao để bào tử dễ phát tán.' },
  { name: 'bao gốc', at: [88, 190], side: 'l', y: 172, note: 'Bao gốc là phần bọc quanh chân cuống, chỉ có ở một số loài. Nấm rơm ăn được cũng có bao gốc.' },
  { name: 'sợi nấm', at: [172, 232], side: 'r', y: 222, note: 'Các sợi nấm lan trong đất, rơm, gỗ mục để hút chất dinh dưỡng. Đây mới là phần chính của cơ thể nấm.' },
];
const capDraw = seg([4, 204], [216, 204], 'soft') + rect(4, 205, 212, 52, 'fs') + path('M98 92H122C120 130 122 170 130 200H90C98 170 100 130 98 92Z', 'l5 p5') + path('M28 82C28 34 74 14 110 14C146 14 192 34 192 82C176 100 44 100 28 82Z', 'l5 p5') + path('M34 82C64 72 156 72 186 82C166 98 54 98 34 82Z', 'l1 f0')
  + Array.from({ length: 17 }, (_, i) => { const x = 48 + i * 7.75; return seg([110 + (x - 110) * 0.86, 77], [x, 91 - Math.abs(x - 110) * 0.05], 'soft'); }).join('') + path('M92 110C100 104 120 104 128 110L134 120C122 112 98 112 86 120Z', 'l1 p5') + path('M82 180C78 206 92 212 110 212C128 212 142 206 138 180C132 190 126 188 122 194C114 188 106 188 98 194C94 188 88 190 82 180Z', 'l1 p5')
  + path('M92 210C76 222 52 218 24 234M100 212C92 228 70 234 50 250M110 212C110 228 104 238 100 254M120 212C130 228 144 232 160 252M128 210C146 220 168 230 200 236M68 219C60 226 50 226 36 226M146 221C156 220 170 216 188 218M106 236C116 242 122 246 128 254M80 231C78 240 74 246 70 252', 'l5');
export const capParts = CAP;
export const mushroom = (parts: Part[], named = false) => called(220, 260, 'Cấu tạo một cây nấm mũ mọc trên đất', capDraw, parts, named);

/* ---------- four groups of plants, each in a box of 150 × 170 ---------- */
const needles = (x: number, y: number, a: number, k = 26) => [-24, -8, 8, 24].map((t) => { const u = ((a + t) * Math.PI) / 180; return seg([x, y], [x + k * Math.cos(u), y + k * Math.sin(u)], 'l4'); }).join('');
const GREEN: Record<string, string> = {
  moss: seg([10, 140], [140, 140], 'soft') + [36, 74, 112].map((x, i) => { const top = [82, 72, 86][i]; return seg([x, 140], [x, top], 'l4') + Array.from({ length: 7 }, (_, k) => { const y = 136 - k * ((136 - top) / 7); return path(`M${x} ${y}L${x - 13} ${y - 8}L${x - 2} ${y - 6}M${x} ${y}L${x + 13} ${y - 8}L${x + 2} ${y - 6}`, 'l4'); }).join('') + seg([x, top], [x + 5, top - 40], 'l5') + oval([x + 7, top - 46], 5, 9, 'l5 p5', 20) + path(`M${x} 140L${x - 7} 154M${x} 140L${x + 1} 157M${x} 140L${x + 8} 153`, 'soft'); }).join(''),
  fern: seg([10, 140], [140, 140], 'soft') + tube('M40 148H104', 12, 5) + path('M50 154L44 166M66 154L64 168M84 154L88 168M98 154L106 164', 'l5') + ([[76, 142, 24, 36], [82, 142, 128, 30]] as const).map(([x0, y0, x1, y1]) => { const at = (t: number): P => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t]; const u = Math.atan2(y1 - y0, x1 - x0); return seg([x0, y0], [x1, y1], 'l4') + Array.from({ length: 9 }, (_, k) => { const p = at(0.2 + k * 0.09); const len = 27 - k * 2.4; return [1.15, -1.15].map((s) => { const q = polar(p, len / 2, u + s); return `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${(len / 2).toFixed(1)}" ry="3.6" transform="rotate(${(((u + s) * 180) / Math.PI).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)})" class="l4 p4"/>`; }).join(''); }).join(''); }).join('') + path('M78 142C78 118 74 100 76 86C78 72 92 74 90 84C88 92 80 88 83 83', 'l4 thick'),
  pine: tube('M18 150C50 120 90 80 126 30', 9, 5) + ([[34, 134, 200], [34, 134, 80], [56, 114, 215], [56, 114, 60], [78, 91, 220], [98, 66, 225], [98, 66, 20], [114, 46, 235], [114, 46, 10], [126, 30, -60], [126, 30, -20]] as const).map(([x, y, a]) => needles(x, y, a)).join('') + seg([82, 87], [98, 98], 'l5 thick') + path('M94 92C112 88 134 108 136 136C134 146 118 148 108 138C94 124 88 106 94 92Z', 'l5 p5') + path('M94 104C104 108 114 104 118 98M98 118C110 122 122 114 128 110M104 131C116 134 128 128 134 122M112 140C122 142 130 138 136 134', 'l5'),
  flower: seg([10, 146], [140, 146], 'soft') + path('M74 146C76 110 72 80 74 46', 'l4 thick') + path('M74 146C64 152 54 158 48 168M74 146C76 154 74 162 74 169M74 146C84 152 94 158 100 168', 'l5') + ([[74, 120, -1], [74, 100, 1]] as const).map(([x, y, s]) => path(`M${x} ${y}C${x + s * 14} ${y - 26} ${x + s * 44} ${y - 26} ${x + s * 58} ${y - 8}C${x + s * 40} ${y + 8} ${x + s * 18} ${y + 6} ${x} ${y}Z`, 'l4 p4') + seg([x, y], [x + s * 50, y - 8], 'l4')).join('') + around(5, (a) => oval(polar([74, 32], 15, a), 11, 9, 'l3 p3', (a * 180) / Math.PI), -Math.PI / 2) + circ([74, 32], 8, 'l5 f5') + path('M74 74C60 70 48 70 40 76', 'l4') + circ([34, 87], 15, 'l3 p3') + circ([34, 87], 11, 'soft f0') + around(6, (a) => oval(polar([34, 87], 6, a), 2.8, 1.4, 'l5 f5', (a * 180) / Math.PI), -Math.PI / 2),
};
export const greens = (keys: string[], names: string[], alt: string) => svg(keys.length * 158 + 4, 200, alt, ...keys.map((k, i) => group(`translate(${i * 158 + 6} 2)`, GREEN[k]) + text([i * 158 + 81, 194], names[i], { size: 15 })));

/* ---------- ranks ---------- */
export const RANKS = ['loài', 'chi', 'họ', 'bộ', 'lớp', 'ngành', 'giới'];
/** Nested steps from kingdom (widest) down to species, with an example. */
export const ranks = (ex: string[]) => svg(420, 7 * 32 + 4, `Bảy bậc phân loại từ giới xuống loài: ${ex.join(', ')}`, ...[...RANKS].reverse().map((k, i) => { const w = 400 - i * 30; return rect(210 - w / 2, 2 + i * 32, w, 28, `l${2 + (i % 6)} p${2 + (i % 6)}`, 6) + text([210, 21 + i * 32], ex[i] || k, { size: 14 }); }));
export const kingdoms = svg(5 * 128 + 4, 150, 'Năm giới sinh vật: Khởi sinh, Nguyên sinh, Nấm, Thực vật, Động vật, mỗi giới một đại diện', ...([['rod', 'Khởi sinh', 'vi khuẩn'], ['euglena', 'Nguyên sinh', 'trùng roi'], ['mushroom', 'Nấm', 'nấm mũ'], ['plant', 'Thực vật', 'cây có hoa'], ['fish', 'Động vật', 'cá']] as const).map(([k, a, b], i) => rect(i * 128 + 3, 1, 122, 148, 'soft', 8) + group(`translate(${i * 128 + 6} 4)`, LIFE[k]) + text([i * 128 + 64, 121], a, { size: 15, cls: 't2' }) + text([i * 128 + 64, 140], b, { size: 13 })));

/* ---------- two-way keys ---------- */
export interface Trait { yes: string; no: string }
/** Facts about a group: one string of 0 and 1 for each living thing, in the order of the traits. */
export interface KeySet { what: string; traits: Trait[]; items: [name: string, bits: string][] }
export type Tree = { t: number; yes: Tree; no: Tree } | number;
export const has = (s: KeySet, i: number, t: number) => s.items[i][1][t] === '1';
export const leaves = (t: Tree): number[] => (typeof t === 'number' ? [t] : [...leaves(t.yes), ...leaves(t.no)]);
export const nodes = (t: Tree): Exclude<Tree, number>[] => (typeof t === 'number' ? [] : [t, ...nodes(t.yes), ...nodes(t.no)]);
export const depth = (t: Tree): number => (typeof t === 'number' ? 0 : 1 + Math.max(depth(t.yes), depth(t.no)));
/** A true key for `n` things: every branch splits its group, no trait is used twice, at most `deep` questions in a row. */
export function makeKey(r: Rand, s: KeySet, n: number, deep = 3): Tree {
  for (let go = 0; go < 4000; go++) {
    const used = new Set<number>(); let ok = true;
    const grow = (g: number[]): Tree => {
      if (g.length === 1) return g[0];
      const can = s.traits.map((_, t) => t).filter((t) => !used.has(t) && g.some((i) => has(s, i, t)) && g.some((i) => !has(s, i, t)));
      if (!can.length) { ok = false; return g[0]; }
      const t = r.pick(can); used.add(t); const yes = g.filter((i) => has(s, i, t)); return { t, yes: grow(yes), no: grow(g.filter((i) => !yes.includes(i))) };
    };
    const tree = grow(r.mix(s.items.map((_, i) => i)).slice(0, n)); if (ok && depth(tree) <= deep) return tree;
  }
  throw new Error(`no key for ${s.what}`);
}
/** Traits that split the group of a node exactly as the picture does. */
export const fits = (s: KeySet, node: Exclude<Tree, number>, t: number) => leaves(node.yes).every((i) => has(s, i, t)) && leaves(node.no).every((i) => !has(s, i, t));
/** The way from the first question to a leaf. */
export const way = (t: Tree, leaf: number): [trait: number, yes: boolean][] => (typeof t === 'number' ? [] : leaves(t.yes).includes(leaf) ? [[t.t, true], ...way(t.yes, leaf)] : [[t.t, false], ...way(t.no, leaf)]);
export const say = (s: KeySet, t: number, yes: boolean) => (yes ? s.traits[t].yes : s.traits[t].no);
const wrap = (s: string, k: number) => s.split(' ').reduce<string[]>((l, w) => { const last = l[l.length - 1]; if (last !== undefined && `${last} ${w}`.length <= k) l[l.length - 1] = `${last} ${w}`; else l.push(w); return l; }, []);
/** The key drawn from left to right; the upper branch is "Có", the lower one "Không". */
export function keyFig(tree: Tree, ask: (node: Exclude<Tree, number>, i: number) => string, leaf: (i: number, at: number) => string, alt: string): Svg {
  const [step, bw, rowH] = [186, 126, 44]; const order = leaves(tree); const list = nodes(tree); const H = order.length * rowH + 10; const W = depth(tree) * step + 128; const out: string[] = [];
  const draw = (t: Tree, x: number): number => {
    if (typeof t === 'number') { const k = order.indexOf(t); const y = 5 + rowH * (k + 0.5); out.push(rect(x, y - 16, 124, 32, 'l4 p4', 16) + text([x + 62, y + 5], leaf(t, k), { size: 14 })); return y; }
    const [a, b] = [draw(t.yes, x + step), draw(t.no, x + step)]; const y = (a + b) / 2; const lines = wrap(ask(t, list.indexOf(t)), 15); const m = x + bw + 16;
    out.push(path(`M${x + bw} ${y}H${m}M${m} ${a}V${b}M${m} ${a}H${x + step}M${m} ${b}H${x + step}`, 'l1'), text([m + 5, a - 5], 'Có', { size: 13, at: 'start', cls: 't2' }), text([m + 1, b + 15], 'Không', { size: 13, at: 'start', cls: 't3' }), rect(x, y - 21, bw, 42, 'l2 f0', 7), ...lines.map((l, i) => text([x + bw / 2, y + 5 + (i - (lines.length - 1) / 2) * 17], l, { size: 14 })));
    return y;
  };
  draw(tree, 2); return svg(W, H, alt, ...out);
}
/** The same key as numbered pairs, the way textbooks print it. */
export function keyText(s: KeySet, tree: Tree, leaf: (i: number) => string): string {
  const list = nodes(tree); const go = (t: Tree) => (typeof t === 'number' ? `**${leaf(t)}**` : `sang bước ${list.indexOf(t) + 1}`);
  return list.map((nd, i) => `${i + 1}a. ${say(s, nd.t, true)}: ${go(nd.yes)}\n${i + 1}b. ${say(s, nd.t, false)}: ${go(nd.no)}`).join('\n');
}
export const ANIMALS: KeySet = { what: 'động vật', traits: [{ yes: 'Có xương sống', no: 'Không có xương sống' }, { yes: 'Có cánh', no: 'Không có cánh' }, { yes: 'Có lông mao', no: 'Không có lông mao' }, { yes: 'Có chân', no: 'Không có chân' }, { yes: 'Thở bằng mang', no: 'Không thở bằng mang' }, { yes: 'Có đúng sáu chân', no: 'Không có đúng sáu chân' }, { yes: 'Có lông vũ', no: 'Không có lông vũ' }],
  items: [['chim bồ câu', '1101001'], ['dơi', '1111000'], ['mèo', '1011000'], ['cá chép', '1000100'], ['tôm sông', '0001100'], ['ong mật', '0101010'], ['giun đất', '0000000'], ['rắn', '1000000'], ['nhện', '0001000'], ['ếch đồng', '1001000'], ['kiến thợ', '0001010']] };
export const PLANTS: KeySet = { what: 'cây', traits: [{ yes: 'Thân gỗ lớn', no: 'Không có thân gỗ lớn' }, { yes: 'Có lá kép', no: 'Không có lá kép' }, { yes: 'Gân lá song song', no: 'Gân lá không song song' }, { yes: 'Lá nổi trên mặt nước', no: 'Lá không nổi trên mặt nước' }, { yes: 'Có gai', no: 'Không có gai' }],
  items: [['cây bàng', '10000'], ['phượng vĩ', '11000'], ['cây bồ kết', '11001'], ['cây ngô', '00100'], ['cây súng', '00010'], ['cây trinh nữ', '01001'], ['cây lạc', '01000'], ['cây rau cải', '00000']] };
export const REALMS: KeySet = { what: 'sinh vật', traits: [{ yes: 'Có màng nhân', no: 'Không có màng nhân' }, { yes: 'Có cơ thể đa bào', no: 'Có cơ thể đơn bào' }, { yes: 'Có lục lạp', no: 'Không có lục lạp' }, { yes: 'Có hệ thần kinh', no: 'Không có hệ thần kinh' }],
  items: [['vi khuẩn E. coli', '0000'], ['trùng đế giày', '1000'], ['tảo lục đơn bào', '1010'], ['nấm rơm', '1100'], ['cây đậu', '1110'], ['cá chép', '1101']] };

/* ---------- exercises on keys ---------- */
export const low = (s: string) => s[0].toLowerCase() + s.slice(1);
export const keyAlt = (s: KeySet, size: number) => `Khóa lưỡng phân dạng cây dùng để phân loại ${size} ${s.what}`;
/** Follow a key to the name of a specimen, drawn or printed, or tell the letter of a known one. */
export function findName(r: Rand, s: KeySet, size: number): Ex {
  const tree = makeKey(r, s, size); const order = leaves(tree); const x = r.pick(order); const path = way(tree, x); const name = s.items[x][0]; const t = r.int(0, 2);
  const steps = [...path.map(([k, y], i) => `Bước ${i + 1}: ${low(say(s, k, y))}, đi theo nhánh "${y ? 'Có' : 'Không'}".`)];
  if (t === 2) { const L = 'ABCDEF'; const at = order.indexOf(x); return { ask: `Theo khóa, **${name}** ứng với chữ nào?`, fig: keyFig(tree, (d) => s.traits[d.t].yes, (_, k) => L[k], keyAlt(s, size)), field: opts(L[at], ...r.mix(order.map((_, k) => L[k]).filter((_, k) => k !== at))), steps: [...steps, `Nhánh này dẫn tới chữ **${L[at]}**.`] }; }
  const extra = r.mix(s.traits.map((_, k) => k).filter((k) => !path.some((p) => p[0] === k))).slice(0, 1).map((k): [number, boolean] => [k, has(s, x, k)]); const told = r.mix([...path, ...extra]).map(([k, y]) => low(say(s, k, y))).join('; ');
  const base = { field: opts(up(name), ...r.mix(order.filter((i) => i !== x)).map((i) => up(s.items[i][0]))), steps: ['Đi từ bước đầu, mỗi bước chọn nhánh đúng với mẫu vật.', ...steps, `Đến nơi: **${name}**.`] };
  return t ? { ask: `Dùng khóa trong hình. Mẫu vật có đặc điểm: ${told}. Đó là gì?`, fig: keyFig(tree, (d) => s.traits[d.t].yes, (i) => s.items[i][0], keyAlt(s, size)), ...base } : { ask: `Dùng khóa sau.\n${keyText(s, tree, (i) => s.items[i][0])}\nMẫu vật có đặc điểm: ${told}. Đó là gì?`, ...base };
}
/** One question of a key is missing; null when the facts give too few wrong options. */
export function fillGap(r: Rand, s: KeySet, size: number): Ex | null {
  const tree = makeKey(r, s, size); const list = nodes(tree); const nd = r.pick(list); const wrong = r.mix(s.traits.map((_, t) => t).filter((t) => !fits(s, nd, t))).sort((a, b) => Number(list.some((x) => x.t === a)) - Number(list.some((x) => x.t === b))).slice(0, 3); if (wrong.length < 2) return null;
  const names = (l: number[]) => l.map((i) => s.items[i][0]).join(', ');
  const because = (t: number) => { const a = leaves(nd.yes).find((i) => !has(s, i, t)); if (a !== undefined) return `"${s.traits[t].yes}" không được vì ${s.items[a][0]} ở nhánh "Có" lại ${low(s.traits[t].no)}.`; const b = leaves(nd.no).find((i) => has(s, i, t))!; return `"${s.traits[t].yes}" không được vì ${s.items[b][0]} ở nhánh "Không" lại ${low(s.traits[t].yes)}.`; };
  return { ask: 'Đặc điểm nào điền được vào ô có dấu **?** để khóa đúng?', fig: keyFig(tree, (d) => (d === nd ? '?' : s.traits[d.t].yes), (i) => s.items[i][0], keyAlt(s, size)), field: opts(s.traits[nd.t].yes, ...wrong.map((t) => s.traits[t].yes)), steps: [`Ô trống phải tách (${names(leaves(nd.yes))}) khỏi (${names(leaves(nd.no))}).`, `"${s.traits[nd.t].yes}" đúng với mọi tên ở nhánh "Có" và không đúng với tên nào ở nhánh "Không".`, ...wrong.map(because)], slips: Object.fromEntries(wrong.map((t) => [s.traits[t].yes, because(t)])) };
}
