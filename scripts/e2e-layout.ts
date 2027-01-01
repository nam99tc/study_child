/** Walks through the whole app and checks the layout of every screen on many window sizes (see layout.ts).
 *  PART=menus,math,english,secrets ONLY=23 SIZES=iphone,laptop-1366 SHOTS=/dir OUT=/file.json ALL=1 (keep every picture) */
import { chromium, type Page } from 'playwright';
import { COURSES } from '../src/content/stations';
import { MATH_VIEWS } from '../src/math/courses';
import { SECRETS } from '../src/math/secrets';
import type { Make } from '../src/math/types';
import { audit, report } from './layout';

const URL_ = process.env.URL ?? 'http://localhost:5180';
const parts = (process.env.PART ?? 'menus,math,english,secrets').split(',');
const only = process.env.ONLY;
const wanted = (id: number) => !only || only.includes(String(id));
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const trouble: string[] = [];
const css = (t: string) => t.replace(/["\\]/g, '\\$&');
const seen = Object.fromEntries(['bubbles', 'runner', 'memory', 'rocket', 'hands'].map((g) => [`m-${g}`, 2]));
const base = { stage: 1, stars: {}, plays: {}, seen, days: [], gifts: [], resume: null };

async function open(profiles: object[]) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 750 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.addInitScript('globalThis.__name = (f) => f');
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => trouble.push(e.message));
  await page.route('**/*.mp3', (r) => r.abort());
  await page.goto(URL_);
  await page.evaluate((d) => localStorage.setItem('puppy-english', JSON.stringify(d)), { version: 1, music: false, profiles });
  await page.reload();
  return page;
}
const hit = (p: Page, sel: string) => p.locator(sel).first().click({ force: true, timeout: 8000 });

async function make(p: Page, m: Make) {
  if (m.k === 'order') for (const a of m.answer) await hit(p, `.tile[data-opt="${css(a)}"]`);
  if (m.k === 'line') await hit(p, '[data-right]');
  if (m.k === 'paint') { for (let i = 0; i < m.need; i++) await hit(p, `[data-cell="${m.box ? Math.floor(i / m.box[0]) * m.cols + (i % m.box[0]) : i}"]`); await hit(p, '[data-done]'); }
  if (m.k === 'collect') {
    const ways = new Map<number, number[]>([[0, []]]);
    m.pieces.forEach((x, i) => { for (const [sum, way] of [...ways]) if (!ways.has(sum + x.v) && sum + x.v <= m.target) ways.set(sum + x.v, [...way, i]); });
    for (const i of ways.get(m.target)!) await p.locator('[data-piece]').nth(i).click({ force: true });
    await hit(p, '[data-done]');
  }
  if (m.k === 'clock') {
    for (let i = 0; i < 40; i++) {
      const [h, min] = (await p.locator('[data-time]').getAttribute('data-time'))!.split(':').map(Number);
      const left = ((m.h % 12) * 60 + m.m - ((h % 12) * 60 + min) + 1440) % 720;
      if (!left) break;
      await hit(p, left % 60 === 0 ? '[data-turn="60"]' : `[data-turn="${m.step}"]`);
    }
    await hit(p, '[data-done]');
  }
}

