import { Fragment, useEffect, useMemo, useState } from 'react';
import { burst } from '../art/confetti';
import { Pup } from '../art/Pup';
import { WordArt } from '../art/WordArt';
import { MEANING } from '../content/stations';
import type { Question } from '../content/types';
import { isLittle } from '../lib/address';
import { answerQuiz, firstTryCount, isRepeat, showHint, shuffle, startQuiz } from '../lib/quiz';
import { fx, hush, say, type Say } from '../lib/sound';
import type { PupId } from '../lib/store';
import { middle } from './PictureGames';
import { Prompt } from './Prompt';
import { useAdvance } from './useAdvance';
import { useMood, type GameProps } from './useRounds';

/** One question at a time; used by the final challenge, warm-up, daily mission and the talking, letter and gap games. */
export function Quiz({ questions, intro, talker, teach, onDone, onWord, onMood }: Omit<GameProps, 'onDone' | 'stage'> & {
  questions: Question[]; intro: string; talker?: PupId; onDone: (firstTry: number) => void;
}) {
  const [quiz, setQuiz] = useState(() => startQuiz(questions.map((q) => q.id), isLittle() ? 2 : undefined));
  const [turn, setTurn] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const [won, setWon] = useState(false);
  const mood = useMood(onMood);
  const q = questions.find((x) => x.id === quiz.queue[0])!;
  const options = useMemo(() => {
    const all = shuffle(q.options);
    if (!isRepeat(quiz) || all.length < 3) return all;
    const drop = all.find((o) => o.id !== q.answer);
    return all.filter((o) => o !== drop);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);
  const [after, setAfter] = useState(quiz);
  const advance = useAdvance(() => {
    if (after.queue.length === 0) return onDone(firstTryCount(after));
    setQuiz(after); setWrong([]); setWon(false); setTurn(turn + 1);
  });
  const spoken: Say[] = q.say ? [['en', q.say]] : q.ask ? [['vi', q.ask]] : [];
  useEffect(() => {
    const lines: Say[] = [...(turn === 0 && teach ? [['vi', intro] as const] : []), ...spoken];
    if (lines.length) void say(...lines); else hush();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  const pick = (id: string, el: Element) => {
    if (won || wrong.includes(id)) return;
    const ok = id === q.answer;
    const next = answerQuiz(quiz, ok);
    // The repeat a minute later proves nothing, so only the first answer counts.
    if (quiz.misses === 0 && !isRepeat(quiz)) onWord(q.wordId ?? q.id, ok);
    if (!ok) {
      fx.wrong();
      mood('oops');
      setWrong([...wrong, id]);
      setQuiz(next);
      // The second miss means the word itself is not known yet.
      const meaning = quiz.misses > 0 && q.say ? MEANING.get(q.wordId ?? '') : undefined;
      if (spoken.length) void say(...spoken, ...(meaning ? [['vi', meaning] as const, ...spoken] : []));
      return;
    }
    fx.right();
    mood('happy', 1500);
    setWon(true);
    setAfter(next);
    const at = middle(el);
    burst(at.x, at.y);
    advance.win(say(['en', q.after]));
  };

  const parts = q.text?.split('___');
  const right = q.options.find((o) => o.id === q.answer)!;
  const pictures = !options[0].text;
  const inWord = parts?.length === 2 && !q.text!.includes(' ');
  const listen = won ? () => void say(['en', q.after]) : spoken.length ? () => void say(...spoken) : undefined;
  return (
    <div className="game" data-answer={q.answer} data-round={turn} onClick={advance.skip}>
      <Prompt text={q.ask} vi onRepeat={listen} count={[quiz.total - new Set(quiz.queue).size + (won && after.queue.length < quiz.queue.length ? 1 : 0), quiz.total]} />
      {(parts || q.art) && (
        <div className={`ask ${talker ? 'talk' : ''}`}>
          {talker && <Pup pup={talker} />}
          {q.art && <WordArt art={q.art} />}
          {parts && <p lang="en" className={inWord ? 'word' : ''}>{parts.map((t, i) => <Fragment key={i}>{i > 0 && <b className={won ? 'filled' : ''}>{won ? right.text : '\u00a0'}</b>}{t}</Fragment>)}</p>}
        </div>
      )}
      <div className={pictures ? 'cards' : `answers ${options.every((o) => (o.text?.length ?? 0) < 12) ? 'short' : ''}`} key={turn}>
        {options.map((o) => (
          <button key={o.id} data-opt={o.id} onClick={(e) => pick(o.id, e.currentTarget)} lang="en"
            className={`${pictures ? 'card' : 'answer'} ${wrong.includes(o.id) ? 'wrong' : ''} ${won && o.id === q.answer ? 'right' : ''} ${!won && showHint(quiz) && o.id === q.answer ? 'hint' : ''}`}>
            {o.art ? <WordArt art={o.art} /> : o.text}
          </button>
        ))}
      </div>
      {advance.button}
    </div>
  );
}
