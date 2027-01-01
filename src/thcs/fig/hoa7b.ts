/** Shared by H7.3 and H7.4: masses of formulas, molecules in a frame, ions, shared pairs, the lamp test, valences and shares. */
import { arrow, circ, path, poly, rect, seg, svg, text, type P } from './base';
import { beaker, paint, WATER } from './hoa6a';
import { molecule } from './hoa8a';
import { ROMAN, el, shells } from './nguyentu';
import { n, round } from '../kit';
import type { Blank, Field, Rand, Rich, Svg } from '../types';

/* ---------- Formulas ---------- */
export interface Part { s: string; k: number; in?: Part[] }
/** "Ca(OH)2" -> Ca; 2 times (O, H). */
export const parts = (f: string): Part[] => [...f.matchAll(/([A-Z][a-z]?)(\d*)|\(([^)]+)\)(\d*)/g)].map((m) => (m[1] ? { s: m[1], k: Number(m[2] || 1) } : { s: m[3], k: Number(m[4] || 1), in: parts(m[3]) }));
/** Number of atoms of every element, in the order of the formula. */
export function count(f: string): [string, number][] {
  const o = new Map<string, number>(); const add = (l: Part[], t: number) => l.forEach((p) => (p.in ? add(p.in, t * p.k) : o.set(p.s, (o.get(p.s) ?? 0) + p.k * t))); add(parts(f), 1); return [...o];
}
export const total = (f: string) => count(f).reduce((s, [, k]) => s + k, 0);
export const ar = (s: string) => el(s).m;
export const M = (f: string) => round(count(f).reduce((s, [e, k]) => s + ar(e) * k, 0), 1);
const sumOf = (l: Part[]): string => l.map((p) => { const v = p.in ? (p.in.length > 1 || p.in[0].k > 1 ? `(${sumOf(p.in)})` : sumOf(p.in)) : n(ar(p.s)); return p.k === 1 && !p.in ? v : `${p.k} \\cdot ${v}`; }).join(' + ');
/** "40 + 2 \cdot (16 + 1)", for use in $ $. */
export const sum = (f: string) => sumOf(parts(f));
/** "Cho khối lượng nguyên tử (amu): H = 1; O = 16." */
export const given = (...fs: string[]): Rich => `Cho khối lượng nguyên tử (amu): ${[...new Set(fs.flatMap((f) => count(f).map((x) => x[0])))].sort((a, b) => ar(a) - ar(b)).map((s) => `{${s}} = $${n(ar(s))}$`).join('; ')}.`;
export const boxes = (...items: Blank[]): Field => ({ k: 'blanks', items });
export const roman = (v: number, label: Rich): Blank => ({ label, answer: ROMAN[v], type: 'text', accept: [String(v), `hóa trị ${ROMAN[v]}`, `hóa trị ${v}`] });
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/* ---------- Molecules in a frame ---------- */
const [CW, CH] = [76, 52];
const extra: Record<string, (x: number, y: number) => string> = {
  O3: (x, y) => molecule('O', x - 19, y + 7) + molecule('O', x + 19, y + 7) + molecule('O', x, y - 6),
  He: (x, y) => paint(circ([x, y], 11, ''), '#b58be0', '#333') + paint(text([x, y + 4.5], 'He', { size: 12, cls: '' }), '#222'),
};
export const mol = (f: string, x: number, y: number) => extra[f]?.(x, y) ?? molecule(f, x, y);
export function frame(fs: string[], cols = 3): Svg {
  const rows = Math.ceil(fs.length / cols); const [w, h] = [cols * CW + 10, rows * CH + 12];
  return svg(w, h, 'Các hạt trong một khung, mỗi quả cầu là một nguyên tử có ghi kí hiệu', rect(1, 1, w - 2, h - 2, 'soft f0', 6), ...fs.map((f, i) => mol(f, 5 + ((i % cols) + 0.5) * CW, 6 + (Math.floor(i / cols) + 0.5) * CH)));
}
export const one = (f: string): Svg => svg(120, 64, 'Mô hình một phân tử, mỗi quả cầu là một nguyên tử có ghi kí hiệu', mol(f, 60, 32));

