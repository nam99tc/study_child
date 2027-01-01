/** What is remembered of a student in classes 6-9. Kept small and free of lesson content: the primary part loads this file too. */
import { parseMem, type Mem } from '../lib/memory';
import type { Grade, Level, SubjectId } from './types';

/** One exercise that can be made again: kind, level, seed. */
export type Ref = [kind: string, lv: Level, seed: number];
export interface Wrong { ref: Ref; mine: string[]; day: number; /** Days on which a similar one went right. */ ok: number[] }
export interface ExamDone { on: string; day: number; right: number; total: number }
export interface Thcs {
  v: 1;
  grade: Grade;
  subject: SubjectId;
  dark: boolean;
  /** Go on by itself after a right answer. */
  quick: boolean;
  /** Kind id -> memory. */
  mem: Record<string, Mem>;
  /** Kind id -> right first time, answered. */
  tally: Record<string, [number, number]>;
  wrong: Wrong[];
  last: { lesson: string; level: Level | 0; count: number } | null;
  exams: ExamDone[];
  /** Kind id -> next question of a hand-written bank, so that they do not repeat. */
  turn: Record<string, number>;
}
export const newThcs = (grade: Grade = 6): Thcs => ({ v: 1, grade, subject: 'T', dark: false, quick: false, mem: {}, tally: {}, wrong: [], last: null, exams: [], turn: {} });

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const nat = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const isRef = (v: unknown): v is Ref => Array.isArray(v) && v.length === 3 && typeof v[0] === 'string' && [1, 2, 3, 4].includes(v[1]) && nat(v[2]);

/** Damaged parts are dropped one by one; the rest is kept. */
export function parseThcs(v: unknown): Thcs | undefined {
  if (!isObject(v)) return undefined;
  const base = newThcs(([6, 7, 8, 9] as Grade[]).find((g) => g === v.grade));
  const list = (x: unknown) => (Array.isArray(x) ? x : []);
  const last = isObject(v.last) && typeof v.last.lesson === 'string' && [0, 1, 2, 3, 4].includes(v.last.level as number) && nat(v.last.count) ? v.last as unknown as Thcs['last'] : null;
  return {
    ...base, subject: (['T', 'L', 'H', 'S', 'A'] as SubjectId[]).find((s) => s === v.subject) ?? 'T', dark: v.dark === true, quick: v.quick === true, last,
    mem: parseMem(v.mem),
    tally: isObject(v.tally) ? Object.fromEntries(Object.entries(v.tally).filter((e): e is [string, [number, number]] => Array.isArray(e[1]) && e[1].length === 2 && e[1].every(nat))) : {},
    turn: isObject(v.turn) ? Object.fromEntries(Object.entries(v.turn).filter((e): e is [string, number] => nat(e[1]))) : {},
    wrong: list(v.wrong).filter((w): w is Wrong => isObject(w) && isRef(w.ref) && nat(w.day) && Array.isArray(w.mine) && w.mine.every((x) => typeof x === 'string') && Array.isArray(w.ok) && w.ok.every(nat)).slice(0, WRONG_MAX),
    exams: list(v.exams).filter((e): e is ExamDone => isObject(e) && typeof e.on === 'string' && nat(e.day) && nat(e.right) && nat(e.total)).slice(-60),
  };
}
export const WRONG_MAX = 200;
