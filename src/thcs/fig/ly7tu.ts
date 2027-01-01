/** Figures for magnetism (physics, class 7). Lines, needles and filings follow a computed field of the poles, so they always agree. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

const rad = (d: number) => (d * Math.PI) / 180;
const i0 = (v: number) => Math.round(v);
/** Screen angle in degrees: 0 to the right, 90 upwards. */
export const go = (p: P, deg: number, l: number): P => [p[0] + l * Math.cos(rad(deg)), p[1] - l * Math.sin(rad(deg))];

/* ---------- the field ---------- */
/** A bar from its south end to its north end in direction `deg`. */
export interface Bar { c: P; deg: number; l?: number; h?: number; /** What to write on the north and on the south end; '' leaves the end blank and grey. */ n?: string; s?: string; plain?: boolean }
interface Pole { at: P; q: number }
const L = (b: Bar) => b.l ?? 120;
const H = (b: Bar) => b.h ?? 28;
const poles = (bars: Bar[]): Pole[] => bars.flatMap((b) => [{ at: go(b.c, b.deg, L(b) / 2 - 11), q: 1 }, { at: go(b.c, b.deg, 11 - L(b) / 2), q: -1 }]);
const sum = (src: Pole[], p: P): P => src.reduce<P>((f, s) => { const [dx, dy] = [p[0] - s.at[0], p[1] - s.at[1]]; const d = Math.max(3, Math.hypot(dx, dy)) ** 3; return [f[0] + (s.q * dx) / d, f[1] + (s.q * dy) / d]; }, [0, 0]);
/** Direction (screen degrees) and strength of the field at a point. */
export function at(bars: Bar[], p: P): { deg: number; size: number } { const f = sum(poles(bars), p); return { deg: (Math.atan2(-f[1], f[0]) * 180) / Math.PI, size: Math.hypot(...f) }; }
const inside = (b: Bar, p: P, more = 0) => { const [dx, dy] = [p[0] - b.c[0], b.c[1] - p[1]]; const [c, s] = [Math.cos(rad(b.deg)), Math.sin(rad(b.deg))]; return Math.abs(dx * c + dy * s) < L(b) / 2 + more && Math.abs(dy * c - dx * s) < H(b) / 2 + more; };
/** Lines from every north pole, then those that come from outside the canvas into a south pole; all run from north to south. */
function web(src: Pole[], axes: number[], fan: number[], w: number, h: number): P[][] {
  const runs = (i: number, axis: number, back: boolean) => [0, ...fan, ...fan.map((a) => -a)].map((a) => follow(src, go(src[i].at, axis + a, 4), w, h, back));
  const far = (l: P[]) => !src.some((s) => s.q > 0 && Math.hypot(l[0][0] - s.at[0], l[0][1] - s.at[1]) < 8);
  return axes.flatMap((d, i) => [...runs(2 * i, d, false), ...runs(2 * i + 1, d + 180, true).filter(far)]);
}
/** Follows the field from a point; back: against it. Stops at the canvas edge or inside a pole. */
function follow(src: Pole[], from: P, w: number, h: number, back = false): P[] {
  const out: P[] = [from]; let p = from; const k = back ? -1 : 1;
  for (let i = 0; i < 900; i++) {
    const f = sum(src, p); const m = Math.hypot(...f); const half: P = [p[0] + (k * 1.5 * f[0]) / m, p[1] + (k * 1.5 * f[1]) / m]; const g = sum(src, half); const n = Math.hypot(...g);
    p = [p[0] + (k * 3 * g[0]) / n, p[1] + (k * 3 * g[1]) / n];
    if (p[0] < 2 || p[1] < 2 || p[0] > w - 2 || p[1] > h - 2) break;
    out.push(p); if (src.some((s) => s.q * k < 0 && Math.hypot(p[0] - s.at[0], p[1] - s.at[1]) < 4)) break;
  }
  return back ? out.reverse() : out;
}
const thin = (pts: P[]) => pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1);
const head = (p: P, to: P, cls = 'f4', s = 9) => { const u = Math.atan2(to[1] - p[1], to[0] - p[0]); const wing = (d: number): P => [p[0] - s * Math.cos(u + d), p[1] - s * Math.sin(u + d)]; const tip: P = [p[0] + 3 * Math.cos(u), p[1] + 3 * Math.sin(u)]; return poly([tip, wing(0.42), wing(-0.42)], cls); };

