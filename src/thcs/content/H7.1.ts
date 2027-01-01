import { c4, fill, order, pairs, pickAll, tableFig, withFig } from '../fig/hoa6a';
import { EL, FIRST, atomFig, bohr, el, full, names, nm, outer, shells, type El } from '../fig/nguyentu';
import { gcd, n, opts, round, tf } from '../kit';
import type { Blank, Chapter, Ex, Field, Rand, Rich } from '../types';

/* ---------- Data ---------- */
/** Kinds of atoms that really exist: number of protons -> numbers of neutrons. */
const NUC: Record<number, number[]> = { 1: [0, 1, 2], 2: [1, 2], 3: [3, 4], 4: [5], 5: [5, 6], 6: [6, 7, 8], 7: [7, 8], 8: [8, 9, 10], 9: [10], 10: [10, 11, 12], 11: [12], 12: [12, 13, 14], 13: [14], 14: [14, 15, 16], 15: [16], 16: [16, 17, 18, 20], 17: [18, 20], 18: [18, 20, 22], 19: [20, 22], 20: [20, 22, 23, 24] };
const LIST = Object.entries(NUC).flatMap(([z, l]) => l.map((k): [number, number] => [Number(z), k]));
/** The commonest atom of each element: protons, neutrons. */
const MAIN: [number, number][] = [[3, 4], [4, 5], [5, 6], [6, 6], [7, 7], [8, 8], [9, 10], [10, 10], [11, 12], [12, 12], [13, 14], [14, 14], [15, 16], [16, 16], [17, 18], [18, 22], [19, 20], [20, 20], [24, 28], [25, 30], [26, 30], [29, 34], [30, 34], [35, 44], [47, 60]];
const by = (e: El) => `${e.s} = ${n(e.m)}`;
const boxes = (...items: Blank[]): Field => ({ k: 'blanks', items });
const symBox = (e: El, label = 'Kí hiệu:'): Blank => ({ label, answer: e.s, type: 'chem' });
const list = (s: number[]) => s.map((k, i) => `lớp ${i + 1} có ${k} electron`).join('; ');
const slash = (s: number[]) => s.join('/');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Neighbours in the list of elements with their proton numbers, to look things up. */
const near = (r: Rand, z: number, k = 5) => { const from = Math.max(1, Math.min(21 - k, z - r.int(0, k - 1))); return Array.from({ length: k }, (_, i) => el(from + i)); };
const lookUp = (l: El[]) => `Cho biết số proton: ${l.map((e) => `${e.s} ${e.z}`).join('; ')}.`;

/* ---------- H7.1.01 ---------- */
const sumDiff = (r: Rand): Ex => {
  const [p, k] = r.pick(MAIN); const [S, D] = [2 * p + k, 2 * p - k];
  return { ask: `Một nguyên tử có tổng số hạt proton, neutron và electron là ${S}. Số hạt mang điện nhiều hơn số hạt không mang điện là ${D}. Tìm số hạt mỗi loại.`, field: boxes({ label: 'Số p:', answer: p }, { label: 'Số n:', answer: k }, { label: 'Số e:', answer: p }),
    steps: [`Hạt mang điện là proton và electron. Nguyên tử trung hòa nên số e bằng số p, vậy có $2p$ hạt mang điện và $n$ hạt không mang điện.`, `Tổng số hạt: $2p + n = ${S}$. Hiệu: $2p - n = ${D}$.`, `Cộng hai đẳng thức để mất $n$: $4p = ${S} + ${D} = ${S + D}$, suy ra $p = ${p}$.`, `Số electron cũng là ${p}. Số neutron: $n = ${S} - 2 \\cdot ${p} = ${k}$.`, `Thử lại: $${p} + ${p} + ${k} = ${S}$ và $${2 * p} - ${k} = ${D}$.`],
    slips: { [`${2 * p}`]: 'Đây là tổng số hạt mang điện (cả proton và electron). Còn phải chia đôi.', ...(k !== p ? { [`${k}`]: 'Đây là số neutron.' } : {}) } };
};
const sumMore = (r: Rand): Ex => {
  const [p, k] = r.pick(MAIN.filter(([a, b]) => a !== b)); const S = 2 * p + k; const m = k - p;
  return { ask: `Một nguyên tử có tổng số hạt proton, neutron và electron là ${S}. Trong hạt nhân, số neutron nhiều hơn số proton là ${m}. Tìm số hạt mỗi loại.`, field: boxes({ label: 'Số p:', answer: p }, { label: 'Số n:', answer: k }, { label: 'Số e:', answer: p }),
    steps: ['Nguyên tử trung hòa về điện nên số e bằng số p.', `Số neutron: $n = p + ${m}$. Tổng số hạt: $p + p + (p + ${m}) = ${S}$.`, `Vậy $3p = ${S} - ${m} = ${S - m}$, suy ra $p = ${p}$ và số e là ${p}.`, `$n = ${p} + ${m} = ${k}$. Thử lại: $${p} + ${p} + ${k} = ${S}$.`] };
};
const sumTwice = (r: Rand): Ex => {
  const p = r.pick([6, 7, 8, 10, 12, 14, 16, 20]); const S = 3 * p;
  return { ask: `Một nguyên tử có tổng số hạt proton, neutron và electron là ${S}. Số hạt mang điện gấp 2 lần số hạt không mang điện. Tìm số hạt mỗi loại.`, field: boxes({ label: 'Số p:', answer: p }, { label: 'Số n:', answer: p }, { label: 'Số e:', answer: p }),
    steps: ['Số hạt mang điện gồm proton và electron, bằng nhau, nên là $2p$.', 'Theo đề $2p = 2n$, vậy số neutron bằng số proton: $n = p$.', `Tổng số hạt: $2p + n = 3p = ${S}$, suy ra $p = ${p}$; số n và số e cũng là ${p}.`], slips: { [`${2 * p}`]: 'Đây là số hạt mang điện, gồm cả proton và electron.' } };
};
const askCount = (r: Rand): Ex => {
  const [p, k] = r.pick(LIST.filter(([a]) => a <= 10)); const fig = atomFig(p, k); const s = [`Đếm trong hạt nhân: hạt có dấu + là proton, có ${p}; hạt không có dấu là neutron, có ${k}.`, `Đếm trên các vòng quanh hạt nhân: có ${p} electron, đúng bằng số proton.`];
  const v = r.int(0, 2);
  if (v === 0) return { ask: 'Đếm số hạt mỗi loại trong mô hình nguyên tử.', fig, field: boxes({ label: 'Số proton:', answer: p }, { label: 'Số neutron:', answer: k }, { label: 'Số electron:', answer: p }), steps: s };
  if (v === 1) return { ask: 'Hạt nhân của nguyên tử trong hình có bao nhiêu hạt và mang điện tích bao nhiêu?', fig, field: boxes({ label: 'Số hạt trong hạt nhân:', answer: p + k }, { label: 'Điện tích hạt nhân: +', answer: p }), steps: [s[0], `Số hạt trong hạt nhân: $${p} + ${k} = ${p + k}$.`, `Chỉ proton mang điện, mỗi hạt +1, nên điện tích hạt nhân là +${p}.`], slips: { [`${2 * p + k}`]: 'Electron ở lớp vỏ, không nằm trong hạt nhân.' } };
  return { ask: 'Nguyên tử trong hình có bao nhiêu hạt mang điện và bao nhiêu hạt không mang điện?', fig, field: boxes({ label: 'Hạt mang điện:', answer: 2 * p }, { label: 'Hạt không mang điện:', answer: k }), steps: [...s, `Hạt mang điện gồm proton và electron: $${p} + ${p} = ${2 * p}$. Hạt không mang điện là neutron: ${k}.`], slips: { [`${p}`]: 'Electron cũng là hạt mang điện (điện tích −1).' } };
};
const fillTable = (r: Rand): Ex => {
  const rows = r.mix(MAIN.filter(([p]) => p <= 26)).slice(0, 2); const blanks: Blank[] = []; const steps: Rich[] = []; const names2 = ['X', 'Y'];
  const cells = rows.map(([p, k], i) => {
    const v = r.int(0, 3); const N = names2[i]; const q = (label: string, a: number) => { blanks.push({ label, answer: a }); return '?'; };
    if (v === 0) { steps.push(`${N}: số e bằng số p là ${p}. Trong hạt nhân, chỉ proton mang điện nên điện tích hạt nhân là +${p}.`); return [N, String(p), String(k), q(`${N}, số e:`, p), q(`${N}, điện tích hạt nhân: +`, p)]; }
    if (v === 1) { steps.push(`${N}: điện tích hạt nhân +${p} nghĩa là có ${p} proton. Nguyên tử trung hòa nên có ${p} electron.`); return [N, q(`${N}, số p:`, p), String(k), q(`${N}, số e:`, p), `+${p}`]; }
    if (v === 2) { steps.push(`${N}: số p bằng số e là ${p}. Mỗi proton mang điện tích +1 nên điện tích hạt nhân là +${p}.`); return [N, q(`${N}, số p:`, p), String(k), String(p), q(`${N}, điện tích hạt nhân: +`, p)]; }
    steps.push(`${N}: số p bằng số e là ${p}. Tổng số hạt là ${2 * p + k} nên số n là $${2 * p + k} - ${p} - ${p} = ${k}$.`); return [`${N} (tổng ${2 * p + k} hạt)`, q(`${N}, số p:`, p), q(`${N}, số n:`, k), String(p), `+${p}`];
  });
  return { ask: 'Hoàn thành bảng về hai nguyên tử X và Y (các ô có dấu ?).', fig: tableFig([['Nguyên tử', 'Số p', 'Số n', 'Số e', 'Điện tích hạt nhân'], ...cells], [150, 62, 62, 62, 150], 'Bảng số hạt của hai nguyên tử, một số ô để trống'), field: boxes(...blanks), steps };
};

