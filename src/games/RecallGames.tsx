import { useEffect, useRef, useState } from 'react';
import { burst } from '../art/confetti';
import { Pup } from '../art/Pup';
import { Glyph } from '../art/Ui';
import { WordArt } from '../art/WordArt';
import { VI } from '../content/speech';
import type { Word } from '../content/types';
import { wrongFor } from '../lib/options';
import { shuffle } from '../lib/quiz';
import { fx, say, type Say } from '../lib/sound';
import type { PupId } from '../lib/store';
import { middle } from './PictureGames';
import { Prompt } from './Prompt';
import { useAdvance } from './useAdvance';
import { praise, useMood, type GameProps } from './useRounds';

const lead = (teach: boolean, text: string): Say[] => (teach ? [['vi', text]] : []);

/** Find the pairs: picture and picture for the youngest, picture and written word later. */
export function Memory({ words, stage, teach, onDone, onMood }: GameProps & { words: Word[] }) {
  const [cards] = useState(() => shuffle(shuffle(words).slice(0, stage === 1 ? 4 : 6).flatMap((w) => [{ w, text: false }, { w, text: stage > 1 }])).map((c, key) => ({ ...c, key })));
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const mood = useMood(onMood);
  const advance = useAdvance(onDone);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { if (teach) void say(['vi', VI.memory]); return () => clearTimeout(timer.current); }, [teach]);
  const flip = (key: number, el: Element) => {
    const c = cards[key];
    if (done.includes(c.w.id) || (open.length === 1 && open[0] === key)) return;
    clearTimeout(timer.current);
    // A third tap turns the unmatched pair back at once: no waiting.
    const prev = open.length === 2 ? [] : open;
    fx.tap();
    const now = [...prev, key];
    setOpen(now);
    const speech = say(['en', c.w.en]);
    if (now.length < 2) return;
    if (cards[now[0]].w.id !== c.w.id) {
      timer.current = setTimeout(() => setOpen([]), 1100);
      return;
    }
    fx.right();
    mood('happy');
    const at = middle(el);
    burst(at.x, at.y, 14);
    const found = [...done, c.w.id];
    setDone(found);
    setOpen([]);
    if (found.length * 2 === cards.length) advance.win(speech.then((ok) => (ok ? say(praise()) : false)));
  };
  return (
    <div className="game" data-memory={cards.length - done.length * 2} onClick={advance.skip}>
      <Prompt onRepeat={() => void say(['vi', VI.memory])} count={[done.length, cards.length / 2]} />
      <div className={`memory n${cards.length}`}>
        {cards.map((c) => {
          const up = open.includes(c.key) || done.includes(c.w.id);
          return (
            <button key={c.key} data-opt={c.w.id} data-key={c.key} className={`flip ${up ? 'up' : ''} ${done.includes(c.w.id) ? 'found' : ''}`} aria-label={up ? c.w.en : 'Thẻ úp'} onClick={(e) => { e.stopPropagation(); flip(c.key, e.currentTarget); }}>
              <span className="back"><Glyph i="star" /></span>
              <span className="front">{c.text ? <b lang="en">{c.w.en}</b> : <WordArt art={c.w.art} />}</span>
            </button>
          );
        })}
      </div>
      {advance.button}
    </div>
  );
}

const MISSING_ROUNDS = 4;

