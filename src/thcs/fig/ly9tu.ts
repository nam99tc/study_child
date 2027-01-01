/** Figures for electromagnetic induction (physics, class 9). */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

const rad = (d: number) => (d * Math.PI) / 180;
/** A meter with zero in the middle; `to` -1 left, 0, 1 right, null: the needle is left out. */
const galvo = (c: P, to: -1 | 0 | 1 | null) => { const o: P = [c[0], c[1] + 14]; const at = (d: number, r: number): P => [o[0] + r * Math.cos(rad(d)), o[1] - r * Math.sin(rad(d))]; return circ(c, 34, 'l1 f0') + [45, 60, 75, 90, 105, 120, 135].map((d) => seg(at(d, 32), at(d, d === 90 ? 40 : 37), 'l1')).join('') + (to === null ? text([c[0], c[1] + 12], '?', { size: 24, cls: 't3' }) : seg(o, at(90 - to * 34, 36), 'l3 thick') + dot(o, 'f1', 4)) + text([c[0], c[1] - 40], '', { size: 9 }); };
const clean = (s: string) => s.replace(/<text[^>]*><\/text>/g, '');
/** A hollow coil between x0 and x1; what is drawn inside must come between back and front. */
const back = (x0: number, x1: number, y0: number, y1: number) => { const e = 11; return path(`M${x0} ${y0}A${e} ${(y1 - y0) / 2} 0 0 0 ${x0} ${y1}A${e} ${(y1 - y0) / 2} 0 0 0 ${x0} ${y0}Z`, 'l1 fs'); };
const front = (x0: number, x1: number, y0: number, y1: number, n = 7) => { const s = (x1 - x0) / n; return Array.from({ length: n }, (_, i) => path(`M${(x0 + s * (i + 0.2)).toFixed(1)} ${y1}C${(x0 + s * (i + 0.2) + 12).toFixed(1)} ${y1 - 8} ${(x0 + s * (i + 0.6) + 12).toFixed(1)} ${y0 + 8} ${(x0 + s * (i + 0.6)).toFixed(1)} ${y0}`, 'l5 thick')).join('') + seg([x0, y0], [x1, y0], 'soft') + seg([x0, y1], [x1, y1], 'soft'); };
const mag = (x: number, y: number, left: 'N' | 'S', w = 104, h = 26) => { const other = left === 'N' ? 'S' : 'N'; const half = (a: number, t: string) => rect(a, y, w / 2, h, t === 'N' ? 'l3 f3' : 'l2 f2') + text([a + w / 4, y + h / 2 + 6], t, { size: 16, cls: 'tw' }); return half(x, left) + half(x + w / 2, other); };

