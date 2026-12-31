import { useCallback, useEffect, useMemo, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import { Boss } from '../art/Boss';
import type { Mood } from '../art/Pup';
import { Pup } from '../art/Pup';
import { Big, Glyph, Round } from '../art/Ui';
import { Icon } from '../art/WordArt';
import { VI } from '../content/speech';
import type { StageId, Tier } from '../content/types';
import { shuffle, starsFor } from '../lib/quiz';
import { fx, hush, preload, say, type Say } from '../lib/sound';
import { passed, tierOf, type Profile } from '../lib/store';
import { Frame, Levels, Win } from '../screens/Station';
import { BossBar, BossIntro, useBoss } from '../screens/BossFight';
import { rand } from './kit';
import { PASS } from '../lib/lesson';
import { mathStation, type MATH_VIEWS } from './courses';
import { forGame, gamesFor, gamesOf, memId, missionFor, newSeen, openMaths, pairsFor, quizFor, testOf, warmupFor } from './lesson';
import { Pic, Mtext } from './Pic';
import { GAME_INTRO, Match, Play } from './Play';
import { MV, YES } from './text';
import type { Card, MathGame, MathStation as Data, Problem } from './types';
import { NUMBER_CLIPS, clip, speak } from './voice';

export interface MathHooks { onExit: () => void; /** A skill was tested: remembered or not. */ onSkill: (id: string, ok: boolean) => void; onSeen: (game: string) => void }
type Phase = { k: 'story' | 'warmup' | 'learn' | 'quiz' | 'win' } | { k: 'game'; id: MathGame };
const linesOf = (list: Problem[]): Say[] => list.flatMap((p) => [...speak(p.ask), ...speak(p.why)]);
const numbers = (stage: StageId): Say[] => NUMBER_CLIPS.slice(0, stage === 1 ? 21 : undefined).map((t) => ['vi', t]);

export function MathStation({ station, stage, profile, onExit, onSkill, onSeen, onFinish, onReach }: MathHooks & {
  station: Data; stage: StageId; profile: Profile; onFinish: (stars: number, tier: Tier) => void; onReach: (at: number) => void;
}) {
  const prepare = (tier: Tier, resume = 0) => {
    const plays = profile.plays[station.id] ?? 0;
    const seen = newSeen();
    const games = gamesFor(station, plays);
    const phases: Phase[] = [{ k: 'story' }, { k: 'warmup' }, { k: 'learn' }, ...games.map((id): Phase => ({ k: 'game', id })), { k: 'quiz' }, { k: 'win' }];
    return {
      plays, tier, phases, warm: warmupFor(profile, station.id), seen: profile.seen,
      sets: Object.fromEntries(games.filter((g) => g !== 'memory').map((g) => [g, forGame(station, g, tier, seen)])) as Partial<Record<MathGame, Problem[]>>,
      quiz: quizFor(station, tier, seen),
      pairs: games.includes('memory') ? pairsFor(station, tier) : [], resume,
    };
  };
  const [visit, setVisit] = useState(() => prepare(tierOf(profile, station.id), profile.resume?.id === station.id ? profile.resume.at : 0));
  const { phases, warm, tier } = visit;
  const [at, setAt] = useState(0);
  const [stars, setStars] = useState(0);
  const [mood, setMood] = useState<Mood>('idle');
  const phase = phases[at];
  const id = phase.k === 'game' ? phase.id : phase.k;
  const young = profile.maths === 1 || station.id.startsWith('m1-');
  useEffect(() => { void preload([...speak(station.story), ...station.cards.flatMap((c) => [...speak(c.body), ...speak(c.because?.body ?? '')]), ...linesOf([...visit.warm, ...Object.values(visit.sets).flat(), ...visit.quiz]), ...numbers(stage), ...speak(station.rescued)]); }, [station, stage, visit]);
  const goTo = (n: number) => { setMood('idle'); setAt(n); if (phases[n].k !== 'win') onReach(n); };
  // Children who know the station go straight to playing; the lesson stays one tap away.
  const skip = (n: number): number => ((phases[n].k === 'warmup' && !warm.length) || (phases[n].k === 'learn' && (visit.plays > 0 || tier > 1)) ? skip(n + 1) : n);
  const next = () => goTo(skip(at + 1));
  useEffect(() => { if (phase.k === 'game') onSeen(`m-${id}`);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  const teach = (visit.seen[`m-${id}`] ?? 0) < 2;
  const shared = { pup: profile.pup, stage, onMood: setMood };
  return (
    <Frame stage={stage} at={at} total={phases.length - 1} icon={station.icon} mood={mood} profile={profile} phase={id} onExit={onExit} helper={phase.k === 'quiz' || phase.k === 'warmup'}>
      {phase.k === 'story' && <Story station={station} profile={profile} resume={visit.resume > 1 ? () => goTo(Math.min(visit.resume, phases.length - 2)) : undefined} level={tier} onLevel={(t) => setVisit(prepare(t))} again={visit.plays > 0 || tier > 1 ? () => goTo(2) : undefined} onNext={next} />}
      {phase.k === 'warmup' && <Play {...shared} problems={warm} skin="plain" intro={MV.warmup} teach type={!young} onDone={next} />}
      {phase.k === 'learn' && <Learn station={station} {...shared} onDone={next} />}
      {phase.k === 'game' && (phase.id === 'memory'
        ? <Match key="memory" pairs={visit.pairs} intro={GAME_INTRO.memory} teach={teach} onMood={setMood} onDone={next} />
        : <Play key={phase.id} {...shared} problems={visit.sets[phase.id]!} skin={phase.id === 'hands' ? 'plain' : phase.id} intro={GAME_INTRO[phase.id]} teach={teach} type={phase.id === 'rocket'} onDone={next} />)}
      {phase.k === 'quiz' && <Play key="quiz" {...shared} problems={visit.quiz} skin="plain" intro={MV.quiz} teach coverHelp={Number(station.id[1]) > 3} type={!young && tier > 1} onDone={(first) => {
        const n = starsFor(first, visit.quiz.length);
        setStars(n);
        onSkill(memId(station.id), n === 3);
        onFinish(n, tier);
        next();
      }} />}
      {phase.k === 'win' && <Win profile={profile} stars={stars} text={station.rescued} sticker={station.icon} lines={speak(station.rescued)} onExit={onExit} />}
    </Frame>
  );
}

function Story({ station, profile, level, onLevel, resume, again, onNext }: { station: Data; profile: Profile; level: Tier; onLevel: (t: Tier) => void; resume?: () => void; again?: () => void; onNext: () => void }) {
  const tell = useCallback(() => void say(...speak(station.story)), [station]);
  useEffect(tell, [tell]);
  return (
    <section className="story"><Pup pup={profile.pup} className="hero" />
      <div className="bubble-box"><h1 className="mtitle">{station.title}</h1><p>{station.story}</p>
        <Levels at={level} won={passed(profile, station.id)} onPick={onLevel} />
        <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={tell} /><Big onClick={resume ?? onNext}>{resume ? 'Học tiếp' : 'Đi thôi!'} <Glyph i="next" /></Big>
          {resume ? <Big kind="white" onClick={onNext}>Từ đầu</Big> : again && <Big kind="white" onClick={again}>Xem cách làm</Big>}</div></div>
    </section>
  );
}

/** One idea at a time, each followed by a problem of the same kind. */
function Learn({ station, onDone, ...shared }: { station: Data; pup: Profile['pup']; stage: StageId; onMood: (m: Mood) => void; onDone: () => void }) {
  const steps = useMemo(() => station.cards.flatMap((c, i): (Card | Problem)[] => [c, ...(c.because ? [{ title: 'Vì sao lại thế?', why: true, ...c.because }] : []), station.gens[c.gen ?? Math.min(i, station.gens.length - 1)](rand(), 1)]), [station]);
  const [i, setI] = useState(0);
  const step = steps[i];
  const go = () => { shared.onMood('idle'); if (i === steps.length - 1) onDone(); else setI(i + 1); };
  const tell = () => void say(...(i === 0 ? [clip(MV.learn)] : []), ...('body' in step ? speak(step.body) : []));
  useEffect(() => { if ('body' in step) tell();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);
  if (!('body' in step)) return <Play key={i} {...shared} problems={[step]} skin="plain" intro={MV.tryIt} teach={!steps.slice(0, i).some((x) => 'ask' in x)} type={false} single onDone={go} />;
  return (
    <section className="learn" data-step="card">
      <div className={`learn-card mcard ${step.trick || step.why ? 'trick' : ''}`} key={i}>{(step.trick || step.why) && <em className="mtrick">{step.why ? 'Giải thích' : 'Tính nhanh'}</em>}<h2 className="long">{step.title}</h2>{step.pic && <div className="mpicture"><Pic p={step.pic} live /></div>}<p><Mtext t={step.body} /></p></div>
      <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={tell} /><span className="progress mini-bar"><i style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></span><Round i="next" label="Tiếp" kind="go" onClick={go} /></div>
    </section>
  );
}

export function MathMission({ profile, stage, onExit, onSkill, onFinish }: Omit<MathHooks, 'onSeen'> & { profile: Profile; stage: StageId; onFinish: () => void }) {
  const [{ problems, from }] = useState(() => missionFor(profile));
  const [mood, setMood] = useState<Mood>('idle');
  const [won, setWon] = useState(false);
  useEffect(() => { void preload([...linesOf(problems), ...numbers(stage)]); }, [problems, stage]);
  return (
    <Frame stage={stage} at={won ? 1 : 0} total={1} icon="calendar" mood={mood} profile={profile} phase={won ? 'win' : 'mission'} helper={!won} onExit={onExit}>
      {won ? <Win profile={profile} text={VI.stamp} sticker="paw-prints" lines={[clip(VI.stamp)]} onExit={onExit} />
        : <Play problems={problems} skin="plain" intro={MV.mission} teach type={profile.maths > 1} pup={profile.pup} stage={stage} onMood={setMood} onAnswer={(i, ok) => onSkill(memId(from[i]), ok)} onDone={() => { onFinish(); setWon(true); }} />}
    </Frame>
  );
}

type View = (typeof MATH_VIEWS)[number];
/** Chapter challenge or final test; finishing is always enough to go on. */
export function MathTest({ profile, course, chapter, onExit, onFinish, onOpen }: { /** Goes to a station that needs another look. */ onOpen: (id: string) => void; profile: Profile; course: View; chapter: number; onExit: () => void; onFinish: (percent: number) => void }) {
  const ch = course.chapters[chapter];
  const [{ problems, from }] = useState(() => (ch ? testOf(ch.stations, 10) : testOf(course.chapters.flatMap((c) => c.stations), course.id === 1 ? 12 : 20)));
  const [mood, setMood] = useState<Mood>('idle');
  const [first, setFirst] = useState<number | null>(null);
  const boss = useBoss(problems.length);
  const [met, setMet] = useState(!ch);
  const [missed, setMissed] = useState<string[]>([]);
  useEffect(() => { void preload([...linesOf(problems), ...numbers(course.scene)]); }, [problems, course]);
  const percent = Math.round(((first ?? 0) / problems.length) * 100);
  const text = ch ? (percent < PASS ? VI.bossTired : VI.bossFriend) : percent < PASS ? VI.again : VI.finalDone;
  return (
    <Frame stage={course.scene} at={first === null ? 0 : 1} total={1} icon={ch ? 'wrapped-gift' : 'graduation-cap'} mood={mood} profile={profile} phase={!met ? 'story' : first === null ? 'test' : 'win'} helper={met && first === null} onExit={onExit} top={met && first === null && ch ? <BossBar kind={chapter} boss={boss} /> : undefined}>
      {!met ? <BossIntro kind={chapter} profile={profile} onGo={() => setMet(true)} /> : first === null
        ? <Play problems={problems} skin="plain" intro={ch ? VI.challenge : VI.final} teach type={course.id > 1} pup={profile.pup} stage={course.scene} onMood={setMood} onAnswer={(i, ok) => { boss.answer(ok); if (!ok) setMissed((m) => [...new Set([...m, from[i]])]); }} onDone={(n) => { setFirst(n); onFinish(Math.round((n / problems.length) * 100)); }} />
        : <Win profile={profile} stars={starsFor(first, problems.length)} text={`${first}/${problems.length} câu đúng. ${text}`} sticker={ch?.prize ?? (percent < PASS ? course.icon : 'graduation-cap')} lines={[ch ? ['vi', text] : clip(text)]} onExit={onExit} more={missed.length > 0 && <div className="again"><span>Ôn lại:</span>{missed.slice(0, 2).map((id) => { const s = mathStation(id)!; return <button key={id} onClick={() => { fx.tap(); onOpen(id); }}><Icon name={s.icon} />{s.title}</button>; })}</div>} guest={ch && <Boss kind={chapter} mood={percent < PASS ? 'sleepy' : 'friend'} />} />}
    </Frame>
  );
}

const GAMES: Record<MathGame, [name: string, icon: string]> = { bubbles: ['Bắt bong bóng', 'bubbles'], runner: ['Cún chạy nhảy', 'person-running'], memory: ['Lật thẻ', 'joker'], rocket: ['Phóng tên lửa', 'rocket'], hands: ['Tự tay làm', 'raised-hand'] };
/** Free play with problems from a station the child has opened. */
export function MathPlayground({ profile, stage, onExit, onSeen }: Omit<MathHooks, 'onSkill'> & { profile: Profile; stage: StageId }) {
  const open = openMaths(profile);
  const games = (Object.keys(GAMES) as MathGame[]).filter((g) => open.some((s) => gamesOf(s).includes(g)));
  const [now, setNow] = useState<{ id: MathGame; station: Data; problems: Problem[]; pairs: [string, string][]; teach: boolean } | null>(null);
  const [won, setWon] = useState(false);
  const [mood, setMood] = useState<Mood>('idle');
  useEffect(() => { void say(clip(VI.playground)); return hush; }, []);
  const start = (id: MathGame) => {
    fx.right();
    const fits = open.filter((s) => gamesOf(s).includes(id));
    const station = shuffle(fits.filter((s) => profile.stars[s.id]))[0] ?? fits[0];
    const tier = Math.min(tierOf(profile, station.id), Math.max(1, passed(profile, station.id))) as Tier;
    const problems = id === 'memory' ? [] : forGame(station, id, tier);
    void preload([...linesOf(problems), ...numbers(stage)]);
    setMood('idle'); setWon(false);
    setNow({ id, station, problems, pairs: id === 'memory' ? pairsFor(station, tier) : [], teach: (profile.seen[`m-${id}`] ?? 0) < 2 });
    onSeen(`m-${id}`);
  };
  if (now) {
    const back = () => { hush(); setNow(null); };
    return (
      <Frame stage={stage} at={won ? 1 : 0} total={1} icon={now.station.icon} mood={mood} profile={profile} phase={won ? 'win' : now.id} helper={false} onExit={back}>
        {won ? <Win profile={profile} text="Chơi giỏi quá!" sticker={now.station.icon} lines={[clip(YES[2])]} onExit={back} />
          : now.id === 'memory' ? <Match pairs={now.pairs} intro={GAME_INTRO.memory} teach={now.teach} onMood={setMood} onDone={() => setWon(true)} />
            : <Play problems={now.problems} skin={now.id === 'hands' ? 'plain' : now.id} intro={GAME_INTRO[now.id]} teach={now.teach} type={now.id === 'rocket'} pup={profile.pup} stage={stage} onMood={setMood} onDone={() => setWon(true)} />}
      </Frame>
    );
  }
  return (
    <main className={`screen play stage-${stage}`}><Backdrop stage={stage} />
      <header className="bar"><Round i="back" label="Về bản đồ" onClick={onExit} /><p className="tag">Sân chơi Toán</p><Icon name="video-game" className="bar-icon" /></header>
      <div className="arcade">{games.map((g) => <button key={g} data-game={g} onClick={() => start(g)}><Icon name={GAMES[g][1]} /><b>{GAMES[g][0]}</b></button>)}</div>
    </main>
  );
}