/* ---------- H7.1.02 ---------- */
/** Wrong ways to fill the shells that students really draw. */
function badShells(z: number): number[][] {
  const s = shells(z); const out: number[][] = []; const add = (l: number[]) => { if (l.every((x) => x > 0 && x < 12) && slash(l) !== slash(s) && !out.some((o) => slash(o) === slash(l))) out.push(l); }; const last = s.length - 1;
  if (last > 0) { add([...s.slice(0, last - 1), s[last - 1] + s[last]]); add([...s.slice(0, last - 1), s[last - 1] - 1, s[last] + 1]); add([...s.slice(0, last - 1), s[last - 1] + 1, s[last] - 1]); }
  if (z > 8) add([8, ...(z > 16 ? [8, z - 16] : [z - 8])]); if (z > 4 && z < 13) add([2, 2, z - 4]); if (z > 2) add([1, ...(z > 9 ? [8, z - 9] : [z - 1])]); add([...s, 1]);
  return out;
}
const readRings = (r: Rand): Ex => {
  const e = r.pick(FIRST); const s = shells(e.z); const v = r.int(0, 1); const fig = bohr(s, v ? '?' : `+${e.z}`);
  if (!v) return { ask: 'Quan sát mô hình nguyên tử. Nguyên tử này có mấy lớp electron, lớp ngoài cùng có mấy electron?', fig, field: boxes({ label: 'Số lớp electron:', answer: s.length }, { label: 'Số electron lớp ngoài cùng:', answer: outer(e.z) }), steps: [`Mỗi vòng quanh hạt nhân là một lớp electron: có ${s.length} lớp.`, `Đếm chấm trên vòng xa hạt nhân nhất: ${outer(e.z)} electron.`] };
  return { ask: 'Hạt nhân trong mô hình bị che số. Đếm electron rồi cho biết điện tích hạt nhân và số proton.', fig, field: boxes({ label: 'Tổng số electron:', answer: e.z }, { label: 'Điện tích hạt nhân: +', answer: e.z }, { label: 'Số proton:', answer: e.z }), steps: [s.length > 1 ? `Cộng electron của các lớp: $${s.join(' + ')} = ${e.z}$.` : `Chỉ có một lớp, đếm được ${e.z} electron.`, `Nguyên tử trung hòa về điện nên số proton bằng số electron là ${e.z}, điện tích hạt nhân là +${e.z}.`] };
};
const putShells = (r: Rand): Ex => {
  const z = r.int(3, 20); const s = shells(z); const how: Rich[] = [`Nguyên tử có ${z} proton nên có ${z} electron.`, `Xếp từ lớp gần hạt nhân ra ngoài, lớp 1 đủ 2 rồi mới sang lớp 2, lớp 2 đủ 8 rồi mới sang lớp 3${z > 18 ? ', lớp 3 có 8 thì xếp tiếp vào lớp 4' : ''}: ${list(s)}.`, `Kiểm tra: $${s.join(' + ')} = ${z}$. Viết gọn: ${slash(s)}.`];
  if (r.yes()) return { ask: `Một nguyên tử có ${z} proton. Xếp electron vào các lớp. Lớp nào không có electron thì điền 0.`, field: boxes(...[0, 1, 2, 3].map((i) => ({ label: `Lớp ${i + 1}:`, answer: s[i] ?? 0 }))), steps: how };
  const bad = r.mix(badShells(z)).slice(0, 3); const rings = Math.max(s.length, ...bad.map((b) => b.length));
  return { ask: `Mô hình nào vẽ đúng nguyên tử có ${z} proton?`, field: opts(bohr(s, `+${z}`, rings), ...bad.map((b) => bohr(b, `+${z}`, rings))), steps: [...how, `Ba mô hình kia xếp ${bad.map(slash).join('; ')}: sai số electron ở một hay nhiều lớp.`] };
};
const fromModel = (r: Rand): Ex => {
  const z = r.int(3, 20); const s = shells(z); const e = el(z); const v = r.int(0, 2); const inner = s.slice(0, -1);
  const add = `Với 20 nguyên tố đầu, các lớp bên trong lần lượt có 2, 8, 8 electron rồi mới đến lớp ngoài: ${inner.map((k, i) => `lớp ${i + 1} có ${k}`).join(', ')}. Tổng số electron: $${s.join(' + ')} = ${z}$.`;
  if (v === 0) return { ask: `Nguyên tử X (thuộc 20 nguyên tố đầu) có ${s.length} lớp electron, lớp ngoài cùng có ${outer(z)} electron. X có bao nhiêu proton?`, field: boxes({ label: 'Số proton:', answer: z }), steps: [add, `Số proton bằng số electron nên X có ${z} proton.`], slips: { [`${outer(z)}`]: 'Đây mới là số electron của lớp ngoài cùng. Cộng thêm các lớp bên trong.', ...(outer(z) < 8 ? { [`${2 + 8 * (s.length - 1)}`]: 'Lớp ngoài cùng của X chưa đủ 8 electron.' } : {}) } };
  if (v === 1) { const l = near(r, z, 4); return { ask: `Mô hình trong hình là của nguyên tố nào?\n${lookUp(l)}`, fig: bohr(s, '?'), field: opts(nm(e), ...l.filter((x) => x.z !== z).map(nm)), steps: [`Đếm electron từng lớp: ${slash(s)}, tổng là ${z}.`, `Số proton bằng số electron là ${z}, ứng với ${full(e)}.`] }; }
  const k = NUC[z][0]; return { ask: `Nguyên tử X (thuộc 20 nguyên tố đầu) có ${s.length} lớp electron, lớp ngoài cùng có ${outer(z)} electron. Hạt nhân của X có ${k} neutron. Tìm số proton và tổng số hạt (p, n, e) của X.`, field: boxes({ label: 'Số proton:', answer: z }, { label: 'Tổng số hạt:', answer: 2 * z + k }), steps: [add, `Số proton bằng số electron: ${z}.`, `Tổng số hạt: $${z} + ${k} + ${z} = ${2 * z + k}$.`] };
};

/* ---------- H7.1.03 ---------- */
const mass = (r: Rand): Ex => {
  const [p, k] = r.pick(LIST); const A = p + k; const v = r.int(0, 2);
  if (v === 0) return { ask: `Một nguyên tử có ${p} proton, ${k} neutron và ${p} electron. Khối lượng nguyên tử gần bằng bao nhiêu amu?`, field: { k: 'blanks', items: [{ answer: A, unit: 'amu' }] }, steps: ['Proton và neutron mỗi hạt nặng khoảng 1 amu. Electron nhẹ hơn khoảng 1 800 lần nên bỏ qua.', `Khối lượng nguyên tử: $${p} + ${k} = ${A}$ (amu).`], slips: { [`${2 * p + k}`]: 'Em đã cộng cả electron. Khối lượng electron rất nhỏ nên bỏ qua.' } };
  if (v === 1) return { ask: `Một nguyên tử có khối lượng khoảng ${A} amu và có ${p} electron. Hạt nhân có bao nhiêu neutron?`, field: { k: 'blanks', items: [{ label: 'Số neutron:', answer: k }] }, steps: [`Nguyên tử trung hòa nên số proton bằng số electron là ${p}.`, `Khối lượng nguyên tử (amu) gần bằng số p cộng số n, nên số n là $${A} - ${p} = ${k}$.`], ...(k !== p ? { slips: { [`${p}`]: 'Số neutron không nhất thiết bằng số proton.' } } : {}) };
  return { ask: `Một nguyên tử có điện tích hạt nhân là +${p}, khối lượng khoảng ${A} amu. Tìm số hạt mỗi loại.`, field: boxes({ label: 'Số p:', answer: p }, { label: 'Số n:', answer: k }, { label: 'Số e:', answer: p }), steps: [`Điện tích hạt nhân +${p} cho biết có ${p} proton, suy ra có ${p} electron.`, `Số proton cộng số neutron gần bằng khối lượng: số n là $${A} - ${p} = ${k}$.`] };
};
const RATIO: [string, string][] = [['Mg', 'C'], ['S', 'O'], ['Ca', 'Ne'], ['Cu', 'S'], ['Cu', 'O'], ['Fe', 'N'], ['Fe', 'Si'], ['Si', 'N'], ['C', 'He'], ['O', 'He'], ['Br', 'Ca'], ['Br', 'Ne'], ['Ag', 'Al'], ['Al', 'Be'], ['S', 'He'], ['Mg', 'He'], ['N', 'Li'], ['Si', 'Li'], ['Br', 'O'], ['Ne', 'He'], ['Ca', 'O'], ['Mg', 'O'], ['Fe', 'Li'], ['Ca', 'He']];
const compare = (r: Rand): Ex => {
  const [a, b] = r.pick(RATIO).map(el); const k = a.m / b.m; const v = r.int(0, 2); const at = `$\\frac{${n(a.m)}}{${n(b.m)}} = ${n(k)}$`;
  if (v === 0) return { ask: `Nguyên tử ${nm(a)} nặng gấp bao nhiêu lần nguyên tử ${nm(b)}?\nCho khối lượng nguyên tử (amu): ${by(a)}; ${by(b)}.`, field: { k: 'blanks', items: [{ answer: k, unit: 'lần' }] }, steps: ['Hỏi "nặng gấp mấy lần" thì lấy khối lượng của nguyên tử đứng trước chia cho khối lượng của nguyên tử đứng sau, cùng đơn vị amu.', `${at}. Vậy nặng gấp ${`$${n(k)}$`} lần.`], slips: { [String(a.m - b.m)]: 'Đây là hiệu khối lượng. Hỏi gấp mấy lần thì phải chia.' } };
  if (v === 1) { const others = r.mix(EL.filter((x) => x.z <= 47 && x.m !== a.m)).slice(0, 3); const all = r.mix([a, ...others]); return { ask: `Nguyên tử X nặng gấp $${n(k)}$ lần nguyên tử ${nm(b)}. X là nguyên tố nào?\nCho khối lượng nguyên tử (amu): ${[...(all.includes(b) ? [] : [b]), ...all].map(by).join('; ')}.`, field: opts(nm(a), ...others.map(nm)), steps: [`Khối lượng của X: $${n(k)} \\cdot ${n(b.m)} = ${n(a.m)}$ (amu).`, `Đối chiếu với các số liệu đã cho: X là ${full(a)}.`] }; }
  const g = gcd(a.m, b.m); const [i, j] = [b.m / g, a.m / g]; const t = r.int(1, i === 1 ? 3 : 2); const [x, y] = [i * t, j * t];
  return { ask: `${x} nguyên tử ${nm(a)} nặng bằng bao nhiêu nguyên tử ${nm(b)}?\nCho khối lượng nguyên tử (amu): ${by(a)}; ${by(b)}.`, field: { k: 'blanks', items: [{ answer: y, unit: 'nguyên tử' }] }, steps: [`Khối lượng ${x} nguyên tử ${a.s}: $${x} \\cdot ${n(a.m)} = ${n(x * a.m)}$ (amu).`, `Số nguyên tử ${b.s} có cùng khối lượng đó: $${n(x * a.m)} : ${n(b.m)} = ${y}$.`] };
};
const GRAM = ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Cr', 'Mn', 'Fe'].map(el);
const toGram = (r: Rand): Ex => {
  const e = r.pick(GRAM); const w = round(e.m * 1.6605, 6); const a = round(w / 10, 2);
  if (r.yes()) return { ask: `Khối lượng nguyên tử của ${nm(e)} là $${n(e.m)}$ amu. Tính khối lượng đó ra gam, viết dạng $a \\cdot 10^{-23}$ g, làm tròn $a$ đến chữ số thập phân thứ hai.\nCho 1 amu $\\approx 1,6605 \\cdot 10^{-24}$ g.`, field: { k: 'blanks', items: [{ label: '$a =$', answer: a, tol: 0.0101 }] }, steps: ['Mỗi amu ứng với $1,6605 \\cdot 10^{-24}$ g nên đổi từ amu ra gam thì nhân.', `$${n(e.m)} \\cdot 1,6605 \\cdot 10^{-24} = ${n(w)} \\cdot 10^{-24}$ (g).`, `Đổi về dạng đề yêu cầu: chia $${n(w)}$ cho 10 và tăng số mũ thêm 1, được $${n(round(w / 10, 6))} \\cdot 10^{-23}$ g. Làm tròn: $a \\approx ${n(a)}$.`], slips: { [String(round(w, 2))]: 'Số này đi với $10^{-24}$. Đề yêu cầu viết với $10^{-23}$.' } };
  const others = r.mix(GRAM.filter((x) => Math.abs(x.m - e.m) > 1)).slice(0, 3); const all = r.mix([e, ...others]);
  return { ask: `Một nguyên tử X có khối lượng khoảng $${n(a)} \\cdot 10^{-23}$ g. X là nguyên tố nào?\nCho 1 amu $\\approx 1,6605 \\cdot 10^{-24}$ g và khối lượng nguyên tử (amu): ${all.map(by).join('; ')}.`, field: opts(nm(e), ...others.map(nm)), steps: ['Đổi từ gam ra amu thì chia cho khối lượng của 1 amu.', `$${n(a)} \\cdot 10^{-23} : (1,6605 \\cdot 10^{-24}) = ${n(round(a * 10, 1))} : 1,6605 \\approx ${n(round((a * 10) / 1.6605, 1))}$ (amu).`, `Gần nhất với ${by(e)}. X là ${nm(e)}.`] };
};