/** Plays to the end, one slip per kind of game, and looks at everything new on the way. */
async function play(p: Page, id: string) {
  const known = new Set<string>(); const slipped = new Set<string>(); let last = '';
  const once = async (mark: string) => { if (known.has(mark)) return; known.add(mark); await audit(p, `${id} ${mark}`); };
  const end = Date.now() + 420_000;
  while (!(await p.locator('.win').count())) {
    if (Date.now() > end) { trouble.push(`${id}: stuck after ${last}`); return; }
    if (await p.locator('.story').count()) { await once('story'); await p.locator('.story .big').first().click({ force: true, timeout: 1500 }).catch(() => {}); await p.waitForTimeout(80); continue; }
    const next = p.locator('.next-now');
    if (await next.count()) { await once(`after ${last}`); await p.waitForTimeout(240); await next.click({ force: true, timeout: 900 }).catch(() => {}); await p.waitForTimeout(60); continue; }
    const learn = p.locator('.learn');
    if (await learn.count()) {
      const step = await learn.getAttribute('data-step'); const a = await learn.getAttribute('data-answer');
      const what = (await learn.innerText()).slice(0, 40); await once(`learn ${what}`); last = `learn ${step}`;
      if (a && (step === 'check' || step === 'try')) await p.locator(`.learn [data-opt="${css(a)}"]`).first().click({ force: true, timeout: 1500 }).catch(() => {});
      else await p.locator('.learn .round.go, .learn .big:not(.white)').first().click({ force: true, timeout: 1500 }).catch(() => {});
      await p.waitForTimeout(80); continue;
    }
    if (await p.locator('[data-memory]').count()) {
      await once('memory'); const o = await p.locator('.flip:not(.found)').first().getAttribute('data-opt', { timeout: 500 }).catch(() => null);
      if (o) { const two = p.locator(`.flip[data-opt="${css(o)}"]`); await two.nth(0).click({ force: true }).catch(() => {}); await once('memory up'); await two.nth(1).click({ force: true }).catch(() => {}); }
      await p.waitForTimeout(80); continue;
    }
    if (await p.locator('[data-ready]').count()) { await once('ready'); await hit(p, '[data-ready]').catch(() => {}); await p.waitForTimeout(60); continue; }
    const spell = p.locator('[data-spell]');
    if (await spell.count()) { const w = (await spell.getAttribute('data-spell'))!; await once(`spell ${w}`); last = 'spell'; for (const c of w) await p.locator(`.keys [data-opt="${css(c)}"], .tile:not(.used)[data-opt="${css(c)}"]`).first().click({ force: true, timeout: 1000 }).catch(() => {}); await p.waitForTimeout(60); continue; }
    const train = p.locator('[data-train]');
    if (await train.count()) { const w = (await train.getAttribute('data-train'))!; await once(`train ${w}`); last = 'train'; for (const t of w.split(' ')) await p.locator(`.tiles .car:not(.used)[data-opt="${css(t)}"]`).first().click({ force: true, timeout: 1000 }).catch(() => {}); await once(`train full ${w}`); await p.waitForTimeout(60); continue; }
    const game = p.locator('.game').first();
    const [kind, round, phase] = [await game.getAttribute('data-kind', { timeout: 600 }).catch(() => null), await game.getAttribute('data-round', { timeout: 600 }).catch(() => null), await p.locator('main').getAttribute('data-phase')];
    if (kind === 'match') { await once(`${phase} match`); for (const q of [...new Set(await p.locator('[data-pair]').evaluateAll((e) => e.map((x) => (x as HTMLElement).dataset.pair!)))]) for (const k of await p.locator(`[data-pair="${css(q)}"]`).all()) { await k.click({ force: true }).catch(() => {}); await once(`${phase} match up`); } await p.waitForTimeout(200); continue; }
    const answer = await p.locator('.game[data-answer]').first().getAttribute('data-answer', { timeout: 600 }).catch(() => null);
    if (answer === null) { await p.waitForTimeout(60); continue; }
    last = `${phase}-${kind ?? 'x'} ${round}`; const runner = phase === 'runner' || kind === 'runner';
    await once(last);
    try {
      const m = await game.getAttribute('data-make');
      if (m) await make(p, JSON.parse(m) as Make);
      else if (kind === 'pad') {
        if (!slipped.has('pad')) { slipped.add('pad'); await hit(p, '[data-key="0"]'); await hit(p, '[data-key=ok]'); await p.waitForTimeout(80); await once('pad wrong'); }
        for (const x of answer.replace(/\u00a0/g, '')) await hit(p, `[data-key="${x}"]`); await hit(p, '[data-key=ok]');
      } else if (runner) { await p.waitForSelector(`[data-item="${css(answer)}"], .next-now, .win`, { timeout: 9000 }); await p.locator(`[data-item="${css(answer)}"]`).first().dispatchEvent('pointerdown', undefined, { timeout: 900 }).catch(() => {}); await p.waitForTimeout(300); }
      else {
        const k = `${phase}-${kind}`;
        if (!slipped.has(k)) { slipped.add(k); await p.locator(`.game [data-opt]:not([data-opt="${css(answer)}"])`).first().click({ force: true, timeout: 1500 }).catch(() => {}); await p.waitForTimeout(120); await once(`${k} wrong`); }
        await p.locator(`.game [data-opt="${css(answer)}"]`).first().click({ force: true, timeout: 1500 }).catch(() => {});
      }
    } catch { /* the game moved on by itself */ }
    await p.waitForTimeout(60);
  }
  await p.waitForTimeout(300);
  await audit(p, `${id} win`);
}

