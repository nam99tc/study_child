/** An exam paper without answers, and the key in another file, to check the content by solving it. ID=T9.6 OUT=/dir GEN=2 BANK=3 SEED=1 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { rand, seeded } from '../src/math/kit';
import { key } from '../src/thcs/mark';
import type { Chapter, Ex, Field, Level } from '../src/thcs/types';
const { ID = 'T9.6', OUT = '.', GEN = '2', BANK = '3', SEED = '1' } = process.env; mkdirSync(OUT, { recursive: true });
const c = ((await import(`../src/thcs/content/${ID}.ts`)) as { default: Chapter }).default; const r = rand(seeded(Number(SEED) * 7919 + 3)); const paper: string[] = []; const keys: string[] = []; const figs: [string, string][] = []; let n = 0;
const show = (t: string, at: string) => (t.startsWith('<svg') ? (figs.push([at, t]), `[hình ${at}.png: ${/aria-label="([^"]*)"/.exec(t)?.[1] ?? ''}]`) : t);
const body = (f: Field, at: string): string => {
  const list = (x: string[]) => r.mix(x).map((t, i) => `  ${'ABCDEFGHIJKL'[i]}. ${show(t, `${at}${'ABCDEFGHIJKL'[i]}`)}`).join('\n');
  switch (f.k) {
    case 'choice': return list(f.show ?? f.options);
    case 'multi': return `(chọn mọi ý đúng)\n${list([...f.right, ...f.wrong])}`;
    case 'tf': return f.items.map((x, i) => `  ${'abcdef'[i]}) ${x[0]}  [Đ/S]`).join('\n');
    case 'blanks': return f.items.map((b, i) => `  ô ${i + 1}: ${b.label ?? ''} ____ ${b.unit ?? ''}${b.form ? ` (dạng ${b.form})` : ''}`).join('\n');
    case 'set': return `  ${f.label ?? 'tập nghiệm'}: ____ (các giá trị cách nhau bằng ;)`;
    case 'order': return `(sắp thứ tự)\n${list(f.items)}`;
    case 'match': return `(ghép)\n${f.pairs.map((p, i) => `  ${i + 1}. ${show(p[0], `${at}L${i + 1}`)}`).join('\n')}\n${list([...new Set(f.pairs.map((p) => p[1]))])}`;
    case 'self': return '(tự luận, tự chấm)';
  }
};
const add = (e: Ex, kind: string, lv: number) => { n++; const at = String(n); paper.push(`### ${n}. [${kind}, mức ${lv}]\n${e.passage ? `<<${e.passage}>>\n` : ''}${e.listen ? `(lời nghe: ${e.listen.join(' ')})\n` : ''}${e.ask}\n${e.fig ? `${show(e.fig, at)}\n` : ''}${body(e.field, at)}`); keys.push(`### ${n}. [${kind}]\nĐáp án: ${key(e.field).map((t) => (t.startsWith('<svg') ? `[hình] ${/aria-label="([^"]*)"/.exec(t)?.[1] ?? ''}` : t)).join(' | ')}${e.field.k === 'blanks' ? `\nCũng nhận: ${e.field.items.map((b) => (b.accept ?? []).join(' / ')).join(' | ')}` : ''}\nLời giải: ${e.steps.map((s) => (s.startsWith('<svg') ? '[hình]' : s)).join(' // ')}`); };
for (const l of c.lessons) for (const k of l.kinds) { if (k.gen) for (const lv of k.lv) for (let i = 0; i < Number(GEN); i++) add(k.gen(rand(seeded(Number(SEED) * 1009 + i * 31 + lv)), lv as Level), k.id, lv); if (k.bank) r.mix(k.bank).slice(0, Number(BANK)).forEach((e) => add(e, k.id, e.lv)); }
writeFileSync(`${OUT}/${ID}-paper.md`, paper.join('\n\n')); writeFileSync(`${OUT}/${ID}-key.md`, keys.join('\n\n'));
if (figs.length) { const b = await chromium.launch({ executablePath: process.env.CHROME }); const p = await b.newPage({ viewport: { width: 660, height: 800 } }); const css = (await import('node:fs')).readFileSync('src/thcs/thcs.css', 'utf8'); mkdirSync(`${OUT}/${ID}-fig`, { recursive: true });
  for (const [at, s] of figs) { await p.setContent(`<html data-thcs="light"><style>${css}</style><body class="thcs"><div class="x-fig" style="width:620px">${s}</div>`); await p.locator('.x-fig').screenshot({ path: `${OUT}/${ID}-fig/${at}.png` }); } await b.close(); }
console.log(`${ID}: ${n} questions, ${figs.length} figures in ${OUT}/${ID}-fig/<number>.png`);
