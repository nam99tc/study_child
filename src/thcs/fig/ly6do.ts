/** Measuring instruments with a scale: ruler, cylinder, dial, stopwatch, thermometer, pan balance. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

export const vn = (x: number) => String(Math.round(x * 1e4) / 1e4).replace('.', ',').replace('-', '−');
/** 7.5 -> "7,50": a fixed number of digits after the comma. */
export const fixed = (x: number, places: number) => x.toFixed(places).replace('.', ',');
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const whole = (x: number) => near(x, Math.round(x));
/** All marks of a scale: value and rank (2 has a number, 1 is the middle one, 0 is small). */
const marks = (from: number, to: number, div: number, big: number) => Array.from({ length: Math.round((to - from) / div) + 1 }, (_, i) => { const v = Math.round((from + i * div) * 1e4) / 1e4; const k = (v - from) / big; return { v, rank: whole(k) ? 2 : whole(k * 2) ? 1 : 0 }; });
/** Says where a value stands, without giving the number away. */
const where = (v: number, div: number, big: number) => { const low = Math.floor(v / big + 1e-6) * big; const k = Math.round((v - low) / div); return k ? `quá vạch số ${vn(low)} thêm ${k} khoảng nhỏ` : `đúng vạch số ${vn(low)}`; };
const move = (x: number, y: number, ...body: string[]) => `<g transform="translate(${x} ${y})">${body.join('')}</g>`;
const turn = (deg: number, x: number, y: number, ...body: string[]) => `<g transform="rotate(${deg} ${x} ${y})">${body.join('')}</g>`;
export const eye = (x: number, y: number, dir: 'left' | 'down' = 'left') => turn(dir === 'down' ? -90 : 0, x, y, path(`M${x - 12} ${y}C${x - 6} ${y - 9} ${x + 6} ${y - 9} ${x + 12} ${y}C${x + 6} ${y + 9} ${x - 6} ${y + 9} ${x - 12} ${y}Z`, 'l1 f0'), circ([x - 4, y], 4.6, 'f1'));

