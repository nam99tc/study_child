/** Shared by H6.1 and H6.2: short forms for hand-written questions, warning signs, beakers, particles, tables, heating curves. */
import { arrow, circ, dot, poly, rect, seg, svg, text, type P } from './base';
import { q } from '../kit';
import type { Blank, Ex, Level, Rand, Rich, Svg } from '../types';

/* ---------- Hand-written questions ---------- */
export type Hand = Ex & { lv: Level };
type Wrong = Rich | [Rich, Rich];
/** A choice question whose wrong options may carry their own remark. */
export const c4 = (lv: Level, ask: Rich, right: Rich, wrong: Wrong[], ...steps: Rich[]): Hand => {
  const said = wrong.filter((w): w is [Rich, Rich] => Array.isArray(w));
  return { ...q(lv, ask, right, wrong.map((w) => (Array.isArray(w) ? w[0] : w)), ...steps), ...(said.length ? { slips: Object.fromEntries(said) } : {}) };
};
export const fill = (lv: Level, ask: Rich, items: Blank[], ...steps: Rich[]): Hand => ({ lv, ask, field: { k: 'blanks', items }, steps });
export const pairs = (lv: Level, ask: Rich, list: [Rich, Rich][], ...steps: Rich[]): Hand => ({ lv, ask, field: { k: 'match', pairs: list }, steps });
export const order = (lv: Level, ask: Rich, items: Rich[], deps: number[][] | undefined, ...steps: Rich[]): Hand => ({ lv, ask, field: { k: 'order', items, ...(deps ? { deps } : {}) }, steps });
export const pickAll = (lv: Level, ask: Rich, right: Rich[], wrong: Rich[], ...steps: Rich[]): Hand => ({ lv, ask, field: { k: 'multi', right, wrong }, steps });
export const withFig = (e: Hand, f: Svg): Hand => ({ ...e, fig: f });
/** Statements drawn from a pool, never all right or all wrong. */
export function draw4<T extends readonly [Rich, boolean, Rich]>(r: Rand, pool: readonly T[]): [Rich, boolean, Rich][] {
  const k = r.int(1, 3); const yes = r.mix(pool.filter((x) => x[1])).slice(0, k); const no = r.mix(pool.filter((x) => !x[1])).slice(0, 4 - k);
  return r.mix([...yes, ...no]).map((x) => [x[0], x[1], x[2]]);
}

