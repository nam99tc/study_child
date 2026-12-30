import { existsSync, statSync } from 'node:fs';
import { expect, it } from 'vitest';
import icons from '../art/icons.json';
import { audioName } from '../lib/audio-name';
import { allSpeech } from './speech';
import { STATIONS, UNPLACED } from './stations';
import { validateStations } from './validate';

it('has sound data, and every written station is in a course', () => {
  expect(UNPLACED).toEqual([]);
  expect(validateStations(STATIONS, (n) => n in icons)).toEqual([]);
});

it('catches a question with no right answer', () => {
  const broken = structuredClone(STATIONS);
  broken[0].quiz[0].answer = 'nope';
  expect(validateStations(broken, () => true)).toEqual([`${broken[0].quiz[0].id}: needs exactly one answer`]);
});

it('has a real audio file for every spoken line, with no name clashes', () => {
  const { en, vi } = allSpeech();
  const names = [...en.map((t) => audioName('en', t)), ...vi.map((t) => audioName('vi', t))];
  expect(new Set(names).size).toBe(names.length);
  const missing = names.filter((n) => !existsSync(`public/audio/${n}`) || statSync(`public/audio/${n}`).size < 1000);
  expect(missing).toEqual([]);
});

it('keeps he, she and they apart in Vietnamese', () => {
  const wrong: string[] = [];
  for (const s of STATIONS) for (const l of [...s.phrases, ...(s.train ?? []), ...s.grammar.flatMap((g) => g.examples)]) {
    const has = (en: RegExp, vi: RegExp) => { if (en.test(l.en) && !vi.test(l.vi)) wrong.push(`${s.id}: ${l.en} = ${l.vi}`); };
    has(/\bshe\b/i, /(cô|chị) ấy/i);
    has(/\bhe\b/i, /(anh|ông) ấy/i);
    has(/\bthey\b(?!'re (paints|socks))(?! are\.)/i, /(^|\s)họ(?=[\s.,?!]|$)/i);
    if (/(bạn|chú|cậu) ấy/i.test(l.vi)) wrong.push(`${s.id}: ${l.vi}`);
  }
  expect(wrong).toEqual([]);
});
