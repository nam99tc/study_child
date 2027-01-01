import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { dayNumber, remember, STRONG } from '../lib/memory';
import type { Profile } from '../lib/store';
import { SHELVES, SUBJECTS, cardOf, chapterOf, kindCard, lesson as getLesson, lessonOfKind, plan, shelvesOf, task, type Card, type Task } from './content';
import { Drill, Question, Solution, type Done } from './Drill';
import { Exam } from './Exam';
import { LessonPage } from './Lesson';
import { Rich, Tex } from './Rich';
import { WRONG_MAX, type Thcs } from './state';
import { LEVELS, type Formula, type Grade, type Lesson, type Level, type SubjectId } from './types';
import './thcs.css';

type View = { k: 'home' | 'wrong' | 'formulas' | 'exam' | 'drill' | 'end' } | { k: 'lesson'; id: string } | { k: 'setup'; ids: string[]; title: string; from: string };
/** Words without marks, for searching: "Viète" and "vi ét" both find "viet". */
const bare = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const tight = (s: string) => bare(s).replace(/[^a-z0-9]/g, '');

export default function ThcsApp({ profile, onChange, onHome, onDown }: { profile: Profile & { thcs: Thcs }; onChange: (f: (t: Thcs) => Thcs) => void; onHome: () => void; /** Back to the primary part. */ onDown: () => void }) {
  const me = profile.thcs; const { grade, subject } = me; const today = dayNumber();
  const [view, setView] = useState<View>({ k: 'home' }); const [error, setError] = useState(''); const [find, setFind] = useState(false); const [busy, setBusy] = useState(false); const [locked, setLocked] = useState(false);
  const round = useRef<{ title: string; tasks: Task[]; hide?: boolean; again: () => void; mode: 'practice' | 'review' | 'wrong' } | null>(null); const [ended, setEnded] = useState<Done[]>([]); const [n, setN] = useState(0);
  const [peek, setPeek] = useState<Lesson | null>(null);

  const go = useCallback((v: View) => { history.pushState(v, ''); setView(v); setFind(false); setPeek(null); setError(''); scrollTo(0, 0); }, []);
  useEffect(() => {
    history.replaceState({ k: 'home' }, '');
    const back = (e: PopStateEvent) => { const v = (e.state as View | null) ?? { k: 'home' }; setView((v.k === 'drill' && !round.current) || (v.k === 'end') ? { k: 'home' } : v); setFind(false); setPeek(null); setLocked(false); };
    addEventListener('popstate', back); return () => removeEventListener('popstate', back);
  }, []);
  useEffect(() => { document.documentElement.dataset.thcs = me.dark ? 'dark' : 'light'; dispatchEvent(new Event('resize')); return () => { delete document.documentElement.dataset.thcs; dispatchEvent(new Event('resize')); }; }, [me.dark]);
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target instanceof HTMLInputElement) && !locked && view.k !== 'drill') { e.preventDefault(); setFind(true); } if (e.key === 'Escape') { setFind(false); setPeek(null); } }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [locked, view.k]);

  const run = async (title: string, make: () => Promise<Task[]>, mode: 'practice' | 'review' | 'wrong', hide = false) => {
    setBusy(true); setError('');
    try {
      const tasks = await make();
      if (!tasks.length) { setError('Chưa có câu nào cho lựa chọn này.'); return; }
      round.current = { title, tasks, hide, mode, again: () => void run(title, make, mode, hide) };
      setN((x) => x + 1); go({ k: 'drill' });
    } catch { setError('Không tải được bài. Kiểm tra mạng rồi thử lại, hoặc tải lại trang.'); } finally { setBusy(false); }
  };
  const practise = (ids: string[], level: Level | 0, count: number, title: string, from: string) => {
    onChange((t) => ({ ...t, last: { lesson: from, level, count } }));
    void run(title, async () => { const turn = { ...me.turn }; const got = await plan(ids, level, count, turn); onChange((t) => ({ ...t, turn })); return got; }, 'practice');
  };
  const record = useCallback((d: Done, mode: 'practice' | 'review' | 'wrong' = 'practice') => onChange((t) => {
    const id = d.task.kind.id; const [a, b] = t.tally[id] ?? [0, 0]; const day = dayNumber();
    let wrong = t.wrong;
    if (!d.first) { const same = (w: Thcs['wrong'][number]) => w.ref[0] === id && w.ref[2] === d.task.ref[2]; wrong = [{ ref: d.task.ref, mine: d.mine, day, ok: [] }, ...wrong.filter((w) => !same(w))].slice(0, WRONG_MAX); }
    // Two right answers on two different days clear a mistake of the same kind.
    else if (mode !== 'practice' || wrong.some((w) => w.ref[0] === id)) wrong = wrong.map((w) => (w.ref[0] === id && !w.ok.includes(day) && w.day !== day ? { ...w, ok: [...w.ok, day] } : w)).filter((w) => w.ok.length < 2);
    return { ...t, tally: { ...t.tally, [id]: [a + Number(d.first), b + 1] }, mem: { ...t.mem, [id]: remember(t.mem[id], d.first, day) }, wrong };
  }), [onChange]);

  const due = useMemo(() => Object.entries(me.mem).filter(([id, m]) => m[1] <= today && Number(id[1]) <= grade && kindCard(id)).sort(([, a], [, b]) => a[0] - b[0] || a[1] - b[1]).map(([id]) => id), [me.mem, today, grade]);
  const review = () => void run('Ôn hôm nay', async () => { const turn = { ...me.turn }; const ids = due.slice(0, 10); const got = await plan(ids, 0, 10, turn); onChange((t) => ({ ...t, turn })); return [...got].sort(() => Math.random() - 0.5); }, 'review', true);
  const openSetup = (ids: string[], title: string, from: string) => go({ k: 'setup', ids, title, from });
  const lessonKinds = (id: string) => cardOf(id)?.kinds.map((k) => k.id) ?? [];
  const last = me.last && cardOf(me.last.lesson);

  const inDrill = view.k === 'drill' && round.current;
  return (
    <div className="thcs">
      {!inDrill && <header className="x-top">
        <button className="x-back" aria-label={view.k === 'home' ? 'Đổi bạn' : 'Quay lại'} disabled={locked} onClick={() => (view.k === 'home' ? onHome() : history.back())}>‹</button>
        <button className="x-name" disabled={locked} onClick={() => go({ k: 'home' })}>{profile.name}</button>
        <div className="x-grades" role="group" aria-label="Lớp">{([6, 7, 8, 9] as Grade[]).map((g) => <button key={g} data-grade={g} disabled={locked} aria-pressed={g === grade} onClick={() => { onChange((t) => ({ ...t, grade: g })); if (view.k !== 'exam') go({ k: 'home' }); }}>Lớp {g}</button>)}</div>
        <button className="x-search" disabled={locked} onClick={() => setFind(true)}>Tìm công thức, bài học <kbd>/</kbd></button>
        <button className="x-dark" aria-label={me.dark ? 'Nền sáng' : 'Nền tối'} onClick={() => onChange((t) => ({ ...t, dark: !t.dark }))}>{me.dark ? '☀' : '☾'}</button>
      </header>}
      {error && <p className="x-error" role="alert">{error}</p>}
      <main data-view={view.k}>
        {view.k === 'home' && <HomePage me={me} due={due.length} busy={busy} last={last ?? undefined} onSubject={(s) => onChange((t) => ({ ...t, subject: s }))} onRead={(id) => go({ k: 'lesson', id })} onSetup={openSetup} onReview={review}
          onLast={() => me.last && practise(lessonKinds(me.last.lesson), me.last.level, me.last.count, last!.title, me.last.lesson)} onWrong={() => go({ k: 'wrong' })} onFormulas={() => go({ k: 'formulas' })} onExam={() => go({ k: 'exam' })} onDown={onDown} />}
        {view.k === 'lesson' && <LessonLoader key={view.id} id={view.id} onDrill={(l, kinds) => openSetup(kinds ?? l.kinds.map((k) => k.id), l.title, l.id)} onOpen={(id) => go({ k: 'lesson', id })} />}
        {view.k === 'setup' && <Setup key={view.title + view.ids.length} title={view.title} ids={view.ids} start={me.last} quick={me.quick} busy={busy} onQuick={(quick) => onChange((t) => ({ ...t, quick }))} onGo={(ids, lv, count) => practise(ids, lv, count, view.title, view.from)} />}
        {inDrill && <Drill key={n} title={round.current!.title} tasks={round.current!.tasks} hide={round.current!.hide} quick={me.quick} onResult={(d) => record(d, round.current!.mode)} onExit={() => history.back()}
          onEnd={(all) => { setEnded(all); setView({ k: 'end' }); history.replaceState({ k: 'end' }, ''); scrollTo(0, 0); }} onTheory={(t) => void getLesson(lessonOfKind(t.kind.id)).then(setPeek, () => setError('Không tải được bài.'))} />}
        {view.k === 'end' && <End all={ended} again={() => round.current?.again()} onWrong={(ids) => { const list = ended.filter((d) => ids.includes(d.task.kind.id) && !d.first).map((d) => d.task); round.current = { ...round.current!, title: 'Làm lại câu sai', tasks: list, hide: false }; setN((x) => x + 1); go({ k: 'drill' }); }} onHome={() => go({ k: 'home' })} />}
        {view.k === 'wrong' && <WrongBook me={me} busy={busy} onDrop={(i) => onChange((t) => ({ ...t, wrong: t.wrong.filter((_, k) => k !== i) }))} onDrill={(list) => void run('Sổ câu sai', () => Promise.all(list.map(task)), 'wrong')} onLike={(kind) => openSetup([kind], kindCard(kind)?.name ?? '', lessonOfKind(kind))} />}
        {view.k === 'formulas' && <Formulas subject={subject} grade={grade} onOpen={(id) => go({ k: 'lesson', id })} onSubject={(s) => onChange((t) => ({ ...t, subject: s }))} />}
        {view.k === 'exam' && <Exam key={grade} grade={grade} subject={subject} turn={me.turn} onBusy={setLocked} onDrill={(ids) => openSetup(ids, 'Các dạng cần luyện thêm', lessonOfKind(ids[0]))}
          onDone={(on, all) => { all.forEach((d) => record(d)); onChange((t) => ({ ...t, exams: [...t.exams, { on, day: today, right: all.filter((d) => d.first).length, total: all.length }].slice(-60) })); }} />}
      </main>
      {find && <Search onClose={() => setFind(false)} onOpen={(id) => go({ k: 'lesson', id })} />}
      {peek && <div className="x-over" onClick={() => setPeek(null)}><div className="x-sheet" role="dialog" aria-label="Lí thuyết" onClick={(e) => e.stopPropagation()}><button className="x-btn soft x-close" autoFocus onClick={() => setPeek(null)}>Đóng</button><LessonPage l={peek} onDrill={() => setPeek(null)} onOpen={(id) => void getLesson(id).then(setPeek)} /></div></div>}
    </div>
  );
}

