/** Shared by H8.3 and H8.4: molar masses, substances, answers in moles, grams and litres, pictures for the mole and for sums from equations. */
import { arrow, circ, path, poly, rect, seg, svg, text, type P } from './base';
import { at, paint, shape, WATER } from './hoa6a';
import { atoms, type Rx } from './hoa8a';
import { n, round } from '../kit';
import type { Blank, Rich, Svg } from '../types';

/* ---------- Numbers ---------- */
const AR: Record<string, number> = { H: 1, He: 4, Li: 7, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 64, Zn: 65, Br: 80, Ag: 108, Ba: 137 };
export const ar = (e: string) => AR[e];
export const M = (f: string) => round(Object.entries(atoms(f)).reduce((s, [k, v]) => s + AR[k] * v, 0), 1);
/** "Cho Zn = 65; Cl = 35,5." with every element of the given substances. */
export const given = (...fs: string[]) => `Cho ${[...new Set(fs.flatMap((f) => Object.keys(atoms(f))))].map((e) => `${e} = ${n(AR[e])}`).join('; ')}.`;
/** Litres in one mole of gas at 25 °C and 1 bar; particles in one mole, in 10^23. */
export const [V1, NA] = [24.79, 6.022];
export const r4 = (x: number) => round(x, 4);
/** For use inside $ $. */
export const t4 = (x: number) => n(r4(x));
/** Allowed distance: 1%, or 0,01 for small numbers as long as that stays within 4%. */
export const near = (x: number) => Math.max(Math.abs(x) * 0.01, Math.min(0.01, Math.abs(x) * 0.04));
/** A box for a computed amount. */
export const val = (label: Rich, x: number, unit: string, tol = near(x)): Blank => ({ label, answer: r4(x), unit, tol });
export const E23 = '$\\times 10^{23}$';
/** Allows rounding when an answer is long. */
export const may = (...xs: number[]) => (xs.some((x) => Math.abs(round(x, 2) - r4(x)) > 1e-9) ? ` (Được làm tròn đến ${xs.some((x) => Math.abs(x) < 0.13) ? 'ba' : 'hai'} chữ số thập phân.)` : '');
/** Remarks for wrong numbers; those too close to the answer are dropped. */
export function wrongs(right: number, ...list: [number, Rich][]): { slips?: Record<string, Rich> } {
  const s: Record<string, Rich> = {}; for (const [v, say] of list) if (Number.isFinite(v) && Math.abs(v - right) > 1.3 * near(right) && !(String(r4(v)) in s)) s[String(r4(v))] = say;
  return Object.keys(s).length ? { slips: s } : {};
}
/** " = 0,1" or " \approx 0,0833". */
export const eq4 = (x: number) => (Math.abs(x - r4(x)) < 1e-9 ? `= ${t4(x)}` : `\\approx ${t4(x)}`);
/** n = m/M as a line of a solution, without the full stop. */
export const nm = (f: string, m: number) => `$n_{\\ce{${f}}} = \\frac{${t4(m)}}{${n(M(f))}} = ${t4(m / M(f))}$ mol`;
export const nV = (f: string, v: number) => `$n_{\\ce{${f}}} = \\frac{${t4(v)}}{24,79} = ${t4(v / V1)}$ mol`;
export const kOf = (x: Rx, f: string) => x.k[x.all.indexOf(f)];

/* ---------- Substances ---------- */
export interface Sub { f: string; name: string }
const S = (s: string): Sub[] => s.split('; ').map((x) => { const [f, ...w] = x.split(' '); return { f, name: w.join(' ') }; });
/** Single atoms are the particles. */
export const ATOMS = S('Fe sắt; Cu đồng; Al nhôm; Mg magnesium; Zn kẽm; C carbon; Ag bạc; Na sodium; Ca calcium; He helium');
/** Molecules are the particles. */
export const MOLS = S('H2O nước; O2 oxygen; H2 hydrogen; N2 nitrogen; CO2 carbon dioxide; CH4 methane; NH3 ammonia; SO2 sulfur dioxide; Cl2 chlorine; C6H12O6 glucose; C12H22O11 saccharose; HNO3 nitric acid; H2SO4 sulfuric acid; H2O2 hydrogen peroxide');
export const SOLIDS = S('Fe sắt; Cu đồng; Al nhôm; Mg magnesium; Zn kẽm; NaCl sodium chloride; CaCO3 calcium carbonate; NaOH sodium hydroxide; CuO copper(II) oxide; Fe2O3 iron(III) oxide; MgO magnesium oxide; Al2O3 aluminium oxide; NaHCO3 sodium hydrogencarbonate; CuSO4 copper(II) sulfate; Ca(OH)2 calcium hydroxide; Na2CO3 sodium carbonate; KCl potassium chloride; CaO calcium oxide; H2O nước; C6H12O6 glucose; C12H22O11 saccharose; Al2(SO4)3 aluminium sulfate');
/** Gases at 25 °C and 1 bar. */
export const GASES = S('H2 hydrogen; O2 oxygen; N2 nitrogen; CO2 carbon dioxide; CH4 methane; NH3 ammonia; SO2 sulfur dioxide; Cl2 chlorine; CO carbon monoxide; C2H4 ethylene; C2H6 ethane; H2S hydrogen sulfide; HCl hydrogen chloride; NO nitrogen monoxide; C3H8 propane; He helium');
export const gas = (f: string) => GASES.find((x) => x.f === f)!;
export const full = (s: Sub) => `${s.name} ({${s.f}})`;

