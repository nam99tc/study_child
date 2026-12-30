/** Real-browser check that lines are heard to the end and early taps cut them short. CHROME must be able to play mp3. */
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.CHROME, headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
await page.addInitScript(`globalThis.__name = (f) => f; window.__log = []; const P = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function () { const t = performance.now(); this.addEventListener('playing', () => __log.push(['start', Math.round(performance.now() - t)]), { once: true }); return P.call(this); };`);
await page.goto(process.env.URL ?? 'http://localhost:5180');
console.log('mp3 support:', await page.evaluate(() => new Audio().canPlayType('audio/mpeg')));
await page.click('.big.huge', { force: true }); await page.click('[data-pup=tia]'); await page.click('[data-course="1"]');
await page.click('[data-station=hello]', { force: true }); await page.click('.story .big');
while (await page.locator('.learn').count()) {
  const a = await page.locator('.learn').getAttribute('data-answer');
  if (a) { await page.click(`.learn [data-opt="${a}"]`); await page.waitForTimeout(240); if (await page.locator('.learn .next-now').count()) await page.click('.learn .next-now', { timeout: 500 }).catch(() => {}); } else await page.click('.learn .round.go');
}
for (let i = 0; i < 3; i++) {
  await page.waitForTimeout(i === 0 ? 4500 : 900);
  const g = page.locator('.game[data-round]');
  const a = await g.getAttribute('data-answer');
  const r = await g.getAttribute('data-round');
  const t = Date.now();
  await page.click(`.game [data-opt="${a}"]`, { force: true });
  await page.waitForFunction((x) => document.querySelector('.game')?.getAttribute('data-round') !== x, r, { timeout: 9000 });
  console.log(`hands off: next question after ${Date.now() - t} ms`);
}
console.log('voice start delay (ms):', JSON.stringify(await page.evaluate(() => (window as unknown as { __log: [string, number][] }).__log.map((x) => x[1]))));
await browser.close();
