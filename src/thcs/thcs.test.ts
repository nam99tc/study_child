/** Checks every lesson of classes 6-9: ONLY=T7.6 npx vitest run src/thcs looks at one chapter. */
import katex from 'katex';
import 'katex/contrib/mhchem';
import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rand, seeded } from '../math/kit';
import facts from './formulas.json';
import index from './index.json';
import { key, mark, markBlank, plain } from './mark';
import { equal, parse } from './expr';
import type { Block, Chapter, Ex, Kind, Level } from './types';

const only = process.env.ONLY?.split(',');
const names = readdirSync(new URL('./content/', import.meta.url)).filter((f) => /^[TLHSA][6-9]\.\d+\.ts$/.test(f)).filter((f) => !only || only.some((o) => f.startsWith(`${o}.`)));
const all = await Promise.all(names.map(async (f) => ((await import(`./content/${f.slice(0, -3)}.ts`)) as { default: Chapter }).default));
const SEEDS = Number(process.env.SEEDS ?? (only ? 150 : 25));
const known = new Set<string>();

function rich(t: unknown, at: string, bad: string[]) {
  if (typeof t !== 'string' || !t.trim()) return void bad.push(`${at}: empty text`);
  if (/(^|[\s(])\*[\p{L}][^*$]*\*(?!\*)/u.test(t)) bad.push(`${at}: single stars are shown as they are: ${t.slice(0, 60)}`);
  if (known.has(t)) return;
  if (t.startsWith('<svg ')) return figure(t, at, bad);
  const before = bad.length;
  if (/undefined|\bNaN\b|Infinity|\[object/.test(t)) bad.push(`${at}: broken value in "${t}"`);
  if ((t.match(/\$/g) ?? []).length % 2) bad.push(`${at}: odd number of $ in "${t}"`);
  const words = t.replace(/\$[^$]*\$/g, ' ');
  if (/\\[a-z]+|\^\d|_\{/.test(words)) bad.push(`${at}: LaTeX outside $ $ in "${t}"`);
  if (/\d\.\d/.test(words) && !/[TLHSA]\d\.\d|https?:/.test(words) && !/^[A-Z]?[^àáảãạăâđêôơư]*$/i.test(words)) bad.push(`${at}: decimal point, not comma, in "${t}"`);
  if (words.split('**').length % 2 === 0) bad.push(`${at}: ** not closed in "${t}"`);
  for (const [, m] of t.matchAll(/\$([^$]+)\$/g)) {
    if (/\d\.\d/.test(m)) bad.push(`${at}: decimal point in $${m}$`);
    if (/[àáảãạăâđêôơưèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(m.replace(/\\text\{[^}]*\}|\\ce\{[^}]*\}|\\mathrm\{[^}]*\}/g, ''))) bad.push(`${at}: Vietnamese words need \\text{} in $${m}$`);
    if (/\+ ?-|- ?-|(?<![\d,.])1[xyzabn](?![\w])/.test(m.replace(/\\ce\{.*\}/g, '').replace(/\\text\{[^}]*\}/g, '')) ) bad.push(`${at}: untidy algebra in $${m}$`);
    try { katex.renderToString(m, { throwOnError: true, strict: false }); } catch (e) { bad.push(`${at}: ${(e as Error).message}`); }
  }
  if (bad.length === before) known.add(t);
}
function figure(s: string, at: string, bad: string[]) {
  if (!s.startsWith('<svg ') || !s.endsWith('</svg>')) return void bad.push(`${at}: not an svg`);
  if (/NaN|undefined|Infinity/.test(s)) bad.push(`${at}: broken number in figure`);
  const [w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(s)!.slice(1).map(Number);
  for (const [, x, y, a, size, body] of s.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)" font-size="([\d.]+)"[^>]*>([^<]*)</g)) {
    const len = body.replace(/&\w+;/g, '.').length * Number(size) * 0.52; const l = Number(x) - (a === 'start' ? 0 : a === 'end' ? len : len / 2);
    if (l < -6 || l + len > w + 6 || Number(y) < Number(size) * 0.6 || Number(y) > h + 1) bad.push(`${at}: label "${body}" leaves the ${w}x${h} canvas at ${x},${y}`);
  }
}
function exercise(e: Ex, at: string, bad: string[]) {
  rich(e.ask, `${at} ask`, bad); if (e.passage !== undefined) rich(e.passage, `${at} passage`, bad); if (e.fig !== undefined) figure(e.fig, `${at} fig`, bad);
  if (!e.steps?.length) bad.push(`${at}: no solution`); e.steps?.forEach((s, i) => rich(s, `${at} step ${i + 1}`, bad));
  Object.entries(e.slips ?? {}).forEach(([k, v]) => { rich(v, `${at} slip`, bad); if (e.field.k === 'choice' ? !e.field.options.includes(k) || k === e.field.options[0] : e.field.k !== 'multi' && mark(e.field, k.split(' | ').map((q) => q.replace(/^(-?\d+)\.(\d+)$/, '$1,$2'))).ok) bad.push(`${at}: slip "${k}" is the right answer or not an option`); });
  const f = e.field; const many = (l: string[], what: string) => { if (new Set(l.map((x) => x.trim())).size !== l.length) bad.push(`${at}: repeated ${what}: ${l.join(' | ')}`); l.forEach((x) => rich(x, `${at} ${what}`, bad)); };
  if (f.k === 'choice') { if (f.options.length < 2) bad.push(`${at}: one option`); if (f.show && [...f.show].sort().join('|') !== [...f.options].sort().join('|')) bad.push(`${at}: show lists other options`); many(f.options, 'option'); }
  if (f.k === 'multi') { if (!f.right.length) bad.push(`${at}: nothing right`); many([...f.right, ...f.wrong], 'option'); }
  if (f.k === 'tf') { many(f.items.map((x) => x[0]), 'statement'); f.items.forEach((x) => rich(x[2], `${at} because`, bad)); }
  if (f.k === 'blanks') { if (!f.items.length) bad.push(`${at}: no box`); f.items.forEach((b) => { if (b.label) rich(b.label, `${at} label`, bad); if (typeof b.answer === 'number' && !Number.isFinite(b.answer)) bad.push(`${at}: answer ${b.answer}`); if (f.items.length > 1 && !b.label) bad.push(`${at}: several boxes need labels`); if (typeof b.answer === 'number' && !b.tol && !Number.isInteger(Math.round(b.answer * 1e6) / 1e3)) bad.push(`${at}: long decimal ${b.answer} needs tol or a fraction`); }); }
  if (f.k === 'order') { many(f.items, 'step'); if (f.deps && f.deps.length !== f.items.length) bad.push(`${at}: deps`); }
  if (f.k === 'match') { many(f.pairs.map((p) => p[0]), 'left'); if (f.pairs.length < 3) bad.push(`${at}: too few pairs`); f.pairs.forEach((p) => rich(p[1], `${at} right`, bad)); }
  if (f.k === 'self') { if (f.points.length < 2) bad.push(`${at}: too few points`); f.points.forEach((p) => rich(p, `${at} point`, bad)); }
  try { const m = mark(f, key(f)); if (!m.ok) bad.push(`${at}: own answer marked wrong: ${JSON.stringify(key(f))} ${m.note ?? ''} (${e.ask})`); } catch (x) { bad.push(`${at}: ${(x as Error).message}`); }
}
const blocks = (l: Block[], at: string, bad: string[]) => l.forEach((b) => { if (typeof b === 'string') rich(b, at, bad); else if ('fig' in b) { figure(b.fig, at, bad); if (b.cap) rich(b.cap, at, bad); } else if ('list' in b) b.list.forEach((x) => rich(x, at, bad)); else { if (new Set(b.table.map((r) => r.length)).size > 1) bad.push(`${at}: rows of different length`); b.table.flat().forEach((c) => c && rich(c, at, bad)); } });

