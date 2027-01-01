import { useEffect, useRef, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import { balance } from '../base/items';
import { PUPS, Pup } from '../art/Pup';
import { Big, Glyph, Round } from '../art/Ui';
import { Icon } from '../art/WordArt';
import { COURSES, STATIONS, courseOf } from '../content/stations';
import { MATH_STATIONS, mathCourse } from '../math/courses';
import { MV } from '../math/text';
import { VI } from '../content/speech';
import type { CourseId } from '../content/types';
import { newThcs, type Thcs } from '../thcs/state';
import { fx, hush, say } from '../lib/sound';
import { MAX_PROFILES, PUP_IDS, type Data, type Profile, type PupId } from '../lib/store';

const total = (list: { id: string }[]) => (stars: Record<string, number>) => list.reduce((n, s) => n + (stars[s.id] ?? 0), 0);
export const englishStars = total(STATIONS);
export const mathStars = total(MATH_STATIONS);
const starTotal = (stars: Record<string, number>) => englishStars(stars) + mathStars(stars);

/** Which subject today; more can join later. */
export function Subjects({ profile, onBack, onPick, onBase, onOlder }: { profile: Profile; onBack: () => void; onBase: () => void; /** Classes 6 to 9, for those close to it. */ onOlder?: () => void; onPick: (s: 'en' | 'math') => void }) {
  useEffect(() => { void say(['vi', MV.subject]); return hush; }, []);
  const card = (id: 'en' | 'math', name: string, icons: string[], age: string, stars: number) => (
    <button className={`subject ${id}`} data-subject={id} onClick={() => { fx.right(); onPick(id); }}><span>{icons.map((i) => <Icon key={i} name={i} />)}</span><b>{name}</b><small>{age} · <Glyph i="star" /> {stars}</small></button>
  );
  return (
    <main className="screen newkid"><Backdrop stage={1} />
      <header className="bar"><Round i="back" label="Đổi bạn" onClick={onBack} />{onOlder && <button className="older" data-older onClick={onOlder}>Lớp 6–9 <Glyph i="next" /></button>}</header>
      <p className="tag">{MV.subject}</p>
      <div className="subjects">{card('en', 'Tiếng Anh', ['input-latin-uppercase', 'open-book'], courseOf(profile.course).age, englishStars(profile.stars))}<Pup pup={profile.pup} mood="happy" />{card('math', 'Toán', ['input-numbers', 'abacus'], mathCourse(profile.maths).age, mathStars(profile.stars))}</div>
      <button className="to-base" data-base onClick={() => { fx.right(); onBase(); }}><Icon name="house-with-garden" /><span><b>Căn cứ của {profile.name}</b><small>Đổi khúc xương lấy đồ trang trí</small></span><em><Icon name="bone" />{balance(profile)}</em></button>
    </main>
  );
}

export function Home({ data, onPlay, onNew, onParents, onMusic }: {
  data: Data; onPlay: (id: string) => void; onNew: () => void; onParents: () => void; onMusic: () => void;
}) {
  return (
    <main className="screen home">
      <Backdrop stage={1} />
      <header className="bar end">
        <Round i={data.music ? 'music' : 'mute'} label="Bật tắt nhạc" onClick={onMusic} />
        <HoldGear onOpen={onParents} />
      </header>
      <h1 className="logo"><span>Đội Cún</span><span>Tiếng Anh · Toán</span></h1>
      {data.profiles.length === 0 ? (
        <>
          <div className="team">{PUP_IDS.map((p) => <Pup key={p} pup={p} mood="happy" />)}</div>
          <Big kind="huge" onClick={onNew}>Bắt đầu nào! <Glyph i="next" /></Big>
        </>
      ) : (
        <>
          <p className="tag">{VI.who}</p>
          <div className="kids">
            {data.profiles.map((p) => (
              <button key={p.id} className="kid" data-kid={p.name} onClick={() => { fx.tap(); onPlay(p.id); }}>
                <Pup pup={p.pup} /><b>{p.name}</b><small>{p.thcs ? `Lớp ${p.thcs.grade}` : <><Glyph i="star" /> {starTotal(p.stars)}</>}</small>
              </button>
            ))}
            {data.profiles.length < MAX_PROFILES && <button className="kid add" onClick={() => { fx.tap(); onNew(); }}><Glyph i="plus" /><b>Thêm bạn</b></button>}
          </div>
        </>
      )}
    </main>
  );
}

/** Grown-ups hold the gear for a second and a half; a quick tap by a child only shows the hint. */
function HoldGear({ onOpen }: { onOpen: () => void }) {
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState<'' | 'holding' | 'tip'>('');
  useEffect(() => () => clearTimeout(t.current), []);
  const stop = () => { clearTimeout(t.current); setState((s) => (s === 'holding' ? 'tip' : s)); };
  return (
    <span className="hold">
      {state !== '' && <small>Người lớn giữ nút này 2 giây</small>}
      <button className={`round ${state}`} aria-label="Dành cho người lớn (giữ 2 giây)" onContextMenu={(e) => e.preventDefault()}
        onPointerDown={() => { setState('holding'); t.current = setTimeout(onOpen, 1500); }} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
        onClick={(e) => { if (e.detail === 0) onOpen(); }}><Glyph i="gear" /></button>
    </span>
  );
}

export function NewKid({ onBack, onCreate }: { onBack: () => void; onCreate: (p: { name: string; pup: PupId; course: CourseId; thcs?: Thcs }) => void }) {
  const [pup, setPup] = useState<PupId | null>(null);
  const [name, setName] = useState('');
  useEffect(() => { void say(['vi', pup ? VI.pickStage : VI.pickPup]); }, [pup]);
  useEffect(() => hush, []);
  return (
    <main className="screen newkid">
      <Backdrop stage={1} />
      <header className="bar"><Round i="back" label="Quay lại" onClick={() => (pup ? setPup(null) : onBack())} /></header>
      <p className="tag">{pup ? VI.pickStage : VI.pickPup}</p>
      {!pup ? (
        <div className="kids six">
          {PUP_IDS.map((p) => <button key={p} className="kid" data-pup={p} onClick={() => { fx.right(); setPup(p); }}><Pup pup={p} mood="happy" /><b>{PUPS[p].name}</b><small>{PUPS[p].job}</small></button>)}
        </div>
      ) : (
        <>
          <label className="name">Tên bé (không bắt buộc)<input value={name} maxLength={14} autoComplete="off" onChange={(e) => setName(e.target.value)} placeholder={PUPS[pup].name} /></label>
          <div className="kids six">
            {COURSES.map((s) => (
              <button key={s.id} className="kid" data-course={s.id} onClick={() => { fx.win(); onCreate({ name: name.trim() || PUPS[pup].name, pup, course: s.id }); }}>
                <Icon name={s.icon} /><b>{s.age}</b><small>{s.name}</small>
              </button>
            ))}
          </div>
          <div className="olders">{([6, 7, 8, 9] as const).map((g) => <button key={g} data-grade={g} onClick={() => { fx.right(); onCreate({ name: name.trim() || PUPS[pup].name, pup, course: 6, thcs: newThcs(g) }); }}>Lớp {g}</button>)}</div>
        </>
      )}
    </main>
  );
}
