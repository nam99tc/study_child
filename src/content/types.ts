/** Exercise format: 1 = no reading, 2 = words and short sentences, 3 = sentences and grammar. */
export type StageId = 1 | 2 | 3;
/** 1 = age 5, then grades 1 to 5. */
export type CourseId = 1 | 2 | 3 | 4 | 5 | 6;
/** 1 = recognise, 2 = understand, 3 = produce. */
export type Tier = 1 | 2 | 3;
export type ScenePos = 'in' | 'on' | 'under' | 'next to' | 'behind' | 'between';

export type Art =
  | { k: 'icon'; name: string; badge?: string }
  | { k: 'splat'; color: string }
  | { k: 'count'; n: number }
  | { k: 'scene'; pos: ScenePos }
  | { k: 'doll' }
  | { k: 'jump' }
  | { k: 'letter'; ch: string; icon: string }
  | { k: 'number'; n: number }
  | { k: 'calendar'; label: string }
  | { k: 'clock'; h: number; m: number }
  | { k: 'shape'; shape: 'rectangle' | 'oval'; color: string }
  | { k: 'drawn'; name: string };

export interface Word {
  id: string;
  en: string;
  vi: string;
  art: Art;
  sentence: string;
}

export interface Option {
  id: string;
  text?: string;
  art?: Art;
}

export interface Question {
  id: string;
  /** Instruction in Vietnamese, for questions with no English prompt. */
  ask?: string;
  /** Spoken when the question opens; absent for gap-fill, so the voice cannot give it away. */
  say?: string;
  text?: string;
  art?: Art;
  options: Option[];
  answer: string;
  /** Full sentence spoken after a correct answer. */
  after: string;
  wordId?: string;
  tier?: Tier;
}

export interface Line {
  en: string;
  vi: string;
}

export interface GrammarStep {
  title: string;
  /** Vietnamese, with English in [brackets]. */
  body: string;
  examples: Line[];
  mistake?: { wrong: string; right: string; why: string };
  check?: Question;
}

export interface Reading {
  title: string;
  text: string[];
  vi: string;
  questions: Question[];
}

/** The last six are built automatically from a station's words. */
export type GameId = 'bubbles' | 'basket' | 'runner' | 'spell' | 'train' | 'reply'
  | 'memory' | 'missing' | 'truefalse' | 'letters' | 'gap' | 'type';

export interface Station {
  id: string;
  stage: StageId;
  title: string;
  titleVi: string;
  icon: string;
  story: string;
  rescued: string;
  words: Word[];
  phrases: Line[];
  grammar: GrammarStep[];
  games: [GameId, GameId];
  /** Words short enough to spell, for the spell game. */
  spell?: string[];
  train?: Line[];
  replies?: Question[];
  reading?: Reading;
  quiz: Question[];
}

/** A station as written in the stage files; its grammar lives in grammar.ts. */
export type RawStation = Omit<Station, 'grammar'>;
