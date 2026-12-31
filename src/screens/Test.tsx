import { useEffect, useState } from 'react';
import { Boss } from '../art/Boss';
import type { Mood } from '../art/Pup';
import { VI } from '../content/speech';
import type { ChapterView, CourseView } from '../content/stations';
import type { Question } from '../content/types';
import { Quiz } from '../games/Quiz';
import { PASS } from '../lib/lesson';
import { starsFor } from '../lib/quiz';
import { preload, type Say } from '../lib/sound';
import type { Profile } from '../lib/store';
import { BossBar, BossIntro, useBoss } from './BossFight';
import { Frame, Win, type Hooks } from './Station';

/** The challenge that opens a chapter's gift, or the final test of a course. Finishing is always enough to go on. */
export function Test({ profile, course, chapter, draw, onExit, onWord, onFinish }: Omit<Hooks, 'onSeen'> & {
  profile: Profile; course: CourseView; chapter?: ChapterView; draw: () => Question[]; onFinish: (percent: number) => void;
}) {
  const [questions] = useState(draw);
  const [mood, setMood] = useState<Mood>('idle');
  const [first, setFirst] = useState<number | null>(null);
  const kind = chapter ? course.chapters.indexOf(chapter) : -1;
  const boss = useBoss(questions.length);
  const [met, setMet] = useState(kind < 0);
  useEffect(() => { void preload(questions.flatMap((q): Say[] => [...(q.say ? [['en', q.say] as const] : []), ['en', q.after]])); }, [questions]);
  const percent = Math.round(((first ?? 0) / questions.length) * 100);
  const text = chapter ? (percent < PASS ? VI.bossTired : VI.bossFriend) : percent < PASS ? VI.again : VI.finalDone;
  return (
    <Frame stage={course.scene} at={first === null ? 0 : 1} total={1} icon={chapter ? 'wrapped-gift' : 'graduation-cap'} mood={mood} profile={profile} phase={!met ? 'story' : first === null ? 'test' : 'win'} helper={met && first === null} onExit={onExit} top={met && first === null && kind >= 0 ? <BossBar kind={kind} boss={boss} /> : undefined}>
      {!met ? <BossIntro kind={kind} profile={profile} onGo={() => setMet(true)} /> : first === null
        ? <Quiz questions={questions} intro={chapter ? VI.challenge : VI.final} teach onWord={(w, ok) => { boss.answer(ok); onWord(w, ok); }} onMood={setMood} onDone={(n) => { setFirst(n); onFinish(Math.round((n / questions.length) * 100)); }} />
        : <Win profile={profile} stars={starsFor(first, questions.length)} text={`${first}/${questions.length} câu đúng. ${text}`} sticker={chapter?.prize ?? (percent < PASS ? course.icon : 'graduation-cap')} lines={[['vi', text]]} onExit={onExit} guest={kind >= 0 && <Boss kind={kind} mood={percent < PASS ? 'sleepy' : 'friend'} />} />}
    </Frame>
  );
}
