import { useCallback, useEffect, useRef, useState } from 'react';
import { burst } from '../art/confetti';
import type { Mood } from '../art/Pup';
import { PRAISE } from '../content/speech';
import type { StageId, Word } from '../content/types';
import { wrongFor } from '../lib/options';
import { isLittle } from '../lib/address';
import { HINT_AFTER, shuffle } from '../lib/quiz';
import { fx, say, type Say } from '../lib/sound';
import { useAdvance } from './useAdvance';

export interface GameProps {
  stage: StageId;
  /** Speak the long Vietnamese instructions; off once the child knows the game. */
  teach: boolean;
  onDone: () => void;
  onWord: (id: string, correct: boolean) => void;
  onMood: (m: Mood) => void;
}

export const praise = (): Say => ['en', PRAISE[Math.floor(Math.random() * PRAISE.length)]];

/** Plays a mood briefly, then settles. Purely cosmetic: never blocks input. */
export function useMood(onMood: (m: Mood) => void) {
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return useCallback((m: Mood, ms = 900) => {
    clearTimeout(t.current);
    onMood(m);
    t.current = setTimeout(() => onMood('idle'), ms);
  }, [onMood]);
}

interface RoundPlan { word: Word; options: Word[]; again: boolean }

/** Listen-and-find rounds shared by the picture games. */
export function useRounds({ words, intro, rounds = 5, choices, stage, teach, onDone, onWord, onMood }: GameProps & {
  words: Word[]; intro: string; rounds?: number; choices: number;
}) {
  const [queue, setQueue] = useState<RoundPlan[]>(() => shuffle(words).slice(0, rounds).map((word) => ({
    word, again: false, options: shuffle([word, ...wrongFor(word, words, choices - 1)]),
  })));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const busy = useRef(false);
  const tried = useRef<string[]>([]);
  const mood = useMood(onMood);
  const { word, options, again } = queue[index];
  const prompt = stage === 1 && index % 2 === 0 ? word.en : word.sentence;

  const advance = useAdvance(() => {
    if (index === queue.length - 1) return onDone();
    busy.current = false;
    tried.current = [];
    setWon(false);
    setWrong([]);
    setIndex(index + 1);
  });
  const repeat = useCallback(() => { void say(['en', prompt]); }, [prompt]);
  useEffect(() => {
    void say(...(index === 0 && teach ? [['vi', intro] as const] : []), ['en', prompt]);
  }, [index, intro, prompt, teach]);

  /** True when the pick was right. A wrong pick is crossed out at once and can not be tried again. */
  const attempt = (id: string, at?: { x: number; y: number }): boolean => {
    if (busy.current || tried.current.includes(id)) return false;
    if (id !== word.id) {
      fx.wrong();
      mood('oops');
      if (tried.current.length === 0) {
        onWord(word.id, false);
        if (!again && !(isLittle() && queue.filter((x) => x.again).length > 1)) setQueue((q) => [...q.slice(0, index + 3), { word, again: true, options: shuffle(options) }, ...q.slice(index + 3)]);
      }
      tried.current = [...tried.current, id];
      setWrong(tried.current);
      void say(['en', prompt], ...(stage === 1 && tried.current.length > 1 ? [['vi', word.vi] as const, ['en', prompt] as const] : []));
      return false;
    }
    busy.current = true;
    const clean = tried.current.length === 0;
    fx.right();
    mood('happy', 1500);
    setWon(true);
    if (at) burst(at.x, at.y);
    if (clean && !again) onWord(word.id, true);
    advance.win(say(['en', word.sentence], ...(clean && index % 2 === 1 ? [praise()] : [])));
    return true;
  };
  const face = (id: string) => `${wrong.includes(id) ? 'wrong' : ''} ${won && id === word.id ? 'right' : ''} ${!won && wrong.length >= HINT_AFTER && id === word.id ? 'hint' : ''}`;
  return { word, options, prompt, attempt, repeat, won, wrong, face, hint: wrong.length >= HINT_AFTER, index, total: queue.length, advance, showText: stage === 3 || (stage === 2 && wrong.length > 0) };
}
