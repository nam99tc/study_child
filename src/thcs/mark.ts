import { copied, equal, hasForm, loose, near, parse, pieces, terms, value } from './expr';
import type { Blank, Ex, Field, Rich } from './types';

/** What the student gave. Texts of options for choices, one entry for each box, statement, place or pair. */
export type Given = string[];
export interface Mark { ok: boolean; parts: boolean[]; note?: Rich }

/** Case, spaces, quotes, accents of position and full stops at the end do not matter; short forms are the same as long ones. */
export function plain(s: string): string {
  let t = s.normalize('NFC').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”]/g, '"').replace(/[−–—]/g, '-').replace(/\s+/g, ' ').replace(/\s*([,;:!?])\s*/g, '$1 ').trim().replace(/[.!?]+$/, '').trim();
  t = t.replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b/g, 'cannot').replace(/\bcan not\b/g, 'cannot').replace(/\bshan't\b/g, 'shall not').replace(/\b(is|are|was|were|do|does|did|have|has|had|would|could|should|must|need|might|ought)n't\b/g, '$1 not')
    .replace(/\b([ap])\.\s?m\b\.?/g, '$1m').replace(/(\d)\s?(am|pm)\b/g, '$1 $2').replace(/^(yes,? (?:i|you|we|they|he|she|it))'(m|re|s)\.?$/, '$1 <$2>').replace(/\b(i)'m\b/g, '$1 am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have');
  return t.trim();
}

/** "She's" may be "she is" or "she has", "I'd" may be "I would" or "I had". */
const readings = (s: string) => { const t = plain(s); return ['is', 'has'].flatMap((b) => ['would', 'had'].map((d) => t.replace(/\b(he|she|it|that|there|here|what|who|where|when|how|let)'s\b/g, (m, w: string) => (w === 'let' ? 'let us' : `${w} ${b}`)).replace(/\b(i|you|he|she|it|we|they|there|who)'d\b/g, `$1 ${d}`))); };
const sameText = (a: string, b: string) => { const r = readings(b); return readings(a).some((x) => r.includes(x)); };
/** Units in one spelling: $\\text{m}^3$, m³ and m3 are the same. */
const unitOf = (s: string) => s.replace(/\\(text|mathrm)|[${}^\s\\]/g, '').replace(/²/g, '2').replace(/³/g, '3').replace(/μ/g, 'µ').toLowerCase();
const dropUnit = (raw: string, unit?: string) => { if (!unit) return raw; const u = unitOf(unit); if (/^[′'’]$/.test(unit.trim())) return raw.replace(/\s*([′'’]|phút)$/i, ''); if (u === '°') raw = raw.replace(/\s*độ$/i, '°'); for (let i = raw.length - 1; i > 0; i--) if (unitOf(raw.slice(i)) === u && !/[a-zA-Z]/.test(raw[i - 1])) return raw.slice(0, i); return raw; };

