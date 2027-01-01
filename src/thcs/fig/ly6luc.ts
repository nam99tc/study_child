/** Figures for L6.3: forces, spring balances, springs, friction, drag. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

const vn = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', ',');
const place = (x: number, y: number, body: string, turn = 0) => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}">${body}</g>`;
/** A floor with short strokes under it. */
export const ground = (x0: number, x1: number, y: number) => seg([x0, y], [x1, y], 'l1') + Array.from({ length: Math.floor((x1 - x0) / 14) }, (_, i) => seg([x0 + 10 + i * 14, y + 1], [x0 + 3 + i * 14, y + 8], 'soft')).join('');
/** A spring from a to b going down; the number of turns never changes, so a longer spring has a wider pitch. */
const wire = (x: number, y0: number, y1: number, turns = 9, w = 9, cls = 'l1') => { const [a, b] = [y0 + 6, y1 - 6]; const p: P[] = [[x, y0], [x, a]]; for (let i = 0; i < turns * 2; i++) p.push([x + (i % 2 ? -w : w), a + ((i + 0.5) / (turns * 2)) * (b - a)]); p.push([x, b], [x, y1]); return poly(p, cls, false); };

/* ---------- spring balance ---------- */
export type Gauge = [max: number, div: number, big: number];
const [TOP, LONG] = [66, 160];
/** With `load`, a weight hangs on the hook; `names` points at the parts. */
export function gauge([max, div, big]: Gauge, value: number, o: { load?: string; names?: boolean } = {}): Svg {
  const x = o.names ? 130 : 86; const y = (v: number) => TOP + (v / max) * LONG; const v = y(value); const out = [circ([x, 13], 8), rect(x - 36, 22, 72, TOP + LONG - 4, 'l1 f0', 8)]; const end = 22 + TOP + LONG - 4;
  for (let k = 0; k * div <= max + 1e-9; k++) { const m = Math.abs((k * div) / big - Math.round((k * div) / big)) < 1e-6; out.push(seg([x + 6, y(k * div)], [x + (m ? 22 : 15), y(k * div)], m ? 'l1' : 'soft')); if (m) out.push(text([x + 42, y(k * div) + 4.5], vn(k * div), { size: 13, at: 'start' })); }
  const hook = end + 14 + (value / max) * 60;
  out.push(text([x + 42, TOP - 18], 'N', { size: 14, at: 'start', cls: 't2' }), wire(x - 12, 22, v, 10, 8), seg([x - 12, v], [x + 20, v], 'l3 thick'), seg([x - 12, v], [x - 12, end]), seg([x - 12, end], [x - 12, hook]), path(`M${x - 12} ${hook}c12 0 12 16 0 16c-7 0 -9 -5 -8 -9`));
  if (o.load !== undefined) out.push(seg([x - 12, hook + 16], [x - 12, hook + 24]), rect(x - 34, hook + 24, 44, 34, 'l1 p5', 4), text([x - 12, hook + 46], o.load, { size: 13 }));
  if (o.names) out.push(...([[40, 'lò xo', x - 20, 46], [v, 'kim chỉ thị', x - 14, v], [y(max * 0.8), 'thân lực kế', x - 36, y(max * 0.8)], [hook + 8, 'móc', x - 22, hook + 9]] as [number, string, number, number][]).flatMap(([ly, t, px, py], i) => [text([i === 3 ? 84 : 78, ly + 4.5], t, { size: 13, at: 'end', cls: 't2' }), seg([i === 3 ? 88 : 82, ly], [px, py], 'l2')]), text([x + 72, y(max * 0.5) + 4.5], 'bảng chia độ', { size: 13, at: 'start', cls: 't2' }));
  const parts = Math.round(big / div);
  return svg(o.names ? 300 : 176, hook + (o.load !== undefined ? 64 : 24), `Lực kế lò xo, thang từ 0 đến ${vn(max)} N, các số cách nhau ${vn(big)} N, giữa hai số liền nhau có ${parts} khoảng; kim ở ${value ? `vạch thứ ${Math.round(value / div)} kể từ vạch 0` : 'vạch 0'}`, ...out);
}

