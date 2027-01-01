/** Looks at one screen on many window sizes and reports anything cut off, spilling out of its box, or lying on something else. */
import { mkdirSync, writeFileSync } from 'node:fs';
import type { Page } from 'playwright';

/** Visible page area, browser bars already taken off. */
export const SIZES: Record<string, [number, number]> = {
  'pc-1920': [1920, 945], 'laptop-1536': [1536, 730], 'laptop-1366': [1366, 625], 'laptop-1280': [1280, 585], 'half-window': [960, 940],
  'ipad-wide': [1024, 698], 'ipad-air-wide': [1180, 750], 'ipad-tall': [768, 954], 'ipad-air-tall': [820, 1106],
  'iphone': [390, 664], 'android-small': [360, 616], 'phone-wide': [844, 340],
};
const pick = process.env.SIZES?.split(',');
const sizes = Object.entries(SIZES).filter(([n]) => !pick || pick.includes(n));

export interface Fault { rule: string; what: string; where: Set<string>; sizes: Set<string>; n: number; px: number; shot?: string }
export const faults = new Map<string, Fault>();

const look = () => {
  const out: { rule: string; what: string; px: number }[] = [];
  const page = !!document.documentElement.dataset.thcs; // a page that scrolls
  const [W, H] = [innerWidth, page ? 1e6 : innerHeight];
  const modal = [...document.querySelectorAll('.prize, .slip, .offer')].pop();
  const root = modal ?? document.querySelector('main') ?? document.body;
  const skip = '.rail.go .car, .track, .confetti, .backdrop, .ghost-space, .gone, .used, .mkeys .gone';
  const shown = (e: Element) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && !e.closest(skip) && (e as HTMLElement).checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const name = (e: Element): string => {
    const c = (x: Element) => { const k = (typeof x.className === 'string' ? x.className : x.getAttribute('class') ?? '').split(' ').filter((y) => y && !/^(on|here|open|due|did|hint|right|wrong|met|shake|short|n\d+|big|round|fresh|missing|now|no|say|stage-\d|math|en)$/.test(y))[0]; return c_(x) + (k ? `.${k}` : ''); };
    const c_ = (x: Element) => x.tagName.toLowerCase();
    const p = e.parentElement; const up = p?.closest('[class]');
    return `${up && up !== e && up !== root ? `${c(up)} > ` : ''}${c(e)}`;
  };
  const textBox = (e: Element) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); const lead = Math.max(0, (parseFloat(getComputedStyle(e).fontSize) || 16) * .3); return new DOMRect(r.x, r.y + lead, r.width, Math.max(2, r.height - lead * 2)); };
  const all = [...root.querySelectorAll('*')].filter(shown);
  const texts = all.filter((e) => !(e instanceof SVGElement) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()));
  const solid = all.filter((e) => e.matches('button, input, .mpicture, .passage, .bubble-box, .mwhy, .mask p, .mout, .tag, .prompt p, .ask p, .plate, .lane, .score, .learn-card:not(.check):not(.try), .learn-art, .stages, .secret-card, .basket, .tray, .mcount, .try-ask, .answers'));
  const scroller = (e: Element) => { for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowY + s.overflowX) && (p.scrollHeight > p.clientHeight + 6 || p.scrollWidth > p.clientWidth + 2)) return p; } return null; };
  const items = [...new Set([...texts, ...solid])].map((e) => ({ e, r: texts.includes(e) && !solid.includes(e) && getComputedStyle(e).textOverflow !== 'ellipsis' && !/auto|scroll/.test(getComputedStyle(e).overflowY) ? textBox(e) : e.getBoundingClientRect(), s: scroller(e) }));
  for (const { e, r, s } of items) {
    if (s) continue;
    const px = Math.max(r.right - W, r.bottom - H, -r.left, page ? 0 : -r.top);
    if (px > 3) out.push({ rule: 'OFF-SCREEN', what: name(e), px });
    for (let p = e.parentElement; p && p !== root.parentElement; p = p.parentElement) {
      if (!/hidden|clip|auto|scroll/.test(getComputedStyle(p).overflow) || p === root) continue;
      const b = p.getBoundingClientRect(); const cut = Math.max(r.right - b.right, r.bottom - b.bottom, b.left - r.left, b.top - r.top);
      if (!page && cut > 4) out.push({ rule: 'CUT', what: `${name(e)} in ${name(p)}`, px: cut });
      break;
    }
  }
  for (const e of texts) {
    const r = textBox(e); let p: Element | null = e;
    while (p && p !== root) { const c = getComputedStyle(p); if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') break; p = p.parentElement; }
    if (!p || p === root || e.closest('.x-table')) continue;
    if (/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 2) continue;
    const b = p.getBoundingClientRect(); const spill = Math.max(r.right - b.right, r.bottom - b.bottom - 3, b.left - r.left, b.top - r.top - 3);
    if (spill > 2) out.push({ rule: 'SPILL', what: `${name(e)} out of ${name(p)}`, px: spill });
  }
  const cast = all.filter((e) => e.matches('svg.pup, svg.boss, .helper, .magician, .map-pup, .hero') && !e.parentElement?.closest('.helper, .magician, .map-pup'));
  const people = cast.map((e) => ({ e, r: e.getBoundingClientRect(), s: scroller(e) }));
  // A label inside a box says nothing the box does not say already.
  // The box of a stop on the map is mostly empty; its disc and its sign are what is seen.
  const flat = [...items.filter(({ e }) => { if (e.matches('.plate')) return true; if (e.matches('.node')) return false; const b = e.parentElement?.closest('button'); return !b || !root.contains(b); }), ...all.filter((e) => e.matches('.disc')).map((e) => ({ e, r: e.getBoundingClientRect(), s: scroller(e) })), ...people];
  for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) {
    const [a, b] = [flat[i], flat[j]];
    if (a.e.contains(b.e) || b.e.contains(a.e) || (a.s ?? null) !== (b.s ?? null)) continue;
    if (page && [a, b].some((x) => getComputedStyle(x.e).display === 'inline') && a.e.parentElement === b.e.parentElement) continue; // bold words that run over two lines
    if (page && [a, b].some((x) => x.e.closest('.x-top, footer, .x-exambar, .x-over, .katex'))) continue;
    if (a.e.closest('.node') && a.e.closest('.node') === b.e.closest('.node')) continue;
    if (a.e.closest('.yard') || b.e.closest('.yard')) continue;
    // The text of a box is already covered by the box itself.
    if (!a.e.matches('.plate, .disc') && !b.e.matches('.plate, .disc') && a.e.parentElement?.closest('button') && b.e.parentElement?.closest('button') && a.e.closest('button') !== b.e.closest('button')) continue;
    const cast2 = [a, b].filter((x) => people.includes(x as never)).length; if (cast2 === 2) continue; const isCast = cast2 > 0;
    const slack = isCast ? 16 : 4;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left); const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > slack && h > slack) out.push({ rule: 'OVERLAP', what: [name(a.e), name(b.e)].sort().join(' × '), px: Math.min(w, h) });
  }
  for (const { e, r, s } of items) {
    if (!e.matches('button') || (e as HTMLButtonElement).disabled || s) continue;
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2]; if (x < 0 || y < 0 || x > W || y > innerHeight || (page && (y < 200 || y > innerHeight - 90 || document.querySelector('.x-over')))) continue;
    const t = document.elementFromPoint(x, y); if (t && !e.contains(t) && !t.contains(e)) out.push({ rule: 'COVERED', what: `${name(e)} under ${name(t)}`, px: 99 });
  }
  for (const e of all) if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 6 && !e.matches('.paper, .shelf-row, .pages')) out.push({ rule: 'SCROLLS', what: name(e), px: e.scrollHeight - e.clientHeight });
  return out;
};

