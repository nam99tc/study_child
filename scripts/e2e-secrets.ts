/** Plays every quick-maths trick in a real browser. ONLY=x3 picks a class, SHOTS=/dir keeps pictures, TALL=1 holds the iPad upright. */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { SECRETS } from '../src/math/secrets';

const SHOTS = process.env.SHOTS ?? './shots-secrets';
mkdirSync(SHOTS, { recursive: true });
const problems = new Set<string>();
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const list = SECRETS.filter((s) => s.id.startsWith(process.env.ONLY ?? 'x'));

async function play(mine: typeof list) {
  const page = await (await browser.newContext({ viewport: process.env.TALL ? { width: 768, height: 954 } : { width: 1024, height: 698 }, hasTouch: true })).newPage();
  await page.addInitScript('globalThis.__name = (f) => f');
  page.setDefaultTimeout(15000);
  let id = '';
  page.on('pageerror', (e) => problems.add(`${id}: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.add(`${id}: ${r.status()} ${r.url()}`); });
  const look = async (name: string) => {
    await page.waitForTimeout(450);
    const bad = await page.evaluate(() => {
      const out: string[] = [];
      for (const e of document.querySelectorAll('button, .mask p, .mpicture, .secret-card, .lane, .tag, .steps li, .bubble-box, .sprint-top b, .mout')) {
        if (e.closest('.secret-list, .stages')) continue;
        const r = e.getBoundingClientRect();
        if (r.right > innerWidth + 2 || r.bottom > innerHeight + 2 || r.left < -2 || r.top < -2) out.push(`off screen: ${e.className || e.textContent}`);
      }
      for (const e of document.querySelectorAll('.secret-card, .bubble-box, .lane, .lane ol, .lane li, .mface')) if (e.scrollHeight > e.clientHeight + 4 && e.clientHeight || e.scrollWidth > e.clientWidth + 4 && e.clientWidth) out.push(`cut: ${e.className || e.textContent}`);
      const box = (q: string) => document.querySelector(q)?.getBoundingClientRect();
      const [pic, down, ask] = [box('.sprint .mpicture'), box('.sprint .manswers, .sprint .mkeys'), box('.sprint .mask')];
      if (pic && down && pic.bottom > down.top + 6 && pic.right > down.left + 6) out.push('picture covers the answers');
      if (pic && ask && ask.bottom > pic.top + 6) out.push('question covers the picture');
      return out.slice(0, 4);
    });
    if (bad.length) problems.add(`${id} ${name}: ${bad.join(' | ')}`);
    await page.screenshot({ path: `${SHOTS}/${bad.length ? 'BAD-' : ''}${id}-${name}.png` });
  };
  const hit = (sel: string) => page.locator(sel).first().click({ force: true });
  const answer = async (text: string) => { if (await page.locator('.mkeys').count()) { for (const c of text.replace(/\u00a0/g, '')) await hit(`[data-key="${c}"]`); await hit('[data-key=ok]'); } else await hit(`[data-opt="${text}"]`); };
  for (const s of mine) {
    id = s.id;
    try {
      const kid = { id: 'a', name: 'Bống', pup: 'bim', stage: 1, course: 1, maths: s.course, stars: {}, plays: {}, seen: {}, days: [], gifts: [], resume: null };
      await page.goto(process.env.URL ?? 'http://localhost:5180');
      await page.evaluate((d) => localStorage.setItem('puppy-english', JSON.stringify(d)), { version: 1, music: false, profiles: [kid] });
      await page.reload();
      await hit('.kid'); await hit('[data-subject=math]'); await page.waitForSelector('[data-secrets]'); if (s.id.endsWith(process.env.MAP ?? 'see')) await look('map');
      await hit('[data-secrets]'); await page.waitForSelector(`[data-secret="${s.id}"]`); if (secondOf(s.id)) await look('list');
      await hit(`[data-secret="${s.id}"]`); await look('race0'); await hit('.race .big');
      await page.waitForSelector('[data-won]'); await look('race1'); await hit('.race .big');
      for (let i = 0; i <= s.example.fast.length; i++) { if (i === s.example.fast.length) await look('steps'); await hit('.learn .round.go'); }
      await look('why'); await hit('.learn .round.go');
      let shown = false;
      while (await page.locator('[data-phase=try]').count()) {
        const next = page.locator('.next-now');
        if (await next.count()) { await page.waitForTimeout(240); await next.click({ force: true, timeout: 900 }).catch(() => {}); await page.waitForTimeout(80); continue; }
        if (!shown) { shown = true; await look('try'); }
        const a = await page.locator('.game').getAttribute('data-answer', { timeout: 1000 }).catch(() => null);
        if (a) await answer(a).catch(() => {}); await page.waitForTimeout(80);
      }
      await look('ready'); await hit('.story .big'); await look('sprint');
      // One slip: the clock stops and the quick way is shown.
      const typed = await page.locator('.mkeys').count(); const right = (await page.locator('.sprint').getAttribute('data-answer'))!;
      if (typed) { await hit('[data-key="1"]'); await hit('[data-key="1"]'); await hit('[data-key="1"]'); await hit('[data-key="1"]'); await hit('[data-key="1"]'); await hit('[data-key="1"]'); await hit('[data-key=ok]'); } else await hit(`.answer:not([data-opt="${right}"])`);
      await page.waitForSelector('.slip'); await look('slip');
      const clock = async () => page.locator('.sprint-left').textContent(); const before = await clock(); await page.waitForTimeout(1300); if (before !== await clock()) problems.add(`${id}: clock runs during the explanation`);
      await hit('.slip .big');
      for (let i = 0; i < 7; i++) { await page.waitForTimeout(420); await answer((await page.locator('.sprint').getAttribute('data-answer'))!); await page.waitForTimeout(40); }
      if (s.course === 1 || process.env.WAIT) { await page.waitForSelector('.over', { timeout: 70_000 }); await look('end'); const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('puppy-english')!).profiles[0].records); if (saved[s.id] !== 7) problems.add(`${id}: saved ${JSON.stringify(saved)}`); }
      else if ((await page.locator('.sprint-score').textContent()) !== '7') problems.add(`${id}: score ${await page.locator('.sprint-score').textContent()}`);
    } catch (e) { problems.add(`${id}: ${(e as Error).message.split('\n')[0]}`); await page.screenshot({ path: `${SHOTS}/STUCK-${id}.png` }); }
  }
}
const firsts = new Set(list.map((s) => list.find((x) => x.course === s.course)!.id));
function secondOf(id: string) { return firsts.has(id); }
await Promise.all([0, 1, 2].map((n) => play(list.filter((_, i) => i % 3 === n))));
await browser.close();
console.log(problems.size ? [...problems].join('\n') : `ALL GOOD, ${list.length} tricks`);
