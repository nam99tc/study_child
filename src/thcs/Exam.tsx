import { useEffect, useState } from 'react';
import { rand } from '../math/kit';
import { Answer, full } from './Answer';
import { SUBJECTS, plan, shelvesOf, type Task } from './content';
import { Question, Solution, type Done } from './Drill';
import { mark as check, type Given } from './mark';
import { LEVELS, type Grade, type Level, type SubjectId } from './types';

/** Science is one school subject made of three. */
type On = SubjectId | 'K';
const ON: Record<On, SubjectId[]> = { T: ['T'], K: ['L', 'H', 'S'], L: ['L'], H: ['H'], S: ['S'], A: ['A'] };
const NAME = (o: On) => (o === 'K' ? 'Khoa học tự nhiên' : SUBJECTS[o].name);
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

export function Exam({ grade, subject, turn, onDone, onDrill, onBusy }: { grade: Grade; subject: SubjectId; turn: Record<string, number>; onDone: (on: string, all: Done[]) => void; onDrill: (kinds: string[]) => void; onBusy: (b: boolean) => void }) {
  const [on, setOn] = useState<On>(subject); const [off, setOff] = useState<Set<string>>(new Set()); const [count, setCount] = useState(20); const [minutes, setMinutes] = useState(30);
  const [tasks, setTasks] = useState<Task[] | null>(null); const [given, setGiven] = useState<Record<number, Given>>({}); const [flag, setFlag] = useState<Set<number>>(new Set()); const [until, setUntil] = useState(0); const [left, setLeft] = useState(0); const [hide, setHide] = useState(false); const [result, setResult] = useState<Done[] | null>(null); const [busy, setBusy] = useState(false); const [sure, setSure] = useState(false);
  const shelves = ON[on].flatMap((s) => shelvesOf(s, grade));
  const hand = () => { if (!tasks || result) return; const all = tasks.map((task, i) => ({ task, first: check(task.ex.field, given[i] ?? []).ok, mine: given[i] ?? [] })); setResult(all); onDone(`${on}${grade}`, all); onBusy(false); scrollTo(0, 0); };
  useEffect(() => {
    if (!tasks || result) return;
    // Counted from the clock on the wall, so a sleeping tablet does not stop time.
    const tick = () => { const s = Math.max(0, Math.round((until - Date.now()) / 1000)); setLeft(s); if (!s) hand(); };
    const h = setInterval(tick, 500); return () => clearInterval(h);
  });
  const start = async () => {
    setBusy(true);
    const pool = shelves.filter((c) => !off.has(c.id)).flatMap((c) => c.lessons.filter((l) => !l.extra).flatMap((l) => l.kinds.filter((k) => !k.extra)));
    const share: [Level, number][] = [[1, 0.4], [2, 0.3], [3, 0.2], [4, 0.1]];
    const out: Task[] = []; const r = rand();
    for (const [lv, part] of share) {
      const ids = r.mix(pool.filter((k) => k.lv.includes(lv))).map((k) => k.id); const want = lv === 4 ? count - out.length : Math.round(count * part);
      const got = (await plan(ids.slice(0, want * 2), lv, want * 2, turn)).filter((t) => t.ex.field.k !== 'self');
      out.push(...got.slice(0, want));
    }
    if (out.length < count) { const more = (await plan(r.mix(pool).slice(0, count * 2).map((k) => k.id), 0, count * 2, turn)).filter((t) => t.ex.field.k !== 'self' && !out.some((o) => o.ex.ask + (o.ex.fig ?? '') === t.ex.ask + (t.ex.fig ?? ''))); out.push(...more.slice(0, count - out.length)); }
    setBusy(false); if (!out.length) return;
    out.sort((a, b) => a.ref[1] - b.ref[1]);
    // Questions about one passage stay together, so it is read only once.
    const first = (t: Task) => (t.ex.passage ? out.findIndex((o) => o.ex.passage === t.ex.passage) : out.indexOf(t));
    const order = new Map(out.map((t) => [t, first(t)])); out.sort((a, b) => order.get(a)! - order.get(b)!);
    setTasks(out); setGiven({}); setFlag(new Set()); setResult(null); setSure(false); setUntil(Date.now() + minutes * 60000); setLeft(minutes * 60); onBusy(true); scrollTo(0, 0);
  };
  if (!tasks) return (
    <section className="x-setup"><h1>Thi thử lớp {grade}</h1><p>Chọn phạm vi giống bài kiểm tra sắp tới. Trong giờ làm bài app không chấm và không gợi ý; nộp bài xong mới có điểm và lời giải.</p>
      <fieldset><legend>Môn</legend>{(['T', 'K', 'L', 'H', 'S', 'A'] as On[]).map((o) => <button key={o} className="x-chip" aria-pressed={on === o} onClick={() => { setOn(o); setOff(new Set()); }}>{NAME(o)}</button>)}</fieldset>
      <fieldset><legend>Phạm vi</legend>{shelves.map((c) => <button key={c.id} className="x-chip" aria-pressed={!off.has(c.id)} onClick={() => { const n = new Set(off); if (!n.delete(c.id)) n.add(c.id); setOff(n); }}>{on === 'K' ? `${SUBJECTS[c.id[0] as SubjectId].short}: ` : ''}{c.name}</button>)}{shelves.length > 2 && <button className="x-link" onClick={() => setOff(off.size === shelves.length ? new Set() : new Set(shelves.map((c) => c.id)))}>{off.size === shelves.length ? 'Chọn hết' : 'Bỏ chọn hết'}</button>}</fieldset>
      <fieldset><legend>Số câu</legend>{[10, 20, 30, 40].map((n) => <button key={n} className="x-chip" aria-pressed={count === n} onClick={() => { setCount(n); setMinutes(Math.round(n * 1.5)); }}>{n}</button>)}</fieldset>
      <fieldset><legend>Thời gian</legend>{[15, 30, 45, 60, 90].map((n) => <button key={n} className="x-chip" aria-pressed={minutes === n} onClick={() => setMinutes(n)}>{n} phút</button>)}</fieldset>
      <p className="x-hint">Tỉ lệ câu: 40% nhận biết, 30% thông hiểu, 20% vận dụng, 10% vận dụng cao. Đây là đề luyện của app, không phải cấu trúc đề chính thức của trường hay của sở.</p>
      <button className="x-btn" data-start disabled={busy || shelves.length === off.size} onClick={() => void start()}>{busy ? 'Đang soạn đề…' : 'Bắt đầu làm bài'}</button></section>
  );
  if (result) {
    const good = result.filter((d) => d.first).length; const kinds = new Map<string, [string, number, number]>();
    for (const d of result) { const k = kinds.get(d.task.kind.id) ?? [d.task.kind.name, 0, 0]; k[1] += Number(d.first); k[2]++; kinds.set(d.task.kind.id, k); }
    const weak = [...kinds].filter(([, k]) => k[1] < k[2]);
    return <section className="x-result"><h1>{String(Math.round((good / result.length) * 100) / 10).replace('.', ',')} điểm</h1><p>Đúng {good} trên {result.length} câu.</p>
      <div className="x-table"><table><thead><tr><th>Mức</th><th>Đúng</th></tr></thead><tbody>{([1, 2, 3, 4] as Level[]).map((lv) => { const l = result.filter((d) => d.task.ref[1] === lv); return l.length > 0 && <tr key={lv}><td>{LEVELS[lv]}</td><td>{l.filter((d) => d.first).length}/{l.length}</td></tr>; })}</tbody></table></div>
      <div className="x-row">{weak.length > 0 && <button className="x-btn" onClick={() => onDrill(weak.map(([id]) => id))}>Luyện {weak.length} dạng làm chưa đúng</button>}<button className="x-btn soft" onClick={() => { setTasks(null); setResult(null); }}>Làm đề khác</button></div>
      {result.map((d, i) => <details key={i} open={!d.first} className={d.first ? 'ok' : 'no'}><summary><span>Câu {i + 1}: {d.first ? 'đúng' : full(d.task.ex.field, d.mine) ? 'chưa đúng' : 'chưa làm xong'} · {d.task.kind.name}</span></summary><Question t={d.task} />{d.mine.some(Boolean) && <Answer field={d.task.ex.field} given={d.mine} set={() => {}} mark={check(d.task.ex.field, d.mine)} task={d.task.ref} lock reveal />}<Solution t={d.task} /></details>)}</section>;
  }
  const ready = tasks.filter((t, i) => full(t.ex.field, given[i] ?? [])).length;
  return <section className="x-exam"><div className="x-exambar"><b>{NAME(on)} {grade}</b><button className="x-link" onClick={() => setHide(!hide)} aria-label="Ẩn hoặc hiện đồng hồ">{hide ? 'Hiện giờ' : <span className={left < 120 ? 'soon' : ''}>Còn {clock(left)}</span>}</button><span>{ready}/{tasks.length} câu</span>
    <button className="x-btn" data-hand onClick={() => (ready < tasks.length && !sure ? setSure(true) : hand())}>{sure && ready < tasks.length ? `Còn ${tasks.length - ready} câu, vẫn nộp` : 'Nộp bài'}</button>
    <nav>{tasks.map((t, i) => <button key={i} aria-label={`Câu ${i + 1}`} className={`${full(t.ex.field, given[i] ?? []) ? 'did' : ''} ${flag.has(i) ? 'flag' : ''}`} onClick={() => document.getElementById(`q${i}`)?.scrollIntoView({ block: 'start' })}>{i + 1}</button>)}</nav></div>
    {tasks.map((t, i) => <article key={i} id={`q${i}`} data-q={i}><h2>Câu {i + 1} <button className="x-link" aria-pressed={flag.has(i)} onClick={() => { const n = new Set(flag); if (!n.delete(i)) n.add(i); setFlag(n); }}>{flag.has(i) ? '⚑ Đã đánh dấu' : '⚐ Xem lại sau'}</button></h2><Question t={t} /><Answer field={t.ex.field} given={given[i] ?? []} set={(g) => { setGiven((x) => ({ ...x, [i]: g })); setSure(false); }} task={t.ref} /></article>)}
  </section>;
}
