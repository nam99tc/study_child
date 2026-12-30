import { useMemo } from 'react';
import type { Tier } from '../content/types';
import { MATHS } from './courses';
import { rand, seeded } from './kit';
import { Mtext, Pic } from './Pic';
import type { Problem } from './types';

const Sample = ({ p }: { p: Problem }) => (
  <div><b><Mtext t={p.ask} /></b>{p.pic && <Pic p={p.pic} />}
    <div className="opts">{p.make ? <span className="yes">{p.make.k}: {p.make.k === 'line' ? `${p.make.from}–${p.make.to}, ô ${p.answer}` : p.make.k === 'collect' ? `${p.make.pieces.map((x) => x.v).join(', ')} → ${p.make.target}` : p.make.k === 'paint' ? `${p.make.cols}×${p.make.rows} → ${p.make.need}` : p.answer}</span>
      : p.options!.map((o) => <span key={o.id} className={o.id === p.answer ? 'yes' : ''}>{o.pic ? <Pic p={o.pic} /> : <Mtext t={o.text!} />}</span>)}{p.typed && <small>gõ số</small>}</div>
    <small>→ <Mtext t={p.why} /></small></div>
);

/** Every lesson and one problem of each kind and level. ?c=2 shows one class, ?seed=5 other problems. */
export function MathReview() {
  const q = new URLSearchParams(window.location.search);
  const [only, seed, id] = [q.get('c'), Number(q.get('seed') ?? 1), q.get('s')];
  const list = useMemo(() => MATHS.filter((c) => !only || String(c.id) === only).flatMap((c) => c.chapters.flatMap((ch) => ch.stations.filter((s) => !id || s.id === id).map((s) => ({ s, at: `${c.age} · ${ch.name}` })))), [only, id]);
  return (
    <main className="screen paper review"><h1>Soát bài Toán</h1><p>Ô viền xanh là đáp án đúng. Ba cột là ba cấp độ. <a href="/">Về trang chơi</a></p>
      {list.map(({ s, at }) => (
        <section key={s.id} data-id={s.id}><h2>{at} · {s.title} <small>({s.sub})</small></h2><p><i>{s.story}</i> <i>{s.rescued}</i></p>
          <div className="sheet">{s.cards.map((c) => <div key={c.title}><b>{c.trick ? 'Mẹo: ' : ''}{c.title}</b>{c.pic && <Pic p={c.pic} />}<p><Mtext t={c.body} /></p>{c.because && <p className="because"><b>Vì sao? </b>{c.because.pic && <Pic p={c.because.pic} />}<Mtext t={c.because.body} /></p>}</div>)}</div>
          {s.gens.map((g, i) => <div key={i} className="sheet">{([1, 2, 3] as Tier[]).map((t) => <Sample key={t} p={g(rand(seeded(seed * 100 + t * 10 + i)), t)} />)}</div>)}</section>
      ))}
    </main>
  );
}