/* ---------- things ---------- */
export function bar(b: Bar): string {
  const [l, h] = [L(b) / 2, H(b) / 2]; const q = (a: number, c: number): P => { const m = go(b.c, b.deg, a); return go(m, b.deg + 90, c); }; const [n, s] = [b.n ?? 'N', b.s ?? 'S'];
  const half = (a: number, z: number, cls: string) => poly([q(a, h), q(z, h), q(z, -h), q(a, -h)], cls);
  const put = (a: number, t: string, cls: string) => { const m = q(a, 0); return t ? text([m[0], m[1] + 6], t, { size: 17, cls }) : ''; };
  return b.plain ? half(-l, l, 'l1 f0') + half(-l, l, 'l1 fs') + put(l - 15, n, 't1') + put(15 - l, s, 't1') : half(0, l, 'l3 f3') + half(-l, 0, 'l2 f2') + put(l - 15, n, 'tw') + put(15 - l, s, 'tw');
}
/** A small magnetic needle; red points along the field. */
export const needle = (p: P, deg: number, r = 17, ring = true): string => (ring ? circ(p, r, 'soft f0') : '') + poly([go(p, deg, r - 3), go(p, deg + 90, r * 0.24), go(p, deg - 90, r * 0.24)], 'l3 f3') + poly([go(p, deg + 180, r - 3), go(p, deg + 90, r * 0.24), go(p, deg - 90, r * 0.24)], 'l2 f2') + dot(p, 'f0', 1.8);
export const needleCard = (deg: number): Svg => svg(120, 100, 'Kim nam châm trong một hộp tròn', needle([60, 50], deg, 40));

/* ---------- field lines ---------- */
export type Fake = 'reverse' | 'out' | 'in' | 'cross';
const FAN = [16, 40, 68, 102];
/** Lines of force of one bar or of several; arrows from north to south unless a wrong drawing is wanted. */
export function field(bars: Bar[], o: { w?: number; h?: number; arrows?: boolean; fake?: Fake; fan?: number[]; needles?: P[]; pts?: { p: P; t: string; dx?: number; dy?: number }[]; alt?: string } = {}): Svg {
  const [w, h] = [o.w ?? 300, o.h ?? 220]; const src = poles(bars); const out: string[] = []; const fan = o.fan ?? (o.fake === 'cross' ? [22] : FAN);
  for (const run of web(src, bars.map((b) => b.deg), fan, w, h)) {
    out.push(poly(thin(run), 'l4', false)); if (o.arrows === false) continue;
    const seen = run.filter((p) => !bars.some((x) => inside(x, p, 5))); if (seen.length < 8) continue;
    const near = (p: P) => Math.min(...src.filter((x) => x.q > 0).map((x) => Math.hypot(p[0] - x.at[0], p[1] - x.at[1]))) < Math.min(...src.filter((x) => x.q < 0).map((x) => Math.hypot(p[0] - x.at[0], p[1] - x.at[1])));
    for (const k of seen.length > 40 ? [0.24, 0.76] : [0.55]) { const j = Math.min(seen.length - 2, i0(k * seen.length)); const flip = o.fake === 'reverse' || (o.fake === 'out' && !near(seen[j])) || (o.fake === 'in' && near(seen[j])); out.push(flip ? head(seen[j + 1], seen[j]) : head(seen[j], seen[j + 1])); }
  }
  if (o.fake === 'cross') {
    // Two bows on each side of the bar that run through each other.
    const b = bars[0]; const l = L(b) / 2; const spot = (x: number, y: number) => go(go(b.c, b.deg, x), b.deg + 90, y);
    for (const k of [1, -1]) for (const [from, ctl, to] of [[spot(l - 8, 8 * k), spot(l * 0.5, 74 * k), spot(-l * 1.4, 62 * k)], [spot(l * 1.4, 62 * k), spot(-l * 0.5, 74 * k), spot(8 - l, 8 * k)]] as [P, P, P][]) { const bow = (t: number): P => [0, 1].map((j) => (1 - t) ** 2 * from[j] + 2 * t * (1 - t) * ctl[j] + t * t * to[j]) as P; out.push(poly(Array.from({ length: 25 }, (_, i) => bow(i / 24)), 'l4', false)); for (const t of [0.24, 0.8]) out.push(head(bow(t), bow(t + 0.02))); }
  }
  return svg(w, h, o.alt ?? 'Đường sức từ xung quanh nam châm', ...out, ...bars.map(bar), ...(o.needles ?? []).map((p) => needle(p, at(bars, p).deg, 14)), ...(o.pts ?? []).map((x) => dot(x.p, 'f1', 4) + text([x.p[0] + (x.dx ?? 11), x.p[1] + (x.dy ?? -7)], x.t, { size: 16 })));
}
/** Points along one line of force, away from the bars and from the edge: where a needle may stand. */
export function along(bars: Bar[], a: number, w = 300, h = 220): P[] { const src = poles(bars); return follow(src, go(src[0].at, bars[0].deg + a, 4), w, h).filter((p) => !bars.some((b) => inside(b, p, 22)) && p[0] > 26 && p[1] > 26 && p[0] < w - 26 && p[1] < h - 26); }