function kind(k: Kind, bad: string[]) {
  if (!k.gen && !k.bank) bad.push(`${k.id}: nothing to ask`);
  for (const lv of k.lv) {
    const hand = k.bank?.filter((x) => x.lv === lv) ?? [];
    if (!hand.length && !k.gen) bad.push(`${k.id}: no question at level ${lv}`);
    if (k.gen) { const got = new Set<string>(); for (let s = 0; s < SEEDS; s++) { const at = `${k.id} lv${lv} seed${1000 + s}`; try { const e = k.gen(rand(seeded(1000 + s)), lv); got.add(e.ask + (e.fig ?? '') + JSON.stringify(e.field)); exercise(e, at, bad); if (JSON.stringify(k.gen(rand(seeded(1000 + s)), lv)) !== JSON.stringify(e)) bad.push(`${at}: not the same twice (use r, not Math.random)`); } catch (x) { bad.push(`${at}: throws ${(x as Error).message}`); } } if (got.size < 5) bad.push(`${k.id} lv${lv}: only ${got.size} different exercises`); }
  }
  k.bank?.forEach((e, i) => { if (!k.lv.includes(e.lv)) bad.push(`${k.id} bank ${i}: level ${e.lv} not listed`); exercise(e, `${k.id} bank ${i}`, bad); });
  if (new Set(k.bank?.map((e) => e.ask + (e.fig ?? '') + JSON.stringify(e.field))).size !== (k.bank?.length ?? 0)) bad.push(`${k.id}: the same question twice`);
}