/* ---------- Shells and ions ---------- */
const rad = (d: number) => (d * Math.PI) / 180;
const on = (c: P, r: number, d: number): P => [c[0] + r * Math.cos(rad(d)), c[1] + r * Math.sin(rad(d))];
interface Look { r0: number; gap: number; dot: number; font: number }
const BIG: Look = { r0: 24, gap: 14, dot: 4.4, font: 15 }; const SMALL: Look = { r0: 18, gap: 10, dot: 3.4, font: 13 };
const reach = (s: number[], k: Look) => k.r0 + (s.length - 1) * k.gap + k.dot;
function shellAt(c: P, s: number[], label: string, k: Look, last?: { deg: number[]; cls?: string[] }): string {
  return s.map((m, i) => { const r = k.r0 + i * k.gap; const deg = i === s.length - 1 && last ? last.deg : Array.from({ length: m }, (_, j) => -90 + i * 20 + (j * 360) / m); return circ(c, r, 'soft') + deg.map((d, j) => circ(on(c, r, d), k.dot, (i === s.length - 1 && last?.cls?.[j]) || 'f2')).join(''); }).join('') + text([c[0], c[1] + 5], label, { size: k.font });
}
export interface Ion { s: string; shells: number[]; /** Such as "+", "2−"; empty for an atom. */ q: string }
/** Ions side by side, each in square brackets with its charge. */
export function ions(list: Ion[], small = true): Svg {
  const k = small ? SMALL : BIG; const R = Math.max(...list.map((x) => reach(x.shells, k))); const w = 2 * R + 40; const h = 2 * R + 26; const y = h / 2 + 3;
  return svg(list.length * w + 4, h, 'Sơ đồ các hạt, có vẽ lớp electron và ghi điện tích', ...list.map((x, i) => { const c: P = [i * w + R + 14, y]; const b = R + 6; const side = (e: 1 | -1) => path(`M${c[0] + e * (b - 6)} ${y - b}H${c[0] + e * b}V${y + b}H${c[0] + e * (b - 6)}`, 'l1'); return shellAt(c, x.shells, x.s, k) + (x.q ? side(-1) + side(1) + text([c[0] + b + 4, y - b + 9], x.q, { at: 'start', size: 15, cls: 't3' }) : ''); }));
}
export const charge = (q: number) => `${Math.abs(q) === 1 ? '' : Math.abs(q)}${q > 0 ? '+' : '−'}`;
/** Electrons lost (+) or gained (-) to reach the nearest noble gas. */
export const VAL: Record<string, number> = { H: 1, Li: 1, Na: 1, K: 1, Be: 2, Mg: 2, Ca: 2, Al: 3, F: -1, Cl: -1, O: -2, S: -2, N: -3, P: -3 };
export const ionShells = (s: string) => shells(el(s).z - VAL[s]);
/** "{Mg^2+}", "{Cl-}": short form for \ce. */
export const ionTex = (s: string, q = VAL[s]) => `{${s}${Math.abs(q) === 1 ? '' : `^${Math.abs(q)}`}${q > 0 ? '+' : '-'}}`;
/** A metal gives its outer electrons to a nonmetal that takes just as many. */
export function transfer(a: string, b: string, after = true): Svg {
  const k = BIG; const m = VAL[a]; const [sa, sb] = [shells(el(a).z), shells(el(b).z)]; const R = Math.max(reach(sa, k), reach(sb, k)); const [A, B]: P[] = [[R + 8, R + 8], [3 * R + 92, R + 8]]; const ra = k.r0 + (sa.length - 1) * k.gap; const rb = k.r0 + (sb.length - 1) * k.gap;
  const give = Array.from({ length: m }, (_, i) => (i - (m - 1) / 2) * 45); const free = give.map((d) => 180 - d); const full = Array.from({ length: 8 - m }, (_, i) => free[free.length - 1] - (i + 1) * 45);
  const W = 4 * R + 134; const y2 = 3 * R + 74; const out = [shellAt(A, sa, a, k, { deg: give, cls: give.map(() => 'f3') }), shellAt(B, sb, b, k, { deg: full }), ...free.map((d) => circ(on(B, rb, d), k.dot, 'l3 f0')),
    ...give.map((d, i) => { const [p, q] = [on(A, ra, d), on(B, rb, free[i])]; return arrow([p[0] + 8, p[1]], [q[0] - 8, q[1]], 'l3', 8); }), text([A[0], 2 * R + 32], `nguyên tử ${a}`, { size: 14 }), text([B[0], 2 * R + 32], `nguyên tử ${b}`, { size: 14 })];
  if (after) {
    const ib = ionShells(b); const b2 = R + 4; const box = (c: P, q: string) => [-1, 1].map((e) => path(`M${c[0] + e * (b2 - 6)} ${c[1] - b2}H${c[0] + e * b2}V${c[1] + b2}H${c[0] + e * (b2 - 6)}`, 'l1')).join('') + text([c[0] + b2 + 4, c[1] - b2 + 10], q, { at: 'start', size: 17, cls: 't3' });
    out.push(shellAt([A[0], y2], ionShells(a), a, k), box([A[0], y2], charge(m)), shellAt([B[0], y2], ib, b, k, { deg: [...full, ...free], cls: [...full.map(() => 'f2'), ...free.map(() => 'f3')] }), box([B[0], y2], charge(-m)), text([A[0], y2 + R + 24], 'ion dương', { size: 14 }), text([B[0], y2 + R + 24], 'ion âm', { size: 14 }));
  }
  return svg(W, after ? y2 + R + 32 : 2 * R + 40, `Nguyên tử ${a} nhường ${m} electron lớp ngoài cùng cho nguyên tử ${b}`, ...out);
}