async function menus() {
  const long = ['Nguyễn Bảo An', 'Quỳnh Trâm Anh', 'Bi', 'Minh Khang', 'Phương Nghi', 'Gia Hưng', 'Tuệ', 'Khánh Nguyên'].map((name, i) => ({ ...base, id: `k${i}`, name, pup: ['bim', 'mo', 'tia', 'dau', 'bo', 'cam'][i % 6], course: 5, maths: 5, days: ['2026-12-01', 'm2026-12-01'], stars: { x1: 3, x2: 3, x3: 3, ...Object.fromEntries(MATH_VIEWS.flatMap((c) => c.chapters.flatMap((h) => h.stations.map((s) => [s.id, 3])))), ...Object.fromEntries(COURSES.flatMap((c) => c.chapters.flatMap((h) => h.stations.map((s) => [s.id, 3])))) } }));
  const p = await open([]);
  await audit(p, 'home empty'); await hit(p, '.big.huge'); await audit(p, 'pick pup'); await hit(p, '[data-pup=bim]'); await audit(p, 'pick class');
  await p.close();
  const q = await open(long);
  await audit(q, 'home full'); await hit(q, '[data-kid]'); await q.waitForTimeout(200); await audit(q, 'subjects');
  await hit(q, '[data-base]'); await audit(q, 'base');
  for (let i = 1; i <= await q.locator('.tray nav button').count(); i++) { await hit(q, `.tray nav button:nth-child(${i})`); await audit(q, `base tab ${i}`); }
  await hit(q, '.tray nav button:nth-child(1)'); await hit(q, '[data-item]'); await audit(q, 'base offer');
  await q.reload();
  for (const on of ['en', 'math']) for (const c of on === 'en' ? COURSES : MATH_VIEWS) {
    await q.evaluate(([c]) => { const d = JSON.parse(localStorage.getItem('puppy-english')!); d.profiles[0].course = d.profiles[0].maths = c; localStorage.setItem('puppy-english', JSON.stringify(d)); }, [c.id]);
    await q.goto(URL_); await hit(q, '[data-kid]'); await hit(q, `[data-subject=${on}]`); await q.waitForTimeout(150);
    for (let n = 0; n < c.chapters.length; n++) { await hit(q, `[data-chapter="${n}"]`); await audit(q, `map ${on}${c.id}-${n}`); }
    if (c.id === 1 || c.id === 5) {
      await hit(q, '[data-courses]'); await audit(q, `courses ${on}`); await hit(q, '.picker .big.white');
      await hit(q, '[data-gift]'); await q.waitForTimeout(200); await audit(q, `${on}${c.id} boss intro`); await q.goto(URL_); await hit(q, '[data-kid]'); await hit(q, `[data-subject=${on}]`);
      await hit(q, '[data-playground]'); await q.waitForTimeout(150); await audit(q, `playground ${on}${c.id}`); await hit(q, '.bar .round');
      await hit(q, '[aria-label="Album nhãn dán"]'); await audit(q, `album ${on}${c.id}`);
    }
  }
  await q.goto(URL_); const gear = q.locator('[aria-label^="Dành cho"]'); await gear.dispatchEvent('pointerdown'); await audit(q, 'gear tip'); await q.waitForTimeout(1700); await audit(q, 'parents');
  await q.close();
}