describe('content', () => {
  for (const c of all) it(`${c.id} ${c.name}`, () => {
    const bad: string[] = [];
    if (!names.includes(`${c.id}.ts`)) bad.push(`file name and id differ: ${c.id}`);
    if (!c.lessons.length) bad.push('no lessons');
    for (const l of c.lessons) {
      if (!new RegExp(`^${c.id.replace('.', '\\.')}\\.\\d\\d$`).test(l.id)) bad.push(`${l.id}: bad lesson id`);
      rich(l.title, l.id, bad); if (l.title.length > 60) bad.push(`${l.id}: long title`); if (l.use) rich(l.use, `${l.id} use`, bad);
      if (!l.core.length) bad.push(`${l.id}: no theory`); blocks(l.core, `${l.id} core`, bad); l.why?.forEach((x) => rich(x, `${l.id} why`, bad)); l.mistakes?.forEach((x) => rich(x, `${l.id} mistakes`, bad));
      l.trick?.forEach((x) => [x.body, x.because, x.when].forEach((y) => rich(y, `${l.id} trick`, bad)));
      if (l.example) { rich(l.example.ask, `${l.id} example`, bad); if (l.example.fig) figure(l.example.fig, `${l.id} example`, bad); l.example.steps.forEach((x) => rich(x, `${l.id} example`, bad)); }
      l.formulas?.forEach((f) => { rich(`$${f.tex}$`, `${l.id} formula`, bad); if (f.when) rich(f.when, `${l.id} formula`, bad); });
      l.words?.forEach((w) => { if (!w.en || !/^\/.+\/$/.test(w.ipa) || !w.vi || !w.ex || !w.exVi) bad.push(`${l.id}: word ${w.en} incomplete`); });
      if (l.kinds.length < 2) bad.push(`${l.id}: fewer than 2 kinds`); if (new Set(l.kinds.map((k) => k.id)).size !== l.kinds.length) bad.push(`${l.id}: kind id twice`);
      for (const k of l.kinds) { if (k.id.replace(/[a-z]$/, '') !== l.id) bad.push(`${k.id}: kind id outside ${l.id}`); if (k.lv.join() !== [...new Set(k.lv)].sort().join()) bad.push(`${k.id}: levels unsorted`); kind(k, bad); }
    }
    expect([...new Set(bad)].slice(0, 40)).toEqual([]);
  }, 300_000);
});

