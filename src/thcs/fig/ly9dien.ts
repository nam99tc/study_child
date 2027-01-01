/** Figures for electricity in class 9: circuits laid out from a small tree, wires, nameplates, a meter. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

/* ---------- circuits ---------- */
export type Sym = 'res' | 'lamp' | 'var' | 'am' | 'on' | 'off' | 'fuse' | 'plug';
/** One device with its label; `v` puts a voltmeter under it, with this text. */
export interface Leaf { k?: Sym; t?: string; v?: string }
export type Net = Leaf | { s: Net[] } | { p: Net[] };
const HALF: Record<Sym, number> = { res: 20, var: 20, lamp: 14, am: 15, on: 16, off: 16, fuse: 20, plug: 24 };
const DRAW: Record<Sym, (c: P) => string> = {
  res: ([x, y]) => rect(x - 20, y - 8, 40, 16), var: ([x, y]) => rect(x - 20, y - 8, 40, 16) + arrow([x - 15, y + 17], [x + 15, y - 18], 'l1', 8),
  lamp: ([x, y]) => circ([x, y], 14) + seg([x - 9.9, y - 9.9], [x + 9.9, y + 9.9]) + seg([x - 9.9, y + 9.9], [x + 9.9, y - 9.9]),
  am: ([x, y]) => circ([x, y], 15) + text([x, y + 6], 'A', { size: 17 }), on: ([x, y]) => dot([x - 16, y], 'f1', 3) + dot([x + 16, y], 'f1', 3) + seg([x - 16, y], [x + 16, y]), off: ([x, y]) => dot([x - 16, y], 'f1', 3) + dot([x + 16, y], 'f1', 3) + seg([x - 16, y], [x + 11, y - 15]),
  fuse: ([x, y]) => rect(x - 20, y - 7, 40, 14) + seg([x - 20, y], [x + 20, y]), plug: ([x, y]) => rect(x - 24, y - 13, 48, 26, 'l1 fs', 5),
};
interface Size { w: number; up: number; down: number }
const isS = (n: Net): n is { s: Net[] } => 's' in n;
const isP = (n: Net): n is { p: Net[] } => 'p' in n;
function size(n: Net): Size {
  if (isS(n)) { const l = n.s.map(size); return { w: l.reduce((a, b) => a + b.w, 0), up: Math.max(...l.map((x) => x.up)), down: Math.max(...l.map((x) => x.down)) }; }
  if (isP(n)) { const l = n.p.map(size); const ys = rows(l); const m = (ys[0] + ys[ys.length - 1]) / 2; return { w: Math.max(...l.map((x) => x.w)) + 44, up: m, down: ys[ys.length - 1] + l[l.length - 1].down - m }; }
  return { w: Math.max(74, (n.t?.length ?? 0) * 7.8 + 18), up: n.t ? 38 : 22, down: n.v === undefined ? 22 : 76 };
}
/** Heights of the branches, counted from the top edge. */
const rows = (l: Size[]) => l.reduce<number[]>((ys, x, i) => [...ys, i ? ys[i - 1] + l[i - 1].down + x.up : x.up], []);
function draw(n: Net, x: number, y: number, w: number): string {
  if (isS(n)) { const l = n.s.map(size); const k = w / l.reduce((a, b) => a + b.w, 0); let at = x; return n.s.map((m, i) => { const out = draw(m, at, y, l[i].w * k); at += l[i].w * k; return out; }).join(''); }
  if (isP(n)) { const l = n.p.map(size); const ys = rows(l); const top = y - (ys[0] + ys[ys.length - 1]) / 2; const [a, b] = [x + 11, x + w - 11]; const [y0, y1] = [top + ys[0], top + ys[ys.length - 1]]; return seg([x, y], [a, y]) + seg([b, y], [x + w, y]) + seg([a, y0], [a, y1]) + seg([b, y0], [b, y1]) + dot([a, y]) + dot([b, y]) + n.p.map((m, i) => draw(m, a, top + ys[i], b - a)).join(''); }
  const k = n.k ?? 'res'; const c: P = [x + w / 2, y]; const h = HALF[k]; let out = seg([x, y], [c[0] - h, y]) + seg([c[0] + h, y], [x + w, y]) + DRAW[k](c); if (n.t) out += text([c[0], y - (k === 'res' || k === 'fuse' ? 15 : 22)], n.t, { size: 14 });
  if (n.v !== undefined) { const [a, b, d] = [c[0] - 32, c[0] + 32, y + 42]; out += dot([a, y]) + dot([b, y]) + seg([a, y], [a, d]) + seg([a, d], [c[0] - 15, d]) + seg([c[0] + 15, d], [b, d]) + seg([b, d], [b, y]) + circ([c[0], d], 15) + text([c[0], d + 6], 'V', { size: 17 }) + (n.v ? text([c[0], d + 31], n.v, { size: 13 }) : ''); }
  return out;
}
const NAME: Record<Sym, string> = { res: 'điện trở', var: 'biến trở', lamp: 'đèn', am: 'ampe kế', on: 'công tắc đóng', off: 'công tắc mở', fuse: 'cầu chì', plug: 'dụng cụ điện' };
const say = (n: Net): string => (isS(n) ? n.s.map((m) => (isP(m) ? `cụm (${say(m)})` : say(m))).join(' nối tiếp ') : isP(n) ? n.p.map((m) => (isS(m) ? `nhánh (${say(m)})` : say(m))).join(' song song ') : `${NAME[n.k ?? 'res']}${n.t && n.t.toLowerCase() !== NAME[n.k ?? 'res'] ? ` ${n.t}` : ''}${n.v !== undefined ? ' có vôn kế mắc song song' : ''}`);
/** A part of a circuit between two terminals. */
export function part(n: Net, ends: [string, string] = ['A', 'B']): Svg {
  const s = size(n); const W = s.w + 72; const y = s.up + 4; const h = Math.max(y + s.down + 4, y + 26);
  return svg(W, h, `Đoạn mạch: ${say(n)}`, circ([30, y], 4), circ([W - 30, y], 4), draw(n, 34, y, s.w + 4), text([14, y + 6], ends[0]), text([W - 14, y + 6], ends[1]));
}
/** The whole circuit: the source on top with its plus on the left, so that the current runs through the rest from left to right. */
export function circuit(n: Net, o: { u?: string; sw?: 'on' | 'off'; am?: string; way?: boolean } = {}): Svg {
  const s = size(n); const w = Math.max(s.w, o.sw || o.am !== undefined ? 260 : 190); const [x0, x1, y0] = [26, 26 + w, 50]; const y = y0 + 26 + s.up; const extra = [o.sw, o.am !== undefined ? 'am' : undefined].filter(Boolean) as Sym[]; const c = x0 + w / (extra.length ? 3 : 2);
  const spots = extra.map((_, i) => c + ((x1 - c) * (i + 1)) / (extra.length + 0.7)); let out = seg([x0, y0], [c - 12, y0]); let at = c + 12;
  extra.forEach((k, i) => { out += seg([at, y0], [spots[i] - HALF[k], y0]) + DRAW[k]([spots[i], y0]) + (k === 'am' && o.am ? text([spots[i], y0 - 22], o.am, { size: 14 }) : ''); at = spots[i] + HALF[k]; });
  out += seg([at, y0], [x1, y0]) + seg([x0, y0], [x0, y]) + seg([x1, y0], [x1, y]);
  // Long thin plates are the plus poles.
  out += [[-12, 14], [-4, 7], [4, 14], [12, 7]].map(([d, h]) => seg([c + d, y0 - h], [c + d, y0 + h], h === 7 ? 'l1 thick' : 'l1')).join('') + text([c - 24, y0 - 7], '+', { size: 17, cls: 't3' }) + text([c + 24, y0 - 7], '−', { size: 17, cls: 't2' });
  if (o.u) out += text([c, y0 - 24], o.u, { size: 14 });
  if (o.way) out += poly([[x0, y0 + 32], [x0 - 6, y0 + 20], [x0 + 6, y0 + 20]], 'l3 f3') + text([x0 + 13, y0 + 32], 'I', { size: 15, at: 'start', cls: 't3' });
  return svg(w + 52, y + s.down + 6, `Mạch điện: nguồn${o.u ? ` ${o.u}` : ''}${o.sw ? `, ${NAME[o.sw]}` : ''}${o.am !== undefined ? ', ampe kế ở mạch chính' : ''}, ${say(n)}`, out, draw(n, x0, y, w));
}

