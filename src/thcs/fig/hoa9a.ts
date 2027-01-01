/** Shared by H9.1 and H9.2: molar masses, sums that start from an equation, pictures for metals and non-metals. */
import { arrow, circ, path, poly, rect, seg, svg, text, type P } from './base';
import { at, beaker, flame, paint, shape, WATER } from './hoa6a';
import { atoms, check, type Rx } from './hoa8a';
import { n, round } from '../kit';
import type { Blank, Ex, Rich, Svg } from '../types';

/* ---------- Numbers ---------- */
const AR: Record<string, number> = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 64, Zn: 65, Ag: 108, Ba: 137, Pb: 207, Li: 7, Hg: 201 };
export const M = (f: string) => round(Object.entries(atoms(f)).reduce((s, [k, v]) => s + AR[k] * v, 0), 1);
/** "Cho Zn = 65; Cl = 35,5." with every element of the given substances. */
export const given = (...fs: string[]) => `Cho ${[...new Set(fs.flatMap((f) => Object.keys(atoms(f))))].map((e) => `${e} = ${n(AR[e])}`).join('; ')}.`;
export const VM = 24.79;
export const DKC = 'ở điều kiện chuẩn (25 °C, 1 bar)';
export const r4 = (x: number) => round(x, 4);
/** For use inside $ $. */
export const m4 = (x: number) => n(r4(x));
/** A measured answer: one part in a hundred either way. */
export const num = (label: Rich, x: number, unit: string, tol = Math.max(0.01, Math.abs(x) * 0.01)): Blank => ({ label, answer: r4(x), unit, tol });
export const kOf = (x: Rx, f: string) => x.k[x.all.indexOf(f)];
/** Fill in the coefficients. */
export const coef = (x: Rx, ask: Rich, how: Rich): Ex => ({ ask: `${ask}\n${x.bare}\nĐiền hệ số là các số nguyên tối giản; hệ số 1 thì điền 1.`, field: { k: 'blanks', items: x.all.map((f, i) => ({ label: `{${f}}`, answer: x.k[i] })) }, steps: [how, `Phương trình đã cân bằng: ${x.eq}.`, check(x)] });
/** Tells apart a volume and a mass. */
export interface End { f: string; gas?: boolean }
export const amount = (e: End, mol: number): Rich => (e.gas ? `$${m4(VM * mol)}$ lít khí {${e.f}} (đkc)` : `$${m4(M(e.f) * mol)}$ gam {${e.f}}`);
/** From one substance to another along an equation. */
export function calc(x: Rx, from: End, to: End, t: number, ask: Rich): Ex {
  const [kf, kt] = [kOf(x, from.f), kOf(x, to.f)]; const [nf, nt] = [r4(kf * t), r4(kt * t)]; const per = (e: End) => (e.gas ? VM : M(e.f)); const res = r4(per(to) * nt); const weigh = [from, to].filter((e) => !e.gas).map((e) => e.f);
  const slips: Record<string, Rich> = {}; const put = (v: number, say: Rich) => { if (Math.abs(v - res) > Math.max(0.02, res * 0.02)) slips[String(r4(v))] = say; };
  if (kf !== kt) { put(per(to) * nf, `Em đã lấy số mol {${to.f}} bằng số mol {${from.f}}. Hệ số trong phương trình là ${kf} : ${kt}.`); put((per(to) * nf * kf) / kt, 'Em đã nhân ngược tỉ lệ hệ số. Số mol chất cần tìm = số mol chất đã biết nhân hệ số chất cần tìm, chia hệ số chất đã biết.'); }
  if (to.gas) put(22.4 * nt, 'Em đã dùng 22,4. Ở 25 °C và 1 bar, 1 mol khí chiếm 24,79 lít.');
  return {
    ask: `${ask}${weigh.length ? ` ${given(...weigh)}` : ''}`, field: { k: 'blanks', items: [num(to.gas ? `Thể tích khí {${to.f}}:` : `Khối lượng {${to.f}}:`, res, to.gas ? 'lít' : 'gam')] },
    steps: [`Đổi ra mol: $n_{\\ce{${from.f}}} = \\frac{${m4(per(from) * nf)}}{${n(per(from))}} = ${n(nf)}$ mol.`,
      `Phương trình: ${x.eq}. ${kf === kt ? `Hệ số của {${from.f}} và {${to.f}} bằng nhau nên $n_{\\ce{${to.f}}} = ${n(nt)}$ mol.` : `Cứ ${kf} mol {${from.f}} ứng với ${kt} mol {${to.f}} nên $n_{\\ce{${to.f}}} = ${n(nf)} \\cdot \\frac{${kt}}{${kf}} = ${n(nt)}$ mol.`}`,
      to.gas ? `Thể tích khí ở đkc: $V = 24,79 \\cdot ${n(nt)} = ${n(res)}$ lít.` : `Khối lượng: $m_{\\ce{${to.f}}} = ${n(nt)} \\cdot ${n(M(to.f))} = ${n(res)}$ gam.`],
    ...(Object.keys(slips).length ? { slips } : {}),
  };
}

