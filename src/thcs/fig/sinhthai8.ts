/** Ecology figures for S8.4: limit curves, spacing, age and energy pyramids, food webs, cycles. */
import type { Rand, Svg } from '../types';
import { arrow, circ, dot, path, plane, poly, rect, seg, svg, text, type P } from './base';
import { group, oval } from './life6';

const vn = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',').replace(/\B(?=(\d{3})+$)/g, x >= 10000 ? ' ' : '');

/* ---------- tolerance ---------- */
/** lo, start of the good range, best, end of the good range, hi. */
export interface Limit { name: string; v: [number, number, number, number, number] }
const life = ([lo, a, best, b, hi]: Limit['v']) => (x: number) => {
  if (x <= lo || x >= hi) return 0;
  const [t, k] = x <= best ? [(x - lo) / (best - lo), (a - lo) / (best - lo)] : [(hi - x) / (hi - best), (hi - b) / (hi - best)];
  return Math.pow(Math.sin((Math.PI / 2) * t), Math.min(1.8, Math.log(0.62) / Math.log(Math.sin((Math.PI / 2) * k))));
};
/** One or two curves over a temperature axis; `names` writes the terms on a single curve, `letters` puts A..E in their place. */
export function limits(list: Limit[], o: { from: number; to: number; step?: number; w?: number; h?: number; names?: boolean; letters?: boolean; unit?: string }): Svg {
  const [W, H] = [o.w ?? 460, o.h ?? 250]; const small = W < 300; const [l, rr, t, b] = [small ? 14 : 26, small ? 12 : 26, small ? 22 : o.names ? 66 : 46, small ? 26 : 40]; const X = (x: number) => l + ((x - o.from) / (o.to - o.from)) * (W - l - rr); const base = H - b; const Y = (y: number) => base - y * (base - t); const out: string[] = []; const step = o.step ?? 5;
  for (let x = o.from; x <= o.to + 1e-9; x += step) out.push(seg([X(x), t - 6], [X(x), base], 'grid'), seg([X(x), base], [X(x), base + 4]), text([X(x), base + (small ? 16 : 19)], vn(x).replace('-', '−'), { size: small ? 11 : 13, cls: 'ts' }));
  list.forEach((s, i) => {
    const f = life(s.v); const [lo, a, best, c, hi] = s.v; const pts: P[] = Array.from({ length: 121 }, (_, k) => { const x = lo + ((hi - lo) * k) / 120; return [X(x), Y(f(x))]; });
    if (o.names || o.letters) out.push(poly([[X(a), base], ...pts.filter((p) => p[0] >= X(a) && p[0] <= X(c)), [X(c), base]], 'soft p4'));
    out.push(poly(pts, `${['l2', 'l3'][i]} thick${i ? ' dash' : ''}`, false));
    if (list.length > 1) out.push(dot([X(lo), base], ['f2', 'f3'][i], 4), dot([X(hi), base], ['f2', 'f3'][i], 4), text([X(best), Y(1) - 9], s.name, { size: 14, cls: ['t2', 't3'][i] }));
    if (o.names) out.push(seg([X(best), Y(1)], [X(best), base - 44], 'l3 dash'), text([X(best), Y(1) - 10], 'điểm cực thuận', { size: 14, cls: 't3' }), text([(X(a) + X(c)) / 2, base - 26], 'khoảng', { size: 13 }), text([(X(a) + X(c)) / 2, base - 10], 'thuận lợi', { size: 13 }), dot([X(lo), base], 'f3', 4), dot([X(hi), base], 'f3', 4), text([X(lo) + 4, 34], 'giới hạn dưới', { size: 13, cls: 't3' }), seg([X(lo), 40], [X(lo), base], 'l3 dash'), text([X(hi) - 4, 34], 'giới hạn trên', { size: 13, cls: 't3' }), seg([X(hi), 40], [X(hi), base], 'l3 dash'));
    if (o.letters) { const mark = (p: P, n: string, at: P) => dot(p, 'f3', 4.5) + text(at, n, { size: 16, cls: 't3' }); out.push(mark([X(lo), base], 'M', [X(lo) - 2, base - 12]), mark([X(best), Y(1)], 'N', [X(best), Y(1) - 11]), mark([X(hi), base], 'P', [X(hi) + 2, base - 12]), text([(X(a) + X(c)) / 2, base - 14], 'Q', { size: 16, cls: 't3' })); }
  });
  out.push(arrow([l - 6, base], [W - 6, base]), arrow([l, base], [l, 8]));
  if (!small) out.push(text([W - 8, H - 5], o.unit ?? 'nhiệt độ (°C)', { size: 13, at: 'end' }), text([l + 8, 14], 'mức độ sống', { size: 13, at: 'start' }));
  return svg(W, H, `Đồ thị giới hạn sinh thái${list.length > 1 ? ` của ${list.map((s) => s.name).join(' và ')}` : ''}`, ...out);
}

