/** Finds and loads lesson content; every chapter is a file of its own, fetched when it is needed. */
import index from './index.json';
import { seeded, rand } from '../math/kit';
import type { Ref } from './state';
import type { Chapter, Ex, Grade, Kind, Lesson, Level, SubjectId } from './types';

const files = import.meta.glob<{ default: Chapter }>('./content/*.ts');
const got = new Map<string, Promise<Chapter>>();

export const SUBJECTS: Record<SubjectId, { name: string; short: string }> = {
  T: { name: 'Toán', short: 'Toán' }, L: { name: 'Vật lí', short: 'Lí' }, H: { name: 'Hóa học', short: 'Hóa' }, S: { name: 'Sinh học', short: 'Sinh' }, A: { name: 'Tiếng Anh', short: 'Anh' },
};
/** Light list of everything, made by scripts/thcs-index.ts. */
export interface Card { id: string; title: string; extra?: boolean; kinds: { id: string; name: string; lv: Level[]; extra?: boolean }[] }
export interface Shelf { id: string; name: string; lessons: Card[] }
export const SHELVES = index as unknown as Shelf[];
export const shelvesOf = (s: SubjectId, g: Grade) => SHELVES.filter((c) => c.id.startsWith(`${s}${g}.`));

const cards = new Map(SHELVES.flatMap((c) => c.lessons.map((l) => [l.id, l] as const)));
const kinds = new Map(SHELVES.flatMap((c) => c.lessons.flatMap((l) => l.kinds.map((k) => [k.id, { ...k, lesson: l }] as const))));
export const cardOf = (lesson: string) => cards.get(lesson);
export const kindCard = (kind: string) => kinds.get(kind);
export const lessonOfKind = (kind: string) => kind.replace(/[a-z]+$/, '');
export const chapterOf = (id: string) => id.split('.').slice(0, 2).join('.');

export function chapter(id: string): Promise<Chapter> {
  let p = got.get(id);
  if (!p) {
    const load = files[`./content/${id}.ts`];
    p = load ? load().then((m) => m.default) : Promise.reject(new Error(`no chapter ${id}`));
    // A failed download may be tried again.
    p.catch(() => got.delete(id));
    got.set(id, p);
  }
  return p;
}
export const lesson = async (id: string): Promise<Lesson> => { const l = (await chapter(chapterOf(id))).lessons.find((x) => x.id === id); if (!l) throw new Error(`no lesson ${id}`); return l; };
export const kindOf = async (id: string): Promise<Kind> => { const k = (await lesson(lessonOfKind(id))).kinds.find((x) => x.id === id); if (!k) throw new Error(`no kind ${id}`); return k; };

/** The same reference always gives the same exercise. */
export function make(k: Kind, lv: Level, seed: number): Ex {
  const list = k.bank?.filter((x) => x.lv === lv) ?? [];
  if (list.length && (!k.gen || seed < 1000)) return list[seed % list.length];
  return k.gen!(rand(seeded(seed)), lv);
}
/** Banks are walked through in order from a remembered place; generators get a fresh seed. */
export function draw(k: Kind, lv: Level, turn: Record<string, number>): Ref {
  const n = k.bank?.filter((x) => x.lv === lv).length ?? 0;
  const at = turn[`${k.id}${lv}`] ?? 0;
  turn[`${k.id}${lv}`] = at + 1;
  // A kind with both kinds of question takes turns.
  if (n && (!k.gen || (at % 2 === 0 && at / 2 < n))) return [k.id, lv, (k.gen ? at / 2 : at) % n];
  return [k.id, lv, 1000 + Math.floor(Math.random() * 2e9)];
}
export interface Task { ref: Ref; kind: Kind; ex: Ex }
export const task = async (ref: Ref): Promise<Task> => { const kind = await kindOf(ref[0]); return { ref, kind, ex: make(kind, ref[1], ref[2]) }; };
/** Order of options, tiles and columns, always the same for the same exercise. */
export const mixed = <T,>(list: T[], ref: Ref, salt = 0): T[] => rand(seeded(ref[2] * 31 + ref[1] + salt + 7)).mix(list);

/** `count` exercises spread over the kinds; level 0 mixes the levels from easy to hard. */
export async function plan(ids: string[], level: Level | 0, count: number, turn: Record<string, number>): Promise<Task[]> {
  const list = (await Promise.all(ids.map((id) => kindOf(id).catch(() => null)))).filter((k): k is Kind => !!k);
  const pairs = list.flatMap((kind) => kind.lv.filter((l) => !level || l === level).map((lv) => ({ kind, lv })));
  // Nothing at this level: take the nearest one below or above rather than an empty round.
  const from = pairs.length ? pairs : list.map((kind) => ({ kind, lv: kind.lv.reduce((a, b) => (Math.abs(b - (level || 1)) < Math.abs(a - (level || 1)) ? b : a)) }));
  if (!from.length) return [];
  const deck = rand().mix(from).sort((a, b) => (turn[`${a.kind.id}${a.lv}`] ?? 0) - (turn[`${b.kind.id}${b.lv}`] ?? 0));
  const out: Task[] = []; const seen = new Set<string>();
  for (let i = 0; out.length < count && i < count * 6 + 20; i++) {
    const { kind, lv } = deck[i % deck.length];
    const ref = draw(kind, lv, turn); const ex = make(kind, lv, ref[2]);
    const id = ex.ask + (ex.fig ?? '') + JSON.stringify(ex.field);
    if (seen.has(id)) continue;
    seen.add(id); out.push({ ref, kind, ex });
  }
  return level ? out : out.sort((a, b) => a.ref[1] - b.ref[1]);
}
