import { useEffect, useRef, useState } from 'react';
import { mixed } from './content';
import { Rich } from './Rich';
import type { Given, Mark } from './mark';
import type { Ref } from './state';
import type { Field } from './types';

const SYMBOLS = ['−', '/', '√', '^', '²', '(', ')', 'π'];

/** The place to answer, for every kind of question. `mark` colours it once it has been checked. */
export function Answer({ field, given, set, mark, task, onPick, lock, reveal }: {
  field: Field; given: Given; set: (g: Given) => void; mark?: Mark | null; task: Ref; /** A single choice that needs no more than a tap. */ onPick?: (g: Given) => void; lock?: boolean; /** The solution is open: the right ones are coloured. */ reveal?: boolean;
}) {
  const tone = (i: number) => (mark ? (mark.parts[i] ? 'ok' : 'no') : '');
  const put = (i: number, v: string, n: number) => { const g = Array.from({ length: n }, (_, k) => given[k] ?? ''); g[i] = v; set(g); };
  if (field.k === 'choice') {
    const list = field.show ? field.show : mixed(field.options, task);
    return <div className={`x-options ${list.every((t) => t.length < 26) ? 'two' : ''}`} role="radiogroup">{list.map((t, i) => (
      <button key={t} data-opt={i} data-right={t === field.options[0] || undefined} role="radio" aria-checked={given[0] === t} disabled={lock} className={given[0] === t ? `on ${mark ? tone(0) : ''}` : reveal && t === field.options[0] ? 'ok' : ''} onClick={() => (onPick ?? set)([t])}><kbd>{'ABCDEF'[i]}</kbd><span><Rich t={t} /></span></button>))}</div>;
  }
  if (field.k === 'multi') {
    const list = mixed([...field.right, ...field.wrong], task);
    return <><p className="x-hint">Chọn tất cả ý đúng.</p><div className="x-options">{list.map((t, i) => { const on = given.includes(t); return (
      <button key={t} data-opt={i} data-right={field.right.includes(t) || undefined} role="checkbox" aria-checked={on} disabled={lock} className={on ? `on ${mark ? (field.right.includes(t) ? 'ok' : 'no') : ''}` : reveal && field.right.includes(t) ? 'ok' : ''} onClick={() => set(on ? given.filter((x) => x !== t) : [...given, t])}><kbd>{'ABCDEFGH'[i]}</kbd><span><Rich t={t} /></span></button>); })}</div></>;
  }
  if (field.k === 'tf') return <div className="x-tf">{field.items.map(([t, right], i) => (
    <div key={i} className={tone(i)}><span><b>{'abcdef'[i]})</b> <Rich t={t} /></span><span className="x-ds">{['Đ', 'S'].map((v) => <button key={v} data-tf={`${i}${v}`} data-right={(v === 'Đ') === right || undefined} disabled={lock} aria-pressed={given[i] === v} aria-label={`Ý ${'abcdef'[i]}: ${v === 'Đ' ? 'đúng' : 'sai'}`} className={given[i] === v ? 'on' : reveal && (v === 'Đ') === right ? 'ok' : ''} onClick={() => put(i, v, field.items.length)}>{v === 'Đ' ? 'Đúng' : 'Sai'}</button>)}</span></div>))}</div>;
  if (field.k === 'blanks' || field.k === 'set') return <Boxes field={field} given={given} put={put} tone={tone} lock={lock} />;
  if (field.k === 'order') {
    const pool = mixed(field.items, task, 3); const left = pool.filter((t) => !given.includes(t));
    return <div className="x-order"><p className="x-hint">Chạm lần lượt theo thứ tự đúng. Chạm lại để bỏ ra.</p>
      <ol>{given.map((t, i) => <li key={t}><button className={tone(i)} disabled={lock} onClick={() => set(given.filter((x) => x !== t))}><Rich t={t} /></button></li>)}</ol>
      {left.length > 0 && <div className="x-pool">{left.map((t) => <button key={t} data-order={field.items.indexOf(t)} disabled={lock} onClick={() => set([...given, t])}><Rich t={t} /></button>)}</div>}</div>;
  }
  if (field.k === 'match') return <Match field={field} given={given} set={set} tone={tone} task={task} lock={lock} />;
  return null;
}