/* ---------- Pictures for the mole ---------- */
const egg = (x: number, y: number) => shape(`M${x} ${y - 11}C${x + 7} ${y - 11} ${x + 9} ${y} ${x + 9} ${y + 3}C${x + 9} ${y + 8} ${x + 5} ${y + 11} ${x} ${y + 11}C${x - 5} ${y + 11} ${x - 9} ${y + 8} ${x - 9} ${y + 3}C${x - 9} ${y} ${x - 7} ${y - 11} ${x} ${y - 11}Z`, '#f3d9b5', '#8a6236', 1.5);
export const dozenFig: Svg = svg(560, 170, 'Một chục là 10 quả trứng, một tá là 12 quả trứng, một mol là 6,022 nhân 10 mũ 23 hạt', ...[0, 1, 2].map((i) => rect(4 + i * 188, 4, 176, 116, 'l1 f0', 8)),
  ...Array.from({ length: 10 }, (_, i) => egg(36 + (i % 5) * 28, 42 + Math.floor(i / 5) * 40)), ...Array.from({ length: 12 }, (_, i) => egg(210 + (i % 6) * 28, 42 + Math.floor(i / 6) * 40)),
  ...Array.from({ length: 198 }, (_, i) => circ([392 + (i % 18) * 9 + (Math.floor(i / 18) % 2) * 4, 18 + Math.floor(i / 18) * 9], 2.6, 'f2')),
  ...([['1 chục', '10 quả'], ['1 tá', '12 quả'], ['1 mol', '6,022 × 10²³ hạt']] as const).flatMap(([a, b], i) => [text([92 + i * 188, 141], a, { size: 16 }), text([92 + i * 188, 162], b, { size: 14, cls: 'ts' })]));
/** One mole of four substances on scales. */
export const moleScales: Svg = svg(560, 176, 'Một mol carbon nặng 12 gam, một mol nước nặng 18 gam, một mol sắt nặng 56 gam, một mol đồng nặng 64 gam', ...([['C', '12 g', '#3d424d', 26], ['H₂O', '18 g', WATER, 28], ['Fe', '56 g', '#9aa3b2', 18], ['Cu', '64 g', '#c8743c', 18]] as const).map(([f, m, c, h], i) => {
  const x = 10 + i * 138; return (f === 'H₂O' ? paint(rect(x + 46, 82 - h, 34, h - 1, '', 3), c, '#444') + path(`M${x + 45} 34V78Q${x + 45} 82 ${x + 49} 82H${x + 77}Q${x + 81} 82 ${x + 81} 78V34`) : f === 'C' ? shape(`M${x + 34} 82Q${x + 62} ${82 - h * 2 + 6} ${x + 92} 82Z`, c, '#222', 1.5) : paint(rect(x + 46, 82 - h, 34, h, '', 2), c, '#444'))
    + paint(rect(x + 14, 84, 98, 7, '', 3), '#c3c9d4', '#444') + paint(rect(x + 8, 91, 110, 38, '', 6), '#6b7485', '#333') + paint(rect(x + 30, 97, 66, 25, '', 3), '#dff2d8', '#333') + paint(text([x + 63, 115], m, { size: 16, cls: '' }), '#16301a') + text([x + 63, 150], `1 mol ${f}`, { size: 15 }); }), text([280, 171], 'Khối lượng khác nhau, số hạt như nhau: 6,022 × 10²³', { size: 14, cls: 'ts' }));