/* ---------- arrows on a grid ---------- */
export interface Force { a: P; b: P; name?: string; cls?: string; /** Moves the name. */ dx?: number; dy?: number }
/** Places are counted in cells from the top left corner. `body` is a rectangle in cells; `unit` is written on a one-cell bar below. */
export function forces(o: { cols: number; rows: number; cell?: number; list: Force[]; body?: [number, number, number, number]; pts?: { at: P; name: string; dx?: number; dy?: number }[]; unit?: string; floor?: number; under?: string; alt: string }): Svg {
  const c = o.cell ?? 26; const X = (p: P): P => [10 + p[0] * c, 10 + p[1] * c]; const out: string[] = [];
  for (let i = 0; i <= o.cols; i++) out.push(seg(X([i, 0]), X([i, o.rows]), 'grid')); for (let i = 0; i <= o.rows; i++) out.push(seg(X([0, i]), X([o.cols, i]), 'grid'));
  if (o.body) { const [bx, by] = X([o.body[0], o.body[1]]); out.push(rect(bx, by, o.body[2] * c, o.body[3] * c, 'l1 p5', 3)); }
  if (o.floor !== undefined) { const [x0, y] = X([0, o.floor]); out.push(ground(x0, x0 + o.cols * c, y)); }
  for (const f of o.list) {
    const [a, b] = [X(f.a), X(f.b)]; const s = f.cls ?? 'l3'; out.push(arrow(a, b, `${s} thick`, 11), dot(a, s.replace('l', 'f'), 4));
    if (f.name) { const flat = Math.abs(b[1] - a[1]) < 1; out.push(text([(flat ? b[0] - (b[0] > a[0] ? 8 : -8) : b[0] + 14) + (f.dx ?? 0), (flat ? b[1] - 11 : b[1] + (b[1] > a[1] ? 0 : 10)) + (f.dy ?? 0)], f.name, { size: 16, cls: s.replace('l', 't') })); }
  }
  for (const p of o.pts ?? []) { const q = X(p.at); out.push(dot(q, 'f1', 3.5), text([q[0] + (p.dx ?? -10), q[1] + (p.dy ?? -7)], p.name, { size: 15 })); }
  let h = 20 + o.rows * c;
  if (o.unit) { out.push(seg([10, h + 8], [10 + c, h + 8], 'l2 thick'), seg([10, h + 3], [10, h + 13], 'l2'), seg([10 + c, h + 3], [10 + c, h + 13], 'l2'), text([20 + c, h + 13], `ứng với ${o.unit}`, { size: 14, at: 'start', cls: 't2' })); h += 22; }
  if (o.under) { out.push(text([10 + (o.cols * c) / 2, h + 12], o.under, { size: 14 })); h += 20; }
  return svg(20 + o.cols * c, h, o.alt, ...out);
}

/* ---------- springs beside a ruler ---------- */
/** Lengths in cm from the hanging point; `name` is written on the weight. */
export function hanging(list: { l: number; name?: string }[], max: number, o: { gap?: boolean } = {}): Svg {
  const k = 232 / max; const y = (l: number) => 24 + l * k; const out = [rect(8, 10, 92 + list.length * 84, 14, 'l1 fs', 2), rect(34, 24, 34, max * k + 8, 'l1 p5')];
  for (let i = 0; i <= max; i++) { const b = i % 5 === 0; out.push(seg([68, y(i)], [b ? 56 : 61, y(i)], b ? 'l1' : 'soft')); if (b && i) out.push(text([53, y(i) + 4.5], String(i), { size: 12, at: 'end' })); }
  out.push(text([30, y(max) + 4], 'cm', { size: 12, at: 'end', cls: 'ts' }));
  list.forEach((s, i) => out.push(seg([68, y(s.l)], [144 + i * 84, y(s.l)], 'l2 dash')));
  list.forEach((s, i) => { const x = 128 + i * 84; out.push(wire(x, 24, y(s.l), 9, 10)); if (s.name) out.push(seg([x, y(s.l)], [x, y(s.l) + 8]), rect(x - 24, y(s.l) + 8, 48, 30, 'l1 p2', 4), text([x, y(s.l) + 28], s.name, { size: 13 })); });
  if (o.gap && list.length > 1) { const x = 128 + (list.length - 1) * 84 + 30; out.push(arrow([x, y(list[0].l)], [x, y(list[1].l)], 'l3', 7), arrow([x, y(list[1].l)], [x, y(list[0].l)], 'l3', 7), seg([128, y(list[0].l)], [x + 6, y(list[0].l)], 'l3 dash'), text([x + 8, (y(list[0].l) + y(list[1].l)) / 2 + 5], 'độ giãn', { size: 13, at: 'start', cls: 't3' })); }
  return svg(114 + list.length * 84 + (o.gap ? 64 : 0), 24 + max * k + 44, `Thước đo thẳng đứng và ${list.length} lò xo treo cạnh thước, vạch 0 ngang điểm treo; ${list.map((s) => `${s.name ? `lò xo treo vật ${s.name}` : 'lò xo chưa treo vật'} có đầu dưới ở vạch ${s.l}`).join('; ')}`, ...out);
}