export interface Scene {
  /** The pole that faces the coil, and the side on which the magnet stands. */
  pole: 'N' | 'S'; side?: 'L' | 'R';
  /** in, out: the magnet moves; still: outside at rest; inside: resting in the coil; coil-in, coil-out: the coil moves; both: moving side by side. */
  act: 'in' | 'out' | 'still' | 'inside' | 'coil-in' | 'coil-out' | 'both'; needle?: -1 | 0 | 1 | null; open?: boolean; name?: string;
}
/** Magnet, coil and a zero-centred meter. */
export function scene(o: Scene): Svg {
  const L = (o.side ?? 'L') === 'L'; const [x0, x1, y0, y1] = L ? [210, 306, 52, 112] : [74, 170, 52, 112]; const inside = o.act === 'inside'; const mx = inside ? (L ? 168 : 108) : L ? 52 : 224; const left = L ? (o.pole === 'N' ? 'S' : 'N') : o.pole; const mid = mx + 52; const toward = L ? 1 : -1; const cx = (x0 + x1) / 2; const out: string[] = [back(x0, x1, y0, y1), mag(mx, 69, left), front(x0, x1, y0, y1)];
  const go = (x: number, d: number, y: number) => arrow([x - d * 24, y], [x + d * 24, y], 'l4 thick', 12);
  if (o.act === 'in' || o.act === 'out' || o.act === 'both') out.push(go(mid, o.act === 'out' ? -toward : toward, 48)); if (o.act === 'coil-in' || o.act === 'coil-out' || o.act === 'both') out.push(go(cx, o.act === 'coil-in' ? -toward : toward, 36));
  const g: P = [cx, 176]; const [a, b] = [x0 + 6, x1 - 10]; out.push(seg([a, y1], [a, g[1]]), seg([a, g[1]], [g[0] - 34, g[1]])); if (o.open) out.push(seg([b, y1], [b, 134]), dot([b, 134], 'f1', 3), dot([b, 158], 'f1', 3), seg([b, 134], [b + 13, 155]), seg([b, 158], [b, g[1]])); else out.push(seg([b, y1], [b, g[1]])); out.push(seg([b, g[1]], [g[0] + 34, g[1]]), galvo(g, o.needle === undefined ? null : o.needle));
  const say = { in: 'nam châm đang tiến vào cuộn dây', out: 'nam châm đang ra xa cuộn dây', still: 'nam châm đứng yên bên ngoài cuộn dây', inside: 'nam châm nằm yên trong cuộn dây', 'coil-in': 'cuộn dây đang tiến lại nam châm', 'coil-out': 'cuộn dây đang ra xa nam châm', both: 'nam châm và cuộn dây chuyển động cùng chiều, cùng tốc độ' }[o.act];
  if (o.name) out.push(text([L ? 60 : 320, 190], o.name, { size: 15 }));
  return clean(svg(380, 218, `Cực ${o.pole} của nam châm hướng về cuộn dây nối với điện kế; ${say}${o.open ? '; mạch hở' : ''}`, ...out));
}
/** Lines of force through one turn: few when the magnet is far, many when it is near. */
export const lines = ((): Svg => {
  const one = (x: number, gap: number, name: string, k: number) => { const m = x + 74; const c = m + gap; const ys = [-34, -17, 0, 17, 34]; const r = 26; return ys.map((d) => { const at = 92 + d * (0.45 + gap / 62); return path(`M${m} ${92 + d * 0.3}Q${m + gap * 0.5} ${92 + d * 0.55} ${m + gap + 34} ${at + d * 0.45}`, 'l4'); }).join('') + path(`M${c} ${92 - r}A9 ${r} 0 0 0 ${c} ${92 + r}`, 'l5 thick') + path(`M${c} ${92 - r}A9 ${r} 0 0 1 ${c} ${92 + r}`, 'l5 thick') + mag(x, 79, 'S', 74, 26) + text([x + 85, 18], name, { size: 15 }) + text([x + 85, 178], `${k} đường sức qua vòng dây`, { size: 13, cls: 't4' }); };
  return svg(430, 190, 'Nam châm ở xa: ba đường sức từ xuyên qua vòng dây. Nam châm ở gần: năm đường sức từ xuyên qua vòng dây', one(8, 78, 'Nam châm ở xa', 3), one(234, 30, 'Nam châm ở gần', 5));
})();

/* ---------- current against time ---------- */
export type Wave = 'ac' | 'flat' | 'pulse' | 'drop' | 'square';
const F: Record<Wave, (t: number) => number> = { ac: (t) => 2 * Math.sin(t), flat: () => 1.4, pulse: (t) => 1 + 0.7 * Math.sin(2 * t), drop: (t) => 2 * Math.exp(-t / 3), square: (t) => 0.9 + 0.8 * Math.sin(t) ** 2 };
/** Small graphs to choose from. */
export function wave(k: Wave, neg = false): Svg {
  const [w, h, x0, y0] = [220, 140, 26, 72]; const pts: P[] = Array.from({ length: 121 }, (_, i) => { const t = (i / 120) * 4 * Math.PI; return [x0 + (i / 120) * 164, y0 - (neg ? -1 : 1) * 25 * F[k](t)]; });
  return svg(w, h, k === 'ac' ? 'Đường cong lên xuống đều đặn, lúc ở trên, lúc ở dưới trục thời gian' : `Đường ${k === 'flat' ? 'nằm ngang' : k === 'drop' ? 'giảm dần' : 'lên xuống'}, luôn ở ${neg ? 'phía dưới' : 'phía trên'} trục thời gian`, arrow([x0, y0], [w - 8, y0]), arrow([x0, h - 8], [x0, 10]), text([w - 8, y0 - 8], 't', { size: 14, at: 'end' }), text([x0 + 9, 18], 'I', { size: 14, at: 'start' }), text([x0 - 6, y0 + 5], '0', { size: 12, at: 'end', cls: 'ts' }), poly(pts, 'l2 thick', false));
}
/** An alternating current with period T, amplitude a; `end` is the end of the time axis. */
export const sine = (o: { T: number; a: number; end: number; step: number; stepY: number; unit?: string; flip?: boolean; pts?: { at: number; label: string }[] }): Svg => {
  // The time marks stand under the plot: on the axis the curve would run through them.
  const f = (t: number) => (o.flip ? -1 : 1) * o.a * Math.sin((2 * Math.PI * t) / o.T); const [L, R, T, B] = [44, 370, 34, 226]; const X = (t: number) => L + ((R - L) * t) / o.end; const Y = (v: number) => (T + B) / 2 - (v / (o.a * 1.2)) * ((B - T) / 2);
  const vn = (v: number) => String(Math.round(v * 1e6) / 1e6).replace('.', ',').replace('-', '\u2212'); const xs = Array.from({ length: Math.round(o.end / o.step) + 1 }, (_, k) => k * o.step); const m = Math.round(o.a / o.stepY); const ys = Array.from({ length: 2 * m + 1 }, (_, k) => (k - m) * o.stepY);
  const curve = Array.from({ length: 201 }, (_, k) => { const t = (o.end * k) / 200; return `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(f(t)).toFixed(1)}`; }).join('');
  return svg(430, 254, `Đồ thị cường độ dòng điện theo thời gian, dạng sóng qua lại hai bên trục, lặp lại sau mỗi ${vn(o.T)} ${o.unit ?? 's'}`, ...xs.map((t) => seg([X(t), T], [X(t), B], 'grid') + text([X(t), B + 18], vn(t), { size: 12 })), ...ys.map((v) => seg([L, Y(v)], [R, Y(v)], 'grid') + text([L - 7, Y(v) + 4], vn(v), { size: 12, at: 'end' })), arrow([L, Y(0)], [R + 24, Y(0)], 'l1'), arrow([L, B], [L, 14], 'l1'), text([R + 28, Y(0) - 10], `t (${o.unit ?? 's'})`, { size: 14 }), text([L + 9, 22], 'I (A)', { size: 14, at: 'start' }), path(curve, 'l2 thick'), ...(o.pts ?? []).map((q) => dot([X(q.at), Y(f(q.at))]) + text([X(q.at) + 14, Y(f(q.at)) + (f(q.at) < 0 ? 12 : -2)], q.label, { size: 15, cls: 't3' })));
};