/* ---------- iron filings ---------- */
const noise = (i: number, j: number) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Short strokes along the field, closer together where it is strong. */
export function filings(bars: Bar[], o: { w?: number; h?: number; pts?: { p: P; t: string }[]; hide?: boolean; step?: number; alt?: string } = {}): Svg {
  const [w, h, s] = [o.w ?? 300, o.h ?? 200, o.step ?? 6]; const src = poles(bars); let d = '';
  for (let x = 5, i = 0; x < w - 4; x += s, i++) for (let y = 5, j = 0; y < h - 4; y += s, j++) {
    const p: P = [x + (noise(i, j) - 0.5) * s, y + (noise(j + 50, i) - 0.5) * s]; if (!o.hide && bars.some((b) => inside(b, p, 3))) continue; if (o.pts?.some((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < 15)) continue;
    const f = sum(src, p); const m = Math.hypot(...f); if (noise(i + 90, j + 17) > 0.05 + (m / 0.0011) ** 0.62) continue;
    const l = Math.min(4.6, 2.4 + 60 * Math.sqrt(m) * 0.6); const [ux, uy] = [(f[0] / m) * l, (f[1] / m) * l]; d += `M${(p[0] - ux).toFixed(1)} ${(p[1] - uy).toFixed(1)}l${(2 * ux).toFixed(1)} ${(2 * uy).toFixed(1)}`;
  }
  return svg(w, h, o.alt ?? 'Các mạt sắt xếp thành những đường cong quanh nam châm', `<path d="${d}" class="l1" style="stroke-width:1.3"/>`, ...(o.hide ? [] : bars.map(bar)), ...(o.pts ?? []).map((q) => circ(q.p, 12, 'l3 f0') + text([q.p[0], q.p[1] + 5.5], q.t, { size: 15, cls: 't3' })));
}

/* ---------- horseshoe magnet ---------- */
const LEGS = { top: 46, low: 134, x0: 74, x1: 196 };
const shoe: Pole[] = [0, 1, 2, 3, 4, 5].flatMap((i) => [{ at: [LEGS.x1 - 8 - i * 9, LEGS.top + 6] as P, q: 1 }, { at: [LEGS.x1 - 8 - i * 9, LEGS.low - 6] as P, q: -1 }]);
/** Opening to the right, north leg above; lines of force between the legs. */
export function horseshoe(o: { lines?: boolean; names?: [string, string]; pts?: { p: P; t: string }[]; flip?: boolean } = {}): Svg {
  const out: string[] = []; const [w, h] = [300, 180];
  if (o.lines !== false) for (const x of [146, 158, 170, 182, 194]) { const run = follow(shoe, [x, LEGS.top + 13], w, h); out.push(poly(thin(run), 'l4', false)); const j = run.findIndex((p) => p[1] > 92); if (j > 0) out.push(o.flip ? head(run[j + 1], run[j]) : head(run[j], run[j + 1])); }
  if (o.lines !== false) { const run = follow(shoe, [LEGS.x1 - 2, LEGS.top + 2], w, h); out.push(poly(thin(run), 'l4', false)); const j = run.findIndex((p) => p[1] > 92); if (j > 0) out.push(o.flip ? head(run[j + 1], run[j]) : head(run[j], run[j + 1])); }
  const [n, s] = o.names ?? ['N', 'S']; const [up, down] = o.flip ? [s, n] : [n, s]; const back = `M${LEGS.x0} ${LEGS.top - 14}A58 58 0 0 0 ${LEGS.x0} ${LEGS.low + 14}V${LEGS.low - 14}A30 30 0 0 1 ${LEGS.x0} ${LEGS.top + 14}Z`;
  out.push(path(back, 'l1 fs'), rect(LEGS.x0, LEGS.top - 14, LEGS.x1 - LEGS.x0, 28, o.names ? 'l1 f0' : 'l3 f3'), rect(LEGS.x0, LEGS.low - 14, LEGS.x1 - LEGS.x0, 28, o.names ? 'l1 f0' : 'l2 f2'), text([LEGS.x1 - 16, LEGS.top + 6], up, { size: 17, cls: o.names ? 't1' : 'tw' }), text([LEGS.x1 - 16, LEGS.low + 6], down, { size: 17, cls: o.names ? 't1' : 'tw' }));
  return svg(w, h, 'Nam châm hình chữ U và đường sức từ giữa hai cực', ...out, ...(o.pts ?? []).map((q) => circ(q.p, 11, 'l1 f0') + text([q.p[0], q.p[1] + 5], q.t, { size: 14 })));
}

/* ---------- two bars, a needle beside a bar ---------- */
export function twoBars(a: [string, string], b: [string, string], o: { act?: 'hút' | 'đẩy'; plainA?: boolean; plainB?: boolean } = {}): Svg {
  const one = (x: number, [l, r]: [string, string], plain?: boolean) => (plain ? bar({ c: [x, 52], deg: 0, l: 110, n: r, s: l, plain: true }) : bar({ c: [x, 52], deg: l === 'N' ? 180 : 0, l: 110 }));
  const y = 20; const pull = (x: number, d: number) => arrow([x, y], [x + d, y], 'l4');
  return svg(320, 78, `Hai thanh đặt thẳng hàng, đầu ${a[1]} đối diện đầu ${b[0]}`, one(70, a, o.plainA), one(250, b, o.plainB), o.act === 'hút' ? pull(76, 40) + pull(244, -40) : o.act === 'đẩy' ? pull(76, -40) + pull(244, 40) : '');
}
/** One bar held upright, its lower end at the middle or at the end of the other. */
export function tee(top: string, low: string, where: 'giữa' | 'đầu'): Svg {
  const x = where === 'giữa' ? 130 : 54; return svg(260, 150, `Đầu thanh ${top} đưa lại gần ${where} thanh ${low}`, rect(x - 13, 10, 26, 82, 'l1 fs', 2), text([x, 56], top, { size: 17 }), rect(40, 108, 180, 28, 'l1 fs', 2), text([where === 'giữa' ? 200 : 130, 128], low, { size: 17 }));
}

/* ---------- compass and Earth ---------- */
export const DIRS: [string, number][] = [['Bắc', 0], ['Đông Bắc', 45], ['Đông', 90], ['Đông Nam', 135], ['Nam', 180], ['Tây Nam', 225], ['Tây', 270], ['Tây Bắc', 315]];
/** Bearings are counted clockwise from north; on the page `face` turns the dial and `north` turns the needle. */
export function compass(o: { sight?: number; north?: number; face?: number; small?: boolean; names?: boolean } = {}): Svg {
  const R = o.small ? 62 : 86; const [w, h] = o.names ? [340, 226] : [2 * R + 64, 2 * R + 64]; const c: P = [w / 2, h / 2]; const [face, north] = [o.face ?? 0, o.north ?? 0]; const g = (b: number, r: number) => go(c, 90 - b, r); const out = [circ(c, R, 'l1 f0')];
  for (let b = 0; b < 360; b += 10) out.push(seg(g(b + face, R), g(b + face, R - (b % 30 ? 5 : 9)), 'soft')); 
  if (!o.small) for (let b = 0; b < 360; b += 30) { const p = g(b + face, R - 18); out.push(text([p[0], p[1] + 4], String(b), { size: 10.5, cls: 't1' })); }
  for (const [t, b] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]] as [string, number][]) { const p = g(b + face, o.small ? R - 19 : R - 37); out.push(text([p[0], p[1] + 5.5], t, { size: 16, cls: b ? 't1' : 't3' })); }
  const r = o.small ? 32 : 42; out.push(needle(c, 90 - north, r, false));
  if (o.sight !== undefined) out.push(arrow(g(o.sight, R + 2), g(o.sight, R + 27), 'l4 thick', 12));
  if (o.names) { const to = (p: P, q: P, t: string, end = false) => seg(p, q, 'soft') + text([q[0] + (end ? -4 : 4), q[1] + 5], t, { size: 13, at: end ? 'end' : 'start' }); out.push(to(g(8, 34), [246, 32], 'Kim la bàn'), to(g(112, R - 3), [268, 190], 'Vạch độ'), to(g(248, R), [74, 190], 'Vỏ', true), to(g(315, R - 28), [70, 32], 'Mặt số', true)); }
  return svg(w, h, `La bàn${o.sight !== undefined ? ', có mũi tên chỉ hướng cần tìm' : ''}`, ...out);
}
/** The needle under a straight wire, seen from above; with the current going north the red end turns west. */
const underWire = (x: number, on: boolean) => needle([x, 84], on ? 142 : 90, 46) + seg([x, 8], [x, 158], 'l5 thick') + (on ? arrow([x, 150], [x, 132], 'l5', 11) : '') + text([x, 173], on ? 'Có dòng điện' : 'Không có dòng điện', { size: 13 });
export const oersted: Svg = svg(190, 178, 'Có dòng điện chạy qua dây dẫn phía trên, kim nam châm bị lệch', underWire(95, true));
export const oerstedPair: Svg = svg(320, 178, 'Bên trái: không có dòng điện, kim nam châm nằm dọc theo dây dẫn. Bên phải: có dòng điện, kim bị lệch', underWire(80, false), underWire(240, true));
export const earth = ((): Svg => {
  const c: P = [190, 134]; const R = 62; const tilt = 101; const b: Bar = { c, deg: tilt + 180, l: 76, h: 20 }; const src = poles([b]); const out: string[] = [];
  for (const run of web(src, [b.deg], [24, 42, 60], 380, 268)) { const seen = run.filter((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) > R); if (seen.length < 12 || seen.some((p) => p[0] > 100 && p[0] < 280 && (p[1] < 38 || p[1] > 236))) continue; out.push(poly(thin(seen), 'l4', false)); const j = i0(seen.length * 0.5); out.push(head(seen[j], seen[j + 1])); }
  const [top, low] = [go(c, tilt, R), go(c, tilt + 180, R)];
  return svg(380, 268, 'Trái Đất như một nam châm khổng lồ, đường sức từ đi từ Nam bán cầu sang Bắc bán cầu', ...out, circ(c, R, 'l2 p2'), seg([c[0], c[1] - R - 28], [c[0], c[1] + R + 28], 'l1 dash'), seg(go(c, tilt, R + 24), go(c, tilt + 180, R + 24), 'l3 dash'), bar(b), dot([c[0], c[1] - R], 'f1', 4), dot(top, 'f3', 4), dot(low, 'f3', 4), dot([c[0], c[1] + R], 'f1', 4), text([c[0] + 10, 30], 'Trục quay', { size: 13, at: 'start' }), text([c[0] - 24, 30], 'Trục từ', { size: 13, at: 'end', cls: 't3' }));
})();