/** See four pictures, one disappears: which was it? Guessing does not help here, remembering does. */
export function Missing({ words, pup, teach, onDone, onMood }: GameProps & { words: Word[]; pup: PupId }) {
  const [plan] = useState(() => {
    const targets = shuffle(words).slice(0, MISSING_ROUNDS);
    return targets.map((gone) => {
      const rest = shuffle(words.filter((w) => w !== gone));
      return { gone, shown: shuffle([gone, ...rest.slice(0, 3)]), options: shuffle([gone, ...rest.slice(3, 5)]) };
    });
  });
  const [index, setIndex] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [named, setNamed] = useState(-1);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const mood = useMood(onMood);
  const { gone, shown, options } = plan[index];
  const round = useRef(0);
  const advance = useAdvance(() => {
    if (index === plan.length - 1) return onDone();
    setHidden(false); setWrong([]); setWon(false); setNamed(-1); setIndex(index + 1);
  });
  const hide = () => {
    round.current++;
    fx.pop();
    setHidden(true);
    void say(['vi', VI.whichMissing]);
  };
  useEffect(() => {
    const mine = ++round.current;
    void (async () => {
      if (index === 0 && teach) await say(['vi', VI.missing]);
      for (const [i, w] of shown.entries()) {
        if (round.current !== mine) return;
        setNamed(i);
        await say(['en', w.en]);
      }
      if (round.current === mine) hide();
    })();
    return () => { round.current++; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);
  const pick = (w: Word, el: Element) => {
    if (won || wrong.includes(w.id)) return;
    if (w !== gone) {
      fx.wrong();
      mood('oops');
      setWrong([...wrong, w.id]);
      return;
    }
    fx.right();
    mood('happy', 1500);
    const at = middle(el);
    burst(at.x, at.y);
    setWon(true);
    advance.win(say(['en', gone.sentence]));
  };
  return (
    <div className="game" data-answer={hidden ? gone.id : undefined} data-round={index} onClick={advance.skip}>
      <Prompt onRepeat={() => void say(...(hidden ? [['vi', VI.whichMissing] as const] : shown.map((w): Say => ['en', w.en])))} count={[index, plan.length]} />
      <div className="shelf">
        {shown.map((w, i) => <span key={`${index}${w.id}`} className={`shelf-item ${hidden && w === gone ? (won ? 'found' : 'hole') : ''} ${!hidden && named === i ? 'say' : ''}`}>{hidden && w === gone && !won ? <b>?</b> : <WordArt art={w.art} />}</span>)}
        <Pup pup={pup} mood={won ? 'happy' : 'idle'} className="shelf-pup" />
      </div>
      {hidden
        ? <div className="cards small">{options.map((o) => <button key={o.id} data-opt={o.id} className={`card ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o === gone ? 'right' : ''} ${wrong.length > 1 && o === gone ? 'hint' : ''}`} onClick={(e) => pick(o, e.currentTarget)}><WordArt art={o.art} /></button>)}</div>
        : <button className="big" data-ready onClick={(e) => { e.stopPropagation(); hide(); }}>Nhớ rồi! <Glyph i="next" /></button>}
      {advance.button}
    </div>
  );
}

/** Quick listening check: does the voice match the picture? */
export function TrueFalse({ words, stage, teach, onDone, onWord, onMood }: GameProps & { words: Word[] }) {
  const [cards] = useState(() => {
    const picked = shuffle(words.filter((w) => wrongFor(w, words, 1).length)).slice(0, 8);
    const truth = shuffle(picked.map((_, i) => i % 2 === 0));
    return picked.map((shown, i) => ({ shown, ok: truth[i], said: truth[i] ? shown : wrongFor(shown, words, 1)[0] }));
  });
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const mood = useMood(onMood);
  const { shown, said, ok } = cards[index];
  const line = stage === 1 ? said.en : said.sentence;
  const advance = useAdvance(() => { if (index === cards.length - 1) return onDone(); setPicked(null); setIndex(index + 1); });
  useEffect(() => { void say(...lead(teach && index === 0, VI.truefalse), ['en', line]); }, [index, line, teach]);
  const pick = (v: boolean, el: Element) => {
    if (picked !== null) return;
    setPicked(v);
    const right = v === ok;
    // A right guess is one chance in two, so only a miss says something.
    if (!right) onWord(shown.id, false);
    if (!right) {
      fx.wrong();
      mood('oops');
      advance.win(say(['en', shown.sentence]));
      return;
    }
    fx.right();
    mood('happy');
    const at = middle(el);
    burst(at.x, at.y, 14);
    // Fast cards: a right answer needs no speech, the next one follows at once.
    advance.win(new Promise((r) => { setTimeout(() => r(true), 350); }));
  };
  const face = (v: boolean) => (picked === null ? '' : v === ok ? 'right' : picked === v ? 'wrong' : '');
  return (
    <div className="game" data-answer={ok ? 'yes' : 'no'} data-round={index} onClick={advance.skip}>
      <Prompt text={stage === 3 ? line : undefined} onRepeat={() => void say(['en', line])} count={[index, cards.length]} />
      <div className="tf-card" key={index}><WordArt art={shown.art} />{picked !== null && picked !== ok && <b lang="en">{shown.en}</b>}</div>
      <div className="tf">
        <button data-opt="yes" aria-label="Đúng" className={`yes ${face(true)}`} onClick={(e) => pick(true, e.currentTarget)}><Glyph i="check" /></button>
        <button data-opt="no" aria-label="Sai" className={`no ${face(false)}`} onClick={(e) => pick(false, e.currentTarget)}><Glyph i="cross" /></button>
      </div>
      {advance.button}
    </div>
  );
}