export const triangleFig: Svg = svg(300, 188, 'Tam giác có m ở trên, n và M ở dưới: che đại lượng cần tìm để thấy phép tính', poly([[150, 12], [278, 172], [22, 172]] as P[], 'l1 f0'), seg([84, 95], [216, 95], 'l1'), seg([150, 95], [150, 172], 'l1'), text([150, 76], 'm', { size: 30, cls: 't2' }), text([106, 146], 'n', { size: 30, cls: 't3' }), text([194, 146], 'M', { size: 30, cls: 't4' }));
/** A pupil 150 cm tall beside a cube of 29,2 cm, drawn to scale (1,2 px for 1 cm). */
export const cubeFig: Svg = (() => {
  const [x, y, s, d] = [212, 196, 35, 13]; const man = [paint(circ([90, 30], 13, ''), '#f0c9a0', '#6b4a2c'), shape('M77 27Q78 13 91 14Q104 15 103 28Q96 20 77 27Z', '#33291f'), paint(rect(74, 45, 32, 62, '', 8), '#2f6fd6', '#1c3f80'), paint(rect(63, 48, 10, 54, '', 5), '#f0c9a0', '#6b4a2c'), paint(rect(107, 48, 10, 54, '', 5), '#f0c9a0', '#6b4a2c'), paint(rect(75, 104, 14, 88, '', 4), '#3b4354', '#20242e'), paint(rect(91, 104, 14, 88, '', 4), '#3b4354', '#20242e')];
  return svg(490, 226, 'Khối lập phương cạnh khoảng 29 cm chứa 24,79 lít khí, đặt cạnh một học sinh cao 1,5 m', seg([20, y], [470, y], 'l1'), ...man, seg([40, 16], [40, y], 'soft'), seg([35, 16], [45, 16], 'soft'), text([34, 112], '1,5 m', { size: 12, at: 'end', cls: 'ts' }),
    poly([[x, y - s], [x + s, y - s], [x + s, y], [x, y]] as P[], 'l2 p2'), poly([[x, y - s], [x + d, y - s - d], [x + s + d, y - s - d], [x + s, y - s]] as P[], 'l2 p2'), poly([[x + s, y - s], [x + s + d, y - s - d], [x + s + d, y - d], [x + s, y]] as P[], 'l2 p2'), text([x + s / 2, y + 20], '29 cm', { size: 14, cls: 't2' }), text([x + 66, y - 32], '1 mol khí bất kì', { size: 15, at: 'start' }), text([x + 66, y - 12], '24,79 lít ở 25 °C, 1 bar', { size: 15, at: 'start' }));
})();
export const sameVolume: Svg = svg(540, 178, 'Ba bình cùng thể tích 24,79 lít chứa hydrogen, oxygen, carbon dioxide: cùng số phân tử, khối lượng 2 gam, 32 gam, 44 gam', ...([['H₂', '2 g', 'l2', 3], ['O₂', '32 g', 'l3', 4.5], ['CO₂', '44 g', 'l4', 5.5]] as const).map(([f, m, c, r], i) => {
  const x = 12 + i * 178; const spots: P[] = [[24, 24], [58, 16], [98, 30], [136, 20], [38, 54], [80, 58], [122, 52], [22, 84], [60, 88], [104, 82], [138, 90]];
  return rect(x, 4, 160, 106, 'l1 f0', 10) + spots.map(([a, b]) => circ([x + a, b + 4], r, c.replace('l', 'f'))).join('') + text([x + 80, 132], `24,79 L khí ${f}`, { size: 15 }) + text([x + 80, 153], `nặng ${m}`, { size: 15, cls: c.replace('l', 't') }); }), text([270, 174], 'Cùng nhiệt độ, áp suất: thể tích bằng nhau thì số phân tử bằng nhau', { size: 13, cls: 'ts' }));
/** Thin balloons in still air. */
export const balloons: Svg = svg(540, 236, 'Bóng chứa hydrogen và methane bay lên, bóng chứa oxygen và carbon dioxide chìm xuống trong không khí', rect(2, 2, 536, 206, 'soft p2', 8), seg([4, 106], [536, 106], 'soft dash'), text([530, 100], 'không khí: 29 g/mol', { size: 13, at: 'end', cls: 'ts' }),
  ...([['H₂', 'd = 0,07', 60, 48, 1], ['CH₄', 'd = 0,55', 212, 64, 1], ['O₂', 'd = 1,10', 300, 142, 0], ['CO₂', 'd = 1,52', 444, 160, 0]] as const).map(([f, d, x, y, up]) => paint(circ([x, y], 26, ''), up ? '#ffd9a8' : '#c9dcff', '#444') + shape(`M${x - 4} ${y + 31}L${x} ${y + 25}L${x + 4} ${y + 31}Z`, '#444') + paint(text([x, y + 6], f, { size: 16, cls: '' }), '#222') + text([x + 33, y + 6], d, { size: 13, at: 'start' }) + (up ? arrow([x - 38, y + 14], [x - 38, y - 18], 'l3', 8) : arrow([x - 38, y - 18], [x - 38, y + 14], 'l2', 8))), text([270, 228], 'd là tỉ khối so với không khí (coi vỏ bóng rất nhẹ)', { size: 13, cls: 'ts' }));