describe('index', () => {
  it('is up to date: npx tsx scripts/thcs-index.ts', () => {
    const cards = new Map((index as unknown as { id: string; name: string; lessons: { id: string; title: string; kinds: { id: string; name: string; lv: Level[] }[] }[] }[]).map((c) => [c.id, c]));
    for (const c of all) { const m = cards.get(c.id); expect(m?.name).toBe(c.name); expect(m?.lessons.map((l) => [l.id, l.title, l.kinds.map((k) => [k.id, k.name, k.lv])])).toEqual(c.lessons.map((l) => [l.id, l.title, l.kinds.map((k) => [k.id, k.name, k.lv])])); }
    expect((facts as { l: string }[]).filter((f) => all.some((c) => f.l.startsWith(`${c.id}.`))).length).toBe(all.reduce((n, c) => n + c.lessons.reduce((m, l) => m + (l.formulas?.length ?? 0), 0), 0));
  });
  it.skipIf(!!only)('every prerequisite exists', () => { const ids = new Set(all.flatMap((c) => c.lessons.map((l) => l.id))); expect(all.flatMap((c) => c.lessons.flatMap((l) => (l.need ?? []).filter((n) => !ids.has(n)).map((n) => `${l.id} needs ${n}`)))).toEqual([]); });
});

