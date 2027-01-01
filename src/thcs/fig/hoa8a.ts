/** Shared by H8.1 and H8.2: formulas in short form, checked equations, molecules, glassware, right and wrong ways of working, scales. */
import { arrow, circ, dot, path, rect, seg, svg, text, type P } from './base';
import { at, beaker, flame, paint, shape, sign, WATER } from './hoa6a';
import { gcd, n, round } from '../kit';
import type { Chapter, Ex, Level, Rand, Rich, Svg } from '../types';

/* ---------- Writing: {H2SO4} outside $ $ means $\ce{H2SO4}$ ---------- */
export const chem = (s: string) => (s.startsWith('<svg ') ? s : s.split(/(\$[^$]*\$)/g).map((p, i) => (i % 2 ? p : p.replace(/\{([^{}]+)\}/g, (_, f: string) => `$\\ce{${f}}$`))).join(''));
function deep<X>(o: X, key = ''): X {
  if (typeof o === 'string') return (key === 'fig' || key === 'tex' || key === 'id' || key === 'answer' || key === 'accept' ? o : chem(o)) as X;
  if (Array.isArray(o)) return o.map((x) => deep(x, key)) as X;
  if (typeof o === 'function') { const g = o as unknown as (r: Rand, lv: Level) => Ex; return ((r: Rand, lv: Level) => deep(g(r, lv))) as X; }
  if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [key === 'slips' ? chem(k) : k, deep(v, k)])) as X;
  return o;
}
export const written = (c: Chapter): Chapter => deep(c);