const all = (list: { id: string }[], n: number) => Object.fromEntries(list.map((s) => [s.id, n]));
async function stations(on: 'en' | 'math', c: (typeof MATH_VIEWS)[number] | (typeof COURSES)[number]) {
  const list = c.chapters.flatMap((h) => h.stations as { id: string }[]);
  const p = await open([{ ...base, id: 'a', name: 'Quỳnh Trâm Anh', pup: 'bim', course: c.id, maths: c.id, stars: all(list, 3), plays: process.env.FIRST ? {} : all(list, 1), tiers: all(list, 2) }]);
  const go = async (n: number) => { await p.goto(URL_); await hit(p, '[data-kid]'); await hit(p, `[data-subject=${on}]`); await hit(p, `[data-chapter="${n}"]`); await p.waitForTimeout(100); };
  for (const [n, h] of c.chapters.entries()) {
    for (const s of h.stations) { if (process.env.STATION && process.env.STATION !== s.id) continue; await go(n); await hit(p, `[data-station="${s.id}"]`); await play(p, s.id).catch((e: Error) => trouble.push(`${s.id}: ${e.message.split('\n')[0]}`)); }
    if (!process.env.STATION) { await go(n); await hit(p, '[data-gift]'); await play(p, `${on}${c.id} boss ${n}`).catch((e: Error) => trouble.push(`boss ${on}${c.id}-${n}: ${e.message.split('\n')[0]}`)); }
  }
  if (!process.env.STATION) { await go(0); await hit(p, '[data-mission]'); await play(p, `${on}${c.id} mission`).catch((e: Error) => trouble.push(e.message.split('\n')[0])); }
  await p.close(); console.log(`${on} ${c.age} walked`);
}

