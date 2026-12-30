/** Plays maths stations in a real browser. ONLY=23 picks classes, SHOTS=/dir keeps pictures, TALL=1 holds the iPad upright. */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { MATH_VIEWS } from '../src/math/courses';
import type { Make } from '../src/math/types';

const URL_ = process.env.URL ?? 'http://localhost:5180';
const SHOTS = process.env.SHOTS ?? './shots-math';
mkdirSync(SHOTS, { recursive: true });
const problems = new Set<string>();
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const viewport = process.env.TALL ? { width: 768, height: 954 } : { width: 1024, height: 698 };

async function play(course: (typeof MATH_VIEWS)[number]) {
  const ctx = await browser.newContext({ viewport, hasTouch: true });
  const page = await ctx.newPage();
  await page.addInitScript('globalThis.__name = (f) => f');
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => problems.add(`c${course.id}: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400 && !process.env.NOAUDIO) problems.add(`c${course.id}: ${r.status()} ${r.url()}`); });
  const stations = course.chapters.flatMap((c) => c.stations);
  const first = (process.env.LEVEL ?? '1') === '1';
  const level = Number(process.env.LEVEL ?? 1);
  const all = Object.fromEntries(stations.map((s) => [s.id, 3]));
  const zero = Object.fromEntries(stations.map((s) => [s.id, level - 1]));
  const kid = { id: 'a', name: 'Bống', pup: 'bim', stage: 1, course: 1, maths: course.id, stars: all, plays: first ? {} : zero, tiers: zero, seen: { 'm-bubbles': 2, 'm-runner': 2, 'm-memory': 2, 'm-rocket': 2, 'm-hands': 2 }, asked: {}, days: [], gifts: [], resume: null };
  await page.goto(URL_);
  await page.evaluate((d) => localStorage.setItem('puppy-english', JSON.stringify(d)), { version: 1, music: false, profiles: [kid] });
  const fits = async (where: string) => {
    await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== 'running' || x.effect?.getComputedTiming().iterations === Infinity), undefined, { timeout: 5000 }).catch(() => {});
    const bad = await page.evaluate(() => {
      const [w, h] = [innerWidth, innerHeight]; const out: string[] = [];
      const seen = (e: Element) => getComputedStyle(e).visibility !== 'hidden' && !e.closest('.track');
      for (const e of document.querySelectorAll('.game button, .learn button, .story button, .win button, .mask p, .mpicture, .learn-card, .mwhy, .mout')) { if (!seen(e)) continue; const r = e.getBoundingClientRect(); if (r.right > w + 2 || r.bottom > h + 2 || r.left < -2 || r.top < -2) out.push(`off screen: ${e.className || e.textContent}`); }
      // Text wider than its button or card.
      for (const e of document.querySelectorAll('.mface')) { const box = e.closest('button, .run-item, .run-bump'); if (!box || !seen(e)) continue; const r = e.getBoundingClientRect(); const b = box.getBoundingClientRect(); if (e.scrollWidth > b.width + 1 || r.width > b.width + 1) out.push(`too wide: ${e.textContent}`); }
      const card = document.querySelector('.learn-card'); if (card && card.scrollHeight > card.clientHeight + 3) out.push('card is cut');
      const [a, b] = [document.querySelector('.mpicture'), document.querySelector('.manswers, .bubbles, .mcards, .mkeys')].map((e) => e?.getBoundingClientRect());
      if (a && b && a.bottom > b.top + 14 && a.right > b.left + 14 && b.right > a.left + 14) out.push('picture covers the answers');
      const [q, m] = [document.querySelector('.mask p'), document.querySelector('.mpicture, .manswers')].map((e) => e?.getBoundingClientRect());
      if (q && m && q.bottom > m.top + 4) out.push('question covers what is below');
      return out.slice(0, 3);
    });
    if (bad.length) { problems.add(`${where}: ${bad.join(' | ')}`); await page.screenshot({ path: `${SHOTS}/BAD-${where.replace(/\W+/g, '-')}.png` }); }
  };
  const hit = (sel: string) => page.locator(sel).first().click({ force: true, timeout: 8000 });
  const make = async (m: Make) => {
    if (m.k === 'order') for (const a of m.answer) await hit(`.tile[data-opt="${a}"]`);
    if (m.k === 'line') await hit('[data-right]');
    if (m.k === 'paint') { for (let i = 0; i < m.need; i++) await hit(`[data-cell="${m.box ? Math.floor(i / m.box[0]) * m.cols + (i % m.box[0]) : i}"]`); await hit('[data-done]'); }
    if (m.k === 'collect') {
      const ways = new Map<number, number[]>([[0, []]]);
      m.pieces.forEach((x, i) => { for (const [sum, way] of [...ways]) if (!ways.has(sum + x.v) && sum + x.v <= m.target) ways.set(sum + x.v, [...way, i]); });
      for (const i of ways.get(m.target)!) await page.locator('[data-piece]').nth(i).click({ force: true });
      await hit('[data-done]');
    }
    if (m.k === 'clock') {
      for (let i = 0; i < 40; i++) {
        const [h, min] = (await page.locator('[data-time]').getAttribute('data-time'))!.split(':').map(Number);
        const left = ((m.h % 12) * 60 + m.m - ((h % 12) * 60 + min) + 1440) % 720;
        if (!left) break;
        await hit(left % 60 === 0 ? '[data-turn="60"]' : `[data-turn="${m.step}"]`);
      }
      await hit('[data-done]');
    }
  };
  for (const [c, ch] of course.chapters.entries()) for (const s of ch.stations) {
    if (process.env.STATION && process.env.STATION !== s.id) continue;
    await page.goto(URL_);
    await hit('.kid'); await hit('[data-subject=math]'); await hit(`[data-chapter="${c}"]`);
    await page.waitForTimeout(150);
    await hit(`[data-station="${s.id}"]`); await page.waitForTimeout(500); await fits(`${s.id} story`); await hit('.story .big');
    const end = Date.now() + 200_000;
    let shown = ''; let n = 0;
    while (!(await page.locator('.win').count())) {
      if (Date.now() > end) { problems.add(`${s.id}: stuck`); await page.screenshot({ path: `${SHOTS}/STUCK-${s.id}.png` }); break; }
      if (await page.locator('.learn').count()) { await page.waitForTimeout(250); await fits(`${s.id} card ${n}`); await page.screenshot({ path: `${SHOTS}/${s.id}-${n++}-card.png` }); await hit('.learn .round.go'); await page.waitForTimeout(60); continue; }
      const now = page.locator('.next-now');
      if (await now.count()) { await fits(`${s.id} after ${n}`); await page.waitForTimeout(240); await now.click({ force: true, timeout: 900 }).catch(() => {}); await page.waitForTimeout(60); continue; }
      const game = page.locator('.game'); if (!(await game.count())) { await page.waitForTimeout(80); continue; }
      const kind = await game.getAttribute('data-kind', { timeout: 1000 }).catch(() => null); if (!kind) continue;
      const phase = await page.locator('main').getAttribute('data-phase'); const mark = `${phase}${await game.getAttribute('data-round')}`;
      if (mark !== shown) { shown = mark; if (kind !== 'runner') await fits(`${s.id} ${mark}`); await page.screenshot({ path: `${SHOTS}/${s.id}-${n++}-${phase}-${kind}.png` }); }
      if (kind === 'match') { for (const q of [...new Set(await page.locator('[data-pair]').evaluateAll((e) => e.map((x) => (x as HTMLElement).dataset.pair)))]) for (const k of await page.locator(`[data-pair="${q}"]`).all()) await k.click({ force: true }); await fits(`${s.id} cards`); await page.screenshot({ path: `${SHOTS}/${s.id}-${n++}-pairs.png` }); await page.waitForTimeout(300); continue; }
      try {
        const answer = (await game.getAttribute('data-answer'))!; const m = await game.getAttribute('data-make');
        if (m) await make(JSON.parse(m) as Make);
        else if (kind === 'pad') { for (const x of answer.replace(/\u00a0/g, '')) await hit(`[data-key="${x}"]`); await hit('[data-key=ok]'); }
        else if (kind === 'runner') { await page.waitForSelector(`[data-item="${CSS(answer)}"]`, { timeout: 9000 }); await page.locator(`[data-item="${CSS(answer)}"]`).first().dispatchEvent('pointerdown'); await now.waitFor({ timeout: 6000 }).catch(() => {}); }
        else await hit(`[data-opt="${CSS(answer)}"]`);
      } catch (e) { if (await page.locator('.next-now, .win').count() === 0) problems.add(`${s.id} ${mark}: ${(e as Error).message.split('\n')[0]}`); }
      await page.waitForTimeout(50);
    }
  }
  await ctx.close();
  console.log(`class ${course.age} done`);
}
const CSS = (t: string) => t.replace(/["\\]/g, '\\$&');
const only = process.env.ONLY;
await Promise.all(MATH_VIEWS.filter((c) => !only || only.includes(String(c.id))).map(play));
await browser.close();
console.log(problems.size ? [...problems].join('\n') : 'ALL GOOD');
