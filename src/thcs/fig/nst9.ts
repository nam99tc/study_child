/** Chromosomes: shapes, cells in mitosis and meiosis, sets, linked genes, changed chromosomes. Homologous ones have the same size but two colours (blue, orange). */
import { arrow, circ, path, rect, seg, svg, text, type P } from './base';
import type { Svg } from '../types';

const at = (c: P, deg: number, ...body: string[]) => `<g transform="translate(${Math.round(c[0] * 10) / 10} ${Math.round(c[1] * 10) / 10})${deg ? ` rotate(${deg})` : ''}">${body.join('')}</g>`;
const bold = (d: string, cls: string, w: number) => `<path d="${d}" class="${cls}" style="stroke-width:${w}"/>`;
const centre = (r: number, y = 0) => circ([0, y], r, 'l1 f0');
export const oval = (c: P, rx: number, ry: number, cls: string) => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}" class="${cls}"/>`;
export const spot = (c: P, k: number | string, r = 12) => circ(c, r, 'l1 f0') + text([c[0], c[1] + 5.5], String(k), { size: 15 });

/** One chromatid standing upright; `cen` is where the centromere sits, 0 top to 1 bottom. */
export const single = (c: P, len: number, cls: string, deg = 0, w = 6, cen = 0.5) => at(c, deg, bold(`M0 ${-len / 2}L0 ${len / 2}`, cls, w), centre(w * 0.52, (cen - 0.5) * len));
/** Two chromatids held together at the centromere. */
export function double(c: P, len: number, cls: string, deg = 0, w = 6, cen = 0.5): string {
  const y = (cen - 0.5) * len; const [near, far] = [w * 0.5, w * 1.05]; const arm = (s: number) => `M${s * far} ${-len / 2}Q${s * far} ${y - len * 0.14} ${s * near} ${y}Q${s * far} ${y + len * 0.14} ${s * far} ${len / 2}`;
  return at(c, deg, bold(arm(-1), cls, w), bold(arm(1), cls, w), centre(w * 0.6, y));
}
/** Pulled to a pole: the centromere leads, the arms follow. dir 1 goes right, -1 left. */
const pulled = (c: P, len: number, cls: string, dir: number, w = 6) => at(c, 0, bold(`M${-dir * len * 0.42} ${-len * 0.36}Q${-dir * 2} ${-len * 0.1} 0 0Q${-dir * 2} ${len * 0.1} ${-dir * len * 0.42} ${len * 0.36}`, cls, w), centre(w * 0.5));
const pulled2 = (c: P, len: number, cls: string, dir: number, w = 5) => at(c, 0, bold(`M${-dir * len * 0.3} ${-len * 0.5}Q${-dir * 1} ${-len * 0.2} 0 0Q${-dir * 1} ${len * 0.2} ${-dir * len * 0.3} ${len * 0.5}`, cls, w), bold(`M${-dir * len * 0.62} ${-len * 0.3}Q${-dir * 8} ${-len * 0.1} ${-dir * 3} 0Q${-dir * 8} ${len * 0.1} ${-dir * len * 0.62} ${len * 0.3}`, cls, w), centre(w * 0.6));

