import { useEffect, useMemo, useRef, useState } from 'react';
import { burstCentre } from '../art/confetti';
import { WordArt } from '../art/WordArt';
import { VI } from '../content/speech';
import type { Line, Word } from '../content/types';
import { HINT_AFTER, shuffle } from '../lib/quiz';
import { fx, say, type Say } from '../lib/sound';
import { Drag } from './Drag';
import { Prompt } from './Prompt';
import { useAdvance } from './useAdvance';
import { praise, useMood, type GameProps } from './useRounds';

interface Tile { key: number; text: string }

/** Shuffles so the tiles never start already solved. */
function mix(texts: string[]): Tile[] {
  const tiles = texts.map((text, key) => ({ key, text }));
  if (new Set(texts).size < 2) return tiles;
  let out = tiles;
  while (out.every((t, i) => t.text === texts[i])) out = shuffle(tiles);
  return out;
}

const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

/** Build a heard word from its letter tiles, or type it on a keyboard. */
export function Spell({ words, keyboard = false, ...p }: GameProps & { words: Word[]; keyboard?: boolean }) {
  const [list] = useState(() => shuffle(words).slice(0, 5));
  const [index, setIndex] = useState(0);
  const go = () => (index === list.length - 1 ? p.onDone() : setIndex(index + 1));
  return <SpellWord key={index} {...p} w={list[index]} keyboard={keyboard} first={index === 0 && p.teach} count={[index, list.length]} onDone={go} />;
}

function SpellWord({ w, keyboard, first, count, onDone, onWord, onMood }: GameProps & { w: Word; keyboard: boolean; first: boolean; count: [number, number] }) {
  const tiles = useMemo(() => mix([...w.en]), [w]);
  const [used, setUsed] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [shake, setShake] = useState<{ id: string; n: number } | null>(null);
  const slip = useRef(false);
  const mood = useMood(onMood);
  const advance = useAdvance(onDone);
  const need = w.en[used.length];
  useEffect(() => { void say(...(first ? [['vi', keyboard ? VI.type : VI.spell] as const] : []), ['en', w.en]); }, [w, first, keyboard]);

  const miss = (id: string) => {
    fx.wrong();
    slip.current = true;
    setMisses((m) => m + 1);
    setShake({ id, n: Date.now() });
  };
  const add = (key: number) => {
    fx.pop();
    setMisses(0);
    setShake(null);
    const now = [...used, key];
    setUsed(now);
    if (now.length < w.en.length) return;
    fx.right();
    mood('happy', 1500);
    burstCentre(30);
    onWord(w.id, !slip.current);
    advance.win(say(['en', w.en], ...(slip.current ? [] : [praise()])));
  };
  const place = (t: Tile) => {
    if (used.includes(t.key) || need === undefined) return;
    if (t.text === need) add(t.key); else miss(String(t.key));
  };
  const press = (c: string) => {
    if (need === undefined) return;
    if (c === need) add(used.length); else miss(c);
  };
  const live = useRef(press);
  live.current = (c) => {
    if (keyboard) return press(c);
    const t = tiles.find((x) => x.text === c && !used.includes(x.key));
    if (t) place(t);
  };
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (/^[a-z]$/i.test(e.key) && !e.repeat && !e.ctrlKey && !e.metaKey) live.current(e.key.toLowerCase());
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);
  const hint = misses >= HINT_AFTER;
  return (
    <div className="game" data-spell={w.en} data-round={count[0]} onClick={advance.skip}>
      <Prompt onRepeat={() => void say(['en', w.en])} count={count} />
      <WordArt art={w.art} className="spell-art" />
      <div className="slots" data-zone>{[...w.en].map((_, i) => <span key={i} className={i < used.length ? 'full' : i === used.length ? 'now' : ''}>{i < used.length ? w.en[i] : ''}</span>)}</div>
      {keyboard ? (
        <div className="keys">{KEYS.map((row) => <div key={row}>{[...row].map((c) => <button key={shake?.id === c ? `${c}${shake.n}` : c} data-opt={c} className={`${shake?.id === c ? 'shake' : ''} ${hint && c === need ? 'hint' : ''}`} onClick={(e) => { e.stopPropagation(); press(c); advance.skip(); }}>{c}</button>)}</div>)}</div>
      ) : (
        <div className="tiles">
          {tiles.map((t) => (
            <Drag key={shake?.id === String(t.key) ? `${t.key}-${shake.n}` : t.key} id={t.text} onPlace={() => place(t)} className={`tile ${used.includes(t.key) ? 'used' : ''} ${shake?.id === String(t.key) ? 'shake' : ''} ${hint && t.text === need && !used.includes(t.key) ? 'hint' : ''}`}>{t.text}</Drag>
          ))}
        </div>
      )}
      {advance.button}
    </div>
  );
}