/* ---------- wires ---------- */
/** Round wires one under another; `l` and `d` are in pixels, `t` the name, `lt` and `dt` what to write for the length and the thickness. */
export function rods(list: { l: number; d: number; t: string; lt?: string; dt?: string; cls?: string }[]): Svg {
  const W = Math.max(...list.map((o) => o.l)) + 170; let y = 8; const out: string[] = [];
  for (const o of list) { const [x, r] = [70, o.d / 2]; const m = y + 16 + r; const e = Math.max(2, r * 0.45); out.push(text([x - 14, m + 5], o.t, { size: 14, at: 'end' }), path(`M${x} ${m - r}H${x + o.l}A${e} ${r} 0 0 1 ${x + o.l} ${m + r}H${x}A${e} ${r} 0 0 1 ${x} ${m - r}Z`, `l1 ${o.cls ?? 'p5'}`), path(`M${x + o.l} ${m - r}A${e} ${r} 0 0 0 ${x + o.l} ${m + r}`, 'l1')); if (o.lt) out.push(text([x + o.l / 2, m - r - 6], o.lt, { size: 14, cls: 't2' })); if (o.dt) out.push(text([x + o.l + e + 8, m + 5], o.dt, { size: 14, at: 'start', cls: 't3' })); y = m + r + 6; }
  return svg(W, y + 6, list.map((o) => `${o.t}: ${[o.lt, o.dt].filter(Boolean).join(', ') || 'dây tròn'}`).join('; '), ...out);
}

