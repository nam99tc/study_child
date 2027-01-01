/** Shared by H7.1 and H7.2: elements, shells of electrons, pictures of atoms, cells and the periodic table. */
import { circ, path, rect, seg, svg, text, type P } from './base';
import type { Svg } from '../types';

export type Sort = 'kim loại' | 'phi kim' | 'khí hiếm';
export interface El { z: number; s: string; name: string; /** The Vietnamese name still in use. */ vi?: string; m: number; sort: Sort }
const T: Record<string, Sort> = { k: 'kim loại', p: 'phi kim', h: 'khí hiếm' };
const raw: [number, string, string, number, 'k' | 'p' | 'h', string?][] = [
  [1, 'H', 'hydrogen', 1, 'p'], [2, 'He', 'helium', 4, 'h'], [3, 'Li', 'lithium', 7, 'k'], [4, 'Be', 'beryllium', 9, 'k'], [5, 'B', 'boron', 11, 'p'], [6, 'C', 'carbon', 12, 'p'], [7, 'N', 'nitrogen', 14, 'p', 'nitơ'], [8, 'O', 'oxygen', 16, 'p'], [9, 'F', 'fluorine', 19, 'p'], [10, 'Ne', 'neon', 20, 'h'],
  [11, 'Na', 'sodium', 23, 'k', 'natri'], [12, 'Mg', 'magnesium', 24, 'k'], [13, 'Al', 'aluminium', 27, 'k', 'nhôm'], [14, 'Si', 'silicon', 28, 'p'], [15, 'P', 'phosphorus', 31, 'p'], [16, 'S', 'sulfur', 32, 'p', 'lưu huỳnh'], [17, 'Cl', 'chlorine', 35.5, 'p'], [18, 'Ar', 'argon', 40, 'h'], [19, 'K', 'potassium', 39, 'k', 'kali'], [20, 'Ca', 'calcium', 40, 'k'],
  [24, 'Cr', 'chromium', 52, 'k'], [25, 'Mn', 'manganese', 55, 'k'], [26, 'Fe', 'iron', 56, 'k', 'sắt'], [28, 'Ni', 'nickel', 59, 'k'], [29, 'Cu', 'copper', 64, 'k', 'đồng'], [30, 'Zn', 'zinc', 65, 'k', 'kẽm'], [35, 'Br', 'bromine', 80, 'p'], [47, 'Ag', 'silver', 108, 'k', 'bạc'], [50, 'Sn', 'tin', 119, 'k', 'thiếc'], [53, 'I', 'iodine', 127, 'p'], [56, 'Ba', 'barium', 137, 'k'], [74, 'W', 'tungsten', 184, 'k'], [78, 'Pt', 'platinum', 195, 'k'], [79, 'Au', 'gold', 197, 'k', 'vàng'], [80, 'Hg', 'mercury', 201, 'k', 'thủy ngân'], [82, 'Pb', 'lead', 207, 'k', 'chì'],
];
export const EL: El[] = raw.map(([z, s, name, m, t, vi]) => ({ z, s, name, m, sort: T[t], ...(vi ? { vi } : {}) }));
export const FIRST = EL.slice(0, 20);
export const el = (k: number | string): El => { const e = EL.find((x) => x.z === k || x.s === k); if (!e) throw new Error(`no element ${k}`); return e; };
/** "sodium (natri)", "carbon". */
export const nm = (e: El) => (e.vi ? `${e.name} (${e.vi})` : e.name);
/** With the symbol: "sodium (natri, Na)", "carbon (C)". */
export const full = (e: El) => `${e.name} (${e.vi ? `${e.vi}, ` : ''}${e.s})`;
/** Every spelling taken as the name. */
export const names = (e: El): string[] => [e.name, ...(e.vi ? [e.vi, `${e.name} (${e.vi})`, `${e.vi} (${e.name})`] : []), ...(e.s === 'Al' ? ['aluminum'] : []), ...(e.s === 'S' ? ['sulphur'] : [])];

