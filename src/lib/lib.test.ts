import { describe, expect, it } from 'vitest';
import { answerQuiz, firstTryCount, isRepeat, showHint, starsFor, startQuiz } from './quiz';
import { COURSES, STATIONS } from '../content/stations';
import { challengeFor, drawQuiz, finalFor, gamesFor, gapQ, gapWords, hearQ, letterQ, missionFor, nameQ, pickGames, quizSize, readQ, recall, spellable, upgrade, warmupFor } from './lesson';
import { clash, wrongFor } from './options';
import { dayNumber, dueIds, remember } from './memory';
import * as S from './store';
import { ALL_ITEMS, balance, earned, owns } from '../base/items';
import icons from '../art/icons.json';
import { GAP, PUP_X, jump, startRunner, stepRunner } from './runner';

describe('quiz', () => {
  it('hints after two misses and brings a missed question back exactly once', () => {
    let q = startQuiz(['a', 'b']);
    q = answerQuiz(q, false);
    expect(showHint(q)).toBe(false);
    q = answerQuiz(q, false);
    expect(showHint(q)).toBe(true);
    q = answerQuiz(q, true);
    expect(q.queue).toEqual(['b', 'a']);
    q = answerQuiz(q, true);
    expect(isRepeat(q)).toBe(true);
    q = answerQuiz(answerQuiz(q, false), true);
    expect(q.queue).toEqual([]);
    expect(firstTryCount(q)).toBe(1);
  });
  it('stars: one slip in six still earns 3, half earns 2', () => {
    expect([6, 5, 4, 3, 2, 0].map((n) => starsFor(n, 6))).toEqual([3, 3, 2, 2, 1, 1]);
  });
});

const memory = (init: Record<string, string> = {}) => {
  const m = { ...init };
  return { m, get: () => ({ getItem: (k: string) => m[k] ?? null, setItem: (k: string, v: string) => { m[k] = v; } }) as unknown as Storage };
};
const kid = { name: 'An', pup: 'bim' as const, course: 1 as const };

describe('store', () => {
  it('round-trips and keeps profiles apart', () => {
    let d = S.addProfile(S.addProfile(S.emptyData(), kid, '1'), { ...kid, name: 'Bi' }, '2');
    d = S.finishStation(d, '1', 'colours', 2);
    d = S.markWord(d, '1', 'colours.red', false);
    const mem = memory();
    S.save(mem.get, d);
    const back = S.load(mem.get);
    expect(back).toEqual(d);
    expect(back.profiles[1].stars).toEqual({});
    expect(back.profiles[1].mem).toEqual({});
  });
  it('keeps the best stars and moves up a level only with three stars', () => {
    let d = S.finishStation(S.addProfile(S.emptyData(), kid, '1'), '1', 'colours', 3, 1);
    d = S.finishStation(d, '1', 'colours', 1, 2);
    expect(d.profiles[0].stars.colours).toBe(3);
    expect(S.tierOf(d.profiles[0], 'colours')).toBe(2);
    d = S.finishStation(d, '1', 'colours', 3, 2);
    expect(S.tierOf(d.profiles[0], 'colours')).toBe(3);
  });
  it('follows up words always, questions only once missed', () => {
    let d = S.addProfile(S.emptyData(), kid, '1');
    d = S.markWord(d, '1', 'colours.q1', true);
    d = S.markWord(d, '1', 'colours.red', true);
    expect(Object.keys(d.profiles[0].mem)).toEqual(['colours.red']);
    d = S.markWord(d, '1', 'colours.q1', false);
    expect(d.profiles[0].mem['colours.q1'][3]).toBe(1);
  });
  it('allows at most 8 profiles', () => {
    let d = S.emptyData();
    for (let i = 0; i < 10; i++) d = S.addProfile(d, kid, String(i));
    expect(d.profiles).toHaveLength(8);
  });
  it('survives corrupt data, keeping a backup', () => {
    const mem = memory({ [S.KEY]: '{oops' });
    expect(S.load(mem.get)).toEqual(S.emptyData());
    expect(mem.m[S.BACKUP_KEY]).toBe('{oops');
  });
  it('survives blocked storage', () => {
    const blocked = () => { throw new Error('SecurityError'); };
    expect(S.load(blocked)).toEqual(S.emptyData());
    expect(S.save(blocked, S.emptyData())).toBe(false);
  });
  it('rejects foreign files', () => {
    for (const bad of ['[]', 'null', '{"version":1}', '{"version":1,"profiles":[{"id":"1"}]}']) expect(S.parseData(bad)).toBeNull();
  });
  it('opens stations in order', () => {
    const st = [{ id: 'a' }, { id: 'b' }];
    let d = S.addProfile(S.emptyData(), kid, '1');
    expect([0, 1].map((i) => S.isOpen(d.profiles[0], st, i))).toEqual([true, false]);
    d = S.finishStation(d, '1', 'a', 1);
    expect(S.isOpen(d.profiles[0], st, 1)).toBe(true);
  });
});

