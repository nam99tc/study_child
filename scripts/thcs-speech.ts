/** Every English line spoken in classes 6-9: words, their sentences, listening questions. */
import { readdirSync } from 'node:fs';
import { rand, seeded } from '../src/math/kit';
import { spoken } from '../src/thcs/spoken';
import type { Chapter } from '../src/thcs/types';

export async function thcsSpeech(): Promise<string[]> {
  const dir = new URL('../src/thcs/content/', import.meta.url); const out = new Set<string>();
  for (const f of readdirSync(dir).filter((x) => /^A[6-9]\.\d+\.ts$/.test(x))) {
    const c = ((await import(new URL(f, dir).href)) as { default: Chapter }).default;
    for (const l of c.lessons) {
      l.words?.forEach((w) => { out.add(w.en); out.add(w.ex); });
      for (const k of l.kinds) {
        k.bank?.forEach((e) => spoken(e.listen ?? []).forEach((t) => out.add(t)));
        if (k.gen) for (const lv of k.lv) for (let s = 0; s < 1500; s++) { const said = k.gen(rand(seeded(s * 7 + 1)), lv).listen; if (!said && s > 20) break; spoken(said ?? []).forEach((t) => out.add(t)); }
      }
    }
  }
  return [...out];
}