const SHOTS = process.env.SHOTS ?? './shots-layout';
mkdirSync(SHOTS, { recursive: true });
const STILL = '*, *::before, *::after { animation-delay: 0s !important; animation-duration: .001s !important; animation-iteration-count: 1 !important; transition: none !important; }';
let serial = 0;

export async function audit(page: Page, where: string) {
  const home = page.viewportSize()!;
  const still = await page.addStyleTag({ content: STILL });
  for (const [size, [width, height]] of sizes) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(size.includes('phone') || size.startsWith('andr') ? 140 : 40);
    const found = await page.evaluate(look).catch(() => []);
    for (const f of found) {
      const key = `${f.rule} ${f.what}`;
      const had = faults.get(key) ?? { rule: f.rule, what: f.what, where: new Set<string>(), sizes: new Set<string>(), n: 0, px: 0 };
      const worse = f.px > had.px * 1.25 + 4;
      had.n++; had.where.add(where); had.sizes.add(size); had.px = Math.max(had.px, Math.round(f.px));
      if (worse) { had.shot ??= `${SHOTS}/${f.rule}-${serial++}.png`; await page.screenshot({ path: had.shot }); had.what = f.what; (had as Fault & { at?: string }).at = `${where} @ ${size}`; }
      faults.set(key, had);
    }
    if (process.env.ALL) await page.screenshot({ path: `${SHOTS}/${where.replace(/\W+/g, '-')}@${size}.png` });
  }
  await page.setViewportSize(home);
  await still.evaluate((e) => (e as Element).remove());
}

export function report(file: string) {
  const list = [...faults.values()].sort((a, b) => b.n - a.n).map((f) => ({ ...f, where: [...f.where], sizes: [...f.sizes] }));
  writeFileSync(file, JSON.stringify(list, null, 1));
  return list;
}