/* ---------- ruler ---------- */
export type Thing = 'pencil' | 'bar' | 'nail' | 'eraser';
const THING: Record<Thing, string> = { pencil: 'cây bút chì', bar: 'thanh gỗ', nail: 'chiếc đinh', eraser: 'cục tẩy' };
export const thingName = (t: Thing) => THING[t];
function drawThing(t: Thing, a: number, b: number, y: number): string {
  if (t === 'pencil') { const tip = Math.min(24, (b - a) * 0.35); return rect(a, y - 24, b - a - tip, 18, 'l1 p5') + seg([a, y - 15], [b - tip, y - 15], 'soft') + poly([[b - tip, y - 24], [b, y - 15], [b - tip, y - 6]], 'l1 f0') + poly([[b - tip * 0.35, y - 18.2], [b, y - 15], [b - tip * 0.35, y - 11.8]], 'f1'); }
  if (t === 'nail') return path(`M${a} ${y - 25}H${a + 5}V${y - 18}H${b - 12}L${b} ${y - 14.5}L${b - 12} ${y - 11}H${a + 5}V${y - 4}H${a}Z`, 'l1 fs');
  if (t === 'eraser') return rect(a, y - 26, b - a, 22, 'l1 p3') + rect(a + (b - a) * 0.3, y - 26, (b - a) * 0.7, 22, 'l1 p2');
  return rect(a, y - 24, b - a, 20, 'l1 p5') + path(`M${a + 6} ${y - 17}H${b - 8}M${a + 10} ${y - 10}H${b - 14}`, 'soft');
}
export interface Ruler { from?: number; max: number; div: number; big: number; unit?: string; w?: number; obj?: { t: Thing; a: number; b: number }; /** Drawn above the ruler; gets the place of a value. */ extra?: (X: (v: number) => number, top: number) => string; top?: number; alt?: string }
export function ruler(o: Ruler): Svg {
  const [W, from, top, unit] = [o.w ?? 480, o.from ?? 0, o.top ?? 38, o.unit ?? 'cm']; const X = (v: number) => 20 + ((v - from) / (o.max - from)) * (W - 40); const y = top;
  const torn = from > 0 ? path(`M8 ${y}L12 ${y + 12}L5 ${y + 24}L12 ${y + 38}L7 ${y + 52}H${W - 6}V${y}Z`, 'l1 f0') : rect(6, y, W - 12, 52, 'l1 f0', 3);
  const alt = o.alt ?? `Thước ghi từ ${vn(from)} đến ${vn(o.max)} ${unit}, các số cách nhau ${vn(o.big)} ${unit}, giữa hai số liền nhau có ${Math.round(o.big / o.div)} khoảng${o.obj ? `; ${THING[o.obj.t]} đặt dọc thước, một đầu ở ${where(o.obj.a, o.div, o.big)}, đầu kia ở ${where(o.obj.b, o.div, o.big)}` : ''}`;
  const out = [torn, ...marks(from, o.max, o.div, o.big).map(({ v, rank }) => seg([X(v), y], [X(v), y + [8, 13, 19][rank]], rank === 2 ? 'l1' : 'l1 fine') + (rank === 2 ? text([X(v), y + 33], vn(v), { size: 13 }) : '')), text([W - 12, y + 47], unit, { size: 12, at: 'end', cls: 'ts' })];
  if (o.obj) { const [a, b] = [X(o.obj.a), X(o.obj.b)]; out.push(drawThing(o.obj.t, a, b, y), ...(o.obj.t === 'pencil' || o.obj.t === 'nail' ? [seg([b, y - 14], [b, y - 1], 'l3 dash')] : [])); }
  if (o.extra) out.push(o.extra(X, y));
  return svg(W, y + 58, alt, ...out).replaceAll('class="l1 fine"', 'class="l1" style="stroke-width:1.1"');
}
/** Thin wire wound tightly on a pencil, above a ruler. */
export const coil = (turns: number, a: number, b: number, max = 5): Svg => ruler({ max, div: 0.1, big: 1, top: 74, alt: `Sợi dây quấn sát nhau thành ${turns} vòng trên bút chì, đặt dọc thước; vòng đầu bắt đầu ở ${where(a, 0.1, 1)}, vòng cuối kết thúc ở ${where(b, 0.1, 1)}; mỗi khoảng nhỏ là 0,1 cm`, extra: (X, y) => {
  const [s, e] = [X(a), X(b)]; const w = (e - s) / turns; return rect(Math.max(4, s - 60), y - 56, Math.min(470, e + 90) - Math.max(4, s - 60), 30, 'l1 p5') + Array.from({ length: turns }, (_, i) => rect(s + i * w, y - 62, w, 42, 'l3 p3', Math.min(4, w / 2))).join('') + seg([s, y - 20], [s, y - 1], 'l2 dash') + seg([e, y - 20], [e, y - 1], 'l2 dash') + text([(s + e) / 2, y - 6], `${turns} vòng`, { size: 12, cls: 't3' }) + path(`M${s + w / 2} ${y - 62}V${y - 70}M${e - w / 2} ${y - 62}V${y - 70}`, 'l3');
} });
/** A ball held between two upright blocks that stand on a ruler. */
export const ballGap = (a: number, b: number, max: number, div: number, count = 1): Svg => ruler({ max, div, big: 1, top: Math.max(92, ((b - a) / count / max) * 440 + 12), alt: `${count > 1 ? `${count} viên bi giống nhau xếp sát nhau` : 'Một viên bi'} nằm giữa hai khối gỗ thẳng đứng; mặt trong của khối trái ở ${where(a, div, 1)}, của khối phải ở ${where(b, div, 1)}; mỗi khoảng nhỏ là ${vn(div)} cm`, extra: (X, y) => {
  const [s, e] = [X(a), X(b)]; const r = (e - s) / 2 / count; const h = Math.max(2 * r + 6, 50); return rect(s - 26, y - h, 26, h, 'l1 p5') + rect(e, y - h, 26, h, 'l1 p5') + Array.from({ length: count }, (_, i) => circ([s + r + 2 * r * i, y - r], r, 'l2 p2')).join('');
} });
/** Looking at the end of a thick block: from the left, straight down, from the right. */
export const rulerEyes: Svg = (() => { const [x, t, y] = [214, 96, 122]; const at = (e: P): P => [x + ((x - e[0]) * (y - t)) / (t - e[1]), y]; const eyes: P[] = [[132, 32], [214, 24], [296, 32]]; return svg(420, 176, 'Ba cách đặt mắt để đọc đầu một khối gỗ đặt trên thước: mắt 1 nhìn xiên từ bên trái, mắt 2 nhìn vuông góc với thước tại đầu vật, mắt 3 nhìn xiên từ bên phải', rect(14, y, 392, 36, 'l1 f0', 3), ...Array.from({ length: 39 }, (_, i) => seg([24 + i * 9.5, y], [24 + i * 9.5, y + (i % 5 ? 7 : 13)]) + (i % 5 ? '' : text([24 + i * 9.5, y + 28], String(i / 5), { size: 12 }))), rect(24, t, x - 24, y - t, 'l1 p5'), ...eyes.map((e, i) => { const p = at(e); return seg(e, p, i === 1 ? 'l4' : 'l3 dash') + dot(p, i === 1 ? 'f4' : 'f3', 3); }), ...eyes.map((e, i) => eye(e[0], e[1] - 6, 'down') + text([e[0] + (i === 0 ? -24 : 24), e[1] + 2], String(i + 1), { cls: i === 1 ? 't4' : 't3' }))); })();

