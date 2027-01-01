import katex from 'katex';
import 'katex/dist/katex.min.css';
import 'katex/contrib/mhchem';
import { Fragment, memo, type ReactNode } from 'react';
import type { Block, Svg } from './types';

const made = new Map<string, string>();
/** A comma between digits is a decimal comma, never a list. */
export const tex = (s: string) => {
  let deep = 0; let out = '';
  // Fractions on the line at full size, small ones only inside others.
  for (let i = 0; i < s.length; i++) { if (s[i] === '{') deep++; else if (s[i] === '}') deep--; if (!deep && s.startsWith('\\frac', i)) { out += '\\dfrac'; i += 4; } else out += s[i]; }
  return out.replace(/(\d),(?=\d)/g, '$1{,}');
};
/** A long chemical equation may go on after a plus and in front of its arrow. */
const pieces = (s: string) => {
  if (!/->|<=>/.test(s)) return `\\ce{${s}}`;
  const list = ['']; let d = 0;
  for (let i = 0; i < s.length; i++) {
    if ('{[('.includes(s[i])) d++; else if ('}])'.includes(s[i])) d--;
    if (!d && s.startsWith(' + ', i)) { list.push('+'); list.push(''); i += 2; continue; }
    if (!d && (s.startsWith('->', i) || s.startsWith('<=>', i))) list.push('');
    list[list.length - 1] += s[i];
  }
  return list.filter((x) => x.trim()).map((x) => (x === '+' ? '+' : /^(->|<=>)/.test(x) ? `\\;\\ce{${x.trim()}}` : `\\ce{${x.trim()}}`)).join('\\allowbreak ');
};
/** Words in a formula of its own may go on in the next line, like any sentence. */
const loose = (s: string) => {
  let deep = 0; let out = '';
  for (let i = 0; i < s.length; i++) {
    const m = !deep && /^\\text\{([^{}]* [^{}]*)\}/.exec(s.slice(i));
    if (m) { out += (m[1].match(/\S* ?/g) ?? []).filter(Boolean).map((w) => `\\text{${w}}`).join('\\allowbreak '); i += m[0].length - 1; continue; }
    if (!deep && s.startsWith('\\ce{', i)) {
      let end = i + 4; for (let d = 1; d && end < s.length; end++) d += s[end] === '{' ? 1 : s[end] === '}' ? -1 : 0;
      out += pieces(s.slice(i + 4, end - 1)); i = end - 1; continue;
    }
    if (s[i] === '{') deep++; else if (s[i] === '}') deep--; out += s[i];
  }
  return out;
};
export function math(src: string, block = false): string {
  const id = (block ? '#' : '') + src;
  let html = made.get(id);
  if (html === undefined) { html = katex.renderToString(tex(block ? loose(src) : src), { displayMode: block, throwOnError: false, strict: false, output: 'html' }); made.set(id, html); }
  return html;
}
export const Tex = ({ t, block }: { t: string; block?: boolean }) => <span className={block ? 'x-tex block' : 'x-tex'} dangerouslySetInnerHTML={{ __html: math(t, block) }} />;

/** A full stop goes into the formula before it, or it could start the next line alone. */
const glue = (t: string) => t.replace(/\$([^$]+)\$([.,;:?!)]*)/g, (all, m: string, end: string) => (end ? `$${m}\\text{${end}}$` : all));
/** A chemical equation may go on in the next line, in front of its arrow. */
const wrapped = (t: string) => t.replace(/\$\\ce\{([^$]+?) (<=>|->)([^$]*)\}((?:\\text\{[^}$]*\})?)\$/g, (_, a: string, arrow: string, b: string, end: string) => `$\\ce{${a}}$ $\\ce{${arrow}${b}}${end}$`);
const inline = (t: string): ReactNode => wrapped(glue(t)).split(/(\$[^$]+\$|\*\*.+?\*\*|__[^_]+__)/g).map((p, i) => {
  if (p.length > 2 && p[0] === '$' && p.at(-1) === '$') return <Tex key={i} t={p.slice(1, -1)} />;
  if (p.startsWith('**') && p.endsWith('**') && p.length > 4) return <b key={i}>{inline(p.slice(2, -2))}</b>;
  if (p.startsWith('__') && p.endsWith('__') && p.length > 4) return <u key={i}>{p.slice(2, -2)}</u>;
  return <Fragment key={i}>{p}</Fragment>;
});
/** Text with $maths$, **bold**, __underlined__ and new lines. */
export const Rich = memo(({ t }: { t: string }) => t.startsWith('<svg ') ? <Fig svg={t} /> : <>{t.split('\n').map((l, i) => <Fragment key={i}>{i > 0 && <br />}{inline(l)}</Fragment>)}</>);

export const Fig = ({ svg }: { svg: Svg }) => <div className="x-fig" dangerouslySetInnerHTML={{ __html: svg }} />;

export function Blocks({ list }: { list: Block[] }) {
  return <>{list.map((b, i) => {
    if (typeof b === 'string') return <p key={i}><Rich t={b} /></p>;
    if ('list' in b) return <ul key={i}>{b.list.map((x, j) => <li key={j}><Rich t={x} /></li>)}</ul>;
    if ('fig' in b) return <figure key={i}><Fig svg={b.fig} />{b.cap && <figcaption><Rich t={b.cap} /></figcaption>}</figure>;
    const [first, ...rest] = b.table; const head = b.head !== false;
    return <div key={i} className="x-table"><table>{head && <thead><tr>{first.map((c, j) => <th key={j}><Rich t={c} /></th>)}</tr></thead>}<tbody>{(head ? rest : b.table).map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}><Rich t={c} /></td>)}</tr>)}</tbody></table></div>;
  })}</>;
}