/** A jar being filled through a tube. `up`: the mouth looks up. `deep`: the tube reaches the far end. */
export function jarFig(up: boolean, deep: boolean, note = false): Svg {
  const [x, w, t, b] = [104, 62, 22, 126]; const c = x + w / 2; const end = up ? (deep ? b - 14 : t + 12) : (deep ? t + 14 : b - 12); const alt = `Bình đặt ${up ? 'ngửa' : 'úp'}, đầu ống dẫn khí ở ${deep ? (up ? 'gần đáy bình' : 'gần đáy bình, phía trên') : 'ngay miệng bình'}`;
  const jar = up ? path(`M${x - 5} ${t}H${x}V${b - 8}Q${x} ${b} ${x + 8} ${b}H${x + w - 8}Q${x + w} ${b} ${x + w} ${b - 8}V${t}H${x + w + 5}`) : path(`M${x - 5} ${b}H${x}V${t + 8}Q${x} ${t} ${x + 8} ${t}H${x + w - 8}Q${x + w} ${t} ${x + w} ${t + 8}V${b}H${x + w + 5}`);
  const tube = up ? `M14 9H${c}V${end}` : `M14 141H${c}V${end}`; const out = up ? [arrow([x + w - 10, t + 24], [x + w - 10, 2], 'l5', 7)] : [arrow([x + w - 10, b - 24], [x + w - 10, 148], 'l5', 7)];
  return svg(note ? 230 : 220, note ? 176 : 150, alt, jar, `<path d="${tube}" style="fill:none;stroke-width:5" class="l2"/>`, arrow(up ? [30, 24] : [30, 126], up ? [62, 24] : [62, 126], 'l2', 8), text([46, up ? 42 : 116], 'khí', { size: 14, cls: 't2' }), ...out, text([x + w + 8, up ? 40 : 122], 'không', { size: 12, at: 'start', cls: 't5' }), text([x + w + 8, up ? 54 : 136], 'khí ra', { size: 12, at: 'start', cls: 't5' }), note ? text([115, 170], up ? 'Ngửa bình: khí nặng hơn' : 'Úp bình: khí nhẹ hơn', { size: 14 }) : '');
}
/** Both ways side by side. */
export const twoJars: Svg = svg(480, 180, 'Khí nặng hơn không khí thì để ngửa bình, khí nhẹ hơn không khí thì úp bình', ...[true, false].map((u, i) => at(i * 244, 0, 1, jarFig(u, true, true).replace(/^<svg[^>]*>|<\/svg>$/g, ''))));
export const waterJar: Svg = svg(260, 170, 'Thu khí bằng cách đẩy nước: bình đầy nước úp ngược trong chậu nước, khí đi vào đẩy nước ra', paint(rect(62, 86, 186, 70, '', 4), WATER), path('M60 74V150Q60 158 68 158H242Q250 158 250 150V74'), paint(rect(152, 60, 50, 70, '', 0), WATER), path('M150 132V30Q150 20 160 20H194Q204 20 204 30V132'), seg([152, 60], [202, 60], 'l2'), '<path d="M10 40H82V146H176V136" style="fill:none;stroke-width:5" class="l2"/>', ...([[176, 120], [171, 104], [180, 90], [174, 76]] as P[]).map((p) => circ(p, 3.5, 'l2 f0')), text([177, 46], 'khí', { size: 13, cls: 't2' }), text([24, 30], 'khí', { size: 13, cls: 't2' }), paint(text([118, 116], 'nước', { size: 13, cls: '' }), '#123a63'));
const node = (x: number, y: number, r: number, a: string, b: string, c: string) => circ([x, y], r, `l${c} p${c}`) + text([x, y + 1], a, { size: 21, cls: `t${c}` }) + text([x, y + 19], b, { size: 12 });
/** Everything passes through the amount in moles. */
export const starFig: Svg = svg(560, 258, 'Số mol n ở giữa, đổi qua lại với khối lượng m, thể tích khí V và số hạt N', node(280, 76, 40, 'n', 'mol', '3'), node(56, 76, 40, 'm', 'gam', '2'), node(504, 76, 40, 'V', 'lít khí (đkc)', '4'), node(280, 212, 38, 'N', 'số hạt', '5'),
  arrow([234, 62], [102, 62], 'l1'), text([168, 52], 'm = n × M', { size: 15 }), arrow([102, 90], [234, 90], 'l1'), text([168, 112], 'n = m : M', { size: 15 }), arrow([326, 62], [458, 62], 'l1'), text([392, 52], 'V = n × 24,79', { size: 15 }), arrow([458, 90], [326, 90], 'l1'), text([392, 112], 'n = V : 24,79', { size: 15 }), arrow([270, 118], [270, 172], 'l1'), text([260, 150], 'N = n × 6,022 × 10²³', { size: 14, at: 'end' }), arrow([290, 172], [290, 118], 'l1'), text([300, 150], 'n = N : (6,022 × 10²³)', { size: 14, at: 'start' }));