/** Electrons in each shell, for the first 20 elements. */
export const shells = (z: number): number[] => { const out: number[] = []; let left = z; for (const cap of [2, 8, 8, 2]) { if (left <= 0) break; out.push(Math.min(cap, left)); left -= cap; } return out; };
export const outer = (z: number) => shells(z).at(-1)!;
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
/** Main group of the first 20 elements: 8 for helium. */
export const groupNo = (z: number) => (z === 2 ? 8 : outer(z));
export const groupOf = (z: number) => `${ROMAN[groupNo(z)]}A`;
export const periodOf = (z: number) => shells(z).length;

/* ---------- Atoms ---------- */
/** Electrons on rings round a nucleus with the charge written in it. `size` keeps several pictures alike. */
export function bohrAt(c: P, s: number[], label: string, gap = 17): string {
  return s.map((k, i) => { const r = 32 + i * gap; return circ(c, r, 'soft') + Array.from({ length: k }, (_, j) => { const a = -Math.PI / 2 + (i * Math.PI) / 9 + (j * 2 * Math.PI) / k; return circ([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], 4.8, 'f2 edge'); }).join(''); }).join('') + circ(c, 18, 'f3') + text([c[0], c[1] + 5], label, { size: 14, cls: 'tw' });
}
export function bohr(s: number[], label: string, rings = s.length): Svg { const h = 2 * (32 + (rings - 1) * 17 + 10); return svg(Math.max(h, 150), h, 'Mô hình nguyên tử: hạt nhân ở giữa, electron xếp thành từng lớp', bohrAt([Math.max(h, 150) / 2, h / 2], s, label)); }

/** Protons with a plus, neutrons without a sign, spread evenly in a ball. */
const nucleus = (c: P, p: number, n: number) => { const all = p + n; let done = 0; return Array.from({ length: all }, (_, i) => { const d = all === 1 ? 0 : 10.6 * Math.sqrt(i + 0.5); const a = i * 2.39996; const q: P = [c[0] + d * Math.cos(a), c[1] + d * Math.sin(a)]; const isP = Math.floor(((i + 1) * p) / all) > done; if (isP) done++; return isP ? circ(q, 7.6, 'f3 edge') + text([q[0], q[1] + 4.6], '+', { size: 14, cls: 'tw' }) : circ(q, 7.6, 'l1 fs'); }).join(''); };
/** An atom with every particle drawn, and the names of the particles beside it (or a, b, c). */
export function atomFig(p: number, n: number, key: [string, string, string] = ['proton', 'neutron', 'electron']): Svg {
  const s = shells(p); const R = 10.6 * Math.sqrt(p + n) + 20; const far = R + (s.length - 1) * 22; const h = Math.max(120, 2 * far + 22); const c: P = [far + 14, h / 2]; const x = 2 * far + 52;
  const e = s.map((k, i) => { const r = R + i * 22; return circ(c, r, 'soft') + Array.from({ length: k }, (_, j) => { const a = -Math.PI / 2 + i * 0.35 + (j * 2 * Math.PI) / k; return circ([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], 5.5, 'f2 edge'); }).join(''); }).join('');
  const y = h / 2; return svg(x + 100, h, 'Mô hình nguyên tử có vẽ từng hạt proton, neutron, electron', e, nucleus(c, p, n), circ([x, y - 32], 7.6, 'f3 edge'), text([x, y - 27.4], '+', { size: 14, cls: 'tw' }), text([x + 16, y - 26], key[0], { at: 'start', size: 15 }), circ([x, y], 7.6, 'l1 fs'), text([x + 16, y + 5], key[1], { at: 'start', size: 15 }), circ([x, y + 32], 5.5, 'f2 edge'), text([x + 16, y + 37], key[2], { at: 'start', size: 15 }));
}