/* ---------- Atoms and equations ---------- */
const AR: Record<string, number> = { H: 1, C: 12, N: 14, O: 16, Na: 23, Mg: 24, Al: 27, P: 31, S: 32, Cl: 35.5, K: 39, Ca: 40, Mn: 55, Fe: 56, Cu: 64, Zn: 65, Br: 80, Ag: 108, Ba: 137, Hg: 201, Li: 7 };
/** Atoms in one formula; the groups named are counted as one block. */
export function atoms(f: string, groups: string[] = []): Record<string, number> {
  const code = groups.reduce((s, g, i) => s.split(g).join(`Q${'abc'[i]}`), f);
  const sum: Record<string, number>[] = [{}]; const add = (o: Record<string, number>, k: string, v: number) => { o[k] = (o[k] ?? 0) + v; };
  for (const [, el, a, open, close, b] of code.matchAll(/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g)) {
    if (el) add(sum[sum.length - 1], el[0] === 'Q' ? groups['abc'.indexOf(el[1])] : el, Number(a || 1)); else if (open) sum.push({}); else if (close) { const top = sum.pop()!; Object.entries(top).forEach(([k, v]) => add(sum[sum.length - 1], k, v * Number(b || 1))); }
  }
  return sum[0];
}
export const mass = (f: string) => round(Object.entries(atoms(f)).reduce((s, [k, v]) => s + AR[k] * v, 0), 1);
export interface Rx { l: string[]; r: string[]; all: string[]; k: number[]; to: string; bare: string; eq: string }
const part = (t: string): [number, string] => { const m = /^(\d*)(.+)$/.exec(t.trim())!; return [Number(m[1] || 1), m[2]]; };
/** Number of each atom on both sides: [element, left, right]. */
export function tally(l: string[], r: string[], k: number[], groups: string[] = []): [string, number, number][] {
  const a = [...l, ...r].map((f) => atoms(f, groups)); const els = [...new Set(a.flatMap((x) => Object.keys(x)))];
  return els.map((e) => [e, l.reduce((t, _, i) => t + k[i] * (a[i][e] ?? 0), 0), r.reduce((t, _, i) => t + k[i + l.length] * (a[i + l.length][e] ?? 0), 0)]);
}
export const show = (l: string[], r: string[], k: number[], to = '->') => { const s = (fs: string[], o: number) => fs.map((f, i) => (k[i + o] === 1 ? '' : k[i + o]) + f).join(' + '); return `$\\ce{${s(l, 0)} ${to} ${s(r, l.length)}}$`; };
/** A balanced equation; throws when the atoms do not agree or the coefficients could be made smaller. */
export function rx(s: string, on = ''): Rx {
  const [l, r] = s.split(' -> ').map((x) => x.split(' + ').map(part)); const all = [...l, ...r]; const k = all.map((x) => x[0]); const [L, R] = [l.map((x) => x[1]), r.map((x) => x[1])];
  if (tally(L, R, k).some(([, a, b]) => a !== b) || k.reduce(gcd) !== 1) throw new Error(`not balanced: ${s}`);
  const to = on ? `->[${on}]` : '->';
  return { l: L, r: R, all: [...L, ...R], k, to, bare: show(L, R, all.map(() => 1), to === '->' ? '->' : to), eq: show(L, R, k, to) };
}
/** "mỗi vế có 4 Al; 6 O". */
export const check = (x: Rx, groups: string[] = []) => `Đếm lại, mỗi vế có: ${tally(x.l, x.r, x.k, groups).map(([e, a]) => (e.length > 2 || /\d|[A-Z]{2}/.test(e) ? `${a} nhóm {${e}}` : `${a} ${e}`)).join('; ')}.`;
export const list = (xs: Rich[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} và ${xs[xs.length - 1]}`);
export const low = (s: string) => (/^[A-Z][a-z]?\d|^[A-Z][A-Z]/.test(s) ? s : s[0].toLowerCase() + s.slice(1));
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/* ---------- Molecules ---------- */
const LOOK: Record<string, [r: number, fill: string, ink: string]> = { H: [9.5, '#ffffff', '#222'], O: [12.5, '#d9364a', '#fff'], C: [13, '#4a4f5a', '#fff'], N: [12.5, '#2f6fd6', '#fff'], Cl: [14, '#3f9d4f', '#fff'], S: [14, '#e3b21c', '#222'] };
const SHAPE: Record<string, [string, number, number][]> = {
  H2: [['H', -8, 0], ['H', 8, 0]], O2: [['O', -10.5, 0], ['O', 10.5, 0]], N2: [['N', -10.5, 0], ['N', 10.5, 0]], Cl2: [['Cl', -12, 0], ['Cl', 12, 0]], HCl: [['Cl', -6, 0], ['H', 13, 0]],
  H2O: [['H', -14, 8], ['H', 14, 8], ['O', 0, -3]], CO2: [['O', -21, 0], ['O', 21, 0], ['C', 0, 0]], CO: [['C', -10, 0], ['O', 10, 0]], NO: [['N', -10, 0], ['O', 10, 0]],
  CH4: [['H', -14, -12], ['H', 14, -12], ['H', -14, 12], ['H', 14, 12], ['C', 0, 0]], NH3: [['H', -16, 5], ['H', 16, 5], ['H', 0, 14], ['N', 0, -3]], H2O2: [['H', -25, -8], ['H', 25, 8], ['O', -10, 0], ['O', 10, 0]],
  SO2: [['O', -18, 6], ['O', 18, 6], ['S', 0, -4]], SO3: [['O', -20, 12], ['O', 20, 12], ['O', 0, -13], ['S', 0, 7]], C2H4: [['H', -25, -11], ['H', -25, 11], ['H', 25, -11], ['H', 25, 11], ['C', -11, 0], ['C', 11, 0]],
  H: [['H', 0, 0]], O: [['O', 0, 0]], C: [['C', 0, 0]], N: [['N', 0, 0]], Cl: [['Cl', 0, 0]], S: [['S', 0, 0]],
};
const ball = (e: string, x: number, y: number) => { const [r, f, ink] = LOOK[e]; return paint(circ([x, y], r, ''), f, '#333') + paint(text([x, y + 4.5], e, { size: 13, cls: '' }), ink); };
export const molecule = (f: string, x: number, y: number) => SHAPE[f].map(([e, a, b]) => ball(e, x + a, y + b)).join('');
const [CW, CH] = [76, 52];
export const size = (count: number, cols: number): [number, number] => [cols * CW + 8, Math.ceil(count / cols) * CH + 10];
/** Molecules in a frame, one in each cell. */
export function crowd(fs: string[], cols: number, x = 1, y = 1, rows = Math.ceil(fs.length / cols)): string {
  return rect(x, y, cols * CW + 8, rows * CH + 10, 'soft f0', 6) + fs.map((f, i) => molecule(f, x + 4 + ((i % cols) + 0.5) * CW, y + 5 + (Math.floor(i / cols) + 0.5) * CH)).join('');
}
export const crowdFig = (fs: string[], cols = 3, alt = 'Các phân tử trong khung'): Svg => { const [w, h] = size(fs.length, cols); return svg(w + 2, h + 2, alt, crowd(fs, cols)); };
/** Before and after a reaction. A missing side shows a question mark; `foot` is written below the frames. */
export function beforeAfter(a: string[], b: string[] | null, o: { cols?: number; note?: string; names?: [string, string] } = {}): Svg {
  const cols = o.cols ?? 3; const rows = Math.max(Math.ceil(a.length / cols), Math.ceil((b?.length ?? 0) / cols)); const w = cols * CW + 8; const h = rows * CH + 10; const W = 2 * w + 66; const [p, q] = o.names ?? ['Trước phản ứng', 'Sau phản ứng'];
  return svg(W, h + 30 + (o.note ? 22 : 0), `${p}: ${words(a)}. ${q}: ${b ? words(b) : 'chưa vẽ'}`, text([1 + w / 2, 17], p, { size: 14 }), text([W - 1 - w / 2, 17], q, { size: 14 }), crowd(a, cols, 1, 25, rows), arrow([w + 12, 25 + h / 2], [w + 54, 25 + h / 2]), b ? crowd(b, cols, W - w - 1, 25, rows) : rect(W - w - 1, 25, w, h, 'soft dash', 6) + text([W - 1 - w / 2, 34 + h / 2], '?', { size: 28 }), o.note ? text([W / 2, h + 46], o.note, { size: 14, cls: 't3' }) : '');
}
const words = (fs: string[]) => [...new Set(fs)].map((f) => `${fs.filter((x) => x === f).length} ${f}`).join(', ');
export const times = (fs: string[], ks: number[], m = 1) => fs.flatMap((f, i) => Array.from({ length: ks[i] * m }, () => f));
/** Reactions whose molecules can be drawn. */
export const DRAWN: { x: Rx; name: Rich }[] = [
  { x: rx('2H2 + O2 -> 2H2O'), name: 'hydrogen cháy trong oxygen tạo thành nước' }, { x: rx('N2 + 3H2 -> 2NH3'), name: 'nitrogen tác dụng với hydrogen tạo thành ammonia' }, { x: rx('H2 + Cl2 -> 2HCl'), name: 'hydrogen tác dụng với chlorine tạo thành hydrogen chloride' },
  { x: rx('CH4 + 2O2 -> CO2 + 2H2O'), name: 'methane cháy tạo thành carbon dioxide và nước' }, { x: rx('2CO + O2 -> 2CO2'), name: 'carbon monoxide cháy tạo thành carbon dioxide' }, { x: rx('2H2O2 -> 2H2O + O2'), name: 'hydrogen peroxide phân hủy thành nước và oxygen' },
  { x: rx('2SO2 + O2 -> 2SO3'), name: 'sulfur dioxide tác dụng với oxygen tạo thành sulfur trioxide' }, { x: rx('N2 + O2 -> 2NO'), name: 'nitrogen tác dụng với oxygen ở nhiệt độ rất cao tạo thành nitrogen monoxide' }, { x: rx('C2H4 + 3O2 -> 2CO2 + 2H2O'), name: 'ethylene cháy tạo thành carbon dioxide và nước' },
];
/** Atoms drawn in a crowd: "4 H; 2 O". */
export const census = (fs: string[]) => Object.entries(fs.reduce<Record<string, number>>((s, f) => { Object.entries(atoms(f)).forEach(([k, v]) => { s[k] = (s[k] ?? 0) + v; }); return s; }, {}));
/** What happens to the bonds, in three pictures. */
export const bondStory = svg(520, 176, 'Hai phân tử hydrogen và một phân tử oxygen tách thành các nguyên tử riêng, rồi các nguyên tử ghép lại thành hai phân tử nước',
  rect(1, 1, 146, 130, 'soft f0', 6), molecule('H2', 45, 34), molecule('H2', 100, 98), molecule('O2', 74, 66), arrow([153, 66], [181, 66]),
  rect(187, 1, 146, 130, 'soft f0', 6), ...([['H', 212, 28], ['H', 258, 24], ['H', 306, 100], ['H', 216, 104], ['O', 240, 66], ['O', 292, 58]] as const).map(([e, x, y]) => molecule(e, x, y)), arrow([339, 66], [367, 66]),
  rect(373, 1, 146, 130, 'soft f0', 6), molecule('H2O', 416, 36), molecule('H2O', 476, 96), text([74, 152], 'liên kết H–H và O–O', { size: 14 }), text([74, 170], 'ban đầu', { size: 14 }), text([260, 152], 'các liên kết cũ', { size: 14 }), text([260, 170], 'bị đứt', { size: 14 }), text([446, 152], 'liên kết H–O mới', { size: 14 }), text([446, 170], 'được tạo ra', { size: 14 }));

/* ---------- Glassware, each in a 120 x 124 box ---------- */
const line = (d: string, cls = 'l1') => path(d, cls);
const lampBody = (x: number, y: number) => paint(path(`M${x - 24} ${y}Q${x - 34} ${y - 26} ${x - 10} ${y - 34}H${x + 10}Q${x + 34} ${y - 26} ${x + 24} ${y}Z`, ''), '#d9e6f7') + line(`M${x - 24} ${y}Q${x - 34} ${y - 26} ${x - 10} ${y - 34}H${x + 10}Q${x + 34} ${y - 26} ${x + 24} ${y}Z`) + paint(rect(x - 11, y - 42, 22, 8, '', 1), '#9aa3b2', '#444') + rect(x - 3, y - 50, 6, 8, 'l1 f0');
/** An alcohol lamp standing on (x, y); its flame is about 40 high, from y - 50 up. */
export const lamp = (x: number, y: number, lit = true) => lampBody(x, y) + (lit ? flame(x, y - 47, 0.85) : '');
const tubeUp = (x: number, y: number, h: number, level = 0, color = WATER) => (level ? paint(path(`M${x - 8} ${y + h - level}H${x + 8}V${y + h - 9}Q${x + 8} ${y + h - 1} ${x} ${y + h - 1}Q${x - 8} ${y + h - 1} ${x - 8} ${y + h - 9}Z`, ''), color) : '') + line(`M${x - 13} ${y}H${x - 9}V${y + h - 9}Q${x - 9} ${y + h} ${x} ${y + h}Q${x + 9} ${y + h} ${x + 9} ${y + h - 9}V${y}H${x + 13}`);
const TOOL: Record<string, string> = {
  tube: tubeUp(60, 10, 104, 40),
  cup: beaker(28, 28, 64, 84, 46) + [0, 1, 2, 3].map((i) => seg([32, 96 - i * 14], [42, 96 - i * 14], 'soft')).join(''),
  flask: paint(shape('M37 82H83L95 106Q98 113 90 113H30Q22 113 25 106Z', WATER), WATER) + line('M44 12H76M49 12V48L24 104Q20 114 30 114H90Q100 114 96 104L71 48V12'),
  cylinder: paint(rect(49, 58, 22, 50, ''), WATER) + line('M44 10H78M48 10V108H72V10') + rect(34, 108, 52, 7, 'l1 f0', 2) + Array.from({ length: 10 }, (_, i) => seg([48, 100 - i * 9], [i % 5 === 0 ? 63 : 56, 100 - i * 9], 'soft')).join(''),
  funnel: line('M22 20H98L67 62V106L55 114V62Z') + seg([31, 32], [89, 32], 'soft'),
  lamp: lamp(60, 116),
  rack: tubeUp(34, 14, 80, 24) + tubeUp(60, 14, 80, 0) + tubeUp(86, 14, 80, 30, '#f7d9a8') + paint(rect(10, 40, 100, 9, '', 2), '#c79a5b', '#6d4c1d') + paint(rect(8, 98, 104, 12, '', 2), '#c79a5b', '#6d4c1d') + paint(rect(10, 40, 7, 60, ''), '#c79a5b', '#6d4c1d') + paint(rect(103, 40, 7, 60, ''), '#c79a5b', '#6d4c1d'),
  clamp: paint(path('M8 46H112V60H104Q92 50 80 60H8Z', ''), '#d8ab68', '#6d4c1d') + paint(path('M8 82H112V68H104Q92 78 80 68H8Z', ''), '#d8ab68', '#6d4c1d') + line('M40 42V86M46 42V86M52 42V86') + paint(circ([92, 64], 9, ''), WATER, '#444'),
  dropper: paint(path('M52 40V18Q52 6 60 6Q68 6 68 18V40Z', ''), '#c4543f', '#6d2418') + rect(50, 40, 20, 6, 'l1 f0', 1) + line('M54 46V94L58 110H62L66 94V46') + paint(rect(56, 74, 8, 20, ''), '#9cc9e8') + shape('M60 112Q64 119 60 122Q56 119 60 112Z', '#4aa3e0'),
  dish: paint(path('M22 62Q30 92 46 98H74Q90 92 98 62Z', ''), '#f3f1ea', '#555') + paint(`<ellipse cx="60" cy="62" rx="38" ry="9" class=""/>`, '#ffffff', '#555') + paint(`<ellipse cx="60" cy="64" rx="27" ry="5" class=""/>`, WATER),
};
export interface Tool { id: string; name: Rich; use: Rich; /** Tools whose use is too close to stand beside it. */ near?: string[] }
export const TOOLS: Tool[] = [
  { id: 'tube', name: 'ống nghiệm', use: 'đựng lượng nhỏ hóa chất để làm phản ứng', near: ['cup', 'flask'] },
  { id: 'cup', name: 'cốc thủy tinh', use: 'đựng và khuấy trộn lượng lớn chất lỏng', near: ['tube', 'flask'] },
  { id: 'flask', name: 'bình tam giác', use: 'đựng chất lỏng cần lắc mà ít bị bắn ra', near: ['tube', 'cup'] },
  { id: 'cylinder', name: 'ống đong', use: 'đo thể tích của chất lỏng' },
  { id: 'funnel', name: 'phễu', use: 'rót chất lỏng vào bình miệng nhỏ hoặc lọc' },
  { id: 'lamp', name: 'đèn cồn', use: 'đun nóng hóa chất' },
  { id: 'rack', name: 'giá để ống nghiệm', use: 'giữ cho nhiều ống nghiệm đứng thẳng', near: ['clamp'] },
  { id: 'clamp', name: 'kẹp ống nghiệm', use: 'giữ một ống nghiệm khi đun nóng', near: ['rack'] },
  { id: 'dropper', name: 'ống hút nhỏ giọt', use: 'lấy và nhỏ từng giọt chất lỏng' },
  { id: 'dish', name: 'bát sứ', use: 'làm bay hơi nước của dung dịch khi đun' },
];
export const toolFig = (id: string, w = 130): Svg => svg(120, 124, 'Một dụng cụ thí nghiệm', TOOL[id]).replace('max-width:120px', `max-width:${w}px`);
export const toolRow = (ids: string[], cols = 5): Svg => svg(cols * 136, Math.ceil(ids.length / cols) * 150, `Các dụng cụ: ${ids.map((i) => TOOLS.find((t) => t.id === i)!.name).join(', ')}`, ...ids.map((id, i) => at((i % cols) * 136 + 8, Math.floor(i / cols) * 150, 1, TOOL[id]) + text([(i % cols) * 136 + 68, Math.floor(i / cols) * 150 + 142], TOOLS.find((t) => t.id === id)!.name, { size: 14 })));

/** Part of a measuring cylinder, enlarged: ten small divisions between two numbers. The rim of the liquid is one division above its lowest point. */
export function meniscus(from: number, big: number, value: number, unit = 'mL'): Svg {
  const [x, w, d] = [70, 96, 12]; const Y = (v: number) => 268 - ((v - from) / (big / 10)) * d; const y = Y(value);
  return svg(280, 292, `Một đoạn ống đong có vạch chia, chất lỏng có mặt thoáng lõm xuống`, paint(path(`M${x} ${y - d}Q${x + 5} ${y} ${x + w / 2} ${y}Q${x + w - 5} ${y} ${x + w} ${y - d}V284H${x}Z`, ''), WATER), line(`M${x} ${y - d}Q${x + 5} ${y} ${x + w / 2} ${y}Q${x + w - 5} ${y} ${x + w} ${y - d}`, 'l2'), seg([x, 14], [x, 284]), seg([x + w, 14], [x + w, 284]),
    ...Array.from({ length: 21 }, (_, i) => { const v = from + (i * big) / 10; const long = i % 10 === 0; return seg([x, Y(v)], [x + (long ? 44 : i % 5 === 0 ? 32 : 22), Y(v)], long ? 'l1' : 'soft') + (long ? text([x - 8, Y(v) + 5], String(round(v, 1)).replace('.', ','), { size: 16, at: 'end' }) : ''); }), text([x + w + 14, 30], unit, { size: 16, at: 'start' }));
}
/** Where to put the eye. */
export const eyeLevel = (() => {
  const eye = (x: number, y: number, cls: string) => line(`M${x - 14} ${y}Q${x} ${y - 12} ${x + 14} ${y}Q${x} ${y + 12} ${x - 14} ${y}Z`, cls) + dot([x - 3, y], cls.replace('l', 'f'), 4.5);
  return svg(450, 200, 'Đọc ống đong: mắt nhìn ngang với đáy của mặt cong thì đúng, nhìn từ trên xuống hay từ dưới lên đều sai', paint(path('M60 86Q64 102 100 102Q136 102 140 86V186H60Z', ''), WATER), line('M60 86Q64 102 100 102Q136 102 140 86', 'l2'), line('M54 12H60V186H140V12H146'), ...Array.from({ length: 9 }, (_, i) => seg([60, 22 + i * 20], [i % 4 === 0 ? 86 : 76, 22 + i * 20], 'soft')), seg([64, 102], [262, 102], 'l4 dash'), eye(282, 102, 'l4'), text([304, 107], 'nhìn ngang: đúng', { size: 15, at: 'start', cls: 't4' }), seg([100, 102], [258, 42], 'l3 dash'), eye(276, 36, 'l3'), text([298, 40], 'nhìn từ trên: sai', { size: 15, at: 'start', cls: 't3' }), seg([100, 102], [258, 162], 'l3 dash'), eye(276, 168, 'l3'), text([298, 174], 'nhìn từ dưới: sai', { size: 15, at: 'start', cls: 't3' }));
})();

/* ---------- Labels of bottles ---------- */
export interface Label { name: string; f: string; /** As printed. */ grade: string; much: string; signs: string[] }
export const labelFig = (b: Label): Svg => svg(330, 226, `Nhãn lọ hóa chất ghi: ${b.name}, ${b.f}, ${b.grade}, ${b.much}`, rect(2, 2, 326, 222, 'l1 f0', 8), rect(2, 2, 326, 40, 'l1 p2', 8), text([165, 29], b.name, { size: 19 }), text([20, 74], 'Công thức:', { size: 15, at: 'start', cls: 'ts' }), text([112, 74], b.f, { size: 18, at: 'start' }), text([20, 102], b.grade, { size: 16, at: 'start' }), text([20, 130], `Lượng chứa: ${b.much}`, { size: 16, at: 'start' }), ...b.signs.map((s, i) => at(236 - (b.signs.length - 1 - i) * 82, 138, 0.8, sign(s).body)), b.signs.length ? '' : text([20, 170], 'Không có kí hiệu cảnh báo', { size: 14, at: 'start', cls: 'ts' }));

/* ---------- Right and wrong ways of working, each on a 250 x 180 canvas ---------- */
/** A head in profile; dir 1 looks right, -1 looks left. */
const head = (x: number, y: number, dir: 1 | -1, more = '') => `<g transform="translate(${x} ${y}) scale(${dir} 1)">${shape('M-16 24V38H14V26Z', '#f3c9a2', '#7a4d2a', 1.5)}${shape('M-20 0Q-20 -24 2 -24Q20 -24 20 -6L27 4L20 7V14Q18 25 4 25Q-20 25 -20 0Z', '#f3c9a2', '#7a4d2a', 1.5)}${shape('M-22 6Q-28 -28 2 -29Q18 -29 21 -13Q4 -18 -4 -8Q-6 6 -13 8Z', '#3a2a20')}<circle cx="11" cy="-4" r="2.4" fill="#222"/>${more || shape('M20 14L13 15', 'none', '#7a4d2a', 1.6)}</g>`;
/** A hand reaching to the right from (0, 0); turned by deg. */
const hand = (x: number, y: number, deg: number, s = 1) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${s})">${shape('M-46 -9H-6Q2 -14 10 -11L30 -7Q35 -4 30 -1L14 -2L30 3Q34 7 29 9L10 9Q0 12 -8 9H-46Z', '#f3c9a2', '#7a4d2a', 1.5)}${shape('M-48 -12H-30V12H-48Z', '#e9eef6', '#55617a', 1.5)}</g>`;
/** A slanted test tube: bottom at (x, y), mouth up to the right (dir 1) or left; level is the height of the liquid above the bottom. */
function slant(x: number, y: number, dir: 1 | -1, level: number, len = 92): string {
  const s = Math.SQRT1_2; const w = 9; const u: P = [dir * s, -s]; const v: P = [s, dir * s]; const at2 = (t: number, k: number): P => [x + u[0] * t + v[0] * k, y + u[1] * t + v[1] * k]; const tAt = (k: number) => (level + v[1] * k) / s; const c = (p: P) => p.map((z) => round(z, 1)).join(' ');
  const [a, b, ma, mb] = [at2(0, -w), at2(0, w), at2(len, -w), at2(len, w)]; const sweep = dir === 1 ? 0 : 0; const back = `A${w} ${w} 0 0 ${sweep} ${c(b)}`;
  return paint(path(`M${c(at2(tAt(-w), -w))}L${c(a)}${back}L${c(at2(tAt(w), w))}Z`, ''), WATER) + line(`M${c(at2(len, -w - 5))}L${c(ma)}L${c(a)}${back}L${c(mb)}L${c(at2(len, w + 5))}`);
}
const jar = (x: number, y: number, name: string, fill = '#cfd6e2', level = 36, w = 62) => paint(rect(x + 2, y + 62 - level, w - 4, level - 2, '', 3), fill) + line(`M${x + 10} ${y - 8}H${x + w - 10}M${x + 13} ${y - 8}V${y + 2}Q${x} ${y + 4} ${x} ${y + 14}V${y + 56}Q${x} ${y + 62} ${x + 6} ${y + 62}H${x + w - 6}Q${x + w} ${y + 62} ${x + w} ${y + 56}V${y + 14}Q${x + w} ${y + 4} ${x + w - 13} ${y + 2}V${y - 8}`) + (name ? text([x + w / 2, y + 78], name, { size: 13 }) : '');
const pour = (x: number, y: number, fill: string, name: string, cls: string) => `<g transform="translate(${x} ${y}) rotate(-62)">${paint(rect(-15, 20, 30, 34, '', 2), fill)}${line('M-6 -14V0Q-17 4 -17 14V50Q-17 56 -11 56H11Q17 56 17 50V14Q17 4 6 0V-14Z')}</g>` + text([x + 34, y - 18], name, { size: 14, cls });
const drops = (list: P[], c = '#d9364a') => list.map(([x, y]) => paint(circ([x, y], 3.2, ''), c)).join('');
const table = seg([6, 172], [244, 172], 'soft');
export interface Way { id: string; job: Rich; bad: Svg; good: Svg; /** What is wrong in the bad picture. */ slip: Rich; fix: Rich; harm: Rich; why: Rich }
const two = (alt: [string, string], a: string[], b: string[]): { bad: Svg; good: Svg } => ({ bad: svg(250, 180, alt[0], ...a), good: svg(250, 180, alt[1], ...b) });
export const WAYS: Way[] = [
  { id: 'point', job: 'Đun chất lỏng trong ống nghiệm', slip: 'miệng ống nghiệm hướng về phía có người', fix: 'nghiêng ống, hướng miệng ống về phía không có người', harm: 'chất lỏng nóng bắn vào mặt bạn đối diện', why: 'Khi sôi, bọt khí có thể đẩy chất lỏng nóng phun mạnh ra khỏi miệng ống.',
    ...two(['Ống nghiệm đang đun, miệng ống hướng vào mặt một bạn', 'Ống nghiệm đang đun, miệng ống hướng ra chỗ trống, người đứng phía sau'], [table, lamp(96, 170), slant(100, 88, 1, 22), head(212, 52, -1)], [table, lamp(130, 170), slant(134, 88, 1, 22), head(44, 60, 1), text([200, 74], 'không có', { size: 13, cls: 't4', at: 'start' }).replace('x="200"', 'x="190"'), text([190, 90], 'người', { size: 13, cls: 't4', at: 'start' })]) },
  { id: 'smell', job: 'Nhận biết mùi của hóa chất', slip: 'đưa mũi sát miệng lọ để ngửi', fix: 'để lọ xa mũi, dùng tay phẩy nhẹ hơi về phía mũi', harm: 'hít phải nhiều hơi hóa chất độc', why: 'Phẩy nhẹ thì chỉ một ít hơi lẫn nhiều không khí bay tới mũi.',
    ...two(['Một bạn cúi sát mũi vào miệng lọ hóa chất', 'Một bạn để lọ ở xa và dùng tay phẩy hơi về phía mũi'], [table, jar(138, 108, ''), head(130, 78, 1), ...[158, 169, 180].map((x) => line(`M${x} 96Q${x + 5} 88 ${x} 80`, 'l5'))], [table, jar(174, 108, ''), head(38, 62, 1), hand(186, 72, 198, 0.95), ...[74, 88].map((x) => line(`M${x + 22} 58Q${x + 10} 52 ${x} 60`, 'l5')), arrow([112, 78], [80, 72], 'l5', 7)]) },
  { id: 'blow', job: 'Tắt đèn cồn', slip: 'dùng miệng thổi tắt đèn cồn', fix: 'đậy nắp đèn để lửa tắt', harm: 'cồn hoặc lửa bắn ra gây cháy, bỏng', why: 'Đậy nắp thì không khí mới không vào được, thiếu oxygen nên lửa tắt. Thổi có thể làm lửa tạt ngang và cồn bắn ra.',
    ...two(['Một bạn chu miệng thổi vào ngọn lửa đèn cồn', 'Bàn tay đang úp nắp lên đèn cồn'], [table, lampBody(176, 170), `<g transform="translate(180 122) rotate(52) scale(.85)">${flame(0, 0)}</g>`, head(60, 92, 1, shape('M19 13L27 15L19 19Z', '#c2564a', '#7a4d2a', 1)), ...[0, 1, 2].map((i) => seg([98, 104 + i * 5], [150 - i * 4, 106 + i * 7], 'l2'))], [table, lampBody(160, 170), paint(path('M144 126V98Q144 88 160 88Q176 88 176 98V126Z', ''), '#dce5f0', '#55617a'), hand(116, 92, 6, 0.95), arrow([204, 84], [204, 118], 'l4')]) },
  { id: 'light', job: 'Châm lửa cho đèn cồn', slip: 'nghiêng đèn cồn này để lấy lửa từ đèn kia', fix: 'đặt đèn đứng yên, châm bằng que diêm hoặc bật lửa dài', harm: 'cồn đổ ra ngoài và cháy lan', why: 'Khi nghiêng, cồn chảy ra cổ đèn rồi bắt lửa ngay trên tay người cầm.',
    ...two(['Một đèn cồn bị nghiêng sang đèn khác để lấy lửa', 'Tay cầm que diêm đang cháy đưa tới bấc đèn cồn đứng yên'], [table, lamp(168, 170), hand(74, 124, 0, 0.95), `<g transform="translate(122 106) rotate(62)">${lampBody(0, 24)}</g>`, drops([[136, 122], [132, 138], [135, 154]], '#5b8fd6')], [table, lampBody(166, 170), seg([92, 92], [152, 112], 'l5 thick'), flame(154, 118, 0.62), hand(70, 84, 18, 0.95)]) },
  { id: 'dilute', job: 'Pha loãng sulfuric acid đặc', slip: 'rót nước vào sulfuric acid đặc', fix: 'rót từ từ acid đặc vào nước và khuấy đều', harm: 'nước sôi mạnh làm acid bắn ra', why: 'Acid đặc tan trong nước tỏa rất nhiều nhiệt. Nước nhẹ hơn, nổi trên acid nên sôi ngay và làm acid bắn tung tóe. Rót acid vào nhiều nước thì nhiệt phân tán vào cả cốc.',
    ...two(['Rót nước từ bình vào cốc đựng sulfuric acid đặc, chất lỏng bắn lên', 'Rót acid đặc theo đũa thủy tinh vào cốc nước'], [table, beaker(82, 104, 84, 66, 38, '#f1d9a8'), pour(180, 46, WATER, 'nước', 't2'), line('M165 40Q134 40 130 130', 'l2 thick'), drops([[96, 100], [84, 88], [112, 84], [152, 92], [104, 68]], '#c98a1c'), text([124, 158], 'acid đặc', { size: 13, cls: '' })], [table, beaker(82, 104, 84, 66, 42), seg([152, 34], [110, 162], 'soft fat'), pour(180, 46, '#f1d9a8', 'acid đặc', 't5'), line('M165 40Q150 42 146 54L124 122', 'l5 thick'), text([134, 158], 'nước', { size: 13, cls: '' })]) },
  { id: 'solid', job: 'Lấy hóa chất rắn', slip: 'dùng tay bốc hóa chất rắn', fix: 'dùng thìa xúc hóa chất rắn', harm: 'hóa chất làm bỏng hoặc thấm qua da', why: 'Nhiều chất rắn như sodium hydroxide ăn mòn da; thìa còn giữ cho hóa chất trong lọ không bị bẩn.',
    ...two(['Bàn tay trần thò vào lọ lấy hóa chất rắn', 'Dùng thìa xúc hóa chất rắn từ lọ'], [table, jar(126, 104, '', '#c9b79a', 34, 74), hand(160, 100, 82, 1.05)], [table, jar(126, 104, '', '#c9b79a', 34, 74), hand(100, 36, 52, 0.95), seg([112, 52], [158, 128], 'l1 thick'), paint(`<ellipse cx="162" cy="134" rx="7" ry="11" class=""/>`, '#dfe5ee', '#444')]) },
  { id: 'back', job: 'Xử lí hóa chất lấy thừa', slip: 'đổ hóa chất thừa trở lại lọ ban đầu', fix: 'đổ hóa chất thừa vào bình thu gom chất thải', harm: 'cả lọ hóa chất bị lẫn chất khác', why: 'Hóa chất đã lấy ra có thể dính chất khác. Đổ lại thì cả lọ không còn tinh khiết, thí nghiệm sau sẽ sai.',
    ...two(['Rót chất lỏng thừa từ ống nghiệm trở lại lọ hóa chất gốc', 'Rót chất lỏng thừa từ ống nghiệm vào bình chất thải'], ...(['lọ gốc', 'bình chất thải'] as const).map((name, i) => [seg([6, 156], [244, 156], 'soft'), jar(80, 92, name, i ? '#d5cfa6' : '#bcd9f2', 30, 70), `<g transform="translate(152 58) rotate(-68)">${tubeUp(20, -16, 78, 24)}</g>`, line('M136 42Q117 44 116 116', 'l2 thick')]) as [string[], string[]]) },
  { id: 'full', job: 'Lấy chất lỏng vào ống nghiệm để đun', slip: 'chất lỏng trong ống nghiệm quá đầy', fix: 'chỉ lấy chất lỏng khoảng một phần ba ống', harm: 'chất lỏng trào ra ngoài khi sôi', why: 'Khi sôi, chất lỏng sủi bọt và dâng lên nên phải chừa chỗ trống.',
    ...two(['Ống nghiệm đang đun chứa chất lỏng gần đầy', 'Ống nghiệm đang đun chứa chất lỏng khoảng một phần ba'], [table, lamp(110, 170), slant(114, 88, 1, 54)], [table, lamp(110, 170), slant(114, 88, 1, 22)]) },
];
export const way = (id: string) => WAYS.find((w) => w.id === id)!;

/* ---------- Scales ---------- */
/** A flask on a digital scale. `gas` draws bubbles leaving an open flask. */
export function scaleFig(read: string[], o: { closed?: boolean; gas?: boolean; heads?: string[]; alt: string }): Svg {
  const one = (x: number, t: string, i: number) => paint(shape(`M${x + 43} 80H${x + 97}L${x + 109} 104Q${x + 112} 112 ${x + 104} 112H${x + 36}Q${x + 28} 112 ${x + 31} 104Z`, WATER), WATER) + line(`M${x + 54} 22H${x + 86}M${x + 58} 22V54L${x + 30} 104Q${x + 26} 114 ${x + 36} 114H${x + 104}Q${x + 114} 114 ${x + 110} 104L${x + 82} 54V22`) + (o.closed ? paint(path(`M${x + 57} 12H${x + 83}L${x + 81} 32H${x + 59}Z`, ''), '#b98a55', '#5f4220') : '')
    + (o.gas && i && !/hết/.test(o.heads?.[i] ?? '') ? ([[60, 98], [74, 90], [86, 101], [68, 70], [76, 44]] as const).map(([a, b]) => circ([x + a, b], 3.4, 'l2')).join('') + (o.closed ? '' : arrow([x + 98, 34], [x + 98, 8], 'l2', 7)) : '')
    + paint(rect(x + 14, 116, 112, 7, '', 3), '#c3c9d4', '#444') + paint(rect(x + 6, 123, 128, 40, '', 6), '#6b7485', '#333') + paint(rect(x + 30, 130, 80, 26, '', 3), '#dff2d8', '#333') + paint(text([x + 70, 149], t, { size: 16, cls: '' }), '#16301a') + (o.heads ? text([x + 70, 182], o.heads[i], { size: 14 }) : '');
  return svg(read.length * 170 - 26, o.heads ? 190 : 168, o.alt, ...read.map((t, i) => one(i * 170, t, i) + (i ? arrow([i * 170 - 24, 90], [i * 170 + 4, 90]) : '')));
}
export const g = (x: number) => `${n(round(x, 2))} gam`;
/** ±1% or 0,01, whichever is larger. */
export const loose = (x: number) => Math.max(0.01, Math.abs(x) * 0.01);
