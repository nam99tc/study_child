/** Classes 6-9: opens every lesson and one question of every kind with its solution, and checks the layout. IDS=T9.6 SIZES=iphone,ipad-tall JOBS=4 URL= SHOTS= DARK=1 */
import { readdirSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
import type { Chapter } from '../src/thcs/types';
import { audit, report } from './layout';
const ids = process.env.IDS?.split(',') ?? readdirSync('src/thcs/content').map((f) => f.replace('.ts', '')); const URL_ = process.env.URL ?? 'http://localhost:5190'; const trouble: string[] = []; let lessons = 0; let kinds = 0;
const b = await chromium.launch({ executablePath: process.env.CHROME });
const state = (g: number, subject: string) => JSON.stringify({ version: 1, music: false, profiles: [{ id: 'a', name: 'An', pup: 'bim', course: 6, maths: 6, stage: 1, stars: {}, plays: {}, seen: {}, days: [], gifts: [], thcs: { v: 1, grade: g, subject, dark: !!process.env.DARK } }], active: 'a' });
const raw = async (p: Page, at: string) => { const t = await p.locator('.thcs main, .thcs').first().innerText(); const m = /.{0,20}(\\[a-z]{2,}|\*\*|\$\\|undefined|\bNaN\b|\[object).{0,30}/.exec(t); if (m) trouble.push(`${at}: raw text "${m[0]}"`); };
async function worker() {
  const p = await (await b.newContext({ viewport: { width: 1366, height: 625 }, isMobile: true, hasTouch: true })).newPage(); p.setDefaultTimeout(9000); await p.addInitScript('globalThis.__name = (f) => f'); await p.route('**/*.mp3', (r) => r.abort());
  let at = ''; p.on('pageerror', (e) => trouble.push(`${at}: ${e.message}`));
  for (let id = ids.shift(); id; id = ids.shift()) {
    const c = ((await import(`../src/thcs/content/${id}.ts`)) as { default: Chapter }).default;
    for (const l of c.lessons) for (const k of [null, ...l.kinds]) {
      at = k?.id ?? l.id;
      try {
        if (!k) {
          await p.goto(URL_); await p.evaluate((s) => localStorage.setItem('puppy-english', s), state(Number(id[1]), id[0])); await p.reload();
          await p.locator('[data-kid]').click({ force: true }); await p.waitForSelector('.x-chapter'); const li = p.locator(`[data-lesson="${l.id}"]`); if (!(await li.count())) await p.locator(`[data-chapter="${id}"] h2 button`).click();
          await li.locator('.x-title').click(); await p.waitForSelector('.x-lesson'); lessons++; await raw(p, l.id); await audit(p, l.id); continue;
        }
        await p.locator('.x-kinds button').nth(l.kinds.indexOf(k)).click(); await p.locator('[data-count="5"]').click(); await p.locator('[data-start]').click(); await p.waitForSelector('.x-drill article');
        const solve = p.locator('[data-solve]'); await ((await solve.count()) ? solve : p.locator('[data-go]')).click(); await p.waitForSelector('.x-drill .x-solution'); kinds++; await raw(p, k.id); await audit(p, k.id);
        await p.goBack(); if (await p.locator('.x-setup').count()) await p.goBack(); await p.waitForSelector('.x-lesson');
      } catch (e) { trouble.push(`${at}: ${(e as Error).message.split('\n')[0]}`); break; }
    }
  }
}
await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 4) }, worker)); await b.close();
for (const f of report(process.env.OUT ?? '/dev/null')) if (f.rule !== 'SCROLLS') console.log(`${f.rule} | ${f.what} | ${f.n}x, ${f.px}px | ${f.sizes.join(',')} | ${(f as { at?: string }).at} | ${f.shot ?? ''}`);
console.log(`${lessons} lessons, ${kinds} kinds`); console.log(trouble.length ? `TROUBLE\n${trouble.join('\n')}` : 'walked everything'); process.exit(trouble.length ? 1 : 0);