/* ---------- One cell ---------- */
const TINT: Record<Sort, string> = { 'kim loại': 'p5', 'phi kim': 'p4', 'khí hiếm': 'p6' };
const dec = (x: number) => String(x).replace('.', ',');
export interface Cell { no: string; s: string; name: string; m: string }
export const cellOf = (e: El): Cell => ({ no: String(e.z), s: e.s, name: e.name, m: dec(e.m) });
const cellAt = (x: number, y: number, c: Cell, cls = 'p2') => rect(x, y, 128, 128, `l1 ${cls}`, 4) + text([x + 12, y + 26], c.no, { at: 'start', size: 19 }) + text([x + 64, y + 68], c.s, { size: 36 }) + text([x + 64, y + 93], c.name, { size: 15 }) + text([x + 64, y + 117], c.m, { size: 16 });
export const cellFig = (c: Cell): Svg => svg(136, 136, 'Một ô của bảng tuần hoàn', cellAt(4, 4, c));
/** The cell with the name of every part. */
export const cellGuide = (e: El): Svg => svg(450, 140, `Ô nguyên tố ${e.name}: số hiệu nguyên tử ${e.z}, kí hiệu ${e.s}, khối lượng nguyên tử ${dec(e.m)}`, cellAt(166, 6, cellOf(e)),
  seg([154, 25], [172, 25], 'soft'), text([150, 30], 'số hiệu nguyên tử', { at: 'end', size: 15, cls: 't2' }), seg([306, 60], [266, 60], 'soft'), text([310, 65], 'kí hiệu', { at: 'start', size: 15, cls: 't2' }), seg([154, 94], [172, 94], 'soft'), text([150, 99], 'tên nguyên tố', { at: 'end', size: 15, cls: 't2' }), seg([306, 118], [250, 118], 'soft'), text([310, 115], 'khối lượng', { at: 'start', size: 15, cls: 't2' }), text([310, 133], 'nguyên tử (amu)', { at: 'start', size: 15, cls: 't2' }));

