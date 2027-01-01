import '@fontsource/baloo-2/500.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-2/800.css';
import { Component, Suspense, lazy, useCallback, useEffect, useState, type ReactNode } from 'react';
import { Base } from './base/Base';
import { createRoot } from 'react-dom/client';
import { COURSES, stationById } from './content/stations';
import { VI, PRAISE } from './content/speech';
import { challengeFor, dayKey, dueIn, finalFor, remembered, upgrade } from './lib/lesson';
import { preload, setMusic, wakeAudio, type Say } from './lib/sound';
import { speakTo } from './lib/address';
import { fitPhone } from './lib/fit';
import { newThcs, type Thcs } from './thcs/state';
import * as store from './lib/store';
import { Album, Parents, Review } from './screens/Extras';
import { MATH_VIEWS, mathCourse, mathStation } from './math/courses';
import { isDue, isStrong } from './math/lesson';
import { MathMission, MathPlayground, MathStation, MathTest } from './math/MathStation';
import { Secrets } from './math/Secrets';
import { MathReview } from './math/Review';
import { MV } from './math/text';
import { Home, NewKid, Subjects, englishStars, mathStars } from './screens/Home';
import { MapScreen, type Subject } from './screens/MapScreen';
import { Playground } from './screens/Playground';
import { Mission, Station } from './screens/Station';
import { Test } from './screens/Test';
import './style.css';

/** Classes 6 to 9 are a part of their own, fetched only by those who use it. */
const ThcsApp = lazy(() => import('./thcs/App'));
/** After an update an open page may ask for a file that is gone; loading the page again finds the new one. */
class Retry extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? <main className="screen newkid"><p className="tag">Chưa mở được trang này.</p><button className="big" onClick={() => location.reload()}>Tải lại</button></main> : this.props.children; }
}

type View = { k: 'home' | 'new' | 'parents' } | { k: 'subjects' | 'album' | 'secrets' | 'base' | 'thcs'; kid: string } | { k: 'map' | 'mission' | 'playground'; kid: string; on: 'en' | 'math'; from?: string } | { k: 'station'; kid: string; id: string } | { k: 'test'; kid: string; id: string };
const storage = () => window.localStorage;
/** Math ids start with "m" and a class number; everything else is English. */
const isMath = (id: string) => /^m\d/.test(id);
const mathDay = () => `m${dayKey()}`;
const EN_COURSES = COURSES.map((c) => ({ ...c, chapters: c.chapters.map((ch) => ({ ...ch, stations: ch.stations.map((s) => ({ id: s.id, title: s.title, sub: s.titleVi, icon: s.icon, en: true })) })) }));
const subjectOf = (on: 'en' | 'math', p: store.Profile): Subject => (on === 'en'
  ? { key: on, name: 'Tiếng Anh', icon: 'input-latin-uppercase', courses: EN_COURSES, course: p.course, say: { map: VI.map, courses: VI.courses }, final: (c) => `c${c}-final`, stars: englishStars(p.stars), stamped: p.days.includes(dayKey()), days: p.days.filter((d) => !isMath(d)).length, due: (id) => dueIn(p, stationById(id)!) >= 3, strong: (id) => remembered(p, stationById(id)!) }
  : { key: on, name: 'Toán', icon: 'input-numbers', courses: MATH_VIEWS, course: p.maths, say: { map: MV.map, courses: MV.courses }, final: (c) => `m${c}-final`, stars: mathStars(p.stars), stamped: p.days.includes(mathDay()), days: p.days.filter(isMath).length, due: (id) => isDue(p, id), strong: (id) => isStrong(p, id) });

