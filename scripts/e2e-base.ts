/** Plays the pup base and the boss fights the way a child does. SHOTS, TALL and URL as in the other scripts. */
import { chromium, type Page } from 'playwright';
import type { Make } from '../src/math/types';

const URL_ = process.env.URL ?? 'http://localhost:5180';
const SHOTS = process.env.SHOTS;
const size = process.env.TALL ? { width: 768, height: 954 } : { width: 1024, height: 698 };
const faults: string[] = [];
const shot = async (p: Page, name: string) => { if (SHOTS) { await p.waitForTimeout(700); await p.screenshot({ path: `${SHOTS}/${name}.png` }); } };
const must = (ok: unknown, what: string) => { if (!ok) faults.push(what); };
const saved = (p: Page) => p.evaluate(() => JSON.parse(localStorage.getItem('puppy-english')!).profiles[0]);
const bones = async (p: Page) => Number(await p.locator('[data-bones]').getAttribute('data-bones'));

const hit = (p: Page, sel: string) => p.locator(sel).first().click({ force: true });
async function handsOn(p: Page, m: Make) {
  if (m.k === 'order') for (const a of m.answer) await hit(p, `.tile[data-opt="${a}"]`);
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

const browser = await chromium.launch({ executablePath: process.env.CHROME });
const ctx = await browser.newContext({ viewport: size, hasTouch: !!process.env.TALL });
const page = await ctx.newPage();
page.on('pageerror', (e) => faults.push(`page error: ${e.message}`));
page.on('response', (r) => { if (r.status() >= 400) faults.push(`${r.status()} ${decodeURIComponent(r.url())}`); });
/** A save from before the base existed. */
const old = { version: 1, music: false, profiles: [{ id: 'a', name: 'An', pup: 'mo', course: 2, maths: 3, stage: 1, stars: { colours: 3, 'm1-count': 3, x1: 3, x2: 3, x3: 3, x4: 3, x5: 2 }, mem: {}, days: ['2026-12-01', 'm2026-12-01', '2026-12-02'], gifts: [] }] };
await page.goto(URL_);
await page.evaluate((d) => localStorage.setItem('puppy-english', JSON.stringify(d)), old);
await page.reload();
await page.click('[data-kid]');
await shot(page, 'subjects');
await page.click('[data-base]');
must(await bones(page) === 26, `an old save should start with 26 bones, has ${await bones(page)}`);
await shot(page, 'base-empty');
await page.click('[data-item="soccer-ball"]');
await shot(page, 'offer');
await page.locator('.offer .big').first().dblclick();
await page.waitForTimeout(400);
must(await bones(page) === 23, `a ball costs 3, left ${await bones(page)}`);
must(await page.locator('[data-thing="soccer-ball"]').count() === 1, 'the ball is not in the yard');
if (await page.locator('.offer').count()) await page.locator('.offer .big').last().click();
await page.click('.tray nav button:nth-child(2)');
await page.click('[data-item="castle"]');
must(await page.locator('.offer .big').count() === 1, 'a castle can be had without enough bones');
await shot(page, 'short');
await page.locator('.offer .big').click();
const ball = page.locator('[data-thing="soccer-ball"]');
const from = (await ball.boundingBox())!;
await page.mouse.move(from.x + 20, from.y + 20); await page.mouse.down(); await page.mouse.move(from.x - 100, from.y - 60, { steps: 6 }); await page.mouse.up();
await page.waitForTimeout(200);
const to = (await ball.boundingBox())!;
must(Math.abs(to.x - from.x + 120) < 14 && Math.abs(to.y - from.y + 80) < 14, `the ball went to ${Math.round(to.x - from.x)}, ${Math.round(to.y - from.y)}`);
await page.click('.tray nav button:nth-child(4)');
await page.click('[data-item="scene-2"]'); await page.locator('.offer .big').first().click(); await page.waitForTimeout(300);
must((await saved(page)).base.scene === 2, 'the beach did not come');
await page.click('.tray nav button:nth-child(3)');
await shot(page, 'friends');
await page.reload(); await page.click('[data-kid]'); await page.click('[data-base]');
must(await bones(page) === 3, `after a reload 3 bones, has ${await bones(page)}`);
must(await page.locator('[data-thing="soccer-ball"]').count() === 1, 'the ball is gone after a reload');
await page.waitForTimeout(400);
const b2 = (await ball.boundingBox())!;
const grab = [b2.x + b2.width / 2, b2.y + b2.height / 2] as const;
const top = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-thing]')?.getAttribute('data-thing') ?? document.elementFromPoint(x, y)?.outerHTML.slice(0, 120), grab);
must(top === 'soccer-ball', `the ball is covered by ${top}`);
await page.mouse.move(...grab); await page.mouse.down(); await page.mouse.move(grab[0], size.height - 40, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(250);
must(await ball.count() === 0, 'dropping on the shelves does not put away');

/** `good` questions right at once, a slip first on the others. */
async function fight(on: 'en' | 'math', chapter: number, good: number) {
  const name = `${on}-boss${chapter}-${good}`;
  await page.goto(URL_); await page.click('[data-kid]'); await page.click(`[data-subject=${on}]`); await page.click(`[data-chapter="${chapter}"]`);
  await shot(page, `${name}-map`);
  await page.click('[data-gift]');
  if (await page.locator('.prize .big').count()) await page.locator('.prize .big').click();
  await shot(page, `${name}-intro`);
  await page.click('.versus .big');
  let round = '', n = 0;
  for (let i = 0; i < 400 && !(await page.locator('.win').count()); i++) {
    const g = page.locator('.game[data-answer]');
    if (!(await g.count())) { await page.waitForTimeout(80); continue; }
    const [answer, now, kind] = [await g.getAttribute('data-answer'), await g.getAttribute('data-round'), await g.getAttribute('data-kind')];
    if (now === round || await page.locator('.next-now').count()) { if (await page.locator('.next-now').count()) await page.locator('.next-now').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(60); continue; }
    round = now!; n++;
    const slip = n <= 10 - good;
    if (kind === 'pad') {
      if (slip) { await page.click('[data-key="0"]'); await page.click('[data-key=ok]'); }
      for (const c of answer!.replace(/\u00a0/g, '')) await page.click(`[data-key="${c}"]`);
      await page.click('[data-key=ok]');
    } else if (await g.getAttribute('data-make')) {
      if (slip) faults.push(`${name}: can not slip on ${kind}`);
      await handsOn(page, JSON.parse((await g.getAttribute('data-make'))!) as Make);
    } else {
      if (slip) await page.locator(`[data-opt]:not([data-opt="${answer}"])`).first().click();
      await page.locator(`[data-opt="${answer}"]`).click();
    }
    if (n === 4) await shot(page, `${name}-fight`);
  }
  const p = await saved(page); const id = `${on === 'en' ? 'c2' : 'm3'}-${chapter}`;
  must(p.gifts.includes(id), `${name}: the gift stayed shut`);
  must(p.checks[id] === good * 10, `${name}: ${p.checks[id]} percent`);
  must(await page.locator(`.win .boss-${good >= 8 ? 'friend' : 'sleepy'}`).count(), `${name}: wrong ending`);
  await shot(page, `${name}-end`);
}
await fight('en', 0, 10);
await fight('en', 1, 5);
await fight('math', 0, 10);
await page.goto(URL_); await page.click('[data-kid]'); await page.click('[data-base]'); await page.click('.tray nav button:nth-child(3)');
must(await page.locator('[data-item="boss-0"].mine').count() === 1 && await page.locator('[data-item="boss-1"].mine').count() === 0, 'wrong bosses are friends');
await page.click('[data-item="boss-0"]'); await shot(page, 'boss-home');

/* the magic show: once through every trick */
const HEAR: Record<string, string> = { 'ao-dice': '2', 'ao-candy': '23', 'ao-two': '67', 'ao-calendar': '5', 'ao-birthday': '840' };
await page.goto(URL_); await page.click('[data-kid]'); await page.click('[data-subject=math]'); await page.click('[data-secrets]'); await page.click('[data-kind=magic]');
await shot(page, 'magic-list');
for (const id of ['ao-dice', 'ao-three', 'ao-cards', 'ao-candy', 'ao-two', 'ao-calendar', 'ao-1089', 'ao-birthday']) {
  await page.click(`[data-magic="${id}"]`);
  while (!(await page.locator('[data-ready]').count())) await page.click('.magic-side .big');
  if (HEAR[id]) { await page.click('[data-key="0"]'); await page.click('[data-key=ok]'); await shot(page, `${id}-hear`); for (const c of HEAR[id]) await page.click(`[data-key="${c}"]`); await page.click('[data-key=ok]'); }
  else { if (id === 'ao-cards') { await shot(page, `${id}-hear`); for (const c of [0, 2, 3]) await page.click(`[data-card="${c}"]`); } await page.click('.magic-side .big'); }
  await shot(page, `${id}-reveal`);
  if (id === 'ao-cards') must((await page.locator('.magic-line').innerText()).includes('13'), 'cards 1, 4, 8 are not 13');
  await page.click('.magic-side .big'); await shot(page, `${id}-secret`);
  const cut = async (w: string) => must(await page.evaluate(() => { const c = document.querySelector('.secret-card'); return !c || c.scrollHeight <= c.clientHeight + 2; }), `${id}: ${w} card is cut`);
  await cut('secret'); await page.click('.learn .big');
  let seen = '';
  while (!(await page.locator('[data-step=stage]').count())) {
    const g = page.locator('.game[data-answer]');
    if (await page.locator('.next-now').count()) { await page.locator('.next-now').click({ timeout: 800 }).catch(() => {}); await page.waitForTimeout(60); continue; }
    if (!(await g.count())) { await page.waitForTimeout(60); continue; }
    const mark = await g.getAttribute('data-round'); if (mark === seen) { await page.waitForTimeout(60); continue; } seen = mark!;
    const a = (await g.getAttribute('data-answer'))!;
    if (await g.getAttribute('data-kind') === 'pad') { for (const c of a.replace(/\u00a0/g, '')) await page.click(`[data-key="${c}"]`); await page.click('[data-key=ok]'); } else await page.locator(`[data-opt="${a}"]`).click();
  }
  await page.locator('.learn .big').first().click(); await cut('cue'); await shot(page, `${id}-stage`);
  await page.locator('.learn .big').nth(1).click(); await page.waitForTimeout(150);
  must((await saved(page)).records[id] === 2, `${id}: the show was not saved`);
  await page.click('.bar .round');
}
console.log(faults.length ? [...new Set(faults)].join('\n') : 'ALL GOOD');
await browser.close();
