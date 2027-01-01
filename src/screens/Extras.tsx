import { Fragment, useRef, useState } from 'react';
import type { Thcs } from '../thcs/state';
import { Backdrop } from '../art/Backdrop';
import { Big, Glyph, Round } from '../art/Ui';
import { Icon, WordArt } from '../art/WordArt';
import { COURSES } from '../content/stations';
import { MATH_VIEWS, mathCourse } from '../math/courses';
import { isDue, isStrong } from '../math/lesson';
import { secretsOf } from '../math/secrets';
import type { CourseId, Question } from '../content/types';
import { PRIZES } from '../content/courses';
import { PASS, dueIn, remembered } from '../lib/lesson';
import { say } from '../lib/sound';
import { parseData, passed, type Data, type Profile } from '../lib/store';
import { GrammarText } from './Station';

/** Days with a finished mission in any subject. */
const daysOf = (p: Profile) => new Set(p.days.map((d) => d.replace(/^m/, ''))).size;
const BOOKS = [...COURSES.map((c) => ({ ...c, final: `c${c.id}-final`, title: `Tiếng Anh ${c.age} · ${c.name}` })), ...MATH_VIEWS.map((c) => ({ ...c, final: `m${c.id}-final`, title: `Toán ${c.age} · ${c.name}` }))];

export function Album({ profile, onBack }: { profile: Profile; onBack: () => void }) {
  const old = profile.gifts.filter((g) => /^[123]-[012]$/.test(g));
  return (
    <main className="screen album">
      <Backdrop stage={profile.stage} />
      <header className="bar"><Round i="back" label="Về bản đồ" onClick={onBack} /><p className="tag">Album của {profile.name} · {profile.days.length} dấu chân cún</p></header>
      <div className="pages">
        {BOOKS.filter((c) => c.final === `c${profile.course}-final` || c.final === `m${mathCourse(profile.maths).id}-final` || c.chapters.some((ch) => profile.gifts.includes(ch.id) || (ch.stations as { id: string }[]).some((x) => profile.stars[x.id]))).map((c) => (
          <section key={c.final}><h2>{c.title}</h2><div>{c.chapters.flatMap((ch): { id: string; icon: string }[] => ch.stations).map((x) => <div key={x.id} className={`sticker ${profile.stars[x.id] ? '' : 'missing'}`}><Icon name={x.icon} /></div>)}{c.chapters.map((ch) => <div key={ch.id} className={`sticker gold ${profile.gifts.includes(ch.id) ? '' : 'missing'}`}><Icon name={ch.prize} /></div>)}<div className={`sticker gold ${(profile.checks[c.final] ?? 0) >= PASS ? '' : 'missing'}`}><Icon name="graduation-cap" /></div></div></section>
        ))}
        {old.length > 0 && <section><h2>Quà đã nhận trước đây</h2><div>{old.map((g) => <div key={g} className="sticker gold"><Icon name={PRIZES[Number(g[2])].icon} /></div>)}</div></section>}
      </div>
    </main>
  );
}

/** What one child has done in the course they are in now. */
function Progress({ p }: { p: Profile }) {
  const course = COURSES[p.course - 1];
  const percent = (id: string) => (p.checks[id] === undefined ? 'chưa làm' : `${p.checks[id]}%`);
  return (
    <section><h2>{p.name} · Tiếng Anh {course.age}: {course.name}</h2>
      <p>Đã học {daysOf(p)} ngày. Bài thi cuối khóa: {percent(`c${course.id}-final`)}.</p>
      {course.chapters.map((ch) => (
        <Fragment key={ch.id}><h3>{ch.name} <small>(thử thách: {percent(ch.id)})</small></h3>
          <ul className="list">{ch.stations.map((s) => { const due = dueIn(p, s); return <li key={s.id}><b>{s.titleVi}</b><span>{p.stars[s.id] ? `Cấp ${passed(p, s.id)}/3 · ${p.plays[s.id] ?? 1} lần chơi` : 'Chưa học'}</span><span>{!p.stars[s.id] ? '' : remembered(p, s) ? 'Nhớ vững' : due ? `${due} từ cần ôn` : 'Đang ghi nhớ'}</span></li>; })}</ul></Fragment>
      ))}
    </section>
  );
}

