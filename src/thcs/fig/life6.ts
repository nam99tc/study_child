/** Shared by the biology chapters of class 6 (S6.1, S6.2): figures with numbered or named parts, and short forms for questions. */
import { opts } from '../kit';
import type { Ex, Level, Rand, Rich, Svg } from '../types';
import { circ, dot, seg, svg, text, type P } from './base';

const tint = (c: number) => `color-mix(in srgb, var(--c${c}) 26%, var(--paper))`;
/** A tube along a path: dark outline, light inside. */
export const tube = (d: string, w: number, c = 5) => `<path d="${d}" class="l1" style="stroke-width:${w}"/><path d="${d}" style="stroke-width:${w - 3.4};stroke:${tint(c)}"/>`;
export const oval = (c: P, rx: number, ry: number, cls: string, turn = 0) => `<ellipse cx="${c[0]}" cy="${c[1]}" rx="${rx}" ry="${ry}"${turn ? ` transform="rotate(${turn} ${c[0]} ${c[1]})"` : ''} class="${cls}"/>`;
export const group = (move: string, ...body: string[]) => `<g transform="${move}">${body.join('')}</g>`;
export const up = (s: string) => s[0].toUpperCase() + s.slice(1);

export interface Part { name: string; at: P; side: 'l' | 'r'; y: number; note: Rich }
/** The same drawing with names (theory) or with numbers in the order of `parts` (exercises) at the ends of the lines. */
export function called(w: number, h: number, alt: string, draw: string, parts: Part[], named: boolean): Svg {
  const m = named ? 150 : 40; const W = w + 2 * m;
  return svg(W, h, named ? `${alt}: ${parts.map((p) => p.name).join(', ')}` : `${alt}, các bộ phận được đánh số từ 1 đến ${parts.length}`, group(`translate(${m} 0)`, draw), ...parts.map((p, i) => {
    const left = p.side === 'l'; const x = left ? m - 6 : W - m + 6; const to: P = [m + p.at[0], p.at[1]];
    return seg([x, p.y], to, 'l2') + dot(to, 'f2', 3) + (named ? text([left ? x - 5 : x + 5, p.y + 5], p.name, { at: left ? 'end' : 'start', size: 15 }) : circ([left ? x - 14 : x + 14, p.y], 13, 'l2 f0') + text([left ? x - 14 : x + 14, p.y + 5.5], String(i + 1), { size: 16 }));
  }));
}
/** "What is number 5?" or "Which number is the nucleus?"; the numbers are dealt anew each time, wrong answers come from nearby parts. */
export function naming(r: Rand, list: Part[], fig: (parts: Part[]) => Svg, where: string): Ex {
  const parts = r.mix(list); const i = r.int(0, parts.length - 1); const far = (k: number) => Math.hypot(parts[k].at[0] - parts[i].at[0], parts[k].at[1] - parts[i].at[1]);
  const near = r.mix(parts.map((_, k) => k).filter((k) => k !== i).sort((a, b) => far(a) - far(b)).slice(0, 4)).slice(0, 3); const steps = [`Lần theo đường chỉ từ số ${i + 1} vào hình: đó là **${parts[i].name}**.`, parts[i].note];
  if (r.yes(0.6)) return { ask: `Trong ${where}, số ${i + 1} chỉ bộ phận nào?`, fig: fig(parts), field: opts(up(parts[i].name), ...near.map((k) => up(parts[k].name))), steps, slips: Object.fromEntries(near.map((k) => [up(parts[k].name), `${up(parts[k].name)} là số ${k + 1}.`])) };
  return { ask: `Trong ${where}, số nào chỉ **${parts[i].name}**?`, fig: fig(parts), field: opts(`Số ${i + 1}`, ...near.map((k) => `Số ${k + 1}`)), steps, slips: Object.fromEntries(near.map((k) => [`Số ${k + 1}`, `Số ${k + 1} chỉ ${parts[k].name}.`])) };
}

export type Item = Ex & { lv: Level };
export const pairUp = (lv: Level, ask: Rich, pairs: [Rich, Rich][], ...steps: Rich[]): Item => ({ lv, ask, field: { k: 'match', pairs }, steps });
export const sort = (lv: Level, ask: Rich, items: Rich[], deps: number[][] | undefined, ...steps: Rich[]): Item => ({ lv, ask, field: { k: 'order', items, ...(deps ? { deps } : {}) }, steps });
export const many = (lv: Level, ask: Rich, right: Rich[], wrong: Rich[], ...steps: Rich[]): Item => ({ lv, ask, field: { k: 'multi', right, wrong }, steps });
/** Adds a figure, a passage or remarks about wrong answers. */
export const more = (e: Item, x: Partial<Ex>): Item => ({ ...e, ...x });

export type Say = [text: Rich, right: boolean, why: Rich];
/** Four statements dealt from a longer list, never all right or all wrong. */
export function deal(r: Rand, ask: Rich, list: Say[], ...steps: Rich[]): Ex {
  const good = r.int(1, 3); const take = (v: boolean, k: number) => r.mix(list.filter((x) => x[1] === v)).slice(0, k);
  return { ask, field: { k: 'tf', items: r.mix([...take(true, good), ...take(false, 4 - good)]) }, steps };
}
