import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pup, type Mood } from '../art/Pup';
import { WordArt } from '../art/WordArt';
import { VI } from '../content/speech';
import type { Word } from '../content/types';
import { shuffle } from '../lib/quiz';
import { ITEM_Y, PUP_X, jump, startRunner, stepRunner, type RunnerState } from '../lib/runner';
import { fx } from '../lib/sound';
import type { PupId } from '../lib/store';
import { Drag } from './Drag';
import { Prompt } from './Prompt';
import { useRounds, type GameProps } from './useRounds';

type Props = GameProps & { words: Word[]; pup: PupId };
export const middle = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
const TINTS = ['#ff7fc0', '#59b8f2', '#ffd02e', '#7fd05c', '#b08cff'];

export function Bubbles({ words, ...p }: Props) {
  const r = useRounds({ ...p, words, intro: VI.bubbles, choices: p.stage === 1 ? 3 : 4 });
  return (
    <div className="game" data-answer={r.word.id} data-round={r.index} onClick={r.advance.skip}>
      <Prompt text={r.showText ? r.prompt : undefined} onRepeat={r.repeat} count={[r.index, r.total]} />
      <div className="bubbles" key={r.index}>
        {r.options.map((o, i) => (
          <button key={o.id} data-opt={o.id} onClick={(e) => { if (r.attempt(o.id, middle(e.currentTarget))) fx.pop(); }}
            className={`bubble ${r.face(o.id)}`}
            style={{ background: `radial-gradient(circle at 32% 26%, #fff 0 9%, #ffffffb0 10% 42%, ${TINTS[i]}90 100%)`, animationDelay: `${-i * 0.9}s`, marginTop: i % 2 ? '7vh' : 0 }}>
            <WordArt art={o.art} />
          </button>
        ))}
      </div>
      {r.advance.button}
    </div>
  );
}

export function Basket({ words, ...p }: Props) {
  const r = useRounds({ ...p, words, intro: VI.basket, choices: p.stage === 1 ? 3 : 4 });
  const zone = useRef<HTMLDivElement>(null);
  const [caught, setCaught] = useState<Word[]>([]);
  const place = (o: Word) => {
    if (r.attempt(o.id, zone.current ? middle(zone.current) : undefined)) setCaught((c) => (c.includes(o) ? c : [...c, o]));
  };
  return (
    <div className="game" data-answer={r.word.id} data-round={r.index} onClick={r.advance.skip}>
      <Prompt text={r.showText ? r.prompt : undefined} onRepeat={r.repeat} count={[r.index, r.total]} />
      <div className="cards" key={r.index}>
        {r.options.map((o) => (
          <Drag key={o.id} id={o.id} onPlace={() => place(o)} className={`card ${r.won && o === r.word ? 'gone' : r.face(o.id)}`}><WordArt art={o.art} /></Drag>
        ))}
      </div>
      <div className={`basket ${r.won ? 'yum' : ''}`} data-zone ref={zone}>
        <div className="caught">{caught.map((w) => <WordArt key={w.id} art={w.art} />)}</div>
        <svg viewBox="0 0 240 110" aria-hidden="true"><path d="M6 14h228l-26 84q-3 10-14 10H46q-11 0-14-10z" fill="#d9974f" /><path d="M16 42h208M24 70h192M60 16l14 90M100 16l5 90M140 16l-5 90M180 16l-14 90" stroke="#b3742f" strokeWidth="6" /><rect width="240" height="22" rx="11" fill="#f0b46c" /></svg>
      </div>
      {r.advance.button}
    </div>
  );
}

/** Grabbing the wrong thing makes the pup dizzy for a moment, so jumping at everything does not pay. */
const DIZZY_MS = 700;

export function Runner({ words, pup, ...p }: Props) {
  const r = useRounds({ ...p, words, intro: VI.runner, choices: 3 });
  const artOf = (id: string) => <WordArt art={(r.options.find((o) => o.id === id) ?? r.word).art} />;
  return (
    <div className="game" data-answer={r.word.id} data-round={r.index} onClick={r.advance.skip}>
      <Prompt text={r.showText ? r.prompt : undefined} onRepeat={r.repeat} count={[r.index, r.total]} />
      <Track r={{ ...r, answer: r.word.id, skip: r.advance.skip }} pup={pup} speed={215 + p.stage * 25} slowStart={p.teach} art={artOf} />
      {r.advance.button}
    </div>
  );
}