/* ---------- Fixed colours: the colour itself is the information ---------- */
export const paint = (s: string, color: string, edge = 'none') => s.replace('class="', `style="fill:${color};stroke:${edge}" class="`);
export const shape = (d: string, fill = 'none', stroke = 'none', w = 2) => `<path d="${d}" style="fill:${fill};stroke:${stroke};stroke-width:${w}"/>`;
const disc = (x: number, y: number, r: number, fill = 'none', stroke = 'none', w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:${fill};stroke:${stroke};stroke-width:${w}"/>`;
export const at = (x: number, y: number, s: number | string, ...body: string[]) => `<g transform="translate(${x} ${y}) scale(${s})">${body.join('')}</g>`;
export const WATER = '#cfe6f5';
/** A beaker, open at the top, with a liquid. */
export const beaker = (x: number, y: number, w: number, h: number, level: number, color = WATER) => (level ? paint(rect(x + 2, y + h - level, w - 4, level - 2, '', 4), color) : '') + `<path d="M${x - 5} ${y}L${x} ${y + 5}L${x} ${y + h - 6}Q${x} ${y + h} ${x + 6} ${y + h}L${x + w - 6} ${y + h}Q${x + w} ${y + h} ${x + w} ${y + h - 6}L${x + w} ${y + 5}L${x + w + 5} ${y}" class="l1"/>`;
/** Flame about 40 high, standing on (x, y). */
export const flame = (x: number, y: number, s = 1) => at(x, y, s, shape('M0 -42C4 -30 15 -24 14 -11C13 -3 7 0 0 0C-7 0 -13 -3 -14 -11C-15 -19 -10 -23 -8 -29C-6 -24 -5 -22 -3 -22C0 -28 -3 -35 0 -42Z', '#f08a1c', '#c2500a', 1.5), shape('M0 -20C3 -14 7 -12 6 -6C5 -2 2 -1 0 -1C-3 -1 -6 -3 -6 -7C-6 -12 -2 -14 0 -20Z', '#ffd84a'));

/* ---------- Warning signs, each in a 100 x 100 box ---------- */
const INK = '#16181d'; const RED = '#cf1f2e'; const BLUE = '#1459b3'; const GREEN = '#12833f'; const YELLOW = '#ffd21f'; const W = '#fff';
const line = (d: string, w = 4, c = INK) => shape(d, 'none', c, w);
const diamond = shape('M50 4L96 50L50 96L4 50Z', W, RED, 5);
const tri = shape('M50 9L95 88L5 88Z', YELLOW, INK, 5);
const ban = [disc(50, 50, 42, W, RED, 8), line('M21 21L79 79', 8, RED)] as const;
const must = disc(50, 50, 46, BLUE);
const fire = (x: number, y: number, s: number, c = INK, hole = W) => at(x, y, s, shape('M0 -42C4 -30 15 -24 14 -11C13 -3 7 0 0 0C-7 0 -13 -3 -14 -11C-15 -19 -10 -23 -8 -29C-6 -24 -5 -22 -3 -22C0 -28 -3 -35 0 -42Z', c), shape('M0 -17C3 -12 6 -10 5 -5C4 -2 2 -1 0 -1C-3 -1 -5 -3 -5 -6C-5 -10 -2 -12 0 -17Z', hole));
const bio = (() => {
  const [cx, cy] = [50, 62]; const p = (a: number, r: number, x: number, y: number) => `${Math.round((x + r * Math.cos(a)) * 10) / 10} ${Math.round((y + r * Math.sin(a)) * 10) / 10}`;
  return [-90, 30, 150].map((deg) => { const a = (deg * Math.PI) / 180; const [x, y] = [cx + 12 * Math.cos(a), cy + 12 * Math.sin(a)]; return line(`M${p(a + 0.45, 11, x, y)}A11 11 0 1 1 ${p(a - 0.45, 11, x, y)}`, 4.5); }).join('') + disc(cx, cy, 9.5, 'none', INK, 2.5) + disc(cx, cy, 3, YELLOW);
})();
export interface Sign { id: string; name: Rich; kind: 'chemical' | 'danger' | 'ban' | 'must' | 'guide'; body: string; why: Rich }
export const KIND: Record<Sign['kind'], { look: Rich; say: Rich }> = {
  chemical: { look: 'hình thoi, viền đỏ, nền trắng', say: 'cảnh báo hóa chất nguy hiểm' }, danger: { look: 'hình tam giác, nền vàng, viền đen', say: 'cảnh báo nguy hiểm về điện, nhiệt, sinh vật' },
  ban: { look: 'hình tròn, viền đỏ, có gạch chéo đỏ', say: 'cấm làm' }, must: { look: 'hình tròn, nền xanh dương, hình vẽ trắng', say: 'bắt buộc làm' }, guide: { look: 'hình vuông, nền xanh lá hoặc nền đỏ', say: 'chỉ chỗ hoặc chỉ lối khi có sự cố' },
};
export const SIGNS: Sign[] = [
  { id: 'fire', name: 'chất dễ cháy', kind: 'chemical', body: diamond + fire(50, 72, 1.05) + line('M36 78H64', 4), why: 'Ngọn lửa trong hình thoi viền đỏ báo hóa chất dễ bắt lửa, phải để xa nguồn nhiệt.' },
  { id: 'acid', name: 'chất ăn mòn', kind: 'chemical', body: diamond + at(11, 9, 0.78, line('M31 40L46 31', 8) + line('M69 40L54 31', 8) + [[29, 47], [29, 54], [71, 47], [71, 54]].map(([x, y]) => disc(x, y, 1.9, INK)).join('') + shape('M18 60H24Q29 67 34 60H44V68H18Z', INK) + shape('M55 68V61H64Q69 66 74 59L80 61Q83 64 80 68Z', INK) + line('M45 76H55', 3)), why: 'Hình vẽ chất lỏng nhỏ xuống làm hỏng một thanh kim loại và bàn tay: chất này ăn mòn vật và gây bỏng da.' },
  { id: 'toxic', name: 'chất độc', kind: 'chemical', body: diamond + line('M31 63L69 78M69 63L31 78', 5) + disc(50, 40, 15, INK) + shape('M42 50H58V61H42Z', INK) + disc(44, 41, 4.2, W) + disc(56, 41, 4.2, W) + shape('M50 46L52.5 51H47.5Z', W) + line('M47 56V61M50 56V61M53 56V61', 1.4, W), why: 'Đầu lâu và hai xương chéo báo chất độc, có thể gây chết người khi nuốt, hít phải hoặc ngấm qua da.' },
  { id: 'nature', name: 'chất gây hại cho môi trường', kind: 'chemical', body: diamond + at(10, 10, 0.8, line('M38 70V32M38 48L26 38M38 42L48 32M38 56L48 47M30 41V34', 4) + line('M20 71H46', 4) + shape('M50 65C56 57 68 57 74 64L81 59V71L74 66C68 73 56 73 50 65Z', INK) + disc(56, 64, 1.6, W)), why: 'Cây khô trụi lá và con cá chết báo chất gây hại cho sinh vật, nhất là sinh vật trong nước, nên không được đổ ra cống.' },
  { id: 'volt', name: 'nguy hiểm về điện', kind: 'danger', body: tri + shape('M55 32L38 60H49L45 80L64 52H53L60 32Z', INK), why: 'Tia sét trong tam giác vàng báo có điện nguy hiểm, có thể bị điện giật.' },
  { id: 'hot', name: 'bề mặt nóng, dễ bị bỏng', kind: 'danger', body: tri + line('M38 68C31 61 43 55 37 48M50 68C43 58 56 51 50 40M62 68C55 61 67 55 61 48', 4) + line('M28 77H72', 5), why: 'Ba luồng hơi nóng bốc lên từ một mặt phẳng báo bề mặt đang nóng, chạm vào sẽ bị bỏng.' },
  { id: 'bio', name: 'nguy hiểm sinh học', kind: 'danger', body: tri + bio, why: 'Ba vòng cung ghép quanh một vòng tròn báo có vi khuẩn, virus hoặc mẫu sinh vật có thể gây bệnh.' },
  { id: 'nofire', name: 'cấm lửa', kind: 'ban', body: ban[0] + fire(61, 50, 0.8) + line('M59 50L36 76', 5) + ban[1], why: 'Que diêm đang cháy bị gạch chéo đỏ: không được dùng lửa ở đây.' },
  { id: 'nofood', name: 'cấm ăn uống', kind: 'ban', body: ban[0] + at(1, 11, 1, shape('M22 48Q22 36 34 36Q46 36 46 48Z', INK), line('M22 53H46', 4), shape('M22 57H46Q46 63 40 63H28Q22 63 22 57Z', INK)) + shape('M55 32H75L72 57H58Z', INK) + line('M65 32L69 20', 3) + ban[1], why: 'Bánh và cốc nước bị gạch chéo đỏ: không ăn, không uống ở nơi này.' },
  { id: 'nowater', name: 'không uống nước ở vòi này', kind: 'ban', body: ban[0] + shape('M78 32H50Q40 32 40 43V47H49V42H78Z', INK) + line('M62 32V24M55 24H69', 4) + disc(44.5, 53, 2, INK) + line('M32 57L35 78H50L53 57', 3) + shape('M33.5 66H51.5L50 77H35Z', INK) + ban[1], why: 'Vòi nước và chiếc cốc bị gạch chéo đỏ: nước ở vòi này không uống được.' },
  { id: 'glasses', name: 'phải đeo kính bảo vệ mắt', kind: 'must', body: must + shape('M26 48C26 24 40 16 50 16C60 16 74 24 74 48C74 66 64 82 50 82C36 82 26 66 26 48Z', W) + shape('M24 40H76V44C76 56 68 58 62 58C56 58 53 54 50 50C47 54 44 58 38 58C32 58 24 56 24 44Z', BLUE), why: 'Khuôn mặt đeo kính trên nền xanh dương: bắt buộc đeo kính bảo vệ mắt.' },
  { id: 'gloves', name: 'phải đeo găng tay', kind: 'must', body: must + [[0, 1], [100, -1]].map(([x, s]) => `<g transform="translate(${x} 0) scale(${s} 1)">${shape('M21 74V50L16 42Q16 37 20 39L25 45V30Q27 26 30 30V42V26Q32.5 22 35 26V42V28Q37.5 24 40 28V44V33Q42.5 30 45 34V74Z', W)}${line('M21 67H45', 2.5, BLUE)}</g>`).join(''), why: 'Đôi găng tay trắng trên nền xanh dương: bắt buộc đeo găng tay.' },
  { id: 'coat', name: 'phải mặc áo choàng', kind: 'must', body: must + shape('M40 18L50 28L60 18L74 25L82 55L72 58L69 44V82H31V44L28 58L18 55L26 25Z', W) + line('M50 28V82M40 18L47 38L50 30L53 38L60 18M56 60H65M35 60H44', 2.4, BLUE), why: 'Chiếc áo trên nền xanh dương: bắt buộc mặc áo choàng bảo vệ.' },
  { id: 'exit', name: 'lối thoát hiểm', kind: 'guide', body: shape('M4 14H96V86H4Z', GREEN) + shape('M54 22H86V78H54Z', W) + disc(47, 30, 5.5, W, GREEN, 1.5) + line('M46 38L38 54L26 66M39 54L52 62V76M44 42L30 44L25 52M45 42L55 50L63 46', 9, GREEN) + line('M46 38L38 54L26 66M39 54L52 62V76M44 42L30 44L25 52M45 42L55 50L63 46', 5.5, '#eafbea'), why: 'Người chạy ra cửa trên nền xanh lá chỉ lối thoát ra ngoài khi có sự cố.' },
  { id: 'aid', name: 'nơi có đồ sơ cứu', kind: 'guide', body: shape('M8 8H92V92H8Z', GREEN) + shape('M40 22H60V40H78V60H60V78H40V60H22V40H40Z', W), why: 'Chữ thập trắng trên nền xanh lá chỉ nơi có đồ sơ cứu.' },
  { id: 'spray', name: 'nơi có bình chữa cháy', kind: 'guide', body: shape('M8 8H92V92H8Z', RED) + shape('M30 40Q30 32 40 31V25H50V31Q60 32 60 40V84H30Z', W) + line('M38 22H58M45 26V20M58 24L70 34V46', 4, W) + shape('M65 46H75L78 56H62Z', W) + shape('M34 50H56V64H34Z', RED), why: 'Chiếc bình có vòi phun trên nền đỏ chỉ nơi để bình chữa cháy.' },
];
export const sign = (id: string) => SIGNS.find((s) => s.id === id)!;
/** One sign alone. The words read aloud describe the drawing and do not give the meaning away. */
export const signFig = (id: string, size = 130): Svg => { const s = sign(id); return svg(size, size, `Kí hiệu ${KIND[s.kind].look}. ${s.why.split(':')[0].split(' báo ')[0].split(' chỉ ')[0]}`, at(0, 0, size / 100, s.body)); };
export const signRow = (list: [id: string, label: string][], alt: string, cols = 4): Svg => { const w = 128; const rows = Math.ceil(list.length / cols); return svg(cols * w + 8, rows * 138, alt, ...list.map(([id, label], i) => { const [x, y] = [4 + (i % cols) * w, Math.floor(i / cols) * 138]; return at(x + 16, y + 4, 0.96, sign(id).body) + text([x + w / 2, y + 122], label, { size: 14 }); })); };

/* ---------- A table as a picture ---------- */
export function tableFig(rows: string[][], widths: number[], alt: string): Svg {
  const h = 34; const Wd = widths.reduce((a, b) => a + b, 0) + 4; const X = widths.map((_, i) => 2 + widths.slice(0, i).reduce((a, b) => a + b, 0));
  return svg(Wd, rows.length * h + 4, alt, rect(2, 2, Wd - 4, h, 'grid fs'), ...rows.map((row, j) => rect(2, 2 + j * h, Wd - 4, h, 'grid') + row.map((c, i) => (i && !j ? seg([X[i], 2], [X[i], 2 + rows.length * h], 'grid') : '') + (c ? text([i ? X[i] + widths[i] / 2 : X[i] + 10, 24 + j * h], c, { size: 15, at: i ? 'middle' : 'start', cls: j ? 't1' : 't2' }) : '')).join('')));
}

/* ---------- Particles ---------- */
export type State = 'rắn' | 'lỏng' | 'khí';
/** 24 particles in a closed box, drawn at a corner (x, y); size 130 x 120. */
export function particles(r: Rand, s: State, x = 0, y = 0): string {
  const R = 8; const list: P[] = [];
  if (s === 'rắn') for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) list.push([15 + R + i * 16.6 + 1, 112 - R - j * 16.6]);
  else {
    const top = s === 'lỏng' ? 48 : 12; const n = s === 'lỏng' ? 24 : 8; const gap = s === 'lỏng' ? 17 : 34; const [lo, hi, t, b] = s === 'lỏng' ? [13, 117, top, 103] : [18, 112, 18, 98];
    for (let i = 0; i < n; i++) list.push([lo + r.int(0, 100) * 0.01 * (hi - lo), t + r.int(0, 100) * 0.01 * (b - t)]);
    for (let k = 0; k < 260; k++) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const [dx, dy] = [list[i][0] - list[j][0] || 0.1, list[i][1] - list[j][1] || 0.1]; const d = Math.hypot(dx, dy); if (d < gap) { const p = ((gap - d) / d) * 0.5; for (const [m, g] of [[i, 1], [j, -1]] as const) list[m] = [Math.min(hi, Math.max(lo, list[m][0] + g * p * dx)), Math.min(b, Math.max(t, list[m][1] + g * p * dy))]; } }
  }
  const trail = s === 'khí' ? list.map(([a, b]) => { let u = r.int(0, 11) * 0.5236; for (let k = 0; k < 12 && (a - 17 * Math.cos(u) < 7 || a - 17 * Math.cos(u) > 123 || b - 17 * Math.sin(u) < 7 || b - 17 * Math.sin(u) > 109); k++) u += 0.5236; return seg([x + a - 10 * Math.cos(u), y + b - 10 * Math.sin(u)], [x + a - 17 * Math.cos(u), y + b - 17 * Math.sin(u)], 'soft'); }).join('') : '';
  return rect(x + 3, y + 3, 124, 110, 'l1', 5) + trail + list.map(([a, b]) => circ([x + a, y + b], R, 'l2 p2')).join('');
}
export const particleFig = (r: Rand, s: State): Svg => svg(130, 118, 'Các hạt trong một bình kín', particles(r, s));

