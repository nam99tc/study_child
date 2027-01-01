import { Fragment, memo, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { At } from '../art/Icon';
import { fx, say } from '../lib/sound';
import { f } from './kit';
import { speak } from './voice';
import type { Cell, Fig, Pic as PicData, Shape } from './types';

const INK = '#33264d';
const HUES = ['#ff8a1f', '#2f7df6', '#35b64a', '#ff7fc0', '#7a5cf0', '#ffc928'];

const T = ({ x, y, s = 16, c = INK, a = 'middle', children }: { x: number; y: number; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; children: ReactNode }) => (
  <text x={x} y={y + s * 0.35} fontSize={s} fill={c} fontWeight="800" textAnchor={a} fontFamily="'Baloo 2', sans-serif">{typeof children === 'string' ? litres(children) : children}</text>
);
const litres = (t: string) => t.replace(/(\d|\?) l(?![\p{L}])/gu, '$1 lít');
const Halo = (p: { x: number; y: number; s?: number; children: string }) => <><text x={p.x} y={p.y + (p.s ?? 16) * 0.35} fontSize={p.s ?? 16} stroke="#fff" strokeWidth="6" strokeLinejoin="round" fontWeight="800" textAnchor="middle" fontFamily="'Baloo 2', sans-serif">{litres(p.children)}</text><T {...p} /></>;
/** Every drawing brings its own size; the page decides how big it gets. */
const Svg = ({ w, h, children }: { w: number; h: number; children: ReactNode }) => <svg className="mpic" viewBox={`0 0 ${w} ${h}`} style={{ aspectRatio: `${w} / ${h}` }} aria-hidden="true">{children}</svg>;

const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => { const a = ((deg - 90) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
const poly = (n: number, r = 42) => Array.from({ length: n }, (_, i) => polar(50, 52, r, (i * 360) / n).map((v) => v.toFixed(1)).join(',')).join(' ');
const starPts = Array.from({ length: 10 }, (_, i) => polar(50, 53, i % 2 ? 19 : 46, i * 36).map((v) => v.toFixed(1)).join(',')).join(' ');

export function ShapeArt({ shape, color = '#2f7df6', turn = 0 }: { shape: Shape; color?: string; turn?: number }) {
  const p = { fill: color, stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const };
  const dark = { fill: '#000', opacity: 0.18 };
  const light = { fill: '#fff', opacity: 0.35 };
  const flat: Partial<Record<Shape, ReactNode>> = {
    square: <rect x="16" y="16" width="68" height="68" {...p} />, rect: <rect x="6" y="27" width="88" height="46" {...p} />, circle: <circle cx="50" cy="50" r="40" {...p} />,
    oval: <ellipse cx="50" cy="50" rx="44" ry="28" {...p} />, triangle: <path d="M50 12L92 84H8z" {...p} />, quad: <path d="M18 26L80 14L92 78L10 86z" {...p} />,
    trapezoid: <path d="M30 24H68L94 78H8z" {...p} />, parallelogram: <path d="M30 26H96L70 76H4z" {...p} />, rhombus: <path d="M50 8L88 50L50 92L12 50z" {...p} />,
    pentagon: <polygon points={poly(5)} {...p} />, hexagon: <polygon points={poly(6)} {...p} />, star: <polygon points={starPts} {...p} />,
  };
  if (flat[shape]) return <g transform={`rotate(${turn} 50 50)`}>{flat[shape]}</g>;
  if (shape === 'sphere') return <g><circle cx="50" cy="50" r="42" {...p} /><ellipse cx="50" cy="50" rx="42" ry="12" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="5 4" opacity=".5" /><circle cx="35" cy="32" r="11" {...light} /></g>;
  if (shape === 'cylinder') return <g><path d="M18 22v56a32 11 0 0 0 64 0V22z" {...p} /><path d="M60 32v56a32 11 0 0 0 22-10V22z" {...dark} /><ellipse cx="50" cy="22" rx="32" ry="11" {...p} /><ellipse cx="50" cy="22" rx="32" ry="11" {...light} /></g>;
  const wide = shape === 'cuboid';
  const [x, y, w, h, d] = wide ? [6, 38, 66, 40, 22] : [12, 32, 54, 54, 22];
  return (
    <g><rect x={x} y={y} width={w} height={h} {...p} /><path d={`M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z`} {...p} /><path d={`M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z`} {...light} /><path d={`M${x + w} ${y}l${d} ${-d}v${h}l${-d} ${d}z`} {...p} /><path d={`M${x + w} ${y}l${d} ${-d}v${h}l${-d} ${d}z`} {...dark} /></g>
  );
}

/** A figure with measured sides. Coordinates are free; the box fits itself around them. */
function FigArt({ fig }: { fig: Fig }) {
  const { pts, sides = [], right = [], lines = [], names = [], fill = '#bfe3ff' } = fig;
  const all = [...pts, ...lines.flatMap((l) => [l.a, l.b])];
  const xs = all.map((p) => p[0]); const ys = all.map((p) => p[1]);
  // The page shrinks tall figures, so their labels start out bigger.
  const s = fig.size ?? Math.min(32, Math.max(18, (Math.max(...ys) - Math.min(...ys)) * 0.17));
  const pad = Math.max(30, s * 1.7, ...[...sides, ...lines.map((l) => l.text ?? '')].map((t) => Math.max(14, 9 + s * 0.5) + t.length * s * 0.6), ...names.map((t) => s * (0.6 + t.length * 0.4)));
  const tall = Math.max(30, s * 2.1);
  const [x0, y0] = [Math.min(...xs) - pad, Math.min(...ys) - tall];
  const [w, h] = [Math.max(Math.max(...xs) - x0, (fig.wide ?? 0) + pad) + pad, Math.max(...ys) - y0 + tall];
  const c = [pts.reduce((s, p) => s + p[0], 0) / (pts.length || 1), pts.reduce((s, p) => s + p[1], 0) / (pts.length || 1)];
  const away = (x: number, y: number, by: number): [number, number] => { const d = Math.hypot(x - c[0], y - c[1]) || 1; return [x + ((x - c[0]) / d) * by, y + ((y - c[1]) / d) * by]; };
  const outside = (a: [number, number], b: [number, number], half: number): [number, number] => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    let n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    if ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]];
    const by = s * 0.5 + 7 + Math.abs(n[0]) * half;
    return [m[0] + n[0] * by, m[1] + n[1] * by];
  };
  // Labels are placed for 16px text; bigger text next to its line needs a wider gap.
  const spot = ({ a, b, at }: NonNullable<Fig['lines']>[number]): [number, number] => {
    const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (!at) return [mx + s, my];
    const k = Math.hypot(at[0] - mx, at[1] - my) < 48 ? s / 16 : 1;
    return [mx + (at[0] - mx) * k, my + (at[1] - my) * k];
  };
  return (
    <Svg w={w} h={h}><g transform={`translate(${-x0} ${-y0})`}>
      {pts.length > 2 && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={INK} strokeWidth="3.500" strokeLinejoin="round" />}
      {pts.length === 2 && <path d={`M${pts[0].join(' ')}L${pts[1].join(' ')}`} stroke={INK} strokeWidth="4" strokeLinecap="round" />}
      {right.map((i) => { const [p, a, b] = [pts[i], pts[(i + pts.length - 1) % pts.length], pts[(i + 1) % pts.length]]; const u = (q: [number, number]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [((q[0] - p[0]) / l) * 13, ((q[1] - p[1]) / l) * 13]; }; const [m, n] = [u(a), u(b)]; return <path key={i} d={`M${p[0] + m[0]} ${p[1] + m[1]}l${n[0]} ${n[1]}L${p[0] + n[0]} ${p[1] + n[1]}`} fill="none" stroke="#ef3e4a" strokeWidth="3" />; })}
      {lines.map((l, i) => <Fragment key={i}><path d={`M${l.a.join(' ')}L${l.b.join(' ')}`} stroke={l.dash ? '#ef3e4a' : INK} strokeWidth="3.500" strokeLinecap="round" strokeDasharray={l.dash ? '7 6' : undefined} />{l.text && (() => { const [x, y] = spot(l); return <Halo x={x} y={y} s={s}>{l.text}</Halo>; })()}</Fragment>)}
      {sides.map((t, i) => { if (!t) return null; const [x, y] = outside(pts[i], pts[(i + 1) % pts.length], t.length * s * 0.26); return <T key={i} x={x} y={y} s={s}>{t}</T>; })}
      {names.map((t, i) => { const [x, y] = away(...pts[i], s * 0.95); return <T key={i} x={x} y={y} s={s} c="#2261c9">{t}</T>; })}
    </g></Svg>
  );
}

