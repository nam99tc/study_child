import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import icons from '../art/icons.json';
import { audioName } from '../lib/audio-name';
import { TIERS, evaluate, mathFaults, mathIcons, mathSpeech, problemFaults } from './check';
import { MATHS, MATH_STATIONS } from './courses';
import { choose, rand, seeded } from './kit';
import { forGame, gamesOf, quizFor, testOf } from './lesson';
import { clips } from './voice';

it('makes only sound problems, in every station and level', () => { expect(mathFaults()).toEqual([]); }, 900_000);

it('notices a wrong sum, a second right answer and a bad explanation', () => {
  expect(problemFaults(choose('7 + 5 = ?', '13', ['12'], 'Gộp lại.')).join()).toContain('is not 13');
  expect(problemFaults(choose('1/2 + 1/4 = ?', '3/4', ['6/8'], 'Quy đồng.')).join()).toContain('same value');
  expect(problemFaults(choose('7 + 5 = ?', '12', ['11'], '7 + 3 = 11.')).join()).toContain('wrong in explanation');
  expect(evaluate('2 1/2 + 0,5')).toBe(3);
});

it('fills every game, quiz and test it offers', () => {
  for (const s of MATH_STATIONS) {
    expect(gamesOf(s).length, s.id).toBeGreaterThan(0);
    for (const t of TIERS) {
      for (const g of gamesOf(s)) if (g !== 'memory') expect(forGame(s, g, t).length, `${s.id} ${g} ${t}`).toBeGreaterThanOrEqual(4);
      expect(quizFor(s, t).length, s.id).toBe(s.id.startsWith('m1') ? 6 : 8);
    }
  }
  for (const c of MATHS) expect(testOf(c.chapters.flatMap((x) => x.stations), 20).every(Boolean)).toBe(true);
}, 60_000);

it('reads numbers the Vietnamese way', () => {
  expect(clips('21 + 15 = ?')).toEqual(['hai mươi mốt', 'cộng', 'mười lăm', 'bằng bao nhiêu?']);
  expect(clips('3,05 m')).toEqual(['ba', 'phẩy', 'không', 'năm', 'mét']);
  expect(clips('3/4 của 12\u00a0000')).toEqual(['ba', 'phần tư', 'của', 'mười hai', 'nghìn']);
});

it('has every picture and every recording, also for problems never sampled before', () => {
  expect([...mathIcons()].filter((n) => !(n in icons))).toEqual([]);
  const have = new Set(mathSpeech());
  const fresh = MATH_STATIONS.flatMap((s) => s.gens.flatMap((g, i) => TIERS.flatMap((t) => { const r = rand(seeded(990 + i * 7 + t)); return Array.from({ length: 60 }, () => g(r, t)).flatMap((p) => [...clips(p.ask), ...clips(p.why)]); })));
  expect([...new Set(fresh.filter((c) => !have.has(c)))]).toEqual([]);
  expect([...have].filter((t) => !existsSync(`public/audio/${audioName('vi', t)}`))).toEqual([]);
}, 900_000);
