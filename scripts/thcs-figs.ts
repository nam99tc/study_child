/** Every figure of classes 6-9, drawn at phone and page width: names on top of each other, names cut off by the edge, letters too small. IDS=T9.6 SEEDS=12 OUT=/dir */
import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import type { Chapter, Ex, Field, Level } from '../src/thcs/types';
import { rand, seeded } from '../src/math/kit';
const ids = process.env.IDS?.split(',') ?? readdirSync('src/thcs/content').map((f) => f.replace('.ts', '')); const out = process.env.OUT; if (out) mkdirSync(out, { recursive: true });
const css = readFileSync('src/thcs/thcs.css', 'utf8');
const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); await p.addInitScript('globalThis.__name = (f) => f');
const texts = (f: Field): string[] => (f.k === 'choice' ? f.options : f.k === 'multi' ? [...f.right, ...f.wrong] : f.k === 'match' ? f.pairs.flat() : f.k === 'order' ? f.items : f.k === 'tf' ? f.items.map((x) => x[0]) : []);
let total = 0; let bad = 0;
for (const id of ids) {
  const c = ((await import(`../src/thcs/content/${id}.ts`)) as { default: Chapter }).default; const all = new Map<string, string>();
  const put = (at: string, s?: string) => { if (s?.startsWith('<svg') && !all.has(s)) all.set(s, at); };
  const ex = (at: string, e: Ex) => { put(at, e.fig); texts(e.field).forEach((t) => put(at, t)); };
  for (const l of c.lessons) {
    JSON.stringify(l, (_, v) => { if (typeof v === 'string') put(l.id, v); return v; });
    for (const k of l.kinds) { k.bank?.forEach((e) => ex(k.id, e)); if (k.gen) for (const lv of k.lv) for (let s = 1; s <= Number(process.env.SEEDS ?? 12); s++) ex(k.id, k.gen(rand(seeded(s * 97 + 5)), lv as Level)); }
  }
  total += all.size; const list = [...all];
  for (let i = 0; i < list.length; i += 40) {
    const part = list.slice(i, i + 40);
    await p.setContent(`<html data-thcs="light"><style>${css}</style><body class="thcs" style="font-family:DejaVu Sans, Arial">${part.map(([s]) => `<div class="x-fig" style="width:330px;margin:0 0 6px">${s}</div>`).join('')}`);
    const found = await p.evaluate(() => [...document.querySelectorAll('.x-fig > svg')].map((svg) => {
      const o = svg.getBoundingClientRect(); const list = [...svg.querySelectorAll('text')].filter((t) => t.textContent!.trim()).map((t) => ({ s: t.textContent!.trim(), r: t.getBoundingClientRect(), big: parseFloat(getComputedStyle(t).fontSize) * (o.width / ((svg as SVGSVGElement).viewBox.baseVal.width || o.width)) }));
      const say: string[] = [];
      for (const { s, r } of list) { const px = Math.max(o.left - r.left, r.right - o.right, o.top - r.top - r.height * .15, r.bottom - o.bottom - r.height * .2); if (px > 1.5) say.push(`cut ${px.toFixed(0)} "${s}"`); }
      list.forEach((x, i) => list.slice(i + 1).forEach((y) => { const w = Math.min(x.r.right, y.r.right) - Math.max(x.r.left, y.r.left); const h = Math.min(x.r.bottom, y.r.bottom) - Math.max(x.r.top, y.r.top); const low = Math.min(x.r.height, y.r.height); if (w > 1.5 && h > low * .42) say.push(`on top "${x.s}" "${y.s}"`); }));
      const tiny = list.filter((x) => x.big < 8.6); if (tiny.length) say.push(`tiny ${tiny[0].big.toFixed(1)}px "${tiny[0].s}" x${tiny.length}`);
      return say;
    }));
    for (const [j, say] of found.entries()) if (say.length) { bad++; console.log(`${part[j][1]} | ${say.slice(0, 4).join(' ; ')}`); if (out) await p.locator('.x-fig').nth(j).screenshot({ path: `${out}/${part[j][1]}-${i + j}.png` }).catch(() => {}); }
  }
}
await b.close(); console.log(`${total} figures, ${bad} to look at`); 
