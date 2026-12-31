import { useEffect, useMemo, useRef, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import { burst, burstCentre } from '../art/confetti';
import { Pup } from '../art/Pup';
import { Big, Glyph, Round, Stars } from '../art/Ui';
import { Icon } from '../art/WordArt';
import { middle } from '../games/PictureGames';
import { fx, hush, preload, say, type Say } from '../lib/sound';
import { isLittle } from '../lib/address';
import type { Profile, PupId } from '../lib/store';
import { Frame } from '../screens/Station';
import { mathCourse, MATH_VIEWS } from './courses';
import { MAGIC, type Magic } from './magic';
import { MagicShow } from './Magic';
import { f, rand } from './kit';
import { Mtext, Pic } from './Pic';
import { Face, Pad, Play } from './Play';
import { GOALS, problemOf, secretsOf, starsOf, triesOf, type Secret, type Step, type Task } from './secrets';
import { MV, YES } from './text';
import type { Problem } from './types';
import { clip, speak } from './voice';

export const shortRace = (answer: number, steps: number) => `Đáp án ${f(answer)}. Bí kíp chỉ cần ${steps} bước!`;
const value = (t: string) => Number(t.replace(/\u00a0/g, '').replace(',', '.'));
const spoken = (s: Step): Say[] => [...speak(`${s.do}.`), ...speak(`Vì ${s.because}`)];

/** The book of quick tricks: every class can be opened, the child's own comes first. */
export function Secrets({ profile, onExit, onRecord }: { profile: Profile; onExit: () => void; onRecord: (id: string, n: number) => void }) {
  const [course, setCourse] = useState<number>(profile.maths);
  const [open, setOpen] = useState<Secret | null>(null);
  const [magic, setMagic] = useState(false);
  const [show, setShow] = useState<Magic | null>(null);
  useEffect(() => { if (!open && !show) void say(clip(magic ? MV.magic : MV.secrets)); return hush; }, [open, show, magic]);
  if (show) return <MagicShow key={show.id} trick={show} profile={profile} onExit={() => setShow(null)} onRecord={(n) => onRecord(show.id, n)} />;
  if (open) return <Lesson key={open.id} secret={open} profile={profile} onExit={() => setOpen(null)} onRecord={(n) => onRecord(open.id, n)} />;
  const { scene } = mathCourse(course);
  return (
    <main className={`screen play secrets stage-${scene}`}><Backdrop stage={scene} />
      <header className="bar"><Round i="back" label="Về bản đồ" onClick={onExit} /><nav className="stages kinds">{([[false, 'Tính nhanh', 'high-voltage'], [true, 'Ảo thuật', 'magic-wand']] as const).map(([k, name, icon]) => <button key={name} data-kind={k ? 'magic' : 'quick'} className={k === magic ? 'on' : ''} aria-pressed={k === magic} onClick={() => { fx.tap(); setMagic(k); }}><Icon name={icon} />{name}</button>)}</nav><span className="round ghost-space" /></header>
      {magic ? <div className="secret-list">{MAGIC.map((m) => <button key={m.id} data-magic={m.id} onClick={() => { fx.right(); setShow(m); }}><Icon name={m.icon} /><span><b>{m.title}</b><em>{m.sub}</em><small>{(profile.records[m.id] ?? 0) > 1 ? 'Đã diễn cho cả nhà' : profile.records[m.id] ? 'Đã tập xong' : mathCourse(m.course).age + (m.course > 1 ? ' trở lên' : '')}</small></span></button>)}</div> : <><nav className="stages">{MATH_VIEWS.map((c) => <button key={c.id} data-class={c.id} className={c.id === course ? 'on' : ''} onClick={() => { fx.tap(); setCourse(c.id); }}><Icon name={c.icon} />{c.age}</button>)}</nav>
      <div className="secret-list">{secretsOf(course).map((s) => {
        const best = profile.records[s.id];
        return <button key={s.id} data-secret={s.id} onClick={() => { fx.right(); setOpen(s); }}><Icon name={s.icon} /><span><b>{s.title}</b><em><Mtext t={s.sub} /></em><small><Stars n={starsOf(course, best ?? 0)} />{best ? `Kỉ lục: ${best} câu` : 'Chưa thử'}</small></span></button>;
      })}</div></>}
    </main>
  );
}

type Phase = 'race' | 'steps' | 'why' | 'try' | 'sprint';
const PHASES: Phase[] = ['race', 'steps', 'why', 'try', 'sprint'];

function Lesson({ secret, profile, onExit, onRecord }: { secret: Secret; profile: Profile; onExit: () => void; onRecord: (n: number) => void }) {
  const [at, setAt] = useState(0);
  const phase = PHASES[at];
  const { scene } = mathCourse(secret.course);
  const typing = secret.course > 2;
  const [tries] = useState(() => triesOf(secret, rand()));
  const go = (n: number) => { hush(); setAt(n); };
  useEffect(() => { void preload([clip(MV.race), ...speak(secret.rule), ...speak(secret.why.body), ...secret.example.fast.flatMap(spoken), ...tries.flatMap((p) => [...speak(p.ask), ...speak(p.why)]), clip(MV.sprint)]); }, [secret, tries]);
  return (
    <Frame stage={scene} at={at} total={PHASES.length} icon={secret.icon} mood="idle" profile={profile} phase={phase} helper={false} onExit={onExit}>
      {phase === 'race' && <Race secret={secret} pup={profile.pup} onNext={() => go(1)} onSprint={profile.records[secret.id] ? () => go(4) : undefined} />}
      {phase === 'steps' && <Steps task={secret.example} rule={secret.rule} onNext={() => go(2)} />}
      {phase === 'why' && <Why secret={secret} onNext={() => go(3)} />}
      {phase === 'try' && <Play problems={tries} skin="plain" intro={MV.tryIt} teach type={typing} pup={profile.pup} stage={scene} onMood={() => {}} onDone={() => go(4)} />}
      {phase === 'sprint' && <Sprint secret={secret} best={profile.records[secret.id] ?? 0} pup={profile.pup} typing={typing} onRecord={onRecord} onLesson={() => go(1)} onExit={onExit} />}
    </Frame>
  );
}

/** Both ways on the same problem. The usual way writes a line at least as fast as the quick one, so the race is fair. */
function Race({ secret, pup, onNext, onSprint }: { secret: Secret; pup: PupId; onNext: () => void; onSprint?: () => void }) {
  const { slow, fast, ask, pic, answer } = secret.example;
  const [run, setRun] = useState(false);
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  useEffect(() => { void say(clip(MV.race), ...(isLittle() ? speak(ask) : [])); }, [ask]);
  useEffect(() => {
    if (!run) return;
    const quick = setInterval(() => setA((n) => Math.min(n + 1, fast.length)), 1100);
    const usual = setInterval(() => setB((n) => Math.min(n + 1, slow.length)), Math.max(300, Math.min(1100, 11000 / slow.length)));
    return () => { clearInterval(quick); clearInterval(usual); };
  }, [run, fast.length, slow.length]);
  const won = a === fast.length;
  useEffect(() => { if (won) { fx.win(); burstCentre(40); if (isLittle()) void say(...speak(shortRace(answer, fast.length))); } }, [won, answer, fast.length]);
  const other: PupId = pup === 'tia' ? 'bo' : 'tia';
  const lane = (kind: 'quick' | 'usual', name: string, who: PupId, lines: string[], n: number) => (
    <section className={`lane ${kind} ${n === lines.length ? 'end' : ''}`}><h3>{name}<small>{n}/{lines.length} bước</small></h3>
      <div className="lane-road"><i style={{ width: `${(n / lines.length) * 100}%` }} /><span style={{ left: `calc(${n / lines.length} * (100% - 74px))` }}><Pup pup={who} mood={n === lines.length ? 'happy' : 'idle'} /></span></div>
      <ol>{lines.slice(0, n).map((t, i) => <li key={i}><Mtext t={t} /></li>).slice(-5)}</ol>
    </section>
  );
  return (
    <div className="race" data-won={won || undefined}>
      <div className="mask"><p><Mtext t={ask} /></p></div>
      <div className="race-body">{pic && <div className="mpicture"><Pic p={pic} /></div>}
        <div className="lanes">{lane('quick', 'Bí kíp', pup, fast.map((s) => s.do), a)}{lane('usual', 'Cách thường', other, slow, b)}</div></div>
      <div className="row">{won ? <><p className="tag">{shortRace(answer, fast.length)}</p><Big onClick={onNext}>Học bí kíp <Glyph i="next" /></Big></>
        : <Big disabled={run} onClick={() => { hush(); setRun(true); }}>Xuất phát!</Big>}{onSprint && <Big kind="white" onClick={onSprint}>Phá kỉ lục</Big>}</div>
    </div>
  );
}

export const StepList = ({ steps }: { steps: Step[] }) => (
  <ol className="steps">{steps.map((s, i) => <li key={s.do}><i>{i + 1}</i><div><b><Mtext t={s.do} /></b><p><em>Vì</em> <Mtext t={s.because} /></p></div></li>)}</ol>
);

function Steps({ task, rule, onNext }: { task: Task; rule: string; onNext: () => void }) {
  const [n, setN] = useState(0);
  const tell = () => void say(...(n ? spoken(task.fast[n - 1]) : speak(rule)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(tell, [n]);
  return (
    <section className="learn" data-step="steps">
      <div className="secret-card"><p className="rule"><Icon name="high-voltage" /><span><Mtext t={rule} /></span></p>
        <div className="secret-row">{task.pic && <div className="mpicture"><Pic p={task.pic} /></div>}<div><h2><Mtext t={task.ask} /></h2><StepList steps={task.fast.slice(0, n)} /></div></div></div>
      <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={tell} /><Round i="next" label="Tiếp" kind="go" onClick={() => (n < task.fast.length ? setN(n + 1) : onNext())} /></div>
    </section>
  );
}

function Why({ secret, onNext }: { secret: Secret; onNext: () => void }) {
  const tell = () => void say(...speak(secret.why.body), ...(secret.when ? speak(`Dùng khi nào? ${secret.when}`) : []));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(tell, []);
  return (
    <section className="learn" data-step="why">
      <div className="secret-card why"><h2>Vì sao lúc nào cũng đúng?</h2>{secret.why.pic && <div className="mpicture"><Pic p={secret.why.pic} /></div>}<p className="reason"><Mtext t={secret.why.body} /></p>{secret.when && <p className="when"><b>Dùng khi nào?</b> <Mtext t={secret.when} /></p>}</div>
      <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={tell} /><Round i="next" label="Tiếp" kind="go" onClick={onNext} /></div>
    </section>
  );
}

const MINUTE = 60_000;
const YOUNG_ROUND = 8;
type Item = { task: Task; p: Problem };

/** One minute against the child's own best. A slip stops the clock and shows the quick way; the youngest have no clock. */
function Sprint({ secret, best, pup, typing, onRecord, onLesson, onExit }: { secret: Secret; best: number; pup: PupId; typing: boolean; onRecord: (n: number) => void; onLesson: () => void; onExit: () => void }) {
  const timed = secret.course > 1;
  const r = useMemo(() => rand(), []);
  const draw = (last?: Item): Item => { for (let i = 0; ; i++) { const task = secret.make(r); if (i > 20 || task.ask + task.answer !== (last ? last.task.ask + last.task.answer : '')) { const p = problemOf(r, task); return { task, p: { ...p, options: r.mix(p.options!) } }; } } };
  const [state, setState] = useState<'ready' | 'run' | 'slip' | 'over'>('ready');
  const [now, setNow] = useState<Item>(() => draw());
  const [turn, setTurn] = useState(0);
  const [score, setScore] = useState(0);
  const [row, setRow] = useState(0);
  const [left, setLeft] = useState(MINUTE);
  const [before, setBefore] = useState(best);
  useEffect(() => { void say(clip(timed ? MV.sprint : MV.sprintYoung)); }, [timed]);
  useEffect(() => {
    if (state !== 'run' || !timed) return;
    let last = performance.now();
    // A hidden tab may skip ticks; that time is not taken from the child.
    const t = setInterval(() => { const n = performance.now(); const gone = document.hidden ? 0 : Math.min(n - last, 300); last = n; setLeft((x) => Math.max(0, x - gone)); }, 100);
    return () => clearInterval(t);
  }, [state, timed]);
  // A second tap of a double tap would land on the next problem, or on a button of the next card.
  const shown = useRef(0);
  const early = () => performance.now() - shown.current < 350;
  useEffect(() => { shown.current = performance.now(); }, [turn, state]);
  // A child who can not read hears each question, and the reason after a slip.
  useEffect(() => { if (!isLittle()) return; if (state === 'run') void say(...speak(now.task.ask)); if (state === 'slip') void say(...now.task.fast.flatMap(spoken)); }, [now, state]);
  const finish = () => {
    setState('over'); onRecord(score);
    const top = score > before;
    if (top) { fx.win(); burstCentre(90); }
    void say(clip(top ? MV.record : timed ? MV.sprintEnd : YES[2]));
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (state === 'run' && (left <= 0 || (!timed && turn >= YOUNG_ROUND))) finish(); }, [left, turn, state]);
  const next = () => { setNow((x) => draw(x)); setTurn((n) => n + 1); };
  const start = () => { hush(); setBefore((b) => Math.max(b, score)); setScore(0); setRow(0); setTurn(0); setLeft(MINUTE); setNow(draw()); setState('run'); };
  const again = () => { if (!early()) start(); };
  const leave = () => { if (!early()) onExit(); };
  const answer = (t: string, at: { x: number; y: number }) => {
    // Typing needs no guard: a second OK finds an empty box.
    if (state !== 'run' || (!typing && early())) return false;
    if (value(t) !== now.task.answer) { fx.wrong(); setRow(0); setState('slip'); return false; }
    fx.right(); burst(at.x, at.y, 10); setScore(score + 1); onRecord(score + 1); setRow((n) => n + 1); next();
    return true;
  };
  if (state === 'ready') return (
    <section className="story"><Pup pup={pup} mood="happy" className="hero" /><div className="bubble-box"><h1 className="mtitle">{timed ? 'Thử tốc độ 60 giây' : 'Nhìn nhanh nào!'}</h1><p>{timed ? MV.sprint : MV.sprintYoung}</p>
      {best > 0 && <p className="best"><Icon name="trophy" /> Kỉ lục: {best} câu</p>}<div className="row"><Big onClick={start}>Bắt đầu <Glyph i="next" /></Big></div></div></section>
  );
  if (state === 'over') return (
    <section className="story over"><Pup pup={pup} mood="happy" className="hero" /><div className="bubble-box centre"><Stars n={starsOf(secret.course, score)} /><h1 className="mtitle">{score} câu đúng</h1>
      <p>{score > before ? 'Kỉ lục mới!' : `Kỉ lục: ${before} câu.`}{starsOf(secret.course, score) < 3 && ` Đúng ${GOALS[secret.course][starsOf(secret.course, score)]} câu thì được thêm sao.`}</p>
      <div className="row"><Big onClick={again}>Chơi lại</Big><Big kind="white" onClick={leave}>Bí kíp khác</Big></div></div></section>
  );
  const { p, task } = now;
  return (
    <div className={`game mplay sprint ${typing ? 'padded' : ''} ${p.pic ? 'has-pic' : ''}`} data-kind="sprint" data-state={state} data-answer={p.answer} data-round={turn}>
      <div className="sprint-top"><b className="sprint-score" key={score}><Glyph i="star" />{score}</b>{row > 2 && <b className="combo" key={`c${row}`}>{row} câu liền!</b>}
        <span className={`clock ${left < 10_000 ? 'soon' : ''}`}><i style={{ width: `${timed ? (left / MINUTE) * 100 : (turn / YOUNG_ROUND) * 100}%` }} /></span><b className="sprint-left">{timed ? `${Math.ceil(left / 1000)} giây` : `${Math.min(turn + 1, YOUNG_ROUND)}/${YOUNG_ROUND}`}</b>
        </div>
      <div className={`mask ${p.ask.length > 70 ? 'long' : p.ask.length < 18 ? 'short' : ''}`}><p><Mtext t={p.ask} /></p></div>
      <div className="mbody">{p.pic && <div className="mpicture"><Pic p={p.pic} /></div>}
        {typing && state === 'run' ? <Pad key={turn} answer={p.answer} won={false} hint={false} onTry={answer} />
          : !typing && <div className="answers manswers short n4" key={turn}>{p.options!.map((o) => <button key={o.id} data-opt={o.id} className="answer" onClick={(e) => answer(o.text!, middle(e.currentTarget))}><Face o={o} /></button>)}</div>}</div>
      {state === 'slip' && <div className="prize slip"><div className="bubble-box"><h1 className="mtitle">Dùng bí kíp nhé!</h1><p className="slip-ask"><Mtext t={p.ask} /></p><div className="secret-row">{task.pic && <div className="mpicture"><Pic p={task.pic} /></div>}<StepList steps={task.fast} /></div>
        <div className="row"><Round i="speaker" label="Nghe giải thích" kind="blue" onClick={() => void say(...task.fast.flatMap(spoken))} /><Big onClick={() => { hush(); setState('run'); next(); }}>Câu tiếp <Glyph i="next" /></Big></div></div></div>}
      {state === 'run' && turn === 0 && <button className="sprint-back" onClick={onLesson}>Xem lại bí kíp</button>}
    </div>
  );
}