const sure = (me: Thcs, l: Card, today: number): [string, string] => {
  const m = l.kinds.map((k) => me.mem[k.id]); if (m.every((x) => !x)) return ['', 'Chưa luyện'];
  if (m.some((x) => x && x[1] <= today)) return ['due', 'Nên ôn'];
  return m.every((x) => x && x[0] >= STRONG) ? ['strong', 'Chắc'] : ['some', 'Đang nhớ'];
};
function HomePage({ me, due, last, busy, onSubject, onRead, onSetup, onReview, onLast, onWrong, onFormulas, onExam, onDown }: { me: Thcs; due: number; last?: Card; busy: boolean; onSubject: (s: SubjectId) => void; onRead: (id: string) => void; onSetup: (ids: string[], title: string, from: string) => void; onReview: () => void; onLast: () => void; onWrong: () => void; onFormulas: () => void; onExam: () => void; onDown: () => void }) {
  const shelves = shelvesOf(me.subject, me.grade); const today = dayNumber();
  const here = me.last && chapterOf(me.last.lesson); const [open, setOpen] = useState<string>(shelves.find((c) => c.id === here)?.id ?? shelves[0]?.id ?? '');
  useEffect(() => { if (!shelves.some((c) => c.id === open)) setOpen(shelves.find((c) => c.id === here)?.id ?? shelves[0]?.id ?? ''); }, [shelves, open, here]);
  return <>
    <nav className="x-subjects">{(Object.keys(SUBJECTS) as SubjectId[]).filter((s) => SHELVES.some((c) => c.id[0] === s)).map((s) => <button key={s} data-subject={s} aria-pressed={s === me.subject} onClick={() => onSubject(s)}>{SUBJECTS[s].name}</button>)}</nav>
    <div className="x-today">
      {last && <button data-last disabled={busy} onClick={onLast}><small>Luyện tiếp</small><b>{last.title}</b></button>}
      <button data-review disabled={busy || !due} onClick={onReview}><small>Ôn hôm nay</small><b>{due ? `${Math.min(10, due)} câu, trộn các dạng` : 'Chưa có dạng nào đến hạn'}</b></button>
      <button data-wrong onClick={onWrong}><small>Sổ câu sai</small><b>{me.wrong.length ? `${me.wrong.length} câu` : 'Đang trống'}</b></button>
      <button data-formulas onClick={onFormulas}><small>Tra cứu</small><b>Bảng công thức</b></button>
      <button data-exam onClick={onExam}><small>Có tính giờ</small><b>Thi thử</b></button>
    </div>
    {!shelves.length && <p>Phần này đang được soạn.</p>}
    {shelves.map((c, i) => <section key={c.id} className="x-chapter" data-chapter={c.id}>
      <h2><button aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? '-' : c.id)}><span>{i + 1}</span>{c.name}<small>{c.lessons.filter((l) => l.kinds.some((k) => me.mem[k.id])).length}/{c.lessons.length} bài đã luyện</small></button></h2>
      {open === c.id && <><ul>{c.lessons.map((l) => { const [tone, word] = sure(me, l, today); return <li key={l.id} data-lesson={l.id}><button className="x-title" onClick={() => onRead(l.id)}>{l.title}{l.extra && <em className="x-extra">Mở rộng</em>}</button><span className={`x-sure ${tone}`}>{word}</span><button className="x-btn soft small" data-read onClick={() => onRead(l.id)}>Học</button><button className="x-btn small" data-drill onClick={() => onSetup(l.kinds.map((k) => k.id), l.title, l.id)}>Luyện</button></li>; })}</ul>
        <button className="x-btn soft" onClick={() => onSetup(c.lessons.flatMap((l) => l.kinds.map((k) => k.id)), `Cả chương: ${c.name}`, c.lessons[0].id)}>Luyện cả chương</button></>}
    </section>)}
    <p className="x-foot"><button className="x-link" onClick={onDown}>Sang phần tiểu học</button></p>
  </>;
}

