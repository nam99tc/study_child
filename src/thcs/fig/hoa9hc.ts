/** Shared by H9.3 and H9.4: organic molecules drawn from a carbon frame, reaction arrows with conditions, pictures for fuels, alcohol and vinegar. */
import { arrow, circ, path, rect, seg, svg, text, type P } from './base';
import { at, beaker, flame, paint, shape, WATER } from './hoa6a';
import { atoms, mass, molecule, rx, type Rx } from './hoa8a';
import { n, round } from '../kit';
import type { Blank, Rand, Rich, Svg } from '../types';

/* ---------- Numbers ---------- */
const AR: Record<string, number> = { H: 1, C: 12, O: 16, N: 14, Na: 23, Mg: 24, Ca: 40, Cu: 64, Zn: 65, Br: 80, Cl: 35.5, K: 39 };
export const M = (f: string) => mass(f);
export const given = (...fs: string[]) => `Cho ${[...new Set(fs.flatMap((f) => Object.keys(atoms(f))))].map((e) => `${e} = ${n(AR[e])}`).join('; ')}.`;
export const VM = 24.79;
export const r4 = (x: number) => round(x, 4);
export const m4 = (x: number) => n(r4(x));
export const m2 = (x: number) => n(round(x, 2));
/** "= 3,2" or "\\approx 3,33": two decimals, for use inside $ $. */
export const eq2 = (x: number) => (Math.abs(x - round(x, 2)) < 1e-7 ? `= ${m2(x)}` : `\\approx ${m2(x)}`);
export const num = (label: Rich, x: number, unit = '', tol = Math.max(0.01, Math.abs(x) * 0.01)): Blank => ({ label, answer: r4(x), tol, ...(unit ? { unit } : {}) });
export const chemBox = (label: Rich, f: string, ...accept: string[]): Blank => ({ label, answer: f, type: 'chem', ...(accept.length ? { accept } : {}) });
/** Remarks for wrong numbers; those too near the right one are dropped. */
export const slip = (right: number, ...xs: [number, Rich][]): { slips?: Record<string, Rich> } => {
  const out = xs.filter(([v]) => Number.isFinite(v) && v > 0 && Math.abs(v - right) > Math.max(0.025, right * 0.025)).map(([v, say]) => [String(r4(v)), say] as const);
  return out.length ? { slips: Object.fromEntries(out) } : {};
};
export const NOT224 = 'Em đã dùng 22,4. Ở 25 °C và 1 bar, 1 mol khí chiếm 24,79 lít.';
/** The mole of a weighed substance or of a gas, written out. */
export const molOf = (f: string, m: number) => `$n_{\\ce{${f}}} = \\frac{${m4(m)}}{${n(M(f))}} = ${m4(m / M(f))}$ mol`;
export const molV = (f: string, V: number) => `$n_{\\ce{${f}}} = \\frac{${m4(V)}}{24,79} = ${m4(V / VM)}$ mol`;

/* ---------- Equations ---------- */
export const ACID = 'H2SO4\\text{ đặc}, t^o';
/** A reaction that can go back: the arrow becomes a double one. */
export const back = (x: Rx): Rx => ({ ...x, to: x.to.replace('->', '<=>'), bare: x.bare.replace('->', '<=>'), eq: x.eq.replace('->', '<=>') });
/** CnH(2n+2) or CnH2n and how it burns. */
export const alkane = (k: number) => `C${k === 1 ? '' : k}H${2 * k + 2}`;
export const alkene = (k: number) => `C${k}H${2 * k}`;
export const burn = (f: string): Rx => {
  const a = atoms(f); const [c, h, o] = [a.C, a.H, a.O ?? 0]; const four = 4 * c + h - 2 * o; const m = four % 4 === 0 ? 1 : four % 2 === 0 ? 2 : 4; const w = (k: number) => (k === 1 ? '' : k);
  return rx(`${w(m)}${f} + ${w((m * four) / 4)}O2 -> ${w(m * c)}CO2 + ${w((m * h) / 2)}H2O`, 't^o');
};
export const BR = rx('CH2=CH2 + Br2 -> CH2Br-CH2Br');
export const HYD = rx('C2H4 + H2O -> C2H5OH', 'acid, t^o');
export const PE = '{nCH2=CH2 ->[t^o, p, xt] (-CH2-CH2-)_n}';
export const NA = rx('2C2H5OH + 2Na -> 2C2H5ONa + H2');
export const NAW = rx('2Na + 2H2O -> 2NaOH + H2');
export const NAAC = rx('2CH3COOH + 2Na -> 2CH3COONa + H2');
export const EST = back(rx('CH3COOH + C2H5OH -> CH3COOC2H5 + H2O', ACID));
export const VIN = rx('C2H5OH + O2 -> CH3COOH + H2O', '\\text{men giấm}');
export const WINE = rx('C6H12O6 -> 2C2H5OH + 2CO2', '\\text{men rượu}');
export const STARCH = '{(C6H10O5)_n + nH2O ->[acid, t^o] nC6H12O6}';