/* ---------- The table ---------- */
const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const PHI = new Set([1, 5, 6, 7, 8, 9, 14, 15, 16, 17, 33, 34, 35, 52, 53, 85]); const HIEM = new Set([2, 10, 18, 36, 54, 86]);
/** Nothing is known for sure about 117 and 118. */
const sortOf = (z: number): Sort | null => (z > 116 ? null : HIEM.has(z) ? 'khí hiếm' : PHI.has(z) ? 'phi kim' : 'kim loại');
/** Row and column (1-18) in the long table; rows 8 and 9 are the two rows below. */
export function place(z: number): [number, number] {
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  for (const [row, from] of [[2, 3], [3, 11]] as const) if (z < from + 8) return [row, z - from < 2 ? z - from + 1 : z - from + 11];
  if (z <= 36) return [4, z - 18]; if (z <= 54) return [5, z - 36];
  if (z <= 56) return [6, z - 54]; if (z <= 71) return [8, z - 57 + 3]; if (z <= 86) return [6, z - 68];
  if (z <= 88) return [7, z - 86]; if (z <= 103) return [9, z - 89 + 3]; return [7, z - 100];
}
export const COLUMN = ['', 'IA', 'IIA', 'IIIB', 'IVB', 'VB', 'VIB', 'VIIB', '', 'VIIIB', '', 'IB', 'IIB', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA'];
/** The long table. `marks`: letters on some places; `paint`: colours by sort; `names`: symbols inside; `below`: the two extra rows. `hue` replaces the colours. */
export function longTable(o: { marks?: Record<number, string>; paint?: boolean; names?: boolean; below?: boolean; hue?: (z: number) => string; key?: boolean; small?: boolean; alt?: string }): Svg {
  const w = 28; const [L, U] = o.small ? [4, 4] : [24, 24]; const out: string[] = []; const y0 = (row: number) => U + (row - 1) * w + (row > 7 ? 10 : 0); const H0 = U + 7 * w + (o.below ? 2 * w + 10 : 0) + 6; const W = L + 18 * w + 6;
  if (!o.small) { for (let c = 1; c <= 18; c++) if (COLUMN[c]) { const [p] = [c <= 2 || c >= 13 ? 't2' : 'ts']; out.push(text([L + (c - 0.5) * w, 15], COLUMN[c], { size: 10.5, cls: p })); } for (let r = 1; r <= 7; r++) out.push(text([13, U + (r - 0.5) * w + 5], String(r), { size: 14, cls: 't3' })); }
  for (let z = 1; z <= 118; z++) { const [r, c] = place(z); if (r > 7 && !o.below) continue; const t = sortOf(z); const cls = o.hue ? o.hue(z) : o.paint && t ? TINT[t] : 'f0'; const m = o.marks?.[z]; const [x, y] = [L + (c - 1) * w, y0(r)]; out.push(rect(x, y, w, w, `soft ${m ? 'f3' : cls}`)); if (m) out.push(text([x + w / 2, y + 19], m, { size: 15, cls: 'tw' })); else if (o.names) out.push(text([x + w / 2, y + 18], SYM[z - 1], { size: 12 })); }
  if (!o.small) for (const [r, t] of [[6, '57–71'], [7, '89–103']] as const) out.push(rect(L + 2 * w, y0(r), w, w, 'soft fs'), text([L + 2.5 * w, y0(r) + 17], t, { size: r === 6 ? 9 : 8 }));
  else for (const r of [6, 7]) out.push(rect(L + 2 * w, y0(r), w, w, `soft ${o.hue ? o.hue(57) : 'f0'}`));
  const H = H0 + (o.key ? 26 : 0);
  if (o.key) (['kim loại', 'phi kim', 'khí hiếm'] as Sort[]).forEach((t, i) => out.push(rect(L + 60 + i * 130, H0 + 3, 16, 16, `soft ${TINT[t]}`), text([L + 84 + i * 130, H0 + 17], t, { at: 'start', size: 15 })));
  return svg(W, H, o.alt ?? 'Bảng tuần hoàn các nguyên tố hóa học', ...out);
}
/** The first 20 elements in their main groups. `show`: symbols and numbers; `marks`: letters; `hi`: places to colour. */
export function shortTable(o: { show?: boolean; marks?: Record<number, string>; hi?: (z: number) => boolean; bohr?: boolean; alt?: string }): Svg {
  const [w, h, L, U] = [48, 40, 30, 26]; const out: string[] = [];
  for (let g = 1; g <= 8; g++) out.push(text([L + (g - 0.5) * w, 18], `${ROMAN[g]}A`, { size: 14, cls: 't2' }));
  for (let r = 1; r <= 4; r++) out.push(text([14, U + (r - 0.5) * h + 5], String(r), { size: 15, cls: 't3' }));
  for (const e of FIRST) { const [x, y] = [L + (groupNo(e.z) - 1) * w, U + (periodOf(e.z) - 1) * h]; const m = o.marks?.[e.z]; out.push(rect(x, y, w, h, `l1 ${o.hi?.(e.z) ? 'p5' : 'f0'}`)); if (m) out.push(text([x + w / 2, y + 27], m, { size: 19, cls: 't3' })); else if (o.show) out.push(text([x + 5, y + 13], String(e.z), { at: 'start', size: 11, cls: 'ts' }), text([x + w / 2 + 3, y + 30], e.s, { size: 18 })); }
  out.push(path(`M${L + 2 * w + 8} ${U + 3.5 * h}H${L + 8 * w - 12}`, 'soft dash'));
  return svg(L + 8 * w + 6, U + 4 * h + 6, o.alt ?? 'Hai mươi nguyên tố đầu của bảng tuần hoàn, xếp theo nhóm A và chu kì', ...out);
}