/* ---------- cylinder ---------- */
export interface Tube { max: number; div: number; big: number; level: number; unit?: string; name?: string; /** Pebbles or balls lying in the water. */ in?: 'stone' | 'balls'; count?: number; float?: boolean; guide?: boolean; hue?: number }
const [TOP, LOW, WIDE] = [34, 224, 62];
const tubeY = (o: Tube, v: number) => LOW - (v / o.max) * (LOW - TOP);
const stone = (x: number, y: number) => path(`M${x - 14} ${y}L${x - 20} ${y - 9}L${x - 13} ${y - 21}L${x - 1} ${y - 25}L${x + 13} ${y - 19}L${x + 19} ${y - 8}L${x + 13} ${y}ZM${x - 13} ${y - 21}L${x - 4} ${y - 13}L${x + 13} ${y - 19}M${x - 4} ${y - 13}L${x - 6} ${y}`, 'l1 fs');
function tube(x: number, o: Tube): string {
  const y = tubeY(o, o.level); const hue = o.hue ?? 2; const c = x + WIDE / 2; const n = o.count ?? 0;
  const balls = Array.from({ length: n }, (_, i) => circ([x + 10 + (i % 4) * 14, LOW + 2 - Math.floor(i / 4) * 13], 6.6, 'l1 fs')).join('');
  return path(`M${x} ${y - 5}Q${c} ${y + 5} ${x + WIDE} ${y - 5}V${LOW + 10}H${x}Z`, `p${hue}`) + path(`M${x} ${y - 5}Q${c} ${y + 5} ${x + WIDE} ${y - 5}`, `l${hue}`) + (o.in === 'stone' ? stone(c, LOW + 9) : '') + (o.in === 'balls' ? balls : '')
    + path(`M${x - 5} 14C${x} 16 ${x} 20 ${x} 24V${LOW + 10}H${x + WIDE}V14`, 'l1') + rect(x - 12, LOW + 10, WIDE + 24, 8, 'l1 fs', 3)
    + marks(0, o.max, o.div, o.big).filter((m) => m.v > 0).map(({ v, rank }) => { const h = tubeY(o, v); return `<line x1="${x + WIDE}" y1="${Math.round(h * 10) / 10}" x2="${x + WIDE - [11, 16, 22][rank]}" y2="${Math.round(h * 10) / 10}" class="l1" style="stroke-width:${rank === 2 ? 1.8 : 1.1}"/>` + (rank === 2 ? text([x + WIDE + 7, h + 4.5], vn(v), { size: 13, at: 'start' }) : ''); }).join('')
    + (o.guide ? seg([c - 6, y], [x + WIDE + 4, y], 'l3 dash') : '') + text([x + WIDE + 7, 16], o.unit ?? 'mL', { size: 13, at: 'start', cls: 'ts' }) + (o.name ? text([c, LOW + 34], o.name, { size: 13.5 }) : '');
}
const tubeAlt = (o: Tube) => `ghi đến ${vn(o.max)} ${o.unit ?? 'mL'}, các số cách nhau ${vn(o.big)}, giữa hai số liền nhau có ${Math.round(o.big / o.div)} khoảng, đáy mặt nước ở ${where(o.level, o.div, o.big)}`;
export const cylinder = (o: Tube): Svg => svg(170, LOW + 24, `Bình chia độ ${tubeAlt(o)}`, tube(42, o));
export const cylinders = (l: Tube[]): Svg => svg(l.length * 146 + 6, LOW + 42, l.map((o, i) => `${o.name ?? `Bình ${i + 1}`}: bình chia độ ${tubeAlt(o)}${o.in === 'stone' ? ', trong nước có vật' : o.in === 'balls' ? `, trong nước có ${o.count} viên bi` : ''}`).join('; '), ...l.map((o, i) => tube(24 + i * 146, o)));
/** Eye above, level with and below the water surface. */
export const tubeEyes: Svg = (() => { const o: Tube = { max: 50, div: 5, big: 10, level: 30 }; const [x, y] = [34, tubeY(o, 30)]; const c: P = [x + WIDE / 2, y]; const eyes: P[] = [[250, y - 78], [250, y], [250, y + 78]]; return svg(290, 246, 'Ba cách đặt mắt để đọc mực nước trong bình chia độ: mắt 1 ở trên nhìn xuống, mắt 2 ngang đáy mặt nước, mắt 3 ở dưới nhìn lên', tube(x, o), ...eyes.map((e, i) => seg([e[0] - 14, e[1]], c, i === 1 ? 'l4' : 'l3 dash') + eye(e[0], e[1]) + text([e[0] + 24, e[1] + 5], String(i + 1), { cls: i === 1 ? 't4' : 't3' })), ...[20, 30, 40].map((v) => text([x + WIDE + 7, tubeY(o, v) + 4.5], String(v), { size: 13, at: 'start', cls: 'ts' }))); })();
/** The same water read at the edge and at the bottom of its curved surface. */
export const curved: Svg = svg(364, 170, 'Mặt nước trong bình cong lõm xuống: mép nước dâng cao sát thành bình, đáy mặt thoáng thấp hơn; phải đọc ở đáy', path('M40 52C60 88 90 94 110 94C130 94 160 88 180 52V160H40Z', 'p2'), path('M40 52C60 88 90 94 110 94C130 94 160 88 180 52', 'l2 thick'), path('M40 10V160M180 10V160', 'l1 thick'), ...[24, 59, 94, 129].map((y, i) => seg([180, y], [156, y], 'l1') + text([190, y + 5], String(32 - i), { size: 13, at: 'start' })), seg([110, 94], [152, 94], 'l4 dash'), arrow([350, 94], [222, 94], 'l4'), text([292, 84], 'đọc ở đây', { size: 14, cls: 't4' }), arrow([350, 54], [222, 54], 'l3'), text([292, 44], 'không đọc ở mép', { size: 13, cls: 't3' }));
/** a: tilted, b: upright on a table, c: held in the hand above the table. */
export const tubePoses: Svg = svg(430, 214, 'Ba cách đặt bình chia độ khi đọc: a là bình đặt nghiêng trên mặt bàn, b là bình đặt thẳng đứng trên mặt bàn, c là bình thẳng đứng nhưng cầm lơ lửng trên tay', rect(6, 178, 418, 7, 'l1 fs'),
  turn(18, 96, 176, path('M60 109L96 97V169H60Z', 'p2') + path('M60 109L96 97', 'l2') + path('M60 40V169H96V40', 'l1') + rect(52, 169, 52, 7, 'l1 fs', 2) + [60, 78, 96, 114, 132, 150].map((y) => seg([96, y], [84, y])).join('')), path('M34 178L62 163V178Z', 'l1 p5'),
  path('M198 108Q216 114 234 108V171H198Z', 'p2') + path('M198 108Q216 114 234 108', 'l2') + path('M198 42V171H234V42', 'l1') + rect(190, 171, 52, 7, 'l1 fs', 2) + [62, 80, 98, 116, 134, 152].map((y) => seg([234, y], [222, y])).join(''),
  rect(396, 74, 32, 30, 'l5 p5', 6), rect(364, 66, 42, 48, 'l5 p5', 14), path('M338 14V139H374V14Z', 'f0'), path('M338 84Q356 90 374 84V139H338Z', 'p2'), path('M338 84Q356 90 374 84', 'l2'), path('M338 14V139H374V14', 'l1'), rect(330, 139, 52, 7, 'l1 fs', 2), ...[34, 52, 70, 124].map((y) => seg([374, y], [362, y])), ...[0, 1, 2, 3].map((i) => rect(332 + (i === 3 ? 5 : 0), 68 + i * 11, 50 - (i === 3 ? 5 : 0), 11, 'l5 p5', 5.5)),
  ...['a', 'b', 'c'].map((t, i) => text([[92, 216, 356][i], 206], t)));