describe('saves from the first release', () => {
  it('still open, with the new fields filled in', () => {
    const old = '{"version":1,"music":true,"profiles":[{"id":"1","name":"An","pup":"tia","stage":2,"stars":{"toys":3},"weak":{"toys.car":1}}]}';
    const p = S.parseData(old)!.profiles[0];
    expect(p).toMatchObject({ stars: { toys: 3 }, plays: {}, days: [], gifts: [], resume: null, course: 3, stage: 2 });
    expect(dueIds(p.mem, dayNumber())).toEqual(['toys.car']);
    expect(S.tierOf(p, 'toys')).toBe(2);
    const up = upgrade(S.parseData(old)!).profiles[0];
    expect(STATIONS.find((s) => s.id === 'toys')!.words.every((w) => up.mem[w.id])).toBe(true);
    expect(up.mem['toys.car'][0]).toBe(1);
  });
});

describe('lesson', () => {
  const profile = () => S.addProfile(S.emptyData(), kid, '1').profiles[0];
  it('gives three different games each visit and leaves none of a level out', () => {
    for (const s of STATIONS) {
      for (const tier of [1, 2, 3] as const) {
        const visits = [0, 1, 2, 3, 4, 5].map((n) => pickGames(s, n, tier));
        visits.forEach((v) => expect(new Set(v).size).toBe(3));
      }
      const all = new Set(([1, 2, 3] as const).flatMap((t) => [0, 1, 2, 3, 4, 5].flatMap((n) => pickGames(s, n, t))));
      expect(gamesFor(s).filter((g) => !all.has(g)), s.id).toEqual([]);
    }
  });
  it('draws full quizzes at every level, new questions first, and brings back a missed one', () => {
    for (const s of STATIONS) for (const tier of [1, 2, 3] as const) {
      const missed = s.quiz[7];
      const q = drawQuiz(s, { mem: { [missed.id]: [1, 0, 0, 1] }, asked: {} }, tier);
      expect(new Set(q.map((x) => x.id)).size, s.id).toBe(quizSize(s));
      expect(q).toContain(missed);
      const asked: Record<string, number> = {};
      for (let n = 0; n < 12; n++) for (const x of drawQuiz(s, { mem: {}, asked }, tier)) asked[x.id] = (asked[x.id] ?? 0) + 1;
      const own = s.quiz.filter((x) => x.tier === tier);
      expect(own.filter((x) => !asked[x.id]).map((x) => x.id)).toEqual([]);
    }
  });
  it('builds sound questions from every word', () => {
    for (const s of STATIONS) {
      const qs = [...s.words.flatMap((w) => [hearQ(w, s.words), readQ(w, s.words), nameQ(w, s.words)]), ...spellable(s.words).map(letterQ), ...gapWords(s.words).map((w) => gapQ(w, s.words))];
      const by = (id: string) => s.words.find((w) => w.id === id);
      for (const q of qs) for (const o of q.options) if (o.id !== q.answer && by(q.answer) && by(o.id)) expect(clash(by(q.answer)!, by(o.id)!), `${q.answer} / ${o.id}`).toBe(false);
      for (const q of qs) {
        expect(q.options.filter((o) => o.id === q.answer)).toHaveLength(1);
        expect(new Set(q.options.map((o) => o.text ?? JSON.stringify(o.art))).size).toBe(q.options.length);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });
  it('never spells a rude word and never lets an article give a gap away', () => {
    const words = STATIONS.flatMap((s) => s.words);
    for (let n = 0; n < 40; n++) for (const w of spellable(words)) {
      const q = letterQ(w);
      for (const o of q.options) if (o.id !== q.answer) expect(q.text!.replace('___', o.text!)).not.toMatch(/^(bugger|sucks|reed)$/);
      expect(q.options).toHaveLength(3);
    }
    const shop = STATIONS.find((s) => s.id === 'food')!;
    for (const w of gapWords(shop.words)) if (/\ban\b/.test(w.sentence)) {
      for (const o of gapQ(w, shop.words).options) expect(o.text).toMatch(/^[aeiou]/);
    }
  });
  it('gives every word at least two safe wrong options', () => {
    for (const s of STATIONS) for (const w of s.words) expect(wrongFor(w, s.words, 3).length, w.id).toBeGreaterThanOrEqual(2);
  });
  it('warms up with what is due, but not from the station itself', () => {
    const p = { ...profile(), mem: { 'day.get-up': [2, 10, 5, 0], 'day.q1': [1, 10, 9, 1], 'was.q1': [1, 10, 9, 1], 'jobs.nurse': [1, 11, 9, 1] } as S.Profile['mem'] };
    expect(warmupFor(p, 'was', 10).map((q) => q.wordId ?? q.id)).toEqual(['day.q1', 'day.get-up']);
  });
  it('makes an 8-question mission for a new child in every course', () => {
    for (const { id } of COURSES) expect(missionFor({ ...profile(), course: id }).length).toBe(8);
  });
  it('can ask again about every word in each form', () => {
    for (const s of STATIONS) for (const w of s.words) for (let n = 0; n < 5; n++) expect(recall(w.id, n)?.answer, w.id).toBeTruthy();
    expect(recall('gone.word')).toBeNull();
  });
  it('draws tests without repeats', () => {
    for (const c of COURSES) {
      for (const q of [finalFor(c), ...c.chapters.map((_, n) => challengeFor(c, n))]) {
        expect(q.length).toBeGreaterThanOrEqual(10);
        expect(new Set(q.map((x) => x.id)).size).toBe(q.length);
      }
    }
  });
});

describe('memory', () => {
  it('waits 1, 3, 7, 16 days and starts over after a miss', () => {
    let m = remember(undefined, true, 100);
    const gaps = [m[1] - 100];
    for (let n = 0; n < 3; n++) { const day = m[1]; m = remember(m, true, day); gaps.push(m[1] - day); }
    expect(gaps).toEqual([1, 3, 7, 16]);
    expect(remember(m, true, m[2])).toBe(m);
    expect(remember(m, false, 200)).toEqual([1, 201, 200, 1]);
  });
});

describe('runner', () => {
  const run = (jumpWhen: (x: number) => boolean) => {
    let s = startRunner(['a', 'b'], 240);
    const hits: string[] = [];
    for (let t = 0; t < 60 * 12; t++) {
      const near = s.items.filter((i) => !i.gone).map((i) => i.x).filter((x) => x > PUP_X - 40);
      if (near.some(jumpWhen)) s = jump(s);
      const r = stepRunner(s, 1 / 60);
      s = r.state;
      if (r.hit) hits.push(r.hit.optionId);
    }
    return { s, hits };
  };
  it('never grabs anything without a jump, and items keep coming back', () => {
    const { s, hits } = run(() => false);
    expect(hits).toEqual([]);
    expect(s.items.length).toBe(2);
    expect(s.next).toBeGreaterThan(4);
  });
  it('grabs each item once when jumping on time, in order', () => {
    const { hits } = run((x) => x < PUP_X + 110);
    expect(hits.slice(0, 4)).toEqual(['a', 'b', 'a', 'b']);
  });
  it('keeps items apart and ignores a long freeze', () => {
    const { state } = stepRunner(startRunner(['a', 'b', 'c'], 240), 30);
    const xs = state.items.map((i) => i.x).sort((a, b) => a - b);
    expect(xs[1] - xs[0]).toBe(GAP);
    expect(xs[0]).toBeGreaterThan(680);
  });
});

describe('pup base', () => {
  const old = JSON.stringify({ version: 1, music: true, profiles: [{ id: '1', name: 'An', pup: 'bim', stage: 1, stars: { colours: 3, farm: 2 }, days: ['2026-01-01', 'm2026-01-01'], checks: { 'c1-0': 80, 'm1-1': 70, 'c1-final': 90 } }] });
  it('gives children from older versions bones for what they did, and keeps their stars', () => {
    const p = S.parseData(old)!.profiles[0];
    expect(p.stars).toEqual({ colours: 3, farm: 2 });
    expect(earned(p)).toBe(3 + 2 + 2 * 2 + 5);
  });
  it('never charges twice, never touches stars, and survives a round trip', () => {
    let d = S.parseData(old)!;
    d = S.buy(S.buy(d, '1', 'kite', 4), '1', 'kite', 4);
    d = S.place(d, '1', 'kite', [40, 60]);
    const p = S.parseData(JSON.stringify(d))!.profiles[0];
    expect([balance(p), p.stars.colours, p.base.put.kite]).toEqual([10, 3, [40, 60]]);
    expect(S.place(d, '1', 'kite').profiles[0].base.put).toEqual({});
  });
  it('mends a damaged base without losing the child', () => {
    const broken = JSON.parse(old); broken.profiles[0].base = { paid: { kite: 'x' }, put: { kite: [1, 900], bone: [5, 5] }, scene: 9 };
    expect(S.parseData(JSON.stringify(broken))!.profiles[0].base).toEqual({ paid: {}, put: { bone: [5, 5] }, scene: 1 });
  });
  it('has a picture and its own id for every thing, and bosses come home once beaten', () => {
    expect(new Set(ALL_ITEMS.map((i) => i.id)).size).toBe(ALL_ITEMS.length);
    for (const i of ALL_ITEMS) if ('icon' in i) expect(icons).toHaveProperty(i.icon);
    const p = S.parseData(old)!.profiles[0];
    expect(ALL_ITEMS.filter((i) => i.k === 'boss' && owns(p, i)).map((i) => i.id)).toEqual(['boss-0']);
  });
});