const CellArt = ({ c, x, s }: { c: Cell; x: number; s: number }) => {
  if (c === '?') return <g><rect x={x + 3} y="3" width={s - 6} height={s - 6} rx="12" fill="#fff6d6" stroke="#ffc928" strokeWidth="4" strokeDasharray="8 6" /><T x={x + s / 2} y={s / 2} s={34}>?</T></g>;
  if ('icon' in c) { const z = s * 0.8 * (c.size ?? 1); return <At name={c.icon} x={x + (s - z) / 2} y={(s - z) / 2} size={z} />; }
  if ('shape' in c) return <svg x={x + 6} y={6} width={s - 12} height={s - 12} viewBox="0 0 100 100"><ShapeArt shape={c.shape} color={c.color} /></svg>;
  return <g><rect x={x + 3} y="3" width={s - 6} height={s - 6} rx="12" fill="#eef5ff" /><T x={x + s / 2} y={s / 2} s={c.text.length > 4 ? 15 : c.text.length > 2 ? 20 : 27}>{c.text}</T></g>;
};

const NOTE: Record<number, string> = { 1000: '#c9b59a', 2000: '#b99b84', 5000: '#7fa6cf', 10000: '#d6b24a', 20000: '#5f9fd8', 50000: '#e08aa0', 100000: '#5fae7b', 200000: '#d9744f', 500000: '#4fb3b0' };
export const Note = ({ v }: { v: number }) => (
  <g><rect x="1.500" y="1.500" width="97" height="47" rx="6" fill={NOTE[v] ?? '#ccc'} stroke={INK} strokeWidth="2" /><rect x="7" y="7" width="86" height="36" rx="4" fill="none" stroke="#fff" strokeWidth="1.500" opacity=".8" /><circle cx="22" cy="25" r="11" fill="#fff" opacity=".35" /><T x={60} y={25} s={v >= 100000 ? 15 : 17}>{f(v)}</T></g>
);

