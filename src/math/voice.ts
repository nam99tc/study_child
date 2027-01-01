import type { Say } from '../lib/sound';

/**
 * Problems are made on the spot, so they are spoken from recorded pieces: every bit of text between
 * numbers and signs is one clip, and every number is read from a small set of number clips.
 */
const DIGIT = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
const under100 = (n: number): string => {
  if (n < 10) return DIGIT[n];
  const [t, u] = [Math.floor(n / 10), n % 10];
  const unit = u === 0 ? '' : u === 5 ? ' lăm' : u === 1 && t > 1 ? ' mốt' : u === 4 && t > 1 ? ' tư' : ` ${DIGIT[u]}`;
  return `${t === 1 ? 'mười' : `${DIGIT[t]} mươi`}${unit}`;
};
/** 0 to 999 in one breath; inside a bigger number the hundreds are always said. */
function group(n: number, inside: boolean): string {
  const [h, rest] = [Math.floor(n / 100), n % 100];
  if (!h && !inside) return under100(rest);
  return `${DIGIT[h]} trăm${rest ? ` ${rest < 10 ? `linh ${DIGIT[rest]}` : under100(rest)}` : ''}`;
}
export function sayWhole(n: number): string[] {
  const parts = [[Math.floor(n / 1e9), 'tỉ'], [Math.floor(n / 1e6) % 1000, 'triệu'], [Math.floor(n / 1000) % 1000, 'nghìn'], [n % 1000, '']] as const;
  const out: string[] = [];
  for (const [v, name] of parts) if (v || (name === '' && !out.length)) {
    const said = group(v, out.length > 0);
    if (name === 'nghìn' && v <= 100 && !out.length) out.push(`${said} nghìn`); else out.push(said, ...(name ? [name] : []));
  }
  return out;
}
/** Short decimals are one clip. */
const oneBreath = (whole: number, digits: number) => whole <= (digits === 1 ? 20 : 3);
export function sayNumber(text: string): string[] {
  const [whole, part] = text.replace(/\u00a0/g, '').split(',');
  if (!part) return sayWhole(Number(whole));
  const zeros = part.match(/^0*/)![0].length;
  const rest = Number(part);
  const tail = [...Array<string>(rest ? zeros : part.length).fill('không'), ...(rest ? sayWhole(rest) : [])];
  const w = Number(whole);
  if (part.length < 3 && oneBreath(w, part.length)) return [`${group(w, false)} phẩy ${tail.join(' ')}`];
  return [...sayWhole(Number(whole)), ...(part.length < 3 ? [`phẩy ${tail.join(' ')}`] : ['phẩy', ...tail])];
}
const denominator = (d: string) => (d === '4' ? ['phần tư'] : Number(d) <= 100 ? [`phần ${group(Number(d), false)}`] : ['phần', ...sayNumber(d)]);

const UNITS: [RegExp, string][] = [
  [/km\/h/g, 'ki-lô-mét trên giờ'], [/m\/s/g, 'mét trên giây'],
  [/\bkm²/g, 'ki-lô-mét vuông'], [/\bdm²/g, 'đề-xi-mét vuông'], [/\bcm²/g, 'xăng-ti-mét vuông'], [/\bmm²/g, 'mi-li-mét vuông'], [/(^|\s)m²/g, '$1mét vuông'],
  [/\bdm³/g, 'đề-xi-mét khối'], [/\bcm³/g, 'xăng-ti-mét khối'], [/(^|\s)m³/g, '$1mét khối'],
  [/(^|\s)km(?![\p{L}])/gu, '$1ki-lô-mét'], [/(^|\s)dm(?![\p{L}])/gu, '$1đề-xi-mét'], [/(^|\s)cm(?![\p{L}])/gu, '$1xăng-ti-mét'], [/(^|\s)mm(?![\p{L}])/gu, '$1mi-li-mét'], [/(^|\s)m(?![\p{L}])/gu, '$1mét'],
  [/(^|\s)kg(?![\p{L}])/gu, '$1ki-lô-gam'], [/(^|\s)ml(?![\p{L}])/gu, '$1mi-li-lít'], [/(^|\s)g(?![\p{L}])/gu, '$1gam'], [/(^|\s)l(?![\p{L}])/gu, '$1lít'], [/(^|\s)ha(?![\p{L}])/gu, '$1héc-ta'],
  [/°C/g, 'độ xê'], [/°/g, 'độ'], [/%/g, 'phần trăm'],
];
const SIGN: Record<string, string> = { '+': 'cộng', '−': 'trừ', '×': 'nhân', ':': 'chia', '=': 'bằng', '>': 'lớn hơn', '<': 'bé hơn', '(': 'mở ngoặc', ')': 'đóng ngoặc' };
/** mixed number | fraction | number | "= ?" | sign or box */
const TOKEN = /(\d+) (\d+)\/(\d+)|(\d+)\/(\d+)|(\d[\d\u00a0]*(?:,\d+)?)|(= \?)|([+−×:=<>()?])/g;
const edge = (c: string | undefined, also: string) => c === undefined || c === ' ' || also.includes(c);

/** "thứ 4" and "tháng 4" are said "tư", "thứ 1" is "thứ nhất". */
const ordinal = (before: string, n: string) => (n === '4' && /(^|\s)(thứ|tháng) $/i.test(before) ? ['tư'] : n === '1' && /(^|\s)thứ $/i.test(before) ? ['nhất'] : sayNumber(n));

