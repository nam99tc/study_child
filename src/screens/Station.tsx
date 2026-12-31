import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Backdrop } from '../art/Backdrop';
import { LEVEL_BONES, earned } from '../base/items';
import { burst, burstCentre } from '../art/confetti';
import { Pup, type Mood } from '../art/Pup';
import { Big, Glyph, Round, Stars } from '../art/Ui';
import { Icon, WordArt } from '../art/WordArt';
import { pieces } from '../content/grammar';
import { VI } from '../content/speech';
import type { GameId, GrammarStep, Question, Reading, Station as StationData, Tier, Word } from '../content/types';
import { BuildOrPlay } from '../games/BuildOrPlay';
import { middle } from '../games/PictureGames';
import { Quiz } from '../games/Quiz';
import { useAdvance } from '../games/useAdvance';
import { isLittle } from '../lib/address';
import { drawQuiz, missionFor, pickGames, warmupFor } from '../lib/lesson';
import { needsSentence, wrongFor } from '../lib/options';
import { HINT_AFTER, shuffle, starsFor } from '../lib/quiz';
import { fx, hush, preload, say, type Say } from '../lib/sound';
import { PUP_IDS, passed, tierOf, type Profile } from '../lib/store';

/** On a first visit the new words come in two halves with a game after each, then the sentences. */
type Part = 'first' | 'rest' | 'talk';
const LISTEN: GameId[] = ['bubbles', 'basket', 'runner'];
const firstHalf = (s: StationData) => s.words.slice(0, Math.ceil(s.words.length / 2));
type Phase = { k: 'story' | 'warmup' | 'reading' | 'quiz' | 'win' } | { k: 'learn'; part?: Part } | { k: 'game'; id: GameId };
export interface Hooks { onExit: () => void; onWord: (id: string, ok: boolean) => void; onSeen: (game: string) => void }

export const talkerOf = (p: Profile) => PUP_IDS[(PUP_IDS.indexOf(p.pup) + 1) % PUP_IDS.length];

/** Every line a station can speak, so nothing is fetched in the middle of a game. */
export function linesOf(s: StationData): Say[] {
  const en = [...s.words.flatMap((w) => [w.en, w.sentence]), ...s.phrases.map((p) => p.en), ...(s.train ?? []).map((l) => l.en), ...(s.reading?.text ?? []), ...s.grammar.flatMap((g) => [...g.examples.map((l) => l.en), g.mistake?.right]),
    ...[...s.quiz, ...(s.replies ?? []), ...(s.reading?.questions ?? [])].flatMap((q) => [q.say, q.after])].filter((x): x is string => !!x);
  return [['vi', s.story], ...s.grammar.map((g): Say => ['vi', g.body]), ...en.map((t): Say => ['en', t]), ...(s.stage === 1 ? [...s.words, ...s.phrases].map((x): Say => ['vi', x.vi]) : []), ['vi', s.rescued]];
}

/** Bones the child had when the visit began. */
const BonesBefore = createContext(0);