/* ---------- Shared pairs ---------- */
export const OUT: Record<string, number> = { H: 1, C: 4, N: 5, O: 6, F: 7, S: 6, Cl: 7 };
interface Mol { f: string; name: string; at: [string, number, number][]; bonds: [number, number, number][] }
const RR = (s: string) => (s === 'H' ? 26 : 38);
const pair = (f: string, name: string, s: string, k: number): Mol => ({ f, name, at: [[s, 0, 0], [s, 2 * RR(s) - (s === 'H' ? 16 : 20), 0]], bonds: [[0, 1, k]] });
const round0 = (f: string, name: string, c: string, o: string, deg: number[], k = 1): Mol => { const d = RR(c) + RR(o) - (o === 'H' ? 18 : 20); return { f, name, at: [[c, 0, 0], ...deg.map((a): [string, number, number] => [o, d * Math.cos(rad(a)), d * Math.sin(rad(a))])], bonds: deg.map((_, i) => [0, i + 1, k]) }; };
export const MOLS: Mol[] = [
  pair('H2', 'hydrogen', 'H', 1), pair('F2', 'fluorine', 'F', 1), pair('Cl2', 'chlorine', 'Cl', 1), pair('O2', 'oxygen', 'O', 2), pair('N2', 'nitrogen', 'N', 3),
  round0('HCl', 'hydrogen chloride', 'Cl', 'H', [180]), round0('H2O', 'nước', 'O', 'H', [38, 142]), round0('H2S', 'hydrogen sulfide', 'S', 'H', [43, 137]), round0('NH3', 'ammonia', 'N', 'H', [0, 90, 180]), round0('CH4', 'methane', 'C', 'H', [0, 90, 180, 270]), round0('CO2', 'carbon dioxide', 'C', 'O', [0, 180], 2),
];
export const molOf = (f: string) => MOLS.find((m) => m.f === f)!;
export const pairsIn = (m: Mol) => m.bonds.reduce((s, b) => s + b[2], 0);
/** Electrons an atom puts into shared pairs. */
export const gives = (m: Mol, i: number) => m.bonds.reduce((s, b) => s + (b[0] === i || b[1] === i ? b[2] : 0), 0);
/** Changes that make a picture wrong: more or fewer pairs, electrons left out or added on an atom. */
export interface Change { pairs?: number; more?: [atom: number, by: number][] }
export function shared(m: Mol, ch: Change = {}): Svg | null {
  const bonds = m.bonds.map(([i, j, k]): [number, number, number] => [i, j, k + (ch.pairs ?? 0)]); const body: string[] = []; const D = 3.6;
  const xs = m.at.map(([s, x, y]) => [x - RR(s), x + RR(s), y - RR(s), y + RR(s)]); const [x0, x1, y0, y1] = [Math.min(...xs.map((v) => v[0])), Math.max(...xs.map((v) => v[1])), Math.min(...xs.map((v) => v[2])), Math.max(...xs.map((v) => v[3]))]; const c = (i: number): P => [m.at[i][1] - x0 + 8, m.at[i][2] - y0 + 8]; const cls = (i: number) => (i ? 'f2' : 'f3');
  if (bonds.some((b) => b[2] < 0 || b[2] > 3)) return null;
  m.at.forEach(([s], i) => { body.push(circ(c(i), RR(s), i ? 'l2' : 'l3'), text([c(i)[0], c(i)[1] + 5.5], s, { size: 16 })); });
  for (const [i, j, k] of bonds) {
    const [a, b] = [c(i), c(j)]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const u: P = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; const t = (RR(m.at[i][0]) + d - RR(m.at[j][0])) / 2;
    for (let q = 0; q < k; q++) { const o = (q - (k - 1) / 2) * 11.5; for (const [e, who] of [[-1, i], [1, j]] as const) body.push(circ([a[0] + u[0] * (t + e * 4.4) - u[1] * o, a[1] + u[1] * (t + e * 4.4) + u[0] * o], D, cls(who))); }
  }
  for (let i = 0; i < m.at.length; i++) {
    const mine = bonds.filter((b) => b[0] === i || b[1] === i); const left = OUT[m.at[i][0]] - mine.reduce((s, b) => s + b[2], 0) + (ch.more?.find((x) => x[0] === i)?.[1] ?? 0); if (left < 0) return null; if (!left) continue;
    const dirs = mine.map((b) => { const o = c(b[0] === i ? b[1] : b[0]); return ((Math.atan2(o[1] - c(i)[1], o[0] - c(i)[0]) * 180) / Math.PI + 360) % 360; }).sort((a, b) => a - b);
    const gaps = dirs.map((d, k) => [d, (k + 1 < dirs.length ? dirs[k + 1] : dirs[0] + 360) - d]).sort((a, b) => b[1] - a[1]); const groups = Math.ceil(left / 2); const slots: number[] = [];
    if (gaps[0][1] < 150) gaps.forEach(([d, g]) => slots.push(d + g / 2)); else for (let q = 0; q < groups; q++) slots.push(gaps[0][0] + (gaps[0][1] * (q + 1)) / (groups + 1));
    for (let q = 0; q < groups; q++) { const two = q < Math.floor(left / 2); for (const e of two ? [-8, 8] : [0]) body.push(circ(on(c(i), RR(m.at[i][0]), slots[q] + e), D, cls(i))); }
  }
  return svg(x1 - x0 + 16, y1 - y0 + 16, 'Sơ đồ electron lớp ngoài cùng, phần hai vòng tròn chồng lên nhau chứa electron dùng chung', ...body);
}

