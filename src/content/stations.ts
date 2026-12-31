import { PLAN, PRIZES } from './courses';
import { EXTRA } from './extra';
import { grammarOf } from './grammar';
import { STAGE1 } from './stage1';
import { STAGE2 } from './stage2';
import { STAGE3 } from './stage3';
import type { CourseId, Station } from './types';
import { OLDER, toOlder } from '../lib/address';

const written = new Map([...STAGE1, ...STAGE2, ...STAGE3, ...EXTRA].map((s) => [s.id, s]));
/** Grammar questions join the station's pool, so they come back in later quizzes and reviews. */
const station = (id: string): Station[] => {
  const s = written.get(id);
  if (!s) return [];
  const grammar = grammarOf(id);
  return [{ ...s, grammar, quiz: [...s.quiz, ...grammar.flatMap((g) => g.check ?? [])] }];
};

/** Courses with the stations that exist so far. */
export const COURSES = PLAN.map((c) => ({
  ...c,
  chapters: c.chapters.map((ch, n) => {
    const stations = ch.ids.flatMap(station).map((s) => (c.id < OLDER ? s : { ...s, story: toOlder(s.story), rescued: toOlder(s.rescued) }));
    return { id: `c${c.id}-${n}`, name: ch.name, icon: stations[0]?.icon ?? '', prize: PRIZES[n].icon, prizeName: PRIZES[n].name, stations };
  }).filter((ch) => ch.stations.length),
}));
export type CourseView = (typeof COURSES)[number];
export type ChapterView = CourseView['chapters'][number];

/** What the words mean, for children who can not read yet: the app says it aloud. */
export const MEANING = new Map(COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.stations)).filter((s) => s.stage === 1).flatMap((s) => s.words.map((w) => [w.id, w.vi] as const)));

/** Every station in teaching order. */
export const STATIONS: Station[] = COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.stations));
/** Written but missing from the plan; must stay empty. */
export const UNPLACED = [...written.keys()].filter((id) => !STATIONS.some((s) => s.id === id));

export const courseOf = (id: CourseId) => COURSES[id - 1];
export const stationById = (id: string) => STATIONS.find((s) => s.id === id);