describe('marking', () => {
  const ok = (answer: number | string, given: string, more = {}) => markBlank({ answer, ...more }, given).ok;
  it('reads numbers as they are written in Vietnam', () => { for (const g of ['3,5', '3.5', '7/2', '35.10^-1', ' 3,50 ', 'x = 3,5']) expect(ok(3.5, g), g).toBe(true); expect(ok(3.5, '35')).toBe(false); expect(ok(-2, '−2')).toBe(true); expect(ok(2, '')).toBe(false); });
  it('compares expressions, not spelling', () => { for (const g of ['(x+1)(x-1)', 'x^2 - 1', '-1+x²']) expect(ok('x^2-1', g, { type: 'expr' }), g).toBe(true); expect(ok('x^2-1', 'x^2+1', { type: 'expr' })).toBe(false); expect(equal(parse('2sqrt(3)')!, parse('sqrt(12)')!)).toBe(true); });
  it('asks for the required form', () => { expect(ok('2/3', '4/6', { type: 'num', form: 'lowest' })).toBe(false); expect(ok('2/3', '2/3', { type: 'num', form: 'lowest' })).toBe(true); expect(ok('(x-1)(x+1)', 'x^2-1', { type: 'expr', form: 'product' })).toBe(false); });
  it('reads chemical formulas letter by letter', () => { expect(ok('H2SO4', 'H₂SO₄', { type: 'chem' })).toBe(true); expect(ok('CO', 'Co', { type: 'chem' })).toBe(false); expect(ok('Fe2O3', 'fe2o3', { type: 'chem' })).toBe(false); });
  it('takes short and long English forms', () => { expect(plain("I'm  not going.")).toBe(plain('I am not going')); expect(ok('do not', "don't", { type: 'text' })).toBe(true); expect(ok('goes', 'go', { type: 'text' })).toBe(false); });
  it('forgives other spellings', () => {
    for (const [a, g, u] of [[50, '50 m3', '$\\text{m}^3$'], [50, '50cm³', 'cm³'], [6400, '6.400', ''], [6400, '6 400', ''], [8, '8 km/h', 'km/h']] as [number, string, string][]) expect(markBlank({ answer: a, unit: u || undefined }, g).ok, g).toBe(true);
    expect(markBlank({ answer: 40, unit: '°' }, '40 độ').ok).toBe(true);
    expect(ok(0.5, '50%')).toBe(true); expect(ok(11.5, '11 1/2')).toBe(true); expect(ok('5(x-3)', '5.(x-3)', { type: 'expr' })).toBe(true); expect(ok('7x+13(52-x)', '7x+(52-x).13', { type: 'expr' })).toBe(true); expect(ok('0.85x', '85%x', { type: 'expr' })).toBe(true); expect(ok(3.5, '3.5')).toBe(true);
    expect(ok('Yes, they are', "Yes, they're.", { type: 'text' })).toBe(false); expect(ok('Yes, they are', 'Yes, they are.', { type: 'text' })).toBe(true); expect(ok('9 a.m.', '9am', { type: 'text' })).toBe(true); expect(ok("They're tall", 'They are tall', { type: 'text' })).toBe(true); expect(ok(-1.5, '-1 1/2')).toBe(true); expect(ok('5√29/29', '5căn29/29', { type: 'expr' })).toBe(true); expect(ok(1234 / 5, '1 234/5')).toBe(true); expect(ok(0.5, '½')).toBe(true); expect(ok(50, '50%')).toBe(true); expect(ok(0.5, '5%')).toBe(false); expect(markBlank({ answer: 30, unit: "'" }, '30’').ok).toBe(true); expect(markBlank({ answer: 30, unit: "'" }, '30 phút').ok).toBe(true);
    expect(ok("won't go", "willn't go", { type: 'text' })).toBe(false); expect(ok("'ll get", 'will get', { type: 'text' })).toBe(true); expect(ok('x^2+5x+6', 'x^2+3x+2x+6', { type: 'expr', form: 'expanded' })).toBe(false);
    expect(ok('1/(x-1)', '(x+1)/((x-1)(x+1))+x/(x-1)-x/(x-1)', { type: 'expr' })).toBe(false); expect(ok('1/(x-1)', '-1/(1-x)', { type: 'expr' })).toBe(true);
    const form = { type: 'expr', form: 'product' }; expect(ok('(x+2)^3', '(x+2)(x^2+4x+4)', form)).toBe(false); expect(ok('(x+2)^3', '(x+2)(x+2)^2', form)).toBe(true); expect(ok('(x-7-2y)(x-7+2y)', '[(x-7)-2y][(x-7)+2y]', form)).toBe(true); expect(ok('2x(x-1)(x+1)', '2(x+1)x(x-1)', form)).toBe(true);
    expect(markBlank({ answer: 'If it rains, we stay.', type: 'text' }, 'If it rains we stay')).toMatchObject({ ok: true, note: expect.stringContaining('dấu phẩy') }); expect(ok('It rained, so we left.', 'It rained so we left.', { type: 'text', strict: true })).toBe(false); expect(ok('It rained; therefore, we left.', 'It rained; therefore we left.', { type: 'text' })).toBe(false);
    expect(ok("She's been", 'She has been', { type: 'text' })).toBe(true); expect(ok("She's tall", 'she is tall', { type: 'text' })).toBe(true); expect(ok('she is tall', 'she has tall', { type: 'text' })).toBe(false); expect(ok("I'd like", 'I would like', { type: 'text' })).toBe(true); expect(ok("Lan's book", 'Lan is book', { type: 'text' })).toBe(false);
    for (const g of ['1 và -3', 'x = 1 hoặc x = -3', '{-3; 1}', '1, -3']) expect(mark({ k: 'set', answer: [1, -3] }, [g]).ok, g).toBe(true);
    expect(mark({ k: 'set', answer: [5, -5] }, ['x = ±5']).ok).toBe(true); expect(mark({ k: 'set', answer: [1.5, 2] }, ['1,5; 2']).ok).toBe(true);
  });
  it('wants like terms put together', () => { expect(ok('5x+1', '2x+3x+1', { type: 'expr' })).toBe(false); expect(ok('5x+1', '1+5x', { type: 'expr' })).toBe(true); expect(ok('x^2-1', '(x-1)(x+1)', { type: 'expr' })).toBe(true); expect(ok('(x+1)/(x-1)', '1+2/(x-1)', { type: 'expr' })).toBe(true); expect(ok('(4x-1)(4x+1)/4', '(4x-1)(4x+1)/4', { type: 'expr', form: 'product' })).toBe(true); });
  it('takes roots in any order', () => { const f = { k: 'set', answer: [1, -3] } as const; expect(mark({ ...f, answer: [1, -3] }, ['-3; 1']).ok).toBe(true); expect(mark({ ...f, answer: [1, -3] }, ['1']).ok).toBe(false); expect(mark({ k: 'set', answer: [] }, ['vô nghiệm']).ok).toBe(true); expect(mark({ k: 'set', answer: [] }, ['0']).ok).toBe(false); });
});
