/** Plays every station in a real browser and times each reaction. Usage: npm run build && npm start, then SHOTS=/dir npm run e2e */
import { mkdirSync } from 'node:fs';
import { chromium, type Locator, type Page } from 'playwright';
import { COURSES, courseOf } from '../src/content/stations';
import type { CourseId } from '../src/content/types';

const URL_ = process.env.URL ?? 'http://localhost:5180';
const SHOTS = process.env.SHOTS ?? './shots';
mkdirSync(SHOTS, { recursive: true });
const problems = new Set<string>();
const react: Record<string, number[]> = {};
const nextUp: Record<string, number[]> = {};
const played = new Set<string>();
const times: string[] = [];
const browser = await chromium.launch({ executablePath: process.env.CHROME });

/** Runs in the page: time from touch to the first visible change, and to the next question after a right answer. */
const PROBE = `
globalThis.__name = (f) => f;
window.__react = []; window.__next = [];
let t0 = 0, open = false, goAt = 0, round = null;
const phase = () => document.querySelector('[data-phase]')?.dataset.phase;
addEventListener('pointerdown', (e) => { if (e.target.closest('button')) { t0 = performance.now(); open = true; if (e.target.closest('.next-now')) goAt = t0; } }, true);
new MutationObserver(() => {
  if (open) { open = false; if (phase() !== 'runner') window.__react.push([phase() ?? 'menu', performance.now() - t0]); }
  const r = phase() + ':' + (document.querySelector('[data-round]')?.dataset.round ?? '');
  if (goAt && r !== round) { window.__next.push([phase(), performance.now() - goAt]); goAt = 0; }
  round = r;
}).observe(document, { subtree: true, childList: true, attributes: true });
`;

function driver(page: Page, tag: string, touch: boolean) {
  const hit = (l: Locator) => (touch ? l.tap({ force: true, timeout: 6000 }) : l.click({ force: true, timeout: 6000 }));
  const shot = (n: string) => page.screenshot({ path: `${SHOTS}/${tag}-${n}.png` });
  const fits = async (where: string) => {
    // Pop-in effects make buttons look small for a moment.
    await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== 'running' || x.effect?.getComputedTiming().iterations === Infinity), undefined, { timeout: 5000 }).catch(() => {});
    const bad = await page.evaluate(() => {
      const w = innerWidth, h = innerHeight;
      return [...document.querySelectorAll<HTMLElement>('.game button, .learn button, .story button, .win button, .map button')]
        .filter((e) => getComputedStyle(e).visibility !== 'hidden' && !e.closest('.track') && !e.matches('.mini')).map((e) => ({ r: e.getBoundingClientRect(), e }))
        .filter(({ r }) => r.right > w + 2 || r.bottom > h + 2 || r.left < -2 || r.top < -2 || r.width < 62 || r.height < 62)
        .map(({ r, e }) => `${e.className || e.textContent} ${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}`).slice(0, 3);
    });
    if (bad.length) problems.add(`${tag} ${where}: ${bad.join(' | ')}`);
  };
  // With no codec for mp3 the voice ends at once and the game may already have moved on by itself.
  const next = async () => { if (!(await page.waitForSelector('.next-now', { timeout: 500 }).catch(() => null))) return; await page.waitForTimeout(240); await hit(page.locator('.next-now')).catch(() => {}); };
  /** Does one thing in the phase on screen. */
  const step = async (phase: string, slip: boolean) => {
    const learn = page.locator('.learn');
    if (await learn.count()) {
      const k = await learn.getAttribute('data-step');
      if (k === 'book') return hit(page.locator('.learn .big:not(.white)'));
      if (k === 'check' || k === 'try') { const a = await learn.getAttribute('data-answer'); await hit(page.locator(`.learn [data-opt="${a}"]`)); return next(); }
      return hit(page.locator('.learn .round.go'));
    }
    const mem = page.locator('[data-memory]');
    if (await mem.count()) {
      const id = await page.locator('.flip:not(.found)').first().getAttribute('data-opt', { timeout: 2000 }).catch(() => null);
      if (!id) return next();
      const pair = page.locator(`.flip[data-opt="${id}"]`);
      await hit(pair.nth(0)); await hit(pair.nth(1));
      await page.waitForTimeout(60);
      return;
    }
    if (await page.locator('[data-ready]').count()) return hit(page.locator('[data-ready]')).catch(() => {});
    const spell = page.locator('[data-spell]');
    if (await spell.count()) {
      for (const c of (await spell.getAttribute('data-spell'))!) await hit(page.locator(`.keys [data-opt="${c}"], .tile:not(.used)[data-opt="${c}"]`).first());
      return next();
    }
    const train = page.locator('[data-train]');
    if (await train.count()) {
      const words = (await train.getAttribute('data-train'))!.split(' ');
      const car = (t: string) => page.locator(`.tiles .car:not(.used)[data-opt="${t.replace(/"/g, '\\"')}"]`).first();
      if (slip) for (const t of [...words].reverse()) await hit(car(t));
      const kept = slip ? words.findIndex((t, i) => t !== [...words].reverse()[i]) : 0;
      for (const t of kept < 0 ? [] : words.slice(kept)) await hit(car(t));
      return next();
    }
    const a = await page.locator('.game[data-answer]').getAttribute('data-answer', { timeout: 4000 }).catch(() => null);
    if (!a) return;
    if (phase === 'runner') {
      await page.waitForSelector(`[data-item="${a}"], .next-now`, { timeout: 9000 });
      await page.locator(`[data-item="${a}"]`).first().dispatchEvent('pointerdown').catch(() => {});
      await page.waitForSelector('.next-now', { timeout: 9000 }).catch(() => {});
      return next().catch(() => {});
    }
    if (slip) { await hit(page.locator(`.game [data-opt]:not([data-opt="${a}"]):not(.wrong)`).first()); await page.waitForTimeout(80); await shot(`${phase}-wrong`); if (phase === 'truefalse') return next(); }
    const opt = page.locator(`.game [data-opt="${a}"]`).first();
    if (phase === 'basket' && !touch) {
      const b = (await opt.boundingBox())!, z = (await page.locator('[data-zone]').boundingBox())!;
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down();
      await page.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 5 }); await page.mouse.up();
    } else await hit(opt);
    return next();
  };
  /** Plays until the winning screen. */
  const finish = async (name: string, slip = false) => {
    let seen = '';
    const end = Date.now() + 150000;
    for (;;) {
      const phase = (await page.locator('[data-phase]').getAttribute('data-phase'))!;
      if (Date.now() > end) { await shot(`STUCK-${name}`); throw new Error(`${tag} ${name}: stuck in ${phase}`); }
      const fresh = phase !== seen;
      if (fresh) {
        seen = phase;
        played.add(phase);
        await page.waitForTimeout(phase === 'runner' ? 900 : 700);
        await fits(`${name} ${phase}`);
        await shot(`${name}-${phase}`);
      }
      if (phase === 'win') return;
      if (phase === 'story') { await hit(page.locator('.story .big').first()); continue; }
      await step(phase, slip && fresh);
    }
  };
  const flush = async () => {
    const r = await page.evaluate(() => { const w = window as unknown as { __react: [string, number][]; __next: [string, number][] }; const o = [w.__react, w.__next]; w.__react = []; w.__next = []; return o; });
    r[0].forEach(([p, ms]) => (react[p] ??= []).push(ms));
    r[1].forEach(([p, ms]) => (nextUp[p] ??= []).push(ms));
  };
  return { hit, shot, fits, finish, flush };
}