/* ---------- The lamp test ---------- */
export interface Cup { name: string; what: 'solid' | 'liquid'; lit: boolean; color?: string }
export function lampTest(cups: Cup[], alt: string): Svg {
  const w = 156; const unit = (c: Cup, i: number) => {
    const x = i * w; const [a, b] = [x + 50, x + 106]; const lamp: P = [x + 90, 30];
    const rays = c.lit ? [-150, -120, -90, -60, -30].map((d) => seg(on(lamp, 15, d), on(lamp, 22, d), 'l5')).join('') : '';
    return beaker(x + 30, 90, 96, 66, c.what === 'liquid' ? 46 : 0, c.color ?? WATER) + (c.what === 'solid' ? Array.from({ length: 24 }, (_, q) => rect(x + 36 + (q % 8) * 10.4 + (Math.floor(q / 8) % 2) * 2, 146 - Math.floor(q / 8) * 9, 8, 8, 'soft f0')).join('') : '')
      + rect(a - 4, 74, 8, 74, 'l1 f1') + rect(b - 4, 74, 8, 74, 'l1 f1') + poly([[a, 74], [a, 30], [x + 62, 30]], 'l1', false) + poly([[lamp[0] + 11, 30], [b, 30], [b, 74]], 'l1', false) + seg([x + 62, 20], [x + 62, 40], 'l1') + seg([x + 68, 25], [x + 68, 35], 'l1 thick') + seg([x + 68, 30], [lamp[0] - 11, 30], 'l1')
      + (c.lit ? paint(circ(lamp, 11, ''), '#ffd84a', '#8a6a00') : circ(lamp, 11, 'l1 f0')) + seg([lamp[0] - 7.5, 22.5], [lamp[0] + 7.5, 37.5], 'l1') + seg([lamp[0] - 7.5, 37.5], [lamp[0] + 7.5, 22.5], 'l1') + rays + text([x + 78, 176], c.name, { size: 14 });
  };
  return svg(cups.length * w, 184, alt, ...cups.map(unit));
}