/* ---------- people and things ---------- */
/** A person on the left or right of a crate: pushing it from behind or pulling it by a rope. */
export function worker(pull: boolean): Svg {
  const man = (x: number, lean: number) => circ([x + lean * 1.5, 40], 10, 'l1 p5') + poly([[x + lean * 1.2, 50], [x, 88]], 'l1 thick', false) + poly([[x - 14, 124], [x - 4, 104], [x, 88], [x + 12, 104], [x + 14, 124]], 'l1 thick', false);
  const body = pull ? rect(40, 74, 70, 50, 'l1 p2', 3) + seg([110, 92], [184, 74], 'l5') + man(212, 7) + poly([[218, 58], [198, 70], [184, 74]], 'l1 thick', false) : rect(130, 74, 70, 50, 'l1 p2', 3) + man(84, 7) + poly([[90, 58], [112, 74], [130, 82]], 'l1 thick', false);
  return svg(260, 140, pull ? 'Một người đi trước, cầm dây buộc vào thùng hàng ở phía sau' : 'Một người đứng sau thùng hàng, hai tay chống vào thùng', ground(10, 250, 125), body);
}
/** Three things a force can do: speed, direction, shape. */
export const effects: Svg = svg(470, 176, 'Ba tác dụng của lực: chân sút làm bóng đang nằm yên lăn đi; tường làm bóng đổi hướng; hai tay ép làm bóng bẹp lại',
  ground(6, 146, 126), circ([58, 112], 13, 'l1 p2'), arrow([76, 112], [128, 112], 'l2', 9), path('M22 60L30 96L26 118H46L42 108', 'l1 thick'), text([76, 152], 'đổi tốc độ', { size: 15 }),
  rect(296, 20, 12, 106, 'l1 fs'), circ([282, 72], 13, 'l1 p2'), arrow([190, 30], [262, 62], 'l2', 9), arrow([264, 84], [194, 118], 'l2', 9), text([244, 152], 'đổi hướng', { size: 15 }),
  `<ellipse cx="396" cy="76" rx="16" ry="30" class="l1 p2"/>`, arrow([336, 76], [376, 76], 'l3 thick', 11), arrow([456, 76], [416, 76], 'l3 thick', 11), text([396, 152], 'biến dạng', { size: 15 }));
/** Not touching: a magnet and a nail, the Earth and an apple, a rubbed ruler and bits of paper. */
export const farForces: Svg = svg(470, 186, 'Nam châm hút đinh sắt từ xa; Trái Đất hút quả táo đang rơi; thước nhựa đã cọ xát hút các mẩu giấy vụn',
  rect(12, 60, 32, 28, 'l1 p3'), rect(44, 60, 32, 28, 'l1 p2'), text([28, 80], 'S', { size: 15 }), text([60, 80], 'N', { size: 15 }), poly([[108, 74], [140, 74]], 'l1 thick', false), seg([140, 66], [140, 82], 'l1 thick'), arrow([106, 96], [82, 96], 'l3', 9), text([78, 146], 'lực từ', { size: 15 }),
  path('M166 122Q236 104 306 122V126H166Z', 'l4 p4'), circ([236, 34], 12, 'l3 p3'), path('M236 22q2 -8 9 -9', 'l4'), arrow([236, 50], [236, 92], 'l3', 9), text([236, 146], 'lực hút của Trái Đất', { size: 15 }),
  place(396, 40, rect(-58, -7, 116, 14, 'l1 p7', 2), -8), ...([[362, 96, 20], [384, 84, -30], [404, 98, 10], [426, 82, 40]] as const).map(([x, y, t]) => place(x, y, rect(-6, -4, 12, 8, 'l1 f0'), t)), ground(334, 460, 112), arrow([396, 78], [396, 54], 'l3', 9), text([396, 146], 'lực giữa các vật', { size: 15 }), text([396, 166], 'nhiễm điện', { size: 15 }));
