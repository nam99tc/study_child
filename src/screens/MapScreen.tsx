import { useEffect, useState } from 'react';
import { Backdrop } from '../art/Backdrop';
import { Boss } from '../art/Boss';
import { PASS } from '../lib/lesson';
import { burstCentre } from '../art/confetti';
import { Pup } from '../art/Pup';
import { Big, Glyph, Round, Stars } from '../art/Ui';
import { Icon } from '../art/WordArt';
import { VI } from '../content/speech';
import type { CourseId, StageId } from '../content/types';
import { fx, hush, say } from '../lib/sound';
import { passed, type Profile } from '../lib/store';

const WIDE: [number, number][] = [[13, 60], [33, 28], [54, 58], [74, 27], [91, 57]];
const TALL: [number, number][] = [[24, 80], [70, 64], [28, 46], [70, 28], [40, 10]];

/** Smooth trail through the station points. */
const trail = (pts: [number, number][], tall: boolean) =>
  pts.map(([x, y], i) => {
    if (i === 0) return `M${x} ${y}`;
    const [px, py] = pts[i - 1];
    return tall ? `C${px} ${(py + y) / 2} ${x} ${(py + y) / 2} ${x} ${y}` : `C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`;
  }).join(' ');

function useTall() {
  const q = '(max-aspect-ratio: 1/1)';
  const [tall, setTall] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const f = () => setTall(window.matchMedia(q).matches);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  return tall;
}

let greeted = '';

interface Stop { id: string; title: string; sub: string; icon: string; en?: boolean }
export interface MapCourse { id: CourseId; name: string; age: string; icon: string; scene: StageId; chapters: { id: string; name: string; icon: string; prize: string; prizeName: string; stations: Stop[] }[] }
/** What differs between subjects; the map itself is the same. */
export interface Subject { key: 'en' | 'math'; name: string; icon: string; courses: MapCourse[]; course: CourseId; say: { map: string; courses: string }; final: (c: CourseId) => string; stars: number; stamped: boolean; days: number; due: (id: string) => boolean; strong: (id: string) => boolean }