/* ---------- spacing of a population ---------- */
export type Spread = 'even' | 'clump' | 'random';
export function spread(r: Rand, k: Spread): Svg {
  const [W, H] = [210, 150]; let pts: P[] = []; const j = (a: number) => (r.int(-10, 10) / 10) * a;
  if (k === 'even') { for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) pts.push([22 + x * 32 + (y % 2 ? 6 : 0) + j(1.5), 24 + y * 34 + j(1.5)]); }
  else if (k === 'clump') { for (const [cx, cy] of [[44 + j(8), 42 + j(6)], [160 + j(10), 50 + j(8)], [100 + j(14), 114 + j(6)]]) for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + j(0.3); const d = i % 2 ? 9 : 19; pts.push([cx + d * Math.cos(a), cy + d * Math.sin(a)]); } }
  else for (let go = 0; go < 400; go++) {
    pts = []; for (let tries = 0; pts.length < 24 && tries < 900; tries++) { const p: P = [r.int(12, W - 12), r.int(12, H - 12)]; if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 16)) pts.push(p); }
    const cell = Array(12).fill(0); pts.forEach((p) => cell[Math.min(3, Math.floor(p[0] / (W / 4))) + 4 * Math.min(2, Math.floor(p[1] / (H / 3)))]++); const vr = cell.reduce((s, c) => s + (c - 2) ** 2, 0) / 11 / 2; if (vr > 0.5 && vr < 1 && Math.max(...cell) <= 4) break;
  }
  return svg(W, H, 'Mỗi chấm là một cá thể trong khu vực sống', rect(2, 2, W - 4, H - 4, 'l1', 6), ...pts.map((p) => dot(p, 'f2', 4.2)));
}

/* ---------- pyramids ---------- */
/** Youngest at the bottom. */
export function ages(v: [number, number, number], o: { values?: boolean; small?: boolean } = {}): Svg {
  const max = Math.max(...v); const w = o.small ? 150 : 250; const h = o.small ? 30 : 38; const x = o.small ? 110 : 210; const names = ['trước sinh sản', 'sinh sản', 'sau sinh sản']; const W = o.small ? 220 : 340 + (o.values === false ? 30 : 60);
  return svg(W, 3 * h + 14, 'Tháp tuổi ba nhóm: dưới cùng là nhóm trước sinh sản, giữa là sinh sản, trên cùng là sau sinh sản', ...v.map((n, i) => { const bw = (n / max) * w; const y = 6 + (2 - i) * h; return rect(x - bw / 2 + (o.small ? 0 : 30), y, bw, h - 2, `l1 ${['p4', 'p2', 'p5'][i]}`) + (o.small ? '' : text([104, y + h / 2 + 4], names[i], { size: 13, at: 'end' }) + (o.values === false ? '' : text([W - 4, y + h / 2 + 4], vn(n), { size: 14, at: 'end', cls: 't2' }))); }));
}
/** Steps of a pyramid from the bottom up; widths are shares of 1, texts go beside. */
export function steps(rows: { w: number; name: string; note?: string }[], alt: string): Svg {
  const h = 38; const names = Math.max(...rows.map((r) => r.name.length)) * 7.5 + 12; const notes = Math.max(0, ...rows.map((r) => (r.note ?? '').length)) * 7.8 + 14; const c = names + 120; const W = names + 240 + notes; const n = rows.length;
  return svg(W, n * h + 12, alt, ...rows.map((r, i) => { const y = 6 + (n - 1 - i) * h; const bw = Math.max(3, r.w * 230); return rect(c - bw / 2, y, bw, h - 2, `l1 ${['p4', 'p2', 'p5', 'p3', 'p6'][i]}`) + text([names - 6, y + 23], r.name, { size: 14, at: 'end' }) + (r.note ? text([W - 6, y + 23], r.note, { size: 14, at: 'end', cls: 't2' }) : ''); }));
}

