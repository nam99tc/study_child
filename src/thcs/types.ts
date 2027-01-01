import type { Rand } from '../math/types';
export type { Rand };

/** Nhận biết, thông hiểu, vận dụng, vận dụng cao. */
export type Level = 1 | 2 | 3 | 4;
export const LEVELS: Record<Level, string> = { 1: 'Nhận biết', 2: 'Thông hiểu', 3: 'Vận dụng', 4: 'Vận dụng cao' };
/** Toán, vật Lí, Hóa, Sinh, tiếng Anh. */
export type SubjectId = 'T' | 'L' | 'H' | 'S' | 'A';
export type Grade = 6 | 7 | 8 | 9;

/**
 * Text everywhere: plain Vietnamese with **bold**, $maths$ in LaTeX (KaTeX, with \ce{} for chemistry) and "\n" for a new line.
 * Inside $ $ a decimal comma is written as is: $3,5$; separate a list with ";": $(1; 2)$.
 */
export type Rich = string;
/** An <svg> made with the helpers in fig/. */
export type Svg = string;

/** One box to fill in. A number accepts 3,5 = 3.5 = 7/2 = 35.10^-1; "expr" accepts every equivalent expression; "text" the listed spellings; "chem" a chemical formula, capital letters matter (H2SO4 = H₂SO₄). */
export interface Blank {
  label?: Rich;
  answer: number | string;
  type?: 'num' | 'expr' | 'text' | 'chem';
  /** Other right spellings, for text. */
  accept?: string[];
  /** Commas are what is being asked, so a missing one is a mistake. */
  strict?: true;
  /** Allowed distance, for measured or rounded numbers. */
  tol?: number;
  unit?: string;
  /** What an equivalent answer must look like: a reduced fraction, a product, or no brackets left. */
  form?: 'lowest' | 'product' | 'expanded';
}

export type Field =
  /** The first option is the right one; they are shuffled, or shown in the order of `show` (all the same texts), such as Có, Không. */
  | { k: 'choice'; options: Rich[]; show?: Rich[] }
  /** Every right one must be ticked. */
  | { k: 'multi'; right: Rich[]; wrong: Rich[] }
  /** Usually four statements about one situation. The third part says why. */
  | { k: 'tf'; items: [text: Rich, right: boolean, why: Rich][] }
  | { k: 'blanks'; items: Blank[] }
  /** Roots and other sets of numbers, in any order; [] means there is none. */
  | { k: 'set'; answer: (number | string)[]; label?: Rich }
  /** Listed in the right order. `deps[i]` are the steps that must come before step i; without it only one order is right. */
  | { k: 'order'; items: Rich[]; deps?: number[][] }
  | { k: 'match'; pairs: [Rich, Rich][] }
  /** Cannot be marked by a machine: the student compares with these points. */
  | { k: 'self'; points: Rich[] };

export interface Ex {
  ask: Rich;
  fig?: Svg;
  /** Longer text shared by several questions. */
  passage?: Rich;
  /** English lines played on demand, never shown before the answer. */
  listen?: string[];
  field: Field;
  /** The full solution, one line a step, each with its reason. */
  steps: Rich[];
  /** What to say about a mistake worth naming: wrong answer -> remark. */
  slips?: Record<string, Rich>;
}
export interface Kind {
  /** Lesson id and a letter: "T9.3.02b". Never reuse an id for something else. */
  id: string;
  name: string;
  /** Beyond the class programme: practised, never in a mixed test. */
  extra?: boolean;
  /** Levels it can make. */
  lv: Level[];
  /** Fresh numbers each time. */
  gen?: (r: Rand, lv: Level) => Ex;
  /** Written by hand. */
  bank?: (Ex & { lv: Level })[];
}

export type Block = Rich | { table: Rich[][]; /** The first row is a heading unless false. */ head?: false } | { fig: Svg; cap?: Rich } | { list: Rich[] };
export interface Formula { name: string; tex: string; /** When it may be used, and what the letters mean. */ when?: Rich; /** Other names people search for. */ keys?: string[] }
export interface Word { en: string; ipa: string; pos: string; vi: string; ex: string; exVi: string }

export interface Lesson {
  /** "T9.3.02": subject, class, chapter, lesson. */
  id: string;
  title: string;
  /** One line: what it is good for. */
  use?: Rich;
  /** The heart of the lesson, to be skimmed on one screen. */
  core: Block[];
  formulas?: Formula[];
  words?: Word[];
  /** Why it is true. */
  why?: Rich[];
  example?: { ask: Rich; fig?: Svg; steps: Rich[] };
  mistakes?: Rich[];
  /** Only a way that is really faster; with the reason and the condition. */
  trick?: { name: string; body: Rich; because: Rich; when: Rich }[];
  need?: string[];
  /** Beyond the required curriculum. */
  extra?: boolean;
  kinds: Kind[];
}
export interface Chapter { id: string; name: string; lessons: Lesson[] }