/* ---------- Pictures for sums from equations ---------- */
const card = (x: number, y: number, w: number, t: string, c: string) => rect(x, y, w, 40, `l${c} p${c}`, 8) + text([x + w / 2, y + 26], t, { size: 16 });
export const roadFig: Svg = svg(560, 178, 'Từ khối lượng hoặc thể tích chất A đổi ra mol A, nhân tỉ lệ hệ số được mol B, rồi đổi ra khối lượng hoặc thể tích chất B', card(4, 10, 96, 'gam A', '2'), card(4, 126, 96, 'lít khí A', '2'), card(170, 68, 80, 'mol A', '3'), card(322, 68, 80, 'mol B', '3'), card(460, 10, 96, 'gam B', '4'), card(460, 126, 96, 'lít khí B', '4'),
  arrow([102, 34], [172, 66]), text([146, 38], ': M', { size: 15, at: 'start' }), arrow([102, 142], [172, 110]), text([146, 148], ': 24,79', { size: 15, at: 'start' }), arrow([252, 88], [320, 88], 'l3'), text([286, 78], '× b/a', { size: 16, cls: 't3' }), arrow([400, 66], [458, 34]), text([416, 38], '× M', { size: 15, at: 'end' }), arrow([400, 110], [458, 142]), text([420, 148], '× 24,79', { size: 15, at: 'end' }), text([286, 172], 'aA → bB', { size: 14, cls: 'ts' }));
const slice = (x: number, y: number) => shape(`M${x + 3} ${y + 12}Q${x - 2} ${y} ${x + 11} ${y}H${x + 27}Q${x + 40} ${y} ${x + 35} ${y + 12}V${y + 30}Q${x + 35} ${y + 33} ${x + 32} ${y + 33}H${x + 6}Q${x + 3} ${y + 33} ${x + 3} ${y + 30}Z`, '#eec48c', '#8a5a24', 2);
const ham = (x: number, y: number) => shape(`M${x + 4} ${y + 18}C${x} ${y + 4} ${x + 14} ${y} ${x + 22} ${y + 3}C${x + 36} ${y + 5} ${x + 38} ${y + 20} ${x + 28} ${y + 26}C${x + 18} ${y + 32} ${x + 7} ${y + 30} ${x + 4} ${y + 18}Z`, '#ef9aa6', '#a8404f', 2);
export const breadFig = (bread: number, meat: number): Svg => svg(Math.max(Math.max(bread, meat) * 44 + 12, 340), 124, `${bread} lát bánh mì và ${meat} miếng chả`, ...Array.from({ length: bread }, (_, i) => slice(8 + i * 44, 8)), ...Array.from({ length: meat }, (_, i) => ham(8 + i * 44, 52)), text([8, 112], '2 lát bánh + 1 miếng chả → 1 bánh kẹp', { size: 14, at: 'start' }));
/** The amount from the equation and the amount really obtained. */
export const yieldFig = (H: number, top: string, low: string): Svg => svg(500, 126, `Thanh lí thuyết dài 100 phần trăm, thanh thực tế dài ${H} phần trăm`, text([4, 34], 'Lí thuyết', { size: 14, at: 'start' }), rect(92, 14, 340, 30, 'l2 p2', 4), text([262, 34], top, { size: 14 }), text([440, 34], '100%', { size: 14, at: 'start' }), text([4, 84], 'Thực tế', { size: 14, at: 'start' }), rect(92, 64, 340, 30, 'soft dash', 4), rect(92, 64, 3.4 * H, 30, 'l4 p4', 4), text([92 + 1.7 * H, 84], low, { size: 14 }), text([440, 84], `${H}%`, { size: 14, at: 'start' }), text([262, 118], 'Phần trống: chất chưa phản ứng hoặc bị hao hụt', { size: 13, cls: 'ts' }));