/* ---------- H7.1.04 ---------- */
const symbols = (r: Rand): Ex => {
  const e = r.pick(FIRST); const v = r.int(0, 2); const like = FIRST.filter((x) => x.z !== e.z && (x.s[0] === e.s[0] || x.name[0] === e.name[0])); const rest = r.mix(FIRST.filter((x) => x.z !== e.z && !like.includes(x))); const w = [...r.mix(like).slice(0, 2), ...rest].slice(0, 3);
  const tail = `Kí hiệu ${e.s} là của nguyên tố ${nm(e)}, số proton là ${e.z}.`;
  if (v === 0) return { ask: `Kí hiệu **${e.s}** là của nguyên tố nào?`, field: opts(nm(e), ...w.map(nm)), steps: [tail, `Các kí hiệu còn lại: ${w.map((x) => `${x.s} là ${nm(x)}`).join('; ')}.`] };
  if (v === 1) return { ask: `Viết kí hiệu hóa học của **${nm(e)}**.`, field: boxes(symBox(e)), steps: [tail, e.s.length > 1 ? 'Kí hiệu có hai chữ cái: chữ đầu viết in hoa, chữ sau viết thường.' : 'Kí hiệu có một chữ cái và viết in hoa.'] };
  return { ask: `Nguyên tố ${nm(e)} có kí hiệu nào?`, field: opts(e.s, ...w.map((x) => x.s)), steps: [tail, `Các kí hiệu còn lại: ${w.map((x) => `${x.s} là ${nm(x)}`).join('; ')}.`] };
};
const L4 = ['X', 'Y', 'Z', 'T'];
const sameElement = (r: Rand): Ex => {
  const [z, ks] = r.pick(Object.entries(NUC).filter(([, l]) => l.length > 1).map(([a, l]) => [Number(a), l] as const)); const [k1, k2] = r.mix(ks);
  const used = new Set([z]); const pick = (ok: (p: number, k: number) => boolean) => { const c = r.mix(LIST.filter(([p, k]) => !used.has(p) && ok(p, k)))[0] ?? r.mix(LIST.filter(([p]) => !used.has(p) && Math.abs(p - z) < 4))[0]; used.add(c[0]); return c; };
  const c = pick((p, k) => p + k === z + k1 || p + k === z + k2); const d = pick((_, k) => k === k1 || k === k2);
  const at = r.mix([[z, k1], [z, k2], c, d] as [number, number][]); const same = at.flatMap((x, i) => (x[0] === z ? [i] : [])); const name = (i: number, j: number) => `${L4[i]} và ${L4[j]}`;
  const ask = `Cho bốn nguyên tử:\n${at.map(([p, k], i) => `**${L4[i]}**: ${p} proton, ${k} neutron`).join('\n')}\n`; const why = ['Nguyên tử cùng một nguyên tố hóa học khi có **cùng số proton**, không so số neutron hay khối lượng.', `${name(same[0], same[1])} đều có ${z} proton nên cùng là nguyên tố ${nm(el(z))}, dù số neutron khác nhau.`];
  if (r.yes(0.7)) { const all = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter(([i, j]) => !(i === same[0] && j === same[1])); return { ask: `${ask}Hai nguyên tử nào thuộc cùng một nguyên tố hóa học?`, field: opts(name(same[0], same[1]), ...r.mix(all).slice(0, 3).map(([i, j]) => name(i, j))), steps: why }; }
  return { ask: `${ask}Bốn nguyên tử này thuộc mấy nguyên tố hóa học?`, field: boxes({ label: 'Số nguyên tố:', answer: 3 }), steps: [...why, 'Hai nguyên tử còn lại có số proton khác nhau và khác hai nguyên tử trên. Vậy có 3 nguyên tố.'], slips: { 4: 'Có hai nguyên tử cùng số proton, chúng thuộc cùng một nguyên tố.' } };
};
const TWO = EL.filter((e) => e.s.length === 2);
const fixSymbol = (r: Rand): Ex => {
  const e = r.pick(TWO); const rule = 'Quy tắc: chữ cái đầu viết in hoa, chữ cái sau (nếu có) viết thường.'; const v = r.int(0, 1);
  const forms = [e.s.toUpperCase(), e.s.toLowerCase(), e.s[0].toLowerCase() + e.s[1].toUpperCase()];
  if (v) { const bad = r.pick(forms); return { ask: `Một bạn viết kí hiệu của ${nm(e)} là "${bad}". Viết lại cho đúng.`, field: boxes(symBox(e)), steps: [rule, `Kí hiệu đúng của ${nm(e)} là ${e.s}, không phải "${bad}".`] }; }
  return { ask: `Cách viết nào đúng với kí hiệu của ${nm(e)}?`, field: opts(e.s, ...forms), steps: [rule, `Kí hiệu đúng của ${nm(e)} là ${e.s}. Viết hoa cả hai chữ thì dễ bị đọc thành hai kí hiệu đứng cạnh nhau, như CO là C và O.`] };
};
const whoIs = (r: Rand): Ex => {
  const [p, k] = r.pick(MAIN.filter(([a]) => a <= 20)); const e = el(p); const l = near(r, p); const S = 2 * p + k; const v = r.int(0, 2);
  const tail = `Đối chiếu số proton ${p}: X là ${nm(e)}, kí hiệu ${e.s}.`; const field = boxes({ label: 'Số proton:', answer: p }, symBox(e, 'Kí hiệu của X:'));
  if (v === 0) return { ask: `Nguyên tử của nguyên tố X có tổng số hạt (p, n, e) là ${S}, trong đó hạt mang điện nhiều hơn hạt không mang điện ${2 * p - k} hạt. Tìm X.\n${lookUp(l)}`, field, steps: ['Số e bằng số p nên có $2p$ hạt mang điện (proton và electron), còn $n$ hạt neutron không mang điện.', `Theo đề: $2p + n = ${S}$ và $2p - n = ${2 * p - k}$. Cộng hai đẳng thức để mất $n$: $4p = ${4 * p}$, suy ra $p = ${p}$.`, tail] };
  if (v === 1) return { ask: `Nguyên tử của nguyên tố X có khối lượng khoảng ${p + k} amu, trong hạt nhân có ${k} neutron. Tìm X.\n${lookUp(l)}`, field, steps: [`Khối lượng nguyên tử (amu) gần bằng số p cộng số n, nên số p là $${p + k} - ${k} = ${p}$.`, tail] };
  return { ask: `Nguyên tử của nguyên tố X có tổng số hạt (p, n, e) là ${S}, trong đó có ${k} hạt không mang điện. Tìm X.\n${lookUp(l)}`, field, steps: [`Hạt không mang điện là neutron. Số hạt mang điện: $${S} - ${k} = ${2 * p}$, gồm proton và electron bằng nhau.`, `Số proton: $${2 * p} : 2 = ${p}$.`, tail] };
};

