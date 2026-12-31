import type { Tier } from '../content/types';
import { toOlder } from '../lib/address';
import { rand, seeded } from './kit';
import { MATH_STATIONS, MATHS, MATH_PRIZES } from './courses';
import { pairsFor } from './lesson';
import { MAGIC, toChild } from './magic';
import { SECRETS, shortWay, type Secret, type Task } from './secrets';
import { MV, YES } from './text';
import type { Card, MathStation, Pic, Problem } from './types';
import { NUMBER_CLIPS, clips } from './voice';

export const TIERS: Tier[] = [1, 2, 3];
/** The same problems every run: enough of each kind to meet every sentence it can make. */
export const sample = (s: MathStation, n = 250): { p: Problem; tier: Tier; gen: number }[] =>
  s.gens.flatMap((g, gen) => TIERS.flatMap((tier) => { const r = rand(seeded(tier * 1000 + gen)); return Array.from({ length: n }, () => ({ p: g(r, tier), tier, gen })); }));

const plain = (t: string) => t.replace(/\u00a0/g, '');
export const toNumber = (t: string) => { const m = plain(t).replace(',', '.').match(/^(?:(\d+) )?(\d+)\/(\d+)$/); return m ? Number(m[1] ?? 0) + Number(m[2]) / Number(m[3]) : /^\d+(\.\d+)?$/.test(plain(t).replace(',', '.')) ? Number(plain(t).replace(',', '.')) : NaN; };
/** Works out a written sum; NaN when the text is not one. */
export function evaluate(text: string): number {
  const s = plain(text).replace(/(\d+) (\d+)\/(\d+)/g, '($1+$2/$3)').replace(/(\d+)\/(\d+)/g, '($1/$2)').replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*').replace(/:/g, '/').replace(/\s+/g, '');
  if (!/^[\d.()+\-*/]+$/.test(s)) return NaN;
  try { return Number(new Function(`return (${s})`)()); } catch { return NaN; }
}
const close = (a: number, b: number) => Math.abs(a - b) < 1e-6;