/* ---------- food webs ---------- */
export interface Web { place: string; at: Record<string, P>; /** eaten -> eater */ eats: [string, string][] }
export const WEBS: Web[] = [
  { place: 'ruộng lúa', at: { 'lúa': [42, 145], 'sâu ăn lá': [172, 40], 'châu chấu': [172, 125], 'chuột đồng': [172, 250], 'chim sâu': [318, 40], 'ếch đồng': [318, 140], 'rắn': [420, 205], 'diều hâu': [515, 100] }, eats: [['lúa', 'sâu ăn lá'], ['lúa', 'châu chấu'], ['lúa', 'chuột đồng'], ['sâu ăn lá', 'chim sâu'], ['sâu ăn lá', 'ếch đồng'], ['châu chấu', 'chim sâu'], ['châu chấu', 'ếch đồng'], ['ếch đồng', 'rắn'], ['chuột đồng', 'rắn'], ['chuột đồng', 'diều hâu'], ['chim sâu', 'diều hâu'], ['rắn', 'diều hâu']] },
  { place: 'đồng cỏ', at: { 'cỏ': [36, 145], 'châu chấu': [168, 35], 'thỏ': [168, 150], 'chuột': [168, 250], 'ếch': [308, 35], 'gà rừng': [280, 100], 'cáo': [415, 118], 'rắn': [415, 245], 'đại bàng': [515, 175] }, eats: [['cỏ', 'châu chấu'], ['cỏ', 'thỏ'], ['cỏ', 'chuột'], ['châu chấu', 'ếch'], ['châu chấu', 'gà rừng'], ['gà rừng', 'cáo'], ['thỏ', 'cáo'], ['thỏ', 'đại bàng'], ['chuột', 'cáo'], ['chuột', 'rắn'], ['ếch', 'rắn'], ['rắn', 'đại bàng']] },
  { place: 'hồ nước ngọt', at: { 'tảo': [36, 80], 'rong': [36, 215], 'động vật nổi': [172, 40], 'ốc': [172, 155], 'cá trắm cỏ': [172, 255], 'tôm': [310, 35], 'cá nhỏ': [310, 105], 'cá trắm đen': [310, 190], 'cá quả': [422, 65], 'rái cá': [515, 175] }, eats: [['tảo', 'động vật nổi'], ['tảo', 'ốc'], ['rong', 'ốc'], ['rong', 'cá trắm cỏ'], ['động vật nổi', 'tôm'], ['động vật nổi', 'cá nhỏ'], ['tôm', 'cá quả'], ['cá nhỏ', 'cá quả'], ['cá nhỏ', 'rái cá'], ['cá quả', 'rái cá'], ['ốc', 'cá trắm đen'], ['cá trắm đen', 'rái cá'], ['cá trắm cỏ', 'rái cá']] },
  { place: 'vùng biển ven bờ', at: { 'thực vật nổi': [58, 145], 'động vật nổi': [190, 75], 'trai biển': [190, 225], 'cá trích': [318, 35], 'mực': [318, 128], 'cua': [318, 265], 'cá thu': [425, 85], 'bạch tuộc': [425, 215], 'hải âu': [518, 30], 'cá mập': [518, 150] }, eats: [['thực vật nổi', 'động vật nổi'], ['thực vật nổi', 'trai biển'], ['động vật nổi', 'cá trích'], ['động vật nổi', 'mực'], ['cá trích', 'cá thu'], ['cá trích', 'hải âu'], ['mực', 'cá thu'], ['trai biển', 'cua'], ['trai biển', 'bạch tuộc'], ['cua', 'bạch tuộc'], ['cá thu', 'cá mập'], ['bạch tuộc', 'cá mập']] },
];
export const names = (w: Web) => Object.keys(w.at);
export const prey = (w: Web, x: string) => w.eats.filter((e) => e[1] === x).map((e) => e[0]);
export const eaters = (w: Web, x: string) => w.eats.filter((e) => e[0] === x).map((e) => e[1]);
export const without = (w: Web, x: string): Web => ({ place: w.place, at: Object.fromEntries(Object.entries(w.at).filter(([k]) => k !== x)), eats: w.eats.filter((e) => !e.includes(x)) });
/** Every chain from a producer to a species nobody eats. */
export function chains(w: Web): string[][] { const go = (c: string[]): string[][] => { const next = eaters(w, c[c.length - 1]); return next.length ? next.flatMap((x) => go([...c, x])) : [c]; }; return names(w).filter((x) => !prey(w, x).length).flatMap((x) => go([x])); }
/** The number of ways to each species, counted without listing them. */
export const ways = (w: Web, x: string): number => { const p = prey(w, x); return p.length ? p.reduce((s, y) => s + ways(w, y), 0) : 1; };
const PRODUCERS = ['lúa', 'cỏ', 'tảo', 'rong', 'thực vật nổi'];
export const producer = (x: string) => PRODUCERS.includes(x);
/** A web with up to three animals taken out; everything left still has food, and there are at least `least` chains. */
export function someWeb(r: Rand, least = 3, most = 7, cut = 3): Web {
  for (;;) { let w = r.pick(WEBS); const k = r.int(0, cut); for (const x of r.mix(names(w).filter((y) => !producer(y))).slice(0, k)) w = without(w, x); if (names(w).every((x) => (producer(x) ? eaters(w, x).length > 0 : prey(w, x).length > 0)) && names(w).length >= 6 && chains(w).length >= least && chains(w).length <= most && chains(w).every((c) => c.length >= 3)) return w; }
}
export function webFig(w: Web, o: { w?: number; h?: number; size?: number; flip?: boolean } = {}): Svg {
  const size = o.size ?? 14; const half = (x: string): P => [x.length * size * 0.28 + 8, size + 0.5]; const out: string[] = []; const back: string[] = [];
  const edge = (from: string, to: string, gap: number): P => { const [a, b] = [w.at[from], w.at[to]]; const [hx, hy] = half(from); const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const k = Math.min(dx ? (hx + gap) / Math.abs(dx) : 9, dy ? (hy + gap) / Math.abs(dy) : 9); return [a[0] + dx * k, a[1] + dy * k]; };
  for (const [a, b] of w.eats) { const [p, q] = [edge(a, b, 1), edge(b, a, 3)]; back.push(o.flip ? arrow(q, p, 'l1', 9) : arrow(p, q, 'l1', 9)); }
  for (const x of names(w)) { const [hx, hy] = half(x); const c = w.at[x]; out.push(rect(c[0] - hx, c[1] - hy, hx * 2, hy * 2, producer(x) ? 'l4 p4' : 'l1 f0', 6), text([c[0], c[1] + size * 0.35], x, { size })); }
  return svg(o.w ?? 564, o.h ?? 284, `Lưới thức ăn ở ${w.place}, mũi tên đi từ loài bị ăn sang loài ăn nó: ${w.eats.map((e) => `${e[0]} đến ${e[1]}`).join('; ')}`, ...back, ...out);
}