/* ---------- Structures ---------- */
export type Chain = 'mạch không nhánh' | 'mạch có nhánh' | 'mạch vòng';
export interface Struct { f: string; name: string; short: string; chain: Chain; c: [string, number, number][]; b: [number, number, number][]; h?: Record<number, number> }
const VAL: Record<string, number> = { C: 4, O: 2, N: 3, Cl: 1, Br: 1 };
/** A straight row of atoms: "C=CCO", with Cl as "X", Br as "Y". */
export function row(s: string): Pick<Struct, 'c' | 'b'> {
  const c: Struct['c'] = []; const b: Struct['b'] = []; let o = 1;
  for (const ch of s) { if (ch === '=') { o = 2; continue; } c.push([ch === 'X' ? 'Cl' : ch === 'Y' ? 'Br' : ch, c.length, 0]); if (c.length > 1) b.push([c.length - 2, c.length - 1, o]); o = 1; }
  return { c, b };
}
const plus = (s: Pick<Struct, 'c' | 'b'>, ...more: [atom: string, on: number, dy: number, order?: number][]): Pick<Struct, 'c' | 'b'> => { const c = [...s.c]; const b = [...s.b]; for (const [a, on, dy, o] of more) { b.push([on, c.length, o ?? 1]); c.push([a, c[on][1], c[on][2] + dy]); } return { c, b }; };
const S = (f: string, name: string, short: string, chain: Chain, g: Pick<Struct, 'c' | 'b'>): Struct => ({ f, name, short, chain, ...g });
const [L, B] = ['mạch không nhánh', 'mạch có nhánh'] as const;
export const STR: Struct[] = [
  S('CH4', 'methane', 'CH4', L, row('C')), S('C2H6', 'ethane', 'CH3-CH3', L, row('CC')), S('C3H8', 'propane', 'CH3-CH2-CH3', L, row('CCC')), S('C4H10', 'butane', 'CH3-CH2-CH2-CH3', L, row('CCCC')),
  S('C4H10', 'isobutane', 'CH3-CH(CH3)-CH3', B, plus(row('CCC'), ['C', 1, 1])), S('C5H12', 'pentane', 'CH3-CH2-CH2-CH2-CH3', L, row('CCCCC')), S('C5H12', 'isopentane', 'CH3-CH(CH3)-CH2-CH3', B, plus(row('CCCC'), ['C', 1, 1])), S('C5H12', 'neopentane', 'CH3-C(CH3)2-CH3', B, plus(row('CCC'), ['C', 1, 1], ['C', 1, -1])),
  S('C2H4', 'ethylene', 'CH2=CH2', L, row('C=C')), S('C3H6', 'propylene', 'CH2=CH-CH3', L, row('C=CC')), S('C4H8', 'but-1-ene', 'CH2=CH-CH2-CH3', L, row('C=CCC')), S('C4H8', 'but-2-ene', 'CH3-CH=CH-CH3', L, row('CC=CC')), S('C4H8', 'isobutylene', 'CH2=C(CH3)-CH3', B, plus(row('C=CC'), ['C', 1, 1])),
  S('C2H6O', 'ethylic alcohol', 'CH3-CH2-OH', L, row('CCO')), S('C2H6O', 'dimethyl ether', 'CH3-O-CH3', L, row('COC')), S('CH4O', 'methanol', 'CH3-OH', L, row('CO')), S('C3H8O', 'propan-1-ol', 'CH3-CH2-CH2-OH', L, row('CCCO')), S('C3H8O', 'propan-2-ol', 'CH3-CH(OH)-CH3', L, plus(row('CCC'), ['O', 1, 1])), S('C3H8O', 'ethyl methyl ether', 'CH3-CH2-O-CH3', L, row('CCOC')),
  S('C2H4O2', 'acetic acid', 'CH3-COOH', L, plus(row('CCO'), ['O', 1, -1, 2])), S('C2H5Cl', 'chloroethane', 'CH3-CH2-Cl', L, row('CCX')), S('C2H4Br2', '1,2-dibromoethane', 'CH2Br-CH2Br', L, row('YCCY')),
];
export const str = (name: string) => STR.find((s) => s.name === name)!;
const GRID = 56; const REACH = 34;
/** Places of the hydrogen atoms: away from the frame first. */
function hydrogens(s: Struct): [on: number, p: P][] {
  const out: [number, P][] = [];
  s.c.forEach(([e, x, y], i) => {
    const mine = s.b.filter((b) => b[0] === i || b[1] === i); const k = s.h?.[i] ?? VAL[e] - mine.reduce((t, b) => t + b[2], 0); if (k <= 0) return;
    const used = mine.map((b) => { const o = s.c[b[0] === i ? b[1] : b[0]]; return [o[1] - x, o[2] - y] as P; });
    const flat = mine.length === 1 && mine[0][2] === 2 && k === 2; const [ux, uy] = used[0] ?? [-1, 0];
    const dirs: P[] = flat ? [[-ux * 0.55 - uy * 0.85, -uy * 0.55 - ux * 0.85], [-ux * 0.55 + uy * 0.85, -uy * 0.55 + ux * 0.85]] : ([[-ux, -uy], [0, -1], [0, 1], [1, 0], [-1, 0]] as P[]).filter((d, j, l) => !used.some((u) => u[0] === d[0] && u[1] === d[1]) && l.findIndex((q) => q[0] === d[0] && q[1] === d[1]) === j);
    [...dirs, [0.72, -0.72] as P, [-0.72, -0.72] as P].slice(0, k).forEach((d) => out.push([i, [x * GRID + d[0] * REACH, y * GRID + d[1] * REACH]]));
  });
  return out;
}
interface Drawn { w: number; h: number; body: string }
/** Letters and lines, or balls and sticks. `mark`: atoms standing on a coloured patch. */
export function plan(s: Struct, o: { balls?: boolean; mark?: number[] } = {}): Drawn {
  const hs = hydrogens(s); const heavy = s.c.map(([, x, y]) => [x * GRID, y * GRID] as P); const all = [...heavy, ...hs.map((h) => h[1])]; const pad = 17;
  const [x0, y0] = [Math.min(...all.map((p) => p[0])) - pad, Math.min(...all.map((p) => p[1])) - pad]; const [w, h] = [Math.max(...all.map((p) => p[0])) - x0 + pad, Math.max(...all.map((p) => p[1])) - y0 + pad];
  const put = (p: P): P => [p[0] - x0, p[1] - y0]; const gap = o.balls ? 0 : 10;
  const bond = (a: P, b: P, k: number) => { const [p, q] = [put(a), put(b)]; const d = Math.hypot(q[0] - p[0], q[1] - p[1]); const [ux, uy] = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; return (k === 1 ? [0] : [-3.2, 3.2]).map((t) => seg([p[0] + ux * gap - uy * t, p[1] + uy * gap + ux * t], [q[0] - ux * gap - uy * t, q[1] - uy * gap + ux * t], o.balls ? 'l1 thick' : 'l1')).join(''); };
  const letter = (e: string, p: P) => { const [x, y] = put(p); return o.balls ? molecule(e, x, y) : text([x, y + 5.5], e, { size: e === 'H' ? 15 : 16, cls: e === 'H' ? 't1' : e === 'C' ? 't2' : 't3' }); };
  let patch = ''; if (o.mark?.length) { const ps = [...o.mark.map((i) => heavy[i]), ...hs.filter((x) => o.mark!.includes(x[0])).map((x) => x[1])].map(put); const [a, b] = [Math.min(...ps.map((p) => p[0])) - 13, Math.min(...ps.map((p) => p[1])) - 13]; patch = rect(a, b, Math.max(...ps.map((p) => p[0])) + 13 - a, Math.max(...ps.map((p) => p[1])) + 13 - b, 'soft p5', 8); }
  return { w, h, body: patch + s.b.map(([i, j, k]) => bond(heavy[i], heavy[j], k)).join('') + hs.map(([i, p]) => bond(heavy[i], p, 1)).join('') + s.c.map((c, i) => letter(c[0], heavy[i])).join('') + hs.map((h2) => letter('H', h2[1])).join('') };
}
const say = (s: Struct) => { const k: Record<string, number> = {}; hydrogens(s).forEach(([i]) => { k[i] = (k[i] ?? 0) + 1; }); return `Công thức cấu tạo đầy đủ: ${s.c.map(([e], i) => `${e} số ${i + 1} gắn ${k[i] ?? 0} H`).join(', ')}; ${s.b.map(([i, j, o]) => `${i + 1} nối ${j + 1} bằng liên kết ${o === 1 ? 'đơn' : 'đôi'}`).join(', ')}`; };
export const full = (s: Struct, o: { balls?: boolean; mark?: number[] } = {}): Svg => { const d = plan(s, o); return svg(Math.ceil(d.w), Math.ceil(d.h), say(s), d.body); };
/** Several drawings in a line with words below. */
export function side(list: [d: Drawn, note: string, sub?: string][], alt: string, gap = 30): Svg {
  const H = Math.max(...list.map((x) => x[0].h)); let x = 6; const out: string[] = []; const two = list.some((q) => q[2]);
  for (const [d, note, sub] of list) { const w = Math.max(d.w, note.length * 8, (sub?.length ?? 0) * 7.2); out.push(at(x + (w - d.w) / 2, (H - d.h) / 2, 1, d.body), text([x + w / 2, H + 20], note, { size: 15 }), ...(sub ? [text([x + w / 2, H + 39], sub, { size: 13, cls: 'ts' })] : [])); x += w + gap; }
  return svg(Math.ceil(x - gap + 6), Math.ceil(H + (two ? 46 : 28)), alt, ...out);
}
const sub = (k: number) => (k === 1 ? '' : '₀₁₂₃₄₅₆₇₈₉'[k]);
/** Groups such as CH₃, CH₂ on a grid, for chains drawn straight or bent. */
export function groups(c: [string, number, number][], b: [number, number][]): Drawn {
  const [gx, gy] = [62, 46]; const deg = c.map((_, i) => b.filter((q) => q.includes(i)).length); const lab = c.map(([e], i) => { const h = VAL[e] - deg[i]; return e + (h ? `H${sub(h)}` : ''); });
  const x0 = Math.min(...c.map((q) => q[1])); const y0 = Math.min(...c.map((q) => q[2])); const pt = (i: number): P => [26 + (c[i][1] - x0) * gx, 20 + (c[i][2] - y0) * gy];
  const line = ([i, j]: [number, number]) => { const [p, q] = [pt(i), pt(j)]; const flat = p[1] === q[1]; const s = Math.sign(flat ? q[0] - p[0] : q[1] - p[1]); return flat ? seg([p[0] + s * 19, p[1]], [q[0] - s * 19, q[1]]) : seg([p[0], p[1] + s * 11], [q[0], q[1] - s * 11]); };
  return { w: 52 + (Math.max(...c.map((q) => q[1])) - x0) * gx, h: 40 + (Math.max(...c.map((q) => q[2])) - y0) * gy, body: b.map(line).join('') + c.map((_, i) => text([pt(i)[0], pt(i)[1] + 5.5], lab[i], { size: 16, cls: c[i][0] === 'C' ? 't2' : 't3' })).join('') };
}
/** The same molecule laid on the grid at random: `order` of atoms, `links` between them. */
export function lay(r: Rand, order: string[], links: [number, number][]): Drawn {
  const D: P[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (;;) {
    const p: P[] = [[0, 0]]; let ok = true;
    for (let i = 1; i < order.length && ok; i++) {
      const on = links.find((l) => l[1] === i)![0]; const free = r.mix(D).map((d) => [p[on][0] + d[0], p[on][1] + d[1]] as P).find((q) => p.every((z, j) => { const far = Math.abs(z[0] - q[0]) + Math.abs(z[1] - q[1]); return j === on ? far === 1 : far > 1; }));
      if (free) p.push(free); else ok = false;
    }
    if (ok) return groups(order.map((e, i) => [e, p[i][0], p[i][1]]), links);
  }
}
/** A ring of CH₂ groups. */
export const ring = (k: number): Drawn => {
  const R = k < 5 ? 44 : 56; const c: P = [R + 26, R + 18]; const p = Array.from({ length: k }, (_, i) => { const u = -Math.PI / 2 + ((i + (k === 4 ? 0.5 : 0)) * 2 * Math.PI) / k; return [c[0] + R * Math.cos(u), c[1] + R * Math.sin(u)] as P; });
  return { w: 2 * R + 52, h: 2 * R + 36, body: p.map((a, i) => { const b = p[(i + 1) % k]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; const g = 12 + 8 * Math.abs(u); return seg([a[0] + u * g, a[1] + v * g], [b[0] - u * g, b[1] - v * g]); }).join('') + p.map((a) => text([a[0], a[1] + 5.5], 'CH₂', { size: 16, cls: 't2' })).join('') };
};
export const chainsFig: Svg = side([[groups([['C', 0, 0], ['C', 1, 0], ['C', 2, 0], ['C', 3, 0]], [[0, 1], [1, 2], [2, 3]]), 'Mạch không nhánh'], [groups([['C', 0, 0], ['C', 1, 0], ['C', 2, 0], ['C', 1, 1]], [[0, 1], [1, 2], [1, 3]]), 'Mạch có nhánh'], [ring(4), 'Mạch vòng']], 'Ba kiểu mạch carbon: mạch không nhánh gồm bốn C nối tiếp, mạch có nhánh có một C gắn vào giữa, mạch vòng gồm bốn C nối thành vòng');

/* ---------- Boxes and arrows ---------- */
const boxW = (t: string) => Math.max(56, t.length * 8.3 + 18);
/** A chain of boxes: names, and what stands on each arrow. */
export function flow(names: string[], on: string[], alt: string, cls: string[] = []): Svg {
  let x = 4; const out: string[] = []; names.forEach((t, i) => { const w = boxW(t); out.push(rect(x, 24, w, 36, `l1 ${cls[i] ?? 'p2'}`, 8), text([x + w / 2, 47], t, { size: 15 })); x += w; if (i < on.length) { const a = Math.max(46, on[i].length * 6.6 + 16); out.push(arrow([x + 4, 42], [x + a - 4, 42]), text([x + a / 2, 32], on[i], { size: 12, cls: 'ts' })); x += a; } });
  return svg(Math.ceil(x + 4), 66, alt, ...out);
}
const node = (x: number, y: number, w: number, lines: string[], cls: string) => rect(x, y, w, 12 + lines.length * 20, `l1 ${cls}`, 8) + lines.map((t, i) => text([x + w / 2, y + 21 + i * 20], t, { size: i ? 13 : 15, cls: i ? 'ts' : 't1' })).join('');
export const treeFig: Svg = svg(520, 212, 'Hợp chất của carbon chia thành hợp chất hữu cơ và một số chất vô cơ như CO, CO2, muối carbonate. Hợp chất hữu cơ chia thành hydrocarbon chỉ có C, H và dẫn xuất của hydrocarbon có thêm O, N, Cl',
  node(160, 4, 200, ['Hợp chất của carbon'], 'f0'), arrow([220, 36], [160, 66]), arrow([320, 36], [410, 66]), node(50, 68, 200, ['Hợp chất hữu cơ'], 'p2'), node(308, 68, 208, ['Vô cơ (ngoại lệ)', 'CO, CO₂, muối carbonate...'], 'p3'), arrow([110, 100], [76, 132]), arrow([190, 100], [240, 132]), node(4, 134, 146, ['Hydrocarbon', 'chỉ có C và H', 'CH₄, C₂H₄, C₄H₁₀'], 'p4'), node(166, 134, 196, ['Dẫn xuất', 'có thêm O, N, Cl...', 'C₂H₆O, CH₃Cl, C₆H₁₂O₆'], 'p5'));
export const mapFig: Svg = svg(560, 214, 'Sơ đồ chuyển hóa: tinh bột thành glucose, glucose thành ethylic alcohol, ethylene cộng nước thành ethylic alcohol, ethylic alcohol thành acetic acid nhờ men giấm, acetic acid và ethylic alcohol tạo ethyl acetate, ethylene trùng hợp thành polyethylene',
  node(4, 8, 104, ['Tinh bột'], 'f0'), arrow([112, 24], [184, 24]), text([148, 16], 'acid, t°', { size: 12, cls: 'ts' }), node(188, 8, 104, ['Glucose'], 'f0'), arrow([240, 42], [240, 88]), text([248, 70], 'men rượu', { size: 12, at: 'start', cls: 'ts' }),
  node(4, 90, 104, ['Ethylene'], 'p4'), arrow([112, 106], [170, 106]), text([141, 98], '+ H₂O', { size: 12, cls: 'ts' }), node(174, 90, 132, ['Ethylic alcohol'], 'p2'), arrow([310, 106], [392, 106]), text([351, 98], 'men giấm', { size: 12, cls: 'ts' }), node(396, 90, 118, ['Acetic acid'], 'p3'),
  arrow([56, 124], [56, 172]), text([64, 152], 'trùng hợp', { size: 12, at: 'start', cls: 'ts' }), node(4, 174, 104, ['PE'], 'f0'), arrow([250, 124], [318, 172], 'l1'), arrow([440, 124], [380, 172], 'l1'), node(276, 174, 144, ['Ethyl acetate'], 'p5'), text([428, 196], 'H₂SO₄ đặc, t°', { size: 12, at: 'start', cls: 'ts' }));

/* ---------- Bromine, plastic ---------- */
export const BROWN = '#e59a3c'; const CLEAR = '#eef4f7';
const tube = (x: number, y: number, color: string) => paint(rect(x + 2, y + 44, 40, 64, ''), color) + shape(`M${x + 2} ${y + 107}Q${x + 2} ${y + 126} ${x + 22} ${y + 126}Q${x + 42} ${y + 126} ${x + 42} ${y + 107}Z`, color) + path(`M${x - 5} ${y}L${x} ${y + 5}L${x} ${y + 106}Q${x} ${y + 128} ${x + 22} ${y + 128}Q${x + 44} ${y + 128} ${x + 44} ${y + 106}L${x + 44} ${y + 5}L${x + 49} ${y}`, 'l1');
const feed = (x: number, y: number, gas: string) => path(`M${x - 46} ${y - 12}L${x + 22} ${y - 12}L${x + 22} ${y + 106}`, 'l2 thick') + [[14, 98], [31, 90], [12, 78], [32, 66]].map(([a, b]) => circ([x + a, y + b], 3, 'l2')).join('') + text([x - 20, y - 20], gas, { size: 15, cls: 't2' });
export const bromFig = (a = 'CH₄', b = 'C₂H₄', after: [boolean, boolean] = [false, true]): Svg => svg(470, 210, `Ba ống nghiệm đựng nước bromine: ống đối chứng màu da cam; ống sục khí ${a} ${after[0] ? 'mất màu' : 'vẫn màu da cam'}; ống sục khí ${b} ${after[1] ? 'mất màu' : 'vẫn màu da cam'}`,
  tube(40, 40, BROWN), tube(208, 40, after[0] ? CLEAR : BROWN), feed(208, 40, a), tube(376, 40, after[1] ? CLEAR : BROWN), feed(376, 40, b), text([62, 190], 'nước bromine', { size: 14 }), ...([[230, after[0]], [398, after[1]]] as const).map(([x, y]) => text([x, 190], y ? 'mất màu' : 'không đổi màu', { size: 14 })));
export const polyFig: Svg = (() => {
  const g = (x: number, y: number, open: boolean) => [0, 1].map((i) => text([x + i * 62, y], 'CH₂', { size: 16, cls: 't2' })).join('') + (open ? seg([x + 19, y - 6], [x + 43, y - 6]) + seg([x - 40, y - 6], [x - 19, y - 6], 'l3') + seg([x + 81, y - 6], [x + 102, y - 6], 'l3') : seg([x + 19, y - 9], [x + 43, y - 9]) + seg([x + 19, y - 3], [x + 43, y - 3], 'l3'));
  return svg(500, 128, 'Trên: ba phân tử ethylene có liên kết đôi. Dưới: liên kết đôi mở ra, các phân tử nối thành mạch dài chỉ còn liên kết đơn', ...[56, 212, 368].map((x) => g(x, 26, false)), arrow([242, 40], [242, 72]), text([254, 61], 't°, p, xúc tác', { size: 13, at: 'start', cls: 'ts' }), ...[92, 215, 338].map((x) => g(x, 96, true)), text([250, 122], 'mạch polyethylene (PE) chỉ còn liên kết đơn', { size: 13, cls: 'ts' }));
})();

/* ---------- Fuels ---------- */
export const CUTS: [name: string, boil: string, use: string][] = [['khí đốt (gas)', 'dưới 40 °C', 'đun nấu'], ['xăng', '40–180 °C', 'xe máy, ô tô'], ['dầu hỏa', '180–250 °C', 'thắp sáng, máy bay'], ['dầu diesel', '250–350 °C', 'xe tải, máy cày'], ['nhựa đường', 'trên 350 °C', 'rải đường']];
export const towerFig = (hide = false): Svg => svg(470, 300, hide ? 'Tháp chưng cất dầu mỏ, các sản phẩm lấy ra từ trên xuống ghi bằng chữ A, B, C, D, E' : `Tháp chưng cất dầu mỏ, từ trên xuống: ${CUTS.map((c) => `${c[0]} ${c[1]}`).join(', ')}`,
  paint(rect(150, 26, 96, 240, 'l1', 16), '#dfe6ef', '#444'), ...CUTS.map(([name, boil], i) => { const y = 50 + i * 48; return seg([152, y + 16], [226, y + 16], 'soft') + arrow([246, y], [286, y], 'l5') + text([294, y + (hide ? 6 : 0)], hide ? 'ABCDE'[i] : name, { size: hide ? 18 : 15, at: 'start' }) + (hide ? '' : text([294, y + 17], boil, { size: 12, at: 'start', cls: 'ts' })); }),
  rect(20, 206, 78, 50, 'l1 p5', 6), text([59, 236], 'lò nung', { size: 13 }), flame(59, 290, 0.7), arrow([98, 226], [150, 226]), arrow([59, 168], [59, 204]), text([59, 160], 'dầu mỏ', { size: 14 }), text([136, 60], 'nguội hơn', { size: 12, at: 'end', cls: 'ts' }), text([136, 190], 'nóng hơn', { size: 12, at: 'end', cls: 'ts' }), text([198, 290], 'tháp chưng cất', { size: 14 }));

/* ---------- Products of burning caught in flasks ---------- */
const jar = (x: number, color: string, name: string, keep: string) => paint(rect(x + 2, 84, 86, 52, '', 6), color) + path(`M${x + 28} 34L${x + 28} 52L${x + 8} 66Q${x} 72 ${x} 82L${x} 130Q${x} 138 ${x + 8} 138L${x + 82} 138Q${x + 90} 138 ${x + 90} 130L${x + 90} 82Q${x + 90} 72 ${x + 82} 66L${x + 62} 52L${x + 62} 34`, 'l1') + text([x + 45, 160], name, { size: 14 }) + text([x + 45, 178], keep, { size: 13, cls: 'ts' });
export const trapFig: Svg = svg(520, 186, 'Sản phẩm cháy gồm CO2 và hơi nước đi qua bình 1 đựng H2SO4 đặc giữ lại nước, rồi qua bình 2 đựng Ca(OH)2 dư giữ lại CO2 tạo kết tủa', text([4, 40], 'CO₂ và hơi nước', { size: 14, at: 'start' }), jar(116, '#f4efc9', 'Bình 1: H₂SO₄ đặc', 'giữ lại H₂O'), path('M4 52L150 52L150 118', 'l2'), arrow([60, 52], [92, 52], 'l2'), jar(312, WATER, 'Bình 2: Ca(OH)₂ dư', 'giữ lại CO₂'), path('M176 70L176 18L346 18L346 118', 'l2'), arrow([240, 18], [272, 18], 'l2'), text([262, 40], 'còn CO₂', { size: 14 }), paint(rect(320, 126, 74, 9, '', 4), '#fdfdfd', '#888'), seg([396, 130], [430, 118], 'soft'), text([434, 122], 'CaCO₃', { size: 14, at: 'start' }));
export const oneTrap: Svg = svg(340, 186, 'Toàn bộ sản phẩm cháy gồm CO2 và hơi nước được dẫn vào bình đựng dung dịch Ca(OH)2 dư, có kết tủa trắng ở đáy', text([4, 40], 'CO₂ và hơi nước', { size: 14, at: 'start' }), jar(116, WATER, 'Ca(OH)₂ dư', 'giữ lại cả CO₂ và H₂O'), path('M4 52L150 52L150 118', 'l2'), arrow([60, 52], [92, 52], 'l2'), paint(rect(124, 126, 74, 9, '', 4), '#fdfdfd', '#888'), seg([200, 130], [236, 118], 'soft'), text([240, 122], 'CaCO₃', { size: 14, at: 'start' }));

/* ---------- Alcohol and vinegar ---------- */
/** A 100 mL cylinder: how much pure alcohol goes into it before water is added up to the mark. */
export const cylinder = (deg: number, words = true): Svg => { const y = (v: number) => 186 - v * 1.5; const [x, w] = [70, 56]; return svg(360, 214, `Ống đong 100 mL: ${deg} mL ethylic alcohol nguyên chất, thêm nước đến vạch 100 mL`, paint(rect(x + 2, y(deg), w - 4, deg * 1.5 - 2, '', 4), '#f3d38c'), paint(rect(x + 2, y(100), w - 4, (100 - deg) * 1.5, ''), WATER), path(`M${x - 6} 14L${x} 20L${x} 186L${x + w} 186L${x + w} 20L${x + w + 6} 14`, 'l1'), rect(x - 14, 186, w + 28, 8, 'l1 f0', 2), ...[0, 20, 40, 60, 80, 100].map((v) => seg([x, y(v)], [x + 12, y(v)]) + text([x - 8, y(v) + (v ? 4 : -1)], String(v), { size: 12, at: 'end', cls: 'ts' })), seg([x + w, y(deg / 2)], [160, y(deg / 2)], 'soft'), text([166, y(deg / 2) + 5], `${deg} mL ethylic alcohol`, { size: 14, at: 'start' }), seg([x + w, y((100 + deg) / 2)], [160, y((100 + deg) / 2)], 'soft'), text([166, y((100 + deg) / 2) + 5], 'thêm nước đến 100 mL', { size: 14, at: 'start' }), ...(words ? [text([98, 210], `cồn ${deg}°`, { size: 14 })] : [])); };
export const riceFig: Svg = flow(['Tinh bột', 'Glucose', 'Ethylic alcohol'], ['nước, enzyme', 'men rượu'], 'Tinh bột tác dụng với nước nhờ enzyme thành glucose, glucose lên men thành ethylic alcohol', ['f0', 'p4', 'p2']);
export const limeFig: Svg = svg(410, 170, 'Cốc hở đựng giấm có viên đá vôi, bọt khí CO2 thoát ra từ bề mặt viên đá', beaker(40, 30, 130, 116, 82), shape('M78 142L82 122L98 112L118 114L132 126L134 142Z', '#c9c2b4', '#666'), ...([[86, 108], [100, 100], [114, 106], [92, 90], [122, 94], [106, 82], [88, 74], [118, 72]] as P[]).map((p) => circ(p, 3.2, 'l2')), seg([122, 76], [196, 62], 'soft'), text([202, 66], 'bọt khí CO₂', { size: 14, at: 'start' }), seg([160, 96], [196, 98], 'soft'), text([202, 102], 'giấm (acetic acid loãng)', { size: 14, at: 'start' }), seg([130, 134], [196, 134], 'soft'), text([202, 138], 'đá vôi, thành phần CaCO₃', { size: 14, at: 'start' }));
export const naFig: Svg = svg(420, 170, 'Cốc đựng ethylic alcohol khan có mẩu natri chìm ở dưới, sủi bọt khí hydrogen', beaker(40, 30, 130, 116, 82, '#eef4f7'), paint(rect(92, 128, 24, 14, '', 3), '#c9ced8', '#555'), ...([[96, 118], [106, 110], [114, 120], [100, 98], [110, 88], [104, 74]] as P[]).map((p) => circ(p, 3, 'l2')), seg([110, 86], [196, 66], 'soft'), text([202, 70], 'bọt khí H₂', { size: 14, at: 'start' }), seg([160, 98], [196, 100], 'soft'), text([202, 104], 'ethylic alcohol khan', { size: 14, at: 'start' }), seg([118, 135], [196, 134], 'soft'), text([202, 138], 'natri: tan dần, chìm', { size: 14, at: 'start' }));
export const esterFig: Svg = svg(500, 104, 'Acetic acid CH3CO-OH và ethylic alcohol H-O-C2H5: nhóm OH của acid và nguyên tử H của alcohol tách ra tạo thành nước, phần còn lại nối thành ethyl acetate',
  text([76, 40], 'CH₃–CO', { size: 18, cls: 't2' }), seg([112, 34], [128, 34]), text([148, 40], 'OH', { size: 18, cls: 't3' }), text([186, 40], '+', { size: 18 }), text([216, 40], 'H', { size: 18, cls: 't3' }), seg([226, 34], [242, 34]), text([282, 40], 'O–C₂H₅', { size: 18, cls: 't4' }), rect(130, 16, 98, 36, 'l3 dash', 10), arrow([180, 54], [180, 76], 'l3'), text([180, 96], 'tách ra H₂O', { size: 14, cls: 't3' }), arrow([326, 34], [366, 34]), text([430, 40], 'CH₃–CO–O–C₂H₅', { size: 15 }), text([430, 62], 'ethyl acetate', { size: 13, cls: 'ts' }));
