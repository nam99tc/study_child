import { STATIONS, courseOf, type CourseView } from '../content/stations';
import type { GameId, Line, Question, StageId, Station, Tier, Word } from '../content/types';
import { STRONG, dayNumber, dueIds, type Mem } from './memory';
import { needsSentence, wrongFor } from './options';
import { shuffle } from './quiz';
import { isOpen, type Data, type Profile } from './store';

type Skill = 'listen' | 'recall' | 'build' | 'talk';
const SKILL: Record<GameId, Skill> = {
  bubbles: 'listen', basket: 'listen', runner: 'listen', truefalse: 'listen',
  memory: 'recall', missing: 'recall',
  spell: 'build', train: 'build', letters: 'build', type: 'build',
  reply: 'talk', gap: 'talk',
};
/** Easy games first, making and building later. */
const BY_LEVEL: Record<StageId, Record<Tier, GameId[]>> = {
  1: { 1: ['bubbles', 'basket', 'memory'], 2: ['runner', 'missing', 'truefalse', 'memory'], 3: ['truefalse', 'runner', 'missing', 'bubbles'] },
  2: { 1: ['bubbles', 'basket', 'memory', 'letters', 'missing'], 2: ['spell', 'runner', 'train', 'reply', 'truefalse'], 3: ['type', 'train', 'gap', 'reply'] },
  3: { 1: ['runner', 'memory', 'spell', 'train', 'letters'], 2: ['gap', 'reply', 'truefalse', 'train'], 3: ['type', 'train', 'gap', 'reply'] },
};
const ORDER: Skill[] = ['listen', 'recall', 'build', 'talk'];

/** Single lowercase words a child can spell out. */
export const spellable = (words: Word[]) => words.filter((w) => /^[a-z]{3,9}$/.test(w.en));
const gapText = (w: Word) => {
  const m = new RegExp(`\\b${w.en}\\b`, 'i').exec(w.sentence);
  return m ? `${w.sentence.slice(0, m.index)}___${w.sentence.slice(m.index + w.en.length)}` : null;
};
/** The little word before the gap and singular or plural must not give the answer away. */
const frame = (w: Word) => `${/\b(an?) ___/i.exec(gapText(w) ?? '')?.[1].toLowerCase() ?? ''}|${/[^s]s$/.test(w.en)}`;
const gapMates = (w: Word, words: Word[]) => words.filter((x) => x.id !== w.id && gapText(x) !== null && frame(x) === frame(w));
/** Words that make a fair gap: the sentence is more than the word, and two others would fit its grammar. */
export const gapWords = (words: Word[], pool = words) =>
  words.filter((w) => gapText(w) !== null && gapText(w)!.trim() !== '___' && !needsSentence(w) && wrongFor(w, gapMates(w, pool), 2).length === 2);

export function gamesFor(s: Station): GameId[] {
  return [...new Set(Object.values(BY_LEVEL[s.stage]).flat())].filter((g) => {
    if (g === 'train') return !!s.train?.length;
    if (g === 'reply') return !!s.replies?.length;
    if (g === 'spell' || g === 'letters' || g === 'type') return spellable(s.words).length >= 4;
    if (g === 'memory' && s.words.some(needsSentence)) return false;
    if (g === 'gap') return gapWords(s.words).length >= 4;
    return true;
  });
}