/* ---------- electromagnet ---------- */
/** Coil on an iron core. With this winding the north pole is at the end joined to the plus of the battery (right-hand rule). */
export function coil(o: { turns: number; cells?: number; plusLeft?: boolean; open?: boolean; ends?: [string, string]; nails?: number; needleAt?: 'left'; name?: string }): Svg {
  const [w, h] = [300, 172]; const [y0, y1] = [44, 68]; const left = o.plusLeft ?? true; const cells = o.cells ?? 1; const n = o.turns; const step = 116 / n; const xs = Array.from({ length: n }, (_, i) => 78 + i * step); const by = 138; const out: string[] = [];
  out.push(rect(52, y0, 206, y1 - y0, 'l1 fs', 2)); const lead = xs[n - 1] + step; const open = o.open ?? false;
  out.push(...xs.map((x) => path(`M${x.toFixed(1)} ${y1 + 3}L${(x + step * 0.55).toFixed(1)} ${y0 - 3}`, 'l5 thick')));
  const bat = 118; const gap = 13; const bw = (cells - 1) * gap + 6; const bx = bat - bw / 2;
  out.push(seg([xs[0], y1 + 3], [xs[0], by], 'l5'), seg([xs[0], by], [bx, by], 'l1'), seg([bx + bw, by], [156, by], 'l1'), seg([182, by], [lead, by], 'l1'), seg([lead, y1 + 1], [lead, by], 'l5'));
  for (let i = 0; i < cells; i++) { const [a, b] = [bx + i * gap, bx + i * gap + 6]; const [plus, minus] = left ? [a, b] : [b, a]; out.push(seg([plus, by - 13], [plus, by + 13], 'l1'), seg([minus, by - 7], [minus, by + 7], 'l1 thick')); if (i < cells - 1) out.push(seg([b, by], [a + gap, by], 'l1')); }
  out.push(text([bx - 9, by - 8], left ? '+' : '−', { size: 15, cls: left ? 't3' : 't2' }), text([bx + bw + 9, by - 8], left ? '−' : '+', { size: 15, cls: left ? 't2' : 't3' }));
  out.push(seg([156, by], open ? [178, by - 14] : [182, by], 'l1'), dot([156, by], 'f1', 3), dot([182, by], 'f1', 3), text([169, by + 19], 'K', { size: 14 }));
  if (o.ends) out.push(text([o.needleAt ? 62 : 40, 62], o.ends[0], { size: 17, cls: o.ends[0] === 'N' ? 't3' : o.ends[0] === 'S' ? 't2' : 't1' }), text([272, 62], o.ends[1], { size: 17, cls: o.ends[1] === 'N' ? 't3' : o.ends[1] === 'S' ? 't2' : 't1' }));
  if (o.needleAt) out.push(needle([24, 56], open ? 90 : left ? 180 : 0, 20));
  for (let i = 0; i < (o.nails ?? 0); i++) { const [x, y] = [213 + (i % 5) * 10, y1 + 4 + Math.floor(i / 5) * 21]; out.push(seg([x - 3, y], [x + 3, y], 'l7'), seg([x, y], [x, y + 16], 'l7')); }
  if (o.name) out.push(text([150, 24], o.name, { size: 15 }));
  return svg(w, h, `Cuộn dây ${n} vòng quấn quanh lõi sắt, nối với ${cells} pin, công tắc ${open ? 'mở' : 'đóng'}${o.nails ? `, hút được ${o.nails} chiếc đinh` : ''}`, ...out);
}
export const parts = ((): Svg => { const base = coil({ turns: 8, cells: 2, nails: 8 }); const tag = (a: P, b: P, t: string, at: 'start' | 'middle' | 'end' = 'middle') => seg(a, b, 'soft') + text([b[0], b[1] + (b[1] < a[1] ? -4 : 14)], t, { size: 13, at }); return base.replace('viewBox="0 0 300 172"', 'viewBox="0 0 300 186"').replace('</svg>', `${tag([238, 44], [248, 24], 'Lõi sắt non')}${tag([130, 42], [118, 24], 'Cuộn dây dẫn')}${tag([116, 151], [108, 164], 'Pin')}</svg>`); })();

