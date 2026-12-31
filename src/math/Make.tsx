import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { At } from '../art/Icon';
import { Glyph } from '../art/Ui';
import { middle } from '../games/PictureGames';
import { fx, say } from '../lib/sound';
import { f, rand } from './kit';
import { ClockFace, Mtext, Note } from './Pic';
import type { Make as MakeData } from './types';
import { speak } from './voice';

type Props<K extends MakeData['k']> = { m: Extract<MakeData, { k: K }>; won: boolean; help: boolean; onRight: (at: { x: number; y: number }) => void; onMiss: () => void };

const Done = ({ onClick, disabled }: { onClick: (e: Element) => void; disabled?: boolean }) => <button className="big mdone" data-done disabled={disabled} onClick={(e) => { e.stopPropagation(); onClick(e.currentTarget); }}>Xong <Glyph i="check" /></button>;

function Order({ m, won, help, onRight, onMiss }: Props<'order'>) {
  const pieces = useMemo(() => { const a = rand().mix(m.items); return a.join() === m.answer.join() ? [...a].reverse() : a; }, [m]);
  const [n, setN] = useState(0);
  const [bad, setBad] = useState('');
  return (
    <div className="morder">
      <div className="slots">{m.answer.map((t, i) => <span key={t} className={i < n || won ? 'full' : i === n ? 'now' : ''}>{(i < n || won) && <Mtext t={t} />}</span>)}</div>
      <div className="tiles">{pieces.map((t) => (
        <button key={t} data-opt={t} className={`tile ${m.answer.indexOf(t) < n ? 'used' : ''} ${bad === t ? 'shake' : ''} ${help && t === m.answer[n] ? 'hint' : ''}`} onAnimationEnd={() => setBad('')} onClick={(e) => {
          if (won) return;
          if (t !== m.answer[n]) { setBad(t); onMiss(); return; }
          fx.pop(); setN(n + 1);
          if (n + 1 === m.answer.length) onRight(middle(e.currentTarget));
        }}><Mtext t={t} /></button>
      ))}</div>
    </div>
  );
}

function Collect({ m, won, help, onRight, onMiss }: Props<'collect'>) {
  const [on, setOn] = useState<number[]>([]);
  const sum = on.reduce((s, i) => s + m.pieces[i].v, 0);
  const money = m.unit === 'money';
  // One by one things are counted aloud; other pieces keep their sum for the child to work out.
  const ones = !money && m.pieces.every((p) => p.v === 1);
  return (
    <div className="mcollect">
      <div className={`mpool ${money ? 'money' : ''}`}>{m.pieces.map((p, i) => (
        <button key={i} data-piece={p.v} data-on={on.includes(i) || undefined} className={on.includes(i) ? 'on' : ''} disabled={won} onClick={() => { const next = on.includes(i) ? on.filter((x) => x !== i) : [...on, i]; fx.pop(); setOn(next); if (ones && next.length) void say(...speak(String(next.length))); }}>
          <svg viewBox={money ? '0 0 100 50' : '0 0 32 32'}>{money ? <Note v={p.v} /> : <At name={p.icon!} x={0} y={0} size={32} />}</svg></button>
      ))}</div>
      <div className="row"><p className="mcount">{money || help || won || (ones && sum > 0) ? f(sum) + (money ? ' đồng' : '') : 'Chạm để chọn'}</p><Done disabled={!on.length || won} onClick={(el) => { if (sum === m.target) onRight(middle(el)); else onMiss(); }} /></div>
    </div>
  );
}

/** The painted cells must fill one w × h rectangle, lying or standing. */
const isBox = (on: number[], cols: number, [w, h]: [number, number]) => {
  const [xs, ys] = [on.map((i) => i % cols), on.map((i) => Math.floor(i / cols))];
  const [a, b] = [xs, ys].map((v) => Math.max(...v) - Math.min(...v) + 1);
  return on.length === w * h && ((a === w && b === h) || (a === h && b === w));
};

