import type { Art, Line, Question, Tier, Word } from './types';

/** Any icon name from @iconify-json/fluent-emoji-flat; the badge is a small second icon, bottom right. */
export const icon = (name: string, badge?: string): Art => ({ k: 'icon', name, badge });

type Row = [en: string, vi: string, art: Art, sentence: string];
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const wordsOf = (station: string, rows: Row[]): Word[] =>
  rows.map(([en, vi, art, sentence]) => ({ id: `${station}.${slug(en)}`, en, vi, art, sentence }));

export function kit(station: string, rows: Row[]) {
  const words = wordsOf(station, rows);
  const find = (en: string) => {
    const w = words.find((x) => x.en === en);
    if (!w) throw new Error(`${station}: unknown word ${en}`);
    return w;
  };
  let n = 0;
  const qid = () => `${station}.q${++n}`;
  /** Hear it, pick the picture. */
  const hear = (say: string, answer: string, ...wrong: string[]): Question => ({
    id: qid(),
    say,
    options: [answer, ...wrong].map((en) => ({ id: find(en).id, art: find(en).art })),
    answer: find(answer).id,
    after: say,
    wordId: find(answer).id,
  });
  const texts = (right: string, wrong: string[]) =>
    [right, ...wrong].map((text, i) => ({ id: i === 0 ? 'right' : `wrong${i}`, text }));
  /** Look at the picture, answer the spoken question. */
  const look = (word: string, ask: string, right: string, ...wrong: string[]): Question => ({
    id: qid(), say: ask, text: ask, art: find(word).art, options: texts(right, wrong), answer: 'right', after: right,
    wordId: find(word).id,
  });
  /** Someone speaks, pick the natural reply. */
  const reply = (ask: string, right: string, ...wrong: string[]): Question => ({
    id: qid(), say: ask, text: ask, options: texts(right, wrong), answer: 'right', after: right,
  });
  /** Fill the gap. Not read aloud until answered. */
  const gap = (text: string, right: string, ...wrong: string[]): Question => ({
    id: qid(), text, options: texts(right, wrong), answer: 'right', after: text.replace('___', right),
  });
  /** Hear a sentence, choose it in writing. */
  const write = (say: string, ...wrong: string[]): Question => ({ id: qid(), say, options: texts(say, wrong), answer: 'right', after: say });
  /** Which sentence is correct? */
  const correct = (right: string, ...wrong: string[]): Question => ({ id: qid(), ask: WHICH, options: texts(right, wrong), answer: 'right', after: right });
  return { words, hear, look, reply, gap, write, correct };
}
export const WHICH = 'Câu nào đúng?';

/** Questions from easy to hard: recognise, understand, produce. */
export const tiers = (...groups: [Question[], Question[], Question[]]): Question[] =>
  groups.flatMap((g, i) => g.map((q) => ({ ...q, tier: (i + 1) as Tier })));

/** English line with its Vietnamese meaning. */
export const L = (en: string, vi: string): Line => ({ en, vi });


type Mistake = [wrong: string, right: string, why: string];
/**
 * A grammar card. In the body, English inside [brackets] is spoken by the English voice and highlighted on screen;
 * a leading dash means an ending, spelled letter by letter: [-ing].
 * The check is a right sentence and two wrong ones, or a sentence with a ___ gap, the right word and two wrong ones.
 */
export interface Card { title: string; body: string; examples: Line[]; mistake?: Mistake; check?: string[] }
export const G = (title: string, body: string, examples: Line[], mistake?: Mistake, check?: string[]): Card => ({ title, body, examples, mistake, check });