export function Train({ lines, ...p }: GameProps & { lines: Line[] }) {
  const [list] = useState(() => shuffle(lines).slice(0, 4));
  const [index, setIndex] = useState(0);
  const go = () => (index === list.length - 1 ? p.onDone() : setIndex(index + 1));
  return <TrainLine key={index} {...p} line={list[index]} first={index === 0 && p.teach} count={[index, list.length]} onDone={go} />;
}

const CARS = ['#ef5b5b', '#2f7df6', '#35b64a', '#ff8a1f', '#7a5cf0', '#ff6fa5', '#14a7a0', '#c98a12'];

function TrainLine({ line, stage, first, count, onDone, onMood }: GameProps & { line: Line; first: boolean; count: [number, number] }) {
  const texts = useMemo(() => line.en.split(' '), [line]);
  const tiles = useMemo(() => mix(texts), [texts]);
  const [placed, setPlaced] = useState<Tile[]>([]);
  const [misses, setMisses] = useState(0);
  const [state, setState] = useState<'build' | 'wrong' | 'go'>('build');
  const mood = useMood(onMood);
  const advance = useAdvance(onDone);
  useEffect(() => {
    // Older children build from the meaning; the voice is there as a hint when they ask.
    const lines: Say[] = [...(first ? [['vi', VI.train] as const] : []), ...(stage < 3 ? [['en', line.en] as const] : [])];
    if (lines.length) void say(...lines);
  }, [line, first, stage]);
  const bad = placed.findIndex((x, i) => x.text !== texts[i]);
  const add = (t: Tile) => {
    if (state === 'go') return;
    // Touching the next car after a mistake sends the wrong ones back right away.
    const base = state === 'wrong' ? placed.slice(0, bad) : placed;
    if (base.some((x) => x.key === t.key)) return;
    fx.pop();
    const now = [...base, t];
    setPlaced(now);
    setState('build');
    if (now.length < texts.length) return;
    if (now.every((x, i) => x.text === texts[i])) {
      setState('go');
      fx.right();
      mood('happy', 1500);
      burstCentre(30);
      advance.win(say(['en', line.en], ...(misses ? [] : [praise()])));
      return;
    }
    setState('wrong');
    fx.wrong();
    mood('oops');
    setMisses((m) => m + 1);
    void say(['en', line.en]);
  };
  const undo = (t: Tile, i: number) => {
    if (state === 'go') return;
    fx.tap();
    setPlaced(state === 'wrong' ? placed.slice(0, Math.min(bad, i)) : placed.filter((x) => x.key !== t.key));
    setState('build');
  };
  const kept = state === 'wrong' ? placed.slice(0, bad) : placed;
  const need = texts[kept.length];
  return (
    <div className="game" data-train={line.en} data-round={count[0]} onClick={advance.skip}>
      <Prompt text={line.vi} vi onRepeat={() => void say(['en', line.en])} count={count} />
      <div className={`rail ${state}`} data-zone>
        <div className="rail-in">
          <svg className="loco" viewBox="0 0 120 92" aria-hidden="true"><circle className="puff" cx="30" cy="10" r="9" fill="#fff" /><rect x="52" y="12" width="56" height="58" rx="8" fill="#ef3e4a" /><rect x="64" y="22" width="32" height="24" rx="5" fill="#cdeeff" /><rect x="10" y="38" width="50" height="32" rx="9" fill="#ff6b6b" /><path d="M22 20h18l-4 20H26z" fill="#3a2a3f" /><path d="M2 72l12-14v14z" fill="#ffd02e" /><rect x="8" y="66" width="104" height="8" rx="4" fill="#3a2a3f" /><circle cx="28" cy="78" r="12" fill="#ffd02e" /><circle cx="28" cy="78" r="5" fill="#3a2a3f" /><circle cx="60" cy="78" r="12" fill="#ffd02e" /><circle cx="60" cy="78" r="5" fill="#3a2a3f" /><circle cx="94" cy="78" r="12" fill="#ffd02e" /><circle cx="94" cy="78" r="5" fill="#3a2a3f" /></svg>
          {placed.map((t, i) => (
            <button key={t.key} className={`car ${state === 'wrong' && i >= bad ? 'bad' : ''}`} style={{ background: CARS[t.key % CARS.length] }} lang="en" onClick={() => undo(t, i)}>{t.text}</button>
          ))}
          {state === 'build' && <span className="car empty" style={{ minWidth: 84 }} />}
        </div>
      </div>
      <div className="tiles">
        {tiles.map((t) => (
          <Drag key={t.key} id={t.text} onPlace={() => add(t)} style={{ background: CARS[t.key % CARS.length] }} className={`car ${kept.some((x) => x.key === t.key) ? 'used' : ''} ${misses >= HINT_AFTER && t.text === need && kept.every((x, i) => x.text === texts[i]) ? 'hint' : ''}`}>{t.text}</Drag>
        ))}
      </div>
      {advance.button}
    </div>
  );
}
