import type { CourseId, StageId, Tier } from '../content/types';

/** Named dimensions sit next to the side they measure. */
export interface Fig { pts: [number, number][]; sides?: string[]; right?: number[]; lines?: { a: [number, number]; b: [number, number]; text?: string; dash?: boolean; at?: [number, number] }[]; names?: string[]; fill?: string; /** Smallest drawing width, so that lengths can be compared. */ size?: number; wide?: number }

/** Everything a maths picture can show; drawn in Pic.tsx. */
export type Pic =
  | { k: 'icon'; name: string; size?: number }
  /** Rows of things; `gone` of them, counted from the end, are crossed out. */
  | { k: 'things'; sets: { icon: string; n: number }[]; gone?: number; perRow?: number }
  /** Equal groups, one plate per group. */
  | { k: 'groups'; icon: string; groups: number; each: number }
  | { k: 'frame'; n: number; more?: number }
  | { k: 'blocks'; n: number }
  /** hops: jumps drawn above the line, from -> to. */
  | { k: 'line'; from: number; to: number; step: number; mark?: number; hops?: [number, number][]; hide?: number[] }
  | { k: 'big'; text: string }
  /** Written column calculation. */
  | { k: 'column'; a: number; b: number; op: '+' | '−' | '×'; result?: string }
  | { k: 'shape'; shape: Shape; color?: string; size?: number; turn?: number }
  | { k: 'fig'; fig: Fig }
  | { k: 'circle'; r?: string; d?: string; o?: boolean }
  | { k: 'box'; a: number; b: number; c: number; la?: string; lb?: string; lc?: string; cubes?: boolean }
  | { k: 'angle'; deg: number; label?: string }
  | { k: 'clock'; h: number; m: number }
  | { k: 'frac'; n: number; d: number; style?: 'pie' | 'bar' }
  /** n of d for two or more fractions, one bar under the other. */
  | { k: 'bars'; fracs: [number, number][] }
  /** Squares of a grid; `on` are coloured, listed as column,row. */
  | { k: 'grid'; cols: number; rows: number; on?: [number, number][]; w?: string; h?: string }
  | { k: 'scale'; left: string; right: string; tilt: -1 | 0 | 1; li?: string; ri?: string }
  | { k: 'money'; notes: number[] }
  /** Line-segment model for word problems: each row is made of equal parts plus an extra piece. */
  | { k: 'model'; rows: { name: string; parts: number; /** Inside each part. */ part?: string; /** Above the whole row, extra piece included. */ text?: string; extra?: string }[]; total?: string; diff?: string }
  | { k: 'chart'; type: 'icons' | 'columns'; icon?: string; unit?: number; items: { name: string; v: number }[] }
  | { k: 'pie'; items: { name: string; v: number }[] }
  /** A row of pictures or texts, with a box for the missing one. */
  | { k: 'row'; items: Cell[]; }
  | { k: 'ruler'; from: number; to: number; icon: string }
  | { k: 'road'; from: string; to: string; label?: string; icon: string; other?: string }
  | { k: 'place'; pos: Place; icon: string; base: string }
  /** Two pictures side by side, or one above the other for wide ones. */
  | { k: 'two'; a: Pic; b: Pic; la?: string; lb?: string; stack?: boolean };
export type Shape = 'square' | 'rect' | 'circle' | 'triangle' | 'quad' | 'trapezoid' | 'parallelogram' | 'rhombus' | 'pentagon' | 'hexagon' | 'star' | 'cube' | 'cuboid' | 'cylinder' | 'sphere' | 'oval';
export type Cell = { icon: string; size?: number } | { shape: Shape; color: string } | { text: string } | '?';
export type Place = 'on' | 'under' | 'left' | 'right' | 'front' | 'behind' | 'in';

export interface Opt { id: string; text?: string; pic?: Pic }

/** Things a child does with their hands instead of picking an answer. */
export type Make =
  /** Tap the pieces in the right order; `answer` is them joined by a space. */
  | { k: 'order'; items: string[]; answer: string[] }
  /** Take pieces until their values add up to the target. */
  | { k: 'collect'; target: number; pieces: { v: number; icon?: string }[]; unit: 'things' | 'money' }
  /** Colour exactly `need` cells. */
  | { k: 'paint'; cols: number; rows: number; need: number; box?: [number, number] }
  /** Turn the hands to a time; minutes move in steps. */
  | { k: 'clock'; h: number; m: number; step: 60 | 30 | 15 | 5 }
  /** Tap the right place on a number line; the pup waits at `start`. */
  | { k: 'line'; from: number; to: number; step: number; at: number; start?: number };

export interface Problem {
  /** Vietnamese, with numbers and signs as written in school books; read aloud as is. */
  ask: string;
  pic?: Pic;
  /** For a choice, the id of the right option. */
  answer: string;
  options?: Opt[];
  /** The answer is a number that can be typed; options must be there as well. */
  typed?: boolean;
  /** Written after the box when typing, such as "cm". */
  unit?: string;
  make?: Make;
  /** One or two short sentences: how to get there. Shown after a slip and after the answer. */
  why: string;
}

export interface Rand {
  int: (from: number, to: number) => number;
  pick: <T>(a: readonly T[]) => T;
  mix: <T>(a: readonly T[]) => T[];
  yes: (chance?: number) => boolean;
}
/** Makes one problem of a level: 1 is the plain skill, 2 bigger or mixed, 3 the hardest that still fits the grade. */
export type Gen = (r: Rand, tier: Tier) => Problem;

export interface Card { title: string; body: string; pic?: Pic; /** A quicker way than the usual one, and only that; needs `because`. */ trick?: boolean; /** Set on the card that shows `because`. */ why?: boolean; /** Why the tip works: its own card, right after the tip. */ because?: { body: string; pic?: Pic }; /** Which kind of problem to try right after; default is its own place in the list. */ gen?: number }
export type MathGame = 'bubbles' | 'runner' | 'memory' | 'rocket' | 'hands';
export interface MathStation {
  id: string;
  title: string;
  /** One short line under the title, such as "7 + 5 = ?". */
  sub: string;
  icon: string;
  /** Who needs help, one or two sentences. */
  story: string;
  rescued: string;
  cards: Card[];
  gens: Gen[];
  /** Matching pairs for the card game, for one level: at least 6 with different sides. */
  pairs?: (r: Rand, tier: Tier) => [string, string][];
  games?: MathGame[];
}
export interface MathCourse { id: CourseId; name: string; age: string; icon: string; scene: StageId; chapters: { name: string; stations: MathStation[] }[] }