/** Three games per visit that suit the level, different skills side by side, the ones played least first. */
export function pickGames(s: Station, plays: number, tier: Tier = 1): GameId[] {
  const can = gamesFor(s);
  const level = BY_LEVEL[s.stage][tier].filter((g) => can.includes(g));
  const all = level.length >= 3 ? level : [...level, ...can.filter((g) => !level.includes(g))].slice(0, 4);
  const used = new Map(all.map((g) => [g, 0]));
  let out: GameId[] = [];
  // Replays the earlier visits, so no game of the level is ever left out.
  for (let visit = 0; visit <= plays % 12; visit++) {
    const pool = [...all].sort((a, b) => used.get(a)! - used.get(b)!);
    out = [];
    while (out.length < 3) {
      const left = pool.filter((g) => !out.includes(g));
      const least = left.filter((g) => used.get(g) === used.get(left[0]));
      const fresh = (g: GameId) => out.every((o) => SKILL[o] !== SKILL[g]);
      out.push(least.find(fresh) ?? left[0]);
    }
    out.forEach((g) => used.set(g, used.get(g)! + 1));
  }
  return out.sort((a, b) => ORDER.indexOf(SKILL[a]) - ORDER.indexOf(SKILL[b]));
}

let made = 0;
const base = (w: Word) => ({ id: `auto${++made}`, wordId: w.id });

export const hearQ = (w: Word, pool: Word[], choices = 4): Question => ({
  ...base(w), say: needsSentence(w) ? w.sentence : w.en, after: w.sentence, answer: w.id, options: [w, ...wrongFor(w, pool, choices - 1)].map((x) => ({ id: x.id, art: x.art })),
});
export const readQ = (w: Word, pool: Word[]): Question => ({
  ...base(w), text: needsSentence(w) ? w.sentence : w.en, after: w.en, answer: w.id, options: [w, ...wrongFor(w, pool, 3)].map((x) => ({ id: x.id, art: x.art })),
});
export const nameQ = (w: Word, pool: Word[]): Question => ({
  ...base(w), art: w.art, after: w.en, answer: w.id, options: [w, ...wrongFor(w, pool, 2)].map((x) => ({ id: x.id, text: x.en })),
});
export const gapQ = (w: Word, pool: Word[]): Question => ({
  ...base(w), art: w.art, text: gapText(w)!, after: w.sentence, answer: w.id, options: [w, ...wrongFor(w, gapMates(w, pool), 2)].map((x) => ({ id: x.id, text: x.en })),
});
const LOOKALIKE = ['aeiou', 'bdpq', 'mnhr', 'tflk', 'ckgs', 'vwxyz', 'jgy'];
/** Never spell these, even as a wrong answer; the last ones are real words that sound or fit the same. */
const BLOCKED = /^(bugger|sucks|cocks?|dicks?|tits?|fart|crap|damn|slut|reed|hoe|poo|pee|bum|ass|sex|wheal|peech|dike)$/;
export function letterQ(w: Word): Question {
  const at = 1 + Math.floor(Math.random() * (w.en.length - 1));
  const right = w.en[at];
  const near = [...(LOOKALIKE.find((g) => g.includes(right)) ?? '')].filter((c) => c !== right);
  const wrong = [...shuffle(near), ...shuffle([...'aeioulnrst'].filter((c) => c !== right && !near.includes(c)))]
    .filter((c) => !BLOCKED.test(w.en.slice(0, at) + c + w.en.slice(at + 1))).slice(0, 2);
  return { ...base(w), art: w.art, say: w.en, text: `${w.en.slice(0, at)}___${w.en.slice(at + 1)}`, after: w.en, answer: right, options: [right, ...wrong].map((c) => ({ id: c, text: c })) };
}

export const lineId = (l: Line) => `line:${l.en}`;
const WORDS = new Map(STATIONS.flatMap((s) => s.words.map((w) => [w.id, { w, s }] as const)));
const QUESTIONS = new Map(STATIONS.flatMap((s) => [...s.quiz, ...(s.replies ?? []), ...(s.reading?.questions ?? [])].map((q) => [q.id, q] as const)));
const LINES = new Map(STATIONS.flatMap((s) => (s.train ?? []).map((l) => [lineId(l), { l, s }] as const)));