async function play(course: CourseId, touch: boolean) {
  const tag = `${touch ? 'touch' : 'mouse'}-c${course}`;
  const ctx = await browser.newContext(touch ? { viewport: { width: 1024, height: 698 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1366, height: 768 } });
  await ctx.addInitScript(PROBE);
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => problems.add(`${tag}: ${e.message}`));
  page.on('response', (r) => { if (r.status() >= 400) problems.add(`${tag}: ${r.status()} ${r.url()}`); });
  const d = driver(page, tag, touch);
  await page.goto(URL_);
  await page.waitForTimeout(400);
  await d.shot('home');
  await d.hit(page.locator('.big.huge'));
  await page.waitForTimeout(200);
  await d.shot('newkid');
  await d.hit(page.locator('[data-pup=bim]'));
  await d.hit(page.locator(`[data-course="${course}"]`)); await d.hit(page.locator("[data-subject=en]"));
  const { chapters } = courseOf(course);
  const list = chapters.flatMap((c) => c.stations);
  for (const [c, { stations }] of chapters.entries()) {
    await d.hit(page.locator(`[data-chapter="${c}"]`)); await page.waitForTimeout(300); await d.fits(`map ${c}`); await d.shot(`map${c}`);
    for (const [n, s] of stations.entries()) {
      const t = Date.now();
      await d.hit(page.locator(`[data-station="${s.id}"]`));
      await d.finish(s.id, n % 2 === 1);
      times.push(`${tag} ${s.id} ${Math.round((Date.now() - t) / 1000)}s`);
      await page.waitForTimeout(100);
      const stars = await page.locator('.win .stars .on').count();
      if (stars !== 3) problems.add(`${tag} ${s.id}: ${stars} stars, expected 3`);
      await d.flush();
      await d.hit(page.locator('.win .big'));
    }
    await d.hit(page.locator('[data-gift]')); await d.finish(`challenge${c}`); await d.hit(page.locator('.win .big'));
    await d.hit(page.locator(`[data-chapter="${c}"]`));
    await d.hit(page.locator('[data-gift]')); await page.waitForTimeout(400); await d.shot(`prize${c}`);
    if (!(await page.locator('.prize').count())) problems.add(`${tag}: gift ${c} did not open`);
    await page.locator('.prize').click({ position: { x: 5, y: 5 } });
  }
  await d.hit(page.locator('[data-courses]')); await page.waitForTimeout(300); await d.shot('courses');
  await d.hit(page.locator('.picker .big:not(.white)')); await d.finish('final'); await d.hit(page.locator('.win .big'));
  // Replays bring the other games; the third station also checks "continue".
  for (const s of chapters[0].stations.slice(0, 2)) for (let i = 0; i < 2; i++) {
    await d.hit(page.locator('[data-chapter="0"]'));
    await d.hit(page.locator(`[data-station="${s.id}"]`));
    await d.finish(`${s.id}-again${i}`);
    await d.hit(page.locator('.win .big'));
  }
  await d.hit(page.locator('[data-mission]')); await d.finish('mission'); await d.hit(page.locator('.win .big'));
  if (!(await page.locator('[data-mission].did').count())) problems.add(`${tag}: mission has no stamp`);
  await d.hit(page.locator('[data-playground]')); await page.waitForTimeout(300); await d.shot('playground');
  for (const g of await page.locator('[data-game]').evaluateAll((e) => e.map((x) => (x as HTMLElement).dataset.game!))) {
    await d.hit(page.locator(`[data-game=${g}]`)); await d.finish(`play-${g}`); await d.hit(page.locator('.win .big'));
  }
  await d.flush();
  await d.hit(page.locator('.round').first());
  await d.hit(page.locator('[aria-label="Album nhãn dán"]')); await page.waitForTimeout(200); await d.shot('album');
  await page.goto(URL_);
  const score = (await page.locator('.kid small').first().innerText()).trim();
  if (score !== String(list.length * 3)) problems.add(`${tag}: after reload score is ${score}`);
  // Leaving in the middle offers to continue, and gives no stars. A second child starts clean.
  await d.hit(page.locator('.kid.add')); await d.hit(page.locator('[data-pup=cam]')); await page.locator('input').fill('Bống');
  await d.hit(page.locator(`[data-course="${course}"]`)); await d.hit(page.locator("[data-subject=en]"));
  if ((await page.locator('.node.locked').count()) !== chapters[0].stations.length - 1) problems.add(`${tag}: second child is not a fresh start`);
  await d.hit(page.locator(`[data-station="${list[0].id}"]`)); await page.waitForTimeout(600); await d.hit(page.locator('.story .big'));
  await d.hit(page.locator('.learn .round.go')); await page.waitForTimeout(100);
  await d.hit(page.locator('.station .round').first());
  if ((await page.locator('.node.locked').count()) !== chapters[0].stations.length - 1) problems.add(`${tag}: leaving early unlocked something`);
  await d.hit(page.locator(`[data-station="${list[0].id}"]`));
  if (!(await page.getByText('Học tiếp').count())) problems.add(`${tag}: no way to continue`);
  await ctx.close();
  console.log('done', tag);
}