const SUBJECT = { T: 'Toán', L: 'Vật lí', H: 'Hóa học', S: 'Sinh học', A: 'Tiếng Anh', K: 'Khoa học tự nhiên' } as Record<string, string>;
function OlderProgress({ name, t }: { name: string; t: Thcs }) {
  const rows = ['T', 'L', 'H', 'S', 'A'].map((s) => { const l = Object.entries(t.tally).filter(([id]) => id[0] === s); return { s, kinds: l.length, right: l.reduce((n, [, x]) => n + x[0], 0), all: l.reduce((n, [, x]) => n + x[1], 0), wrong: t.wrong.filter((w) => w.ref[0][0] === s).length }; }).filter((r) => r.all);
  return (
    <section><h2>{name} · Lớp {t.grade}</h2>
      {rows.length ? <ul className="list">{rows.map((r) => <li key={r.s}><b>{SUBJECT[r.s]}</b><span>Đã làm {r.all} câu, {r.kinds} dạng bài</span><span>Đúng ngay {Math.round((100 * r.right) / r.all)}%{r.wrong ? ` · ${r.wrong} câu trong sổ câu sai` : ''}</span></li>)}</ul> : <p>Chưa làm bài nào.</p>}
      {t.exams.length > 0 && <><h3>Thi thử gần đây</h3><ul className="list">{t.exams.slice(-5).reverse().map((e, i) => <li key={i}><b>{SUBJECT[e.on[0]]} {e.on[1]}</b><span>{e.right}/{e.total} câu đúng</span></li>)}</ul></>}
    </section>
  );
}
function MathProgress({ p }: { p: Profile }) {
  const course = mathCourse(p.maths);
  const percent = (id: string) => (p.checks[id] === undefined ? 'chưa làm' : `${p.checks[id]}%`);
  return (
    <section><h2>{p.name} · Toán {course.age}: {course.name}</h2><p>Bài thi cuối khóa: {percent(`m${course.id}-final`)}. Bí kíp tính nhanh đã luyện: {secretsOf(course.id).filter((s) => p.records[s.id]).length}/{secretsOf(course.id).length}.</p>
      {course.chapters.map((ch) => (
        <Fragment key={ch.id}><h3>{ch.name} <small>(thử thách: {percent(ch.id)})</small></h3>
          <ul className="list">{ch.stations.map((s) => <li key={s.id}><b>{s.title}</b><span>{p.stars[s.id] ? `Cấp ${passed(p, s.id)}/3 · ${p.plays[s.id] ?? 1} lần chơi` : 'Chưa học'}</span><span>{!p.stars[s.id] ? '' : isStrong(p, s.id) ? 'Nhớ vững' : isDue(p, s.id) ? 'Cần ôn lại' : 'Đang ghi nhớ'}</span></li>)}</ul></Fragment>
      ))}
    </section>
  );
}

export function Parents({ data, onBack, onRemove, onCourse, onMaths, onImport }: { onMaths: (id: string, c: CourseId) => void;  data: Data; onBack: () => void; onRemove: (id: string) => void; onCourse: (id: string, c: CourseId) => void; onImport: (d: Data) => void }) {
  const [asking, setAsking] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<Data | null>(null);
  const exportFile = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    a.download = 'doi-cun-tien-do.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const read = async (f?: File) => {
    if (!f) return;
    const d = parseData(await f.text());
    setIncoming(d);
    setNote(d ? '' : 'File này không phải file tiến độ của Đội Cún. Không có gì bị thay đổi.');
  };
  return (
    <main className="screen paper">
      <header className="bar"><Round i="back" label="Quay lại" onClick={onBack} /><h1>Dành cho người lớn</h1></header>
      <section><h2>Các bé</h2>
        {data.profiles.length === 0 && <p>Chưa có bé nào.</p>}
        <ul className="list">{data.profiles.map((p) => (
          <li key={p.id}><b>{p.name}</b><select aria-label={`Lớp Tiếng Anh của ${p.name}`} value={p.course} onChange={(e) => onCourse(p.id, Number(e.target.value) as CourseId)}>{COURSES.map((s) => <option key={s.id} value={s.id}>Tiếng Anh {s.age}</option>)}</select><select aria-label={`Lớp Toán của ${p.name}`} value={p.maths} onChange={(e) => onMaths(p.id, Number(e.target.value) as CourseId)}>{MATH_VIEWS.map((s) => <option key={s.id} value={s.id}>Toán {s.age}</option>)}</select><span>{Object.keys(p.stars).length} trạm đã xong</span>
            {asking === p.id
              ? <span className="row"><button className="plain danger" onClick={() => { onRemove(p.id); setAsking(null); }}>Xóa hẳn</button><button className="plain" onClick={() => setAsking(null)}>Giữ lại</button></span>
              : <button className="plain" onClick={() => setAsking(p.id)}>Xóa</button>}
          </li>))}</ul>
      </section>
      {data.profiles.map((p) => <Fragment key={p.id}>{p.thcs && <OlderProgress name={p.name} t={p.thcs} />}{(!p.thcs || Object.keys(p.stars).length > 0) && <><Progress p={p} /><MathProgress p={p} /></>}</Fragment>)}
      <section><h2>Chuyển sang máy khác</h2>
        <p>Tiến độ chỉ nằm trên máy này. Lưu ra file rồi mở file đó ở máy kia.</p>
        <div className="row"><Big onClick={exportFile} disabled={!data.profiles.length}>Lưu ra file</Big><Big kind="white" onClick={() => file.current?.click()}>Mở file</Big></div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ''; }} />
        {incoming && <p className="warn">File có {incoming.profiles.length} bé. Mở file sẽ thay toàn bộ {data.profiles.length} bé đang có trên máy này. <button className="plain danger" onClick={() => { onImport(incoming); setIncoming(null); setNote('Đã mở file xong.'); }}>Thay thế</button> <button className="plain" onClick={() => setIncoming(null)}>Thôi</button></p>}
        {note && <p role="status">{note}</p>}
      </section>
      <section><h2>Nội dung bài học</h2><p><a href="/review">Xem toàn bộ từ, câu và đáp án Tiếng Anh</a></p><p><a href="/review-math">Xem bài mẫu và đáp án môn Toán</a></p></section>
    </main>
  );
}