const bag = (t: string) => new Set(t.toLowerCase().replace(/[.,?!]/g, '').split(' '));
/** Hear a sentence, find it in writing among the two that look most like it. */
export function writeQ(l: Line, s: Station): Question {
  const own = bag(l.en);
  const near = shuffle((s.train ?? []).filter((x) => x.en !== l.en && x.vi !== l.vi))
    .map((x) => ({ x, same: [...bag(x.en)].filter((w) => own.has(w)).length })).sort((a, b) => b.same - a.same).slice(0, 2);
  return { id: lineId(l), say: l.en, after: l.en, answer: 'right', tier: 2, options: [l, ...near.map((n) => n.x)].map((x, i) => ({ id: i ? `wrong${i}` : 'right', text: x.en })) };
}

/** Level of a hand-written question that does not say so itself. */
const levelOf = (q: Question, s: Station): Tier => q.tier ?? (!q.text && !q.options[0].text ? 1 : q.text?.includes('___') && s.stage === 2 ? 3 : 2);

/** Questions made from the station's words and sentences, for one level. */
function madeQ(s: Station, tier: Tier): Question[] {
  const words = shuffle(s.words);
  const sound = (w: Word, n: number) => ({ ...hearQ(w, s.words, n), say: w.sentence });
  if (tier === 1) return words.map((w, i) => (s.stage > 1 && i % 2 ? readQ(w, s.words) : hearQ(w, s.words)));
  if (s.stage === 1) return words.map((w) => sound(w, 4));
  const lines = (s.train?.length ?? 0) > 2 ? shuffle(s.train!).map((l) => writeQ(l, s)) : [];
  if (tier === 2) return [...lines.slice(0, 2), ...words.filter((w) => !needsSentence(w)).map((w) => nameQ(w, s.words))];
  return [...lines.slice(0, 2), ...shuffle(gapWords(s.words)).map((w) => gapQ(w, s.words)), ...shuffle(spellable(s.words)).map(letterQ)];
}

export const quizSize = (s: Station) => (s.stage === 1 ? 6 : 8);

/** The final quiz: missed things first, then this level's questions asked least, topped up from the words; easy before hard. */
export function drawQuiz(s: Station, p: Pick<Profile, 'mem' | 'asked'>, tier: Tier): Question[] {
  const n = quizSize(s);
  const missed = (id?: string) => (id ? p.mem[id]?.[3] ?? 0 : 0) > 0;
  const fresh = (list: Question[]) => shuffle(list).sort((a, b) => (p.asked[a.id] ?? 0) - (p.asked[b.id] ?? 0));
  const out = shuffle(s.quiz.filter((q) => missed(q.id) || missed(q.wordId))).slice(0, 3);
  const add = (list: Question[], upTo: number) => { for (const q of list) if (out.length < upTo && !out.includes(q)) out.push(q); };
  const own = s.quiz.filter((q) => levelOf(q, s) === tier);
  const unseen = own.filter((q) => !p.asked[q.id]);
  const made = madeQ(s, tier);
  add(fresh(unseen), n);
  add(made, Math.min(n, out.length + 2));
  add(fresh(own), n);
  add(fresh(s.quiz.filter((q) => levelOf(q, s) < tier)), n);
  add(made, n);
  return shuffle(out).sort((a, b) => levelOf(a, s) - levelOf(b, s));
}

/** One question about a remembered item, in a form that suits its station; null if the item no longer exists. */
export function recall(id: string, turn = 0): Question | null {
  const line = LINES.get(id);
  if (line) return writeQ(line.l, line.s);
  const q = QUESTIONS.get(id);
  if (q) return q;
  const hit = WORDS.get(id);
  if (!hit) return null;
  const { w, s } = hit;
  const pool = s.words;
  if (s.stage === 1 || needsSentence(w)) return hearQ(w, pool);
  const kinds = [() => hearQ(w, pool), () => nameQ(w, pool), () => readQ(w, pool),
    () => (spellable([w]).length ? letterQ(w) : nameQ(w, pool)), () => (gapWords([w], pool).length ? gapQ(w, pool) : hearQ(w, pool))];
  return kinds[turn % kinds.length]();
}

