import type { Card } from './kit';
import { CARDS_3B, dinnerTime, hobbies, outdoors } from './free-time';
import { CARDS_2B, breakTime, mayI, myRoom, mySchool } from './grade3';
import { CARDS_2C, countries, monthsBirthdays, schoolSubjects, seasons } from './grade4';
import { CARDS_3A, classroomActions, pets, shapes, whoseIsIt } from './grades1-3';
import { CARDS_1A, hello, lettersAToH, lettersIToP, lettersQToZ } from './letters';
import { CARDS_4, gettingAround, looks, myWeekend, whereILive } from './my-town';
import { CARDS_1B, clockTime, days, numbers11to20, numbersTo100 } from './numbers-time';
import { CARDS_2A, firstWords, magicE, soundsShChTh, vowelTeams } from './phonics';
import type { RawStation } from './types';

/** Stations written for the six-course programme. */
export const EXTRA: RawStation[] = [
  hello, lettersAToH, lettersIToP, lettersQToZ, numbers11to20, days, numbersTo100, clockTime,
  firstWords, soundsShChTh, magicE, vowelTeams, mySchool, mayI, breakTime, myRoom, schoolSubjects, countries, monthsBirthdays, seasons,
  classroomActions, shapes, whoseIsIt, pets, hobbies, outdoors, dinnerTime,
  myWeekend, whereILive, gettingAround, looks,
].map((make) => make());
export const NEW_CARDS: Record<string, Card[]> = { ...CARDS_1A, ...CARDS_1B, ...CARDS_2A, ...CARDS_2B, ...CARDS_2C, ...CARDS_3A, ...CARDS_3B, ...CARDS_4 };