/** Frame shared by stations, the daily mission and the playground: progress bar, way out, cheering pup. */
export function Frame({ stage, at, total, icon, mood, profile, phase, helper, onExit, top, children }: {
  stage: 1 | 2 | 3; at: number; total: number; icon: string; mood: Mood; profile: Profile; phase: string; helper: boolean; onExit: () => void; /** Stands in for the progress bar. */ top?: ReactNode; children: ReactNode;
}) {
  const part = `${(at / Math.max(1, total)) * 100}%`;
  const [bones] = useState(() => earned(profile));
  useEffect(() => hush, []);
  const [idle, setIdle] = useState(false);
  // A little one who stops for a while hears the question again and sees where the voice comes from.
  useEffect(() => {
    if (!isLittle()) return;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const again = () => { if (!document.hidden) document.querySelector<HTMLElement>('.game .listen, .learn[data-answer] .round.blue')?.click(); };
    const rest = () => { timers.forEach(clearTimeout); setIdle(false); timers = [setTimeout(again, 15_000), setTimeout(() => { again(); setIdle(true); }, 32_000)]; };
    rest();
    window.addEventListener('pointerdown', rest); window.addEventListener('keydown', rest);
    return () => { timers.forEach(clearTimeout); window.removeEventListener('pointerdown', rest); window.removeEventListener('keydown', rest); };
  }, [phase]);
  return (
    <main className={`screen station stage-${stage} ${idle ? 'idle' : ''}`} data-phase={phase}>
      <Backdrop stage={stage} />
      <header className="bar">
        <Round i="back" label="Về bản đồ" onClick={onExit} />
        {top ?? <div className="progress" role="progressbar" aria-valuenow={at} aria-valuemax={total}><i style={{ width: part }} /><span style={{ left: part }}><Icon name="bone" /></span></div>}
        <Icon name={icon} className="bar-icon" />
      </header>
      <BonesBefore.Provider value={bones}>{children}</BonesBefore.Provider>
      {helper && <Pup pup={profile.pup} mood={mood} className="helper" />}
    </main>
  );
}
/** Games that fill the screen or already show a pup. */
export const quiet = ['runner', 'reply', 'missing', 'type', 'memory'];

