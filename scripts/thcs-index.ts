/** Rewrites src/thcs/index.json from the chapter files. Run after changing a title, a kind or a level. */
import { readdirSync, writeFileSync } from 'node:fs';
import type { Chapter } from '../src/thcs/types';

const dir = new URL('../src/thcs/content/', import.meta.url);
const names = readdirSync(dir).filter((f) => /^[TLHSA][6-9]\.\d+\.ts$/.test(f));
const list = await Promise.all(names.map(async (f) => ((await import(new URL(f, dir).href)) as { default: Chapter }).default));
const at = (id: string) => 'TLHSA'.indexOf(id[0]) * 1e4 + Number(id[1]) * 100 + Number(id.split('.')[1]);
list.sort((a, b) => at(a.id) - at(b.id));
const out = list.map((c) => ({ id: c.id, name: c.name, lessons: c.lessons.map((l) => ({ id: l.id, title: l.title, ...(l.extra ? { extra: true } : {}), kinds: l.kinds.map((k) => ({ id: k.id, name: k.name, lv: k.lv, ...(k.extra ? { extra: true } : {}) })) })) }));
writeFileSync(new URL('../src/thcs/index.json', import.meta.url), `[\n${out.map((c) => JSON.stringify(c)).join(',\n')}\n]\n`);
/** What the search box and the table of formulas know. */
const facts = list.flatMap((c) => c.lessons.flatMap((l) => (l.formulas ?? []).map((f) => ({ l: l.id, ...f }))));
writeFileSync(new URL('../src/thcs/formulas.json', import.meta.url), `[\n${facts.map((f) => JSON.stringify(f)).join(',\n')}\n]\n`);
console.log(`${list.length} chapters, ${out.reduce((n, c) => n + c.lessons.length, 0)} lessons, ${out.reduce((n, c) => n + c.lessons.reduce((m, l) => m + l.kinds.length, 0), 0)} kinds, ${facts.length} formulas`);