function LessonLoader({ id, onDrill, onOpen }: { id: string; onDrill: (l: Lesson, kinds?: string[]) => void; onOpen: (id: string) => void }) {
  const [l, setL] = useState<Lesson | null>(null); const [bad, setBad] = useState(false); const [go, setGo] = useState(0);
  useEffect(() => { let live = true; setBad(false); getLesson(id).then((x) => live && setL(x), () => live && setBad(true)); return () => { live = false; }; }, [id, go]);
  const around = SHELVES.find((c) => c.id === chapterOf(id))?.lessons.map((x) => x.id) ?? []; const at = around.indexOf(id);
  if (bad) return <p className="x-error">Không tải được bài. <button className="x-btn small" onClick={() => setGo(go + 1)}>Thử lại</button></p>;
  return l ? <LessonPage l={l} onDrill={(k) => onDrill(l, k)} onOpen={onOpen} next={around[at + 1]} prev={around[at - 1]} /> : <p className="x-wait">Đang mở bài…</p>;
}

function Setup({ title, ids, start, quick, busy, onQuick, onGo }: { title: string; ids: string[]; start: Thcs['last']; quick: boolean; busy: boolean; onQuick: (b: boolean) => void; onGo: (ids: string[], lv: Level | 0, count: number) => void }) {
  const list = ids.map(kindCard).filter((k) => !!k); const [on, setOn] = useState(() => new Set(ids)); const [lv, setLv] = useState<Level | 0>(start?.level ?? 0); const [count, setCount] = useState(start?.count || 10);
  const has = (l: Level) => list.some((k) => on.has(k.id) && k.lv.includes(l)); const level = lv && has(lv) ? lv : 0;
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement) && on.size && !busy) onGo([...on], level, count); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); });
  return <section className="x-setup"><h1>Luyện: {title}</h1>
    {list.length <= 14 ? <fieldset><legend>Dạng bài</legend>{list.map((k) => <button key={k.id} className="x-chip" data-kind={k.id} aria-pressed={on.has(k.id)} onClick={() => { const s = new Set(on); if (!s.delete(k.id)) s.add(k.id); setOn(s); }}>{k.name}</button>)}</fieldset> : <p>Trộn {list.length} dạng bài.</p>}
    <fieldset><legend>Mức độ</legend><button className="x-chip" aria-pressed={!level} onClick={() => setLv(0)}>Từ dễ đến khó</button>{([1, 2, 3, 4] as Level[]).map((l) => <button key={l} className="x-chip" data-lv={l} disabled={!has(l)} aria-pressed={level === l} onClick={() => setLv(l)}>{LEVELS[l]}</button>)}</fieldset>
    <fieldset><legend>Số câu</legend>{[5, 10, 20, 40].map((c) => <button key={c} className="x-chip" data-count={c} aria-pressed={count === c} onClick={() => setCount(c)}>{c}</button>)}</fieldset>
    <fieldset><legend>Khi đúng</legend><button className="x-chip" aria-pressed={!quick} onClick={() => onQuick(false)}>Dừng lại xem lời giải</button><button className="x-chip" aria-pressed={quick} onClick={() => onQuick(true)}>Sang câu tiếp luôn</button></fieldset>
    <button className="x-btn" data-start disabled={!on.size || busy} onClick={() => onGo([...on], level, count)}>{busy ? 'Đang mở…' : 'Bắt đầu'}</button></section>;
}