function Boxes({ field, given, put, tone, lock }: { field: Extract<Field, { k: 'blanks' | 'set' }>; given: Given; put: (i: number, v: string, n: number) => void; tone: (i: number) => string; lock?: boolean }) {
  const items = field.k === 'set' ? [{ label: field.label ?? 'Tập nghiệm:', answer: '', type: 'expr' as const, unit: undefined }] : field.items;
  const boxes = useRef<(HTMLInputElement | null)[]>([]); const [at, setAt] = useState(0);
  useEffect(() => { if (matchMedia('(pointer: fine)').matches) boxes.current[0]?.focus({ preventScroll: true }); }, []);
  const maths = items.some((b) => (b.type ?? (typeof b.answer === 'number' ? 'num' : 'text')) !== 'text');
  const type = (s: string) => {
    const e = boxes.current[at]; const v = given[at] ?? ''; const [a, b] = [e?.selectionStart ?? v.length, e?.selectionEnd ?? v.length];
    put(at, v.slice(0, a) + s + v.slice(b), items.length);
    requestAnimationFrame(() => { e?.focus({ preventScroll: true }); e?.setSelectionRange(a + s.length, a + s.length); });
  };
  return <div className="x-boxes">
    {items.map((b, i) => <label key={i} className={tone(i)}>{b.label && <span><Rich t={b.label} /></span>}
      <input ref={(e) => { boxes.current[i] = e; }} data-box={i} value={given[i] ?? ''} disabled={lock} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={b.label ? undefined : 'Câu trả lời'}
        style={{ width: `${Math.max(field.k === 'set' ? 14 : typeof b.answer === 'number' ? 7 : 9, Math.min(34, String(b.answer).length + 4))}ch` }} onFocus={() => setAt(i)} onChange={(e) => put(i, e.target.value, items.length)} />
      {b.unit && <span><Rich t={b.unit} /></span>}</label>)}
    {field.k === 'set' && <p className="x-hint">Nhiều giá trị thì cách nhau bằng dấu chấm phẩy, ví dụ 2; −3. Không có thì ghi: vô nghiệm.</p>}
    {maths && !lock && <div className="x-symbols" aria-label="Kí hiệu">{SYMBOLS.map((s) => <button key={s} type="button" tabIndex={-1} onPointerDown={(e) => e.preventDefault()} onClick={() => type(s)}>{s}</button>)}</div>}
  </div>;
}

function Match({ field, given, set, tone, task, lock }: { field: Extract<Field, { k: 'match' }>; given: Given; set: (g: Given) => void; tone: (i: number) => string; task: Ref; lock?: boolean }) {
  const n = field.pairs.length; const [at, setAt] = useState(0);
  const pool = mixed([...new Set(field.pairs.map(([, b]) => b))], task, 5);
  const put = (v: string) => { const g = Array.from({ length: n }, (_, k) => given[k] ?? ''); g[at] = v; set(g); const next = g.findIndex((x) => !x); if (next >= 0) setAt(next); };
  return <div className="x-match"><p className="x-hint">Chọn một dòng bên trái, rồi chọn ý ghép với nó.</p>
    <div className="x-rows">{field.pairs.map(([a], i) => <button key={i} data-row={i} disabled={lock} className={`${at === i && !lock ? 'at' : ''} ${tone(i)}`} onClick={() => setAt(i)}><span><Rich t={a} /></span><span className="x-slot">{given[i] ? <Rich t={given[i]} /> : '…'}</span></button>)}</div>
    {!lock && <div className="x-pool">{pool.map((t, i) => <button key={t} data-pool={i} data-for={field.pairs.map(([, b], k) => (b === t ? k : -1)).filter((k) => k >= 0).join(',')} className={given.includes(t) ? 'used' : ''} onClick={() => put(t)}><Rich t={t} /></button>)}</div>}
  </div>;
}
export const full = (f: Field, g: Given) => (f.k === 'order' ? g.length === f.items.length : f.k === 'multi' || f.k === 'choice' || f.k === 'self' ? g.length > 0 : f.k === 'set' ? !!g[0]?.trim() : (f.k === 'tf' ? f.items : f.k === 'match' ? f.pairs : f.items).every((_, i) => !!g[i]?.trim()));

/** The right answer in words. */
export function Key({ field }: { field: Field }) {
  switch (field.k) {
    case 'choice': return <Rich t={field.options[0]} />;
    case 'multi': return <ul>{field.right.map((x) => <li key={x}><Rich t={x} /></li>)}</ul>;
    case 'tf': return <ul className="x-keys">{field.items.map(([t, r, why], i) => <li key={i}><b>{'abcdef'[i]}) {r ? 'Đúng' : 'Sai'}.</b> <Rich t={why || t} /></li>)}</ul>;
    case 'blanks': return <>{field.items.map((b, i) => <span key={i} className="x-key">{b.label && <><Rich t={b.label} /> </>}<b><Rich t={b.type === 'chem' && /^[A-Z\d(][A-Za-z\d()]*$/.test(String(b.answer)) && /\d/.test(String(b.answer)) ? `$\\ce{${b.answer}}$` : b.type === 'text' || b.type === 'chem' || (typeof b.answer === 'string' && !b.type) ? String(b.answer) : pretty(b.answer)} />{b.unit && <> <Rich t={b.unit} /></>}</b></span>)}</>;
    case 'set': return <b>{field.answer.length ? <Rich t={field.answer.map(pretty).join(';  ')} /> : 'Vô nghiệm'}</b>;
    case 'order': return <ol>{field.items.map((x) => <li key={x}><Rich t={x} /></li>)}</ol>;
    case 'match': return <ul>{field.pairs.map(([a, b]) => <li key={a}><Rich t={a} /> → <b><Rich t={b} /></b></li>)}</ul>;
    case 'self': return <ul>{field.points.map((x) => <li key={x}><Rich t={x} /></li>)}</ul>;
  }
}
const pretty = (a: number | string) => (typeof a === 'number' ? String(Math.round(a * 1e9) / 1e9).replace('.', ',').replace('-', '−') : a.replace(/\*/g, '·').replace(/sqrt\(?(\w+)\)?/g, '√$1').replace(/-/g, '−').replace(/\^2(?!\d)/g, '²').replace(/\^3(?!\d)/g, '³'));