/** The clock face is shared by the picture and by the clock children set themselves. */
export function ClockFace({ h, m }: { h: number; m: number }) {
  const [hx, hy] = polar(100, 100, 44, (h % 12) * 30 + m / 2); const [mx, my] = polar(100, 100, 66, m * 6);
  return (
    <g><circle cx="100" cy="100" r="95" fill="#ff8a1f" /><circle cx="100" cy="100" r="86" fill="#fff" />
      {Array.from({ length: 60 }, (_, i) => { const [a, b] = polar(100, 100, 84, i * 6); const [c, d] = polar(100, 100, i % 5 ? 80 : 76, i * 6); return <path key={i} d={`M${a} ${b}L${c} ${d}`} stroke={INK} strokeWidth={i % 5 ? 1.2 : 3} />; })}
      {Array.from({ length: 12 }, (_, i) => { const [x, y] = polar(100, 100, 64, (i + 1) * 30); return <T key={i} x={x} y={y} s={18}>{i + 1}</T>; })}
      <path d={`M100 100L${hx} ${hy}`} stroke="#ef3e4a" strokeWidth="9" strokeLinecap="round" /><path d={`M100 100L${mx} ${my}`} stroke="#2f7df6" strokeWidth="6" strokeLinecap="round" /><circle cx="100" cy="100" r="7" fill={INK} /></g>
  );
}

function Line({ p }: { p: Extract<PicData, { k: 'line' }> }) {
  const n = Math.round((p.to - p.from) / p.step); const w = 520; const x = (v: number) => 24 + ((v - p.from) / (p.to - p.from)) * (w - 60);
  const big = n > 12; const top = p.hops?.length ? 62 : 26;
  const decimals = (v: number) => f(Math.round(v * 1000) / 1000);
  return (
    <Svg w={w} h={top + 40}>
      <path d={`M10 ${top}H${w - 8}M${w - 18} ${top - 7}l10 7-10 7`} stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {Array.from({ length: n + 1 }, (_, i) => { const v = p.from + i * p.step; const show = !big || i % 5 === 0 || Math.abs(v - (p.mark ?? NaN)) < 1e-9; const hidden = p.hide?.some((q) => Math.abs(q - v) < 1e-9); return <g key={i}><path d={`M${x(v)} ${top - 8}v16`} stroke={INK} strokeWidth="3" />{hidden ? <g><rect x={x(v) - 13} y={top + 12} width="26" height="24" rx="7" fill="#fff6d6" stroke="#ffc928" strokeWidth="3" /><T x={x(v)} y={top + 24} s={16}>?</T></g> : show && <T x={x(v)} y={top + 25} s={v >= 1000 ? 13 : 17}>{decimals(v)}</T>}</g>; })}
      {p.hops?.map(([a, b], i) => { const [p1, p2] = [x(a), x(b)]; const mid = (p1 + p2) / 2; const hgt = Math.min(44, 16 + Math.abs(p2 - p1) / 4); return <g key={i}><path d={`M${p1} ${top - 10}Q${mid} ${top - 10 - hgt * 1.4} ${p2} ${top - 12}`} stroke="#ff6b2c" strokeWidth="4" fill="none" strokeLinecap="round" /><circle cx={p2} cy={top - 11} r="5.500" fill="#ff6b2c" /></g>; })}
      {p.mark !== undefined && <circle cx={x(p.mark)} cy={top} r="9" fill="#ef3e4a" stroke="#fff" strokeWidth="3" />}
    </Svg>
  );
}