function End({ all, again, onWrong, onHome }: { all: Done[]; again: () => void; onWrong: (ids: string[]) => void; onHome: () => void }) {
  const good = all.filter((d) => d.first).length; const by = new Map<string, [string, number, number]>();
  for (const d of all) { const k = by.get(d.task.kind.id) ?? [d.task.kind.name, 0, 0]; k[1] += Number(d.first); k[2]++; by.set(d.task.kind.id, k); }
  const weak = [...by].filter(([, k]) => k[1] < k[2]).map(([id]) => id);
  return <section className="x-result"><h1>Đúng ngay {good}/{all.length} câu</h1>
    <div className="x-table"><table><thead><tr><th>Dạng bài</th><th>Đúng ngay</th></tr></thead><tbody>{[...by].map(([id, k]) => <tr key={id}><td>{k[0]}</td><td>{k[1]}/{k[2]}</td></tr>)}</tbody></table></div>
    <div className="x-row"><button className="x-btn" data-again onClick={again}>Làm lượt mới</button>{weak.length > 0 && <button className="x-btn soft" onClick={() => onWrong(weak)}>Làm lại câu sai</button>}<button className="x-btn soft" data-home onClick={onHome}>Về danh sách bài</button></div></section>;
}

function WrongBook({ me, busy, onDrop, onDrill, onLike }: { me: Thcs; busy: boolean; onDrop: (i: number) => void; onDrill: (l: Thcs['wrong'][number]['ref'][]) => void; onLike: (kind: string) => void }) {
  const [on, setOn] = useState<SubjectId | ''>(''); const [show, setShow] = useState(20); const list = me.wrong.map((w, i) => ({ w, i })).filter(({ w }) => (!on || w.ref[0][0] === on) && kindCard(w.ref[0]));
  const [tasks, setTasks] = useState<Map<string, Task>>(new Map());
  useEffect(() => { let live = true; void Promise.all(list.slice(0, show).map(({ w }) => task(w.ref).catch(() => null))).then((t) => live && setTasks(new Map(t.filter((x): x is Task => !!x).map((x) => [x.ref.join(), x])))); return () => { live = false; }; }, [me.wrong, on, show]); // eslint-disable-line react-hooks/exhaustive-deps
  const subjects = [...new Set(me.wrong.map((w) => w.ref[0][0] as SubjectId))];
  return <section className="x-wrong"><h1>Sổ câu sai</h1><p>Câu sai tự vào đây. Làm đúng một câu cùng dạng ở hai ngày khác nhau thì câu đó tự ra khỏi sổ.</p>
    {subjects.length > 1 && <div className="x-row left"><button className="x-chip" aria-pressed={!on} onClick={() => setOn('')}>Tất cả</button>{subjects.map((s) => <button key={s} className="x-chip" aria-pressed={on === s} onClick={() => setOn(s)}>{SUBJECTS[s].name}</button>)}</div>}
    {list.length ? <button className="x-btn" data-start disabled={busy} onClick={() => onDrill(list.slice(0, 10).map(({ w }) => w.ref))}>Làm lại {Math.min(10, list.length)} câu gần nhất</button> : <p>Chưa có câu nào.</p>}
    {list.slice(0, show).map(({ w, i }) => { const t = tasks.get(w.ref.join()); return t && <details key={w.ref.join()}><summary><span><Rich t={t.ex.ask.split('\n')[0]} /></span></summary><small>{t.kind.name} · {LEVELS[w.ref[1]]}</small><Question t={t} />{w.mine.some(Boolean) && t.ex.field.k !== 'self' && <p>Em đã trả lời: <Rich t={w.mine.filter(Boolean).join('; ')} /></p>}<Solution t={t} /><div className="x-row left"><button className="x-btn soft small" onClick={() => onLike(w.ref[0])}>Luyện câu tương tự</button><button className="x-btn soft small" onClick={() => onDrop(i)}>Bỏ khỏi sổ</button></div></details>; })}
    {list.length > show && <button className="x-btn soft" onClick={() => setShow(show + 20)}>Xem thêm</button>}</section>;
}