/* ---------- generators ---------- */
const spin = (c: P, r: number) => path(`M${c[0] - r} ${c[1]}A${r} ${r * 0.42} 0 1 1 ${c[0]} ${c[1] + r * 0.42}`, 'l4 thick') + poly([[c[0] - 11, c[1] + r * 0.42], [c[0] + 2, c[1] + r * 0.42 - 6], [c[0] + 2, c[1] + r * 0.42 + 6]], 'l4 f4');
const lamp = (c: P) => circ(c, 14, 'l1 p5') + seg([c[0] - 9.9, c[1] - 9.9], [c[0] + 9.9, c[1] + 9.9]) + seg([c[0] - 9.9, c[1] + 9.9], [c[0] + 9.9, c[1] - 9.9]);
/** A magnet turning in front of a coil; `n`: numbers instead of names. */
export function turningMagnet(n = false): Svg {
  const t = n ? ['1', '2', '3', '4'] : ['Trục quay', 'Nam châm', 'Cuộn dây', 'Bóng đèn'];
  return svg(400, 226, 'Nam châm quay quanh một trục, bên cạnh là cuộn dây có lõi sắt nối với bóng đèn', seg([100, 26], [100, 172], 'l1 dash'), mag(48, 96, 'S'), spin([100, 160], 34), rect(186, 94, 132, 30, 'l1 fs', 3), ...Array.from({ length: 8 }, (_, i) => path(`M${204 + i * 12} 128L${211 + i * 12} 90`, 'l5 thick')), seg([204, 128], [204, 190], 'l5'), seg([204, 190], [238, 190]), lamp([252, 190]), seg([266, 190], [300, 190]), seg([300, 190], [300, 128], 'l5'), seg([295, 128], [300, 128], 'l5'), text([100, 18], t[0], { size: 14 }), text([60, 86], t[1], { size: 14 }), text([252, 80], t[2], { size: 14 }), text([252, 220], t[3], { size: 14 }));
}
/** A frame turning between two poles, with two rings and brushes. */
export function turningCoil(n = false): Svg {
  const t = n ? ['1', '2', '3', '4'] : ['Nam châm', 'Khung dây', 'Vành khuyên', 'Thanh quét'];
  return svg(420, 262, 'Khung dây quay giữa hai cực nam châm, hai đầu dây nối với hai vành khuyên, hai thanh quét tì lên vành khuyên và nối ra bóng đèn', rect(20, 58, 78, 70, 'l3 f3', 4), text([59, 99], 'N', { size: 22, cls: 'tw' }), rect(222, 58, 78, 70, 'l2 f2', 4), text([261, 99], 'S', { size: 22, cls: 'tw' }), path('M152 176V136H116V44H204V136H168V198', 'l5 thick'), seg([160, 22], [160, 236], 'l1 dash'), circ([160, 176], 0.1), rect(142, 170, 36, 11, 'l1 p7', 5), rect(142, 194, 36, 11, 'l1 p7', 5), rect(178, 170, 17, 11, 'l1 f1', 1), rect(178, 194, 17, 11, 'l1 f1', 1), path('M195 175H330V176', 'l1'), path('M195 199H330', 'l1'), seg([330, 175], [330, 173]), lamp([330, 187]).replace(/$/, ''), spin([160, 238], 24), text([59, 48], t[0], { size: 14 }), text([160, 36], '', { size: 8 }), text([216, 40], t[1], { size: 14, at: 'start' }), text([132, 193], t[2], { size: 14, at: 'end' }), text([200, 222], t[3], { size: 14, at: 'start' })).replace(/<text[^>]*><\/text>/g, '');
}
/** A bicycle dynamo cut open. */
export const dynamo: Svg = svg(400, 214, 'Đinamô xe đạp: núm quay áp vào lốp xe làm nam châm quay; bên cạnh là cuộn dây quấn trên lõi sắt, dây nối ra bóng đèn', rect(104, 70, 176, 116, 'l1', 12), rect(136, 12, 40, 30, 'l1 fs', 4), ...[144, 152, 160, 168].map((x) => seg([x, 14], [x, 40], 'soft')), rect(152, 42, 8, 70, 'l1 fs'), mag(118, 112, 'S', 76, 32), rect(206, 114, 62, 28, 'l1 fs', 2), ...Array.from({ length: 5 }, (_, i) => path(`M${213 + i * 10} 146L${219 + i * 10} 110`, 'l5 thick')), path('M213 146V168H322V142', 'l5'), path('M259 110V94H322V114', 'l5'), lamp([322, 128]), text([126, 32], 'Núm quay', { size: 14, at: 'end' }), text([92, 94], 'Trục quay', { size: 14, at: 'end' }), seg([96, 90], [150, 90], 'soft'), text([92, 134], 'Nam châm', { size: 14, at: 'end' }), seg([96, 129], [117, 129], 'soft'), seg([240, 144], [240, 192], 'soft'), text([240, 206], 'Cuộn dây quấn trên lõi sắt', { size: 14 }), text([344, 133], 'Đèn', { size: 14, at: 'start' }));
/** Two LEDs side by side in opposite directions on one source. */
export const twoLeds: Svg = ((): Svg => {
  const led = (x: number, y: number, r: boolean, cls: string) => poly(r ? [[x - 10, y - 10], [x - 10, y + 10], [x + 10, y]] : [[x + 10, y - 10], [x + 10, y + 10], [x - 10, y]], cls) + seg([x + (r ? 10 : -10), y - 10], [x + (r ? 10 : -10), y + 10]) + arrow([x - 2, y - 13], [x + 6, y - 24], 'l5', 6) + arrow([x + 7, y - 11], [x + 15, y - 22], 'l5', 6);
  return svg(330, 196, 'Hai đèn LED mắc song song nhưng ngược chiều nhau, nối với một nguồn điện', seg([40, 34], [40, 130]), seg([40, 34], [143, 34]), circ([165, 34], 22, 'l1 f0'), text([165, 40], 'Nguồn', { size: 13 }), seg([187, 34], [290, 34]), seg([290, 34], [290, 130]), seg([40, 130], [90, 130]), seg([240, 130], [290, 130]), seg([90, 104], [90, 158]), seg([240, 104], [240, 158]), dot([90, 130]), dot([240, 130]), seg([90, 104], [155, 104]), seg([175, 104], [240, 104]), seg([90, 158], [155, 158]), seg([175, 158], [240, 158]), led(165, 104, true, 'l3 p3'), led(165, 158, false, 'l4 p4'), text([124, 96], 'LED 1', { size: 13 }), text([124, 180], 'LED 2', { size: 13 }));
})();
/** Two scenes, one above the other, to be compared. */
export const scenes = (a: Scene, b: Scene): Svg => { const inner = (s: Svg) => s.slice(s.indexOf('>') + 1, -6); const say = (s: Svg) => /aria-label="([^"]*)"/.exec(s)![1].replace(/&quot;/g, '"'); const [x, y] = [scene(a), scene(b)]; return svg(380, 434, `${a.name}: ${say(x)}. ${b.name}: ${say(y)}`, inner(x), seg([10, 217], [370, 217], 'grid'), `<g transform="translate(0 216)">${inner(y)}</g>`); };