/* ---------- Valence ---------- */
/** Two valences cross over and become indices; `cut` shows the reduced result. */
export function cross(A: string, a: number, B: string, b: number, out: string): Svg {
  const [x, y] = [100, 220]; const [dx, dy] = [A, B].map((t) => 11 + t.length * 6);
  return svg(330, 196, `Hóa trị ${ROMAN[a]} của ${A} thành chỉ số của ${B}, hóa trị ${ROMAN[b]} của ${B} thành chỉ số của ${A}`,
    text([x, 24], ROMAN[a], { cls: 't3', size: 20 }), text([x, 54], A, { size: 26 }), text([y, 24], ROMAN[b], { cls: 't2', size: 20 }), text([y, 54], B, { size: 26 }),
    arrow([x + 16, 64], [y + dy, 134], 'l3'), arrow([y - 16, 64], [x + dx, 134], 'l2'), text([x, 152], A, { size: 26 }), text([x + dx, 160], String(b), { size: 18, cls: 't2' }), text([y, 152], B, { size: 26 }), text([y + dy, 160], String(a), { size: 18, cls: 't3' }), text([165, 188], out, { size: 15 }));
}
/** One bar cut by shares in per cent. */
export function bar(items: { s: string; p: number }[], alt = 'Thanh chia theo phần trăm khối lượng của mỗi nguyên tố'): Svg {
  const W = 340; const cls = ['p2', 'p3', 'p4', 'p5']; let x = 6; const out: string[] = [];
  items.forEach((it, i) => { const w = (it.p / 100) * (W - 12); out.push(rect(x, 24, w, 40, `l1 ${cls[i]}`)); const t = `${n(it.p)}%`; const thin = w < 46; out.push(text([Math.min(W - 24, x + w / 2), thin ? 16 : 49], t, { size: 14 }), text([Math.min(W - 10, x + w / 2), 84], it.s, { size: 16 })); x += w; });
  return svg(W, 92, alt, ...out);
}

/* ---------- Substances ---------- */
/** Real substances whose masses are asked for. */
export const STUFF: [f: string, name: string][] = [
  ['H2O', 'nước'], ['CO2', 'carbon dioxide'], ['CO', 'carbon monoxide'], ['CH4', 'methane'], ['NH3', 'ammonia'], ['SO2', 'sulfur dioxide'], ['SO3', 'sulfur trioxide'], ['HCl', 'hydrogen chloride'], ['H2S', 'hydrogen sulfide'], ['NO2', 'nitrogen dioxide'], ['P2O5', 'diphosphorus pentoxide'], ['H2O2', 'hydrogen peroxide'], ['C2H4', 'ethylene'], ['C2H6O', 'ethylic alcohol'], ['C2H4O2', 'acetic acid, có trong giấm'], ['C6H12O6', 'glucose'], ['C12H22O11', 'saccharose, tức đường ăn'],
  ['HNO3', 'nitric acid'], ['H2SO4', 'sulfuric acid'], ['H3PO4', 'phosphoric acid'], ['NaCl', 'sodium chloride, tức muối ăn'], ['CaCO3', 'calcium carbonate, có trong đá vôi'], ['CaO', 'calcium oxide, tức vôi sống'], ['Fe2O3', 'iron(III) oxide'], ['Al2O3', 'aluminium oxide'], ['CuO', 'copper(II) oxide'], ['MgO', 'magnesium oxide'], ['Na2CO3', 'sodium carbonate'], ['NaHCO3', 'sodium hydrogencarbonate, có trong bột nở'], ['CuSO4', 'copper(II) sulfate'], ['KNO3', 'potassium nitrate'], ['KMnO4', 'potassium permanganate, tức thuốc tím'], ['NaOH', 'sodium hydroxide'],
  ['Ca(OH)2', 'calcium hydroxide, tức vôi tôi'], ['Mg(OH)2', 'magnesium hydroxide'], ['Al(OH)3', 'aluminium hydroxide'], ['Fe(OH)3', 'iron(III) hydroxide'], ['Cu(OH)2', 'copper(II) hydroxide'], ['Al2(SO4)3', 'aluminium sulfate'], ['Fe2(SO4)3', 'iron(III) sulfate'], ['Ca(NO3)2', 'calcium nitrate'], ['(NH4)2SO4', 'ammonium sulfate'], ['CO(NH2)2', 'urea, một loại phân đạm'], ['Ca3(PO4)2', 'calcium phosphate, có trong xương'],
];
export const nameOf = (f: string) => STUFF.find((x) => x[0] === f)?.[1] ?? f;
export const short = (f: string) => nameOf(f).split(',')[0];
export const some = <T,>(r: Rand, l: readonly T[], k: number) => r.mix([...l]).slice(0, k);