const COULD_NOT_READ = 'Chưa đọc được cách viết này. Ví dụ cách viết: 3,5 hoặc -7/2 hoặc 2√3.';
export function markBlank(b: Blank, given: string): { ok: boolean; note?: string } {
  const raw = given.trim();
  if (!raw) return { ok: false };
  const type = b.type ?? (typeof b.answer === 'number' ? 'num' : 'text');
  if (type === 'chem') { const tidy = (t: string) => t.replace(/[₀-₉]/g, (d) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(d))).replace(/[\s_{}]/g, '').replace(/[·*]/g, '.'); const ok = [String(b.answer), ...(b.accept ?? [])].some((a) => tidy(a) === tidy(raw)); return { ok, note: !ok && tidy(raw).toLowerCase() === tidy(String(b.answer)).toLowerCase() ? 'Xem lại chữ hoa, chữ thường: ở đây chúng khác nghĩa.' : undefined }; }
  if (type === 'text') {
    const all = [String(b.answer), ...(b.accept ?? [])];
    if (all.some((a) => sameText(a, raw))) return { ok: true };
    // A forgotten comma is worth a word, not a wrong mark, unless the sentence is joined with a semicolon.
    const bare = (t: string) => t.replace(/,/g, ' ').replace(/\s+/g, ' ');
    return !b.strict && raw.includes(' ') && all.some((a) => !a.includes(';') && sameText(bare(a), bare(raw))) ? { ok: true, note: 'Chú ý chỗ đặt dấu phẩy, em xem lại câu mẫu.' } : { ok: false };
  }
  // The unit is printed after the box; typing it again is not a mistake.
  let bare = dropUnit(raw, b.unit);
  // 6.400 is six thousand four hundred in Vietnam when that is the answer.
  if (typeof b.answer === 'number' && Math.abs(b.answer) >= 1000 && /^-?\d{1,3}(\.\d{3})+$/.test(bare.trim())) bare = bare.replace(/\./g, '');
  // 50% for a chance of 0,5; where the answer itself is 50, the sign is only an extra.
  const part = /%$/.test(bare.trim()); if (part) bare = bare.trim().slice(0, -1);
  const got = parse(bare.replace(/^[a-zA-Z]\s*=\s*/, ''));
  if (!got) return { ok: false, note: COULD_NOT_READ };
  const want = typeof b.answer === 'number' ? { t: 'n', v: b.answer } as const : parse(b.answer);
  if (!want) throw new Error(`bad answer: ${b.answer}`);
  const same = type === 'num' ? near(value(got), value(want), b.tol) || (part && near(value(got) / 100, value(want), b.tol)) : equal(got, want);
  if (same && b.form && !hasForm(got, b.form)) return { ok: false, note: b.form === 'lowest' ? 'Đúng giá trị rồi, nhưng phân số chưa tối giản.' : b.form === 'product' ? 'Hai vế bằng nhau, nhưng chưa phải là tích các nhân tử.' : 'Đúng rồi, nhưng còn ngoặc chưa khai triển hết.' };
  if (same && b.form === 'product' && pieces(got) < pieces(want)) return { ok: false, note: 'Đúng là tích rồi, nhưng còn phân tích tiếp được nữa.' };
  if (same && ((b.form === 'expanded' && terms(got) > terms(want)) || (type === 'expr' && !b.form && copied(got, want)))) return { ok: false, note: 'Hai vế bằng nhau, nhưng chưa thu gọn hết.' };
  if (same && type === 'expr' && !b.form && loose(got, want)) return { ok: false, note: 'Hai vế bằng nhau, nhưng chưa thu gọn hết.' };
  return { ok: same };
}

const NONE = /^(vô nghiệm|không có|rỗng|∅|vn)$/;
export const splitSet = (s: string) => (NONE.test(s.trim().toLowerCase()) ? [] : s.replace(/[{}]/g, '').split(s.includes(';') ? /;|\s(?:và|hoặc)\s/ : /,\s+|\s(?:và|hoặc)\s/).map((x) => x.replace(/^\s*[a-zA-Z]\s*[₀-₉\d]*\s*[=∈]\s*/, '').trim()).filter(Boolean).flatMap((x) => (x[0] === '±' ? [x.slice(1), `-(${x.slice(1)})`] : [x])));

