import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { At } from '../art/Icon';
import { burst } from '../art/confetti';
import type { Mood } from '../art/Pup';
import { Glyph } from '../art/Ui';
import type { StageId } from '../content/types';
import { Track, middle } from '../games/PictureGames';
import { Prompt } from '../games/Prompt';
import { useAdvance } from '../games/useAdvance';
import { useMood } from '../games/useRounds';
import { isLittle } from '../lib/address';
import { answerQuiz, firstTryCount, isRepeat, showHint, startQuiz } from '../lib/quiz';
import { fx, say, type Say } from '../lib/sound';
import type { PupId } from '../lib/store';
import { rand } from './kit';
import { Make } from './Make';
import { Mtext, Pic } from './Pic';
import { MV, YES } from './text';
import type { MathGame, Opt, Problem } from './types';
import { clip, speak } from './voice';

export type Skin = 'plain' | 'bubbles' | 'runner' | 'rocket';
const TINTS = ['#ff7fc0', '#59b8f2', '#ffd02e', '#7fd05c'];
const value = (t: string) => Number(t.replace(/\u00a0/g, '').replace(',', '.'));
export const Face = ({ o }: { o: Opt }) => (o.pic ? <Pic p={o.pic} /> : <b className="mface" style={{ '--n': Math.max(2, (o.text ?? '').replace(/\d+\/\d+/g, '00').length) } as React.CSSProperties}><Mtext t={o.text ?? ''} /></b>);

/** What is said when the answer is right: the finished sum, or a cheer when there is nothing to fill in. */
const cheer = (p: Problem): Say[] => {
  const line = p.ask.split(/(?:[.:] )/).find((t) => /(^|[\s(])\?($|[\s)])/.test(t));
  const answer = p.options?.find((o) => o.id === p.answer)?.text;
  return line && answer && !/[\p{L}]{3}/u.test(line) ? speak(line.replace(/(^|[\s(])\?($|[\s)])/, `$1${answer.replace(/ .*/, '')}$2`)) : [clip(YES[Math.floor(Math.random() * YES.length)])];
};

