import { useEffect, useState } from 'react';
import { burstCentre } from '../art/confetti';
import { Pup } from '../art/Pup';
import { Big, Glyph, Round } from '../art/Ui';
import { Icon } from '../art/WordArt';
import { you } from '../lib/address';
import { fx, hush, preload, say } from '../lib/sound';
import type { Profile } from '../lib/store';
import { Frame } from '../screens/Station';
import { mathCourse } from './courses';
import { rand } from './kit';
import { CARDS, toChild, type Magic } from './magic';
import { Mtext } from './Pic';
import { Pad, Play } from './Play';
import { MV } from './text';
import { clip, speak } from './voice';

/** The pup performs for the child in front of the screen. */
const forKid = (t: string) => you(toChild(t));
const PHASES = ['show', 'secret', 'try', 'stage'] as const;

/** First the pup tricks the child, then shares the secret, then the child is the magician. */
export function MagicShow({ trick, profile, onExit, onRecord }: { trick: Magic; profile: Profile; onExit: () => void; onRecord: (n: number) => void }) {
  const [at, setAt] = useState(0);
  const phase = PHASES[at];
  const { scene } = mathCourse(Math.max(3, trick.course));
  const [tries] = useState(() => { const r = rand(); const out = [trick.make(r)]; for (let i = 0; out.length < 3 && i < 60; i++) { const p = trick.make(r); if (!out.some((x) => x.ask === p.ask)) out.push(p); } return out; });
  useEffect(() => { void preload([...trick.script.flatMap((t) => speak(forKid(t))), ...speak(trick.secret), ...speak(trick.why), ...tries.flatMap((p) => [...speak(p.ask), ...speak(p.why)])]); }, [trick, tries]);
  const go = (n: number) => { hush(); setAt(n); };
  return (
    <Frame stage={scene} at={at} total={PHASES.length} icon={trick.icon} mood="idle" profile={profile} phase={`magic-${phase}`} helper={false} onExit={onExit}>
      {phase === 'show' && <Show trick={trick} pup={profile.pup} onNext={() => go(1)} />}
      {phase === 'secret' && <Secret trick={trick} onNext={() => go(2)} />}
      {phase === 'try' && <Play problems={tries} skin="plain" intro={MV.magician} teach type={trick.course > 2} pup={profile.pup} stage={scene} onMood={() => {}} onDone={() => { onRecord(1); go(3); }} />}
      {phase === 'stage' && <Stage trick={trick} done={(profile.records[trick.id] ?? 0) > 1} onDone={() => { fx.win(); burstCentre(90); onRecord(2); void say(clip(MV.applause)); }} onSecret={() => go(1)} onExit={onExit} />}
    </Frame>
  );
}

function Show({ trick, pup, onNext }: { trick: Magic; pup: Profile['pup']; onNext: () => void }) {
  const [n, setN] = useState(0);
  const [heard, setHeard] = useState<number | null>(null);
  const [no, setNo] = useState(false);
  const [on, setOn] = useState<number[]>([]);
  const last = n >= trick.script.length;
  const line = last ? '' : forKid(trick.script[n]);
  const tell = () => void say(...(line ? speak(line) : heard !== null ? speak(forKid(trick.reveal(heard))) : []));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(tell, [n, heard]);
  const reveal = (x: number) => { setNo(false); setHeard(x); fx.win(); burstCentre(60); };
  const hear = trick.hear;
  return (
    <section className="magic-show" data-ready={last || undefined}>
      <div className="magician"><Pup pup={pup} mood={heard !== null ? 'happy' : 'idle'} /><Icon name="top-hat" /></div>
      <div className="magic-side">
        <div className="bubble-box"><p className="magic-line">{heard !== null ? <b><Mtext t={forKid(trick.reveal(heard))} /></b> : line ? <Mtext t={line} /> : no && hear && hear !== 'cards' ? hear.no : hear === 'cards' ? you('Chạm vào những thẻ có số của bé!') : hear ? hear.ask : you('Để cún đọc ý nghĩ của bé nào...')}</p></div>
        {last && heard === null && hear === 'cards' && <div className="mind">{CARDS.map((c, i) => <button key={i} data-card={i} className={on.includes(i) ? 'on' : ''} aria-pressed={on.includes(i)} onClick={() => { fx.tap(); setOn(on.includes(i) ? on.filter((x) => x !== i) : [...on, i]); }}>{c.map((x) => <b key={x}>{x}</b>)}</button>)}</div>}
        {last && heard === null && hear && hear !== 'cards' && <Pad answer="0" won={false} hint={false} onTry={(t) => { const x = Number(t); if (hear.ok(x)) { reveal(x); return true; } fx.wrong(); setNo(true); return false; }} />}
        <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={tell} />
          {!last ? <Big onClick={() => setN(n + 1)}>{n === 0 ? 'Bắt đầu' : 'Xong rồi'} <Glyph i="next" /></Big>
            : heard !== null ? <Big onClick={onNext}>Bí mật là gì? <Glyph i="next" /></Big>
              : hear === 'cards' ? <Big disabled={!on.length} onClick={() => reveal(on.reduce((s, i) => s + CARDS[i][0], 0))}>Đoán đi cún!</Big>
                : !hear ? <Big onClick={() => reveal(0)}>Đoán đi cún!</Big> : null}</div>
      </div>
    </section>
  );
}

function Secret({ trick, onNext }: { trick: Magic; onNext: () => void }) {
  const tell = () => void say(...speak(trick.secret), ...speak(trick.why));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(tell, []);
  return (
    <section className="learn" data-step="secret">
      <div className="secret-card why"><h2>Bí mật của ảo thuật gia</h2><p className="rule"><Icon name="magic-wand" /><span><Mtext t={trick.secret} /></span></p><h3>Vì sao lúc nào cũng đúng?</h3><p className="reason"><Mtext t={trick.why} /></p></div>
      <div className="row"><Round i="speaker" label="Nghe lại" kind="blue" onClick={tell} /><Big onClick={onNext}>Tập làm ảo thuật gia <Glyph i="next" /></Big></div>
    </section>
  );
}

/** The cue card to hold while tricking the family; the secret stays covered until it is needed. */
function Stage({ trick, done, onDone, onSecret, onExit }: { trick: Magic; done: boolean; onDone: () => void; onSecret: () => void; onExit: () => void }) {
  const [peek, setPeek] = useState(false);
  useEffect(() => { void say(clip(MV.stage)); }, []);
  return (
    <section className="learn" data-step="stage">
      <div className="secret-card cue"><h2>{trick.title}</h2><p className="when"><b>Chuẩn bị:</b> {trick.need}</p>
        {trick.hear === 'cards' && <div className="mind small">{CARDS.map((c, i) => <div key={i}>{c.map((x) => <b key={x}>{x}</b>)}</div>)}</div>}
        <ol className="cues">{[...trick.script, ...(trick.hear && trick.hear !== 'cards' ? [trick.hear.ask] : [])].map((s, i) => <li key={i}><i>{i + 1}</i><span><Mtext t={s} /></span></li>)}</ol>
        {peek && <p className="rule"><Icon name="magic-wand" /><span><Mtext t={trick.secret} /></span></p>}</div>
      <div className="row"><Big kind="white" onClick={() => setPeek(!peek)}>{peek ? 'Giấu đi' : 'Nhắc nhỏ'}</Big>{done ? <Big onClick={onExit}>Trò khác</Big> : <Big onClick={onDone}>Đã diễn cho cả nhà!</Big>}<Big kind="white" onClick={onSecret}>Xem lại</Big></div>
    </section>
  );
}
