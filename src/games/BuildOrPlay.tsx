import { useMemo } from 'react';
import { VI } from '../content/speech';
import type { GameId, Station } from '../content/types';
import { gapQ, gapWords, letterQ, spellable } from '../lib/lesson';
import { shuffle } from '../lib/quiz';
import type { PupId } from '../lib/store';
import { Spell, Train } from './BuildGames';
import { Basket, Bubbles, Runner } from './PictureGames';
import { Quiz } from './Quiz';
import { Memory, Missing, TrueFalse } from './RecallGames';
import type { GameProps } from './useRounds';

/** Picks the game component for a station step. */
export function BuildOrPlay({ id, station, pup, talker, ...p }: GameProps & { id: GameId; station: Station; pup: PupId; talker: PupId }) {
  const { words } = station;
  const questions = useMemo(() => {
    if (id === 'letters') return shuffle(spellable(words)).slice(0, 6).map(letterQ);
    if (id === 'gap') return shuffle(gapWords(words)).slice(0, 6).map((w) => gapQ(w, words));
    return id === 'reply' ? shuffle(station.replies!).slice(0, 5) : [];
  }, [id, station, words]);
  switch (id) {
    case 'bubbles': return <Bubbles {...p} words={words} pup={pup} />;
    case 'basket': return <Basket {...p} words={words} pup={pup} />;
    case 'runner': return <Runner {...p} words={words} pup={pup} />;
    case 'memory': return <Memory {...p} words={words} />;
    case 'missing': return <Missing {...p} words={words} pup={pup} />;
    case 'truefalse': return <TrueFalse {...p} words={words} />;
    case 'spell': return <Spell {...p} words={spellable(words)} />;
    case 'type': return <Spell {...p} words={spellable(words)} keyboard />;
    case 'train': return <Train {...p} lines={station.train!} />;
    case 'letters': return <Quiz {...p} questions={questions} intro={VI.letters} />;
    case 'gap': return <Quiz {...p} questions={questions} intro={VI.gap} />;
    case 'reply': return <Quiz {...p} questions={questions} intro={VI.reply} talker={talker} />;
  }
}
