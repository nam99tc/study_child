import { useEffect, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import type { Mood } from '../art/Pup';
import { Round } from '../art/Ui';
import { Icon } from '../art/WordArt';
import { VI } from '../content/speech';
import type { GameId, Station } from '../content/types';
import { BuildOrPlay } from '../games/BuildOrPlay';
import { gamesFor, openStations } from '../lib/lesson';
import { shuffle } from '../lib/quiz';
import { fx, hush, preload, say } from '../lib/sound';
import type { Profile } from '../lib/store';
import { Frame, Win, linesOf, quiet, talkerOf, type Hooks } from './Station';

const GAMES: Record<GameId, [name: string, icon: string]> = {
  bubbles: ['Bắt bong bóng', 'bubbles'], basket: ['Cho vào giỏ', 'basket'], runner: ['Cún chạy nhảy', 'person-running'], memory: ['Lật thẻ', 'joker'], missing: ['Hình nào biến mất', 'magnifying-glass-tilted-left'],
  truefalse: ['Đúng hay sai', 'check-mark-button'], spell: ['Ghép chữ', 'input-latin-letters'], train: ['Xếp câu', 'locomotive'], reply: ['Trả lời bạn cún', 'speech-balloon'], letters: ['Chữ còn thiếu', 'pencil'], gap: ['Điền từ', 'memo'], type: ['Gõ từ', 'keyboard'],
};

/** Free play: any game, with words from a random station the child has opened. */
export function Playground({ profile, onExit, onWord, onSeen }: Hooks & { profile: Profile }) {
  const open = openStations(profile);
  const games = (Object.keys(GAMES) as GameId[]).filter((g) => open.some((s) => gamesFor(s).includes(g)));
  const [now, setNow] = useState<{ id: GameId; station: Station; done: boolean; teach: boolean } | null>(null);
  const [mood, setMood] = useState<Mood>('idle');
  useEffect(() => { void say(['vi', VI.playground]); return hush; }, []);
  const start = (id: GameId) => {
    fx.right();
    const fits = open.filter((s) => gamesFor(s).includes(id));
    const station = shuffle(fits.filter((s) => profile.stars[s.id]))[0] ?? fits[0];
    void preload(linesOf(station));
    setMood('idle');
    setNow({ id, station, done: false, teach: (profile.seen[id] ?? 0) < 2 });
    onSeen(id);
  };
  if (now) {
    const back = () => { hush(); setNow(null); };
    return (
      <Frame stage={profile.stage} at={now.done ? 1 : 0} total={1} icon={now.station.icon} mood={mood} profile={profile} phase={now.done ? 'win' : now.id} helper={!now.done && !quiet.includes(now.id)} onExit={back}>
        {now.done ? <Win profile={profile} text="Chơi giỏi quá!" sticker={now.station.icon} lines={[['en', 'Great job!']]} onExit={back} />
          : <BuildOrPlay id={now.id} station={now.station} pup={profile.pup} talker={talkerOf(profile)} stage={profile.stage} teach={now.teach} onWord={onWord} onMood={setMood} onDone={() => setNow({ ...now, done: true })} />}
      </Frame>
    );
  }
  return (
    <main className={`screen play stage-${profile.stage}`}>
      <Backdrop stage={profile.stage} />
      <header className="bar"><Round i="back" label="Về bản đồ" onClick={onExit} /><p className="tag">Sân chơi</p><Icon name="video-game" className="bar-icon" /></header>
      <div className="arcade">{games.map((g) => <button key={g} data-game={g} onClick={() => start(g)}><Icon name={GAMES[g][1]} /><b>{GAMES[g][0]}</b></button>)}</div>
    </main>
  );
}
