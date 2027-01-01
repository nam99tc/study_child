/** Pictures of lesson pages and exercises of classes 6-9, to be looked at by a person. IDS=T9.6,L8.4 OUT=/dir KINDS=1 DARK=1 W=390 */
import { chromium } from 'playwright';
import type { Chapter } from '../src/thcs/types';
const ids = (process.env.IDS ?? 'T7.6').split(','); const out = process.env.OUT ?? '.'; const W = Number(process.env.W ?? 1366);
const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await (await b.newContext({ viewport: { width: W, height: 625 }, isMobile: true })).newPage(); await p.route('**/*.mp3', (r) => r.abort()); p.on('pageerror', (e) => console.log('ERR', e.message));
for (const id of ids) {
  const c = ((await import(`../src/thcs/content/${id}.ts`)) as { default: Chapter }).default;
  await p.goto(process.env.URL ?? 'http://localhost:5190');
  await p.evaluate(([g, s, dark]) => localStorage.setItem('puppy-english', JSON.stringify({ version: 1, music: false, profiles: [{ id: 'a', name: 'An', pup: 'bim', course: 6, maths: 6, stage: 1, stars: {}, plays: {}, seen: {}, days: [], gifts: [], resume: null, thcs: { v: 1, grade: Number(g), subject: s, dark: dark === '1' } }] })), [id[1], id[0], process.env.DARK ?? '']);
  await p.reload(); await p.locator('[data-kid]').click({ force: true }); await p.waitForSelector('.x-chapter');
  for (const l of c.lessons) {
    const li = p.locator(`[data-lesson="${l.id}"]`); if (!(await li.count())) await p.locator(`[data-chapter="${id}"] h2 button`).click();
    await li.locator('.x-title').click(); await p.waitForSelector('.x-lesson'); await p.waitForTimeout(150); await p.screenshot({ path: `${out}/${l.id}.png`, fullPage: true });
    if (process.env.KINDS) { await p.locator('[data-practice]').click(); await p.locator('[data-count="10"]').click(); await p.locator('[data-start]').click(); for (let i = 0; i < 10; i++) { await p.waitForTimeout(80); if (!(await p.locator('.x-drill').count())) break; await p.locator('.x-drill [data-solve]').click({ timeout: 800 }).catch(() => p.locator('[data-go]').click({ timeout: 800 }).catch(() => {})); await p.waitForTimeout(60); await p.locator('.x-drill').screenshot({ path: `${out}/${l.id}-${i}.png` }); await p.locator('[data-next], .x-drill footer .x-btn').first().click({ timeout: 800 }).catch(() => {}); } await p.goBack().catch(() => {}); await p.goto(process.env.URL ?? 'http://localhost:5190'); await p.locator('[data-kid]').click({ force: true }); await p.waitForSelector('.x-chapter'); }
    else { await p.goBack(); await p.waitForSelector('.x-chapter'); }
  }
}
await b.close();