/** The same crate on a scale and on a spring balance. */
export const twoTools: Svg = svg(360, 236, 'Cùng một vật: đặt lên cân, cân chỉ 0,5 kg; treo vào lực kế, lực kế chỉ 5 N', rect(56, 104, 52, 42, 'l1 p5', 4), rect(34, 146, 96, 10, 'l1 fs', 3), path('M42 156L32 200H132L122 156Z', 'l1 f0'), rect(52, 166, 60, 24, 'l1 fs', 3), text([82, 184], '0,5 kg', { size: 15, cls: 't2' }), text([82, 226], 'khối lượng 0,5 kg', { size: 14 }),
  circ([254, 13], 7), rect(234, 20, 40, 108, 'l1 f0', 6), wire(254, 20, 92, 8, 7), ...[0, 1, 2, 3, 4, 5].map((i) => seg([266, 62 + i * 6], [274, 62 + i * 6], i % 5 ? 'soft' : 'l1')), text([280, 67], '0', { size: 12, at: 'start' }), text([280, 97], '5 N', { size: 13, at: 'start', cls: 't3' }), seg([244, 92], [272, 92], 'l3 thick'), seg([254, 92], [254, 150]), rect(228, 150, 52, 42, 'l1 p5', 4), text([254, 226], 'trọng lượng 5 N', { size: 14 }));

/* ---------- friction ---------- */
/** Two surfaces under a magnifying glass. */
export const rough: Svg = (() => {
  const top: P[] = [[150, 40], [150, 86]]; const low: P[] = [[150, 170], [150, 104]]; const up = [96, 82, 100, 86, 102, 84, 98, 80, 100, 88, 96]; const dn = [100, 90, 108, 94, 110, 92, 106, 88, 108, 96, 102]; up.forEach((v, i) => top.push([160 + i * 18, v])); dn.forEach((v, i) => low.push([160 + i * 18, v + 4])); top.push([350, 84], [350, 40]); low.push([350, 102], [350, 170]);
  return svg(370, 190, 'Phóng to chỗ hai vật tiếp xúc: cả hai bề mặt đều lồi lõm, các chỗ lồi mắc vào nhau', rect(20, 66, 74, 38, 'l1 p5', 3), ground(6, 120, 105), circ([58, 105], 10, 'l2'), seg([67, 100], [150, 40], 'soft dash'), seg([67, 111], [150, 170], 'soft dash'), poly(top, 'l1 p5'), poly(low, 'l1 fs'), text([250, 64], 'khối gỗ', { size: 14 }), text([250, 146], 'mặt bàn', { size: 14 }));
})();
/** A block on a table pulled to the right; `f` names the friction arrow at the contact, `F` the pull. */
export function drag(o: { F?: string; f?: string; move?: boolean; left?: boolean; wheels?: boolean; alt: string }): Svg {
  const s = o.left ? -1 : 1; const X = (x: number) => 180 + s * (x - 180); const out = [ground(16, 344, 122), rect(136, o.wheels ? 58 : 70, 88, o.wheels ? 44 : 52, 'l1 p5', 3)];
  if (o.wheels) out.push(circ([156, 111], 10, 'l1 f0'), circ([204, 111], 10, 'l1 f0'));
  if (o.F) out.push(arrow([X(224), 88], [X(300), 88], 'l2 thick', 11), text([X(296), 76], o.F, { size: 15, cls: 't2' }));
  if (o.f) out.push(arrow([X(150), 121], [X(76), 121], 'l3 thick', 11), text([X(80), 110], o.f, { size: 15, cls: 't3' }));
  if (o.move) out.push(arrow([X(150), 34], [X(210), 34], 'l4', 9), text([180, 24], 'chiều chuyển động', { size: 13, cls: 't4' }));
  return svg(360, 140, o.alt, ...out);
}
/** Slide, roll, stay: one picture each. */
export const threeRubs: Svg = svg(470, 156, 'Ba loại ma sát: khối gỗ trượt trên bàn; con lăn lăn trên bàn; tủ bị đẩy mà vẫn đứng yên',
  ground(6, 146, 104), rect(48, 66, 56, 38, 'l1 p5', 3), arrow([56, 50], [96, 50], 'l4', 8), arrow([56, 103], [20, 103], 'l3 thick', 10), text([76, 140], 'ma sát trượt', { size: 15 }),
  ground(166, 306, 104), circ([236, 82], 22, 'l1 p2'), dot([236, 82], 'f1', 3), path('M218 50A38 38 0 0 1 258 54', 'l4'), poly([[262, 60], [250, 56], [258, 47]], 'f4'), arrow([232, 103], [204, 103], 'l3 thick', 9), text([236, 140], 'ma sát lăn', { size: 15 }),
  ground(326, 464, 104), rect(376, 28, 46, 76, 'l1 p5', 3), arrow([334, 60], [374, 60], 'l2 thick', 10), arrow([412, 103], [376, 103], 'l3 thick', 10), text([396, 140], 'ma sát nghỉ', { size: 15 }));
