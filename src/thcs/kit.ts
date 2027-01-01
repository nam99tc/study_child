/** For writing lessons: numbers and algebra as LaTeX, options without repeats, drills from word lists. */
import type { Ex, Field, Kind, Level, Rand, Rich, Word } from './types';

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);
export const round = (x: number, places = 2) => Math.round((x + Number.EPSILON * Math.sign(x)) * 10 ** places) / 10 ** places;
/** 12000 -> "12\,000", -3.5 -> "-3,5"; use inside $ $. */
export function n(x: number): string {
  const r = Math.round(x * 1e9) / 1e9; const [w, p] = String(Math.abs(r)).split('.');
  return (r < 0 ? '-' : '') + (w.length > 4 ? w.replace(/\B(?=(\d{3})+$)/g, '\\,') : w) + (p ? `,${p}` : '');
}
/** Reduced fraction in LaTeX, or a whole number; the minus stands in front. */
export function fr(p: number, q: number): string { const g = gcd(p, q) || 1; const s = p * q < 0 ? '-' : ''; const [a, b] = [Math.abs(p) / g, Math.abs(q) / g]; return b === 1 ? s + n(a) : `${s}\\frac{${n(a)}}{${n(b)}}`; }
/** The same as an answer to be marked: "-3/4". */
export function fa(p: number, q: number): string { const g = gcd(p, q) || 1; const s = p * q < 0 ? '-' : ''; const [a, b] = [Math.abs(p) / g, Math.abs(q) / g]; return b === 1 ? `${s}${a}` : `${s}${a}/${b}`; }
/** " + 3" or " - 3", to go on with a sum. */
export const plus = (x: number) => (x < 0 ? ` - ${n(-x)}` : ` + ${n(x)}`);
/** Brackets for a negative number after a sign: 5 \cdot (-3). */
export const br = (x: number) => (x < 0 ? `(${n(x)})` : n(x));
/** Sum of terms without 1x, 0x or "+ -": poly([[2,'x^2'],[-1,'x'],[3,'']]) -> "2x^2 - x + 3". */
export function poly(terms: [number, string][]): string {
  let s = '';
  for (const [c, v] of terms) { if (!c) continue; const a = Math.abs(c); const body = v ? (a === 1 ? v : n(a) + v) : n(a); s += s ? (c < 0 ? ' - ' : ' + ') + body : (c < 0 ? '-' : '') + body; }
  return s || '0';
}
/** Simplified root: root(12) -> "2\\sqrt{3}", root(9) -> "3"; rootA(12) -> "2*sqrt(3)" for marking. */
const pull = (x: number): [number, number] => { let k = 1, m = x; for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; } return [k, m]; };
export const root = (x: number) => { const [k, m] = pull(x); return m === 1 ? n(k) : `${k === 1 ? '' : n(k)}\\sqrt{${m}}`; };
export const rootA = (x: number) => { const [k, m] = pull(x); return m === 1 ? String(k) : `${k === 1 ? '' : `${k}*`}sqrt(${m})`; };

/** The right answer first, then up to three different wrong ones; equal texts are dropped. */
export function opts(right: Rich, ...wrong: Rich[]): Field { return { k: 'choice', options: [right, ...[...new Set(wrong)].filter((w) => w !== right).slice(0, 3)] }; }
export const yesNo = (right: boolean, yes = 'Có', no = 'Không'): Field => ({ k: 'choice', options: right ? [yes, no] : [no, yes], show: [yes, no] });
/** Number options: wrong values equal to the right one or repeated are dropped, and near ones fill up to four. */
export function nums(right: number, wrong: number[], unit = ''): Field {
  const show = (x: number) => `$${n(x)}$${unit ? ` ${unit}` : ''}`; const list = [right]; const step = Math.abs(right) >= 20 ? Math.pow(10, Math.floor(Math.log10(Math.abs(right))) - 1) : Number.isInteger(right) ? 1 : 0.5;
  const add = (x: number) => { const v = round(x, 6); if (Number.isFinite(v) && list.length < 4 && !list.some((y) => Math.abs(y - v) < 1e-9)) list.push(v); };
  wrong.forEach(add); for (let k = 1; list.length < 4; k++) { add(right + k * step); if (right - k * step > 0 || right < 0) add(right - k * step); }
  return { k: 'choice', options: list.map(show) };
}
export const box = (answer: number | string, more: { label?: Rich; unit?: string; tol?: number; form?: 'lowest' | 'product' | 'expanded'; type?: 'num' | 'expr' | 'text' | 'chem'; accept?: string[] } = {}): Field => ({ k: 'blanks', items: [{ answer, ...more }] });
/** Hand-written choice questions in short form: level, question, right, wrong ones, solution lines. */
export const q = (lv: Level, ask: Rich, right: Rich, wrong: Rich[], ...steps: Rich[]): Ex & { lv: Level } => ({ lv, ask, field: { k: 'choice', options: [right, ...wrong] }, steps });
/** Four statements about one situation: [text, right?, why]. */
export const tf = (lv: Level, ask: Rich, items: [Rich, boolean, Rich][], ...steps: Rich[]): Ex & { lv: Level } => ({ lv, ask, field: { k: 'tf', items }, steps });

/** Three kinds of question from a list of English words: meaning, the word for a meaning, the missing word in its own sentence.
 *  `apart`: groups of words so close that two of them would both fit; they never stand in one question. */
export function wordKinds(lesson: string, words: Word[], apart: string[][] = []): Kind[] {
  const close = (a: Word, b: Word) => apart.some((g) => g.includes(a.en) && g.includes(b.en));
  const others = (r: Rand, w: Word) => { const same = words.filter((x) => x.en !== w.en && x.pos === w.pos && x.vi !== w.vi && !close(x, w)); return r.mix(same.length >= 3 ? same : words.filter((x) => x.en !== w.en && x.vi !== w.vi && !close(x, w))).slice(0, 3); };
  const gap = (w: Word) => { const at = w.ex.toLowerCase().indexOf(w.en.toLowerCase()); return at < 0 ? null : `${w.ex.slice(0, at)}………${w.ex.slice(at + w.en.length)}`; };
  const fit = words.filter(gap); const line = (w: Word) => `**${w.en}** ${w.ipa} (${w.pos}): ${w.vi}. ${w.ex} – ${w.exVi}`;
  return [
    { id: `${lesson}a`, name: 'Nghĩa của từ', lv: [1], gen: (r) => { const w = r.pick(words); return { ask: `**${w.en}** nghĩa là gì?`, field: opts(w.vi, ...others(r, w).map((x) => x.vi)), steps: [line(w)] }; } },
    { id: `${lesson}b`, name: 'Viết từ theo nghĩa', lv: [2], gen: (r) => { const w = r.pick(words); return { ask: `Viết từ tiếng Anh: **${w.vi}** (${w.pos}), bắt đầu bằng chữ "${w.en[0]}".`, field: box(w.en, { type: 'text' }), steps: [line(w)] }; } },
    { id: `${lesson}c`, name: 'Điền từ vào câu', lv: [2], gen: (r) => { const w = r.pick(fit); return { ask: `Chọn từ điền vào chỗ trống.\n${gap(w)}`, field: opts(w.en, ...others(r, w).map((x) => x.en)), steps: [`${w.ex} – ${w.exVi}`, `**${w.en}** ${w.ipa} (${w.pos}): ${w.vi}.`] }; } },
  ];
}
