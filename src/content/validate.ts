import { DRAWN } from '../art/Sign';
import type { Art, Question, Station } from './types';

/** Returns human-readable problems; empty means the lesson data is sound. */
export function validateStations(stations: Station[], hasIcon: (name: string) => boolean): string[] {
  const bad: string[] = [];
  const ids = new Set<string>();
  const unique = (id: string) => (ids.has(id) ? bad.push(`duplicate id ${id}`) : ids.add(id));
  const art = (where: string, a?: Art) => {
    if (a?.k === 'drawn' && !(a.name in DRAWN)) bad.push(`${where}: missing drawing ${a.name}`);
    for (const n of a?.k === 'icon' ? [a.name, a.badge] : a?.k === 'letter' ? [a.icon] : []) if (n && !hasIcon(n)) bad.push(`${where}: missing icon ${n}`);
  };
  const question = (q: Question) => {
    unique(q.id);
    if (q.options.filter((o) => o.id === q.answer).length !== 1) bad.push(`${q.id}: needs exactly one answer`);
    const faces = q.options.map((o) => o.text ?? JSON.stringify(o.art));
    if (new Set(faces).size !== faces.length) bad.push(`${q.id}: repeated option`);
    if (q.options.length < 3) bad.push(`${q.id}: needs 3 options`);
    if (!q.say && !q.text && !q.ask) bad.push(`${q.id}: no prompt`);
    if (q.text?.includes('___') && q.say) bad.push(`${q.id}: voice gives the gap away`);
    q.options.forEach((o) => art(q.id, o.art));
    art(q.id, q.art);
  };
  for (const s of stations) {
    unique(s.id);
    art(s.id, { k: 'icon', name: s.icon });
    if (s.words.length < 6 || s.words.length > 10) bad.push(`${s.id}: needs 6 to 10 words`);
    if (new Set(s.words.map((w) => JSON.stringify(w.art))).size !== s.words.length) bad.push(`${s.id}: two words share a picture`);
    if (s.quiz.length < 10) bad.push(`${s.id}: needs 10 questions`);
    if (!s.grammar.length) bad.push(`${s.id}: needs a grammar card`);
    for (const g of s.grammar) {
      if (s.stage > 1 && (!g.mistake || !g.check)) bad.push(`${s.id}: "${g.title}" needs a mistake and a question`);
      if (g.body.split(/\s+/).length > 50) bad.push(`${s.id}: "${g.title}" is too long`);
    }
    if (s.stage === 1 && s.quiz.some((q) => q.text || q.options.some((o) => o.text))) bad.push(`${s.id}: stage 1 must not need reading`);
    s.words.forEach((w) => { unique(w.id); art(w.id, w.art); });
    s.quiz.forEach(question);
    s.replies?.forEach(question);
    s.reading?.questions.forEach(question);
    if (s.reading && (s.stage === 1 || s.reading.questions.length < 2)) bad.push(`${s.id}: reading does not fit`);
    for (const g of s.games) {
      if (g === 'train' && !s.train?.length) bad.push(`${s.id}: no train sentences`);
      if (g === 'reply' && !s.replies?.length) bad.push(`${s.id}: no replies`);
      if (g === 'spell' && !s.spell?.length) bad.push(`${s.id}: no spelling words`);
    }
    s.spell?.forEach((x) => {
      if (!/^[a-z]+$/.test(x) || !s.words.some((w) => w.en === x)) bad.push(`${s.id}: cannot spell ${x}`);
    });
  }
  return bad;
}
