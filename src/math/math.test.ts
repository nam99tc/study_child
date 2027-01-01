import { CARDS, MAGIC } from './magic';
import { magicFaults } from './check';
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import icons from '../art/icons.json';
import { audioName } from '../lib/audio-name';
import { TIERS, evaluate, mathFaults, secretFaults, tasksOf, mathIcons, mathSpeech, problemFaults } from './check';
import { MATHS, MATH_STATIONS } from './courses';
import { choose, rand, seeded } from './kit';
import { forGame, gamesOf, quizFor, testOf } from './lesson';
import { SECRETS } from './secrets';
import { clips } from './voice';

it('makes only sound problems, in every station and level', () => { expect(mathFaults()).toEqual([]); }, 900_000);

it('keeps every quick trick true, explained and shorter than the usual way', () => { expect(secretFaults()).toEqual([]); });

it('counts figures the slow way and gets the same', () => {
  const by = (id: string) => tasksOf(SECRETS.find((s) => s.id === id)!, 200);
  const grid = (cols: number, rows: number, ok: (w: number, h: number) => boolean) => { let n = 0; for (let x = 0; x < cols; x++) for (let y = 0; y < rows; y++) for (let w = 1; x + w <= cols; w++) for (let h = 1; y + h <= rows; h++) if (ok(w, h)) n++; return n; };
  for (const [id, ok] of [['x5-boxes', () => true]] as const)
    for (const t of by(id)) { const p = t.pic!; expect(p.k === 'grid' && grid(p.cols, p.rows, ok), id).toBe(t.answer); }
  for (const id of ['x4-triangles', 'x3-segments']) for (const t of by(id)) {
    const p = t.pic!; if (p.k !== 'fig') throw new Error(id);
    const rays = id === 'x4-triangles' ? p.fig.lines!.length + 2 : p.fig.lines!.filter((l) => l.text).length;
    let n = 0; for (let i = 0; i < rays; i++) for (let j = i + 1; j < rays; j++) n++;
    expect(n, id).toBe(t.answer);
  }
  for (const t of by('x6-nine')) expect(Number(t.ask.replace(/\u00a0/g, '').match(/^\d+/)![0]) % 9).toBe(t.answer);
  for (const t of by('x6-percent')) expect(Number(t.ask.replace(/\u00a0/g, '').match(/(\d+) là/)![1]) * 0.15).toBeCloseTo(t.answer);
});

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
  for (const c of MATHS) expect(testOf(c.chapters.flatMap((x) => x.stations), 20).problems.every(Boolean)).toBe(true);
}, 60_000);

it('reads numbers the Vietnamese way', () => {
  expect(clips('21 + 15 = ?')).toEqual(['hai mươi mốt', 'cộng mười lăm', 'bằng bao nhiêu?']);
  expect(clips('Có 1 + 5 = 6 phần.')).toEqual(['Có', 'một cộng năm', 'bằng sáu', 'phần.']);
  expect(clips('3,05 m')).toEqual(['ba phẩy không năm', 'mét']);
  expect(clips('3/4 của 12\u00a0000')).toEqual(['ba', 'phần tư', 'của', 'mười hai nghìn']);
});

it('has every picture and every recording, also for problems never sampled before', () => {
  expect([...mathIcons()].filter((n) => !(n in icons))).toEqual([]);
  const have = new Set(mathSpeech());
  const fresh = MATH_STATIONS.flatMap((s) => s.gens.flatMap((g, i) => TIERS.flatMap((t) => { const r = rand(seeded(990 + i * 7 + t)); return Array.from({ length: 60 }, () => g(r, t)).flatMap((p) => [...clips(p.ask), ...clips(p.why)]); })));
  expect([...new Set(fresh.filter((c) => !have.has(c)))]).toEqual([]);
  expect([...have].filter((t) => !existsSync(`public/audio/${audioName('vi', t)}`))).toEqual([]);
}, 900_000);

describe('magic', () => {
  const trick = (id: string) => MAGIC.find((m) => m.id === id)!;
  const hears = (id: string, n: number) => { const h = trick(id).hear; return !!h && h !== 'cards' && h.ok(n); };
  it('has true reasons and one right answer in every rehearsal', () => expect(magicFaults()).toEqual([]));
  it('always works: every spectator, every number allowed', () => {
    for (let t = 1; t <= 6; t++) expect(trick('ao-dice').reveal(t)).toContain(` ${7 - t} `);
    for (let n = 0; n <= 20; n++) expect(((n + 5) * 2 - 4) / 2 - n).toBe(3);
    for (let n = 1; n <= 15; n++) expect(CARDS.filter((c) => c.includes(n)).reduce((s, c) => s + c[0], 0)).toBe(n);
    for (let l = 1; l <= 10; l++) for (let r = 1; r <= 10; r++) if ((l + r) % 2) { const n = 2 * r + 3 * l; expect(hears('ao-candy', n)).toBe(true); expect(trick('ao-candy').reveal(n)).toContain(l % 2 ? 'Tay trái' : 'Tay phải'); }
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const n = (2 * a + 5) * 5 + b; expect(hears('ao-two', n)).toBe(true); expect(trick('ao-two').reveal(n)).toBe(`Lần đầu là ${a}, lần sau là ${b}!`); }
    for (let s = 1; s <= 15; s++) { const sum = [0, 1, 2, 7, 8, 9, 14, 15, 16].reduce((t, d) => t + s + d, 0); expect(hears('ao-calendar', s)).toBe(true); expect(trick('ao-calendar').reveal(s)).toContain(` ${sum}!`); }
    const back = (n: number) => Number([...String(n).padStart(3, '0')].reverse().join(''));
    for (let n = 100; n < 1000; n++) if (Math.abs(Math.floor(n / 100) - (n % 10)) > 1) { const d = Math.abs(n - back(n)); expect(d + back(d)).toBe(1089); }
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= new Date(2024, m, 0).getDate(); d++) { const n = (m * 20 + 3) * 5 + d; expect(hears('ao-birthday', n)).toBe(true); expect(trick('ao-birthday').reveal(n)).toBe(`Sinh nhật là ngày ${d} tháng ${m}!`); }
  });
});