export type Phase = 'gap' | 'm1' | 'm2' | 'm3' | 'm4' | 'a1' | 'a2' | 'a3' | 'a4' | 'b1' | 'b2' | 'b3' | 'b4';
const COLOUR = ['l2', 'l5'];
/** Where chromosomes lie in a nucleus. */
const PLACES: Record<number, [number, number, number][]> = { 1: [[0, 0, 20]], 2: [[-16, -4, 25], [18, 6, -35]], 3: [[-20, -12, 25], [20, -14, -30], [0, 22, 80]], 4: [[-22, -20, 30], [22, 20, 15], [20, -22, -40], [-20, 22, 75]], 6: [[-28, -12, 15], [28, 12, 20], [2, -32, 80], [-4, 31, 100], [27, -20, -35], [-27, 23, 40]] };
/** A cell in the middle of 140 × 150, centre (0, 0). `turn[i]` says which homologue of pair i goes left (or is in the cell in meiosis II). */
function inside(phase: Phase, k: number, turn: boolean[] = []): string {
  const len = k > 2 ? (phase === 'm2' ? [24, 17, 12] : [27, 19, 12]) : [32, 21]; const side = (i: number) => (turn[i] ? 1 : 0); const all = [...Array(k).keys()]; const out: string[] = [];
  const both = [...all.map((i) => [i, side(i)]), ...all.map((i) => [i, 1 - side(i)]).reverse()]; const half = all.map((i) => [i, side(i)]); const other = all.map((i) => [i, 1 - side(i)]);
  const cell = () => oval([0, 0], 66, 71, 'l1 f0'); const pinched = 'M0 -40C-14 -58 -66 -62 -68 0C-66 62 -14 58 0 40C14 58 66 62 68 0C66 -62 14 -58 0 -40Z';
  const poles = () => [-1, 1].map((s) => circ([s * 60, 0], 2.6, 'f1')).join('');
  const threads = (ys: number[], x = 0) => ys.map((y) => [-1, 1].map((s) => seg([s * 60, 0], [s * x, y], 'soft')).join('')).join('');
  /** Heights of chromosomes stacked in a column. */
  const stack = (l: number[][], gap: number) => { const sum = l.reduce((t, [i]) => t + len[i], 0) + gap * (l.length - 1); let y = -sum / 2; return l.map(([i]) => { const m = y + len[i] / 2; y += len[i] + gap; return m; }); };
  const plate = seg([0, -66], [0, 66], 'soft dash');
  if (phase === 'gap') return cell() + circ([0, 0], 40, 'l1 fs') + bold('M-26 -10C-20 -30 -6 -6 2 -24S28 -14 18 -4S-10 -8 -22 6S-6 14 4 6S30 4 20 18S-4 20 -14 24', 'l2', 1.6) + bold('M-8 -30C6 -14 -30 0 -10 2S14 -14 26 0S6 30 0 12S-26 12 -24 -2', 'l5', 1.6);
  if (phase === 'm1' || phase === 'b1') { const l = phase === 'm1' ? both : half; const p = PLACES[l.length]; out.push(cell(), circ([0, 0], 53, 'soft dash'), ...l.map(([i, c], j) => double([p[j][0], p[j][1]], len[i], COLOUR[c], p[j][2], 4.2))); return out.join(''); }
  if (phase === 'm2' || phase === 'b2') { const l = phase === 'm2' ? both : half; const y = stack(l, phase === 'm2' ? 4 : 14); return cell() + plate + threads(y) + poles() + l.map(([i, c], j) => double([0, y[j]], len[i], COLOUR[c], 0, 4.2)).join(''); }
  if (phase === 'm3' || phase === 'b3') { const l = phase === 'm3' ? both : half; const y = stack(l, phase === 'm3' ? 3 : 14).map((v) => v * 0.8); return cell() + threads(y, 38) + poles() + [-1, 1].map((s) => l.map(([i, c], j) => pulled([s * 38, y[j]], len[i], COLOUR[c], s, 4.4)).join('')).join(''); }
  if (phase === 'a1') { const x = k > 2 ? [[-22, -14], [22, -12], [0, 28]] : [[-20, -8], [22, 10]]; return cell() + circ([0, 0], 53, 'soft dash') + all.map((i) => at(x[i] as P, i % 2 ? 24 : -14, double([-7, 0], len[i], COLOUR[0], 0, 4), double([7, 0], len[i], COLOUR[1], 0, 4))).join(''); }
  if (phase === 'a2') { const y = stack(half, 14); return cell() + plate + y.map((v) => [-1, 1].map((s) => seg([s * 60, 0], [s * 12, v], 'soft')).join('')).join('') + poles() + all.map((i) => double([-12, y[i]], len[i], COLOUR[side(i)], 0, 4.2) + double([12, y[i]], len[i], COLOUR[1 - side(i)], 0, 4.2)).join(''); }
  if (phase === 'a3') { const y = stack(half, 12); return cell() + threads(y, 42) + poles() + [-1, 1].map((s) => (s < 0 ? half : other).map(([i, c], j) => pulled2([s * 42, y[j]], len[i], COLOUR[c], s, 3.8)).join('')).join(''); }
  const [left, right] = phase === 'm4' ? [both, both] : phase === 'a4' ? [half, other] : [half, half]; const p = PLACES[left.length]; const draw = phase === 'a4' ? double : single;
  return path(pinched, 'l1 f0') + [-1, 1].map((s) => circ([s * 35, 0], 27, 'soft dash') + (s < 0 ? left : right).map(([i, c], j) => draw([s * 35 + p[j][0] * 0.52, p[j][1] * 0.56], len[i] * 0.6, COLOUR[c], p[j][2], 3)).join('')).join('');
}
const say: Record<Phase, string> = { gap: 'NST dạng sợi mảnh trong nhân', m1: 'các NST kép nằm rải rác', m2: 'các NST kép xếp một hàng ở giữa tế bào', m3: 'các NST đơn đi về hai cực', m4: 'hai nhân mới có NST đơn', a1: 'các NST kép tương đồng nằm sát nhau từng đôi', a2: 'các NST kép xếp hai hàng ở giữa tế bào', a3: 'các NST kép đi về hai cực', a4: 'hai nhân mới có NST kép', b1: 'các NST kép nằm rải rác', b2: 'các NST kép xếp một hàng ở giữa tế bào', b3: 'các NST đơn đi về hai cực', b4: 'hai nhân mới có NST đơn' };
/** One cell alone. */
export const cellFig = (phase: Phase, k = 2, turn?: boolean[]): Svg => svg(200, 158, `Một tế bào: ${say[phase]}`, at([100, 79], 0, inside(phase, k, turn)));
/** Cells in rows with a name under each. */
export function cells(list: [Phase, string][], o: { k?: number; row?: number; turn?: boolean[]; alt?: string } = {}): Svg {
  const row = o.row ?? 4; const [w, h] = [146, 178]; const rows = Math.ceil(list.length / row); const W = Math.min(row, list.length) * w;
  return svg(W, rows * h, o.alt ?? list.map(([p, t]) => `${t}: ${say[p]}`).join('; '), ...list.map(([p, t], i) => { const c: P = [(i % row) * w + w / 2, Math.floor(i / row) * h + 77]; return at(c, 0, inside(p, o.k ?? 2, o.turn)) + (/^\d$/.test(t) ? spot([c[0], c[1] + 86], t) : text([c[0], c[1] + 92], t, { size: 14 })); }));
}

