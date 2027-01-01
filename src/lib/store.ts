import { PLAN } from '../content/courses';
import type { CourseId, StageId, Tier } from '../content/types';
import { parseThcs, type Thcs } from '../thcs/state';
import { dayNumber, parseMem, remember, type Mem } from './memory';

export type PupId = 'bim' | 'mo' | 'tia' | 'dau' | 'bo' | 'cam';
export const PUP_IDS: PupId[] = ['bim', 'mo', 'tia', 'dau', 'bo', 'cam'];

export interface Profile {
  id: string;
  name: string;
  pup: PupId;
  course: CourseId;
  /** Class in Maths; children may be further on in one subject than in the other. */
  maths: CourseId;
  /** Follows from the course; kept because versions before 2.2 refuse a save without it. */
  stage: StageId;
  stars: Record<string, number>;
  /** Word, question or sentence id -> how well it is remembered and when it is due. */
  mem: Record<string, Mem>;
  /** Station id -> highest level passed: 0 to 3. */
  tiers: Record<string, number>;
  /** Test id -> best result in percent. */
  checks: Record<string, number>;
  /** Station id -> times finished; decides the next mix of games. */
  plays: Record<string, number>;
  /** Game id -> times opened; the long spoken instructions stop after two. */
  seen: Record<string, number>;
  /** Question id -> times asked in a final quiz, so new ones come first. */
  asked: Record<string, number>;
  /** Quick-maths trick id -> most right answers in one round. */
  records: Record<string, number>;
  /** The pup base: bones paid for each thing, and where it stands in the yard, in percent. */
  base: Base;
  /** Days with a finished daily mission, as YYYY-MM-DD. */
  days: string[];
  /** Opened chapter gifts, as "c<course>-<chapter>"; older ones as "stage-chapter". */
  gifts: string[];
  /** Where the child stopped in an unfinished station. */
  resume: { id: string; at: number } | null;
  /** Classes 6 to 9; a profile that has it opens there. */
  thcs?: Thcs;
}
export interface Base { paid: Record<string, number>; put: Record<string, [number, number]>; scene: 1 | 2 | 3 }
export const emptyBase = (): Base => ({ paid: {}, put: {}, scene: 1 });
export interface Data { version: 1; music: boolean; profiles: Profile[] }

const sceneOf = (course: CourseId) => PLAN[course - 1].scene;
export const MAX_PROFILES = 8;
export const KEY = 'puppy-english';
export const BACKUP_KEY = 'puppy-english.broken';
export const emptyData = (): Data => ({ version: 1, music: true, profiles: [] });

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function counts(v: unknown, max: number): Record<string, number> | null {
  if (!isObject(v)) return null;
  const ok = Object.values(v).every((n) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max);
  return ok ? (v as Record<string, number>) : null;
}

/** A damaged base is mended, never a reason to refuse the child's progress. */
function parseBase(v: unknown): Base {
  if (!isObject(v)) return emptyBase();
  const inYard = (x: unknown): x is [number, number] => Array.isArray(x) && x.length === 2 && x.every((n) => Number.isInteger(n) && n >= 0 && n <= 100);
  const put = isObject(v.put) ? Object.fromEntries(Object.entries(v.put).filter((e): e is [string, [number, number]] => inYard(e[1]))) : {};
  return { paid: counts(v.paid, 999) ?? {}, put, scene: v.scene === 2 || v.scene === 3 ? v.scene : 1 };
}

/** Strict parse: null for anything that is not our data. */
export function parseData(raw: string): Data | null {
  let v: unknown;
  try { v = JSON.parse(raw); } catch { return null; }
  if (!isObject(v) || v.version !== 1 || !Array.isArray(v.profiles) || v.profiles.length > MAX_PROFILES) return null;
  const profiles: Profile[] = [];
  const strings = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
  for (const p of v.profiles as unknown[]) {
    if (!isObject(p)) return null;
    const stars = counts(p.stars, 3);
    // Up to version 2.1 a missed item only had a counter.
    const weak = counts(p.weak ?? {}, 9);
    const today = dayNumber();
    const mem = { ...Object.fromEntries(Object.entries(weak ?? {}).map(([id, n]): [string, Mem] => [id, [1, today, today - 1, n]])), ...parseMem(p.mem) };
    const course = ([1, 2, 3, 4, 5, 6] as CourseId[]).find((c) => c === p.course) ?? ([1, 3, 5] as CourseId[])[(p.stage as number) - 1];
    const maths = ([1, 2, 3, 4, 5, 6] as CourseId[]).find((c) => c === p.maths) ?? course;
    // Added in the second release, so older saves do not have them.
    const plays = counts(p.plays ?? {}, 99999);
    const seen = counts(p.seen ?? {}, 99999);
    const asked = counts(p.asked ?? {}, 99999) ?? {};
    const thcs = parseThcs(p.thcs);
    const r = p.resume;
    const resume = isObject(r) && typeof r.id === 'string' && Number.isInteger(r.at) ? { id: r.id, at: r.at as number } : null;
    if (typeof p.id !== 'string' || typeof p.name !== 'string' || !stars || !weak || !plays || !seen) return null;
    if (!PUP_IDS.includes(p.pup as PupId) || ![1, 2, 3].includes(p.stage as number)) return null;
    profiles.push({ id: p.id, name: p.name.slice(0, 14), pup: p.pup as PupId, course, maths, stage: sceneOf(course), stars, mem, tiers: counts(p.tiers ?? {}, 3) ?? {}, checks: counts(p.checks ?? {}, 100) ?? {}, plays, seen, asked, records: counts(p.records ?? {}, 999) ?? {}, base: parseBase(p.base), days: strings(p.days), gifts: strings(p.gifts), resume, ...(thcs ? { thcs } : {}) });
  }
  if (new Set(profiles.map((p) => p.id)).size !== profiles.length) return null;
  return { version: 1, music: v.music !== false, profiles };
}