/* ---------- Metals ---------- */
export const VI: Record<string, string> = { K: 'kali', Na: 'natri', Ca: 'calcium', Mg: 'magnesium', Al: 'nhôm', Zn: 'kẽm', Fe: 'sắt', Pb: 'chì', Cu: 'đồng', Ag: 'bạc', Au: 'vàng' };
export const ROW = ['K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
/** Place in the activity series: smaller is more active. */
export const rank = (m: string) => ROW.indexOf(m);

const CELL = 45;
const chips = (y: number, cls: (m: string) => string) => ROW.map((m, i) => rect(8 + i * CELL, y, CELL - 5, 34, `l1 ${m === 'H' ? 'f0 dash' : cls(m)}`, 6) + text([8 + i * CELL + (CELL - 5) / 2, y + 23], m === 'H' ? '(H)' : m, { size: 16 })).join('');
const span = (a: string, b: string, y: number, cls: string) => { const [x1, x2] = [8 + rank(a) * CELL, 8 + rank(b) * CELL + CELL - 5]; return path(`M${x1} ${y - 7}L${x1} ${y}L${x2} ${y}L${x2} ${y - 7}`, cls); };
/** The series with what each part of it can do. */
export const seriesFig: Svg = svg(552, 232, 'Dãy hoạt động hóa học từ kali đến vàng, kali natri calcium tác dụng với nước, các kim loại trước H tác dụng với acid loãng, từ magnesium trở đi kim loại đứng trước đẩy kim loại đứng sau khỏi muối',
  text([8, 16], 'hoạt động hóa học giảm dần', { at: 'start', size: 14, cls: 't3' }), arrow([222, 11], [544, 11], 'l3'), chips(26, (m) => (rank(m) < 3 ? 'p3' : rank(m) < 8 ? 'p5' : 'p2')),
  span('K', 'Ca', 80, 'l3'), text([8, 98], 'tác dụng với nước ở điều kiện thường', { at: 'start', size: 14, cls: 't3' }),
  span('K', 'Pb', 128, 'l5'), text([8, 146], 'đứng trước H: tác dụng với HCl, H₂SO₄ loãng, giải phóng H₂', { at: 'start', size: 14, cls: 't5' }),
  span('Mg', 'Au', 176, 'l2'), text([8 + 3 * CELL, 194], 'từ Mg: kim loại đứng trước đẩy kim loại', { at: 'start', size: 14, cls: 't2' }), text([8 + 3 * CELL, 214], 'đứng sau ra khỏi dung dịch muối', { at: 'start', size: 14, cls: 't2' }));
/** Three ways to win a metal. */
export const winFig: Svg = (() => {
  const box = (a: string, b: string, cls: string, lines: string[]) => { const [x1, x2] = [8 + rank(a) * CELL, 8 + rank(b) * CELL + CELL - 5]; const c = (x1 + x2) / 2; return seg([c, 46], [c, 66], 'soft') + rect(x1, 66, x2 - x1, 26 + lines.length * 20, `l1 ${cls}`, 8) + lines.map((t, i) => text([c, 90 + i * 20], t, { size: 14 })).join(''); };
  return svg(552, 158, 'Kim loại từ kali đến nhôm: điện phân nóng chảy. Kẽm, sắt, chì: khử oxide bằng carbon hoặc carbon monoxide. Bạc, vàng: có sẵn dạng đơn chất hoặc bị đẩy khỏi muối', chips(8, (m) => (rank(m) < 5 ? 'p3' : rank(m) < 8 ? 'p5' : 'p2')),
    box('K', 'Al', 'p3', ['Điện phân', 'nóng chảy', '(NaCl, Al₂O₃...)']), box('Zn', 'Pb', 'p5', ['Khử oxide', 'bằng C, CO', '(ZnO, Fe₂O₃...)']), box('Cu', 'Au', 'p2', ['Có sẵn đơn chất', 'hoặc bị đẩy', 'khỏi muối']));
})();
const RED = '#c0562f'; const GREY = '#8b93a3'; const SKY = '#4aa3e0';
/** Test tubes with a piece of metal in acid; more bubbles, faster reaction. */
export const tubes = (list: [name: string, bubbles: number, color: string][], alt: string, note = 'dung dịch HCl'): Svg => svg(list.length * 92 + 10, 196, alt, ...list.map(([name, k, color], i) => {
  const x = 28 + i * 92; const spots: P[] = [[14, 126], [34, 118], [22, 106], [36, 98], [12, 92], [26, 84], [37, 78], [16, 74], [29, 68]];
  return paint(rect(x + 2, 64, 44, 74, ''), WATER) + shape(`M${x + 2} 137Q${x + 2} 158 ${x + 24} 158Q${x + 46} 158 ${x + 46} 137Z`, WATER) + path(`M${x - 5} 18L${x} 24L${x} 136Q${x} 160 ${x + 24} 160Q${x + 48} 160 ${x + 48} 136L${x + 48} 24L${x + 53} 18`, 'l1') + shape(`M${x + 13} 146L${x + 20} 137L${x + 32} 139L${x + 37} 148L${x + 28} 154L${x + 16} 153Z`, color, '#444', 1.5) + spots.slice(0, k).map(([a, b]) => circ([x + a, b], 3.4, 'l2')).join('') + text([x + 24, 184], name, { size: 16 });
}), text([list.length * 46 + 5, 12], note, { size: 13, cls: 'ts' }));
export const fourTubes = tubes([['Mg', 9, '#c9ced8'], ['Zn', 5, GREY], ['Fe', 2, '#5d6472'], ['Cu', 0, RED]], 'Bốn ống nghiệm chứa dung dịch HCl với Mg, Zn, Fe, Cu: Mg sủi bọt mạnh nhất, rồi đến Zn, Fe, còn Cu không có bọt khí');
/** Sodium on water with phenolphthalein. */
export const sodiumFig: Svg = svg(440, 176, 'Mẩu natri nóng chảy thành giọt tròn, chạy trên mặt nước, có khí hydrogen thoát ra và dung dịch chuyển màu hồng', beaker(20, 40, 180, 116, 78, '#f7c6dc'), paint(circ([92, 76], 9, ''), '#c9ced8', '#555'), arrow([106, 72], [140, 72], 'l1', 7), ...([[82, 62], [94, 56], [104, 62], [88, 48], [99, 44]] as P[]).map((p) => circ(p, 2.8, 'l2')),
  seg([102, 50], [222, 34], 'soft'), text([228, 39], 'bọt khí H₂', { at: 'start', size: 14 }), seg([100, 80], [222, 78], 'soft'), text([228, 83], 'giọt natri nóng chảy', { at: 'start', size: 14 }), seg([170, 124], [222, 124], 'soft'), text([228, 121], 'dung dịch NaOH: làm hồng', { at: 'start', size: 14 }), text([228, 140], 'phenolphthalein', { at: 'start', size: 14 }));
/** A metal rod in a salt solution, before and after. */
export const rodFig = (rod: string, coat: string, alt: string, liquid: [string, string] = [SKY, '#bfe0ee'], names: [string, string] = ['Lúc đầu', 'Sau một thời gian']): Svg => svg(380, 182, alt, ...([[30, 0], [230, 1]] as const).map(([x, late]) => beaker(x, 34, 110, 114, 82, liquid[late]) + paint(rect(x + 50, 14, 12, 120, '', 2), rod, '#444') + (late ? paint(rect(x + 46, 68, 20, 68, '', 4), coat, '#6b3a22') : '') + text([x + 55, 172], names[late], { size: 14 })), arrow([158, 92], [212, 92], 'l1'));
export const ironCopper = rodFig(GREY, RED, 'Thanh sắt trong dung dịch copper(II) sulfate: sau một thời gian có lớp đồng đỏ bám vào, màu xanh của dung dịch nhạt dần');
/** Layers of atoms slide in a pure metal and are held in an alloy. */
export const layersFig: Svg = (() => {
  const grid = (x: number, odd: (i: number, j: number) => number) => Array.from({ length: 4 }, (_, j) => Array.from({ length: 7 }, (_, i) => { const s = odd(i, j); return paint(circ([x + 14 + i * 25 + (j % 2) * 12.5, 26 + j * 23], s || 11.5, ''), s ? '#f0a23a' : '#aeb8c8', '#444'); }).join('')).join('');
  return svg(440, 156, 'Bên trái là kim loại nguyên chất, các nguyên tử cùng cỡ xếp thành lớp đều. Bên phải là hợp kim, có nguyên tử cỡ khác xen vào làm các lớp bị lệch', grid(6, () => 0), grid(236, (i, j) => ([[1, 0], [4, 1], [2, 2], [6, 2], [0, 3], [5, 3]].some(([a, b]) => a === i && b === j) ? (i % 2 ? 8 : 14.5) : 0)), text([100, 124], 'Kim loại nguyên chất', { size: 14 }), text([100, 144], 'các lớp dễ trượt lên nhau', { size: 13, cls: 'ts' }), text([330, 124], 'Hợp kim', { size: 14 }), text([330, 144], 'các lớp khó trượt lên nhau', { size: 13, cls: 'ts' }));
})();
/** The blast furnace; with letters instead of names for questions. */
export const furnace = (letters = false): Svg => {
  const L = (k: string, words: string) => (letters ? k : words); const x = 190;
  return svg(470, 330, letters ? 'Mặt cắt lò cao có các vị trí A, B, C, D chưa ghi tên' : 'Mặt cắt lò cao: nguyên liệu nạp ở trên, không khí nóng thổi vào ở dưới, gang lỏng chìm ở đáy, xỉ lỏng nổi trên gang, khí lò thoát ra ở đỉnh',
    shape(`M${x + 22} 44L${x + 78} 44L${x + 102} 190L${x + 86} 246L${x + 86} 306L${x + 14} 306L${x + 14} 246L${x - 2} 190Z`, '#f3d9a4', '#6b4a2b', 6),
    shape(`M${x + 25} 62L${x + 75} 62L${x + 80} 94L${x + 20} 94Z`, '#8d6e63'), shape(`M${x + 20} 94L${x + 80} 94L${x + 86} 128L${x + 14} 128Z`, '#4a4f5a'), shape(`M${x + 14} 128L${x + 86} 128L${x + 92} 162L${x + 8} 162Z`, '#8d6e63'),
    shape(`M${x + 17} 262L${x + 83} 262L${x + 83} 280L${x + 17} 280Z`, '#d9b38c'), shape(`M${x + 17} 280L${x + 83} 280L${x + 83} 303L${x + 17} 303Z`, '#e8622c'), flame(x + 50, 240, 0.9),
    arrow([x + 50, 10], [x + 50, 42], 'l1'), text([x + 64, 20], L('A', 'quặng sắt, than cốc, đá vôi'), { at: 'start', size: letters ? 18 : 14 }),
    arrow([x + 24, 54], [x - 40, 54], 'l5'), text([x - 46, 59], letters ? '' : 'khí lò (CO₂, CO, N₂)', { at: 'end', size: 14, cls: 't5' }),
    arrow([x - 60, 238], [x + 10, 238], 'l2'), arrow([x + 160, 238], [x + 90, 238], 'l2'), text([x - 66, 243], L('B', 'không khí nóng'), { at: 'end', size: letters ? 18 : 14, cls: 't2' }),
    arrow([x + 84, 271], [x + 150, 271], 'l1'), text([x + 156, 276], L('C', 'xỉ lỏng'), { at: 'start', size: letters ? 18 : 14 }), arrow([x + 16, 293], [x - 50, 293], 'l3'), text([x - 56, 298], L('D', 'gang lỏng'), { at: 'end', size: letters ? 18 : 14, cls: 't3' })).replace(/<text[^>]*><\/text>/g, '');
};

/* ---------- Non-metals ---------- */
const C1 = '#4a4f5a';
const atom = (p: P, r = 5.5) => paint(circ(p, r, ''), C1, '#222');
const hexes = (x: number, y: number): string => {
  // A flat honeycomb seen at a slant: the points of 4 hexagons in a row.
  const pt = (a: number, b: number): P => [x + a * 18 + b * 6, y - b * 12]; const out: string[] = []; const seen = new Set<string>(); const dots: P[] = [];
  for (let h = 0; h < 4; h++) { const c = h * 2; const ring: [number, number][] = [[c, 0.6], [c + 1, 0], [c + 2, 0.6], [c + 2, 1.8], [c + 1, 2.4], [c, 1.8]]; out.push(poly(ring.map(([a, b]) => pt(a, b)), 'l1')); for (const [a, b] of ring) if (!seen.has(`${a}|${b}`)) { seen.add(`${a}|${b}`); dots.push(pt(a, b)); } }
  return out.join('') + dots.map((p) => atom(p, 4.5)).join('');
};
export const carbonFig: Svg = (() => {
  const c: P = [330, 84]; const arms: P[] = [[330, 40], [292, 104], [368, 104], [342, 122]]; const far: [P, P[]][] = [[arms[0], [[300, 24], [360, 24]]], [arms[1], [[262, 88], [272, 134]]], [arms[2], [[398, 88], [390, 136]]], [arms[3], [[320, 148], [362, 152]]]];
  return svg(440, 206, 'Bên trái là graphite gồm các lớp carbon xếp chồng, bên phải là kim cương với mỗi carbon liên kết với bốn carbon xung quanh', hexes(18, 46), hexes(18, 96), hexes(18, 146), arrow([196, 60], [226, 60], 'l5', 7), text([210, 48], 'trượt', { size: 13, cls: 't5' }), ...far.flatMap(([a, bs]) => [seg(c, a), ...bs.map((b) => seg(a, b))]), ...far.flatMap(([a, bs]) => [atom(a, 7), ...bs.map((b) => atom(b, 5.5))]), atom(c, 8.5), text([104, 178], 'Graphite (than chì)', { size: 15 }), text([104, 198], 'các lớp xếp chồng', { size: 13, cls: 'ts' }), text([330, 178], 'Kim cương', { size: 15 }), text([330, 198], 'mạng liên kết theo mọi hướng', { size: 13, cls: 'ts' }));
})();
/** A cell, a bulb and a rod between two clips. */
export const circuit = (x: number, name: string, lit: boolean, color: string) => at(x, 0, 1, path('M70 26L22 26L22 112L52 112', 'l1'), path('M82 26L178 26L178 48', 'l1'), path('M178 84L178 112L148 112', 'l1'), seg([70, 12], [70, 40], 'l1'), seg([82, 19], [82, 33], 'l1 thick'), ...(lit ? [0, 45, 90, 135, 180, 225, 270, 315].map((d) => { const u = (d * Math.PI) / 180; return seg([178 + 22 * Math.cos(u), 66 + 22 * Math.sin(u)], [178 + 28 * Math.cos(u), 66 + 28 * Math.sin(u)], 'l5'); }) : []), paint(circ([178, 66], 18, 'l1'), lit ? '#ffd84a' : 'none', '#666'), seg([165, 53], [191, 79], 'l1'), seg([191, 53], [165, 79], 'l1'), paint(rect(52, 103, 96, 18, '', 4), color, '#444'), text([100, 144], name, { size: 15 }), text([100, 164], lit ? 'đèn sáng' : 'đèn không sáng', { size: 13, cls: 'ts' }));
export const conductFig: Svg = svg(440, 172, 'Mạch điện kẹp thanh graphite thì đèn sáng, kẹp thanh lưu huỳnh thì đèn không sáng', circuit(0, 'Graphite', true, C1), circuit(224, 'Lưu huỳnh', false, '#f2d84b'));
export const mysteryCircuit = (lit: boolean): Svg => svg(216, 172, `Mạch điện kẹp mẫu X, ${lit ? 'đèn sáng' : 'đèn không sáng'}`, circuit(0, 'mẫu X', lit, '#9aa3b2'));