const JOINED = ['cộng', 'trừ', 'nhân', 'chia', 'bằng'];
const SMALL = new Set(Array.from({ length: 101 }, (_, n) => group(n, false)));
/** Small sums are one clip each: "sáu nhân bảy". */
const TINY = Array.from({ length: 21 }, (_, n) => under100(n));
const SUMS = new Set(TINY.flatMap((a) => JOINED.slice(0, 4).flatMap((s) => TINY.map((b) => `${a} ${s} ${b}`))));
/** How long the voice rests at a stop, in seconds. */
const rest = (marks: string) => (/[.?!]/.test(marks) ? 0.34 : /[:;]/.test(marks) ? 0.24 : /[,–]/.test(marks) ? 0.15 : 0);
export interface Clip { t: string; /** Rest after it, in seconds. */ gap: number }

/** The clips for a text, in order, with the rests between them. No look-behind here: iPads before iPadOS 16.4 can not read it. */
export function phrase(text: string): Clip[] {
  const out: Clip[] = [];
  const pause = (marks: string) => { const last = out[out.length - 1]; if (last) last.gap = Math.max(last.gap, rest(marks)); };
  const put = (...list: string[]) => {
    for (const t of list) {
      const last = out[out.length - 1];
      if (last && !last.gap && JOINED.includes(last.t) && SMALL.has(t)) {
        last.t += ` ${t}`; const before = out[out.length - 2];
        if (before && !before.gap && SUMS.has(`${before.t} ${last.t}`)) { before.t += ` ${last.t}`; before.gap = last.gap; out.pop(); }
      } else out.push({ t, gap: 0 });
    }
  };
  const words = (t: string) => {
    let s = ` ${t}`;
    for (const [re, to] of UNITS) s = s.replace(re, to);
    for (const part of s.match(/[^.?!:;]+[.?!:;]*|[.?!:;]+/g) ?? []) {
      const clean = part.trim().replace(/^[\s.,;:!?–"“”]+/, '').replace(/[\s,;:–"“”]+$/, '');
      if (!/[\p{L}]/u.test(clean)) { pause(part); continue; }
      pause(/^[^\p{L}]*/u.exec(part)![0]); put(clean); pause(/[^\p{L}]*$/u.exec(part)![0]);
    }
  };
  let at = 0;
  let open = 0;
  for (const m of text.matchAll(TOKEN)) {
    const end = m.index + m[0].length;
    if (m[8]) {
      const [before, after] = [text[m.index - 1], text[end]];
      if (m[8] === '(') { if (!after || !/[\d?(]/.test(after)) continue; open++; }
      else if (m[8] === ')') { if (!open) continue; open--; }
      else if (!edge(before, '(') || !edge(after, ')')) continue;
    }
    words(text.slice(at, m.index));
    at = end;
    if (m[1]) put(...sayNumber(m[1]), 'và', ...sayNumber(m[2]), ...denominator(m[3]));
    else if (m[4]) put(...sayNumber(m[4]), ...denominator(m[5]));
    else if (m[6]) put(...ordinal(text.slice(0, m.index), m[6]));
    else if (m[7]) put(...(/^ [\p{L}°%]/u.test(text.slice(end)) ? ['bằng', 'mấy'] : ['bằng bao nhiêu?']));
    else if (m[8] === ':' && /tỉ lệ (bản đồ )?(là )?1 $/i.test(text.slice(0, m.index))) put('trên');
    else put(m[8] === '?' ? 'mấy' : SIGN[m[8]]);
  }
  words(text.slice(at));
  return out;
}
export const clips = (text: string): string[] => phrase(text).map((c) => c.t);
/** Recorded at the right pace already; the last clip of a text rests like the end of a sentence. */
export const clip = (text: string): Say => ['vi', text, 1, 0.34];
export const speak = (text: string): Say[] => phrase(text).map((c, i, all) => ['vi', c.t, 1, i === all.length - 1 ? Math.max(c.gap, 0.34) : c.gap]);
/** Clips that any made-up number may need. */
const TAILS = [1, 2].map((d) => Array.from({ length: 10 ** d }, (_, n) => String(n).padStart(d, '0')));
export const NUMBER_CLIPS = [...new Set([...SUMS, ...TAILS.flatMap((list, i) => Array.from({ length: 21 }, (_, w) => w).filter((w) => oneBreath(w, i + 1)).flatMap((w) => list.flatMap((d) => sayNumber(`${w},${d}`)))), ...Array.from({ length: 1000 }, (_, n) => group(n, false)), ...Array.from({ length: 100 }, (_, n) => group(n, true)), ...Array.from({ length: 100 }, (_, n) => `${group(n + 1, false)} nghìn`), ...JOINED.flatMap((s) => [...SMALL].map((n) => `${s} ${n}`)),
  ...Array.from({ length: 10 }, (_, n) => [`phẩy ${DIGIT[n]}`, `phẩy không ${DIGIT[n]}`]).flat(), ...Array.from({ length: 90 }, (_, n) => `phẩy ${under100(n + 10)}`), ...[...SMALL].map((n) => `phần ${n}`), 'phần tư',
  'nghìn', 'triệu', 'tỉ', 'phẩy', 'phần', 'và', ...Object.values(SIGN), 'bằng bao nhiêu?', 'mấy', 'tư', 'nhất', 'trên'])];
/** The few a young child counts with, kept at hand from the start. */
export const COUNTING = Array.from({ length: 101 }, (_, n) => group(n, false));