/* ---------- Temperature against time ---------- */
export interface Curve { pts: P[]; names?: string[]; cls?: string; label?: string; /** Where the label stands, if not at the end. */ at?: P }
export function curveFig(o: { curves: Curve[]; from: number; to: number; step: number; time: number; stepX?: number; alt: string; h?: number; w?: number; guides?: number[] }): Svg {
  const [Wd, H] = [o.w ?? 440, o.h ?? 290]; const X = (t: number) => 54 + (t / o.time) * (Wd - 96); const Y = (T: number) => H - 40 - ((T - o.from) / (o.to - o.from)) * (H - 82); const out: string[] = []; const sx = o.stepX ?? 2;
  const say = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',').replace('-', '−');
  for (let T = o.from; T <= o.to + 1e-9; T += o.step) out.push(seg([54, Y(T)], [Wd - 42, Y(T)], 'grid'), text([47, Y(T) + 4], say(T), { size: 13, at: 'end', cls: 'ts' }));
  for (let t = 0; t <= o.time + 1e-9; t += sx) out.push(seg([X(t), Y(o.from)], [X(t), Y(o.to)], 'grid'), text([X(t), H - 23], say(t), { size: 13, cls: 'ts' }));
  for (const g of o.guides ?? []) out.push(seg([54, Y(g)], [Wd - 42, Y(g)], 'l5 dash'));
  out.push(arrow([54, Y(o.from)], [Wd - 16, Y(o.from)]), arrow([54, Y(o.from)], [54, 16]), text([64, 20], 'Nhiệt độ (°C)', { size: 13, at: 'start' }), text([Wd - 8, H - 5], 'Thời gian (phút)', { size: 13, at: 'end' }));
  for (const c of o.curves) {
    const cls = c.cls ?? 'l2'; out.push(poly(c.pts.map(([t, T]) => [X(t), Y(T)] as P), `${cls} thick`, false));
    c.names?.forEach((nm, i) => { const [t, T] = c.pts[i]; const next = c.pts[i + 1]; const prev = c.pts[i - 1]; const flat = next && next[1] === T; const up = !(flat && prev && prev[1] > T); const after = prev && prev[1] === T; out.push(dot([X(t), Y(T)], 'f3', 4), text(i ? [X(t) + (flat ? -9 : 9), Y(T) + (!up ? 18 : after && !(next && next[1] < T) ? 19 : -9)] : [X(t) + 18, Y(T) - 3], nm, { size: 15, cls: 't3' })); });
    if (c.label) { const [t, T] = c.at ?? c.pts[c.pts.length - 1]; out.push(text([X(t) + 8, Y(T) + 5], c.label, { size: 15, at: 'start', cls: cls.replace('l', 't') })); }
  }
  return svg(Wd, H, o.alt, ...out);
}