export interface TrackRound { answer: string; options: { id: string }[]; index: number; won: boolean; hint: boolean; attempt: (id: string, at: { x: number; y: number }) => boolean; skip: () => void }
/** The running pup and what comes towards it; the same track carries pictures or numbers. */
export function Track({ r, pup, speed, slowStart, art }: { r: TrackRound; pup: PupId; speed: number; slowStart: boolean; art: (id: string) => ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const state = useRef<RunnerState>(startRunner([r.answer], 200));
  const [, frame] = useState(0);
  const [bump, setBump] = useState<{ id: string; n: number } | null>(null);
  const dizzy = useRef(0);
  const aim = useRef<number | null>(null);
  const live = useRef(r);
  live.current = r;

  useEffect(() => {
    const fit = () => setScale((box.current?.clientWidth ?? 1000) / 1000);
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => {
    const { options, answer, index } = live.current;
    const ids = shuffle(options.map((o) => o.id));
    // The right one comes first or second, so nobody waits a whole lap for it.
    const at = ids.indexOf(answer);
    if (at > 1) [ids[1], ids[at]] = [ids[at], ids[1]];
    aim.current = null;
    setBump(null);
    state.current = startRunner(ids, speed, index === 0 && slowStart ? 1050 : undefined);
  }, [r.index, speed, slowStart]);

  const hop = () => {
    if (performance.now() < dizzy.current || live.current.won) return;
    if (state.current.y === 0) fx.jump();
    state.current = jump(state.current);
  };
  useEffect(() => {
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const target = state.current.items.find((i) => i.key === aim.current && !i.gone);
      if (target && target.x < PUP_X + 95) { aim.current = null; hop(); }
      const { state: s, hit } = stepRunner(state.current, (now - last) / 1000);
      last = now;
      state.current = s;
      if (hit && !live.current.won) {
        const b = box.current!.getBoundingClientRect();
        if (!live.current.attempt(hit.optionId, { x: b.left + b.width * 0.22, y: b.top + b.height * 0.4 })) {
          dizzy.current = now + DIZZY_MS;
          setBump({ id: hit.optionId, n: hit.key });
          // A crossed-out picture does not come round again.
          state.current = { ...s, order: s.order.filter((o) => o !== hit.optionId), items: s.items.filter((i) => i.optionId !== hit.optionId) };
        }
      }
      frame((n) => n + 1);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    const key = (e: KeyboardEvent) => {
      if (![' ', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      if (!e.repeat) { if (live.current.won) live.current.skip(); else hop(); }
    };
    window.addEventListener('keydown', key);
    return () => { cancelAnimationFrame(id); window.removeEventListener('keydown', key); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = state.current;
  const mood: Mood = r.won ? 'happy' : performance.now() < dizzy.current ? 'oops' : 'run';
  return (
      <div className={`track ${r.won ? 'still' : ''}`} ref={box} onPointerDown={hop} data-runner>
        <div className="track-hills" /><div className="track-ground" />
        {!r.won && s.items.filter((i) => !i.gone).map((i) => (
          <button key={i.key} data-item={i.optionId} data-x={Math.round(i.x)} tabIndex={-1} aria-label="Hình"
            onPointerDown={(e) => { e.stopPropagation(); aim.current = i.key; }}
            className={`run-item ${r.hint && i.optionId === r.answer ? 'hint' : ''}`}
            style={{ transform: `translate(${(i.x - 68) * scale}px, ${-(ITEM_Y + 45) * scale}px) scale(${scale})` }}>
            {art(i.optionId)}
          </button>
        ))}
        {bump && !r.won && <div key={bump.n} className="run-bump" style={{ left: `${(PUP_X + 40) * scale}px` }}>{art(bump.id)}<b>✕</b></div>}
        {r.won && <div className="run-won">{art(r.answer)}</div>}
        <div className="run-pup" style={{ transform: `translate(${135 * scale}px, ${-s.y * scale}px) scale(${scale})` }}><Pup pup={pup} mood={mood} /></div>
        <span className="run-tip">Chạm để nhảy, hoặc chạm vào hình</span>
      </div>
  );
}
