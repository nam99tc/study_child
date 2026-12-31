export interface QuizState {
  queue: string[];
  /** Misses on the question now showing. */
  misses: number;
  /** First-ever attempt per question id. */
  first: Record<string, boolean>;
  /** Questions already brought back once. */
  repeated: string[];
  total: number;
  /** How many missed questions may come back; a child who misses a lot should not get twice the work. */
  returns: number;
}

export const HINT_AFTER = 2;

export const startQuiz = (ids: string[], returns = Infinity): QuizState => ({ returns, queue: [...ids], misses: 0, first: {}, repeated: [], total: ids.length });

/** A missed question comes back once at the end, so nobody can get stuck in a loop. */
export function answerQuiz(s: QuizState, correct: boolean): QuizState {
  const [id, ...rest] = s.queue;
  if (id === undefined) return s;
  const first = id in s.first ? s.first : { ...s.first, [id]: correct };
  if (!correct) return { ...s, first, misses: s.misses + 1 };
  const back = s.misses > 0 && !s.repeated.includes(id) && s.repeated.length < s.returns;
  return { ...s, first, misses: 0, queue: back ? [...rest, id] : rest, repeated: back ? [...s.repeated, id] : s.repeated };
}

export const isRepeat = (s: QuizState) => s.repeated.includes(s.queue[0]);
export const showHint = (s: QuizState) => s.misses >= HINT_AFTER;
export const firstTryCount = (s: QuizState) => Object.values(s.first).filter(Boolean).length;

/** One slip out of six still earns three stars. */
export function starsFor(firstTry: number, total: number): 1 | 2 | 3 {
  if (firstTry >= total * 0.8) return 3;
  return firstTry >= total * 0.5 ? 2 : 1;
}

export function shuffle<T>(items: readonly T[], rnd: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