export function problemFaults(p: Problem): string[] {
  const out: string[] = [];
  const all = JSON.stringify(p);
  if (/undefined|NaN|Infinity|null/.test(all)) out.push('broken value');
  if (/-\d/.test(all.replace(/"(a|b|pts|lines|at|size|tilt|from|to|name|icon|li|ri|turn)":(\[[^"]*\]|"[^"]*"|-?\d+)/g, ''))) out.push('negative number');
  if (!p.why || p.why.length > 200) out.push(`explanation has ${p.why.length} letters`);
  if (p.ask.length > 190) out.push(`question has ${p.ask.length} letters`);
  if (p.make) {
    const m = p.make;
    if (m.k === 'order' && (m.items.length !== m.answer.length || new Set(m.items).size !== m.items.length || m.items.length < 3 || m.items.length > 9)) out.push('bad order task');
    if (m.k === 'collect') { const sums = new Set([0]); for (const x of m.pieces) for (const s of [...sums]) sums.add(s + x.v); if (!sums.has(m.target)) out.push('target can not be made'); if (m.pieces.length > 14) out.push('too many pieces'); }
    if (m.k === 'paint' && (m.need < 1 || m.need > m.cols * m.rows || m.cols * m.rows > 100 || m.cols > 12 || (m.box && (m.box[0] * m.box[1] !== m.need || m.box[0] > m.cols || m.box[1] > m.rows)))) out.push('bad paint task');
    if (m.k === 'line' && (m.at < m.from || m.at > m.to || !close((m.at - m.from) / m.step, Math.round((m.at - m.from) / m.step)) || (m.to - m.from) / m.step > 20)) out.push('bad line task');
    if (m.k === 'clock' && (m.m % (m.step === 60 ? 60 : m.step) || m.h < 1 || m.h > 12)) out.push('bad clock task');
    return out;
  }
  const o = p.options ?? [];
  if (o.length < 2) out.push('needs a wrong answer');
  if (o.length > 4) out.push('too many options');
  if (new Set(o.map((x) => x.id)).size !== o.length || new Set(o.map((x) => x.text ?? JSON.stringify(x.pic))).size !== o.length) out.push('two options look the same');
  if (o.filter((x) => x.id === p.answer).length !== 1) out.push('needs exactly one right option');
  const values = o.map((x) => (x.text ? toNumber(x.text) : NaN));
  if (values.every((v) => !Number.isNaN(v)) && new Set(values.map((v) => v.toFixed(6))).size !== values.length) out.push('two options have the same value');
  if (p.typed && !/^[\d\u00a0]+(,\d+)?$/.test(p.answer)) out.push(`can not type "${p.answer}"`);
  // Any plain equation with one box is worked out again, by a different road.
  const line = p.ask.split(/[?.:]\s(?=[\p{Lu}])/u).pop()!;
  const [left, right] = line.split(' = ');
  const text = o.find((x) => x.id === p.answer)?.text;
  if (right !== undefined && text && /(^|[\s(])\?($|[\s)])/.test(line)) {
    const fill = (t: string) => evaluate(t.replace(/(^|[\s(])\?($|[\s)])/, `$1${text}$2`));
    const [a, b] = [fill(left), fill(right)];
    if (!Number.isNaN(a) && !Number.isNaN(b) && !close(a, b)) out.push(`${line} is not ${text}`);
    if (!Number.isNaN(a) && !Number.isNaN(b)) for (const w of o) if (w.id !== p.answer && w.text) { const g = (t: string) => evaluate(t.replace(/(^|[\s(])\?($|[\s)])/, `$1${w.text}$2`)); if (close(g(left), g(right))) out.push(`${w.text} is right too`); }
  }
  // Every finished equation inside an explanation must be true.
  for (const m of p.why.matchAll(/((?:[\d\u00a0,/()]+|[+−×:])(?: (?:[\d\u00a0,/()]+|[+−×:]))*) = ((?:[\d\u00a0,/()]+)(?: [+−×:] [\d\u00a0,/()]+)*)/g)) {
    const [a, b] = [evaluate(m[1].replace(p.why[m.index - 1] === ' ' ? /^$/ : /^: /, '').replace(/[,:]$/, '')), evaluate(m[2].replace(/,$/, ''))];
    if (!Number.isNaN(a) && !Number.isNaN(b) && !close(a, b) && !/dư|khoảng|gần/.test(p.why)) out.push(`wrong in explanation: ${m[0]}`);
  }
  return out;
}

const picsOf = (p: Problem): Pic[] => [p.pic, ...(p.options ?? []).map((o) => o.pic)].filter((x): x is Pic => !!x);
/** Icon names used anywhere in a value. */
export function iconsIn(v: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(v)) v.forEach((x) => iconsIn(x, out));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (typeof x === 'string' && x && (['icon', 'li', 'ri', 'other', 'base'].includes(k) || (k === 'name' && (v as { k?: string }).k === 'icon'))) out.add(x); else iconsIn(x, out); }
  return out;
}
export const mathIcons = () => iconsIn([MATHS.map((c) => c.icon), MATHS, MATH_PRIZES, MATH_STATIONS.map((s) => sample(s, 60).flatMap(({ p }) => [picsOf(p), p.make])), SECRETS, MAGIC]);

const cardText = (c: Card) => [c.title, c.body];
/** Every Vietnamese clip the maths side can need. */
export function mathSpeech(): string[] {
  const out = new Set<string>([...NUMBER_CLIPS, ...Object.values(MV), ...YES]);
  const add = (t: string) => clips(t).forEach((c) => out.add(c));
  for (const s of MATH_STATIONS) {
    [s.story, s.rescued, ...s.cards.flatMap((c) => [c.body, c.because?.body ?? ''])].forEach(add);
    for (const { p } of sample(s, 400)) { add(p.ask); add(p.why); }
    if (s.pairs) for (const t of TIERS) s.pairs(rand(seeded(t)), t).flat().forEach(add);
  }
  for (const s of SECRETS) {
    [s.rule, s.when ? `Dùng khi nào? ${s.when}` : '', s.why.body].forEach(add);
    for (const t of tasksOf(s, 1500)) [t.ask, shortWay(t), ...t.fast.flatMap((x) => [x.do, `Vì ${x.because}`])].forEach(add);
  }
  // Read out after the race.
  ['Đáp án', 'Bí kíp chỉ cần', 'bước!'].forEach(add);
  for (const m of MAGIC) {
    [...m.script.map(toChild), ...m.script.map((t) => toOlder(toChild(t))), m.secret, m.why].forEach(add);
    const r = rand(seeded(5));
    for (let i = 0; i < 1500; i++) { const p = m.make(r); add(p.ask); add(p.why); }
    for (let n = 0; n < 1400; n++) if (!m.hear || m.hear === 'cards' ? n > 0 && n < 16 : m.hear.ok(n)) { add(toChild(m.reveal(n))); add(toOlder(toChild(m.reveal(n)))); }
  }
  return [...out];
}
/** Rehearsals must have one right answer, and every sum in the reasons must be true. */
export function magicFaults(): string[] {
  const out = new Set<string>();
  for (const m of MAGIC) {
    const r = rand(seeded(9));
    for (const e of problemFaults({ ask: '', answer: 'x', options: [{ id: 'x', text: 'x' }, { id: 'y', text: 'y' }], why: m.why })) if (!/letters/.test(e)) out.add(`${m.id}: ${e}`);
    for (let i = 0; i < 1500; i++) { const p = m.make(r); for (const e of problemFaults(p)) out.add(`${m.id}: ${e} | ${p.ask}`); }
  }
  return [...out];
}

export const tasksOf = (s: Secret, n: number): Task[] => { const r = rand(seeded(77)); return [s.example, ...Array.from({ length: n }, () => s.make(r))]; };
/** A trick must be true, end at the answer, and take fewer steps than the usual way. */
export function secretFaults(): string[] {
  const out = new Set<string>();
  const truth = (t: string) => problemFaults({ ask: '', answer: 'x', options: [{ id: 'x', text: 'x' }, { id: 'y', text: 'y' }], why: t }).filter((e) => !/letters/.test(e));
  if (new Set(SECRETS.map((s) => s.id)).size !== SECRETS.length) out.add('an id is used twice');
  for (const s of SECRETS) {
    for (const e of [...truth(s.rule), ...truth(s.why.body), ...(s.why.pic?.k === 'big' ? truth(s.why.pic.text) : [])]) out.add(`${s.id}: ${e}`);
    if (s.why.body.length > 230) out.add(`${s.id}: reason has ${s.why.body.length} letters`);
    for (const t of tasksOf(s, 300)) {
      const at = `${s.id} | ${t.ask} | ${t.answer}`;
      const has = (line: string | undefined) => (line ?? '').replace(/\u00a0/g, '').match(/\d+(,\d+)?/g)?.at(-1) === String(t.answer).replace('.', ',');
      if (t.slow.length <= t.fast.length) out.add(`${at}: not quicker, ${t.fast.length} steps against ${t.slow.length}`);
      if (!has(t.slow.at(-1)) && !/^(Hình|Cái|Đoạn)/.test(t.slow.at(-1)!)) out.add(`${at}: usual way ends with ${t.slow.at(-1)}`);
      if (/^(Hình|Cái|Đoạn)/.test(t.slow.at(-1)!) && t.slow.length !== t.answer) out.add(`${at}: usual way counts ${t.slow.length}`);
      if (!has(t.fast.at(-1)!.do)) out.add(`${at}: quick way ends with ${t.fast.at(-1)!.do}`);
      const p: Problem = { ask: t.ask, answer: 'x', options: [{ id: 'x', text: String(t.answer) }, { id: 'y', text: 'y' }], why: 'x' };
      for (const e of problemFaults(p)) out.add(`${at}: ${e}`);
      for (const line of [...t.slow, ...t.fast.flatMap((x) => [x.do, x.because])]) for (const e of truth(line)) out.add(`${at}: ${e}`);
      for (const x of t.fast) if (x.because.length > 130 || x.do.length > 60) out.add(`${at}: long step ${x.do}`);
    }
  }
  return [...out];
}

export function mathFaults(list = MATH_STATIONS): string[] {
  const out = new Set<string>();
  const ids = new Set<string>();
  for (const s of list) {
    if (ids.has(s.id)) out.add(`${s.id}: used twice`); ids.add(s.id);
    if (!s.cards.length || !s.gens.length) out.add(`${s.id}: empty`);
    for (const c of s.cards) { if (cardText(c)[1].length > 200) out.add(`${s.id}: card "${c.title}" is long`); if (c.trick && !c.because) out.add(`${s.id}: quick way "${c.title}" does not say why`); if ((c.because?.body.length ?? 0) > 200) out.add(`${s.id}: reason of "${c.title}" is long`); if ((c.gen ?? 0) >= s.gens.length) out.add(`${s.id}: card "${c.title}" has no problem`);
      for (const e of problemFaults({ ask: '', answer: 'x', options: [{ id: 'x', text: 'x' }, { id: 'y', text: 'y' }], why: c.body })) out.add(`${s.id}: card "${c.title}": ${e}`);
      if (c.because) for (const e of problemFaults({ ask: '', answer: 'x', options: [{ id: 'x', text: 'x' }, { id: 'y', text: 'y' }], why: c.because.body })) out.add(`${s.id}: reason of "${c.title}": ${e}`); }
    for (const { p, tier, gen } of sample(s)) for (const e of problemFaults(p)) out.add(`${s.id} gen ${gen} tier ${tier}: ${e} | ${p.ask} | ${p.answer}`);
    for (const t of TIERS) {
      const kinds = new Set(sample(s, 40).filter((x) => x.tier === t).map(({ p }) => p.ask + JSON.stringify(p.pic ?? '')));
      if (kinds.size < 8 && !s.id.startsWith('m1')) out.add(`${s.id} tier ${t}: only ${kinds.size} different problems`);
      if (s.pairs) { const pairs = pairsFor(s, t); if (pairs.length < (s.id.startsWith('m1') ? 4 : 6)) out.add(`${s.id} tier ${t}: only ${pairs.length} pairs`); for (const [a, b] of pairs) { const [x, y] = [evaluate(a), evaluate(b)]; if (!Number.isNaN(x) && !Number.isNaN(y) && !close(x, y)) out.add(`${s.id}: pair ${a} / ${b}`); } }
    }
  }
  return [...out];
}
