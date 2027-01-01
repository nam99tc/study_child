import { useState } from 'react';
import { say } from '../lib/sound';
import { rand } from '../math/kit';
import { cardOf, make } from './content';
import { Blocks, Fig, Rich, Tex } from './Rich';
import { Solution, Question } from './Drill';
import type { Lesson, Word } from './types';

const Speak = ({ t }: { t: string }) => <button className="x-speak" aria-label={`Nghe: ${t}`} onClick={() => void say(['en', t])}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9z" fill="currentColor" /><path d="M16 8q3 4 0 8M18.5 5q6 7 0 14" fill="none" stroke="currentColor" strokeWidth="2" /></svg></button>;
const Words = ({ list }: { list: Word[] }) => { const [hide, setHide] = useState(false); return <section className="x-words"><h2>Từ vựng <button className="x-btn soft small" aria-pressed={hide} onClick={() => setHide(!hide)}>{hide ? 'Hiện nghĩa' : 'Che nghĩa để tự nhớ'}</button></h2>
  <ul>{list.map((w) => <li key={w.en}><Speak t={w.en} /><div><b lang="en">{w.en}</b> <i>{w.pos}</i> <span className="x-ipa">{w.ipa}</span><span className={hide ? 'x-hidden' : ''}>{w.vi}</span><small><span lang="en">{w.ex}</span> <Speak t={w.ex} /> <span className={hide ? 'x-hidden' : ''}>{w.exVi}</span></small></div></li>)}</ul></section>; };

/** The whole lesson on one page: what to know first, details below. */
export function LessonPage({ l, onDrill, onOpen, next, prev }: { l: Lesson; onDrill: (kinds?: string[]) => void; onOpen: (id: string) => void; next?: string; prev?: string }) {
  const machine = l.kinds.filter((k) => k.gen);
  const [more, setMore] = useState<{ n: number; open: boolean } | null>(null);
  const kind = more && machine[more.n % machine.length];
  const sample = kind && { ref: [kind.id, kind.lv[0], 5000 + more.n * 97] as const, kind, ex: make(kind, kind.lv[0], 5000 + more.n * 97) };
  return (
    <article className="x-lesson">
      <header><div><h1>{l.title}{l.extra && <em className="x-extra">Mở rộng</em>}</h1>{l.use && <p className="x-use"><Rich t={l.use} /></p>}</div><button className="x-btn" data-practice onClick={() => onDrill()}>Luyện bài này</button></header>
      <div className={`x-two ${l.example ? '' : 'one'}`}>
        <section className="x-core">{l.formulas && l.formulas.length > 0 && <div className="x-formulas">{l.formulas.map((f) => <div key={f.name}><small><Rich t={f.name} /></small><Tex t={f.tex} block />{f.when && <p><Rich t={f.when} /></p>}</div>)}</div>}<Blocks list={l.core} /></section>
        {l.example && <section className="x-example"><h2>Ví dụ</h2><p><Rich t={l.example.ask} /></p>{l.example.fig && <Fig svg={l.example.fig} />}<ol className="x-steps">{l.example.steps.map((s, i) => <li key={i}><Rich t={s} /></li>)}</ol></section>}
      </div>
      {l.words && <Words list={l.words} />}
      {l.why && <section className="x-why"><h2>Vì sao?</h2>{l.why.map((s, i) => <p key={i}><Rich t={s} /></p>)}</section>}
      {l.mistakes && l.mistakes.length > 0 && <section className="x-slips"><h2>Hay sai</h2><ul>{l.mistakes.map((s) => <li key={s}><Rich t={s} /></li>)}</ul></section>}
      {l.trick?.map((k) => <section key={k.name} className="x-trick"><h2>Mẹo nhanh: <Rich t={k.name} /></h2><p><Rich t={k.body} /></p><p><b>Vì sao đúng:</b> <Rich t={k.because} /></p><p><b>Dùng khi:</b> <Rich t={k.when} /></p></section>)}
      {machine.length > 0 && <section><h2>Ví dụ khác</h2>
        {sample && <div className="x-sample" key={more.n}><Question t={{ ...sample, ref: [...sample.ref] }} />{more.open ? <Solution t={{ ...sample, ref: [...sample.ref] }} /> : <button className="x-btn soft" onClick={() => setMore({ ...more, open: true })}>Xem lời giải</button>}</div>}
        <button className="x-btn soft" data-more onClick={() => setMore({ n: more ? more.n + 1 : rand().int(0, 400), open: false })}>{more ? 'Đổi ví dụ' : 'Cho xem một ví dụ khác'}</button></section>}
      <section><h2>Các dạng bài</h2><div className="x-kinds">{l.kinds.map((k) => <button key={k.id} className="x-btn soft" onClick={() => onDrill([k.id])}>{k.name}</button>)}</div></section>
      {l.need?.some(cardOf) && <p className="x-need">Nên biết trước: {l.need.filter(cardOf).map((id) => <button key={id} className="x-link" onClick={() => onOpen(id)}>{cardOf(id)!.title}</button>)}</p>}
      <nav className="x-around">{prev ? <button className="x-link" onClick={() => onOpen(prev)}>‹ {cardOf(prev)!.title}</button> : <span />}{next && <button className="x-link" onClick={() => onOpen(next)}>{cardOf(next)!.title} ›</button>}</nav>
    </article>
  );
}