const Speak = ({ en }: { en: string }) => <button className="mini" aria-label={`Nghe ${en}`} onClick={() => void say(['en', en])}><Glyph i="speaker" /></button>;
function Questions({ title, list }: { title: string; list: Question[] }) {
  return (
    <><h3>{title}</h3><ol>{list.map((q) => (
      <li key={q.id}><span lang="en">{q.text ?? q.ask ?? `Nghe: “${q.say}”`}</span> <Speak en={q.after} />
        <div className="opts">{q.art && <WordArt art={q.art} />}{q.options.map((o) => <span key={o.id} className={o.id === q.answer ? 'yes' : ''}>{o.art ? <WordArt art={o.art} /> : o.text}</span>)}</div></li>
    ))}</ol></>
  );
}
export function Review() {
  return (
    <main className="screen paper review">
      <h1>Soát nội dung bài học</h1><p>Ô viền xanh là đáp án đúng. <a href="/">Về trang chơi</a></p>
      {COURSES.flatMap((c) => c.chapters.flatMap((ch) => ch.stations.map((s) => ({ s, age: c.age })))).map(({ s, age }) => (
        <section key={s.id}>
          <h2>{age} · {s.title} ({s.titleVi})</h2>
          <p><i>{s.story}</i></p><p><i>{s.rescued}</i></p>
          <table><tbody>{s.words.map((w) => <tr key={w.id}><td><WordArt art={w.art} /></td><td lang="en"><b>{w.en}</b> <Speak en={w.en} /></td><td>{w.vi}</td><td lang="en">{w.sentence} <Speak en={w.sentence} /></td></tr>)}</tbody></table>
          <h3>Mẫu câu</h3><ul>{s.phrases.map((p) => <li key={p.en}><b lang="en">{p.en}</b> – {p.vi}</li>)}</ul>
          {s.grammar.map((g) => <Fragment key={g.title}><h3>Ngữ pháp: {g.title}</h3><p><GrammarText body={g.body} /></p><ul>{g.examples.map((p) => <li key={p.en}><b lang="en">{p.en}</b> – {p.vi}</li>)}{g.mistake && <li><s lang="en">{g.mistake.wrong}</s> → <b lang="en">{g.mistake.right}</b> ({g.mistake.why})</li>}</ul></Fragment>)}
          {s.train && <><h3>Xếp câu</h3><ul>{s.train.map((p) => <li key={p.en}><b lang="en">{p.en}</b> – {p.vi}</li>)}</ul></>}
          {s.spell && <><h3>Ghép chữ</h3><p lang="en">{s.spell.join(', ')}</p></>}
          {s.replies && <Questions title="Trả lời bạn cún" list={s.replies} />}
          {s.reading && <><h3>Bài đọc: {s.reading.title}</h3><p lang="en">{s.reading.text.join(' ')}</p><p>{s.reading.vi}</p><Questions title="Câu hỏi về bài đọc" list={s.reading.questions} /></>}
          <Questions title="Câu hỏi cuối trạm" list={s.quiz} />
        </section>
      ))}
    </main>
  );
}