/** From a chromosome to its DNA; numbers instead of names when `marks`. */
export function build(marks = false): Svg {
  const nm = (p: P, k: number, t: string, to: P, from: P, o: 'start' | 'middle' | 'end' = 'middle') => seg(from, to, 'soft') + (marks ? spot([p[0] + (o === 'start' ? 12 : o === 'end' ? -12 : 0), p[1] - 5], k) : text(p, t, { size: 15, at: o }));
  const bead = (x: number, y: number) => circ([x, y], 14, 'l1 p5') + bold(`M${x - 15} ${y + 5}Q${x} ${y - 7} ${x + 15} ${y - 5}M${x - 14} ${y + 11}Q${x} ${y} ${x + 15} ${y + 3}`, 'l3', 2.6);
  const wave = (s: number) => Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${330 + i * 3.1} ${Math.round((196 + s * 12 * Math.sin(i / 41 * 4.5 * Math.PI)) * 10) / 10}`).join('');
  return svg(480, 268, 'Cấu trúc NST: NST kép gồm hai chromatid dính nhau ở tâm động; mỗi chromatid là một phân tử DNA quấn quanh các protein histone',
    double([104, 126], 168, 'l2', 0, 24, 0.4), bold('M129 46C150 26 176 30 190 52C202 72 214 84 232 84', 'l3', 2.6),
    bead(246, 84), bead(290, 84), bead(334, 84), bead(378, 84), bold('M261 79L275 89M305 79L319 89M349 79L363 89M393 79C440 70 462 120 440 150S360 160 330 186', 'l3', 2.6),
    ...Array.from({ length: 13 }, (_, i) => { const x = 335 + i * 9.6; const d = 12 * Math.sin(((x - 330) / 3.1) / 41 * 4.5 * Math.PI); return Math.abs(d) > 3 ? seg([x, 196 - d], [x, 196 + d], 'soft') : ''; }), bold(wave(1), 'l3', 3), bold(wave(-1), 'l7', 3),
    nm([20, 26], 1, 'chromatid', [80, 60], [52, 32], 'start'), nm([20, 246], 2, 'tâm động', [96, 114], [40, 230], 'start'), nm([312, 40], 3, 'protein histone', [292, 72], [306, 46]), nm([392, 248], 4, 'DNA xoắn kép', [392, 212], [392, 233]), nm([190, 200], 5, 'cánh', [130, 178], [172, 194], 'start'));
}
export type Look = 'one' | 'two' | 'pair1' | 'pair2' | 'odd';
/** Shapes to tell apart: a single one, a replicated one, a homologous pair of either, two that do not match. */
function look(c: P, kind: Look, tone = 0): string {
  const [a, b] = [COLOUR[tone], COLOUR[1 - tone]];
  if (kind === 'one') return single(c, 72, a, 0, 9, 0.4); if (kind === 'two') return double(c, 72, a, 0, 9, 0.4);
  if (kind === 'pair1') return single([c[0] - 12, c[1]], 72, a, 0, 9, 0.4) + single([c[0] + 12, c[1]], 72, b, 0, 9, 0.4);
  if (kind === 'odd') return single([c[0] - 14, c[1]], 78, a, 0, 9, 0.4) + single([c[0] + 14, c[1] + 18], 38, b, 0, 9, 0.5);
  return double([c[0] - 20, c[1]], 72, a, 0, 9, 0.4) + double([c[0] + 20, c[1]], 72, b, 0, 9, 0.4);
}
export const LOOKS: Record<Look, string> = { one: 'NST đơn', two: 'NST kép', pair1: 'Cặp NST tương đồng ở trạng thái đơn', pair2: 'Cặp NST tương đồng ở trạng thái kép', odd: 'Hai NST không tương đồng' };
export const looks = (list: Look[], names: string[], tones: number[] = []): Svg => svg(list.length * 112, 128, list.map((k, i) => `${names[i]}: ${LOOKS[k]}`).join('; '), ...list.map((k, i) => look([56 + i * 112, 48], k, tones[i] ?? 0) + (/^\d$/.test(names[i]) ? spot([56 + i * 112, 110], names[i]) : text([56 + i * 112, 114], names[i], { size: 14 }))));
export const lookOne = (k: Look, tone = 0): Svg => svg(130, 100, 'Hình vẽ nhiễm sắc thể', look([65, 48], k, tone));

const SIZE = [50, 38, 28, 18]; const CEN = [0.5, 0.28, 0.5, 0.3];
/** Chromosomes lying in a cell; counts[i] is how many of kind i. */
export function bag(counts: number[], order: number[], tones: number[] = []): Svg {
  const spots: [number, number, number][] = [[-62, -30, 15], [0, -40, -20], [62, -30, 25], [-62, 34, -25], [0, 36, 20], [62, 34, -15], [-31, 0, 5], [31, 2, -10], [-94, 2, 8], [94, 2, -8]]; let j = 0;
  return svg(260, 170, `Tế bào có ${counts.reduce((a, b) => a + b, 0)} NST`, oval([130, 85], 124, 80, 'l1 f0'), ...counts.flatMap((m, i) => Array.from({ length: m }, (_, c) => { const [x, y, d] = spots[order[j++]]; return single([130 + x, 85 + y], SIZE[i], COLOUR[((tones[i] ?? 0) + c) % 2], d, 8, CEN[i]); })));
}
/** Chromosomes sorted by kind and numbered. */
export function rows(counts: number[], title = ''): Svg {
  const w = 74; const top = title ? 26 : 4; return svg(Math.max(counts.length * w + 12, title.length * 8 + 12), top + 88, `${title ? `${title}. ` : ''}Bộ NST xếp theo nhóm: ${counts.map((m, i) => `nhóm ${i + 1} có ${m} chiếc`).join(', ')}`, title ? text([6, 17], title, { size: 15, at: 'start' }) : '',
    ...counts.flatMap((m, i) => { const cx = 6 + w * (i + 0.5); return [...Array.from({ length: m }, (_, c) => single([cx + (c - (m - 1) / 2) * 15, top + 62 - SIZE[i] / 2], SIZE[i], COLOUR[c % 2], 0, 8, CEN[i])), seg([cx - 30, top + 68], [cx + 30, top + 68], 'soft'), text([cx, top + 84], String(i + 1), { size: 14 })]; }));
}
/** Fruit fly: female on the left, male on the right. */
export const fly: Svg = (() => {
  const vee = (c: P, s: number, cls: string, up: number) => at(c, 0, bold(`M${-s} ${-up * s}L0 0L${s} ${-up * s}`, cls, 7), centre(3.6)); const dot = (c: P, cls: string) => circ(c, 5, cls); const set = (x: number, male: boolean) => oval([x, 84], 98, 78, 'l1 f0') + vee([x - 48, 74], 21, 'l2', 1) + vee([x - 48, 92], 21, 'l5', -1) + vee([x + 48, 74], 21, 'l2', 1) + vee([x + 48, 92], 21, 'l5', -1) + dot([x - 7, 84], 'f2') + dot([x + 7, 84], 'f5') + single([x - 12, 126], 34, 'l2', 60, 7, 0.12) + (male ? at([x + 20, 126], 0, bold('M-14 9L6 -3Q14 -8 14 4', 'l5', 7)) : single([x + 24, 126], 34, 'l5', -60, 7, 0.12));
  return svg(430, 196, 'Bộ NST của ruồi giấm, 2n = 8. Con cái: ba cặp NST thường và cặp XX. Con đực: ba cặp NST thường và cặp XY', set(106, false), set(324, true), text([106, 187], 'ruồi cái: cặp XX', { size: 15 }), text([324, 187], 'ruồi đực: cặp XY', { size: 15 }), text([64, 134], 'X', { size: 15 }), text([159, 134], 'X', { size: 15 }), text([282, 134], 'X', { size: 15 }), text([370, 134], 'Y', { size: 15 }));
})();
/** Exchange of parts between homologous chromosomes. */
export const crossing: Svg = (() => {
  const rod = (x: number, a: string, b: string, y = 60) => bold(`M${x} ${y - 34}L${x} ${y + 14}`, a, 9) + bold(`M${x} ${y + 14}L${x} ${y + 34}`, b, 9); const four = (x: number, l: string[]) => [-24, -10, 10, 24].map((d, i) => rod(x + d, l[2 * i], l[2 * i + 1])).join('') + circ([x - 17, 52], 5, 'l1 f0') + circ([x + 17, 52], 5, 'l1 f0');
  return svg(430, 128, 'Trao đổi chéo: hai chromatid của hai NST tương đồng đổi cho nhau đoạn tương ứng', four(60, ['l2', 'l2', 'l2', 'l2', 'l5', 'l5', 'l5', 'l5']), arrow([106, 60], [138, 60]), four(215, ['l2', 'l2', 'l2', 'l2', 'l5', 'l5', 'l5', 'l5']), bold('M205 74C212 80 218 88 225 94M225 74C218 80 212 88 205 94', 'l1', 1.8), arrow([262, 60], [294, 60]), four(370, ['l2', 'l2', 'l2', 'l5', 'l5', 'l2', 'l5', 'l5']), text([60, 120], 'tiếp hợp', { size: 14 }), text([215, 120], 'trao đổi đoạn', { size: 14 }), text([370, 120], 'đã đổi đoạn', { size: 14 }));
})();

const tile = (c: P, a: string, b = '', cls = 'f0', w = 96) => rect(c[0] - w / 2, c[1] - 21, w, 42, `l1 ${cls}`, 8) + text([c[0], c[1] + (b ? -2 : 6)], a, { size: 15 }) + (b ? text([c[0], c[1] + 14], b, { size: 13, cls: 't2' }) : '');
/** The set of chromosomes through a life; [mother, father, egg, sperm, zygote, child], '?' may stand anywhere; names of the three processes or numbers. */
export function cycle(v: string[] = ['2n', '2n', 'n', 'n', '2n', '2n'], p: string[] = ['giảm phân', 'thụ tinh', 'nguyên phân']): Svg {
  const nm = (c: P, t: string, o: 'start' | 'middle' | 'end' = 'middle') => (/^\d$/.test(t) ? spot([c[0] + (o === 'start' ? 12 : o === 'end' ? -12 : 0), c[1] - 5], t) : text(c, t, { size: 14, at: o, cls: 't3' }));
  return svg(480, 246, 'Bộ NST qua một vòng đời: cơ thể mẹ và bố tạo giao tử, giao tử kết hợp thành hợp tử, hợp tử lớn lên thành cơ thể con', tile([54, 40], 'cơ thể mẹ', v[0], 'p5'), tile([54, 206], 'cơ thể bố', v[1], 'p2'), tile([238, 40], 'trứng', v[2], 'p5', 84), tile([238, 206], 'tinh trùng', v[3], 'p2', 84), tile([238, 123], 'hợp tử', v[4], 'p4', 84), tile([426, 123], 'cơ thể con', v[5], 'p4'),
    arrow([104, 40], [193, 40]), arrow([104, 206], [193, 206]), nm([149, 28], p[0]), nm([149, 194], p[0]), arrow([238, 63], [238, 99]), arrow([238, 183], [238, 147]), nm([248, 86], p[1], 'start'), arrow([282, 123], [375, 123]), nm([329, 111], p[2]));
}
/** How sex is inherited. */
export function sexes(o: { p?: [string, string]; names?: [string, string]; kids?: [string, string]; hide?: boolean } = {}): Svg {
  const [m, f] = o.p ?? ['XX', 'XY']; const [a, b] = o.names ?? ['mẹ', 'bố']; const two = m[0] === m[1] ? f : m; const same = m[0] === m[1] ? m[0] : f[0]; const left = m[0] === m[1]; const ball = (c: P, t: string, cls: string) => circ(c, 17, `l1 ${cls}`) + text([c[0], c[1] + 6], t, { size: 17 }); const [x1, x2, x3] = left ? [110, 260, 350] : [330, 90, 180];
  const kid = (y: string) => (y === same ? same + same : two); const [k1, k2] = o.kids ?? ['con gái', 'con trai']; const tone = (t: string) => (t === same ? 'p5' : 'p2');
  return svg(440, 262, `Sơ đồ xác định giới tính: ${a} ${m}, ${b} ${f}`, text([8, 38], 'P', { at: 'start', size: 16 }), text([8, 116], 'Giao tử', { at: 'start', size: 14 }), text([8, 214], 'F₁', { at: 'start', size: 16 }),
    tile([110, 32], `${a}: ${m}`, '', left ? 'p5' : 'f0', 116), text([215, 38], '×', { size: 20 }), tile([left ? 305 : 330, 32], `${b}: ${f}`, '', left ? 'f0' : 'p5', 116),
    arrow([x1, 54], [x1, 90]), arrow([(x2 + x3) / 2 - 12, 54], [x2, 90]), arrow([(x2 + x3) / 2 + 12, 54], [x3, 90]), ball([x1, 110], same, 'p5'), ball([x2, 110], two[0], tone(two[0])), ball([x3, 110], two[1], tone(two[1])),
    ...[two[0], two[1]].map((t, i) => { const c: P = [i ? 330 : 160, 208]; const from: P = [i ? x3 : x2, 128]; return arrow([x1, 128], [c[0] - (left ? 14 : -14), 183], 'soft') + arrow(from, [c[0] + (left ? 14 : -14), 183], 'soft') + tile(c, o.hide ? '?' : kid(t), o.hide ? '' : t === same ? k1 : k2, tone(t), 100) + text([c[0], 249], o.hide ? '' : '1/2', { size: 15 }); }));
}

/** A chromosome with alleles written on it, top first. */
export const gened = (c: P, genes: string, cls: string, h = 86) => rect(c[0] - 10, c[1] - h / 2, 20, h, `l1 ${cls}`, 10) + [...genes].map((g, i) => { const y = c[1] - h / 2 + (h * (i + 0.5)) / genes.length; return rect(c[0] - 10, y - 11, 20, 22, 'l1 f0') + text([c[0], y + 5.5], g, { size: 15 }); }).join('');
const toneOf = (g: string) => (g === g.toLowerCase() ? 'p2' : 'p5');
/** Two homologous chromosomes, each with its own alleles. */
export const linked = (a: string, b: string): Svg => svg(140, 118, `Cặp NST tương đồng, một chiếc mang ${a}, một chiếc mang ${b}`, gened([52, 57], a, 'p5'), gened([88, 57], b, 'p2'));
/** The same four alleles, on one pair and on two pairs. */
export const twoWays: Svg = svg(430, 178, 'Bên trái: hai gene cùng nằm trên một cặp NST. Bên phải: hai gene nằm trên hai cặp NST khác nhau', oval([102, 74], 90, 68, 'l1 f0'), gened([84, 74], 'BV', 'p5'), gened([120, 74], 'bv', 'p2'), oval([322, 74], 98, 68, 'l1 f0'), gened([262, 74], 'B', 'p5', 78), gened([290, 74], 'b', 'p2', 78), gened([350, 74], 'V', 'p5', 52), gened([378, 74], 'v', 'p2', 52), text([102, 162], 'liên kết', { size: 15 }), text([322, 162], 'phân li độc lập', { size: 15 }));
/** Morgan's test cross. */
export const morgan: Svg = (() => {
  const pair = (x: number, y: number, a: string, b: string, h = 66) => gened([x - 14, y], a, toneOf(a), h) + gened([x + 14, y], b, toneOf(b), h); return svg(450, 340, 'Lai phân tích ruồi đực F₁ thân xám, cánh dài với ruồi cái thân đen, cánh cụt: đời con chỉ có hai loại kiểu hình với tỉ lệ 1 : 1',
    text([8, 50], 'P', { at: 'start', size: 16 }), text([8, 164], 'Giao tử', { at: 'start', size: 14 }), text([8, 268], 'Con', { at: 'start', size: 15 }), pair(160, 40, 'BV', 'bv'), text([160, 90], '♂ thân xám, cánh dài', { size: 14 }), text([255, 46], '×', { size: 20 }), pair(350, 40, 'bv', 'bv'), text([350, 90], '♀ thân đen, cánh cụt', { size: 14 }),
    arrow([148, 98], [122, 124]), arrow([172, 98], [198, 124]), arrow([350, 98], [350, 124]), gened([118, 160], 'BV', 'p5', 66), gened([202, 160], 'bv', 'p2', 66), gened([350, 160], 'bv', 'p2', 66),
    arrow([122, 197], [142, 226], 'soft'), arrow([338, 197], [172, 226], 'soft'), arrow([210, 197], [298, 226], 'soft'), arrow([350, 197], [326, 226], 'soft'), pair(156, 264, 'BV', 'bv'), pair(312, 264, 'bv', 'bv'), text([150, 316], '1 thân xám, cánh dài', { size: 14 }), text([322, 316], '1 thân đen, cánh cụt', { size: 14 }));
})();

const TILE = ['p5', 'p2', 'p4', 'p3', 'p6', 'p7'];
/** Genes along a chromosome; the letter decides the colour; '.' is the centromere, * */
function strip(x: number, y: number, s: string, w = 27): string {
  let cx = x; return [...s].map((c) => { if (c === '.') { const o = circ([cx + 6, y + 13], 6, 'f1'); cx += 12; return o; } const o = rect(cx, y, w, 26, `l1 ${TILE[(c.charCodeAt(0) - 65) % 6]}`, 3) + text([cx + w / 2, y + 19], c, { size: 16 }); cx += w; return o; }).join('');
}
const wide = (s: string, w = 27) => [...s].reduce((t, c) => t + (c === '.' ? 12 : w), 0);
/** Before and after; several chromosomes on each side stand one under the other. */
export function change(before: string[], after: string[], names: [string, string] = ['Ban đầu', 'Về sau']): Svg {
  const W = Math.max(...[...before, ...after].map((s) => wide(s))) + 92; const line = 34; const h1 = before.length * line; const all = h1 + after.length * line + 26;
  return svg(W, all, `${names[0]}: ${before.join(' và ')}; ${names[1].toLowerCase()}: ${after.join(' và ')}`, text([4, 24], names[0], { size: 14, at: 'start' }), ...before.map((s, i) => strip(80, 5 + i * line, s)), arrow([W / 2, h1 + 3], [W / 2, h1 + 22]), text([4, h1 + 45], names[1], { size: 14, at: 'start' }), ...after.map((s, i) => strip(80, h1 + 26 + i * line, s)));
}
/** The four structural changes in one picture; numbers instead of names when `marks`. */
export function four(marks = false): Svg {
  const one = (y: number, k: number, name: string, a: string[], b: string[]) => (marks ? spot([20, y + 13 + (a.length - 1) * 16], k) : text([4, y + 18 + (a.length - 1) * 16], name, { size: 14, at: 'start' })) + a.map((s, i) => strip(100, y + i * 32, s, 21)).join('') + arrow([262, y + 13 + (a.length - 1) * 16], [288, y + 13 + (a.length - 1) * 16]) + b.map((s, i) => strip(297, y + i * 32, s, 21)).join('');
  return svg(490, 208, 'Bốn dạng đột biến cấu trúc: mất đoạn, lặp đoạn, đảo đoạn, chuyển đoạn', one(6, 1, 'Mất đoạn', ['ABC.DEF'], ['AC.DEF']), one(48, 2, 'Lặp đoạn', ['ABC.DEF'], ['ABCBC.DEF']), one(90, 3, 'Đảo đoạn', ['ABC.DEF'], ['ABC.FED']), one(132, 4, 'Chuyển đoạn', ['ABC.DEF', 'MN.OPQ'], ['MNC.DEF', 'AB.OPQ']));
}
/** One pair that fails to part, and what comes of it. */
export const failing: Svg = (() => {
  const ball = (c: P, r: number, ...l: string[]) => circ(c, r, 'l1 f0') + l.join(''); const s = (x: number, y: number, k = 0, len = 26) => single([x, y], len, COLOUR[k], 0, 6);
  return svg(450, 316, 'Một cặp NST không phân li: một bên cho giao tử có 2 chiếc và giao tử không có chiếc nào; thụ tinh với giao tử bình thường tạo hợp tử 3 chiếc và hợp tử 1 chiếc', text([110, 16], 'cặp NST không phân li', { size: 14 }), text([350, 16], 'phân li bình thường', { size: 14 }), ball([110, 52], 28, s(102, 52), s(118, 52, 1)), ball([350, 52], 28, s(342, 52), s(358, 52, 1)),
    arrow([98, 80], [68, 112]), arrow([122, 80], [152, 112]), arrow([350, 80], [350, 112]), ball([62, 138], 24, s(55, 138), s(69, 138, 1)), ball([158, 138], 24), ball([350, 138], 24, s(350, 138)), text([62, 180], 'n + 1', { size: 15, cls: 't3' }), text([158, 180], 'n − 1', { size: 15, cls: 't3' }), text([350, 180], 'n', { size: 15, cls: 't3' }),
    arrow([74, 188], [122, 222], 'soft'), arrow([334, 184], [160, 226], 'soft'), arrow([172, 188], [290, 226], 'soft'), arrow([352, 188], [322, 222], 'soft'), ball([140, 252], 30, s(126, 252), s(140, 252, 1), s(154, 252)), ball([308, 252], 30, s(308, 252)), text([140, 304], '2n + 1: có 3 chiếc', { size: 15 }), text([308, 304], '2n − 1: có 1 chiếc', { size: 15 }));
})();