/* ---------- H7.1.05 ---------- */
const VI = EL.filter((e) => e.vi);
const LATIN: Record<string, string> = { Na: 'natrium', K: 'kalium', Fe: 'ferrum', Cu: 'cuprum', Ag: 'argentum', Au: 'aurum', Pb: 'plumbum', Sn: 'stannum', Hg: 'hydrargyrum' };
const line = (e: El) => `${e.s}: ${e.name}${e.vi ? `, tên Việt là ${e.vi}` : ''}${LATIN[e.s] ? ` (tên Latin ${LATIN[e.s]})` : ''}`;
const three = (r: Rand): Ex => {
  const four = r.mix(VI).slice(0, 4); const v = r.int(0, 3); const steps = four.map((e) => `${line(e)}.`);
  const make = (ask: Rich, a: (e: El) => string, b: (e: El) => string): Ex => ({ ask, field: { k: 'match', pairs: four.map((e) => [a(e), b(e)]) }, steps });
  if (v === 0) return make('Ghép tên tiếng Việt với tên tiếng Anh của nguyên tố.', (e) => e.vi!, (e) => e.name);
  if (v === 1) return make('Ghép kí hiệu hóa học với tên tiếng Anh của nguyên tố.', (e) => e.s, (e) => e.name);
  if (v === 2) return make('Ghép tên tiếng Việt với kí hiệu hóa học của nguyên tố.', (e) => e.vi!, (e) => e.s);
  const lat = r.mix(VI.filter((e) => LATIN[e.s])).slice(0, 4); return { ask: 'Kí hiệu của các nguyên tố này lấy từ tên Latin. Ghép tên Latin với tên tiếng Anh.', field: { k: 'match', pairs: lat.map((e) => [LATIN[e.s], e.name]) }, steps: lat.map((e) => `Kí hiệu ${e.s} lấy từ chữ ${LATIN[e.s]}. Tên hiện dùng: ${nm(e)}.`) };
};
const OLD: [string, string][] = [['hiđro', 'H'], ['heli', 'He'], ['liti', 'Li'], ['beri', 'Be'], ['bo', 'B'], ['cacbon', 'C'], ['oxi', 'O'], ['flo', 'F'], ['magie', 'Mg'], ['silic', 'Si'], ['photpho', 'P'], ['clo', 'Cl'], ['agon', 'Ar'], ['canxi', 'Ca'], ['crom', 'Cr'], ['mangan', 'Mn'], ['niken', 'Ni'], ['brom', 'Br'], ['iot', 'I'], ['bari', 'Ba']];
/** Spellings that mix the old and the new name. */
const HALF: Record<string, string[]> = { H: ['hidrogen', 'hydrogene'], He: ['helum', 'hellium'], Li: ['lithi', 'litium'], Be: ['berylium', 'berium'], B: ['bohrium', 'borone'], C: ['cacbonium', 'carbone'], O: ['oxigen', 'oxide'], F: ['flourine', 'fluoride'], Mg: ['magnesum', 'manganese'], Si: ['silicone', 'silicium'], P: ['photphorus', 'potassium'], Cl: ['chloride', 'clorine'], Ar: ['argone', 'agonium'], Ca: ['calsium', 'canxium'], Cr: ['cromium', 'chrome'], Mn: ['mangane', 'magnesium'], Ni: ['nikel', 'nickle'], Br: ['bromide', 'bromium'], I: ['iodide', 'iotine'], Ba: ['baryum', 'berium'] };
const toNew = (r: Rand): Ex => {
  const [old, s] = r.pick(OLD); const e = el(s); const steps = [`"${cap(old)}" là tên gọi cũ. Chương trình hiện hành dùng tên quốc tế: ${e.name}, kí hiệu ${s}.`];
  if (r.yes()) return { ask: `Sách cũ gọi một nguyên tố là "${old}" (kí hiệu ${s}). Tên của nguyên tố này trong chương trình hiện hành là gì?`, field: { k: 'blanks', items: [{ label: 'Tên:', answer: e.name, type: 'text', ...(names(e).length > 1 ? { accept: names(e).slice(1) } : {}) }] }, steps, slips: { [old]: 'Đây là tên cũ. Đề hỏi tên trong chương trình hiện hành.' } };
  return { ask: `Tên của nguyên tố có kí hiệu ${s} trong chương trình hiện hành là gì?`, field: opts(e.name, old, ...HALF[s]), steps: [...steps, 'Hai cách viết còn lại sai chính tả hoặc là tên của nguyên tố khác, chất khác.'], slips: { [old]: 'Đây là tên cũ. Đề hỏi tên trong chương trình hiện hành.' } };
};
const HARD: [string, string, string][] = [['K', 'P', 'P là phosphorus. Potassium lấy kí hiệu từ tên Latin kalium.'], ['Na', 'S', 'S là sulfur (lưu huỳnh). Sodium lấy kí hiệu từ tên Latin natrium.'], ['Fe', 'I', 'I là iodine. Iron lấy kí hiệu từ tên Latin ferrum.'], ['Cu', 'Co', 'Co là cobalt. Copper lấy kí hiệu từ tên Latin cuprum.'], ['Ag', 'Si', 'Si là silicon. Silver lấy kí hiệu từ tên Latin argentum.'], ['Au', 'Ag', 'Ag là silver (bạc).'], ['Pb', 'Li', 'Li là lithium. Lead lấy kí hiệu từ tên Latin plumbum.'], ['Sn', 'Ti', 'Ti là titanium. Tin lấy kí hiệu từ tên Latin stannum.'], ['Hg', 'Mg', 'Mg là magnesium. Mercury lấy kí hiệu từ tên Latin hydrargyrum.'], ['Al', 'Ag', 'Ag là silver (bạc).'], ['Zn', 'Z', 'Kí hiệu này có hai chữ cái.'], ['S', 'Su', 'Kí hiệu này chỉ có một chữ cái.'], ['N', 'Ni', 'Ni là nickel.']];
const fromName = (r: Rand): Ex => {
  const [s, bad, say] = r.pick(HARD); const e = el(s); const eng = r.yes();
  if (r.yes(0.7)) return { ask: `Viết kí hiệu hóa học của nguyên tố **${eng ? e.name : e.vi}**.`, field: boxes(symBox(e)), steps: [`${line(e)}.`, `Hay viết nhầm là ${bad}. ${say}`], slips: { [bad]: say } };
  const w = r.mix(VI.filter((x) => x.s !== s && x.s !== bad)).slice(0, 2).map((x) => x.s);
  return { ask: `Nguyên tố **${eng ? e.name : e.vi}** có kí hiệu nào?`, field: opts(s, bad, ...w), steps: [`${line(e)}.`, `Hay chọn nhầm ${bad}. ${say}`], slips: { [bad]: say } };
};