async function secrets(course: number) {
  const mine = SECRETS.filter((s) => s.course === course);
  const p = await open([{ ...base, id: 'a', name: 'Bống', pup: 'bim', course: 1, maths: course }]);
  const list = async () => { await p.goto(URL_); await hit(p, '[data-kid]'); await hit(p, '[data-subject=math]'); await hit(p, '[data-secrets]'); await p.waitForTimeout(150); };
  const type = async (text: string) => { if (await p.locator('.mkeys').count()) { for (const c of text.replace(/\u00a0/g, '')) await hit(p, `[data-key="${c}"]`); await hit(p, '[data-key=ok]'); } else await hit(p, `[data-opt="${css(text)}"]`); };
  for (const [i, s] of mine.entries()) try {
    await list(); if (!i) await audit(p, `secret list ${course}`);
    await hit(p, `[data-secret="${s.id}"]`); await p.waitForTimeout(200); await audit(p, `${s.id} race`); await hit(p, '.race .big');
    await p.waitForSelector('[data-won]', { timeout: 40_000 }); await audit(p, `${s.id} race end`); await hit(p, '.race .big');
    for (let k = 0; k <= s.example.fast.length; k++) { if (k === s.example.fast.length) await audit(p, `${s.id} steps`); await hit(p, '.learn .round.go'); }
    await p.waitForTimeout(100); await audit(p, `${s.id} why`); await hit(p, '.learn .round.go');
    let tried = false;
    while (await p.locator('[data-phase=try]').count()) {
      const next = p.locator('.next-now');
      if (await next.count()) { await p.waitForTimeout(240); await next.click({ force: true, timeout: 900 }).catch(() => {}); await p.waitForTimeout(80); continue; }
      const a = await p.locator('.game').getAttribute('data-answer', { timeout: 1000 }).catch(() => null);
      if (a !== null) { if (!tried) { tried = true; await audit(p, `${s.id} try`); } await type(a).catch(() => {}); if (await next.count()) await audit(p, `${s.id} try after`); } await p.waitForTimeout(80);
    }
    await audit(p, `${s.id} ready`); await hit(p, '.story .big'); await p.waitForTimeout(100); await audit(p, `${s.id} sprint`);
    const right = (await p.locator('.sprint').getAttribute('data-answer'))!;
    if (await p.locator('.mkeys').count()) { for (let k = 0; k < 6; k++) await hit(p, '[data-key="1"]'); await hit(p, '[data-key=ok]'); } else await hit(p, `.answer:not([data-opt="${css(right)}"])`);
    await p.waitForSelector('.slip'); await audit(p, `${s.id} slip`);
  } catch (e) { trouble.push(`${s.id}: ${(e as Error).message.split('\n')[0]}`); }
  if (course === 3) for (const id of ['ao-dice', 'ao-three', 'ao-cards', 'ao-candy', 'ao-two', 'ao-calendar', 'ao-1089', 'ao-birthday']) try {
    await list(); await hit(p, '[data-kind=magic]'); if (id === 'ao-dice') await audit(p, 'magic list'); await hit(p, `[data-magic="${id}"]`);
    for (let n = 0; n < 30 && !(await p.locator('[data-ready]').count()); n++) { await audit(p, `${id} say ${n}`); await hit(p, '.magic-side .big'); }
    await audit(p, `${id} ready`);
    if (await p.locator('.magic-side [data-key]').count()) { await hit(p, '[data-key="0"]'); await hit(p, '[data-key=ok]'); await audit(p, `${id} odd`); for (const c of { 'ao-dice': '2', 'ao-candy': '23', 'ao-two': '67', 'ao-calendar': '5', 'ao-birthday': '840' }[id] ?? '') await hit(p, `[data-key="${c}"]`); await hit(p, '[data-key=ok]'); }
    else { if (id === 'ao-cards') for (const c of [0, 2, 3]) await hit(p, `[data-card="${c}"]`); await hit(p, '.magic-side .big'); }
    await audit(p, `${id} reveal`); await hit(p, '.magic-side .big'); await audit(p, `${id} secret`);
  } catch (e) { trouble.push(`${id}: ${(e as Error).message.split('\n')[0]}`); }
  await p.close(); console.log(`tricks ${course} walked`);
}

const jobs: (() => Promise<void>)[] = [];
if (parts.includes('menus')) jobs.push(menus);
if (parts.includes('math')) for (const c of MATH_VIEWS) if (wanted(c.id)) jobs.push(() => stations('math', c));
if (parts.includes('english')) for (const c of COURSES) if (wanted(c.id)) jobs.push(() => stations('en', c));
if (parts.includes('secrets')) for (const c of new Set(SECRETS.map((s) => s.course))) if (wanted(c)) jobs.push(() => secrets(c));
await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 5) }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await j().catch((e: Error) => trouble.push((e.stack ?? e.message).split('\n').filter((l) => /Error|waiting|e2e-layout/.test(l)).join(' '))) ; }));
await browser.close();
const list = report(process.env.OUT ?? './layout.json');
for (const f of list) console.log(`${f.rule} | ${f.what} | ${f.n}x, ${f.px}px | ${f.sizes.join(',')} | ${(f as { at?: string }).at} | ${f.shot ?? ''}`);
console.log(trouble.length ? `TROUBLE\n${[...new Set(trouble)].join('\n')}` : 'walked everything');
console.log(list.filter((f) => f.rule !== 'SCROLLS').length ? `${list.length} kinds of fault` : trouble.length ? 'NOT FULLY WALKED' : 'ALL GOOD');
