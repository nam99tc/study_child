import { AGE5 } from './age5';
import { GRADE1 } from './grade1';
import { GRADE2 } from './grade2';
import { GRADE3 } from './grade3';
import { GRADE4 } from './grade4';
import { GRADE5 } from './grade5';
import { OLDER, toOlder } from '../lib/address';
import type { MathCourse } from './types';

export const MATHS: MathCourse[] = [AGE5, GRADE1, GRADE2, GRADE3, GRADE4, GRADE5].filter((c) => c.chapters.length)
  .map((c) => (c.id < OLDER ? c : { ...c, chapters: c.chapters.map((ch) => ({ ...ch, stations: ch.stations.map((s) => ({ ...s, story: toOlder(s.story), rescued: toOlder(s.rescued) })) })) }));
export const MATH_PRIZES = [
  { icon: 'trophy', name: 'Cúp vàng' }, { icon: 'crown', name: 'Vương miện' }, { icon: 'gem-stone', name: 'Kim cương' }, { icon: 'unicorn', name: 'Kì lân' }, { icon: 'rocket', name: 'Tên lửa' },
];
/** The same shape as the English courses, so one map serves both. */
export const MATH_VIEWS = MATHS.map((c) => ({ ...c, chapters: c.chapters.map((ch, n) => ({ id: `m${c.id}-${n}`, name: ch.name, icon: ch.stations[0].icon, prize: MATH_PRIZES[n].icon, prizeName: MATH_PRIZES[n].name, stations: ch.stations })) }));
export const MATH_STATIONS = MATHS.flatMap((c) => c.chapters.flatMap((ch) => ch.stations));
const byId = new Map(MATH_STATIONS.map((s) => [s.id, s]));
export const mathStation = (id: string) => byId.get(id);
export const mathCourse = (id: number) => MATH_VIEWS.find((c) => c.id === id) ?? MATH_VIEWS[0];