/* ---------- labels and the meter ---------- */
/** A bulb with its printed numbers. */
export const bulb = (t: string): Svg => svg(170, 150, `Bóng đèn, trên bóng có ghi ${t}`, circ([85, 58], 50, 'l5 p5'), path('M70 74L76 50L82 64L88 50L94 64L100 74', 'l1'), path('M68 105V118H102V105', 'l1 fs'), rect(70, 118, 30, 9, 'l1 fs', 2), rect(73, 127, 24, 9, 'l1 fs', 2), rect(80, 136, 10, 6, 'l1 f1', 2), text([85, 42], t, { size: 12.5 }), text([85, 97], '', { size: 8 })).replace(/<text[^>]*><\/text>/, '');
/** A nameplate stuck on a device. */
export function plate(head: string, lines: string[]): Svg { const w = Math.max(200, ...[head, ...lines].map((t) => t.length * 8.6 + 40)); return svg(w, 48 + lines.length * 26, `Nhãn dụng cụ ${head}: ${lines.join('; ')}`, rect(4, 4, w - 8, 40 + lines.length * 26, 'l1 fs', 10), text([w / 2, 30], head, { size: 17, cls: 't2' }), seg([20, 40], [w - 20, 40], 'soft'), ...lines.map((t, i) => text([w / 2, 62 + i * 26], t, { size: 16 }))); }
const digits = (x: number, y: number, v: number) => String(v).padStart(5, '0').split('').map((d, i) => rect(x + i * 27, y, 24, 34, 'l1 f0', 3) + text([x + 12 + i * 27, y + 25], d, { size: 21 })).join('');
/** The meter at two moments. */
export const meters = (a: number, b: number, na: string, nb: string): Svg => svg(410, 128, `Số chỉ công tơ ${na}: ${a} kWh; ${nb}: ${b} kWh`, ...[[a, na, 6], [b, nb, 208]].map(([v, t, x]) => rect(x as number, 4, 196, 118, 'l1 fs', 10) + text([(x as number) + 98, 28], t as string, { size: 14 }) + digits((x as number) + 14, 42, v as number) + text([(x as number) + 170, 68], 'kWh', { size: 14 }) + text([(x as number) + 98, 106], 'Công tơ điện', { size: 13, cls: 't2' })));