type Fact = Formula & { l: string };
const facts = () => import('./formulas.json').then((m) => m.default as unknown as Fact[]);
function Formulas({ subject, grade, onOpen, onSubject }: { subject: SubjectId; grade: Grade; onOpen: (id: string) => void; onSubject: (s: SubjectId) => void }) {
  const [all, setAll] = useState<Fact[]>([]); const [hide, setHide] = useState(false); useEffect(() => { void facts().then(setAll); }, []);
  const with_ = new Set(all.map((f) => f.l[0])); const list = all.filter((f) => f.l[0] === subject && f.l[1] === String(grade));
  return <section className="x-facts"><h1>Bảng công thức lớp {grade}</h1><div className="x-row left">{(Object.keys(SUBJECTS) as SubjectId[]).filter((s) => with_.has(s)).map((s) => <button key={s} className="x-chip" aria-pressed={s === subject} onClick={() => onSubject(s)}>{SUBJECTS[s].name}</button>)}<button className="x-btn soft small" aria-pressed={hide} onClick={() => setHide(!hide)}>{hide ? 'Hiện công thức' : 'Che để tự nhớ'}</button></div>
    {shelvesOf(subject, grade).map((c) => { const mine = list.filter((f) => chapterOf(f.l) === c.id); return mine.length > 0 && <div key={c.id}><h2>{c.name}</h2><div className="x-grid">{mine.map((f, i) => <button key={i} onClick={() => onOpen(f.l)}><small>{f.name}</small><span className={hide ? 'x-hidden' : ''}><Tex t={f.tex} block /></span>{f.when && <p><Rich t={f.when} /></p>}</button>)}</div></div>; })}
    {all.length > 0 && !list.length && <p>Môn này lớp {grade} chưa có công thức riêng.</p>}</section>;
}