export function load(storage: () => Storage): Data {
  try {
    const raw = storage().getItem(KEY);
    if (raw === null) return emptyData();
    const data = parseData(raw);
    if (data) return data;
    storage().setItem(BACKUP_KEY, raw);
  } catch { /* storage blocked: play on without saving */ }
  return emptyData();
}

export function save(storage: () => Storage, data: Data): boolean {
  try { storage().setItem(KEY, JSON.stringify(data)); return true; } catch { return false; }
}

export function addProfile(d: Data, p: Pick<Profile, 'name' | 'pup' | 'course' | 'thcs'>, id: string): Data {
  if (d.profiles.length >= MAX_PROFILES) return d;
  return { ...d, profiles: [...d.profiles, { ...p, maths: p.course, name: p.name.trim().slice(0, 14), id, stage: sceneOf(p.course), stars: {}, mem: {}, tiers: {}, checks: {}, plays: {}, seen: {}, asked: {}, records: {}, base: emptyBase(), days: [], gifts: [], resume: null }] };
}

const change = (d: Data, id: string, f: (p: Profile) => Profile): Data =>
  ({ ...d, profiles: d.profiles.map((p) => (p.id === id ? f(p) : p)) });

export const removeProfile = (d: Data, id: string): Data => ({ ...d, profiles: d.profiles.filter((p) => p.id !== id) });
export const setCourse = (d: Data, id: string, course: CourseId) => change(d, id, (p) => ({ ...p, course, stage: sceneOf(course) }));
export const setMaths = (d: Data, id: string, maths: CourseId) => change(d, id, (p) => ({ ...p, maths }));
export const finishStation = (d: Data, id: string, station: string, stars: number, tier: Tier = 1, questions: string[] = []) =>
  change(d, id, (p) => ({
    ...p, resume: null,
    stars: { ...p.stars, [station]: Math.max(p.stars[station] ?? 0, stars) },
    plays: { ...p.plays, [station]: (p.plays[station] ?? 0) + 1 },
    tiers: { ...p.tiers, [station]: Math.max(passed(p, station), stars === 3 ? tier : 0) },
    asked: { ...p.asked, ...Object.fromEntries(questions.map((q) => [q, (p.asked[q] ?? 0) + 1])) },
  }));
export const setResume = (d: Data, id: string, resume: Profile['resume']) => change(d, id, (p) => ({ ...p, resume }));
export const sawGame = (d: Data, id: string, game: string) => change(d, id, (p) => ({ ...p, seen: { ...p.seen, [game]: (p.seen[game] ?? 0) + 1 } }));
export const setRecord = (d: Data, id: string, trick: string, n: number) => change(d, id, (p) => ({ ...p, records: { ...p.records, [trick]: Math.max(p.records[trick] ?? 0, n) } }));
export const buy = (d: Data, id: string, item: string, price: number) => change(d, id, (p) => (item in p.base.paid ? p : { ...p, base: { ...p.base, paid: { ...p.base.paid, [item]: price } } }));
/** Without a place the thing goes back on its shelf. */
export const place = (d: Data, id: string, item: string, at?: [number, number]) => change(d, id, (p) => {
  const { [item]: _, ...rest } = p.base.put;
  return { ...p, base: { ...p.base, put: at ? { ...rest, [item]: at } : rest } };
});
export const setScene = (d: Data, id: string, scene: Base['scene']) => change(d, id, (p) => ({ ...p, base: { ...p.base, scene } }));
export const stampDay = (d: Data, id: string, day: string) => change(d, id, (p) => (p.days.includes(day) ? p : { ...p, days: [...p.days, day] }));
export const openGift = (d: Data, id: string, gift: string) => change(d, id, (p) => (p.gifts.includes(gift) ? p : { ...p, gifts: [...p.gifts, gift] }));

export const markWord = (d: Data, id: string, item: string, correct: boolean, today = dayNumber()) =>
  change(d, id, (p) => {
    // Words are always followed up; a whole question or sentence only once it has been missed.
    if (correct && !p.mem[item] && /^line:|\.[qg]\d+$/.test(item)) return p;
    return { ...p, mem: { ...p.mem, [item]: remember(p.mem[item], correct, today) } };
  });
export const markCheck = (d: Data, id: string, check: string, percent: number) =>
  change(d, id, (p) => ({ ...p, checks: { ...p.checks, [check]: Math.max(p.checks[check] ?? 0, percent) } }));

/** Highest level passed. Stations finished before levels existed count as level 1. */
export const passed = (p: Profile, station: string) => p.tiers[station] ?? (p.stars[station] ? 1 : 0);
export const tierOf = (p: Profile, station: string) => Math.min(3, passed(p, station) + 1) as Tier;

/** The map lets children enter any station; the daily mission and free play draw only from these, the ones they have reached. */
export const isOpen = (p: Profile, chapter: { id: string }[], index: number) =>
  index === 0 || (p.stars[chapter[index].id] ?? 0) > 0 || (p.stars[chapter[index - 1].id] ?? 0) > 0;

export const setThcs = (d: Data, id: string, f: (t: Thcs | undefined) => Thcs | undefined) => change(d, id, (p) => { const { thcs, ...rest } = p; const next = f(thcs); return next ? { ...rest, thcs: next } : rest; });