/** An electric bell at rest: strip touches the contact, circuit closed as soon as the button is pressed. */
export const bell: Svg = svg(360, 240, 'Chuông điện: nam châm điện, lá thép đàn hồi mang búa, tiếp điểm, chuông, pin và công tắc',
  rect(84, 74, 92, 20, 'l1 fs', 2), ...[0, 1, 2, 3, 4, 5].map((i) => path(`M${98 + i * 10} 97L${104 + i * 10} 71`, 'l5 thick')), path('M98 97V122H34V218H92', 'l1'), path('M156 71V24H198V36', 'l1'),
  rect(188, 36, 20, 12, 'l1 f1', 1), seg([198, 48], [198, 146], 'l2 thick'), seg([198, 146], [198, 176], 'l1'), circ([198, 182], 7, 'l1 f1'), circ([150, 178], 32, 'l7 p7'), text([150, 183], 'Chuông', { size: 13 }),
  poly([[200, 116], [210, 111], [210, 121]], 'l1 f1'), path('M210 116H312V218H262', 'l1'), seg([92, 205], [92, 231], 'l1'), seg([99, 211], [99, 225], 'l1 thick'), seg([99, 218], [236, 218], 'l1'), dot([236, 218], 'f1', 3), dot([262, 218], 'f1', 3), seg([236, 218], [259, 206], 'l1'),
  text([92, 62], 'Nam châm điện', { size: 13 }), text([210, 70], 'Lá thép đàn hồi', { size: 13, at: 'start', cls: 't2' }), text([218, 106], 'Tiếp điểm', { size: 13, at: 'start' }), text([212, 187], 'Búa', { size: 13, at: 'start' }), text([249, 235], 'Công tắc', { size: 12 }), text([76, 208], 'Pin', { size: 13 }));