/* ---------- cycles ---------- */
const box = (c: P, w: number, t: string, cls: string) => rect(c[0] - w / 2, c[1] - 17, w, 34, cls, 8) + text([c[0], c[1] + 5], t, { size: 14 });
export const CARBON = ['quang hợp', 'hô hấp', 'ăn', 'hô hấp', 'phân giải', 'đốt cháy'];
/** Named arrows, or numbers 1-6 in the order of CARBON (the second and the fourth are both respiration). */
export const carbon = (named: boolean) => {
  const mark = (p: P, i: number, at: 'start' | 'middle' | 'end') => (named ? text([p[0], p[1] + 5], CARBON[i], { size: 14, at, cls: 't3' }) : circ([p[0] + (at === 'end' ? -14 : at === 'start' ? 14 : 0), p[1]], 12, 'l3 f0') + text([p[0] + (at === 'end' ? -14 : at === 'start' ? 14 : 0), p[1] + 5], String(i + 1), { size: 14, cls: 't3' }));
  return svg(610, 320, `Sơ đồ chu trình carbon${named ? '' : ', các mũi tên được đánh số từ 1 đến 6'}`,
    box([305, 28], 540, 'khí carbon dioxide trong không khí', 'l2 p2'), box([135, 180], 110, 'cây xanh', 'l4 p4'), box([300, 180], 110, 'động vật', 'l5 p5'), box([270, 295], 270, 'xác, chất thải, vi sinh vật phân giải', 'l1 p7'), box([522, 295], 160, 'than, dầu, khí đốt', 'l1 fs'),
    arrow([105, 45], [105, 162], 'l4 thick', 11), arrow([165, 163], [165, 46], 'l3', 10), arrow([190, 180], [244, 180], 'l1', 10), arrow([300, 163], [300, 46], 'l3', 10), arrow([392, 278], [392, 46], 'l3', 10), arrow([522, 278], [522, 46], 'l3 thick', 11), arrow([135, 197], [180, 277], 'l1', 10), arrow([300, 197], [285, 277], 'l1', 10),
    mark([97, 104], 0, 'end'), mark([173, 104], 1, 'start'), mark([217, named ? 164 : 160], 2, 'middle'), mark([308, 104], 3, 'start'), mark([400, 160], 4, 'start'), mark([530, 160], 5, 'start'));
};
const tree = (x: number, y: number, s = 1) => group(`translate(${x} ${y}) scale(${s})`, rect(-3, -16, 6, 16, 'l1 p5'), circ([0, -30], 17, 'l4 p4'));
export const WATER = ['bốc hơi', 'ngưng tụ', 'mưa', 'chảy ra sông, biển', 'thoát hơi nước ở lá'];
export const water = (named: boolean) => {
  const mark = (p: P, i: number, at: 'start' | 'middle' | 'end' = 'start') => (named ? text([p[0], p[1] + 5], WATER[i], { size: 14, at, cls: 't3' }) : circ(p, 12, 'l3 f0') + text([p[0], p[1] + 5], String(i + 1), { size: 14, cls: 't3' }));
  return svg(560, 270, `Sơ đồ vòng tuần hoàn của nước${named ? '' : ', các quá trình được đánh số từ 1 đến 5'}`,
    path('M4 266V176L70 120L128 178C190 196 260 206 330 232V266Z', 'l1 p5'), path('M330 232C390 226 480 236 556 230V266H330Z', 'l2 p2'), text([450, 254], 'biển', { size: 14 }), path('M60 62C40 60 40 36 62 38C66 18 100 18 106 34C126 28 142 48 128 62Z', 'l1 fs'), tree(212, 196, 1.05), tree(252, 206, 0.9),
    ...[62, 84, 106].map((x) => seg([x, 72], [x - 7, 92], 'l2 dash')), arrow([92, 74], [82, 112], 'l2', 9), arrow([450, 222], [450, 106], 'l2', 10), arrow([434, 88], [146, 48], 'l2', 10), arrow([232, 146], [214, 76], 'l2', 10), arrow([146, 214], [322, 250], 'l2', 10),
    mark(named ? [460, 160] : [470, 160], 0), mark(named ? [310, 50] : [310, 46], 1), mark(named ? [112, 96] : [118, 98], 2), mark(named ? [120, 256] : [200, 246], 3), mark(named ? [236, 118] : [246, 112], 4));
};
/** Energy in one way: the bands get thinner and heat leaves at every step. */
export const flow = svg(590, 200, 'Dòng năng lượng đi một chiều từ Mặt Trời qua sinh vật sản xuất, sinh vật tiêu thụ bậc 1, bậc 2, mỗi bước đều mất nhiệt',
  circ([36, 120], 24, 'l5 p5'), text([36, 166], 'Mặt Trời', { size: 13 }),
  ...([['cây cỏ', 150, 'l4 p4'], ['thỏ', 310, 'l1 p2'], ['cáo', 460, 'l1 p3']] as const).map(([t, x, c]) => rect(x - 42, 98, 84, 44, c, 8) + text([x, 125], t, { size: 15 }) + arrow([x, 96], [x, 40], 'l3', 9) + text([x, 30], 'nhiệt', { size: 13, cls: 't3' })),
  `<path d="M64 120H98" class="l5" style="stroke-width:22;stroke-linecap:butt"/>`, `<path d="M194 120H258" class="l5" style="stroke-width:10;stroke-linecap:butt"/>`, `<path d="M354 120H410" class="l5" style="stroke-width:4;stroke-linecap:butt"/>`, poly([[266, 120], [252, 110], [252, 130]], 'l5 f5'), poly([[417, 120], [406, 113], [406, 127]], 'l5 f5'), poly([[107, 120], [94, 106], [94, 134]], 'l5 f5'),
  text([150, 166], 'sản xuất', { size: 13, cls: 'ts' }), text([310, 166], 'tiêu thụ bậc 1', { size: 13, cls: 'ts' }), text([460, 166], 'tiêu thụ bậc 2', { size: 13, cls: 'ts' }), text([300, 192], 'năng lượng truyền đi ít dần', { size: 13, cls: 't5' }));