/** Overflow can: a stone lowered on a string pushes water into a cup. */
export const overflow: Svg = svg(400, 214, 'Bình tràn đầy nước tới miệng vòi; hòn đá buộc dây được thả chìm hẳn, nước tràn qua vòi chảy vào cốc hứng bên cạnh', path('M70 58H170V178H70Z', 'p2'), path('M70 24V178H170V72L212 88L214 76L170 58V24', 'l1'), path('M170 58L214 76L212 88L170 72Z', 'p2'), seg([70, 58], [170, 58], 'l2'), stone(118, 156), path('M119 133V8', 'l1'), path('M213 82C226 88 230 100 230 132', 'l2 thick'), path('M202 146H262V178H202Z', 'p2'), path('M200 112L202 178H262L264 112', 'l1'), seg([202, 146], [262, 146], 'l2'), rect(30, 178, 340, 7, 'l1 fs'), text([118, 204], 'bình tràn', { size: 14 }), text([232, 204], 'cốc hứng', { size: 14 }), arrow([318, 128], [268, 152], 'l4'), text([330, 104], 'nước tràn ra', { size: 13, cls: 't4' }), text([330, 121], '= thể tích đá', { size: 13, cls: 't4' }));

/* ---------- scales ---------- */
export interface Dial { max: number; div: number; big: number; unit: string; value: number; on?: string }
const SPAN = 330;
const around = (c: P, r: number, deg: number): P => [c[0] + r * Math.sin((deg * Math.PI) / 180), c[1] - r * Math.cos((deg * Math.PI) / 180)];
/** Kitchen scale: 0 at the top, clockwise, a gap after the largest number. */
export function dial(o: Dial): Svg {
  const c: P = [130, 158]; const A = (v: number) => (v / o.max) * SPAN;
  return svg(260, 272, `Mặt cân đồng hồ ghi từ 0 đến ${vn(o.max)} ${o.unit}, các số cách nhau ${vn(o.big)}, giữa hai số liền nhau có ${Math.round(o.big / o.div)} khoảng; kim ở ${where(o.value, o.div, o.big)}`,
    rect(110, 28, 40, 26, 'l1 fs'), path('M58 16H202C198 28 190 30 180 30H80C70 30 62 28 58 16Z', 'l1 p2'), circ(c, 108, 'l1 fs'), circ(c, 100, 'l1 f0'),
    ...marks(0, o.max, o.div, o.big).map(({ v, rank }) => { const [a, b] = [around(c, 98, A(v)), around(c, 98 - [8, 12, 17][rank], A(v))]; const t = around(c, vn(v).length > 2 ? 63 : 69, A(v)); return seg(a, b, 'l1').replace('/>', ` style="stroke-width:${rank === 2 ? 2 : 1.1}"/>`) + (rank === 2 ? text([t[0], t[1] + 4.5], vn(v), { size: 13 }) : ''); }),
    text([130, 200], o.unit, { size: 15, cls: 'ts' }), seg(around(c, -20, A(o.value)), around(c, 90, A(o.value)), 'l3 thick'), circ(c, 6, 'f3'));
}
/** Electronic scale; `on` is written on what stands on the pan. */
export const eScale = (show: string, unit: string, on = ''): Svg => svg(230, 150, `Cân điện tử hiện số ${show} ${unit}${on ? `, trên cân có ${on}` : ', trên cân không có gì'}`, on ? rect(65, 8, 100, 40, 'l1 p5', 6) + text([115, 33], on, { size: 13 }) : '', rect(35, 50, 160, 9, 'l1 fs', 4), path('M50 59H180L200 138H30Z', 'l1 p2'), rect(66, 74, 98, 40, 'l1 f0', 4), text([124, 102], show, { size: 24, at: 'end', cls: 't1' }), text([130, 102], unit, { size: 16, at: 'start', cls: 'ts' }));
/** Level pan balance: what lies on the left, labelled weights on both sides. */
export function balance(left: { name: string; add?: string[] }, right: string[]): Svg {
  const kg = (x: number, l: string[], y: number) => { const w = 42; const s = x - (l.length * w) / 2; return l.map((t, i) => path(`M${s + i * w + 1} ${y}L${s + i * w + 3} ${y - 24}H${s + i * w + w - 3}L${s + i * w + w - 1} ${y}Z`, 'l1 p5') + rect(s + i * w + w / 2 - 5, y - 31, 10, 7, 'l1 fs', 2) + text([s + i * w + w / 2, y - 8], t, { size: 11 })).join(''); };
  const l = left.add ?? []; const lw = 68; const total = lw + l.length * 42; const sx = 112 - total / 2;
  return svg(430, 178, `Cân đòn thăng bằng: đĩa trái có ${left.name}${l.length ? ` và quả cân ${l.join('; ')}` : ''}; đĩa phải có các quả cân ${right.join('; ')}`, path('M205 164L211 78H219L225 164Z', 'l1 fs'), rect(150, 162, 130, 10, 'l1 fs', 4), rect(100, 72, 230, 7, 'l1 fs', 3), poly([[215, 60], [210, 72], [220, 72]], 'f3'), seg([112, 72], [112, 56]), seg([318, 72], [318, 56]), path('M26 50H198C190 58 180 58 170 58H54C44 58 34 58 26 50Z', 'l1 p2'), path('M232 50H404C396 58 386 58 376 58H260C250 58 240 58 232 50Z', 'l1 p2'), rect(sx + 3, 16, lw - 6, 34, 'l1 p4', 5), text([sx + lw / 2, 38], left.name, { size: 13 }), kg(sx + lw + (l.length * 42) / 2, l, 50), kg(318, right, 50));
}