export function mark(f: Field, given: Given): Mark {
  if (f.k === 'choice') { const ok = given[0] === f.options[0]; return { ok, parts: [ok] }; }
  if (f.k === 'multi') { const ok = given.length === f.right.length && f.right.every((x) => given.includes(x)); return { ok, parts: [ok], note: ok ? undefined : given.some((x) => f.wrong.includes(x)) ? 'Có ý được chọn mà không đúng.' : 'Còn thiếu ý đúng.' }; }
  if (f.k === 'tf') { const parts = f.items.map(([, right], i) => given[i] === (right ? 'Đ' : 'S')); return { ok: parts.every(Boolean), parts }; }
  if (f.k === 'blanks') { const r = f.items.map((b, i) => markBlank(b, given[i] ?? '')); return { ok: r.every((x) => x.ok), parts: r.map((x) => x.ok), note: r.find((x) => x.note)?.note }; }
  if (f.k === 'set') {
    if (!(given[0] ?? '').trim()) return { ok: false, parts: [false] };
    const got = splitSet(given[0]).map(parse);
    if (got.some((x) => !x)) return { ok: false, parts: [false], note: COULD_NOT_READ };
    const values = got.map((x) => value(x!));
    const left = f.answer.map((a) => (typeof a === 'number' ? a : value(parse(a)!)));
    const uniq = values.filter((v, i) => values.findIndex((w) => near(v, w)) === i);
    const hits = left.filter((a) => uniq.some((v) => near(v, a))).length;
    const ok = hits === left.length && uniq.length === left.length;
    return { ok, parts: [ok], note: ok ? undefined : hits && hits === uniq.length ? 'Đúng nhưng còn thiếu giá trị.' : hits ? 'Có giá trị đúng, nhưng cũng có giá trị sai.' : undefined };
  }
  if (f.k === 'order') {
    const at = f.items.map((x) => given.indexOf(x));
    if (at.some((x) => x < 0)) return { ok: false, parts: given.map(() => false) };
    const before = (i: number) => (f.deps ? f.deps[i] ?? [] : i ? [i - 1] : []);
    const fine = f.items.map((_, i) => before(i).every((j) => at[j] < at[i]));
    return { ok: fine.every(Boolean), parts: given.map((x) => fine[f.items.indexOf(x)]) };
  }
  if (f.k === 'match') { const parts = f.pairs.map(([, b], i) => given[i] === b); return { ok: parts.every(Boolean), parts }; }
  const ok = given[0] === 'ok';
  return { ok, parts: [ok] };
}

/** The right answer in the shape a student would give it. */
export function key(f: Field): Given {
  switch (f.k) {
    case 'choice': return [f.options[0]];
    case 'multi': return [...f.right];
    case 'tf': return f.items.map(([, r]) => (r ? 'Đ' : 'S'));
    case 'blanks': return f.items.map((b) => (typeof b.answer === 'number' ? num(b.answer) : b.answer));
    case 'set': return [f.answer.length ? f.answer.map((a) => (typeof a === 'number' ? num(a) : a)).join('; ') : 'vô nghiệm'];
    case 'order': return [...f.items];
    case 'match': return f.pairs.map(([, b]) => b);
    case 'self': return ['ok'];
  }
}
/** As written in Vietnam: 12000 -> "12 000", -3.5 -> "−3,5". */
export function num(n: number): string {
  const r = Math.round(n * 1e9) / 1e9;
  const [w, p] = String(Math.abs(r)).split('.');
  return (r < 0 ? '−' : '') + w.replace(/\B(?=(\d{3})+$)/g, w.length > 4 ? '\u00a0' : '') + (p ? `,${p}` : '');
}
/** Boxes are compared one by one: a slip key for several boxes is written "3 | 5"; a set in any order. */
export function slipOf(ex: Ex, given: Given): Rich | undefined {
  const all = Object.entries(ex.slips ?? {}); const direct = ex.slips?.[given[0]] ?? ex.slips?.[given.join(' | ')];
  if (direct || ex.field.k === 'choice') return direct;
  if (ex.field.k === 'set') { const got = splitSet(given[0] ?? '').map(parse); return all.find(([k]) => { const want = splitSet(k).map(parse); return want.length === got.length && want.every((w) => w && got.some((g) => g && equal(w, g))); })?.[1]; }
  return all.find(([k]) => { const parts = k.split(' | '); return parts.every((q, i) => { const box = ex.field.k === 'blanks' ? ex.field.items[i] : undefined; if (box && (box.type === 'chem' || box.type === 'text' || (!box.type && typeof box.answer === 'string'))) return plain(q) === plain(given[i] ?? ''); const [a, b] = [parse(q), parse(given[i] ?? '')]; return a && b && equal(a, b); }); })?.[1];
}