/** Touch each thing to count it aloud. */
function Things({ p, live }: { p: Extract<PicData, { k: 'things' }>; live?: boolean }) {
  const [met, setMet] = useState<number[]>([]);
  useEffect(() => setMet([]), [p]);
  const touch = (e: MouseEvent, i: number) => {
    e.stopPropagation();
    if (met.includes(i)) return;
    fx.pop(); setMet([...met, i]); void say(...speak(String(met.length + 1)));
  };
  const all = p.sets.flatMap((s, i) => Array.from({ length: s.n }, () => ({ icon: s.icon, set: i })));
  const per = p.perRow ?? 5; const s = 48; const gap = p.sets.length > 1 ? 26 : 0;
  // Two sets stand next to each other, so a child can see "and"; each keeps rows of its own.
  const cols = p.sets.map((g) => Math.min(per, Math.max(1, g.n))); const rows = p.sets.map((g) => Math.max(1, Math.ceil(g.n / per)));
  const left = cols.map((_, i) => cols.slice(0, i).reduce((a, b) => a + b * s + gap, 0));
  const w = cols.reduce((a, b) => a + b * s, 0) + gap * (cols.length - 1); const h = Math.max(...rows) * s;
  let k = -1; const seen = p.sets.map(() => 0);
  return (
    <Svg w={w + 8} h={h + 8}><g transform="translate(4 4)">
      {p.sets.length > 1 && cols.map((c, i) => <rect key={i} x={left[i] - 3} y={-3} width={c * s + 6} height={h + 6} rx="12" fill={i ? '#fff1d6' : '#e9f3ff'} />)}
      {all.map((t, i) => { k = seen[t.set]++; const x = left[t.set] + (k % per) * s; const y = Math.floor(k / per) * s; const off = i >= all.length - (p.gone ?? 0); return <g key={i} opacity={off ? 0.55 : 1} data-thing-n={live && !off ? i : undefined} className={live && !off ? `count ${met.includes(i) ? 'met' : ''}` : undefined} onClick={live && !off ? (e) => touch(e, i) : undefined}>{live && !off && <rect x={x} y={y} width={s} height={s} fill="transparent" />}<At name={t.icon} x={x + 3} y={y + 3} size={s - 6} />{off && <path d={`M${x + 7} ${y + 7}l${s - 14} ${s - 14}M${x + s - 7} ${y + 7}l${14 - s} ${s - 14}`} stroke="#ef3e4a" strokeWidth="5" strokeLinecap="round" />}{live && met.includes(i) && <><circle cx={x + s - 12} cy={y + 12} r="12" fill="#ff6b2c" stroke="#fff" strokeWidth="2" /><T x={x + s - 12} y={y + 13} s={17} c="#fff">{met.indexOf(i) + 1}</T></>}</g>; })}
    </g></Svg>
  );
}

function Blocks({ n }: { n: number }) {
  const [th, h, t, u] = [Math.floor(n / 1000), Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10]; const c = 8; const out: ReactNode[] = []; let x = 4;
  const sq = (px: number, py: number, w: number, hh: number, fill: string, key: string) => <g key={key}><rect x={px} y={py} width={w * c} height={hh * c} fill={fill} stroke={INK} strokeWidth="2" /><path d={[...Array.from({ length: w - 1 }, (_, i) => `M${px + (i + 1) * c} ${py}v${hh * c}`), ...Array.from({ length: hh - 1 }, (_, i) => `M${px} ${py + (i + 1) * c}h${w * c}`)].join('')} stroke={INK} strokeWidth=".7" opacity=".55" /></g>;
  for (let i = 0; i < th; i++) { out.push(<g key={`k${i}`}><path d={`M${x} 14l10-10h80v80l-10 10z`} fill="#c9a5ff" stroke={INK} strokeWidth="2" />{sq(x, 14, 10, 10, '#b08cff', `kk${i}`)}</g>); x += 98; }
  for (let i = 0; i < h; i++) { const [cx, cy] = [Math.floor(i / 1), 0]; out.push(sq(x + cx * 14, 14 + cy, 10, 10, '#ffd66b', `h${i}`)); if (i === h - 1) x += h * 14 + 80; }
  for (let i = 0; i < t; i++) { out.push(sq(x, 14, 1, 10, '#7fd05c', `t${i}`)); x += 13; }
  if (t) x += 4;
  for (let i = 0; i < u; i++) out.push(sq(x + Math.floor(i / 5) * 13, 14 + (i % 5) * 16, 1, 1, '#ff8fb8', `u${i}`));
  if (u) x += Math.ceil(u / 5) * 13;
  return <Svg w={Math.max(60, x + 4)} h={100}>{out}</Svg>;
}

function Column({ p }: { p: Extract<PicData, { k: 'column' }> }) {
  const rows = [f(p.a), f(p.b), p.result ?? '?']; const w = Math.max(...rows.map((r) => r.length)) * 17 + 52;
  return <Svg w={w} h={132}><T x={w - 14} y={24} s={30} a="end">{rows[0]}</T><T x={w - 14} y={60} s={30} a="end">{rows[1]}</T><T x={16} y={42} s={30} c="#ff6b2c">{p.op}</T><path d={`M10 82H${w - 8}`} stroke={INK} strokeWidth="4" strokeLinecap="round" /><T x={w - 14} y={106} s={30} a="end" c={p.result ? '#238435' : '#ff6b2c'}>{rows[2]}</T></Svg>;
}