/* ---------- time ---------- */
export const two = (x: number) => String(x).padStart(2, '0');
/** 85.36 s -> "01:25,36". */
export const clock = (s: number) => `${two(Math.floor(s / 60 + 1e-9))}:${two(Math.floor((s % 60) + 1e-9))},${two(Math.round((s - Math.floor(s + 1e-9)) * 100))}`;
export const lcd = (show: string, name = ''): Svg => svg(230, 214, `Đồng hồ bấm giây hiện số${name ? `, ${name}` : ''}: ${show}`, rect(103, 6, 24, 14, 'l1 fs', 3), turn(-45, 115, 112, rect(107, 10, 16, 14, 'l1 p3', 3)), turn(45, 115, 112, rect(107, 10, 16, 14, 'l1 p4', 3)), circ([115, 112], 92, 'l1 p2'), rect(45, 84, 140, 44, 'l1 f0', 5), text([115, 115], show, { size: 27 }), text([66, 146], 'phút', { size: 11 }), text([110, 146], 'giây', { size: 11 }), text([164, 146], 'phần trăm', { size: 11 }), text([164, 159], 'giây', { size: 11 }), name ? text([115, 70], name, { size: 14 }) : '');
/** Watch with hands: the long one 60 s a round, the short one on the small dial 30 min a round. */
export function handWatch(s: number): Svg {
  const [c, m]: P[] = [[140, 158], [140, 116]]; const min = s / 60;
  return svg(280, 282, `Đồng hồ bấm giây kim: mặt nhỏ ghi từ 0 đến 30 phút, kim ngắn vừa qua vạch thứ ${Math.floor(min)}; mặt lớn ghi từ 0 đến 60 giây, kim dài ở ${where(s % 60, 1, 5)}`, rect(130, 8, 20, 30, 'l1 fs', 4), circ(c, 118, 'l1 fs'), circ(c, 110, 'l1 f0'),
    ...Array.from({ length: 60 }, (_, i) => seg(around(c, 108, i * 6), around(c, i % 5 ? 101 : 95, i * 6)) + (i % 5 ? '' : text([around(c, 83, i * 6)[0], around(c, 83, i * 6)[1] + 4.5], String(i || 60), { size: 13 }))),
    circ(m, 31, 'soft f0'), ...Array.from({ length: 30 }, (_, i) => seg(around(m, 31, i * 12), around(m, i % 5 ? 27.5 : 24, i * 12)).replace('/>', ' style="stroke-width:1"/>') + (i % 10 ? '' : text([around(m, 16.5, i * 12)[0], around(m, 16.5, i * 12)[1] + 3.6], String(i || 30), { size: 10.5 }))),
    text([140, 214], 'giây', { size: 13, cls: 'ts' }), seg(m, around(m, 25, min * 12), 'l2 thick'), circ(m, 3, 'f2'), seg(around(c, -24, (s % 60) * 6), around(c, 104, (s % 60) * 6), 'l3'), circ(c, 5, 'f3'));
}