/* ---------- biomes ---------- */
const fir = (x: number, y: number, s = 1) => group(`translate(${x} ${y}) scale(${s})`, rect(-3, -12, 6, 12, 'l1 p5'), poly([[0, -70], [-18, -36], [18, -36]], 'l4 p4'), poly([[0, -50], [-22, -12], [22, -12]], 'l4 p4'));
const palm = (x: number, y: number, h: number, w: number) => rect(x - 3, y - h, 6, h, 'l1 p5') + oval([x, y - h], w, 14, 'l4 p4');
export const biomes = svg(580, 180, 'Bốn khu sinh học trên cạn từ gần cực về xích đạo: đồng rêu hàn đới, rừng lá kim, rừng ôn đới, rừng mưa nhiệt đới',
  seg([6, 130], [574, 130], 'l1'), ...[22, 44, 66, 88, 110, 128].map((x, i) => oval([x, 126], 9, 4 + (i % 2) * 2, 'l4 p4')), fir(178, 130), fir(222, 130, 0.85), fir(262, 130, 1.05), tree(322, 130, 1.3), tree(366, 130, 1.1), tree(406, 130, 1.35), palm(456, 130, 78, 24), palm(486, 130, 48, 20), palm(516, 130, 96, 26), palm(546, 130, 58, 20), ...[448, 470, 500, 530, 558].map((x) => oval([x, 125], 10, 6, 'l4 p4')),
  ...([['đồng rêu', 74], ['rừng lá kim', 220], ['rừng ôn đới', 365], ['rừng mưa nhiệt đới', 504]] as const).map(([t, x]) => text([x, 150], t, { size: 14 })), arrow([110, 167], [470, 167], 'l3', 10), text([100, 172], 'gần cực', { size: 13, at: 'end', cls: 't3' }), text([480, 172], 'xích đạo', { size: 13, at: 'start', cls: 't3' }));

/* ---------- hunter and prey ---------- */
/** Prey peaks at p, p + T, ...; hunters peak `lag` years later. */
export function hunt(o: { p: number; T: number; lag: number; top: number; low: number; hTop: number; hLow: number; years: number; step: number }): Svg {
  const wave = (peak: number, hi: number, lo: number) => (x: number) => (hi + lo) / 2 + ((hi - lo) / 2) * Math.cos((2 * Math.PI * (x - peak)) / o.T);
  const q = o.p + o.T;
  return plane({ x: [0, o.years], y: [0, o.top + o.step], stepX: 1, stepY: o.step, w: 500, h: 270, nameX: 'năm', nameY: 'số cá thể', fns: [{ f: wave(o.p, o.top, o.low) }, { f: wave(o.p + o.lag, o.hTop, o.hLow), cls: 'l3 dash' }], pts: [{ at: [o.p, o.top], label: 'X', cls: 'f2', dx: -2, dy: -1 }, { at: [q + o.lag, o.hTop], label: 'Y', dx: -13, dy: 29 }], alt: 'Đồ thị số cá thể của hai quần thể X (nét liền) và Y (nét đứt) theo năm' });
}