/** Equal parts in a row for each name: how Vietnamese schools draw word problems. */
function Model({ p }: { p: Extract<PicData, { k: 'model' }> }) {
  const left = 16 + Math.max(...p.rows.map((r) => r.name.length)) * 9.5; const most = Math.max(...p.rows.map((r) => r.parts + (r.extra ? 0.7 : 0))); const u = Math.min(110, 330 / most); const rowH = 62;
  const right = left + most * u + (p.total ? 80 : 20); const h = p.rows.length * rowH + (p.diff ? 26 : 6);
  const end = (r: { parts: number; extra?: string }) => left + r.parts * u + (r.extra ? u * 0.7 : 0);
  return (
    <Svg w={right} h={h}>
      {p.rows.map((r, i) => { const y = i * rowH + 38; return <g key={i}><T x={left - 10} y={y} a="end">{r.name}</T>
        {Array.from({ length: r.parts }, (_, j) => <rect key={j} x={left + j * u} y={y - 11} width={u} height="22" fill={HUES[i % 6]} opacity=".8" stroke={INK} strokeWidth="2.500" />)}
        {r.part && Array.from({ length: r.parts }, (_, j) => <T key={j} x={left + (j + 0.5) * u} y={y} s={15}>{r.part}</T>)}
        {r.extra && <><rect x={left + r.parts * u} y={y - 11} width={u * 0.7} height="22" fill="#ffe9bd" stroke={INK} strokeWidth="2.500" strokeDasharray="5 4" /><T x={left + r.parts * u + u * 0.35} y={y} s={14}>{r.extra}</T></>}
        {r.text && <><path d={`M${left} ${y - 16}q0-6 6-6H${end(r) - 6}q6 0 6 6`} fill="none" stroke={INK} strokeWidth="2" /><Halo x={(left + end(r)) / 2} y={y - 24}>{r.text}</Halo></>}</g>; })}
      {p.total && <><path d={`M${left + most * u + 10} 28q9 0 9 9V${h - (p.diff ? 40 : 20) - 10}q0 9-9 9`} fill="none" stroke={INK} strokeWidth="2.500" /><T x={left + most * u + 26} y={(p.rows.length * rowH) / 2 + 8} a="start">{p.total}</T></>}
      {p.diff && (() => { const e = p.rows.map(end); const [a, b] = [Math.min(...e), Math.max(...e)]; const y = p.rows.length * rowH + 4; return <><path d={`M${a} ${y - 40}V${y}M${b} ${y - 40}V${y}`} stroke="#ef3e4a" strokeWidth="2" strokeDasharray="4 4" /><path d={`M${a} ${y}H${b}`} stroke="#ef3e4a" strokeWidth="3" /><T x={(a + b) / 2} y={y + 13} c="#ef3e4a">{p.diff}</T></>; })()}
    </Svg>
  );
}

function Chart({ p }: { p: Extract<PicData, { k: 'chart' }> }) {
  if (p.type === 'icons') {
    const unit = p.unit ?? 1; const most = Math.max(...p.items.map((i) => i.v / unit)); const w = 100 + most * 36 + 10;
    return <Svg w={w} h={p.items.length * 42 + (unit > 1 ? 30 : 4)}>{p.items.map((it, i) => <g key={it.name}><rect x="2" y={i * 42 + 3} width={w - 4} height="38" rx="9" fill={i % 2 ? '#fff1d6' : '#e9f3ff'} /><T x={10} y={i * 42 + 22} a="start" s={17}>{it.name}</T>{Array.from({ length: it.v / unit }, (_, j) => <At key={j} name={p.icon ?? 'star'} x={98 + j * 36} y={i * 42 + 6} size={32} />)}</g>)}{unit > 1 && <><At name={p.icon ?? 'star'} x={8} y={p.items.length * 42 + 4} size={22} /><T x={36} y={p.items.length * 42 + 15} a="start" s={15}>{`= ${unit}`}</T></>}</Svg>;
  }
  const top = Math.max(...p.items.map((i) => i.v)); const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((s) => top / s <= 6) ?? 2000; const max = Math.ceil(top / step) * step;
  const w = 46 + p.items.length * 66; const y = (v: number) => 176 - (v / max) * 150;
  return <Svg w={w} h={206}>{Array.from({ length: max / step + 1 }, (_, i) => <g key={i}><path d={`M40 ${y(i * step)}H${w - 4}`} stroke={i ? '#cfc6e6' : INK} strokeWidth={i ? 1.5 : 3} /><T x={34} y={y(i * step)} a="end" s={17}>{f(i * step)}</T></g>)}{p.items.map((it, i) => <g key={it.name}><rect x={54 + i * 66} y={y(it.v)} width="42" height={176 - y(it.v)} fill={HUES[i % 6]} stroke={INK} strokeWidth="2" /><T x={75 + i * 66} y={193} s={18}>{it.name}</T></g>)}</Svg>;
}

const wedge = (cx: number, cy: number, r: number, a: number, b: number) => { const [x1, y1] = polar(cx, cy, r, a); const [x2, y2] = polar(cx, cy, r, b); return `M${cx} ${cy}L${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}z`; };