/* ---------- temperature ---------- */
export interface Thermo { min: number; max: number; div: number; big: number; value: number; unit?: string; name?: string; /** Height of the scale. */ h?: number; hue?: number }
function glass(x: number, o: Thermo): string {
  const H = o.h ?? 210; const hue = o.hue ?? 3; const Y = (v: number) => 34 + H - ((v - o.min) / (o.max - o.min)) * H; const b = 34 + H + 30;
  return path(`M${x - 8} ${b - 10}V24C${x - 8} 12 ${x + 8} 12 ${x + 8} 24V${b - 10}`, 'l1 f0') + circ([x, b], 14, `l1 f${hue}`) + rect(x - 3, Y(o.value), 6, b - Y(o.value), `f${hue}`)
    + marks(o.min, o.max, o.div, o.big).map(({ v, rank }) => `<line x1="${x + 10}" y1="${Math.round(Y(v) * 10) / 10}" x2="${x + 10 + [8, 12, 18][rank]}" y2="${Math.round(Y(v) * 10) / 10}" class="l1" style="stroke-width:${rank === 2 ? 1.8 : 1.1}"/>` + (rank === 2 ? text([x + 33, Y(v) + 4.5], vn(v), { size: 13, at: 'start' }) : '')).join('') + text([x + 33, 14], o.unit ?? '°C', { size: 13, at: 'start', cls: 'ts' }) + (o.name ? text([x + 14, b + 34], o.name, { size: 13 }) : '');
}
const steps = (o: Thermo) => { const k = Math.floor((o.value - o.min) / o.big + 1e-6); const low = o.min + k * o.big; const j = Math.round((o.value - low) / o.div); return j ? `trên vạch số ${vn(low)} thêm ${j} khoảng nhỏ` : `đúng vạch số ${vn(low)}`; };
const thermoAlt = (o: Thermo) => `ghi từ ${vn(o.min)} đến ${vn(o.max)} ${o.unit ?? '°C'}, các số cách nhau ${vn(o.big)}, giữa hai số liền nhau có ${Math.round(o.big / o.div)} khoảng, đầu cột chất lỏng ở ${steps(o)}`;
export const thermo = (o: Thermo): Svg => svg(130, (o.h ?? 210) + 84, `Nhiệt kế ${thermoAlt(o)}`, glass(42, o));
export const thermos = (l: Thermo[], step = 140): Svg => svg(l.length * step, (l[0].h ?? 210) + 106, l.map((o) => `${o.name}: nhiệt kế ${thermoAlt(o)}`).join('; '), ...l.map((o, i) => glass(step * i + step / 2 - 14, o)));
/** The same two fixed points on three scales. */
export const threeScales: Svg = (() => { const [ice, boil] = [214, 54]; const cols: [string, string, string, string, number][] = [['Celsius', '0 °C', '100 °C', '100 phần', 2], ['Fahrenheit', '32 °F', '212 °F', '180 phần', 3], ['Kelvin', '273 K', '373 K', '100 phần', 4]]; return svg(430, 262, 'Ba thang nhiệt độ đặt cạnh nhau: nước đá đang tan là 0 độ C, 32 độ F, 273 K; hơi nước đang sôi là 100 độ C, 212 độ F, 373 K', seg([8, ice], [422, ice], 'soft dash'), seg([8, boil], [422, boil], 'soft dash'), text([8, boil - 8], 'Nước sôi', { size: 13, at: 'start', cls: 'ts' }), text([8, ice + 18], 'Đá tan', { size: 13, at: 'start', cls: 'ts' }), ...cols.map(([name, a, b, k, h], i) => { const x = 110 + i * 112; return rect(x - 6, 36, 12, 200, `l${h} f0`, 6) + rect(x - 3, boil, 6, 182, `f${h}`) + circ([x, 238], 11, `f${h}`) + seg([x - 12, ice], [x + 12, ice]) + seg([x - 12, boil], [x + 12, boil]) + text([x + 16, ice - 6], a, { size: 14, at: 'start' }) + text([x + 16, boil - 6], b, { size: 14, at: 'start' }) + text([x, 20], name, { size: 15, cls: `t${h}` }) + text([x + 14, 138], k, { size: 13, at: 'start', cls: 'ts' }); })); })();

