import { useCallback, useEffect, useRef, useState } from 'react';
import { say } from '../lib/sound';
import { Answer, Key, full } from './Answer';
import { spoken } from './spoken';
import type { Task } from './content';
import { mark as check, slipOf, type Given, type Mark } from './mark';
import { Fig, Rich } from './Rich';
import { LEVELS } from './types';

export interface Done { task: Task; first: boolean; mine: Given }
export const Question = ({ t }: { t: Task }) => <>
  {t.ex.passage && <div className="x-passage"><Rich t={t.ex.passage} /></div>}
  {t.ex.listen && <div className="x-row"><button className="x-btn soft" data-listen onClick={() => void say(...spoken(t.ex.listen!).map((l) => ['en', l] as const))}>▶ Nghe</button><button className="x-btn soft" onClick={() => void say(...spoken(t.ex.listen!).map((l) => ['en', l, 0.8] as const))}>Nghe chậm</button></div>}
  <div className="x-ask"><Rich t={t.ex.ask} /></div>{t.ex.fig && <Fig svg={t.ex.fig} />}</>;
export const Solution = ({ t, open, brief }: { t: Task; open?: boolean; /** The right option is coloured already. */ brief?: boolean }) => <div className="x-solution" data-solution={open || undefined}>{!brief && <p><b>Đáp án:</b> <Key field={t.ex.field} /></p>}{t.ex.steps.length > 0 && <ol className="x-steps">{t.ex.steps.map((s, i) => <li key={i}><Rich t={s} /></li>)}</ol>}{t.ex.listen && <p className="x-said"><b>Lời đọc:</b> {t.ex.listen.join(' ')}</p>}</div>;

/** One round of practice: check at once, the full solution after one miss, everything by keyboard. */
export function Drill({ title, tasks, quick, hide, onResult, onEnd, onExit, onTheory }: {
  title: string; tasks: Task[]; quick: boolean; /** Mixed review does not say which kind it is. */ hide?: boolean;
  onResult: (d: Done) => void; onEnd: (all: Done[]) => void; onExit: () => void; onTheory: (t: Task) => void;
}) {
  const [i, setI] = useState(0); const [given, setGiven] = useState<Given>([]); const [seen, setSeen] = useState<Mark | null>(null); const [missed, setMissed] = useState(false); const [open, setOpen] = useState(false);
  const done = useRef<Done[]>([]); const top = useRef<HTMLDivElement>(null); const t = tasks[i]; const f = t.ex.field;
  const over = open || !!seen?.ok;
  const next = useCallback(() => {
    if (i + 1 >= tasks.length) { onEnd(done.current); return; }
    setI(i + 1); setGiven([]); setSeen(null); setMissed(false); setOpen(false); top.current?.scrollIntoView({ block: 'start' });
  }, [i, tasks.length, onEnd]);
  /** The first answer is the one that counts. */
  const count = useCallback((first: boolean, mine: Given) => { if (done.current.length > i) return; const d = { task: t, first, mine }; done.current.push(d); onResult(d); }, [i, t, onResult]);
  const submit = useCallback((g: Given) => {
    const m = check(f, g); setGiven(g); setSeen(m); count(m.ok, g);
    if (!m.ok) setMissed(true); else if (missed) setOpen(true);
  }, [f, count, missed]);
  const solve = useCallback(() => { count(false, given); setMissed(true); setOpen(true); }, [count, given]);
  const retry = () => { setSeen(null); if (f.k === 'choice') setGiven([]); };
  useEffect(() => { if (!quick || !seen?.ok || missed) return; const h = setTimeout(next, 650); return () => clearTimeout(h); }, [quick, seen, missed, next]);
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const box = e.target instanceof HTMLInputElement;
      if (e.altKey && e.code === 'KeyG') { e.preventDefault(); solve(); return; }
      if (e.key === 'Enter') {
        if (f.k === 'self') return;
        // A focused button does its own work.
        if (e.target instanceof HTMLButtonElement && !e.target.closest('.x-options, .x-tf, .x-order, .x-match')) return;
        e.preventDefault(); if (over) next(); else if (seen) retry(); else if (full(f, given)) submit(given); return;
      }
      if (box || over || seen || e.ctrlKey || e.metaKey || e.altKey) return;
      const n = /^(Digit|Numpad)([1-8])$/.exec(e.code)?.[2] ?? (/^Key([A-H])$/.exec(e.code) ? String(e.code.charCodeAt(3) - 64) : null);
      if (n && (f.k === 'choice' || f.k === 'multi')) document.querySelector<HTMLButtonElement>(`.x-options [data-opt="${Number(n) - 1}"]`)?.click();
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  });
  const slip = seen && !seen.ok ? slipOf(t.ex, given) : undefined;
  return (
    <section className="x-drill" ref={top} data-answer-kind={f.k} data-at={i}>
      <header><button className="x-btn soft" onClick={onExit}>Dừng</button><div><b>{title}</b><small>{hide ? '' : `${t.kind.name} · `}{LEVELS[t.ref[1]]}</small></div><span className="x-at">{i + 1}/{tasks.length}</span></header>
      <div className="x-line"><i style={{ width: `${((i + (over ? 1 : 0)) / tasks.length) * 100}%` }} /></div>
      <article className={t.ex.passage ? 'wide' : ''}>
        <Question t={t} />
        <div className="x-work">
          {f.k === 'self' ? !open && <p className="x-hint">Em tự làm ra giấy trước, rồi mở lời giải để so.</p> : <Answer key={i} field={f} given={given} set={setGiven} mark={seen} task={t.ref} lock={!!seen || open} reveal={over} onPick={submit} />}
          <div role="status" className="x-verdict">
            {seen?.ok && <p className="ok">{missed ? 'Đúng rồi.' : 'Đúng.'}{seen.note && <> <Rich t={seen.note} /></>}</p>}
            {seen && !seen.ok && !open && <p className="no">Chưa đúng. {slip ? <Rich t={slip} /> : seen.note && <Rich t={seen.note} />}</p>}
          </div>
          {over && <Solution t={t} open brief={f.k === 'choice'} />}
          {f.k === 'self' && open && !done.current[i] && <p className="x-self">Em làm đúng chưa?</p>}
        </div>
      </article>
      <footer>
        {f.k === 'self' && !open && <button className="x-btn" data-go onClick={() => setOpen(true)}>Xem lời giải</button>}
        {f.k === 'self' && open && <><button className="x-btn" data-go onClick={() => { count(true, ['ok']); next(); }}>Em làm đúng</button><button className="x-btn soft" onClick={() => { count(false, ['no']); next(); }}>Em làm chưa đúng</button></>}
        {f.k !== 'self' && <>
          {!seen && !open && f.k !== 'choice' && <button className="x-btn" data-go disabled={!full(f, given)} onClick={() => submit(given)}>Kiểm tra</button>}
          {seen && !seen.ok && !open && <button className="x-btn" data-retry onClick={retry}>Thử lại</button>}
          {over && <button className="x-btn" data-next onClick={next}>{i + 1 < tasks.length ? 'Câu tiếp' : 'Xem kết quả'}</button>}
          {!over && <button className="x-btn soft" data-solve onClick={solve}>Lời giải</button>}
        </>}
        <button className="x-btn soft" onClick={() => onTheory(t)}>Lí thuyết</button>
        <small className="x-keysline">Enter: kiểm tra, sang câu · 1–4: chọn đáp án · Alt+G: lời giải</small>
      </footer>
    </section>
  );
}