/** Up to four things from other stations that are due again today. */
export const warmupFor = (p: Profile, station: string, today = dayNumber()): Question[] =>
  dueIds(p.mem, today).filter((id) => !(WORDS.get(id)?.s.id === station || id.startsWith(`${station}.`))).flatMap((id, i) => recall(id, i) ?? []).slice(0, 4);

const finished = (p: Profile) => STATIONS.filter((s) => p.stars[s.id]);
export const openStations = (p: Profile) => courseOf(p.course).chapters.flatMap((ch) => ch.stations.filter((_, i, list) => isOpen(p, list, i)));

export const MISSION_SIZE = 8;
/** Today's short mission: what is due from every course so far, then the words met longest ago. */
export function missionFor(p: Profile, today = dayNumber()): Question[] {
  const due = dueIds(p.mem, today).flatMap((id, i) => recall(id, i) ?? []).slice(0, MISSION_SIZE);
  const from = finished(p).length ? finished(p) : openStations(p).slice(0, 1);
  const used = new Set(due.map((q) => q.wordId ?? q.id));
  const rest = shuffle(from.flatMap((s) => s.words).filter((w) => !used.has(w.id))).sort((a, b) => (p.mem[a.id]?.[2] ?? 0) - (p.mem[b.id]?.[2] ?? 0));
  return [...due, ...rest.slice(0, MISSION_SIZE - due.length).map((w, i) => recall(w.id, i)!)];
}

/** Words of a station that need another look; three or more make the station "sleepy" on the map. */
export const dueIn = (p: Profile, s: Station, today = dayNumber()) => s.words.filter((w) => p.mem[w.id] && p.mem[w.id][1] <= today).length;
/** Most words still known after more than a week. */
export const remembered = (p: Profile, s: Station) => s.words.filter((w) => (p.mem[w.id]?.[0] ?? 0) >= STRONG).length >= s.words.length * 0.75;

/** A mixed test: the same number from every station, the harder half from levels 2 and 3 where they exist. */
export function testFrom(stations: Station[], n: number): Question[] {
  const piles = shuffle(stations).map((s) => {
    const hard = shuffle(s.quiz.filter((q) => levelOf(q, s) > 1));
    const easy = shuffle(s.quiz.filter((q) => levelOf(q, s) === 1));
    return Array.from({ length: Math.max(hard.length, easy.length) }, (_, i) => [hard[i], easy[i]]).flat().filter(Boolean);
  });
  const out: Question[] = [];
  for (let i = 0; out.length < n && piles.some((x) => x[i]); i++) for (const x of piles) if (x[i] && out.length < n) out.push(x[i]);
  return shuffle(out);
}
/** Chapter challenge: mostly this chapter, a little from the ones before. */
export function challengeFor(course: CourseView, chapter: number): Question[] {
  const before = course.chapters.slice(0, chapter).flatMap((c) => c.stations);
  const old = before.length ? testFrom(before, 3) : [];
  return shuffle([...testFrom(course.chapters[chapter].stations, 10 - old.length), ...old]);
}
export const finalFor = (course: CourseView) => testFrom(course.chapters.flatMap((c) => c.stations), course.id === 1 ? 12 : 20);
export const PASS = 80;

/** Gives words from stations finished before version 2.2 a place in the review plan, spread over two weeks. */
export const upgrade = (d: Data, today = dayNumber()): Data => ({
  ...d,
  profiles: d.profiles.map((p) => {
    const missing = finished(p).flatMap((s) => s.words).filter((w) => !p.mem[w.id]);
    if (!missing.length || Object.keys(p.tiers).length) return p;
    return { ...p, mem: { ...p.mem, ...Object.fromEntries(missing.map((w, i): [string, Mem] => [w.id, [2, today + (i % 14), today - 3, 0]])) } };
  }),
});

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