function Paint({ m, won, help, onRight, onMiss }: Props<'paint'>) {
  const [on, setOn] = useState<number[]>([]);
  const paint = useRef<boolean | null>(null);
  const set = (i: number, v: boolean) => setOn((o) => (v ? (o.includes(i) ? o : [...o, i]) : o.filter((x) => x !== i)));
  // One sweep of the finger colours many cells; it paints or rubs out depending on the first one.
  const cell = (e: PointerEvent) => { const el = document.elementFromPoint(e.clientX, e.clientY); const c = el?.closest<HTMLElement>('[data-cell]')?.dataset.cell; return c === undefined ? null : Number(c); };
  return (
    <div className="mpaint">
      <div className="mgrid" style={{ gridTemplateColumns: `repeat(${m.cols}, 1fr)`, aspectRatio: `${m.cols} / ${m.rows}`, '--cols': m.cols, '--rows': m.rows } as React.CSSProperties}
        onPointerDown={(e) => { const c = cell(e); if (c === null || won) return; paint.current = !on.includes(c); fx.tap(); set(c, paint.current); }}
        onPointerMove={(e) => { if (paint.current === null || !e.buttons) return; const c = cell(e); if (c !== null) set(c, paint.current); }}
        onPointerUp={() => { paint.current = null; }} onPointerCancel={() => { paint.current = null; }}>
        {Array.from({ length: m.cols * m.rows }, (_, i) => <span key={i} data-cell={i} data-on={on.includes(i) || undefined} className={on.includes(i) ? 'on' : ''} />)}
      </div>
      <div className="row"><p className="mcount">{help || won ? `Đã tô ${on.length} ô` : 'Chạm hoặc vuốt để tô'}</p><Done disabled={!on.length || won} onClick={(el) => { if (m.box ? isBox(on, m.cols, m.box) : on.length === m.need) onRight(middle(el)); else onMiss(); }} /></div>
    </div>
  );
}

function SetClock({ m, won, help, onRight, onMiss }: Props<'clock'>) {
  const start = useMemo(() => { const total = ((m.h % 12) * 60 + m.m + m.step * (m.step === 60 ? 5 : 60 / m.step + 3)) % 720; return total; }, [m]);
  const [t, setT] = useState(start);
  const target = (m.h % 12) * 60 + m.m;
  const move = (by: number) => { fx.tap(); setT((x) => (x + by + 720) % 720); };
  const [h, min] = [Math.floor(t / 60) || 12, t % 60];
  return (
    <div className="mclock">
      <button className="mturn" data-turn="-60" disabled={won} onClick={() => move(-60)}><Glyph i="back" /><small>1 giờ</small></button>
      <div><svg viewBox="0 0 200 200" data-time={`${h}:${min}`}><ClockFace h={h} m={min} /></svg>{(help || won) && <p className="mcount">{`${h} giờ${min ? ` ${min} phút` : ''}`}</p>}</div>
      <div className="mturns"><button className="mturn" data-turn="60" disabled={won} onClick={() => move(60)}><Glyph i="next" /><small>1 giờ</small></button>
        {m.step < 60 && <button className="mturn blue" data-turn={m.step} disabled={won} onClick={() => move(m.step)}><Glyph i="next" /><small>{m.step} phút</small></button>}
        <Done disabled={won} onClick={(el) => { if (t === target) onRight(middle(el)); else onMiss(); }} /></div>
    </div>
  );
}

function PickLine({ m, won, help, onRight, onMiss }: Props<'line'>) {
  const n = Math.round((m.to - m.from) / m.step);
  const at = Math.round((m.at - m.from) / m.step);
  const [bad, setBad] = useState<number[]>([]);
  // Only the ends and the middle carry a number, so the place has to be worked out.
  const shown = (i: number) => i === 0 || i === n || (n % 2 === 0 && i === n / 2) || (n > 10 && i % 5 === 0);
  return (
    <div className="mline" style={{ gridTemplateColumns: `repeat(${n + 1}, 1fr)` }}>{Array.from({ length: n + 1 }, (_, i) => (
      <button key={i} data-tick={i} data-right={i === at || undefined} disabled={won || bad.includes(i)} className={`${won && i === at ? 'here' : ''} ${bad.includes(i) ? 'no' : ''} ${help && i === at ? 'hint' : ''}`}
        onClick={(e) => { if (i === at) onRight(middle(e.currentTarget)); else { setBad([...bad, i]); onMiss(); } }}>{m.start !== undefined && Math.round((m.start - m.from) / m.step) === i && <svg className="mhere" viewBox="0 0 32 32"><At name="dog-face" x={0} y={0} size={32} /></svg>}<i /><b>{shown(i) || m.start === m.from + i * m.step || bad.includes(i) || (won && i === at) ? f(m.from + i * m.step) : ''}</b></button>
    ))}</div>
  );
}

export function Make({ m, ...p }: { m: MakeData } & Omit<Props<'order'>, 'm'>) {
  switch (m.k) {
    case 'order': return <Order m={m} {...p} />;
    case 'collect': return <Collect m={m} {...p} />;
    case 'paint': return <Paint m={m} {...p} />;
    case 'clock': return <SetClock m={m} {...p} />;
    case 'line': return <PickLine m={m} {...p} />;
  }
}
