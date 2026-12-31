import type { Tier } from '../content/types';
import { shuffle } from '../lib/quiz';
import { STRONG, dayNumber, dueIds } from '../lib/memory';
import { isOpen, tierOf, type Profile } from '../lib/store';
import { rand, seeded } from './kit';
import { MATH_STATIONS, mathCourse, mathStation } from './courses';
import type { MathGame, MathStation, Problem, Rand } from './types';

export const memId = (id: string) => `m:${id}`;
const keyOf = (p: Problem) => p.ask + JSON.stringify(p.pic ?? '') + JSON.stringify(p.make ?? '');

/** What one visit has already asked: each problem once, and each story at most twice, however often its numbers change. */
export interface Seen { asked: Set<string>; stories: Map<string, number> }
export const newSeen = (): Seen => ({ asked: new Set(), stories: new Map() });
const storyOf = (p: Problem) => p.ask.replace(/[\d\u00a0,]+/g, '#');
const isStory = (p: Problem) => (p.ask.match(/\p{L}+/gu)?.length ?? 0) > 9;

/** Different problems from one station, every kind in turn. */
export function draw(s: MathStation, tier: Tier, n: number, fits: (p: Problem) => boolean = () => true, r: Rand = rand(), seen = newSeen()): Problem[] {
  const out: Problem[] = [];
  const kinds = r.mix(s.gens);
  for (let i = 0; out.length < n && i < n * 40; i++) {
    const p = kinds[i % kinds.length](r, tier);
    if (!fits(p) || seen.asked.has(keyOf(p))) continue;
    const told = seen.stories.get(storyOf(p)) ?? 0;
    // A station with few stories may tell one again, but only after looking for another.
    if (isStory(p) && told > 1 && i < n * 20) continue;
    seen.asked.add(keyOf(p)); seen.stories.set(storyOf(p), told + 1);
    out.push(p);
  }
  // A small station may run out of different problems before a long quiz is full.
  for (let i = 0; out.length < n && i < n * 40; i++) { const p = kinds[i % kinds.length](r, tier); if (fits(p)) out.push(p); }
  return out;
}

const small = (p: Problem) => !p.make && !!p.options && p.options.length > 2 && p.options.every((o) => o.pic || (o.text ?? '').length <= 9);
const FITS: Record<MathGame, (p: Problem) => boolean> = { bubbles: small, runner: (p) => small(p) && !p.pic, rocket: (p) => !!p.typed && !p.make && !p.pic, hands: (p) => !!p.make, memory: () => true };
const known = new Map<string, MathGame[]>();
/** Games a station can fill, found by trying its problems; the youngest never type. */
export function gamesOf(s: MathStation): MathGame[] {
  let list = known.get(s.id);
  if (!list) {
    const r = rand(seeded(7));
    const tries = s.gens.flatMap((g) => ([1, 2, 3] as Tier[]).map((t) => Array.from({ length: 6 }, () => g(r, t))));
    const can = (g: MathGame) => ([0, 1, 2]).every((t) => tries.filter((_, i) => i % 3 === t).flat().filter(FITS[g]).length > 2);
    const young = s.id.startsWith('m1');
    list = (s.games ?? (['hands', 'bubbles', 'memory', 'runner', 'rocket'] as const)).filter((g) => (g === 'memory' ? !!s.pairs : g === 'rocket' && young ? false : can(g)));
    known.set(s.id, list);
  }
  return list;
}
/** Two games a visit, moving on through the list each time. */
export function gamesFor(s: MathStation, plays: number): MathGame[] {
  const all = gamesOf(s);
  return all.length <= 2 ? all : [all[(plays * 2) % all.length], all[(plays * 2 + 1) % all.length]];
}
export const forGame = (s: MathStation, g: MathGame, tier: Tier, seen = newSeen()) => draw(s, tier, g === 'hands' ? 4 : 5, FITS[g], rand(), seen);
export const pairsFor = (s: MathStation, tier: Tier): [string, string][] => {
  const seen = new Set<string>();
  return s.pairs!(rand(), tier).filter(([a, b]) => { if (seen.has(a) || seen.has(b)) return false; seen.add(a); seen.add(b); return true; }).slice(0, s.id.startsWith('m1') ? 4 : 6);
};

/** The final quiz: a gentle start on the middle level. */
export function quizFor(s: MathStation, tier: Tier, seen = newSeen()): Problem[] {
  const some = (t: Tier, k: number) => draw(s, t, k, () => true, rand(), seen);
  const n = s.id.startsWith('m1') ? 6 : 8;
  // The hardest level is hard from the first question.
  return tier === 2 ? [...some(1, 2), ...some(2, n - 2)] : some(tier, n);
}

const done = (p: Profile) => MATH_STATIONS.filter((s) => p.stars[s.id]);
const dueStations = (p: Profile, today: number) => dueIds(p.mem, today).flatMap((id) => (id.startsWith('m:') ? mathStation(id.slice(2)) ?? [] : []));
const level = (p: Profile, s: MathStation) => Math.max(1, tierOf(p, s.id) - 1) as Tier;
/** One problem from up to three skills that are due again. */
export const warmupFor = (p: Profile, station: string, today = dayNumber()): Problem[] => dueStations(p, today).filter((s) => s.id !== station).slice(0, 3).flatMap((s) => draw(s, level(p, s), 1));

export const openMaths = (p: Profile) => mathCourse(p.maths).chapters.flatMap((ch) => ch.stations.filter((_, i, list) => isOpen(p, list, i)));
/** Eight problems: skills that are due first, then the ones practised longest ago. The station comes along so its memory can be updated. */
export function missionFor(p: Profile, today = dayNumber()): { problems: Problem[]; from: string[] } {
  const due = dueStations(p, today).slice(0, 6);
  // With little done so far, last year's stations fill the mission: known ground, and not eight times the same thing.
  const past = p.maths > 1 ? shuffle(mathCourse(p.maths - 1).chapters.flatMap((ch) => ch.stations)) : openMaths(p).slice(0, 2);
  const own = done(p).length > 3 ? done(p) : [...new Set([...done(p), ...past])].slice(0, 8);
  const rest = shuffle(own.filter((s) => !due.includes(s))).sort((a, b) => (p.mem[memId(a.id)]?.[2] ?? 0) - (p.mem[memId(b.id)]?.[2] ?? 0));
  const list = [...due, ...rest];
  const picks = Array.from({ length: 8 }, (_, i) => list[i % list.length]);
  const seen = newSeen();
  return { problems: picks.flatMap((s) => draw(s, level(p, s), 1, () => true, rand(), seen)), from: picks.map((s) => s.id) };
}

/** A mixed test over several stations, the later half one level up. */
export function testOf(stations: MathStation[], n: number): { problems: Problem[]; from: string[] } {
  const list = shuffle(stations);
  const seen = newSeen();
  const picks = Array.from({ length: n }, (_, i) => list[i % list.length]);
  return { problems: picks.map((s, i) => draw(s, i < n / 2 ? 1 : 2, 1, () => true, rand(), seen)[0]), from: picks.map((s) => s.id) };
}
export const isDue = (p: Profile, id: string, today = dayNumber()) => (p.mem[memId(id)]?.[1] ?? Infinity) <= today;
export const isStrong = (p: Profile, id: string) => (p.mem[memId(id)]?.[0] ?? 0) >= STRONG;