export function MapScreen({ profile, subject, music, onHome, onAlbum, onMusic, onOpen, onTest, onCourse, onMission, onPlayground, onSecrets, from }: {
  /** The station or challenge just left, so the map opens where it is. */ from?: string;
  profile: Profile; subject: Subject; music: boolean; onHome: () => void; onAlbum: () => void; onMusic: () => void;
  onOpen: (id: string) => void; onTest: (id: string) => void; onCourse: (c: CourseId) => void; onMission: () => void; onPlayground: () => void; /** The book of quick tricks; only maths has one. */ onSecrets?: () => void;
}) {
  const course = subject.courses.find((c) => c.id === subject.course) ?? subject.courses[0];
  const chapters = course.chapters;
  const done = (n: number) => chapters[n].stations.every((s) => profile.stars[s.id]);
  // Come back to where the child was playing, else to the first unfinished chapter.
  const [chapter, setChapter] = useState(() => {
    const last = chapters.findIndex((c) => c.id === from || c.stations.some((s) => s.id === (from ?? profile.resume?.id)));
    return last >= 0 ? last : Math.max(0, chapters.findIndex((c, n) => !done(n) || !profile.gifts.includes(c.id)));
  });
  const [prize, setPrize] = useState(false);
  const [picking, setPicking] = useState(false);
  const { stations: list, id: gift, prize: prizeIcon, prizeName } = chapters[chapter];
  const tall = useTall();
  const pts = tall ? TALL : WIDE;
  const allDone = done(chapter);
  const here = list.findIndex((s) => !profile.stars[s.id]);
  const { stamped } = subject;
  useEffect(() => {
    const who = profile.id + subject.key;
    if (greeted !== who) { greeted = who; void say(!stamped && subject.days > 0 ? ['vi', VI.back] : ['vi', subject.say.map, subject.key === 'math' ? 1.22 : 1]); }
    return hush;
  }, [profile.id, subject.key, subject.say.map, stamped, subject.days]);
  const openGift = () => {
    if (!profile.gifts.includes(gift)) { fx.right(); onTest(gift); return; }
    fx.win();
    burstCentre(90);
    setPrize(true);
    void say(['vi', VI.gift]);
  };
  return (
    <main className={`screen map stage-${course.scene}`}>
      <Backdrop stage={course.scene} />
      <header className="bar">
        <Round i="back" label="Chọn môn" onClick={onHome} />
        <nav className={`stages ${chapters.length > 4 ? 'many' : ''}`}>
          {chapters.map((c, n) => <button key={c.id} data-chapter={n} className={n === chapter ? 'on' : ''} onClick={() => { fx.tap(); setPrize(false); setChapter(n); }}><Icon name={done(n) ? c.prize : c.icon} /><span>{c.name}</span></button>)}
        </nav>
        <span className="score"><Glyph i="star" />{subject.stars}</span>
        <Round i="book" label="Album nhãn dán" onClick={onAlbum} />
        <Round i={music ? 'music' : 'mute'} label="Bật tắt nhạc" onClick={onMusic} />
      </header>
      <div className="world">
        <svg className="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d={trail(pts, tall)} className="trail-edge" /><path d={trail(pts, tall)} className="trail-road" /><path d={trail(pts, tall)} className="trail-dash" />
        </svg>
        {list.map((s, i) => {
          const sleepy = profile.stars[s.id] && subject.due(s.id);
          const medal = !sleepy && subject.strong(s.id);
          return (
            <button key={s.id} data-station={s.id} className={`node ${i === here ? 'here' : ''}`} style={{ left: `${pts[i][0]}%`, top: `${pts[i][1]}%` }}
              onClick={() => { fx.right(); onOpen(s.id); }}>
              <span className="disc"><Icon name={s.icon} />{(sleepy || medal) && <span className="badge"><Icon name={sleepy ? 'zzz' : 'sports-medal'} /></span>}</span>
              <span className="plate"><b lang={s.en ? 'en' : undefined}>{s.title}</b><small>{sleepy ? 'Ôn lại cho nhớ' : s.sub}</small><span className="level"><Stars n={profile.stars[s.id] ?? 0} />{passed(profile, s.id) > 2 ? <Icon name="crown" className="crown" /> : passed(profile, s.id) > 0 && <em>Cấp {passed(profile, s.id) + 1}</em>}</span></span>
            </button>
          );
        })}
        <button data-gift className={`node gift ${allDone ? 'open' : ''}`} aria-label="Hộp quà" style={{ left: `${pts[4][0]}%`, top: `${pts[4][1]}%` }} onClick={openGift}><span className="disc"><Icon name={profile.gifts.includes(gift) ? prizeIcon : 'wrapped-gift'} /></span><Boss kind={chapter} mood={(profile.checks[gift] ?? 0) >= PASS ? 'friend' : 'idle'} /></button>
        {here >= 0 && <div className="map-pup" style={{ left: `${pts[here][0]}%`, top: `${pts[here][1]}%` }}><Pup pup={profile.pup} /></div>}
      </div>
      <footer className="extras">
        <button data-courses onClick={() => { fx.tap(); setPicking(true); void say(['vi', subject.say.courses]); }}><Icon name={course.icon} /><span><b>{subject.name} · {course.age}</b><small>Đổi lớp</small></span></button>
        <button data-mission className={stamped ? 'did' : 'due'} onClick={() => { fx.right(); onMission(); }}><Icon name={stamped ? 'paw-prints' : 'calendar'} /><span><b>Nhiệm vụ hôm nay</b><small>{stamped ? 'Đã xong, chơi lại được' : `${subject.days} dấu chân cún`}</small></span></button>
        {onSecrets && <button data-secrets className="secret" onClick={() => { fx.right(); onSecrets(); }}><Icon name="high-voltage" /><span><b>Bí kíp tính nhanh</b><small>Mẹo ra đáp án siêu tốc</small></span></button>}
        <button data-playground onClick={() => { fx.right(); onPlayground(); }}><Icon name="video-game" /><span><b>Sân chơi</b><small>Chọn trò mình thích</small></span></button>
      </footer>
      {prize && (
        <div className="prize" onClick={() => setPrize(false)}>
          <div className="bubble-box centre"><Icon name={prizeIcon} className="prize-icon" /><h1>{prizeName}</h1><p>{VI.gift}</p><Pup pup={profile.pup} mood="happy" className="learn-pup" /><Big kind="white" onClick={() => onTest(gift)}>Gặp lại trùm</Big></div>
        </div>
      )}
      {picking && (
        <div className="prize" onClick={() => setPicking(false)}>
          <div className="bubble-box centre picker" onClick={(e) => e.stopPropagation()}><h1>{subject.say.courses}</h1>
            <div className="courses">{subject.courses.map((c) => { const all = c.chapters.flatMap((x) => x.stations); return <button key={c.id} data-course={c.id} className={c.id === course.id ? 'on' : ''} onClick={() => { fx.right(); setPicking(false); onCourse(c.id); }}><Icon name={c.icon} /><b>{c.age}</b><small>{all.filter((s) => profile.stars[s.id]).length}/{all.length} trạm</small></button>; })}</div>
            <Big onClick={() => onTest(subject.final(course.id))}>Thi cuối khóa <Icon name="graduation-cap" /></Big>
            <Big kind="white" onClick={() => setPicking(false)}>Đóng</Big>
          </div>
        </div>
      )}
    </main>
  );
}