/* ---------- units, senses ---------- */
const box3 = (x: number, y: number, s: number, cls: string, grid = 0) => { const k = s * 0.36; const g = Array.from({ length: Math.max(0, grid - 1) }, (_, i) => ((i + 1) * s) / grid); return poly([[x, y], [x + k, y - k], [x + s + k, y - k], [x + s, y]], cls) + poly([[x + s, y], [x + s + k, y - k], [x + s + k, y + s - k], [x + s, y + s]], cls) + rect(x, y, s, s, cls) + g.map((d) => { const e = (d / s) * k; return [seg([x + d, y], [x + d, y + s], 'soft'), seg([x, y + d], [x + s, y + d], 'soft'), seg([x + d, y], [x + d + k, y - k], 'soft'), seg([x + e, y - e], [x + s + e, y - e], 'soft'), seg([x + s + e, y - e], [x + s + e, y + s - e], 'soft'), seg([x + s, y + d], [x + s + k, y + d - k], 'soft')].join(''); }).join('').replaceAll('class="soft"', 'class="soft" style="stroke-width:.7"'); };
export const litre: Svg = svg(400, 200, 'Khối lập phương cạnh 1 dm chia thành 10 lớp, mỗi lớp 10 hàng, mỗi hàng 10 khối cạnh 1 cm; 1 dm³ bằng 1 lít, 1 cm³ bằng 1 mililít', box3(30, 62, 120, 'l1 p2', 10), text([90, 197], '10 cm', { size: 13 }), text([246, 62], '1 dm³ = 1 L', { size: 17, at: 'start', cls: 't2' }), text([246, 84], '= 1000 cm³', { size: 17, at: 'start', cls: 't2' }), box3(252, 132, 12, 'l1 p5'), text([282, 144], '1 cm³ = 1 mL', { size: 16, at: 'start', cls: 't5' }));
export const ladder: Svg = svg(440, 110, 'Các đơn vị đo độ dài từ lớn đến bé: km, hm, dam, m, dm, cm, mm; mỗi đơn vị gấp 10 lần đơn vị đứng liền sau', ...['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'].map((t, i) => rect(8 + i * 61, 38, 50, 30, t === 'm' ? 'l2 p2' : 'l1 fs', 5) + text([33 + i * 61, 58], t, { size: 15 }) + (i ? path(`M${-24 + i * 61 + 2} 34C${-14 + i * 61} 18 ${18 + i * 61} 18 ${28 + i * 61} 34`, 'l4') + text([2.5 + i * 61, 17], '×10', { size: 11, cls: 't4' }) : '')), arrow([400, 84], [40, 84], 'l3'), text([220, 104], 'đi ngược lại: chia 10', { size: 12, cls: 'ts' }));
const wings = (x: number, y: number, dir: number) => path(`M${x + dir * 16} ${y - 13}L${x} ${y}L${x + dir * 16} ${y + 13}`, 'l1');
/** Two equal lines that look different. */
export const illusionLines: Svg = svg(330, 122, 'Hai đoạn thẳng nằm ngang, đoạn a có hai đầu mũi tên chụm vào, đoạn b có hai đầu mũi tên xòe ra', seg([70, 32], [250, 32], 'l2 thick'), wings(70, 32, 1), wings(250, 32, -1), seg([70, 88], [250, 88], 'l3 thick'), wings(70, 88, -1), wings(250, 88, 1), text([24, 37], 'a'), text([24, 93], 'b'));
/** Two equal discs, one among large ones, one among small ones. */
export const illusionDiscs: Svg = svg(380, 200, 'Hai hình tròn cùng cỡ: hình a bị vây quanh bởi các hình tròn lớn, hình b bị vây quanh bởi các hình tròn nhỏ', circ([105, 88], 18, 'l5 p5'), ...[0, 72, 144, 216, 288].map((a) => circ(around([105, 88], 56, a), 26, 'soft fs')), circ([285, 88], 18, 'l5 p5'), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => circ(around([285, 88], 31, a), 7, 'soft fs')), text([105, 192], 'a'), text([285, 192], 'b'));
export const handsWater: Svg = svg(420, 150, 'Ba chậu nước: chậu a nước lạnh, chậu b nước thường, chậu c nước ấm', ...[['a', 'nước lạnh', 2], ['b', 'nước thường', 7], ['c', 'nước ấm', 3]].map(([t, s, h], i) => move(8 + i * 138, 0, path('M6 52H122L112 104H16Z', `p${h}`), path('M0 34L16 104H112L128 34', 'l1'), seg([6, 52], [122, 52], `l${h}`), text([64, 84], String(t)), text([64, 128], String(s), { size: 14 }))));
/** Pendulum: one full swing goes A, B and back to A. */
export const pendulum: Svg = svg(240, 196, 'Con lắc: quả nặng treo bằng dây đi từ A qua vị trí thấp nhất O sang B rồi về A', rect(70, 8, 100, 8, 'l1 fs'), seg([120, 16], [52, 134], 'soft dash'), seg([120, 16], [188, 134], 'l1'), seg([120, 16], [120, 152], 'soft dash'), circ([52, 134], 10, 'soft f0'), circ([120, 152], 10, 'soft f0'), circ([188, 134], 11, 'l1 p5'), path('M66 158C92 178 148 178 174 158', 'l3'), arrow([172, 160], [178, 154], 'l3', 8), text([28, 142], 'A'), text([120, 190], 'O'), text([212, 142], 'B'));
