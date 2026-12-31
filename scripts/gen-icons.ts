/** Copies only the icons we use out of the MIT-licensed Fluent Emoji set. */
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { PLAN, PRIZES } from '../src/content/courses';
import { STATIONS } from '../src/content/stations';
import type { Art } from '../src/content/types';
import { mathIcons } from '../src/math/check';
import { ALL_ITEMS } from '../src/base/items';

const set = createRequire(import.meta.url)('@iconify-json/fluent-emoji-flat/icons.json');
const names = new Set([...mathIcons(), ...ALL_ITEMS.flatMap((i) => ('icon' in i ? [i.icon] : [])), 'framed-picture', 'light-bulb', 'raised-hand', 'dog-face', 'rocket', 'input-numbers', 'abacus', 'input-latin-uppercase', 'bubbles', 'basket', 'person-running', 'joker', 'magnifying-glass-tilted-left', 'check-mark-button', 'input-latin-letters', 'locomotive', 'speech-balloon', 'pencil', 'memo', 'keyboard', 'wrapped-gift', 'paw-prints', 'calendar', 'video-game', 'baby-chick', 'cat', 'cat-face', 'house', 'star', 'bone', ...STATIONS.map((s) => s.icon), 'zzz', 'sports-medal', 'graduation-cap', 'sun', 'deciduous-tree', 'cow', ...PRIZES.map((p) => p.icon), ...PLAN.map((c) => c.icon)]);
const add = (a: Art) => { if (a.k === 'icon') { names.add(a.name); if (a.badge) names.add(a.badge); } if (a.k === 'letter') names.add(a.icon); };
STATIONS.forEach((s) => { s.words.forEach((w) => add(w.art)); [...s.quiz, ...(s.replies ?? []), ...(s.reading?.questions ?? [])].forEach((q) => [q.art, ...q.options.map((o) => o.art)].forEach((a) => a && add(a))); });
const out: Record<string, string> = {};
for (const n of [...names].sort()) {
  const body = set.icons[n]?.body;
  if (!body) throw new Error(`icon not found: ${n}`);
  out[n] = body;
}
writeFileSync(new URL('../src/art/icons.json', import.meta.url), JSON.stringify(out));
console.log(Object.keys(out).length, 'icons', 'viewBox', set.width, set.height);