/** The sole of a shoe pushing the ground backwards; `answer` shows how the ground pushes back. */
const shoe = (answer: boolean): Svg => svg(320, 176, `Bàn chân đạp mặt đường về phía sau${answer ? ', mặt đường đẩy bàn chân về phía trước' : '; người đi về phía trước, sang phải'}`, ground(10, 310, 122), path('M104 30L112 84L98 116Q98 121 108 121H176Q186 112 166 104L144 94L142 30', 'l1 p5'), ...(answer ? [arrow([150, 121], [236, 121], 'l3 thick', 11), text([200, 110], 'đường đẩy chân', { size: 13, at: 'start', cls: 't3' })] : []), arrow([126, 140], [48, 140], 'l2 thick', 11), text([86, 162], 'chân đạp đường', { size: 13, cls: 't2' }), arrow([184, 48], [248, 48], 'l4', 9), text([216, 36], 'người đi tới', { size: 13, cls: 't4' }));
export const [step, stepAsk] = [shoe(true), shoe(false)];
/** A new tyre with deep grooves and a worn one, cut across. */
export const tyres: Svg = svg(380, 156, 'Mặt cắt hai lốp xe: lốp a có rãnh sâu, lốp b đã mòn nhẵn', ground(14, 366, 112), path('M40 40Q40 28 52 28H148Q160 28 160 40V112H146V94H132V112H114V94H100V112H86V94H72V112H40Z', 'l1 fs'), text([100, 66], 'a', { size: 18 }), path('M220 40Q220 28 232 28H328Q340 28 340 40V112H220Z', 'l1 fs'), text([280, 66], 'b', { size: 18 }), text([100, 144], 'lốp còn rãnh', { size: 14 }), text([280, 144], 'lốp mòn', { size: 14 }));
/** A shaft in a ball bearing. */
export const bearing: Svg = svg(300, 176, 'Ổ bi: các viên bi nằm giữa vòng trong gắn với trục và vòng ngoài', circ([92, 88], 74, 'l1 fs'), circ([92, 88], 58, 'l1 f0'), circ([92, 88], 34, 'l1 fs'), circ([92, 88], 20, 'l1 p5'), ...Array.from({ length: 9 }, (_, i) => circ([92 + 46 * Math.cos((i * 2 * Math.PI) / 9), 88 + 46 * Math.sin((i * 2 * Math.PI) / 9)], 11, 'l1 p2')), seg([102, 84], [192, 50], 'l2'), text([196, 54], 'trục quay', { size: 14, at: 'start' }), seg([134, 98], [192, 98], 'l2'), text([196, 103], 'viên bi', { size: 14, at: 'start' }), seg([146, 134], [192, 146], 'l2'), text([196, 151], 'vòng ngoài', { size: 14, at: 'start' }));

