import type { Tier } from '../content/types';
import { shuffle } from '../lib/quiz';
import { STRONG, dayNumber, dueIds } from '../lib/memory';
import { isOpen, tierOf, type Profile } from '../lib/store';
import { rand, seeded } from './kit';
import { MATH_STATIONS, mathCourse, mathStation } from './courses';
import type { MathGame, MathStation, Problem, Rand } from './types';

export const memId = (id: string) => `m:${id}`;
const keyOf = (p: Problem) => p.ask + JSON.stringify(p.pic ?? '') + JSON.stringify(p.make ?? '');

/** Different problems from one station, every kind in turn. */
export function draw(s: MathStation, tier: Tier, n: number, fits: (p: Problem) => boolean = () => true, r: Rand = rand()): Problem[] {
  const out: Problem[] = [];
  const seen = new Set<string>();
  const kinds = r.mix(s.gens);
  for (let i = 0; out.length < n && i < n * 40; i++) {
    const p = kinds[i % kinds.length](r, tier);
    if (!fits(p) || seen.has(keyOf(p))) continue;
    seen.add(keyOf(p));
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
export const forGame = (s: MathStation, g: MathGame, tier: Tier) => draw(s, tier, g === 'hands' ? 4 : 5, FITS[g]);
export const pairsFor = (s: MathStation, tier: Tier): [string, string][] => {
  const seen = new Set<string>();
  return s.pairs!(rand(), tier).filter(([a, b]) => { if (seen.has(a) || seen.has(b)) return false; seen.add(a); seen.add(b); return true; }).slice(0, s.id.startsWith('m1') ? 4 : 6);
};

/** The final quiz: a gentle start, then this level. */
export function quizFor(s: MathStation, tier: Tier): Problem[] {
  const n = s.id.startsWith('m1') ? 6 : 8;
  if (tier === 1) return draw(s, 1, n);
  return [...draw(s, (tier - 1) as Tier, 2), ...draw(s, tier, n - 2)];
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
  const own = done(p).length ? done(p) : openMaths(p).slice(0, 1);
  const rest = shuffle(own.filter((s) => !due.includes(s))).sort((a, b) => (p.mem[memId(a.id)]?.[2] ?? 0) - (p.mem[memId(b.id)]?.[2] ?? 0));
  const list = [...due, ...rest];
  const picks = Array.from({ length: 8 }, (_, i) => list[i % list.length]);
  return { problems: picks.flatMap((s) => draw(s, level(p, s), 1)), from: picks.map((s) => s.id) };
}

/** A mixed test over several stations, the later half one level up. */
export function testOf(stations: MathStation[], n: number): Problem[] {
  const list = shuffle(stations);
  return Array.from({ length: n }, (_, i) => draw(list[i % list.length], i < n / 2 ? 1 : 2, 1)[0]);
}
export const isDue = (p: Profile, id: string, today = dayNumber()) => (p.mem[memId(id)]?.[1] ?? Infinity) <= today;
export const isStrong = (p: Profile, id: string) => (p.mem[memId(id)]?.[0] ?? 0) >= STRONG;