/** Problems one after another. The skin decides how a choice is made; hands-on problems always bring their own tools. */
export function Play({ problems, skin, intro, teach, type, pup, stage, onDone, onMood, onAnswer, single, coverHelp }: {
  problems: Problem[]; skin: Skin; intro: string; teach: boolean; /** Number answers are typed. */ type: boolean; pup: PupId; stage: StageId; single?: boolean; /** In a test, a picture that only gives the answer to a written sum waits for a miss. */ coverHelp?: boolean;
  onDone: (firstTry: number) => void; onMood: (m: Mood) => void; /** First answer to each problem. */ onAnswer?: (index: number, ok: boolean) => void;
}) {
  const [quiz, setQuiz] = useState(() => startQuiz(problems.map((_, i) => String(i)), isLittle() ? 2 : undefined));
  const [turn, setTurn] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const [after, setAfter] = useState(quiz);
  const mood = useMood(onMood);
  const p = problems[Number(quiz.queue[0])];
  const options = useMemo(() => {
    const all = rand().mix(p.options ?? []);
    const drop = isRepeat(quiz) && all.length > 2 ? all.find((o) => o.id !== p.answer) : undefined;
    const left = all.filter((o) => o !== drop);
    return skin === 'runner' && left.length > 3 ? left.filter((o) => o !== left.find((x) => x.id !== p.answer)) : left;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);
  const advance = useAdvance(() => {
    if (after.queue.length === 0) return onDone(firstTryCount(after));
    setQuiz(after); setWrong([]); setWon(false); setTurn(turn + 1);
  });
  const ask = useMemo(() => speak(p.ask), [p]);
  useEffect(() => { void say(...(turn === 0 && teach && intro ? [clip(intro)] : []), ...ask);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  const missed = quiz.misses > 0;
  const pic = p.pic && coverHelp && !missed && !won && ['groups', 'things', 'frame', 'blocks', 'line'].includes(p.pic.k) && / = \?$/.test(p.ask) && !/\p{L}{2}/u.test(p.ask) ? undefined : p.pic;
  const hint = showHint(quiz);
  const miss = useCallback(() => {
    fx.wrong(); mood('oops');
    if (quiz.misses === 0 && !isRepeat(quiz)) onAnswer?.(Number(quiz.queue[0]), false);
    setQuiz((q) => answerQuiz(q, false));
    void say(...(quiz.misses >= 1 ? speak(p.why) : [clip(MV.retry), ...ask]));
  }, [ask, mood, p, quiz, onAnswer]);
  const right = (at: { x: number; y: number }) => {
    const next = answerQuiz(quiz, true);
    if (quiz.misses === 0 && !isRepeat(quiz)) onAnswer?.(Number(quiz.queue[0]), true);
    fx.right(); mood('happy', 1500); burst(at.x, at.y);
    setWon(true); setAfter(next);
    advance.win(say(...(missed ? speak(p.why) : cheer(p))));
  };
  const pick = (id: string, at: { x: number; y: number }): boolean => {
    if (won || wrong.includes(id)) return false;
    if (id !== p.answer) { setWrong([...wrong, id]); miss(); return false; }
    if (skin === 'bubbles') fx.pop();
    right(at);
    return true;
  };
  const face = (id: string) => `${wrong.includes(id) ? 'wrong' : ''} ${won && id === p.answer ? 'right' : ''} ${!won && hint && id === p.answer ? 'hint' : ''}`;
  const doneCount = quiz.total - new Set(quiz.queue).size + (won && after.queue.length < quiz.queue.length ? 1 : 0);
  const pad = !p.make && p.typed && (type || skin === 'rocket');
  const pictures = options.some((o) => o.pic);
  const long = Math.max(...options.map((o) => o.text?.length ?? 0)) > 14;
  const showWhy = (won && missed) || (!won && hint);
  const tool = p.make ? <Make key={turn} m={p.make} won={won} help={hint} onRight={right} onMiss={miss} />
    : pad ? <Pad key={turn} answer={p.answer} unit={p.unit === 'l' ? 'lít' : p.unit} won={won} hint={hint} onTry={(t, at) => { if (value(t) === value(p.answer)) { right(at); return true; } miss(); return false; }} />
      : skin === 'runner' ? <Track r={{ answer: p.answer, options, index: turn, won, hint, attempt: pick, skip: advance.skip }} pup={pup} speed={195 + stage * 20} slowStart={teach} art={(id) => { const o = p.options!.find((x) => x.id === id); return o ? <Face o={o} /> : null; }} />
        : skin === 'bubbles' ? (
          <div className="bubbles" key={turn}>{options.map((o, i) => <button key={o.id} data-opt={o.id} className={`bubble ${face(o.id)}`} onClick={(e) => pick(o.id, middle(e.currentTarget))}
            style={{ background: `radial-gradient(circle at 32% 26%, #fff 0 9%, #ffffffc8 10% 46%, ${TINTS[i]}90 100%)`, animationDelay: `${-i * 0.9}s`, marginTop: i % 2 ? '4vh' : 0 }}><Face o={o} /></button>)}</div>
        ) : <div className={pictures ? 'cards mcards' : `answers manswers ${long ? '' : `short n${options.length} ${options.length === 4 && options.some((o) => (o.text ?? '').length > 8) ? 'roomy' : ''}`}`} key={turn}>{options.map((o) => <button key={o.id} data-opt={o.id} className={`${pictures ? 'card' : 'answer'} ${face(o.id)}`} onClick={(e) => pick(o.id, middle(e.currentTarget))}><Face o={o} /></button>)}</div>;
  return (
    <div className={`game mplay ${pad ? 'padded' : ''} ${pic ? 'has-pic' : ''} ${showWhy ? 'why' : ''} skin-${skin} ${p.make ? `make-${p.make.k}` : ''}`} data-answer={p.answer} data-round={turn} data-kind={p.make?.k ?? (pad ? 'pad' : skin)} data-make={p.make ? JSON.stringify(p.make) : undefined} onClick={advance.skip}>
      <div className={`mask ${p.ask.length > 70 ? 'long' : p.ask.length < 18 ? 'short' : ''}`}><button className="listen" aria-label="Nghe lại" onClick={(e) => { e.stopPropagation(); void say(...ask); }}><Glyph i="speaker" /></button><p><Mtext t={p.ask} /></p></div>
      {!single && <Prompt count={[doneCount, quiz.total]} />}
      <div className="mbody">
        {pic && <div className="mpicture"><Pic key={turn} p={pic} live={!won} /></div>}
        {skin === 'rocket' && !p.pic && <Rocket part={doneCount / quiz.total} fly={won && after.queue.length === 0} />}
        {tool}
      </div>
      {showWhy && <p className="mwhy"><At2 /><span><Mtext t={p.why} /></span></p>}
      {advance.button}
    </div>
  );
}
const At2 = () => <svg viewBox="0 0 32 32" aria-hidden="true"><At name="light-bulb" x={0} y={0} size={32} /></svg>;

const Rocket = ({ part, fly }: { part: number; fly: boolean }) => (
  <div className={`mrocket ${fly ? 'fly' : ''}`}><i style={{ height: `${part * 100}%` }} /><svg viewBox="0 0 32 32" aria-hidden="true"><At name="rocket" x={0} y={0} size={32} /></svg></div>
);

/** Number pad for tablets; on a computer the keyboard works too. */
export function Pad({ answer, unit, won, hint, onTry }: { answer: string; unit?: string; won: boolean; hint: boolean; onTry: (t: string, at: { x: number; y: number }) => boolean }) {
  const [t, setT] = useState('');
  const [bad, setBad] = useState(false);
  const box = useRef<HTMLParagraphElement>(null);
  const comma = answer.includes(',');
  const press = (k: string) => {
    if (won) return;
    setBad(false);
    if (k === 'back') { fx.tap(); setT((x) => x.slice(0, -1)); return; }
    if (k === 'ok') { if (t && !onTry(t, middle(box.current!))) { setBad(true); setT(''); } return; }
    fx.tap();
    setT((x) => (x.length >= 9 || (k === ',' && (!x || x.includes(','))) ? x : x === '0' && k !== ',' ? k : x + k));
  };
  const live = useRef(press);
  live.current = press;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = /^\d$/.test(e.key) ? e.key : e.key === 'Enter' ? 'ok' : e.key === 'Backspace' ? 'back' : (e.key === ',' || e.key === '.') && comma ? ',' : '';
      if (k) { e.preventDefault(); live.current(k); }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [comma]);
  return (
    <div className="mpad" onClick={(e) => { if (!won) e.stopPropagation(); }}>
      <p ref={box} className={`mout ${bad ? 'shake' : ''} ${won ? 'ok' : ''}`}><b>{t || (hint ? <em>{answer}</em> : '\u00a0')}</b>{unit && <small>{unit}</small>}</p>
      <div className="mkeys">{['7', '8', '9', '4', '5', '6', '1', '2', '3', ...(comma ? [','] : []), '0'].map((k) => <button key={k} data-key={k} onClick={() => press(k)}>{k}</button>)}
        <button data-key="back" className="back" aria-label="Xóa" onClick={() => press('back')}><Glyph i="erase" /></button><button data-key="ok" className="ok" aria-label="Xong" onClick={() => press('ok')}><Glyph i="check" /></button></div>
    </div>
  );
}

export type Side = { id: string; text: string; pair: number };
/** Turn over two cards that are worth the same. */
export function Match({ pairs, intro, teach, onDone, onMood }: { pairs: [string, string][]; intro: string; teach: boolean; onDone: () => void; onMood: (m: Mood) => void }) {
  const cards = useMemo(() => rand().mix(pairs.flatMap(([a, b], i): Side[] => [{ id: `${i}a`, text: a, pair: i }, { id: `${i}b`, text: b, pair: i }])), [pairs]);
  const [up, setUp] = useState<string[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const mood = useMood(onMood);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { if (teach) void say(clip(intro)); return () => clearTimeout(timer.current); }, [intro, teach]);
  const advance = useAdvance(onDone);
  const flip = (c: Side, el: Element) => {
    if (found.includes(c.pair) || up.includes(c.id)) return;
    clearTimeout(timer.current);
    const open = up.length === 2 ? [] : up;
    fx.tap();
    const other = cards.find((x) => x.id === open[0]);
    setUp([...open, c.id]);
    void say(...speak(c.text));
    if (!other) return;
    if (other.pair === c.pair) {
      const all = [...found, c.pair];
      setFound(all); setUp([]); mood('happy');
      const at = middle(el); burst(at.x, at.y, 14); fx.right();
      if (all.length === pairs.length) advance.win(say(clip(YES[0])));
    } else timer.current = setTimeout(() => setUp([]), 1500);
  };
  return (
    <div className="game" data-kind="match" onClick={advance.skip}>
      <Prompt text={intro} vi count={[found.length, pairs.length]} />
      <div className={`memory n${cards.length} mmatch`}>{cards.map((c) => { const open = up.includes(c.id) || found.includes(c.pair); return (
        <button key={c.id} data-pair={c.pair} data-card={c.id} className={`flip ${open ? 'up' : ''} ${found.includes(c.pair) ? 'found' : ''}`} onClick={(e) => { if (found.length < pairs.length) { e.stopPropagation(); flip(c, e.currentTarget); } }}><span className="back"><Glyph i="star" /></span><span className="front">{open && <Face o={{ id: c.id, text: c.text }} />}</span></button>); })}</div>
      {advance.button}
    </div>
  );
}
export const GAME_INTRO: Record<MathGame, string> = { bubbles: MV.bubbles, runner: MV.runner, memory: MV.memory, rocket: MV.rocket, hands: MV.hands };