export const crane: Svg = svg(262, 170, 'Cần cẩu điện: đĩa nam châm điện hút các mẩu sắt vụn', seg([20, 14], [214, 14], 'l1 fat'), seg([124, 14], [124, 44], 'l1 thick'), seg([124, 44], [92, 62], 'l1'), seg([124, 44], [156, 62], 'l1'), rect(72, 62, 104, 24, 'l1 fs', 4), path('M72 86H176L168 96H80Z', 'l5 p5'), ...([[84, 98, 100, 108], [104, 100, 122, 99], [126, 100, 134, 114], [140, 99, 160, 106], [96, 112, 116, 106], [118, 118, 130, 108], [144, 112, 162, 114], [106, 122, 116, 114]] as number[][]).map(([a, b, c, d]) => seg([a, b], [c, d], 'l7 thick')), path('M44 160L64 142L90 150L118 138L150 148L178 140L204 160Z', 'l7 p7'), text([186, 80], 'Nam châm', { size: 13, at: 'start' }), text([186, 96], 'điện', { size: 13, at: 'start' }));

/** A small table of measurements drawn as a figure. */
export function sheet(head: string[], rows: (string | number)[][], widths: number[]): Svg {
  const w = widths.reduce((a, b) => a + b, 0) + 4; const h = 36 + rows.length * 30 + 4; const x = (i: number) => 2 + widths.slice(0, i).reduce((a, b) => a + b, 0);
  return svg(w, h, `Bảng số liệu: ${head.join(', ')}. ${rows.map((r) => r.join(', ')).join('; ')}`, rect(2, 2, w - 4, 34, 'soft fs'), rect(2, 2, w - 4, h - 4, 'soft'), ...head.map((t, i) => text([x(i) + widths[i] / 2, 24], t, { size: 14 })), ...rows.map((r, j) => seg([2, 36 + j * 30], [w - 2, 36 + j * 30], 'soft') + r.map((v, i) => text([x(i) + widths[i] / 2, 56 + j * 30], String(v).replace('.', ','), { size: 15 })).join('')), ...widths.slice(1).map((_, i) => seg([x(i + 1), 2], [x(i + 1), h - 2], 'soft')));
}
