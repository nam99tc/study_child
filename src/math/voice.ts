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
/** 0 to 999 as at most two clips; inside a bigger number the hundreds are always said. */
function group(n: number, inside: boolean): string[] {
  const [h, rest] = [Math.floor(n / 100), n % 100];
  if (!h && !inside) return [under100(rest)];
  return [`${DIGIT[h]} trăm`, ...(rest ? [rest < 10 ? `linh ${DIGIT[rest]}` : under100(rest)] : [])];
}
export function sayWhole(n: number): string[] {
  const parts = [[Math.floor(n / 1e9), 'tỉ'], [Math.floor(n / 1e6) % 1000, 'triệu'], [Math.floor(n / 1000) % 1000, 'nghìn'], [n % 1000, '']] as const;
  const out: string[] = [];
  for (const [v, name] of parts) if (v || (name === '' && !out.length)) out.push(...group(v, out.length > 0), ...(name ? [name] : []));
  return out;
}
export function sayNumber(text: string): string[] {
  const [whole, part] = text.replace(/\u00a0/g, '').split(',');
  if (!part) return sayWhole(Number(whole));
  const zeros = part.match(/^0*/)![0].length;
  const rest = Number(part);
  return [...sayWhole(Number(whole)), 'phẩy', ...Array<string>(rest ? zeros : part.length).fill('không'), ...(rest ? sayWhole(rest) : [])];
}
const denominator = (d: string) => (d === '4' ? ['phần tư'] : ['phần', ...sayNumber(d)]);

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

/** The clips for a text, in order. No look-behind here: iPads before iPadOS 16.4 can not read it. */
export function clips(text: string): string[] {
  const out: string[] = [];
  const words = (t: string) => {
    let s = ` ${t}`;
    for (const [re, to] of UNITS) s = s.replace(re, to);
    for (const part of s.match(/[^.?!:;]+[.?!:;]*/g) ?? []) {
      const clean = part.trim().replace(/^[\s.,;:!?–"“”]+/, '').replace(/[\s,;:–"“”]+$/, '');
      if (/[\p{L}]/u.test(clean)) out.push(clean);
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
    if (m[1]) out.push(...sayNumber(m[1]), 'và', ...sayNumber(m[2]), ...denominator(m[3]));
    else if (m[4]) out.push(...sayNumber(m[4]), ...denominator(m[5]));
    else if (m[6]) out.push(...ordinal(text.slice(0, m.index), m[6]));
    else if (m[7]) out.push(...(/^ [\p{L}°%]/u.test(text.slice(end)) ? ['bằng', 'mấy'] : ['bằng bao nhiêu?']));
    else if (m[8] === ':' && /tỉ lệ (bản đồ )?(là )?1 $/i.test(text.slice(0, m.index))) out.push('trên');
    else out.push(m[8] === '?' ? 'mấy' : SIGN[m[8]]);
  }
  words(text.slice(at));
  return out;
}
/** The recorded voice drags, single words most of all; this brings maths lines to a natural pace. */
const pace = (text: string) => { const n = text.split(' ').length; return n === 1 ? 1.5 : n < 4 ? 1.4 : n < 8 ? 1.28 : 1.22; };
export const clip = (text: string): Say => ['vi', text, pace(text)];
export const speak = (text: string): Say[] => clips(text).map(clip);
/** Clips that any made-up number may need. */
export const NUMBER_CLIPS = [...Array.from({ length: 100 }, (_, n) => under100(n)), ...DIGIT.map((d) => `${d} trăm`), ...DIGIT.slice(1).map((d) => `linh ${d}`), 'nghìn', 'triệu', 'tỉ', 'phẩy', 'phần', 'phần tư', 'và', ...Object.values(SIGN), 'bằng bao nhiêu?', 'mấy', 'tư', 'nhất', 'trên'];