export function Station({ station, profile, onExit, onWord, onSeen, onFinish, onReach }: Hooks & {
  station: StationData; profile: Profile; onFinish: (stars: number, tier: Tier, asked: string[]) => void; onReach: (at: number) => void;
}) {
  // Everything about this visit is fixed on entry, so saving progress mid-way cannot reshuffle it.
  const prepare = (tier: Tier, resume = 0) => {
    const plays = profile.plays[station.id] ?? 0;
    const warm = warmupFor(profile, station.id);
    const games = pickGames(station, plays, tier).map((id): Phase & { k: 'game' } => ({ k: 'game', id }));
    const split = plays === 0 && tier === 1 && LISTEN.includes(games[0].id) && firstHalf(station).length >= 4;
    const middle: Phase[] = split ? [{ k: 'learn', part: 'first' }, games[0], { k: 'learn', part: 'rest' }, games[1], { k: 'learn', part: 'talk' }, ...games.slice(2)] : [{ k: 'learn' }, ...games];
    const phases: Phase[] = [{ k: 'story' }, { k: 'warmup' }, ...middle, ...(station.reading ? [{ k: 'reading' } as const] : []), { k: 'quiz' }, { k: 'win' }];
    return { plays, warm, phases, tier, quiz: drawQuiz(station, profile, tier), seen: profile.seen, resume };
  };
  const [visit, setVisit] = useState(() => prepare(tierOf(profile, station.id), profile.resume?.id === station.id ? profile.resume.at : 0));
  const { phases, warm } = visit;
  const [at, setAt] = useState(0);
  const [stars, setStars] = useState(0);
  const [mood, setMood] = useState<Mood>('idle');
  const [tips, setTips] = useState(false);
  const phase = phases[at];
  const id = phase.k === 'game' ? phase.id : phase.k;
  useEffect(() => { void preload(linesOf(station)); }, [station]);
  const goTo = (n: number) => { setMood('idle'); setAt(n); if (phases[n].k !== 'win') onReach(n); };
  const next = () => goTo(phases[at + 1].k === 'warmup' && !warm.length ? at + 2 : at + 1);
  useEffect(() => { if (phase.k === 'game' || phase.k === 'warmup') onSeen(id); 
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  const before = phases[at - 1];
  const early = before?.k === 'learn' && before.part === 'first';
  const teach = (visit.seen[id] ?? 0) < 2;
  const shared = { stage: station.stage, teach, onWord, onMood: setMood };
  return (
    <Frame stage={station.stage} at={at} total={phases.length - 1} icon={station.icon} mood={mood} profile={profile} phase={id} onExit={onExit}
      helper={phase.k === 'quiz' || phase.k === 'warmup' || (phase.k === 'game' && !quiet.includes(phase.id))}>
      {phase.k === 'story' && <Story station={station} profile={profile} level={visit.tier} onLevel={(t) => setVisit(prepare(t))} resume={visit.resume > 1 ? () => goTo(Math.min(visit.resume, phases.length - 2)) : undefined} onNext={next} />}
      {phase.k === 'warmup' && <Quiz {...shared} questions={warm} intro={VI.warmup} onDone={next} />}
      {phase.k === 'learn' && <Learn key={`${at}${tips}`} part={phase.part} station={station} profile={profile} only={visit.plays === 0 && visit.tier === 1 ? undefined : tips ? 'grammar' : 'book'} onGrammar={() => setTips(true)} onNext={next} onWord={onWord} onMood={setMood} />}
      {phase.k === 'game' && <BuildOrPlay key={phase.id} id={phase.id} station={early ? { ...station, words: firstHalf(station) } : station} pup={profile.pup} talker={talkerOf(profile)} {...shared} onDone={next} />}
      {phase.k === 'reading' && <ReadingTask reading={station.reading!} shared={shared} onDone={next} />}
      {phase.k === 'quiz' && <Quiz {...shared} teach questions={visit.quiz} intro={VI.quiz} onDone={(first) => {
        const n = starsFor(first, visit.quiz.length);
        setStars(n);
        onFinish(n, visit.tier, visit.quiz.map((q) => q.id));
        next();
      }} />}
      {phase.k === 'win' && <Win profile={profile} stars={stars} text={station.rescued} sticker={station.icon} lines={[['vi', station.rescued]]} onExit={onExit} />}
    </Frame>
  );
}

/** A short text: listen to it line by line, then answer about it with the text still in view. */
function ReadingTask({ reading, shared, onDone }: { reading: Reading; shared: { onWord: Hooks['onWord']; onMood: (m: Mood) => void }; onDone: () => void }) {
  const [asking, setAsking] = useState(false);
  const [help, setHelp] = useState(false);
  const all = () => void say(...reading.text.map((t): Say => ['en', t]));
  useEffect(() => { void say(['vi', VI.reading], ...reading.text.map((t): Say => ['en', t])); }, [reading]);
  const text = <p className="passage" lang="en">{reading.text.map((t) => <button key={t} className="mini" onClick={() => void say(['en', t])}>{t}</button>)}</p>;
  if (asking) return <div className="read-ask">{text}<Quiz {...shared} teach questions={reading.questions} intro={VI.readAsk} onDone={onDone} /></div>;
  return (
    <section className="learn" data-step="reading">
      <div className="learn-card reading"><h2 className="long" lang="en">{reading.title}</h2>{help ? <p className="vi">{reading.vi}</p> : text}</div>
      <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={all} /><Big kind="white" onClick={() => setHelp(!help)}>{help ? 'English' : 'Tiếng Việt'}</Big><Round i="next" label="Tiếp" kind="go" onClick={() => { hush(); setAsking(true); }} /></div>
    </section>
  );
}

/** Every level is open: the app suggests one, the child decides. */
export const Levels = ({ at, won, onPick }: { at: Tier; /** Highest level passed; the harder ones not yet passed bring bones. */ won: number; onPick: (t: Tier) => void }) => (
  <div className="levels" role="group" aria-label="Chọn cấp độ">{([[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']] as const).map(([t, name]) => (
    <button key={t} data-level={t} className={t === at ? 'on' : ''} aria-pressed={t === at} onClick={() => { fx.tap(); if (t !== at) onPick(t); }}><span>{Array.from({ length: t }, (_, i) => <Glyph key={i} i="star" />)}</span>{name}{t <= won ? <small className="did"><Glyph i="check" /> Đã qua</small> : t > 1 && <small><Icon name="bone" />+{LEVEL_BONES}</small>}</button>
  ))}</div>
);

function Story({ station, profile, level, onLevel, resume, onNext }: { station: StationData; profile: Profile; level: Tier; onLevel: (t: Tier) => void; resume?: () => void; onNext: () => void }) {
  useEffect(() => { void say(['vi', station.story]); }, [station]);
  return (
    <section className="story">
      <Pup pup={profile.pup} className="hero" />
      <div className="bubble-box">
        <h1 lang="en">{station.title}</h1>
        <p>{station.story}</p>
        <Levels at={level} won={passed(profile, station.id)} onPick={onLevel} />
        <div className="row">
          <Round i="speaker" label="Nghe lại" kind="blue" onClick={() => void say(['vi', station.story])} />
          <Big onClick={resume ?? onNext}>{resume ? 'Học tiếp' : 'Đi thôi!'} <Glyph i="next" /></Big>
          {resume && <Big kind="white" onClick={onNext}>Từ đầu</Big>}
        </div>
      </div>
    </section>
  );
}

type Step = { k: 'word'; w: Word } | { k: 'check'; w: Word; options: Word[] } | { k: 'phrase'; en: string; vi: string } | { k: 'grammar'; g: GrammarStep } | { k: 'try'; q: Question };

/** New words in small bites: meet two, find one of them, and so on; then the grammar, one idea and one question at a time. */
function Learn({ station, profile, only, part, onGrammar, onNext, onWord, onMood }: {
  station: StationData; profile: Profile; part?: Part; only?: 'grammar' | 'book'; onGrammar: () => void; onNext: () => void; onWord: Hooks['onWord']; onMood: (m: Mood) => void;
}) {
  const steps = useMemo(() => {
    const out: Step[] = [];
    if (!only) {
      const half = firstHalf(station).length;
      station.words.forEach((w, i) => {
        if (part && (i < half ? 'first' : 'rest') !== part) return;
        out.push({ k: 'word', w });
        if (i % 2 === 1) {
          const target = station.words[i - Math.floor(Math.random() * 2)];
          const wrong = wrongFor(target, station.words.slice(0, i + 1), 2);
          if (wrong.length) out.push({ k: 'check', w: target, options: shuffle([target, ...wrong]) });
        }
      });
      if (!part || part === 'talk') station.phrases.forEach((p) => out.push({ k: 'phrase', ...p }));
    }
    if (!part || part === 'talk') for (const g of station.grammar) {
      out.push({ k: 'grammar', g });
      if (g.check) out.push({ k: 'try', q: { ...g.check, options: shuffle(g.check.options) } });
    }
    return out;
  }, [station, only, part]);
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const step = steps[i];
  const go = useCallback(() => {
    setWrong([]); setWon(false); onMood('idle');
    if (i === steps.length - 1) onNext(); else setI(i + 1);
  }, [i, steps.length, onNext, onMood]);
  const advance = useAdvance(go);
  const lines = linesFor(step, station.stage === 1);
  useEffect(() => {
    if (only !== 'book') void say(...(i === 0 ? [['vi', only ? VI.grammar : VI.learn] as const] : []), ...lines);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  if (only === 'book') return <WordBook station={station} onGrammar={onGrammar} onNext={onNext} />;
  const answer = step.k === 'check' ? step.w.id : step.k === 'try' ? step.q.answer : undefined;
  const pick = (id: string, el: Element) => {
    if (won || wrong.includes(id)) return;
    if (step.k === 'try' && !wrong.length) onWord(step.q.id, id === answer);
    if (id !== answer) { fx.wrong(); setWrong([...wrong, id]); void say(...lines); return; }
    fx.right();
    setWon(true);
    const p = middle(el);
    burst(p.x, p.y, 14);
    advance.win(say(['en', step.k === 'check' ? step.w.en : step.k === 'try' ? step.q.after : '']));
  };
  const face = (id: string) => `${wrong.includes(id) ? 'wrong' : ''} ${won && id === answer ? 'right' : ''} ${!won && wrong.length >= HINT_AFTER && id === answer ? 'hint' : ''}`;
  return (
    <section className="learn" onClick={answer ? advance.skip : undefined} data-step={step.k} data-answer={answer}>
      <div className={`learn-card ${step.k}`} key={i}>
        {step.k === 'word' && <><button className="learn-art" aria-label="Nghe" onClick={() => { fx.tap(); void say(...lines); }}><WordArt art={step.w.art} /></button><div><h2 lang="en">{step.w.en}</h2><p className="vi">{step.w.vi}</p><p className="sentence" lang="en">{step.w.sentence}</p></div></>}
        {step.k === 'check' && <div className="cards">{step.options.map((o) => <button key={o.id} data-opt={o.id} className={`card ${face(o.id)}`} onClick={(e) => pick(o.id, e.currentTarget)}><WordArt art={o.art} /></button>)}</div>}
        {step.k === 'phrase' && <><Pup pup={profile.pup} mood="happy" className="learn-pup" /><div><h2 className="long" lang="en">{step.en}</h2><p className="vi">{step.vi}</p></div></>}
        {step.k === 'grammar' && <Grammar station={station} g={step.g} />}
        {step.k === 'try' && (
          <><p className="try-ask" lang={step.q.ask ? 'vi' : 'en'}>{step.q.ask ?? step.q.text!.split('___').map((t, n) => <Fragment key={n}>{n > 0 && <b className={won ? 'filled' : ''}>{won ? step.q.options.find((o) => o.id === answer)!.text : '\u00a0'}</b>}{t}</Fragment>)}</p>
            <div className={`answers ${step.q.ask ? '' : 'short'}`}>{step.q.options.map((o) => <button key={o.id} data-opt={o.id} lang="en" className={`answer ${face(o.id)}`} onClick={(e) => pick(o.id, e.currentTarget)}>{o.text}</button>)}</div></>
        )}
      </div>
      <div className="row">
        <Round i="speaker" label="Nghe lại" kind="blue" onClick={() => void say(...(won && step.k === 'try' ? [['en', step.q.after] as const] : lines))} />
        <span className="progress mini-bar"><i style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></span>
        {answer ? (advance.button ?? <span className="round go ghost" aria-hidden="true"><Glyph i="next" /></span>) : <Round i="next" label="Tiếp" kind="go" onClick={go} />}
      </div>
    </section>
  );
}

function linesFor(step: Step, spokenMeaning: boolean): Say[] {
  switch (step.k) {
    case 'word': return [['en', step.w.en], ...(spokenMeaning ? [['vi', step.w.vi] as const, ['en', step.w.en] as const] : []), ['en', step.w.sentence]];
    case 'check': return [['en', needsSentence(step.w) ? step.w.sentence : step.w.en]];
    case 'phrase': return [['en', step.en], ...(spokenMeaning ? [['vi', step.vi] as const, ['en', step.en] as const] : [])];
    case 'grammar': return [['vi', step.g.body], ...step.g.examples.map((e): Say => ['en', e.en])];
    case 'try': return [['vi', step.q.ask ?? VI.gap]];
  }
}

/** One idea, its examples, and the mistake children often make. */
function Grammar({ station, g }: { station: StationData; g: GrammarStep }) {
  // The youngest cannot read the examples, so each one brings its picture.
  const art = (en: string) => (station.stage === 1 ? station.words.find((w) => en.toLowerCase().includes(w.en.toLowerCase()))?.art : undefined);
  return (
    <div className={`grammar ${station.stage === 1 ? 'small' : ''}`}><h2 className="long">{g.title}</h2><p><GrammarText body={g.body} /></p>
      <ul>{g.examples.map((e) => { const a = art(e.en); return <li key={e.en}><button onClick={() => void say(['en', e.en])}>{a ? <WordArt art={a} /> : <Glyph i="speaker" />}<span><b lang="en">{e.en}</b><small>{e.vi}</small></span></button></li>; })}</ul>
      {g.mistake && <button className="mistake" onClick={() => void say(['en', g.mistake!.right])}><s lang="en">{g.mistake.wrong}</s><b lang="en">{g.mistake.right}</b><small>{g.mistake.why}</small></button>}</div>
  );
}
export const GrammarText = ({ body }: { body: string }) => <>{pieces(body).map((p, i) => (p.en ? <b key={i} lang="en">{p.text}</b> : p.text))}</>;

/** On a replay the words are laid out like a picture book, to peek at and move on. */
function WordBook({ station, onGrammar, onNext }: { station: StationData; onGrammar: () => void; onNext: () => void }) {
  useEffect(() => { void say(['vi', VI.book]); }, []);
  return (
    <section className="learn" data-step="book">
      <div className={`book ${station.words.length > 8 ? 'many' : ''}`}>{station.words.map((w) => <button key={w.id} onClick={() => void say(['en', w.en])}><WordArt art={w.art} /><b lang="en">{w.en}</b><small>{w.vi}</small></button>)}</div>
      <div className="row"><Big kind="white" onClick={onGrammar}>Bí kíp <Glyph i="book" /></Big><Big onClick={onNext}>Chơi thôi! <Glyph i="next" /></Big></div>
    </section>
  );
}

export function Win({ profile, stars, text, sticker, lines, onExit, guest, more }: { profile: Profile; more?: ReactNode; /** Joins the cheering pups, like a boss who became a friend. */ guest?: ReactNode; stars?: number; text: string; sticker: string; lines: Say[]; onExit: () => void }) {
  const pups = useRef(shuffle(PUP_IDS.filter((p) => p !== profile.pup)).slice(0, 4)).current;
  useEffect(() => {
    fx.win();
    burstCentre(80);
    const t = setTimeout(() => burstCentre(60), 900);
    void say(...lines);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // A second go for the same stars brings no bones.
  const bones = earned(profile) - useContext(BonesBefore);
  return (
    <section className="win">
      <div className="win-pups">{[pups[0], pups[1], profile.pup, pups[2], pups[3]].map((p) => <Pup key={p} pup={p} mood="happy" className={p === profile.pup ? 'me' : ''} />)}{guest}</div>
      <div className="bubble-box centre">
        {stars !== undefined && <Stars n={stars} />}
        <p>{text}</p>
        {more}
        <div className="row"><div className="sticker fresh"><Icon name={sticker} /></div>{bones > 0 && <span className="won-bones"><Icon name="bone" />+{bones}</span>}<Big onClick={onExit}>Về bản đồ <Glyph i="next" /></Big></div>
      </div>
    </section>
  );
}

/** A two-minute mix of words that are due, once a day (or more, for fun). */
export function Mission({ profile, onExit, onWord, onFinish }: Omit<Hooks, 'onSeen'> & { profile: Profile; onFinish: () => void }) {
  const [questions] = useState(() => missionFor(profile));
  const [mood, setMood] = useState<Mood>('idle');
  const [won, setWon] = useState(false);
  useEffect(() => { void preload(questions.flatMap((q): Say[] => [...(q.say ? [['en', q.say] as const] : []), ['en', q.after]])); }, [questions]);
  return (
    <Frame stage={profile.stage} at={won ? 1 : 0} total={1} icon="calendar" mood={mood} profile={profile} phase={won ? 'win' : 'mission'} helper={!won} onExit={onExit}>
      {won ? <Win profile={profile} text={VI.stamp} sticker="paw-prints" lines={[['vi', VI.stamp]]} onExit={onExit} />
        : <Quiz questions={questions} intro={VI.mission} teach onWord={onWord} onMood={setMood} onDone={() => { onFinish(); setWon(true); }} />}
    </Frame>
  );
}
