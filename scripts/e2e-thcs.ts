/** Classes 6-9: goes through every page the way a student does and checks the layout. URL= SHOTS= SIZES= DARK=1 */
import { chromium } from 'playwright';
import { audit, report } from './layout';

const URL_ = process.env.URL ?? 'http://localhost:5180'; const shots = process.env.SHOTS;
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await (await browser.newContext({ viewport: { width: 1366, height: 625 }, isMobile: true, hasTouch: true })).newPage(); const trouble: string[] = [];
await page.addInitScript('globalThis.__name = (f) => f'); page.setDefaultTimeout(8000);
page.on('pageerror', (e) => trouble.push(e.message)); await page.route('**/*.mp3', (r) => r.abort());
const must = (ok: boolean, what: string) => { console.log(ok ? 'ok ' : 'BAD', what); if (!ok) trouble.push(what); };
const see = async (name: string) => { if (shots) for (const [n, w, h] of [['pc', 1366, 625], ['ph', 390, 664]] as const) { await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(120); await page.screenshot({ path: `${shots}/${name}-${n}.png` }); } await page.setViewportSize({ width: 1366, height: 625 }); await audit(page, name); };
await page.goto(URL_); await page.locator('.big.huge').click({ force: true }); await page.locator('[data-pup=bim]').click({ force: true }); await see('pick class');
await page.locator('.olders [data-grade="7"]').click(); await page.waitForSelector('.x-chapter'); if (process.env.DARK) await page.locator('.x-dark').click(); await see('home');
await page.locator('[data-lesson] [data-read]').first().click(); await page.waitForSelector('.x-lesson'); await see('lesson');
await page.locator('[data-more]').click(); await page.locator('.x-sample .x-btn').click(); must(await page.locator('.x-sample .x-solution').count() === 1, 'another example with its solution');
await page.locator('[data-practice]').click(); await page.waitForSelector('.x-setup'); await see('setup');
await page.locator('[data-count="5"]').click(); await page.locator('[data-start]').click();
for (let i = 0; i < 5; i++) {
  await page.waitForSelector('.x-drill article'); if (i === 0) await see('question');
  // A wrong try first, then on.
  const option = page.locator('.x-options button').first(); if (await option.count()) await option.click(); else { for (const b of await page.locator('.x-drill article input').all()) await b.fill('1'); await page.keyboard.press('Enter'); }
  await page.waitForTimeout(150); if (i === 0) await see('answered');
  must(await page.locator('.x-verdict').count() === 1, `question ${i + 1} marked`);
  if (await page.locator('[data-solve]').count()) await page.locator('[data-solve]').click(); must(await page.locator('.x-drill .x-solution').count() === 1, 'solution shown');
  for (let k = 0; k < 3 && !(await page.locator('.x-result').count()); k++) { const at = await page.locator('.x-at').textContent().catch(() => ''); await page.keyboard.press('Enter'); await page.waitForTimeout(200); if (at !== await page.locator('.x-at').textContent({ timeout: 300 }).catch(() => '-')) break; }
}
await page.waitForSelector('.x-result'); await see('result'); await page.locator('[data-home]').click();
must(await page.locator('[data-last]').count() === 1, 'one click takes up the last practice');
await page.locator('[data-wrong]').click(); await see('wrong book'); await page.goBack(); await page.waitForSelector('.x-chapter');
await page.locator('[data-formulas]').click(); await page.waitForSelector('.x-grid'); await see('formulas'); await page.goBack();
await page.keyboard.press('/'); await page.locator('.x-find input').fill('ti le nghich'); await page.waitForSelector('.x-hit'); await see('search'); await page.keyboard.press('Enter'); await page.waitForSelector('.x-lesson'); must(/nghịch/.test(await page.locator('.x-lesson h1').innerText()), 'search without accents opens the lesson'); await page.goBack();
await page.locator('[data-exam]').click(); await see('exam setup'); await page.locator('[data-start]').click(); await page.waitForSelector('.x-exambar'); await see('exam'); await page.locator('[data-hand]').click(); await page.locator('[data-hand]').click(); await page.waitForSelector('.x-result'); await see('exam result');
await page.reload(); await page.locator('[data-kid]').first().click(); await page.waitForSelector('.x-chapter'); must(true, 'a class 7 student comes straight back here');
await page.locator('.x-foot button').click(); await page.locator('[data-older]').click(); await page.waitForSelector('.x-chapter'); must(true, 'to the primary part and back');
await browser.close();
for (const f of report(process.env.OUT ?? '/dev/null')) if (f.rule !== 'SCROLLS') console.log(`${f.rule} | ${f.what} | ${f.n}x, ${f.px}px | ${f.sizes.join(',')} | ${(f as { at?: string }).at}`);
console.log(trouble.length ? `TROUBLE\n${trouble.join('\n')}` : 'walked everything'); process.exit(trouble.length ? 1 : 0);