/* ---------- drag of water and air ---------- */
export type Dir = 'left' | 'right' | 'up' | 'down';
const VEC: Record<Dir, P> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
export const WORD: Record<Dir, string> = { left: 'từ phải sang trái', right: 'từ trái sang phải', up: 'từ dưới lên trên', down: 'từ trên xuống dưới' };
export const BACK: Record<Dir, Dir> = { left: 'right', right: 'left', up: 'down', down: 'up' };
const MOVER = {
  fish: (s: number) => `<g transform="scale(${s} 1)"><ellipse cx="0" cy="0" rx="30" ry="14" class="l1 p5"/>${poly([[-28, 0], [-46, -13], [-46, 13]], 'l1 p5')}${dot([18, -4], 'f1', 2.5)}</g>`,
  boat: (s: number) => `<g transform="scale(${s} 1)">${path('M-40 -4H44L30 16H-32Z', 'l1 p5')}${rect(-18, -22, 26, 18, 'l1 f0', 2)}</g>`,
  bike: (s: number) => `<g transform="scale(${s} 1)">${circ([-20, 10], 13)}${circ([20, 10], 13)}${path('M-20 10L-8 -10H12L20 10M-8 -10L2 10H-20M12 -10L10 -18H18M-8 -10V-15M-14 -15H-2', 'l1')}${path('M-8 -16L6 -34L14 -18M-6 -16L4 -2L2 10', 'l1 thick')}${circ([10, -42], 7, 'l1 p5')}</g>`,
  chute: () => path('M-38 -14Q0 -62 38 -14Q26 -20 19 -14Q9 -20 0 -14Q-9 -20 -19 -14Q-26 -20 -38 -14Z', 'l1 p3') + seg([-38, -14], [-3, 22], 'soft') + seg([38, -14], [3, 22], 'soft') + circ([0, 26], 6, 'l1 p5') + seg([0, 32], [0, 46], 'l1 thick'),
  balloon: () => `<ellipse cx="0" cy="-8" rx="22" ry="27" class="l1 p3"/>` + path('M0 19q6 12 0 24', 'l1'),
  stone: () => path('M-18 -4L-8 -18L12 -16L20 0L10 16L-12 14Z', 'l1 fs'),
};
export type Mover = keyof typeof MOVER;
/** A thing moving in water or air; `force` draws the drag as well, 'same' draws it wrongly along the motion. */
export function mover(k: Mover, dir: Dir, o: { water?: boolean; force?: boolean | 'same' } = {}): Svg {
  const flat = dir === 'left' || dir === 'right'; const [W, H]: P = flat ? [340, 150] : [250, 210]; const c: P = flat ? [170, 88] : [96, 104]; const v = VEC[dir]; const out: string[] = [];
  if (o.water) out.push(k === 'boat' ? rect(2, 92, W - 4, H - 94, 'p2') + seg([2, 92], [W - 2, 92], 'l2') : rect(2, 2, W - 4, H - 4, 'p2'));
  out.push(place(c[0], c[1], MOVER[k](dir === 'left' ? -1 : 1))); if (k === 'bike') out.push(ground(10, W - 10, 112));
  if (flat) out.push(arrow([170 - v[0] * 34, 30], [170 + v[0] * 34, 30], 'l4 thick', 11), text([170, 20], 'chuyển động', { size: 13, cls: 't4' }));
  else out.push(arrow([176, 104 - v[1] * 34], [176, 104 + v[1] * 34], 'l4 thick', 11), text([196, 158], 'chuyển động', { size: 13, cls: 't4' }));
  if (o.force) { const w = o.force === 'same' ? -1 : 1; const from: P = flat ? [170 - w * v[0] * 50, 88] : [96, 104 - v[1] * 44]; const to: P = [from[0] - w * v[0] * 62, from[1] - v[1] * 46]; out.push(arrow(from, to, 'l3 thick', 11), text(flat ? [to[0] + w * v[0] * 14, 76] : [to[0] + 30, to[1] + (v[1] > 0 ? 14 : 0)], 'lực cản', { size: 13, cls: 't3' })); }
  return svg(W, H, `${{ fish: 'Con cá', boat: 'Con tàu', bike: 'Người đi xe đạp', chute: 'Người nhảy dù', balloon: 'Quả bóng bay', stone: 'Hòn đá' }[k]} chuyển động ${WORD[dir]}${o.force === 'same' ? ', mũi tên lực cản vẽ cùng chiều' : o.force ? ', lực cản có chiều ngược lại' : ''}`, ...out);
}
/** Two sheets of the same paper, one flat and one crumpled, let go from the same height. */
export const papers: Svg = svg(330, 190, 'Hai tờ giấy giống nhau được thả cùng lúc: tờ a để phẳng, tờ b vo tròn; tờ b đã gần chạm đất, tờ a còn ở trên cao', seg([20, 28], [310, 28], 'soft dash'), poly([[50, 60], [106, 54], [122, 64], [66, 70]], 'l1 f0'), text([86, 98], 'a', { size: 16 }), path('M228 134l8 -11l12 -2l10 8l2 12l-9 11l-14 1l-10 -8z', 'l1 f0'), path('M236 132l8 5l9 -4M240 144l7 -4', 'soft'), text([284, 144], 'b', { size: 16 }), arrow([86, 32], [86, 48], 'l4', 7), arrow([244, 32], [244, 112], 'l4', 8), ground(20, 310, 170));
/** Three shapes of the same width in a stream of air. */
export const shapes: Svg = svg(450, 156, 'Ba vật cùng bề rộng trong luồng gió thổi từ trái sang: a là tấm phẳng dựng vuông góc với gió, b là quả cầu, c là vật thuôn nhọn về phía sau', ...[0, 1, 2].flatMap((i) => [30, 62, 94].map((y) => arrow([12 + i * 150, y], [44 + i * 150, y], 'l2', 7))), rect(76, 30, 9, 64, 'l1 p5'), circ([230, 62], 32, 'l1 p5'), path('M360 62C360 24 396 28 440 62C396 96 360 100 360 62Z', 'l1 p5'), text([80, 134], 'a', { size: 16 }), text([230, 134], 'b', { size: 16 }), text([394, 134], 'c', { size: 16 }));
/** Boat hulls seen from above. */
export const hulls: Svg = svg(420, 150, 'Hai thân tàu nhìn từ trên xuống: tàu a mũi nhọn, tàu b mũi vuông, cùng chạy sang phải', rect(6, 6, 408, 104, 'p2'), path('M30 32H122Q164 42 186 58Q164 74 122 84H30Z', 'l1 p5'), text([92, 64], 'a', { size: 16 }), rect(236, 32, 140, 52, 'l1 p5', 3), text([306, 64], 'b', { size: 16 }), arrow([176, 132], [246, 132], 'l4 thick', 10), text([166, 137], 'chiều chạy', { size: 13, at: 'end', cls: 't4' }));
/** Holding a stretched or squeezed spring lying on a table. */
export function squeezed(mode: 'rest' | 'pull' | 'push', o: { spring?: boolean; hand?: boolean } = {}): Svg {
  const len = { rest: 150, pull: 214, push: 96 }[mode]; const p: P[] = [[30, 60], [40, 60]]; for (let i = 0; i < 16; i++) p.push([40 + ((i + 0.5) / 16) * (len - 20), 60 + (i % 2 ? 14 : -14)]); p.push([20 + len, 60], [30 + len, 60]); const e = 30 + len; const s = mode === 'pull' ? 1 : -1;
  return svg(370, 130, { rest: 'Lò xo nằm ngang, đầu trái gắn vào tường, chưa bị kéo hay nén', pull: 'Lò xo nằm ngang, đầu trái gắn vào tường, đầu phải bị kéo ra xa tường', push: 'Lò xo nằm ngang, đầu trái gắn vào tường, đầu phải bị ép về phía tường' }[mode], rect(12, 24, 18, 72, 'l1 fs'), poly(p, 'l1', false), dot([e, 60], 'f1', 5), seg([180, 82], [180, 100], 'soft dash'), text([180, 116], 'vị trí ban đầu của đầu lò xo', { size: 12, cls: 'ts' }),
    ...(o.hand ? [arrow([e + (s > 0 ? 6 : 66), 60], [e + (s > 0 ? 66 : 8), 60], 'l2 thick', 11), text([e + 38, 48], 'tay', { size: 14, cls: 't2' })] : []), ...(o.spring ? [arrow([e, 28], [e - s * 56, 28], 'l3 thick', 11), text([e - s * 28, 16], 'lực đàn hồi', { size: 13, cls: 't3' })] : []));
}