function Search({ onClose, onOpen }: { onClose: () => void; onOpen: (id: string) => void }) {
  const [q, setQ] = useState(''); const [all, setAll] = useState<Fact[]>([]); useEffect(() => { void facts().then(setAll); }, []);
  const found = useMemo(() => {
    const words = bare(q).split(/\s+/).filter(Boolean); const one = tight(q); if (!one) return { f: [], l: [] };
    const hit = (s: string) => { const b = bare(s); return words.every((w) => b.includes(w)) || (one.length > 2 && tight(s).includes(one)); };
    return { f: all.filter((f) => hit([f.name, ...(f.keys ?? [])].join(' '))).slice(0, 8), l: SHELVES.flatMap((c) => c.lessons).filter((l) => hit(l.title) || l.kinds.some((k) => hit(k.name))).slice(0, 14) };
  }, [q, all]);
  const place = (id: string) => `${SUBJECTS[id[0] as SubjectId].name} ${id[1]}`;
  return <div className="x-over" onClick={onClose}><div className="x-sheet x-find" role="dialog" aria-label="Tìm kiếm" onClick={(e) => e.stopPropagation()}>
    <div className="x-row"><input autoFocus value={q} placeholder="Ví dụ: viet, delta, áp suất, mol" aria-label="Tìm" onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { const id = found.f[0]?.l ?? found.l[0]?.id; if (id) onOpen(id); } }} /><button className="x-btn soft" onClick={onClose}>Đóng</button></div>
    {found.f.map((f, i) => <button key={i} className="x-hit" onClick={() => onOpen(f.l)}><small>Công thức · {place(f.l)}</small><b>{f.name}</b><Tex t={f.tex} /></button>)}
    {found.l.map((l) => <button key={l.id} className="x-hit" data-hit={l.id} onClick={() => onOpen(l.id)}><small>Bài học · {place(l.id)}</small><b>{l.title}</b></button>)}
    {tight(q).length > 1 && !found.f.length && !found.l.length && <p>Không thấy. Thử một từ ngắn hơn.</p>}</div></div>;
}
