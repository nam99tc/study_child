import { useEffect, useRef, useState } from 'react';
import { BOSSES, Boss, type BossMood } from '../art/Boss';
import { Pup } from '../art/Pup';
import { Big, Glyph, Round } from '../art/Ui';
import { bossLine } from '../content/speech';
import { PASS } from '../lib/lesson';
import { say } from '../lib/sound';
import type { Profile } from '../lib/store';

/** The boss loses a heart for each question answered right the first time; a miss costs the child nothing. */
export function useBoss(total: number) {
  const need = Math.ceil((total * PASS) / 100);
  const [hits, setHits] = useState(0);
  const [mood, setMood] = useState<BossMood>('idle');
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  const answer = (ok: boolean) => {
    if (!ok) return;
    const n = hits + 1;
    setHits(n);
    clearTimeout(t.current);
    setMood(n >= need ? 'friend' : 'hit');
    if (n < need) t.current = setTimeout(() => setMood('idle'), 900);
  };
  return { need, hits, mood, answer };
}

export function BossIntro({ kind, profile, onGo }: { kind: number; profile: Profile; onGo: () => void }) {
  const tell = () => void say(['vi', bossLine(kind)]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(tell, []);
  return (
    <section className="story versus">
      <Pup pup={profile.pup} className="hero" />
      <div className="bubble-box"><h1 className="mtitle">{BOSSES[kind % BOSSES.length].name}</h1><p>{bossLine(kind)}</p>
        <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={tell} /><Big onClick={onGo}>Vào trận! <Glyph i="next" /></Big></div></div>
      <Boss kind={kind} className="hero" />
    </section>
  );
}

export function BossBar({ kind, boss }: { kind: number; boss: ReturnType<typeof useBoss> }) {
  const left = Math.max(0, boss.need - boss.hits);
  return (
    <div className="boss-bar" data-left={left} role="img" aria-label={`${BOSSES[kind % BOSSES.length].name}: còn ${left} tim`}>
      <Boss kind={kind} mood={boss.mood} key={boss.hits} />
      <div><b>{left ? BOSSES[kind % BOSSES.length].name : 'Kết bạn rồi!'}</b><span>{Array.from({ length: boss.need }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < left ? 'on' : ''}><path d="M12 21C4 15 2 11 2 7.500A5 5 0 0 1 12 6a5 5 0 0 1 10 1.500C22 11 20 15 12 21z" /></svg>)}</span></div>
    </div>
  );
}
