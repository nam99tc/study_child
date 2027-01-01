/** Figures for light (physics, class 9): refraction, prisms, colours, thin lenses on squared paper, the optical bench. */
import type { Svg } from '../types';
import { eye, go, ray } from './ly7as';
import { angle, arrow, circ, dot, path, poly, rect, right, seg, svg, text, type P } from './base';

const rad = (d: number) => (d * Math.PI) / 180;
const dg = (x: number) => (x * 180) / Math.PI;
export const sin = (d: number) => Math.sin(rad(d));
export const asin = (x: number) => dg(Math.asin(x));

/* ---------- real colours of light: the same in the light and the dark look ---------- */
export const HUES: Record<string, string> = { đỏ: '#d92b2b', cam: '#ef7d1a', vàng: '#e3b505', lục: '#249a45', lam: '#1f8fe0', chàm: '#3949ab', tím: '#8e35c9', trắng: '#ffffff', đen: '#1b1b1f' };
const tint = (a: P, b: P, hue: string, w = 2.4) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" style="stroke:${HUES[hue]};stroke-width:${w}"/>`;
const tintArrow = (a: P, b: P, hue: string): string => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]); const w = (s: number) => `${(b[0] - 11 * Math.cos(u + s)).toFixed(1)},${(b[1] - 11 * Math.sin(u + s)).toFixed(1)}`; return tint(a, b, hue, 3) + `<polygon points="${b[0].toFixed(1)},${b[1].toFixed(1)} ${w(0.42)} ${w(-0.42)}" style="fill:${HUES[hue]};stroke:none"/>`; };
const patch = (x: number, y: number, w: number, h: number, hue: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" class="l1" style="fill:${HUES[hue]}"/>`;

/* ---------- one flat boundary ---------- */
export interface Bend {
  /** Angle of incidence; `r` the angle of refraction, null when there is none. */
  i: number; r?: number | null;
  /** Names of the medium above and of the denser one below. */
  up?: string; down?: string;
  /** Which side the light comes from. */
  from?: 'up' | 'down'; mirrored?: boolean; back?: boolean;
  /** Letters S, I, N, R; labels at the two angles. */
  names?: boolean; li?: string; lr?: string; lb?: string; normal?: boolean;
  /** Several rays to choose from: the angle from the normal on the far side; above 90 it goes back. */
  picks?: { a: number; name: string }[];
  small?: boolean; alt?: string;
}
export function bend(o: Bend): Svg {
  const s = o.small; const [W, H] = s ? [210, 160] : [330, 250]; const I: P = [W / 2, H / 2]; const L = s ? 74 : 112; const down = o.from === 'down'; const v = down ? -1 : 1; const m = o.mirrored ? -1 : 1;
  const inn: P = [I[0] - m * L * sin(o.i), I[1] - v * L * Math.cos(rad(o.i))]; const out = (a: number, l = L): P => [I[0] + m * l * sin(a), I[1] + v * l * Math.cos(rad(a))];
  const N: P = [I[0], I[1] - v * (L + 4)]; const N2: P = [I[0], I[1] + v * (L + 4)]; const b: string[] = [rect(0, I[1], W, H - I[1], 'p2'), seg([0, I[1]], [W, I[1]], 'l2 thick')];
  if (o.normal !== false) b.push(seg([I[0], I[1] - L - 4], [I[0], I[1] + L + 4], 'soft dash'));
  const size = s ? 12 : 14; const side = m === 1 ? W - 6 : 6; const at = m === 1 ? 'end' as const : 'start' as const;
  if (o.up) b.push(text([side, I[1] - 8], o.up, { size, at, cls: 't2' })); if (o.down) b.push(text([m === 1 ? 6 : W - 6, I[1] + 18], o.down, { size, at: m === 1 ? 'start' : 'end', cls: 't2' }));
  b.push(ray(inn, I, 'l3'));
  if (o.back) b.push(ray(I, out(180 - o.i), 'l5'));
  if (typeof o.r === 'number') b.push(ray(I, out(o.r), 'l4'));
  for (const p of o.picks ?? []) { const e = out(p.a, L - 10); const t = out(p.a, L + 4); b.push(ray(I, e, 'l4', 0.7), text([t[0], t[1] + 5], p.name, { size: 15, cls: 't4' })); }
  if (o.li !== undefined && o.i > 3) b.push(angle(inn, I, N, { r: 34, label: o.li }));
  if (o.lr !== undefined && o.r) b.push(angle(out(o.r), I, N2, { r: 40, label: o.lr, cls: 'l4' }));
  if (o.lb !== undefined && o.back) b.push(angle(out(180 - o.i), I, N, { r: 34, label: o.lb, cls: 'l5' }));
  if (o.names) { const tag = (p: P, t: string, dx: number, dy: number) => text([p[0] + dx, p[1] + dy], t, { size: 15 }); b.push(dot(I), tag(I, 'I', -m * 13, v * 17), tag(inn, 'S', -m * 11, 5), tag(N, 'N', m * 11, 7 - v * 2), tag(N2, "N'", m * 12, 5)); if (typeof o.r === 'number') b.push(tag(out(o.r), 'R', m * 13, 5)); if (o.back) b.push(tag(out(180 - o.i), "S'", m * 13, 5)); }
  const words = o.alt ?? `Tia sáng tới mặt phân cách${o.up ? ` giữa ${o.up} và ${o.down}` : ''}, đi từ phía ${down ? 'dưới lên' : 'trên xuống'}`;
  return svg(W, H, words, ...b);
}

/** Light through a half cylinder: enters the curved face straight, or the flat face at its middle. */
export function halfRound(i: number, r: number): Svg {
  const [W, H] = [370, 250]; const I: P = [165, 120]; const L = 108; const S: P = [I[0] - L * sin(i), I[1] - L * Math.cos(rad(i))]; const R: P = [I[0] + 118 * sin(r), I[1] + 118 * Math.cos(rad(r))];
  const marks = Array.from({ length: 36 }, (_, k) => { const a = k * 10; return seg(go(I, a, 96), go(I, a, k % 9 ? 101 : 105), 'soft'); });
  return svg(W, H, 'Chùm sáng hẹp chiếu tới tâm mặt phẳng của bản bán trụ thủy tinh đặt trên thước tròn chia độ', circ(I, 96, 'grid'), ...marks, path(`M${I[0] - 78} ${I[1]}A78 78 0 0 0 ${I[0] + 78} ${I[1]}Z`, 'l2 p2'), seg([I[0], 8], [I[0], H - 8], 'soft dash'), ray(S, I, 'l3'), ray(I, R, 'l4', 0.5), angle(S, I, [I[0], 0], { r: 34, label: 'i' }), angle(R, I, [I[0], H], { r: 40, label: 'r', cls: 'l4' }), dot(I), text([I[0] + 12, 18], 'N', { size: 14 }), text([W - 6, 100], 'không khí', { size: 13, at: 'end', cls: 't2' }), text([I[0] - 36, I[1] + 26], 'thủy tinh', { size: 13, cls: 't2' }));
}
/** A straw in a glass of water: the real part under water is dashed, the part we see is solid. */
export const straw = svg(300, 210, 'Chiếc đũa cắm nghiêng trong cốc nước. Phần dưới nước trông như bị nâng lên nên đũa như gãy ở mặt nước', rect(70, 80, 160, 116, 'p2'), poly([[70, 24], [70, 196], [230, 196], [230, 24]], 'l1', false), seg([70, 80], [230, 80], 'l2'), seg([92, 20], [140, 80], 'l5 fat'), seg([140, 80], [222, 184], 'soft dash'), seg([140, 80], [222, 157], 'l5 fat'), text([238, 156], 'nhìn thấy', { size: 13, at: 'start', cls: 't5' }), text([238, 186], 'thật', { size: 13, at: 'start', cls: 'ts' }), text([66, 84], 'mặt nước', { size: 13, at: 'end', cls: 't2' }));
/** Light from a coin on the bottom reaching an eye; the coin seems higher. */
export function pool(names = true): Svg {
  const r = 26; const i = asin(1.33 * sin(r)); const C: P = [70, 200]; const I: P = [70 + 110 * Math.tan(rad(r)), 90]; const up = 90 - i; const E = go(I, up, 74); const y = 90 + (I[0] - C[0]) / Math.tan(rad(i));
  return svg(330, 226, 'Ánh sáng từ đồng xu ở đáy bể đi ra không khí bị lệch xa pháp tuyến rồi vào mắt. Mắt thấy đồng xu ở vị trí cao hơn', rect(0, 90, 330, 124, 'p2'), seg([0, 90], [330, 90], 'l2'), seg([0, 214], [330, 214], 'l1 thick'), seg([I[0], 40], [I[0], 140], 'soft dash'), ray(C, I, 'l3'), ray(I, E, 'l3'), seg(I, [C[0], y], 'l5 dash'), `<ellipse cx="${C[0]}" cy="206" rx="17" ry="5" class="l1 f5"/>`, `<ellipse cx="${C[0]}" cy="${y.toFixed(1)}" rx="17" ry="5" class="l5 dash"/>`, eye(E[0] + 10, E[1] - 8), dot(I), text([I[0] - 11, 84], 'I', { size: 15 }), ...(names ? [text([C[0] - 26, 211], 'A', { size: 15 }), text([C[0] - 28, y + 5], "A'", { size: 15, cls: 't5' })] : []), text([322, 84], 'không khí', { size: 13, at: 'end', cls: 't2' }), text([322, 108], 'nước', { size: 13, at: 'end', cls: 't2' }));
}
/** A glass fibre with light bouncing along it. */
export const fibre = svg(360, 130, 'Tia sáng phản xạ toàn phần nhiều lần trong lõi của sợi quang', rect(10, 26, 340, 78, 'soft p5'), rect(10, 44, 340, 42, 'l2 p2'), ray([14, 65], [52, 44], 'l3'), ray([52, 44], [128, 86], 'l3'), ray([128, 86], [204, 44], 'l3'), ray([204, 44], [280, 86], 'l3'), ray([280, 86], [348, 48], 'l3'), text([350, 20], 'vỏ: chiết suất nhỏ hơn', { size: 13, at: 'end', cls: 't5' }), text([350, 122], 'lõi: chiết suất lớn hơn', { size: 13, at: 'end', cls: 't2' }));
/** A right-angled prism turning light by 90°. */
export const turning = svg(230, 190, 'Tia sáng vào vuông góc với một mặt của lăng kính tam giác vuông cân, gặp mặt huyền rồi ló ra vuông góc với mặt kia', poly([[60, 30], [60, 150], [180, 150]], 'l2 p2'), right([60, 30], [60, 150], [180, 150]), ray([6, 90], [120, 90], 'l3', 0.35), text([66, 72], '45°', { size: 13, at: 'start' }), ray([120, 90], [120, 184], 'l3', 0.8), seg([90, 120], [150, 60], 'soft dash'), text([156, 62], 'N', { size: 13, at: 'start' }));

/* ---------- prisms ---------- */
type V = [number, number];
const unit = (v: V): V => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; };
/** Snell's law as a vector; the normal points against the light. Null when all is reflected. */
function snell(d: V, nrm: V, n1: number, n2: number): V | null { const k = n1 / n2; const c = -(d[0] * nrm[0] + d[1] * nrm[1]); const s2 = k * k * (1 - c * c); if (s2 > 1) return null; const f = k * c - Math.sqrt(1 - s2); return [k * d[0] + f * nrm[0], k * d[1] + f * nrm[1]]; }
const hit = (p: V, d: V, a: V, b: V): V => { const e: V = [b[0] - a[0], b[1] - a[1]]; const det = d[0] * -e[1] + e[0] * d[1]; const t = ((a[0] - p[0]) * -e[1] + e[0] * (a[1] - p[1])) / det; return [p[0] + t * d[0], p[1] + t * d[1]]; };
const spin = (v: V, deg: number): V => { const [c, s] = [Math.cos(rad(deg)), Math.sin(rad(deg))]; return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
interface Path { I: V; J: V; d: V; e: V }
/** Through a prism with the apex on top, light from the left; `apex` its angle, `i` the angle of incidence (below the normal). */
function trace(apex: number, i: number, n: number, size: number): { tri: V[]; p: Path } {
  const h = size * Math.cos(rad(apex / 2)); const w = size * sin(apex / 2); const T: V = [0, -h * 0.55]; const A: V = [-w, h * 0.45]; const B: V = [w, h * 0.45];
  const n1: V = [-Math.cos(rad(apex / 2)), -sin(apex / 2)]; const n2: V = [-Math.cos(rad(apex / 2)), sin(apex / 2)]; const d = spin([-n1[0], -n1[1]], -i); const I: V = [(T[0] + A[0]) / 2, (T[1] + A[1]) / 2];
  const m = snell(d, n1, 1, n)!; const J = hit(I, m, T, B); const e = snell(m, n2, n, 1)!; return { tri: [T, A, B], p: { I, J, d, e } };
}
export type Way = 'base' | 'straight' | 'apex' | 'slab';
/** One of four drawings of light through a prism; only 'base' is right. `turn` turns the whole prism. */
export function prism(o: { apex?: number; i?: number; way?: Way; turn?: number; names?: boolean; small?: boolean; alt?: string }): Svg {
  const { apex = 60, i = 45, way = 'base', turn = 0, names, small } = o; const size = small ? 88 : 132; const [W, H] = small ? [210, 170] : [330, 220]; const { tri, p } = trace(apex, i, 1.5, size); const L = small ? 62 : 96; const c: V = [W / 2, H / 2];
  const tilt = dg(Math.atan2(p.d[1], p.d[0])); let q: Path = p;
  // The mirror image of the right path, laid on the line of the incoming ray, leans towards the apex.
  const flip = (v: V): V => { const u = spin(v, -tilt); return spin([u[0], -u[1]], tilt); };
  const inside = unit([p.J[0] - p.I[0], p.J[1] - p.I[1]]);
  if (way === 'straight') q = { ...p, J: hit(p.I, p.d, tri[0], tri[2]), e: p.d };
  if (way === 'apex') q = { ...p, J: hit(p.I, flip(inside), tri[0], tri[2]), e: flip(p.e) };
  if (way === 'slab') q = { ...p, e: p.d };
  const at = (v: V): P => { const s = spin(v, turn); return [c[0] + s[0], c[1] + s[1]]; }; const plus = (a: V, d: V, l: number): V => [a[0] + d[0] * l, a[1] + d[1] * l];
  const b = [poly(tri.map(at), 'l2 p2'), ray(at(plus(q.I, q.d, -L)), at(q.I), 'l3'), ray(at(q.I), at(q.J), 'l3'), ray(at(q.J), at(plus(q.J, q.e, L)), 'l3')];
  if (names) { const size2 = 14; b.push(seg(at(q.J), at(plus(q.J, q.d, L)), 'soft dash'), text([at(tri[0])[0], at(tri[0])[1] - 6], 'đỉnh', { size: size2, cls: 't2' }), text([at([0, tri[1][1]])[0], at([0, tri[1][1]])[1] + 18], 'đáy', { size: size2, cls: 't2' }), text([at(plus(q.I, q.d, -L))[0] + 4, at(plus(q.I, q.d, -L))[1] + 18], 'tia tới', { size: size2, cls: 't3', at: 'start' }), text([at(plus(q.J, q.e, L))[0] - 2, at(plus(q.J, q.e, L))[1] + 17], 'tia ló', { size: size2, cls: 't3', at: 'end' })); }
  return svg(W, H, o.alt ?? 'Một phương án vẽ đường truyền của tia sáng qua lăng kính', ...b);
}
/** White light spread into colours on a screen; the spread is drawn larger than in reality. */
export function spectrum(labels: (string | null)[] = ['đỏ', 'cam', 'vàng', 'lục', 'lam', 'chàm', 'tím']): Svg {
  const names = ['đỏ', 'cam', 'vàng', 'lục', 'lam', 'chàm', 'tím']; const c: V = [140, 100]; const at = (v: V): P => [c[0] + v[0], c[1] + v[1]]; const X = 318; const one = names.map((_, k) => trace(60, 50, 1.42 + k * 0.034, 128)); const { tri, p } = one[0]; const start = at([p.I[0] - p.d[0] * 90, p.I[1] - p.d[1] * 90]);
  const rays = one.map(({ p: q }, k) => { const J = at(q.J); const t = (X - J[0]) / q.e[0]; const E: P = [X, J[1] + t * q.e[1]]; return { k, J, E, draw: tint(at(q.I), J, names[k], 1.8) + tint(J, E, names[k]) }; });
  const [y0, y1] = [rays[0].E[1], rays[6].E[1]]; const H = Math.max(230, (y0 + y1) / 2 + 78);
  return svg(400, Math.round(H), 'Chùm sáng trắng qua lăng kính tách thành dải màu trên màn', poly(tri.map(at), 'l2 p2'), seg([X, y0 - 26], [X, y1 + 26], 'l1 fat'), arrow(start, [start[0] + p.d[0] * 50, start[1] + p.d[1] * 50], 'l1'), seg(start, at(p.I), 'l1 thick'), ...rays.map((x) => x.draw), ...rays.map((x) => { const y = (y0 + y1) / 2 + (x.k - 3) * 19; return labels[x.k] ? seg([X + 5, x.E[1]], [X + 22, y], 'soft') + text([X + 26, y + 5], labels[x.k]!, { size: 14, at: 'start' }) : ''; }), text([start[0] - 6, start[1] - 58], 'ánh sáng trắng', { size: 13, at: 'start' }));
}
/** Sunlight in a rain drop: bent, reflected once inside, bent again. */
export function drop(): Svg {
  const R = 78; const c: V = [205, 98]; const y = -0.86 * R; const x = -Math.sqrt(R * R - y * y); const I: V = [x, y]; const next = (p: V, d: V): V => { const k = -2 * (p[0] * d[0] + p[1] * d[1]); return [p[0] + k * d[0], p[1] + k * d[1]]; }; const at = (v: V): P => [c[0] + v[0], c[1] + v[1]];
  const lines = ([['đỏ', 1.325], ['tím', 1.355]] as [string, number][]).map(([hue, n]) => { const d = snell([1, 0], unit(I), 1, n)!; const J = next(I, d); const u = unit(J); const k = 2 * (d[0] * u[0] + d[1] * u[1]); const back: V = [d[0] - k * u[0], d[1] - k * u[1]]; const K = next(J, back); const w = unit(K); const e = snell(back, [-w[0], -w[1]], n, 1)!; const E: V = [K[0] + e[0] * 100, K[1] + e[1] * 100]; return tint(at(I), at(J), hue) + tint(at(J), at(K), hue) + tintArrow(at(K), at(E), hue) + text([at(E)[0] + (hue === 'đỏ' ? 22 : -14), at(E)[1] + (hue === 'đỏ' ? 6 : 2)], hue, { size: 14 }); });
  return svg(300, 268, 'Ánh sáng Mặt Trời khúc xạ vào giọt nước, phản xạ ở mặt sau rồi khúc xạ ra, tia đỏ và tia tím tách nhau', circ(at([0, 0]), R, 'l2 p2'), ray([20, at(I)[1]], at(I), 'l1', 0.6), text([18, at(I)[1] - 9], 'ánh sáng trắng', { size: 13, at: 'start' }), ...lines, text([at(I)[0] - 8, at(I)[1] + 18], '1', { size: 13, cls: 't2' }), text([294, 84], '2', { size: 13, cls: 't2' }), text([222, 188], '3', { size: 13, cls: 't2' }));
}

/* ---------- colours of things ---------- */
/** A surface under white light: the parts of the light that come back. */
export function surfaceIn(hue: string, back: string[]): Svg {
  return svg(300, 160, `Ánh sáng trắng chiếu tới tấm bìa màu ${hue}, ánh sáng ${back.length ? back.join(', ') : 'hầu như không'} phản xạ trở lại`, patch(40, 122, 220, 24, hue), ...['đỏ', 'lục', 'lam'].map((h, k) => tintArrow([18 + k * 24, 24], [80 + k * 24, 118], h)), ...back.map((h, k) => tintArrow([170 + k * 22, 116], [214 + k * 22, 34], h)), text([92, 16], 'ánh sáng tới', { size: 13 }), text([236, 22], back.length ? 'phản xạ' : '', { size: 13 }));
}
/** Coloured filters one after another in front of white light. */
export function filters(list: string[]): Svg {
  return svg(320, 120, `Ánh sáng trắng đi qua ${list.map((x) => `kính lọc màu ${x}`).join(' rồi ')}`, ...['đỏ', 'lục', 'lam'].map((h, k) => tintArrow([14, 40 + k * 18], [94, 40 + k * 18], h)), ...list.map((h, k) => patch(104 + k * 80, 22, 14, 74, h) + text([111 + k * 80, 114], h, { size: 13 })), text([14, 14], 'ánh sáng trắng', { size: 13, at: 'start' }), text([list.length > 1 ? 268 : 190, 66], '?', { size: 24 }));
}

/* ---------- lenses ---------- */
export type Shape = 'hai mặt lồi' | 'phẳng lồi' | 'khum hội tụ' | 'hai mặt lõm' | 'phẳng lõm' | 'khum phân kì';
export const SHAPES: { k: Shape; thin: boolean }[] = [{ k: 'hai mặt lồi', thin: true }, { k: 'phẳng lồi', thin: true }, { k: 'khum hội tụ', thin: true }, { k: 'hai mặt lõm', thin: false }, { k: 'phẳng lõm', thin: false }, { k: 'khum phân kì', thin: false }];
const outline = (k: Shape, x: number, y: number, h: number): string => {
  // Half thickness at the rim, then how far the left and the right face bulge to the right.
  const [e, l, r] = ({ 'hai mặt lồi': [0, -0.62, 0.62], 'phẳng lồi': [0, 0, 0.8], 'khum hội tụ': [0, 0.42, 1.12], 'hai mặt lõm': [0.44, 0.62, -0.62], 'phẳng lõm': [0.34, 0, -0.9], 'khum phân kì': [0.3, 0.98, 0.2] } as Record<Shape, number[]>)[k]; const c = (l + r) / 4; const X = (v: number) => (x + (v - c) * h).toFixed(1);
  return path(`M${X(-e)} ${y - h}Q${X(-e + l)} ${y} ${X(-e)} ${y + h}L${X(e)} ${y + h}Q${X(e + r)} ${y} ${X(e)} ${y - h}Z`, 'l2 p2');
};
export const shape = (k: Shape, flipX = false): Svg => svg(120, 130, 'Mặt cắt của một thấu kính', flipX ? `<g transform="translate(120 0) scale(-1 1)">${outline(k, 60, 65, 50)}</g>` : outline(k, 60, 65, 50));
/** All six cuts, the thin rims above. */
export const shapes = svg(330, 268, 'Hàng trên: ba thấu kính có rìa mỏng hơn phần giữa. Hàng dưới: ba thấu kính có rìa dày hơn phần giữa', text([165, 16], 'Rìa mỏng: hội tụ (trong không khí)', { size: 14 }), ...SHAPES.map((s, i) => outline(s.k, 60 + (i % 3) * 105, i < 3 ? 72 : 208, 42)), text([165, 152], 'Rìa dày: phân kì (trong không khí)', { size: 14 }));
/** Signs used in ray diagrams. */
export const signs = svg(330, 150, 'Kí hiệu thấu kính hội tụ là đoạn thẳng có hai mũi tên hướng ra ngoài, thấu kính phân kì có hai mũi tên hướng vào trong', lensSign([85, 60], 44, true), lensSign([245, 60], 44, false), text([85, 134], 'hội tụ', { size: 15 }), text([245, 134], 'phân kì', { size: 15 }));
function lensSign(o: P, h: number, plus: boolean, cls = 'l2 thick'): string { const t = 9; const v = plus ? 1 : -1; const end = (y: number, s: number) => poly([[o[0] - t, y + s * v * t], [o[0], y], [o[0] + t, y + s * v * t]], cls, false); return seg([o[0], o[1] - h], [o[0], o[1] + h], cls) + end(o[1] - h, 1) + end(o[1] + h, -1); }
/** A lens thought of as a pile of small prisms. */
export function pile(plus: boolean): Svg {
  const [W, H, x, y] = [350, 220, plus ? 110 : 150, 110]; const F = 250; const half = plus ? [15, 15, 11, 3] : [3, 3, 7, 15]; const ys = [0, 18, 52, 88]; const b: string[] = [];
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.push(poly([[x - half[k], y + s * ys[k]], [x + half[k], y + s * ys[k]], [x + half[k + 1], y + s * (ys[k + 1] - 2)], [x - half[k + 1], y + s * (ys[k + 1] - 2)]], 'l2 p2'));
  for (const h of [-70, -35, 0, 35, 70]) { const at = (X: number): P => [X, plus ? y + h * (1 - (X - x) / (F - x)) : y + h * (1 + (X - x) / 125)]; b.push(ray([10, y + h], [x, y + h], 'l3'), ray([x, y + h], at(plus ? 312 : 236), 'l3', 0.45)); if (!plus && h) b.push(seg([x - 125, y], [x, y + h], 'soft dash')); }
  return svg(W, H, plus ? 'Thấu kính hội tụ như ghép từ nhiều lăng kính nhỏ, đáy quay về trục chính, các tia ló chụm lại' : 'Thấu kính phân kì như ghép từ nhiều lăng kính nhỏ, đáy quay ra rìa, các tia ló tỏa ra', ...b, dot(plus ? [F, y] : [x - 125, y], 'f1', 4), text([plus ? F : 25, y + 21], plus ? "F'" : 'F', { size: 15 }));
}

/** Everything on squared paper: numbers are counted in squares, x from the lens, y up from the axis. */
export interface Lens {
  /** Focal length in squares, negative for a diverging lens. */
  f: number; left: number; right: number; up: number; down: number; cell?: number;
  /** Object: distance and height (negative = pointing down). */
  obj?: [number, number]; rays?: (1 | 2 | 3)[]; image?: boolean; foci?: boolean; ab?: boolean; lens?: 'sign' | 'hidden';
  /** Free lines; the arrow stands part of the way. */
  lines?: { a: V; b: V; cls?: string; head?: boolean }[]; pts?: { at: V; name: string; dx?: number; dy?: number; cls?: string }[];
  /** Labels a little beyond the end of a line that starts at the lens. */
  names?: { at: V; name: string }[];
  scale?: string; alt: string;
}
export const imageOf = (f: number, d: number, h: number): V => { const x = (d * f) / (d - f); return [x, (-h * x) / d]; };
export function lens(o: Lens): Svg {
  const c = o.cell ?? 22; const pad = 10; const W = (o.left + o.right) * c + 2 * pad; const H = (o.up + o.down) * c + 2 * pad + (o.scale ? 20 : 0); const at = (v: V): P => [pad + (v[0] + o.left) * c, pad + (o.up - v[1]) * c]; const b: string[] = [];
  for (let x = -o.left; x <= o.right; x++) b.push(seg(at([x, o.up]), at([x, -o.down]), 'grid')); for (let y = -o.down; y <= o.up; y++) b.push(seg(at([-o.left, y]), at([o.right, y]), 'grid'));
  b.push(seg(at([-o.left, 0]), at([o.right, 0]), 'l1')); const O = at([0, 0]);
  /** Where a line from p through q leaves the paper. */
  const edge = (p: V, q: V): V => { const d: V = [q[0] - p[0], q[1] - p[1]]; const t = Math.min(d[0] > 0 ? (o.right - p[0]) / d[0] : d[0] < 0 ? (-o.left - p[0]) / d[0] : 1e9, d[1] > 0 ? (o.up - p[1]) / d[1] : d[1] < 0 ? (-o.down - p[1]) / d[1] : 1e9); return [p[0] + d[0] * t, p[1] + d[1] * t]; };
  if (o.lens !== 'hidden') b.push(lensSign(at([0, (o.up - o.down) / 2]), ((o.up + o.down) / 2) * c - 3, o.f > 0));
  const a = Math.abs(o.f); const name = (v: V, t: string, dx = 0, dy = 18, cls = 't1') => { const p = at(v); return text([p[0] + dx, p[1] + dy], t, { size: 15, cls }); };
  if (o.obj) {
    const [d, h] = o.obj; const B: V = [-d, h]; const im = imageOf(o.f, d, h); const real = im[0] > 0; const far = Math.abs(d - o.f) < 1e-9; const cls = { 1: 'l3', 2: 'l5', 3: 'l4' };
    for (const k of o.rays ?? []) { const y = k === 1 ? h : k === 2 ? 0 : far ? NaN : im[1]; if (Number.isNaN(y) || y > o.up || y < -o.down) continue; const M: V = [0, y]; const far1: V = far ? [1, y - h / d] : real ? im : [-im[0], 2 * y - im[1]]; b.push(ray(at(B), at(M), cls[k], 0.5), ray(at(M), at(edge(M, far1)), cls[k], 0.4)); if (!real && !far) b.push(seg(at(M), at(im), `${cls[k]} dash`)); }
    b.push(arrow(at([-d, 0]), at(B), 'l1 thick')); if (o.ab !== false) b.push(name([-d, 0], 'A', 0, h > 0 ? 18 : -8), name(B, 'B', -11, h <= 0 ? 10 : o.rays?.length && !real && o.f > 0 ? 16 : 2));
    if (o.image && !far) { b.push(arrow(at([im[0], 0]), at(im), `l6 thick${real ? '' : ' dash'}`)); if (o.ab !== false) b.push(name([im[0], 0], "A'", 0, im[1] > 0 ? 18 : -8, 't6'), name(im, "B'", real ? -12 : 0, real ? (im[1] > 0 ? -7 : 17) : o.f < 0 && h - im[1] > 0 && h - im[1] < 1.3 ? -(h - im[1]) * c - 6 : -9, 't6')); }
  }
  for (const l of o.lines ?? []) b.push(l.head === false ? seg(at(l.a), at(l.b), l.cls ?? 'l3') : ray(at(l.a), at(l.b), l.cls ?? 'l3'));
  if (o.foci !== false) b.push(dot(at([-a, 0])), dot(at([a, 0])), name([-a, 0], 'F', 0, 19), name([a, 0], "F'", 4, o.rays?.length && o.obj && o.obj[1] > 0 ? -8 : 19));
  if (o.lens !== 'hidden') b.push(dot(O), text([O[0] - 10, O[1] + 18], 'O', { size: 15 }));
  for (const p of o.pts ?? []) b.push(dot(at(p.at), p.cls ?? 'f4', 4), name(p.at, p.name, p.dx ?? 11, p.dy ?? -5, (p.cls ?? 'f4').replace('f', 't')));
  for (const p of o.names ?? []) { const l = Math.hypot(...p.at); const [x, y] = at([p.at[0] + (0.55 * p.at[0]) / l, p.at[1] + (0.55 * p.at[1]) / l]); b.push(text([x, y + (p.at[1] ? 5 : -6)], p.name, { size: 15, cls: 't4' })); }
  if (o.scale) b.push(seg([pad, H - 12], [pad + c, H - 12], 'l1 thick'), seg([pad, H - 17], [pad, H - 7], 'l1'), seg([pad + c, H - 17], [pad + c, H - 7], 'l1'), text([pad + c + 8, H - 7], o.scale, { size: 13, at: 'start' }));
  return svg(W, H, o.alt, ...b);
}
/** Parallel light and a screen behind a lens hidden in a box or drawn openly. */
export function beamOn(o: { f: number; L: number; wide: number; plus: boolean; cell?: number }): Svg {
  const c = o.cell ?? 4; const [x, y] = [110, 100]; const spot = o.plus ? Math.abs(1 - o.L / o.f) : 1 + o.L / o.f; const h = (o.wide / 2) * Math.min(12, 130 / (o.wide * Math.max(1, spot))); const end = o.plus ? h * (1 - o.L / o.f) : h * (1 + o.L / o.f); const X = x + o.L * c; const W = Math.max(300, X + 80);
  return svg(W, 212, 'Chùm sáng song song qua thấu kính tới màn tạo một vệt sáng tròn', seg([10, y], [X + 40, y], 'soft dash'), lensSign([x, y], 82, o.plus), seg([X, 24], [X, 176], 'l1 fat'), ...[-1, 1].map((s) => ray([14, y + s * h], [x, y + s * h], 'l3') + ray([x, y + s * h], [X, y + s * end], 'l3')), text([X + 10, 34], 'màn', { size: 14, at: 'start' }), text([x, 207], 'thấu kính', { size: 13 }));
}
/** The optical bench: lamp, letter plate, lens, screen on a ruler. Positions in cm. */
export function bench(o: { at: [number, number, number]; end?: number; dims?: [string, string]; alt?: string }): Svg {
  const end = o.end ?? 100; const k = 380 / end; const X = (v: number) => 24 + v * k; const [a, l, s] = o.at.map(X); const y = 96; const step = end > 60 ? 10 : 5; const b: string[] = [rect(X(0) - 8, 140, 396, 14, 'l1 fs')];
  for (let v = 0; v <= end; v += step) b.push(seg([X(v), 140], [X(v), 147], 'l1'), text([X(v), 169], String(v), { size: 11, cls: 'ts' }));
  b.push(text([420, 184], 'cm', { size: 11, at: 'end', cls: 'ts' }), circ([Math.max(12, a - 24), y], 8, 'l5 p5'), ...[a, l, s].map((x) => seg([x, y + 34], [x, 140], 'l1')), rect(a - 3, y - 26, 6, 60, 'l1 f1'), rect(s - 3, y - 34, 6, 68, 'l1 fs'), path(`M${l} ${y - 34}Q${l + 13} ${y} ${l} ${y + 34}Q${l - 13} ${y} ${l} ${y - 34}Z`, 'l2 p2'), text([a, 54], 'vật', { size: 13 }), text([l, 54], 'thấu kính', { size: 13, cls: 't2' }), text([s, 54], 'màn', { size: 13 }));
  if (o.dims) b.push(...([[a, l, o.dims[0]], [l, s, o.dims[1]]] as [number, number, string][]).map(([p, q, t]) => arrow([(p + q) / 2, 34], [p + 2, 34], 'l3', 7) + arrow([(p + q) / 2, 34], [q - 2, 34], 'l3', 7) + seg([p, 28], [p, 40], 'soft') + seg([q, 28], [q, 40], 'soft') + text([(p + q) / 2, 22], t, { size: 13, cls: 't3' })));
  return svg(428, 190, o.alt ?? 'Giá quang học: đèn, vật sáng, thấu kính hội tụ và màn đặt trên thước', ...b);
}
/** A table of measured values, first column as headings. */
export function sheet(rows: string[][], first = 110, w = 58): Svg { const W = first + (rows[0].length - 1) * w + 12; const H = rows.length * 30 + 12; const X = (j: number) => 6 + (j ? first + (j - 1) * w : 0); return svg(W, H, `Bảng số liệu: ${rows.map((x) => x.join(', ')).join('; ')}`, rect(6, 6, W - 12, 30, 'fs'), ...rows.flatMap((x, i) => [seg([6, 6 + i * 30], [W - 6, 6 + i * 30], 'soft'), ...x.map((t, j) => text([X(j) + (j ? w : first) / 2, 26 + i * 30], t, { size: 14 }))]), seg([6, H - 6], [W - 6, H - 6], 'soft'), ...Array.from({ length: rows[0].length + 1 }, (_, j) => { const x = j === rows[0].length ? W - 6 : X(j); return seg([x, 6], [x, H - 6], 'soft'); })); }
/** A magnifying glass between an eye and a small thing inside the focal length. */
export const loupe = lens({ f: 3, left: 8, right: 4, up: 5, down: 2, obj: [2, 1.5], rays: [1, 2], image: true, alt: 'Vật AB đặt giữa tiêu điểm F và quang tâm O của kính lúp, ảnh ảo cùng chiều và lớn hơn vật' });