const chapter: Chapter = {
  id: 'H7.1', name: 'Nguyên tử và nguyên tố hóa học', lessons: [
    {
      id: 'H7.1.01', title: 'Cấu tạo nguyên tử', use: 'Biết bên trong mọi chất có những hạt gì, từ đó hiểu vì sao các chất khác nhau.', need: ['H6.1.03'],
      formulas: [{ name: 'Nguyên tử trung hòa về điện', tex: '\\text{số p} = \\text{số e}', when: 'Đúng với mọi nguyên tử. Điện tích hạt nhân bằng + (số p).', keys: ['proton', 'electron', 'điện tích hạt nhân'] }, { name: 'Tổng số hạt của nguyên tử', tex: 'S = 2p + n', when: '$p$ là số proton (cũng là số electron), $n$ là số neutron.', keys: ['tổng số hạt', 'neutron'] }],
      core: ['**Nguyên tử** là hạt vô cùng nhỏ, tạo nên các chất. Nguyên tử gồm **hạt nhân** ở giữa và **vỏ electron** bao quanh.', { fig: atomFig(3, 4), cap: 'Nguyên tử lithium. Hạt nhân được vẽ to hơn thực tế rất nhiều lần.' }, { table: [['Hạt', 'Kí hiệu', 'Điện tích', 'Vị trí'], ['Proton', 'p', '+1', 'hạt nhân'], ['Neutron', 'n', '0 (không mang điện)', 'hạt nhân'], ['Electron', 'e', '−1', 'lớp vỏ']] }, 'Nguyên tử **trung hòa về điện**: số proton **bằng** số electron. Số neutron có thể bằng hoặc khác số proton.'],
      why: ['Mỗi proton mang +1, mỗi electron mang −1. Cả nguyên tử không mang điện nên phần dương và phần âm phải vừa đủ bù nhau: số p bằng số e.', 'Neutron không mang điện nên thêm hay bớt neutron không làm thay đổi điện tích. Vì thế số neutron không bị buộc phải bằng số proton.'],
      example: { ask: 'Một nguyên tử có tổng số hạt là 34, số hạt mang điện nhiều hơn số hạt không mang điện là 10. Tìm số p, n, e.', steps: ['Số e bằng số p nên có $2p$ hạt mang điện, còn $n$ hạt không mang điện.', '$2p + n = 34$ và $2p - n = 10$.', 'Cộng hai đẳng thức: $4p = 44$ nên $p = 11$, số e cũng là 11.', '$n = 34 - 22 = 12$. Thử lại: $22 - 12 = 10$. Đúng.'] },
      mistakes: ['Cho rằng nguyên tử nào cũng có số neutron bằng số proton. Ví dụ sodium (natri) có 11 proton nhưng có 12 neutron.', 'Quên electron khi đếm hạt mang điện. Hạt mang điện gồm **cả** proton và electron.'],
      trick: [{ name: 'Tính nhanh số proton', body: 'Biết tổng số hạt $S$ và hiệu $D$ (hạt mang điện trừ hạt không mang điện) thì $p = \\frac{S + D}{4}$.', because: '$S = 2p + n$ và $D = 2p - n$. Cộng lại thì $n$ mất đi, còn $S + D = 4p$.', when: 'Chỉ dùng khi hiệu là hạt mang điện trừ hạt không mang điện. Làm tự luận thì viết hai đẳng thức trước.' }],
      kinds: [
        { id: 'H7.1.01a', name: 'Các hạt trong nguyên tử', lv: [1, 2], bank: [
          c4(1, 'Hạt nào trong nguyên tử mang điện tích âm?', 'Electron', [['Proton', 'Proton mang điện tích dương +1.'], ['Neutron', 'Neutron không mang điện.'], ['Hạt nhân', 'Hạt nhân chứa proton nên mang điện tích dương.']], 'Electron mang điện tích −1 và ở lớp vỏ.', 'Proton mang +1, neutron không mang điện. Hạt nhân có proton nên mang điện dương.'),
          c4(1, 'Hạt nhân của hầu hết các nguyên tử được tạo nên từ những hạt nào?', 'Proton và neutron', ['Proton và electron', 'Neutron và electron', 'Proton, neutron và electron'], 'Proton và neutron nằm trong hạt nhân. Electron chuyển động ở lớp vỏ, bên ngoài hạt nhân.', 'Riêng nguyên tử hydrogen phổ biến nhất chỉ có 1 proton, không có neutron.'),
          c4(1, 'Neutron có đặc điểm nào?', 'Nằm trong hạt nhân, không mang điện', ['Nằm trong hạt nhân, mang điện tích +1', 'Nằm ở lớp vỏ, không mang điện', 'Nằm ở lớp vỏ, mang điện tích −1'], 'Neutron ở trong hạt nhân cùng proton và không mang điện.', 'Mang +1 trong hạt nhân là proton. Mang −1 ở lớp vỏ là electron. Không có hạt không mang điện nào ở lớp vỏ.'),
          pairs(1, 'Ghép mỗi hạt hoặc phần của nguyên tử với mô tả đúng.', [['Proton', 'mang điện tích +1, ở trong hạt nhân'], ['Neutron', 'không mang điện, ở trong hạt nhân'], ['Electron', 'mang điện tích −1, ở ngoài hạt nhân'], ['Hạt nhân', 'phần ở giữa, mang điện tích dương']], 'Nhớ theo vị trí: trong hạt nhân có proton (+1) và neutron (0); ngoài vỏ có electron (−1).', 'Hạt nhân mang điện dương vì chứa proton, còn neutron không làm thay đổi điện tích.'),
          withFig(pairs(1, 'Ghép kí hiệu a, b, c trong hình với tên của hạt.', [['a', 'proton'], ['b', 'neutron'], ['c', 'electron']], 'Hạt a nằm trong hạt nhân và có dấu + nên là proton.', 'Hạt b cũng nằm trong hạt nhân nhưng không có dấu nên là neutron.', 'Hạt c nằm trên các vòng bên ngoài nên là electron.'), atomFig(5, 6, ['a', 'b', 'c'])),
          c4(1, 'Vì sao nói nguyên tử trung hòa về điện?', 'Vì số proton bằng số electron', [['Vì số proton bằng số neutron', 'Neutron không mang điện nên không bù được điện tích của proton.'], 'Vì nguyên tử không có hạt mang điện', 'Vì hạt nhân không mang điện tích'], 'Proton +1 và electron −1 có số lượng bằng nhau nên tổng điện tích bằng 0.', 'Nguyên tử vẫn có hạt mang điện, chỉ là điện tích dương và âm bù hết nhau.'),
          c4(1, 'So với cả nguyên tử, hạt nhân có kích thước thế nào?', 'Nhỏ hơn hàng chục nghìn lần', ['Nhỏ hơn khoảng 2 lần', 'Nhỏ hơn khoảng 100 lần', 'Gần bằng cả nguyên tử'], 'Đường kính hạt nhân nhỏ hơn đường kính nguyên tử khoảng 10 000 đến 100 000 lần.', 'Nếu nguyên tử to bằng sân vận động thì hạt nhân chỉ như viên bi đặt giữa sân. Trong hình vẽ, hạt nhân luôn được phóng to để dễ nhìn.'),
          c4(2, 'Nguyên tử calcium có 20 proton. Nếu chỉ biết điều này, em chắc chắn suy ra được điều gì?', 'Nguyên tử calcium có 20 electron', [['Nguyên tử calcium có 20 neutron', 'Số neutron không buộc phải bằng số proton. Có nguyên tử calcium chứa 24 neutron.'], 'Nguyên tử calcium có 40 hạt tất cả', 'Hạt nhân calcium có 20 hạt'], 'Nguyên tử trung hòa về điện nên số e bằng số p là 20.', 'Chưa biết số neutron thì chưa biết số hạt trong hạt nhân và tổng số hạt.'),
          c4(2, 'Điện tích hạt nhân của một nguyên tử là +13. Câu nào đúng?', 'Nguyên tử có 13 electron ở lớp vỏ', ['Hạt nhân có tất cả 13 hạt', 'Lớp vỏ có điện tích là +13', 'Nguyên tử có 13 neutron'], 'Chỉ proton tạo nên điện tích hạt nhân, nên +13 nghĩa là có 13 proton. Số electron bằng số proton là 13.', 'Trong hạt nhân còn có neutron nên tổng số hạt lớn hơn 13. Lớp vỏ mang điện tích âm: −13.'),
          c4(2, 'Thêm 1 neutron vào hạt nhân của một nguyên tử thì đại lượng nào thay đổi?', 'Khối lượng của nguyên tử', ['Điện tích của hạt nhân', 'Số electron của nguyên tử', 'Điện tích của lớp vỏ'], 'Neutron có khối lượng gần bằng proton nên nguyên tử nặng thêm.', 'Neutron không mang điện nên điện tích hạt nhân giữ nguyên, số electron cũng không cần thay đổi.'),
          c4(2, 'Hạt nhân nào có điện tích lớn nhất?', 'Hạt nhân có 9 proton, 10 neutron', ['Hạt nhân có 8 proton, 10 neutron', 'Hạt nhân có 7 proton, 8 neutron', 'Hạt nhân có 6 proton, 8 neutron'], 'Điện tích hạt nhân chỉ do proton quyết định. So số proton: 9 là lớn nhất.', 'Số neutron không ảnh hưởng vì neutron không mang điện.'),
          tf(2, 'Nguyên tử phosphorus có 15 proton và 16 neutron. Mỗi câu đúng hay sai?', [['Nguyên tử có 15 electron.', true, 'Số e bằng số p.'], ['Điện tích hạt nhân là +31.', false, 'Chỉ 15 proton mang điện nên điện tích là +15.'], ['Tổng số hạt của nguyên tử là 46.', true, '$15 + 16 + 15 = 46$.'], ['Số hạt không mang điện nhiều hơn số hạt mang điện.', false, 'Mang điện: $15 + 15 = 30$ hạt; không mang điện: 16 hạt.']], 'Bắt đầu từ số proton: suy ra số electron và điện tích hạt nhân, rồi mới tính tổng số hạt.'),
          tf(2, 'Xét các câu về cấu tạo nguyên tử. Mỗi câu đúng hay sai?', [['Có nguyên tử không chứa neutron.', true, 'Nguyên tử hydrogen phổ biến nhất chỉ có 1 proton và 1 electron.'], ['Trong mọi nguyên tử, số proton bằng số neutron.', false, 'Chỉ số proton và số electron luôn bằng nhau. Ví dụ fluorine có 9 proton, 10 neutron.'], ['Phần lớn thể tích của nguyên tử là khoảng trống.', true, 'Hạt nhân rất nhỏ, electron cũng rất nhỏ, giữa chúng là khoảng trống.'], ['Hạt nhân của mọi nguyên tử đều mang điện tích dương.', true, 'Hạt nhân nào cũng có ít nhất 1 proton.']], 'Chú ý những câu có từ "mọi": chỉ cần một ví dụ ngược lại là câu đó sai.'),
        ] },
        { id: 'H7.1.01b', name: 'Đếm hạt trong mô hình nguyên tử', lv: [1], gen: askCount },
        { id: 'H7.1.01c', name: 'Điền bảng số p, n, e', lv: [2], gen: fillTable },
        { id: 'H7.1.01d', name: 'Tìm p, n, e từ tổng số hạt', lv: [3], gen: (r) => r.pick([sumDiff, sumDiff, sumMore, sumTwice])(r) },
      ],
    },
    {
      id: 'H7.1.02', title: 'Mô hình nguyên tử của Rutherford và Bohr', use: 'Vẽ được các lớp electron, từ đó đoán tính chất và vị trí của nguyên tố trong bảng tuần hoàn.', need: ['H7.1.01'],
      core: ['Theo mô hình Rutherford và Bohr, electron chuyển động quanh hạt nhân và xếp thành **từng lớp**, từ trong ra ngoài.', { fig: bohr(shells(11), '+11'), cap: 'Nguyên tử sodium (natri), 11 electron, xếp 2/8/1.' }, { table: [['Lớp', '1 (gần hạt nhân nhất)', '2', '3', '4'], ['Số electron (20 nguyên tố đầu)', 'tối đa 2', 'tối đa 8', 'đủ 8 thì sang lớp 4', 'phần còn lại']] }, 'Cách xếp: lấy số electron bằng số proton, xếp đầy lớp trong rồi mới sang lớp ngoài. Ví dụ K (19): **2/8/8/1**; Ca (20): **2/8/8/2**.', 'Electron ở lớp xa hạt nhân nhất gọi là **electron lớp ngoài cùng**. Chúng quyết định phần lớn tính chất hóa học của nguyên tố.'],
      why: ['Hạt nhân mang điện dương hút electron mang điện âm. Càng gần hạt nhân, lực hút càng mạnh, nên electron xếp vào lớp trong trước.', 'Lớp trong hẹp nên chứa ít electron: lớp 1 chỉ chứa được 2. Lớp 3 thật ra chứa được tới 18, nhưng với 20 nguyên tố đầu, khi lớp 3 có 8 electron thì electron tiếp theo xếp vào lớp 4.'],
      example: { ask: 'Nguyên tử sulfur (lưu huỳnh) có 16 proton. Vẽ mô hình và cho biết số electron lớp ngoài cùng.', fig: bohr(shells(16), '+16'), steps: ['Số electron bằng số proton: 16.', 'Lớp 1 xếp 2, còn $16 - 2 = 14$. Lớp 2 xếp 8, còn $14 - 8 = 6$. Lớp 3 xếp 6.', 'Mô hình: 2/8/6. Có 3 lớp, lớp ngoài cùng có 6 electron.'] },
      mistakes: ['Nhảy sang lớp mới khi lớp trong chưa đầy, hoặc xếp quá 2 electron vào lớp 1.', 'Xếp K thành 2/8/9. Đúng là 2/8/8/1.', 'Tin rằng electron chạy đúng theo các vòng tròn như hình vẽ. Đây chỉ là mô hình đơn giản để dễ hình dung.'],
      kinds: [
        { id: 'H7.1.02a', name: 'Đọc mô hình các lớp electron', lv: [1], gen: readRings },
        { id: 'H7.1.02b', name: 'Xếp electron vào các lớp', lv: [2], gen: putShells },
        { id: 'H7.1.02c', name: 'Tìm nguyên tử từ mô hình', lv: [3], gen: fromModel },
        { id: 'H7.1.02d', name: 'Hiểu đúng về mô hình nguyên tử', lv: [1, 2], bank: [
          c4(1, 'Lớp electron gần hạt nhân nhất chứa được nhiều nhất bao nhiêu electron?', '2 electron', ['1 electron', ['8 electron', '8 là số electron tối đa của lớp thứ hai.'], '18 electron'], 'Lớp thứ nhất nhỏ nhất, chỉ chứa tối đa 2 electron.', 'Lớp thứ hai mới chứa được tối đa 8 electron.'),
          c4(1, 'Trong mô hình của Rutherford và Bohr, nguyên tử giống với hệ nào nhất?', 'Mặt Trời và các hành tinh', ['Quả bóng đặc ruột đồng nhất', 'Tổ ong gồm các ô liền nhau', 'Bánh có nho rải khắp bên trong'], 'Hạt nhân ở giữa như Mặt Trời, electron chuyển động xung quanh như các hành tinh.', 'Quả bóng đặc và bánh nho là cách hình dung cũ hơn, khi người ta chưa biết có hạt nhân.'),
          c4(1, 'Khi xếp electron vào các lớp, ta xếp theo thứ tự nào?', 'Từ lớp trong ra lớp ngoài', ['Từ lớp ngoài vào lớp trong', 'Chia đều cho các lớp', 'Lớp nào rộng nhất thì xếp trước'], 'Lớp gần hạt nhân bị hút mạnh nhất nên được xếp trước. Đầy lớp trong mới sang lớp ngoài.'),
          c4(1, 'Nguyên tử carbon xếp electron là 2/4. Số electron lớp ngoài cùng là bao nhiêu?', '4', ['2', '6', '8'], 'Viết 2/4 nghĩa là lớp thứ nhất có 2, lớp thứ hai có 4. Lớp thứ hai ở ngoài cùng nên có 4 electron.', '2 là số electron của lớp trong, 6 là tổng số electron.'),
          c4(1, 'Nguyên tử nào chỉ có một lớp electron?', 'Helium (2 proton)', ['Lithium (3 proton)', 'Carbon (6 proton)', 'Neon (10 proton)'], 'Lớp thứ nhất chứa tối đa 2 electron, nên chỉ hydrogen và helium có một lớp.', 'Lithium có 3 electron nên electron thứ ba phải sang lớp hai.'),
          tf(1, 'Nguyên tử aluminium (nhôm) xếp electron là 2/8/3. Mỗi câu đúng hay sai?', [['Nguyên tử có 3 lớp electron.', true, 'Có ba số ứng với ba lớp.'], ['Lớp ngoài cùng có 8 electron.', false, 'Lớp ngoài cùng là lớp thứ ba, có 3 electron.'], ['Nguyên tử có 13 electron.', true, '$2 + 8 + 3 = 13$.'], ['Lớp gần hạt nhân nhất có 2 electron.', true, 'Số viết đầu tiên là của lớp trong cùng.']], 'Đọc dãy số từ trái sang phải là đi từ lớp trong ra lớp ngoài.'),
          c4(2, 'Vì sao nguyên tử potassium (kali), 19 proton, có 4 lớp electron?', 'Vì lớp 3 đã có 8 nên electron cuối sang lớp 4', [['Vì lớp 3 chỉ chứa được 8 electron ở mọi nguyên tử', 'Lớp 3 có thể chứa tới 18 electron, ví dụ ở nguyên tử copper (đồng). Quy tắc dừng ở 8 chỉ dùng cho 20 nguyên tố đầu.'], 'Vì số lớp electron bằng số neutron chia cho 5', 'Vì lớp 1 của potassium chỉ có 1 electron'], 'Xếp 19 electron: 2/8/8/1. Khi lớp 3 đã có 8, electron thứ 19 xếp vào lớp 4.', 'Lớp 3 chứa được nhiều hơn 8 ở những nguyên tử lớn hơn, nên không nói "lớp 3 tối đa 8 ở mọi nguyên tử".'),
          c4(2, 'Cách xếp electron nào đúng cho nguyên tử có 14 proton?', '2/8/4', ['8/2/4', '2/6/6', '2/4/8'], 'Lớp 1 đủ 2, lớp 2 đủ 8, còn $14 - 10 = 4$ electron ở lớp 3.', 'Các cách kia có tổng bằng 14 nhưng xếp quá số ở lớp 1, hoặc sang lớp 3 khi lớp 2 chưa đủ 8.'),
          c4(2, 'Hai nguyên tử nào có số electron lớp ngoài cùng bằng nhau?', 'Lithium (3) và sodium (11)', ['Lithium (3) và beryllium (4)', 'Oxygen (8) và neon (10)', 'Carbon (6) và nitrogen (7)'], 'Li xếp 2/1, Na xếp 2/8/1: đều có 1 electron lớp ngoài cùng.', 'Be có 2; O có 6, Ne có 8; C có 4, N có 5. Các cặp này chỉ giống nhau ở số lớp hoặc đứng gần nhau.'),
          c4(2, 'Điều nào là hạn chế của mô hình vẽ electron trên các vòng tròn?', 'Electron không thật sự chạy trên vòng cố định', ['Hạt nhân không thật sự nằm ở giữa nguyên tử', 'Electron thật ra không mang điện tích âm', 'Số electron thật ra ít hơn số proton'], 'Mô hình giúp đếm electron ở mỗi lớp. Trong thực tế electron chuyển động rất nhanh quanh hạt nhân, không theo đường tròn định sẵn.', 'Các ý còn lại đều trái với cấu tạo nguyên tử: hạt nhân ở giữa, electron mang điện âm, số e bằng số p.'),
          tf(2, 'So sánh nguyên tử fluorine (9 proton) và chlorine (17 proton). Mỗi câu đúng hay sai?', [['Hai nguyên tử có số lớp electron bằng nhau.', false, 'F xếp 2/7 có 2 lớp, Cl xếp 2/8/7 có 3 lớp.'], ['Hai nguyên tử có số electron lớp ngoài cùng bằng nhau.', true, 'Đều có 7 electron lớp ngoài cùng.'], ['Lớp thứ hai của chlorine có 8 electron.', true, 'Cl xếp 2/8/7.'], ['Fluorine cần thêm 2 electron nữa thì lớp ngoài cùng đủ 8.', false, 'Lớp ngoài cùng đang có 7, chỉ cần thêm 1.']], 'Viết cách xếp electron của từng nguyên tử rồi mới so sánh: F là 2/7, Cl là 2/8/7.'),
          order(2, 'Sắp xếp các bước xếp electron cho nguyên tử có 15 proton.', ['Từ số proton suy ra nguyên tử có 15 electron.', 'Xếp 2 electron vào lớp thứ nhất, còn 13.', 'Xếp 8 electron vào lớp thứ hai, còn 5.', 'Xếp 5 electron còn lại vào lớp thứ ba.', 'Cộng các lớp để kiểm tra: 2 + 8 + 5 = 15.'], undefined, 'Phải biết có bao nhiêu electron trước, rồi xếp từ trong ra ngoài, cuối cùng cộng lại để kiểm tra.'),
        ] },
      ],
    },
    {
      id: 'H7.1.03', title: 'Khối lượng nguyên tử', use: 'So sánh nguyên tử nặng nhẹ, chuẩn bị cho mọi bài tính toán hóa học về sau.', need: ['H7.1.01'],
      formulas: [{ name: 'Khối lượng nguyên tử', tex: 'm \\approx (p + n) \\text{ amu}', when: '$p$ là số proton, $n$ là số neutron. Bỏ qua electron vì quá nhẹ.', keys: ['amu', 'khối lượng nguyên tử'] }, { name: 'Đổi amu ra gam', tex: '1 \\text{ amu} \\approx 1,6605 \\cdot 10^{-24} \\text{ g}', when: 'Đổi amu ra gam thì nhân, đổi gam ra amu thì chia.', keys: ['đơn vị khối lượng nguyên tử', 'gam'] }],
      core: ['Nguyên tử quá nhẹ nên người ta dùng đơn vị riêng: **amu** (đơn vị khối lượng nguyên tử).', { table: [['Hạt', 'Khối lượng'], ['Proton', '$\\approx 1$ amu'], ['Neutron', '$\\approx 1$ amu'], ['Electron', '$\\approx 0,00055$ amu, coi như không đáng kể']] }, 'Hầu hết khối lượng nguyên tử tập trung ở **hạt nhân**. Vì vậy khối lượng nguyên tử (amu) gần bằng **số p cộng số n**.', 'Muốn biết A nặng gấp mấy lần B: lấy khối lượng nguyên tử của A **chia** cho của B.'],
      why: ['1 amu được quy ước bằng $\\frac{1}{12}$ khối lượng của nguyên tử carbon có 6 proton và 6 neutron. Hạt nhân này có 12 hạt nặng gần bằng nhau, nên mỗi hạt nặng khoảng 1 amu.', 'Electron nhẹ hơn proton khoảng 1 800 lần. Nguyên tử sodium có 11 electron, cả 11 hạt chỉ nặng khoảng $0,006$ amu, rất nhỏ so với 23 amu.'],
      example: { ask: 'Nguyên tử aluminium (nhôm) có 13 proton, 14 neutron. Tính khối lượng theo amu. Nó nặng gấp mấy lần nguyên tử beryllium (9 amu)?', steps: ['Cộng số hạt trong hạt nhân: $13 + 14 = 27$ (amu).', 'Lấy khối lượng nhôm chia cho khối lượng beryllium: $27 : 9 = 3$.', 'Nguyên tử nhôm nặng gấp 3 lần nguyên tử beryllium.'] },
      mistakes: ['Cộng cả electron: $13 + 14 + 13 = 40$ amu là sai.', 'Viết nguyên tử carbon nặng 12 g. Đúng là 12 **amu**, tức khoảng $1,99 \\cdot 10^{-23}$ g.', 'Lấy hiệu khi đề hỏi "nặng gấp mấy lần".'],
      kinds: [
        { id: 'H7.1.03a', name: 'Đơn vị amu và khối lượng các hạt', lv: [1, 2], bank: [
          c4(1, 'Đơn vị nào thường dùng cho khối lượng của một nguyên tử?', 'amu', ['gam', 'miligam', 'kilôgam'], 'Một nguyên tử chỉ nặng cỡ $10^{-24}$ đến $10^{-22}$ gam, viết bằng gam rất dài. Vì vậy người ta dùng amu.'),
          c4(1, 'Khối lượng nguyên tử tập trung hầu hết ở đâu?', 'Hạt nhân', ['Lớp electron ngoài cùng', 'Toàn bộ lớp vỏ', 'Chia đều cho hạt nhân và lớp vỏ'], 'Hạt nhân chứa proton và neutron, mỗi hạt nặng khoảng 1 amu.', 'Lớp vỏ chỉ có electron, nhẹ hơn khoảng 1 800 lần nên không đáng kể.'),
          c4(1, 'Hai loại hạt nào có khối lượng gần bằng nhau?', 'Proton và neutron', ['Proton và electron', 'Neutron và electron', 'Cả ba loại hạt'], 'Proton và neutron đều nặng khoảng 1 amu. Electron nhẹ hơn hẳn, khoảng $0,00055$ amu.'),
          c4(1, '1 amu được quy ước bằng bao nhiêu?', '$\\frac{1}{12}$ khối lượng một nguyên tử carbon-12', ['$\\frac{1}{12}$ khối lượng một nguyên tử hydrogen', 'Khối lượng của một nguyên tử carbon-12', 'Khối lượng của 12 hạt electron'], 'Carbon-12 là nguyên tử carbon có 6 proton và 6 neutron. Chia khối lượng của nó thành 12 phần bằng nhau, mỗi phần là 1 amu.', 'Cả nguyên tử carbon-12 nặng 12 amu, không phải 1 amu.'),
          fill(1, 'Điền số thích hợp. Khối lượng một proton khoảng ……… amu, một neutron khoảng ……… amu.', [{ label: 'Proton:', answer: 1, unit: 'amu' }, { label: 'Neutron:', answer: 1, unit: 'amu' }], 'Hai loại hạt trong hạt nhân nặng gần bằng nhau, mỗi hạt khoảng 1 amu.'),
          c4(1, 'Khi tính gần đúng khối lượng nguyên tử, ta bỏ qua khối lượng của hạt nào?', 'Electron', ['Neutron', 'Proton', 'Proton và electron'], 'Electron quá nhẹ so với proton và neutron nên bỏ qua gần như không làm thay đổi kết quả.', 'Neutron không mang điện nhưng nặng khoảng 1 amu, không được bỏ qua.'),
          c4(2, 'Một bạn viết: "Nguyên tử oxygen có 8 p, 8 n, 8 e nên nặng 24 amu". Bạn sai ở đâu?', 'Đã cộng cả số electron', ['Đã quên nhân số neutron với 2', 'Đã lấy sai số proton', 'Phải viết đơn vị là gam'], 'Khối lượng nguyên tử gần bằng số p cộng số n: $8 + 8 = 16$ amu.', '24 là tổng số hạt, không phải khối lượng.'),
          c4(2, 'Hai nguyên tử khác nhau đều có 7 proton, một nguyên tử có 7 neutron, một nguyên tử có 8 neutron. So sánh nào đúng?', 'Khác khối lượng, cùng điện tích hạt nhân', ['Cùng khối lượng, khác điện tích hạt nhân', 'Khác cả khối lượng và điện tích hạt nhân', 'Cùng cả khối lượng và điện tích hạt nhân'], 'Cùng 7 proton nên điện tích hạt nhân đều là +7.', 'Khối lượng khoảng 14 amu và 15 amu nên khác nhau.'),
          c4(2, 'Vì sao khối lượng của hạt nhân được coi là khối lượng của nguyên tử?', 'Vì electron nhẹ hơn proton rất nhiều', ['Vì hạt nhân lớn hơn lớp vỏ rất nhiều', 'Vì số electron ít hơn số proton', 'Vì electron không có khối lượng'], 'Electron có khối lượng, nhưng nhẹ hơn proton khoảng 1 800 lần nên phần vỏ không đáng kể.', 'Hạt nhân thật ra rất nhỏ so với lớp vỏ, và số electron bằng số proton.'),
          tf(2, 'Nguyên tử sodium (natri) có 11 p, 12 n. Mỗi câu đúng hay sai?', [['Khối lượng nguyên tử khoảng 23 amu.', true, '$11 + 12 = 23$.'], ['Khối lượng nguyên tử khoảng 34 amu.', false, '34 là tổng số hạt, đã tính cả 11 electron.'], ['11 electron nặng chưa tới 1 amu.', true, '$11 \\cdot 0,00055 \\approx 0,006$ amu.'], ['Một nguyên tử sodium nặng khoảng 23 gam.', false, 'Đơn vị là amu. 23 amu chỉ khoảng $3,8 \\cdot 10^{-23}$ g.']], 'Khối lượng (amu) chỉ cần cộng số hạt trong hạt nhân, rồi chú ý đơn vị.'),
        ] },
        { id: 'H7.1.03b', name: 'Tính khối lượng nguyên tử từ số hạt', lv: [2], gen: mass },
        { id: 'H7.1.03c', name: 'Nguyên tử này nặng gấp mấy lần nguyên tử kia', lv: [3], gen: compare },
        { id: 'H7.1.03d', name: 'Đổi giữa amu và gam', lv: [3], gen: toGram },
      ],
    },
    {
      id: 'H7.1.04', title: 'Nguyên tố hóa học và kí hiệu', use: 'Đọc và viết được "bảng chữ cái" của hóa học.', need: ['H7.1.01'],
      core: ['**Nguyên tố hóa học** là tập hợp các nguyên tử có **cùng số proton** trong hạt nhân.', 'Số proton là **số hiệu nguyên tử** (kí hiệu $Z$). Mỗi nguyên tố có một số hiệu riêng.', { table: [0, 5, 10, 15].map((k) => FIRST.slice(k, k + 5).map((e) => `${e.z} **${e.s}**\n${nm(e)}`)), head: false }, '**Cách viết kí hiệu:** chữ cái đầu in hoa, chữ cái sau (nếu có) viết thường. Ví dụ: H, C, Na, Cl.'],
      why: ['Số proton quyết định số electron, mà electron quyết định tính chất hóa học. Vì vậy các nguyên tử cùng số proton có tính chất hóa học giống nhau và được xếp vào một nguyên tố.', 'Số neutron chỉ làm nguyên tử nặng hay nhẹ hơn. Nguyên tử carbon có 6, 7 hay 8 neutron vẫn là carbon.', 'Phải phân biệt chữ hoa, chữ thường vì **Co** là cobalt (một nguyên tố), còn **CO** là carbon monoxide, một chất tạo từ C và O.'],
      example: { ask: 'X có 8 p, 8 n; Y có 8 p, 10 n; Z có 7 p, 9 n. Những nguyên tử nào cùng một nguyên tố?', steps: ['So số proton: X có 8, Y có 8, Z có 7.', 'X và Y cùng số proton nên cùng là nguyên tố oxygen, dù số neutron khác nhau.', 'Z có tổng số p và n là 16, bằng X, nhưng số proton khác nên là nguyên tố khác: nitrogen (nitơ).'] },
      mistakes: ['So khối lượng hoặc số neutron để kết luận cùng nguyên tố. Chỉ so **số proton**.', 'Viết CL, NA, MG. Đúng là Cl, Na, Mg.'],
      kinds: [
        { id: 'H7.1.04a', name: 'Kí hiệu và tên của 20 nguyên tố đầu', lv: [1], gen: symbols },
        { id: 'H7.1.04b', name: 'Có cùng một nguyên tố hay không', lv: [2], gen: sameElement },
        { id: 'H7.1.04c', name: 'Sửa kí hiệu viết sai', lv: [2], gen: fixSymbol, bank: [
          c4(2, 'Viết "Co" và "CO" khác nhau thế nào?', 'Co là một nguyên tố, CO là chất gồm C và O', ['Co là chất gồm C và O, CO là một nguyên tố', 'Cả hai cùng chỉ nguyên tố cobalt', 'Cả hai cùng chỉ chất gồm C và O'], 'Co có chữ sau viết thường nên là một kí hiệu: nguyên tố cobalt.', 'CO có hai chữ in hoa nên là hai kí hiệu: C và O. Đó là carbon monoxide, một khí độc.'),
          pickAll(2, 'Những kí hiệu nào viết đúng quy tắc?', ['Mg', 'Cl', 'K', 'Fe'], ['NA', 'cA', 'al'], 'Chữ cái đầu in hoa, chữ cái sau viết thường: Mg, Cl, K, Fe đúng.', 'Ba kí hiệu kia phải viết là Na, Ca, Al.'),
          c4(2, 'Dãy nào viết đúng tất cả các kí hiệu?', 'He, Ne, Si, P', ['HE, Ne, Si, P', 'He, NE, Si, p', 'he, Ne, SI, P'], 'Kiểm tra từng kí hiệu: chữ đầu in hoa, chữ sau viết thường. Chỉ dãy He, Ne, Si, P đạt cả bốn.', 'Các dãy khác có HE, NE, p, he hoặc SI viết sai.'),
        ] },
        { id: 'H7.1.04d', name: 'Nguyên tố hóa học là gì', lv: [1, 2], bank: [
          c4(1, 'Các nguyên tử của cùng một nguyên tố hóa học luôn có cùng số hạt nào?', 'Proton', [['Neutron', 'Các nguyên tử carbon có thể có 6, 7 hoặc 8 neutron.'], 'Hạt trong hạt nhân', 'Proton và neutron'], 'Nguyên tố hóa học là tập hợp nguyên tử có cùng số proton.', 'Số neutron có thể khác nhau, nên tổng số hạt trong hạt nhân cũng có thể khác nhau.'),
          c4(1, 'Số hiệu nguyên tử của một nguyên tố cho biết trực tiếp điều gì?', 'Số proton trong hạt nhân', ['Số neutron trong hạt nhân', 'Khối lượng của nguyên tử', 'Số lớp electron'], 'Số hiệu nguyên tử (Z) chính là số proton.', 'Muốn biết khối lượng thì phải biết thêm số neutron. Muốn biết số lớp electron thì phải xếp electron vào các lớp.'),
          c4(1, 'Kí hiệu hóa học của một nguyên tố có mấy chữ cái?', 'Một hoặc hai chữ cái', ['Luôn chỉ một chữ cái', 'Luôn đủ hai chữ cái', 'Hai hoặc ba chữ cái'], 'Có kí hiệu một chữ như H, C, O và có kí hiệu hai chữ như He, Ca, Cl.', 'Hiện nay 118 nguyên tố đều đã có kí hiệu chính thức gồm một hoặc hai chữ cái.'),
          c4(1, 'Nguyên tố hóa học được định nghĩa là gì?', 'Tập hợp nguyên tử có cùng số proton', ['Tập hợp nguyên tử có cùng số neutron', 'Tập hợp nguyên tử có cùng khối lượng', 'Một hạt nhỏ nằm trong hạt nhân'], 'Chỉ số proton mới xác định nguyên tố.', 'Hai nguyên tử khác nguyên tố vẫn có thể cùng số neutron hoặc cùng khối lượng tính gần đúng.'),
          tf(1, 'Nguyên tố oxygen có số hiệu nguyên tử là 8. Mỗi câu đúng hay sai?', [['Mọi nguyên tử oxygen đều có 8 proton.', true, 'Số hiệu nguyên tử là số proton.'], ['Mọi nguyên tử oxygen đều có 8 neutron.', false, 'Có nguyên tử oxygen chứa 9 hoặc 10 neutron.'], ['Nguyên tử oxygen có 8 electron.', true, 'Số electron bằng số proton.'], ['Kí hiệu của oxygen là Ox.', false, 'Kí hiệu là O.']], 'Từ số hiệu nguyên tử chỉ suy ra ngay số proton và số electron.'),
          c4(2, 'Nguyên tử X có 6 p và 8 n, nguyên tử Y có 7 p và 7 n. Kết luận nào đúng?', 'Khác nguyên tố, khối lượng gần bằng nhau', ['Cùng nguyên tố, khối lượng gần bằng nhau', 'Cùng nguyên tố, khối lượng khác hẳn nhau', 'Khác nguyên tố, khối lượng khác hẳn nhau'], 'Số proton khác nhau (6 và 7) nên khác nguyên tố: X là carbon, Y là nitrogen (nitơ).', 'Tổng số p và n đều là 14 nên khối lượng đều khoảng 14 amu. Khối lượng gần bằng nhau không có nghĩa là cùng nguyên tố.'),
          c4(2, 'Nếu hạt nhân của một nguyên tử nhận thêm 1 proton thì sao?', 'Nó trở thành nguyên tố khác', ['Nó vẫn là nguyên tố cũ nhưng nặng hơn', 'Nó chỉ đổi số electron, không đổi nguyên tố', 'Nó mất hết điện tích hạt nhân'], 'Số proton xác định nguyên tố, nên thêm 1 proton là thành nguyên tố khác. Ví dụ 6 proton là carbon, 7 proton là nitrogen.', 'Nếu thêm neutron thì mới đúng là vẫn nguyên tố cũ nhưng nặng hơn.'),
          c4(2, 'Vì sao các nguyên tử cùng một nguyên tố có tính chất hóa học giống nhau?', 'Vì chúng có số electron như nhau', ['Vì chúng có khối lượng như nhau', 'Vì chúng có số neutron như nhau', 'Vì chúng có cùng kích thước hạt nhân'], 'Cùng số proton nên cùng số electron, electron xếp vào các lớp giống nhau. Tính chất hóa học do electron quyết định.', 'Các nguyên tử cùng nguyên tố có thể khác số neutron và khác khối lượng.'),
          tf(2, 'Cho ba nguyên tử: X (12 p, 12 n), Y (12 p, 14 n), Z (11 p, 12 n). Mỗi câu đúng hay sai?', [['X và Y thuộc cùng một nguyên tố.', true, 'Đều có 12 proton (magnesium).'], ['X và Z thuộc cùng một nguyên tố vì cùng có 12 neutron.', false, 'Phải so số proton: 12 và 11 khác nhau.'], ['Y có nhiều electron hơn X.', false, 'Cả hai đều có 12 electron.'], ['Y nặng hơn X khoảng 2 amu.', true, 'Y khoảng 26 amu, X khoảng 24 amu.']], 'So số proton để biết cùng nguyên tố hay không, so tổng số p và n để biết nặng nhẹ.'),
        ] },
        { id: 'H7.1.04e', name: 'Tìm nguyên tố từ số hạt', lv: [3], gen: whoIs },
      ],
    },
    {
      id: 'H7.1.05', title: 'Gọi tên nguyên tố theo tên quốc tế', use: 'Đọc đúng tên nguyên tố trong sách mới, trên nhãn hàng và khi tra cứu tiếng Anh.', need: ['H7.1.04'],
      core: ['Tên nguyên tố dùng theo **tên quốc tế tiếng Anh** (IUPAC): hydrogen, oxygen, calcium, chlorine...', '13 nguyên tố quen thuộc vẫn được dùng thêm **tên tiếng Việt**:', { table: [['Kí hiệu', 'Tên quốc tế', 'Tên Việt', 'Kí hiệu lấy từ tên Latin'], ...['Na', 'K', 'Fe', 'Cu', 'Ag', 'Au', 'Pb', 'Sn', 'Hg', 'Al', 'Zn', 'S', 'N'].map((s) => [s, el(s).name, el(s).vi!, LATIN[s] ?? 'gần giống tên quốc tế'])] }],
      why: ['Kí hiệu dùng chung cho cả thế giới. Nhiều kí hiệu được đặt từ tên Latin, trong khi tên tiếng Anh lại khác hẳn. Vì vậy sodium mang kí hiệu Na (natrium), iron mang kí hiệu Fe (ferrum).', 'Dùng một hệ tên quốc tế giúp em tra cứu tài liệu nước ngoài mà không phải học lại tên.'],
      example: { ask: 'Viết kí hiệu của potassium, phosphorus, sodium và sulfur.', steps: ['Potassium là kali, tên Latin kalium, kí hiệu K.', 'Phosphorus có kí hiệu P, nên P không phải là potassium.', 'Sodium là natri, tên Latin natrium, kí hiệu Na.', 'Sulfur là lưu huỳnh, kí hiệu S, nên S không phải là sodium.'] },
      mistakes: ['Thấy potassium thì viết P, thấy sodium thì viết S. Đúng là **K** và **Na**.', 'Dùng tên cũ: hiđro, oxi, canxi, clo. Tên hiện hành là hydrogen, oxygen, calcium, chlorine.', 'Lẫn sulfur với sulfide, chlorine với chloride. Đuôi **-ide** dùng trong tên hợp chất, không phải tên nguyên tố.'],
      kinds: [
        { id: 'H7.1.05a', name: 'Ghép kí hiệu, tên quốc tế, tên Việt', lv: [1], gen: three },
        { id: 'H7.1.05b', name: 'Đổi tên cũ sang tên hiện hành', lv: [2], gen: toNew },
        { id: 'H7.1.05c', name: 'Viết kí hiệu từ tên gọi', lv: [2], gen: fromName },
        { id: 'H7.1.05d', name: 'Tên nguyên tố trong đời sống', lv: [3], bank: [
          c4(3, 'Nhãn một gói mì ghi "Sodium: 1 500 mg". Bác sĩ dặn ông ăn ít natri. Ông cần chú ý đến dòng này không, vì sao?', 'Có, vì sodium chính là natri', ['Không, vì sodium là lưu huỳnh', 'Không, vì sodium là kali', 'Có, vì sodium là tên khác của calcium'], 'Sodium là tên quốc tế của natri, kí hiệu Na. Nguồn natri chính trong gói mì là muối ăn.', 'Lưu huỳnh là sulfur (S), kali là potassium (K), calcium có kí hiệu Ca.'),
          c4(3, 'Trên bao phân bón có ba chữ N, P, K. Chữ K chỉ nguyên tố nào?', 'Potassium (kali)', [['Phosphorus', 'Phosphorus có kí hiệu P.'], 'Krypton', 'Calcium'], 'K là kí hiệu của potassium, lấy từ tên Latin kalium. N là nitrogen (nitơ), P là phosphorus.', 'Krypton có kí hiệu Kr, calcium có kí hiệu Ca.'),
          c4(3, 'Trên một chiếc nhẫn có khắc "Ag 925". Nhẫn được làm chủ yếu từ kim loại nào?', 'Silver (bạc)', ['Gold (vàng)', 'Aluminium (nhôm)', 'Mercury (thủy ngân)'], 'Ag là kí hiệu của bạc, lấy từ tên Latin argentum. Số 925 cho biết trong 1 000 phần khối lượng có 925 phần bạc.', 'Vàng là Au, nhôm là Al, thủy ngân là Hg.'),
          pairs(3, 'Ghép thông tin gặp trong đời sống với kí hiệu của nguyên tố được nhắc đến.', [['Nhãn "Lead-free": không chứa chì', 'Pb'], ['Hộp "Tin can": vỏ thép mạ thiếc', 'Sn'], ['Dây "Copper wire": dây đồng', 'Cu'], ['Viên uống "Iron": bổ sung sắt', 'Fe']], 'Lead là chì (Pb, plumbum); tin là thiếc (Sn, stannum); copper là đồng (Cu, cuprum); iron là sắt (Fe, ferrum).', 'Cả bốn kí hiệu đều lấy từ tên Latin nên không đoán được từ tên tiếng Anh.'),
          c4(3, 'Tài liệu tiếng Anh viết: "Mercury is a liquid metal at room temperature." Nguyên tố này có kí hiệu là gì?', 'Hg', ['Mg', 'Me', 'Mn'], 'Mercury là thủy ngân, kim loại ở thể lỏng tại nhiệt độ phòng, kí hiệu Hg (hydrargyrum).', 'Mg là magnesium, Mn là manganese, còn Me không phải kí hiệu nguyên tố.'),
          tf(3, 'Một chai nước khoáng ghi hàm lượng: sodium, potassium, calcium, magnesium. Mỗi câu đúng hay sai?', [['Bốn nguyên tố này có kí hiệu lần lượt là Na, K, Ca, Mg.', true, 'Sodium Na, potassium K, calcium Ca, magnesium Mg.'], ['Sodium và potassium có tên Việt là natri và kali.', true, 'Hai tên này nằm trong 13 nguyên tố còn dùng tên Việt.'], ['Calcium có kí hiệu là Cl.', false, 'Cl là chlorine, calcium là Ca.'], ['Magnesium và manganese là hai tên của một nguyên tố.', false, 'Magnesium là Mg, manganese là Mn, hai nguyên tố khác nhau.']], 'Viết kí hiệu bên cạnh từng tên trước khi xét, nhất là các cặp tên gần giống nhau.'),
          c4(3, 'Muối ăn là hợp chất của sodium và chlorine. Hai nguyên tố này có kí hiệu là gì?', 'Na và Cl', ['S và Cl', 'Na và C', 'S và C'], 'Sodium (natri) có kí hiệu Na, chlorine có kí hiệu Cl.', 'S là sulfur (lưu huỳnh), C là carbon.'),
          fill(3, 'Bạn An đọc trên mạng: "Your body needs iron, zinc and iodine." Viết kí hiệu của ba nguyên tố theo thứ tự.', [symBox(el('Fe'), 'Iron:'), symBox(el('Zn'), 'Zinc:'), symBox(el('I'), 'Iodine:')], 'Iron là sắt, kí hiệu Fe (ferrum). Zinc là kẽm, kí hiệu Zn. Iodine có kí hiệu I.', 'Chữ I là iodine, không phải iron.'),
        ] },
      ],
    },
  ],
};
export default chapter;