// Every course by touch, every other one with the mouse as well; a few at a time so timings stay honest.
const jobs = COURSES.flatMap(({ id }) => [[id, true], ...(id % 2 ? [[id, false]] : [])] as [CourseId, boolean][]).filter(([id]) => !process.env.ONLY || process.env.ONLY.includes(String(id)));
await Promise.all([1, 2, 3].map(async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) { const [c, t] = job; await play(c, t).catch((e: Error) => problems.add(`${c} ${t}: ${e.message.slice(0, 300)}`)); }
}));
await browser.close();
const stat = (o: Record<string, number[]>) => Object.entries(o).map(([k, v]) => { const a = v.sort((x, y) => x - y); return `${k} n=${a.length} median=${Math.round(a[a.length >> 1])} max=${Math.round(a[a.length - 1])}`; }).join('\n  ');
console.log(`touch to first change (ms)\n  ${stat(react)}\nNext to new question (ms)\n  ${stat(nextUp)}\nphases played: ${[...played].join(' ')}\nslowest stations: ${times.sort((a, b) => parseInt(b.split(' ').pop()!) - parseInt(a.split(' ').pop()!)).slice(0, 4).join(', ')}`);
console.log(problems.size ? `PROBLEMS\n${[...problems].join('\n')}` : 'ALL GOOD');
process.exit(problems.size ? 1 : 0);