function App() {
  const [data, setData] = useState(() => upgrade(store.load(storage)));
  const [view, setView] = useState<View>({ k: 'home' });
  const [saved, setSaved] = useState(true);
  useEffect(() => { setSaved(store.save(storage, data)); }, [data]);
  useEffect(() => {
    window.addEventListener('pointerdown', wakeAudio);
    return () => window.removeEventListener('pointerdown', wakeAudio);
  }, []);
  const toggleMusic = () => setData((d) => ({ ...d, music: !d.music }));
  const kid = 'kid' in view ? data.profiles.find((p) => p.id === view.kid) : undefined;
  const older = view.k === 'thcs';
  const kidId = kid?.id;
  const changeThcs = useCallback((f: (t: Thcs) => Thcs) => { if (kidId) setData((d) => store.setThcs(d, kidId, (t) => f(t ?? newThcs()))); }, [kidId]);
  useEffect(() => setMusic(data.music && !older), [data.music, older]);
  const age = kid ? Math.max(kid.course, kid.maths) : 0;
  speakTo(age);
  useEffect(() => { if (older) return; void preload([...Object.values(VI).map((t): Say => ['vi', t]), ...PRAISE.map((t): Say => ['en', t])]); }, [age, older]);

  const hooks = (id: string, on: 'en' | 'math' = 'en') => ({
    onExit: () => setView({ k: 'map', kid: id, on, from: 'id' in view ? view.id : undefined }),
    onSkill: (w: string, ok: boolean) => setData((d) => store.markWord(d, id, w, ok)),
    onWord: (w: string, ok: boolean) => setData((d) => store.markWord(d, id, w, ok)),
    onSeen: (g: string) => setData((d) => store.sawGame(d, id, g)),
  });

  const screen = () => {
    if (kid && view.k === 'thcs') return <Retry><Suspense fallback={<main className="screen newkid"><p className="tag">Đang mở…</p></main>}><ThcsApp profile={{ ...kid, thcs: kid.thcs ?? newThcs() }} onChange={changeThcs} onHome={() => setView({ k: 'home' })} onDown={() => setView({ k: 'subjects', kid: kid.id })} /></Suspense></Retry>;
    if (view.k === 'new') return <NewKid onBack={() => setView({ k: 'home' })} onCreate={(p) => {
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      setData((d) => store.addProfile(d, p, id));
      setView({ k: p.thcs ? 'thcs' : 'subjects', kid: id });
    }} />;
    if (view.k === 'parents') return <Parents data={data} onBack={() => setView({ k: 'home' })} onRemove={(id) => setData((d) => store.removeProfile(d, id))} onCourse={(id, c) => setData((d) => store.setCourse(d, id, c))} onMaths={(id, c) => setData((d) => store.setMaths(d, id, c))} onImport={(d) => setData(upgrade(d))} />;
    if (kid && view.k === 'subjects') return <Subjects profile={kid} onBack={() => setView({ k: 'home' })} onPick={(on) => setView({ k: 'map', kid: kid.id, on })} onBase={() => setView({ k: 'base', kid: kid.id })} onOlder={kid.course >= 5 || kid.maths >= 5 || kid.thcs ? () => setView({ k: 'thcs', kid: kid.id }) : undefined} />;
    if (kid && view.k === 'base') return <Base profile={kid} onBack={() => setView({ k: 'subjects', kid: kid.id })} onBuy={(id, price) => setData((d) => store.buy(d, kid.id, id, price))}
      onPlace={(id, at) => setData((d) => store.place(d, kid.id, id, at))} onScene={(s) => setData((d) => store.setScene(d, kid.id, s))} />;
    if (kid && view.k === 'map') {
      const subject = subjectOf(view.on, kid);
      return <MapScreen key={`${kid.id}${view.on}${subject.course}`} from={view.from} profile={kid} subject={subject} music={data.music} onMusic={toggleMusic} onHome={() => setView({ k: 'subjects', kid: kid.id })} onAlbum={() => setView({ k: 'album', kid: kid.id })}
        onOpen={(id) => setView({ k: 'station', kid: kid.id, id })} onTest={(id) => setView({ k: 'test', kid: kid.id, id })} onCourse={(c) => setData((d) => (view.on === 'en' ? store.setCourse : store.setMaths)(d, kid.id, c))}
        onMission={() => setView({ k: 'mission', kid: kid.id, on: view.on })} onPlayground={() => setView({ k: 'playground', kid: kid.id, on: view.on })} onSecrets={view.on === 'math' ? () => setView({ k: 'secrets', kid: kid.id }) : undefined} />;
    }
    if (kid && view.k === 'mission' && view.on === 'math') return <MathMission profile={kid} stage={mathCourse(kid.maths).scene} {...hooks(kid.id, 'math')} onFinish={() => setData((d) => store.stampDay(d, kid.id, mathDay()))} />;
    if (kid && view.k === 'mission') return <Mission profile={kid} {...hooks(kid.id)} onFinish={() => setData((d) => store.stampDay(d, kid.id, dayKey()))} />;
    if (kid && view.k === 'playground' && view.on === 'math') return <MathPlayground profile={kid} stage={mathCourse(kid.maths).scene} {...hooks(kid.id, 'math')} />;
    if (kid && view.k === 'playground') return <Playground profile={kid} {...hooks(kid.id)} />;
    if (kid && view.k === 'secrets') return <Secrets profile={kid} onExit={() => setView({ k: 'map', kid: kid.id, on: 'math' })} onRecord={(id, n) => setData((d) => store.setRecord(d, kid.id, id, n))} />;
    if (kid && view.k === 'album') return <Album profile={kid} onBack={() => setView({ k: 'subjects', kid: kid.id })} />;
    const sum = view.k === 'station' ? mathStation(view.id) : undefined;
    if (kid && sum) return <MathStation key={sum.id} station={sum} stage={mathCourse(Number(sum.id[1])).scene} profile={kid} {...hooks(kid.id, 'math')} onReach={(at) => setData((d) => store.setResume(d, kid.id, { id: sum.id, at }))}
      onFinish={(n, tier) => setData((d) => store.finishStation(d, kid.id, sum.id, n, tier))} />;
    if (kid && view.k === 'test' && isMath(view.id)) {
      const course = mathCourse(Number(view.id[1]));
      const chapter = course.chapters.findIndex((c) => c.id === view.id);
      return <MathTest key={view.id} profile={kid} {...hooks(kid.id, 'math')} course={course} chapter={chapter} onOpen={(s) => setView({ k: 'station', kid: kid.id, id: s })}
        onFinish={(percent) => setData((d) => { const next = store.markCheck(d, kid.id, view.id, percent); return chapter < 0 ? next : store.openGift(next, kid.id, view.id); })} />;
    }
    const station = view.k === 'station' ? stationById(view.id) : undefined;
    if (kid && station) return <Station key={station.id} station={station} profile={kid} {...hooks(kid.id)} onReach={(at) => setData((d) => store.setResume(d, kid.id, { id: station.id, at }))}
      onFinish={(n, tier, asked) => setData((d) => store.finishStation(d, kid.id, station.id, n, tier, asked))} />;
    if (kid && view.k === 'test') {
      const course = COURSES.find((c) => view.id.startsWith(`c${c.id}`))!;
      const chapter = course.chapters.findIndex((c) => c.id === view.id);
      return <Test key={view.id} profile={kid} {...hooks(kid.id)} course={course} chapter={course.chapters[chapter]} draw={() => (chapter < 0 ? finalFor(course) : challengeFor(course, chapter))}
        onFinish={(percent) => setData((d) => { const next = store.markCheck(d, kid.id, view.id, percent); return chapter < 0 ? next : store.openGift(next, kid.id, view.id); })} />;
    }
    return <Home data={data} onMusic={toggleMusic} onNew={() => setView({ k: 'new' })} onParents={() => setView({ k: 'parents' })} onPlay={(id) => setView({ k: data.profiles.find((p) => p.id === id)?.thcs ? 'thcs' : 'subjects', kid: id })} />;
  };
  return <>{screen()}{!saved && <p className="nosave" role="status">Trình duyệt đang chặn lưu, tắt đi sẽ mất tiến độ.</p>}</>;
}

fitPhone();
createRoot(document.getElementById('root')!).render(window.location.pathname === '/review' ? <Review /> : window.location.pathname === '/review-math' ? <MathReview /> : <App />);