function Draw({ p }: { p: PicData }): ReactNode {
  switch (p.k) {
    case 'icon': return <Svg w={100} h={100}><At name={p.name} x={50 - 45 * (p.size ?? 1)} y={50 - 45 * (p.size ?? 1)} size={90 * (p.size ?? 1)} /></Svg>;
    case 'things': return <Things p={p} />;
    case 'groups': {
      const cols = Math.min(p.groups, p.groups > 6 ? 5 : p.groups > 4 ? 3 : 4); const per = p.each > 6 ? 4 : p.each > 4 ? 3 : 2; const s = 26; const gw = per * s + 18; const gh = Math.ceil(p.each / per) * s + 18;
      return <Svg w={cols * (gw + 8) + 4} h={Math.ceil(p.groups / cols) * (gh + 8) + 4}>{Array.from({ length: p.groups }, (_, g) => { const [x, y] = [(g % cols) * (gw + 8) + 4, Math.floor(g / cols) * (gh + 8) + 4]; return <g key={g}><rect x={x} y={y} width={gw} height={gh} rx="16" fill="#fff" stroke="#ffc928" strokeWidth="3" />{Array.from({ length: p.each }, (_, i) => <At key={i} name={p.icon} x={x + 9 + (i % per) * s} y={y + 9 + Math.floor(i / per) * s} size={s - 2} />)}</g>; })}</Svg>;
    }
    case 'frame': {
      const tot = p.n + (p.more ?? 0); const frames = Math.max(1, Math.ceil(tot / 10));
      return <Svg w={frames * 176 - 8} h={74}>{Array.from({ length: frames }, (_, k) => <g key={k} transform={`translate(${k * 176 + 2} 2)`}>{Array.from({ length: 10 }, (_, i) => { const at = k * 10 + i; const [x, y] = [(i % 5) * 32.5, Math.floor(i / 5) * 34]; return <g key={i}><rect x={x} y={y} width="32.500" height="34" fill="#fff" stroke={INK} strokeWidth="2.500" />{at < tot && <circle cx={x + 16.25} cy={y + 17} r="11.500" fill={at < p.n ? '#ef3e4a' : '#2f7df6'} />}</g>; })}</g>)}</Svg>;
    }
    case 'blocks': return <Blocks n={p.n} />;
    case 'line': return <Line p={p} />;
    case 'big': return <p className="mbig"><Mtext t={p.text} /></p>;
    case 'column': return <Column p={p} />;
    case 'shape': return <Svg w={100} h={100}><g transform={`translate(50 50) scale(${p.size ?? 1}) translate(-50 -50)`}><ShapeArt shape={p.shape} color={p.color} turn={p.turn} /></g></Svg>;
    case 'fig': return <FigArt fig={p.fig} />;
    case 'circle': return <Svg w={150} h={150}><circle cx="75" cy="75" r="62" fill="#ffe3a3" stroke={INK} strokeWidth="3.500" />{p.r && <><path d="M75 75L137 75" stroke="#ef3e4a" strokeWidth="4" /><Halo x={105} y={61}>{p.r}</Halo></>}{p.d && <><path d="M13 75H137" stroke="#2f7df6" strokeWidth="4" /><Halo x={75} y={96}>{p.d}</Halo></>}<circle cx="75" cy="75" r="4.500" fill={INK} />{(p.o || p.r) && <T x={66} y={88}>O</T>}</Svg>;
    case 'box': {
      const big = Math.max(p.a, p.b * 0.6, p.c); const u = 120 / big; const [w, h, d] = [p.a * u, p.c * u, p.b * u * 0.45]; const [x, y] = [34, d + 12];
      const grid = p.cubes ? <path d={[...Array.from({ length: p.a - 1 }, (_, i) => `M${x + (i + 1) * u} ${y + h}v${-h}l${d} ${-d}`), ...Array.from({ length: p.c - 1 }, (_, i) => `M${x} ${y + (i + 1) * u}h${w}l${d} ${-d}`), ...Array.from({ length: p.b - 1 }, (_, i) => `M${x + ((i + 1) * d) / p.b} ${y - ((i + 1) * d) / p.b}h${w}v${h}`)].join('')} fill="none" stroke={INK} strokeWidth="1.500" /> : null;
      return <Svg w={w + d + 110} h={h + d + 50}><rect x={x} y={y} width={w} height={h} fill="#8fd0ff" stroke={INK} strokeWidth="3" /><path d={`M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z`} fill="#c9e9ff" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d={`M${x + w} ${y}l${d} ${-d}v${h}l${-d} ${d}z`} fill="#5fa9e6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />{grid}{p.la && <T x={x + w / 2} y={y + h + 20} s={22}>{p.la}</T>}{p.lb && <T x={x + w + d / 2 + 8} y={y + h - d / 2 + 14} a="start" s={22}>{p.lb}</T>}{p.lc && <T x={x + w + d + 8} y={y - d + h / 2} a="start" s={22}>{p.lc}</T>}</Svg>;
    }
    case 'angle': { const [x, y] = polar(110, 118, 90, 90 - p.deg); const [ax, ay] = polar(110, 118, 28, 90 - p.deg); const w = 220;
      return <Svg w={w} h={140}><path d={`M200 118H110L${x} ${y}`} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />{p.deg === 90 ? <path d="M128 118v-18h-18" fill="none" stroke="#ef3e4a" strokeWidth="4" /> : <path d={`M138 118A28 28 0 0 0 ${ax} ${ay}`} fill="none" stroke="#ef3e4a" strokeWidth="4" />}{p.label && (() => { const [lx, ly] = polar(110, 118, 52, 90 - p.deg / 2); return <Halo x={lx} y={ly}>{p.label}</Halo>; })()}<circle cx="110" cy="118" r="4" fill={INK} /></Svg>; }
    case 'clock': return <Svg w={200} h={200}><ClockFace h={p.h} m={p.m} /></Svg>;
    case 'frac': return p.style === 'bar'
      ? <Svg w={Math.max(180, p.d * 22) + 4} h={54}>{Array.from({ length: p.d }, (_, i) => { const w = Math.max(180, p.d * 22) / p.d; return <rect key={i} x={2 + i * w} y="3" width={w} height="48" fill={i < p.n ? '#ff8a1f' : '#fff'} stroke={INK} strokeWidth="3" />; })}</Svg>
      : <Svg w={120} h={120}>{p.d === 1 ? <circle cx="60" cy="60" r="55" fill={p.n ? '#ff8a1f' : '#fff'} stroke={INK} strokeWidth="3" /> : Array.from({ length: p.d }, (_, i) => <path key={i} d={wedge(60, 60, 55, (i * 360) / p.d, ((i + 1) * 360) / p.d)} fill={i < p.n ? '#ff8a1f' : '#fff'} stroke={INK} strokeWidth="3" strokeLinejoin="round" />)}</Svg>;
    case 'bars': return <Svg w={330} h={p.fracs.length * 46 + 4}>{p.fracs.map(([n, d], r) => <g key={r}>{Array.from({ length: d }, (_, i) => <rect key={i} x={54 + (i * 270) / d} y={r * 46 + 5} width={270 / d} height="36" fill={i < n ? HUES[r % 6] : '#fff'} stroke={INK} strokeWidth="2.500" />)}<T x={26} y={r * 46 + 14} s={16}>{n}</T><path d={`M12 ${r * 46 + 24}h28`} stroke={INK} strokeWidth="2.500" /><T x={26} y={r * 46 + 34} s={16}>{d}</T></g>)}</Svg>;
    case 'grid': { const s = Math.min(34, 300 / p.cols, 220 / p.rows); const on = new Set(p.on?.map((c) => c.join())); return <Svg w={p.cols * s + (p.h ? 84 : 6)} h={p.rows * s + (p.w ? 36 : 6)}>{Array.from({ length: p.cols * p.rows }, (_, i) => { const [x, y] = [i % p.cols, Math.floor(i / p.cols)]; return <rect key={i} x={3 + x * s} y={3 + y * s} width={s} height={s} fill={on.has(`${x},${y}`) ? '#ff8a1f' : '#fff'} stroke={INK} strokeWidth="2" />; })}{p.w && <T x={3 + (p.cols * s) / 2} y={p.rows * s + 20} s={22}>{p.w}</T>}{p.h && <T x={p.cols * s + 10} y={3 + (p.rows * s) / 2} a="start" s={22}>{p.h}</T>}</Svg>; }
    case 'scale': { const a = p.tilt * 9; return <Svg w={260} h={150}><path d="M130 40v88M96 132h68" stroke="#7a5230" strokeWidth="9" strokeLinecap="round" /><g transform={`rotate(${a} 130 38)`}><path d="M40 38H220" stroke="#7a5230" strokeWidth="8" strokeLinecap="round" />{([[40, p.left, p.li, '#ffd66b'], [220, p.right, p.ri, '#8fd0ff']] as const).map(([x, t, icon, c]) => <g key={x} transform={`rotate(${-a} ${x} 38)`}><path d={`M${x} 38l-30 46M${x} 38l30 46`} stroke={INK} strokeWidth="2" /><path d={`M${x - 38} 84h76q-6 22-38 22t-38-22z`} fill={c} stroke={INK} strokeWidth="3" />{icon ? <><At name={icon} x={x - 20} y={47} size={38} />{t && <T x={x} y={94} s={15}>{t}</T>}</> : <Halo x={x} y={66} s={t.length > 6 ? 17 : 21}>{t}</Halo>}</g>)}</g><circle cx="130" cy="38" r="8" fill="#ef3e4a" /></Svg>; }
    case 'money': { const cols = Math.min(3, p.notes.length); return <Svg w={cols * 106} h={Math.ceil(p.notes.length / cols) * 56}>{p.notes.map((v, i) => <g key={i} transform={`translate(${(i % cols) * 106 + 3} ${Math.floor(i / cols) * 56 + 3})`}><Note v={v} /></g>)}</Svg>; }
    case 'model': return <Model p={p} />;
    case 'chart': return <Chart p={p} />;
    case 'pie': { let a = 0; const sum = p.items.reduce((s, i) => s + i.v, 0); return <Svg w={300} h={160}>{p.items.map((it, i) => { const b = a + (it.v / sum) * 360; const [x, y] = polar(80, 80, 45, (a + b) / 2); const d = wedge(80, 80, 74, a, b); a = b; return <g key={it.name}><path d={d} fill={HUES[i % 6]} stroke="#fff" strokeWidth="3" /><Halo x={x} y={y} s={15}>{`${f(it.v)}%`}</Halo><rect x="172" y={18 + i * 32} width="20" height="20" rx="5" fill={HUES[i % 6]} /><T x={200} y={28 + i * 32} a="start" s={16}>{it.name}</T></g>; })}</Svg>; }
    case 'row': { const s = 66; return <Svg w={p.items.length * s} h={s}>{p.items.map((c, i) => <CellArt key={i} c={c} x={i * s} s={s} />)}</Svg>; }
    case 'ruler': { const u = 38; const n = p.to + 2; return <Svg w={n * u + 20} h={104}><svg x={12 + p.from * u} y="4" width={(p.to - p.from) * u} height="44" viewBox="0 0 100 32" preserveAspectRatio="none"><rect y="8" width="100" height="16" rx="3" fill="#ffc928" stroke={INK} strokeWidth="1" vectorEffect="non-scaling-stroke" /></svg><At name={p.icon} x={12 + ((p.from + p.to) / 2) * u - 14} y={12} size={28} /><path d={`M${12 + p.from * u} 8v50M${12 + p.to * u} 8v50`} stroke="#ef3e4a" strokeWidth="2" strokeDasharray="4 4" /><rect x="2" y="54" width={n * u + 14} height="46" rx="6" fill="#fff1cf" stroke={INK} strokeWidth="2.500" />{Array.from({ length: n * 2 - 1 }, (_, i) => <path key={i} d={`M${12 + (i * u) / 2} 55v${i % 2 ? 9 : 16}`} stroke={INK} strokeWidth="2" />)}{Array.from({ length: n }, (_, i) => <T key={i} x={12 + i * u} y={85} s={16}>{i}</T>)}</Svg>; }
    case 'road': return <Svg w={360} h={120}><path d="M20 84H340" stroke="#6e6685" strokeWidth="20" strokeLinecap="round" /><path d="M24 84H336" stroke="#fff" strokeWidth="3" strokeDasharray="14 10" /><At name={p.icon} x={34} y={36} size={46} />{p.other && <g transform="translate(326 0) scale(-1 1)"><At name={p.other} x={0} y={36} size={46} /></g>}<T x={24} y={110}>{p.from}</T><T x={336} y={110}>{p.to}</T>{p.label && <><path d="M24 24H336M24 17v14M336 17v14" stroke="#2f7df6" strokeWidth="3" /><Halo x={180} y={24}>{p.label}</Halo></>}</Svg>;
    case 'place': {
      const { pos, icon, base } = p; const at: Record<typeof pos, [number, number, number]> = { on: [66, 2, 54], under: [70, 92, 50], left: [2, 70, 54], right: [132, 70, 54], front: [98, 92, 56], behind: [98, 26, 52], in: [72, 30, 44] };
      const [x, y, s] = at[pos]; const me = <At name={icon} x={x} y={y} size={s} />; const table = pos === 'on' || pos === 'under';
      return <Svg w={190} h={150}><ellipse cx="95" cy="140" rx="92" ry="9" fill="#a5d977" />{pos === 'behind' && me}{table ? <><rect x="22" y="54" width="146" height="16" rx="6" fill="#b97a3b" /><path d="M36 70v68M154 70v68" stroke="#96602b" strokeWidth="11" strokeLinecap="round" /></> : pos === 'in' ? <><path d="M46 66h98v72H46z" fill="#c98645" />{me}<path d="M46 74h98v64H46z" fill="#d99a57" /><path d="M46 74l-20-14h20zM144 74l20-14h-20z" fill="#e8b57a" /></> : <At name={base} x={50} y={52} size={88} />}{pos !== 'behind' && pos !== 'in' && me}</Svg>;
    }
    case 'two': return <div className={p.stack ? 'mtwo mstack' : 'mtwo'}><div><Draw p={p.a} />{p.la && <b>{p.la}</b>}</div><div><Draw p={p.b} />{p.lb && <b>{p.lb}</b>}</div></div>;
  }
}
export const Pic = memo(function Pic({ p, live }: { p: PicData; /** The things in it can be touched and counted. */ live?: boolean }) { return p.k === 'things' ? <Things p={p} live={live} /> : <Draw p={p} />; });

/** Text with stacked fractions and a box for the unknown. */
export function Mtext({ t }: { t: string }) {
  // Sums and numbers with their unit stay on one line; a lone "l" looks like the digit 1.
  // A long one may go on in the next line, always in front of a sign.
  const wide = (t.match(/ [+−×:=<>] /g)?.length ?? 0) > 3;
  const parts = litres(t).replace(/ ([+−×:=<>]) /g, wide ? ' $1\u00a0' : '\u00a0$1\u00a0').replace(/(\d) (?=[\p{Ll}°])/gu, '$1\u00a0').split(/(\d+\/\d+|\?)/);
  return <>{parts.map((s, i) => {
    const [before, after] = [(parts[i - 1] || parts[i - 2])?.slice(-1), (parts[i + 1] || parts[i + 2])?.[0]];
    if (s === '?' && (!before || ' \u00a0('.includes(before)) && (!after || ' \u00a0)'.includes(after))) return <span key={i} className="mbox">?</span>;
    const m = s.match(/^(\d+)\/(\d+)$/);
    return m ? <span key={i} className="mfrac"><i>{m[1]}</i><i>{m[2]}</i></span> : <Fragment key={i}>{s}</Fragment>;
  })}</>;
}
