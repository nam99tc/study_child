import type { Word } from '../content/types';
import { shuffle } from './quiz';

/** Words whose pictures or sentences could both be called right; an editor's list, so they never face each other. */
const CLASHES: string[][] = [
  ['where.next-to', 'where.between', 'where.behind'],
  ['weather-report.cloudy', 'weather-report.rainy', 'weather-report.stormy', 'weather-report.foggy'],
  ['weather-report.sunny', 'weather-report.rainbow'],
  ['past.ate', 'past.cooked', 'past.bought', 'past.saw'],
  ['s1-feelings.hungry', 's1-feelings.sad'],
  ['s1-feelings.hungry', 's1-feelings.happy'],
  ['animals.bird', 'animals.duck'],
  ['magic-e.dice', 'magic-e.cube'],
  ['shapes.square', 'shapes.rectangle'],
  ['shapes.circle', 'shapes.oval'],
  ['dinner-time.vegetables', 'dinner-time.potatoes'],
  ['dinner-time.vegetables', 'dinner-time.tomatoes'],
  ['dinner-time.vegetables', 'dinner-time.corn'],
  ['where-i-live.countryside', 'where-i-live.village'],
  ['where-i-live.town', 'where-i-live.village'],
  ['where-i-live.town', 'where-i-live.house', 'where-i-live.street'],
  ['where-i-live.city', 'where-i-live.flat'],
  ['looks.young', 'looks.short', 'looks.long-hair'],
  ...['tall', 'short', 'young', 'old', 'curly-hair'].map((x) => ['looks.short-hair', `looks.${x}`]),
  ['s1-transport.bike', 's1-transport.motorbike'],
];
/** Advice suits any illness, so it never faces an illness. */
const ADVICE = ['health.medicine', 'health.stay-in-bed', 'health.see-a-doctor'];

export const clash = (a: Word, b: Word) =>
  a.en === b.en || JSON.stringify(a.art) === JSON.stringify(b.art)
  || CLASHES.some((g) => g.includes(a.id) && g.includes(b.id))
  || (a.id.startsWith('health.') && b.id.startsWith('health.') && ADVICE.includes(a.id) !== ADVICE.includes(b.id));

/** Wrong options for a word, never one that could pass as right. */
export const wrongFor = (w: Word, pool: Word[], n: number): Word[] => shuffle(pool.filter((x) => x.id !== w.id && !clash(w, x))).slice(0, n);

/** Comparing words only mean something in a sentence: many animals are "bigger". */
export const needsSentence = (w: Word) => /^(compare|opposites)\./.test(w.id);
