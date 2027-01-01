/** Figures for L6.4: wind, pendulum, bouncing ball, energy chains and flows, small pictures of energy forms, power stations. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

const vn = (x: number) => { const [a, b] = String(Math.round(x * 100) / 100).split('.'); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, ' ') : a) + (b ? `,${b}` : ''); };
const place = (x: number, y: number, body: string, k = 1) => `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${body}</g>`;
const ground = (x0: number, x1: number, y: number) => seg([x0, y], [x1, y], 'l1') + Array.from({ length: Math.floor((x1 - x0) / 14) }, (_, i) => seg([x0 + 10 + i * 14, y + 1], [x0 + 3 + i * 14, y + 8], 'soft')).join('');

/** A light breeze and a storm acting on the same tree. */
export const winds: Svg = svg(440, 190, 'Gió nhẹ chỉ làm lá cây lay động; gió bão làm cây cong hẳn đi và lá bay',
  ground(10, 200, 146), path('M112 146C110 118 112 96 110 74', 'l1 thick'), circ([110, 52], 30, 'l4 p4'), arrow([20, 44], [58, 44], 'l2', 7), arrow([20, 66], [52, 66], 'l2', 7), text([106, 178], 'gió nhẹ', { size: 15 }),
  ground(236, 430, 146), path('M322 146C322 116 334 96 364 84', 'l1 thick'), `<ellipse cx="386" cy="78" rx="34" ry="19" transform="rotate(14 386 78)" class="l4 p4"/>`, ...[34, 58, 82, 106].map((y) => arrow([240, y], [308, y], 'l2 thick', 11)), dot([402, 40], 'f4', 3), dot([420, 54], 'f4', 3), dot([416, 112], 'f4', 3), text([334, 178], 'gió bão', { size: 15 }));

/** A pendulum let go at A, lowest at O, highest again at B. */
export function pendulum(o: { b?: number; dash?: boolean } = {}): Svg {
  const c: P = [170, 14]; const L = 128; const at = (deg: number): P => [c[0] + L * Math.sin((deg * Math.PI) / 180), c[1] + L * Math.cos((deg * Math.PI) / 180)]; const b = o.b ?? 48; const [A, O, B] = [at(-48), at(0), at(b)];
  const arc = Array.from({ length: 25 }, (_, i) => at(-48 + ((48 + b) * i) / 24));
  return svg(340, 190, `Con lắc treo ở một điểm, được thả từ vị trí A bên trái, đi qua vị trí thấp nhất O rồi lên tới B bên phải${o.dash ? '; đường nét đứt cho biết độ cao ban đầu của A' : ''}`, seg([140, 14], [200, 14], 'l1 thick'), poly(arc, 'soft dash', false), ...(o.dash ? [seg([A[0] - 30, A[1]], [310, A[1]], 'l5 dash')] : []), seg(c, A, 'l1'), seg(c, O, 'soft'), seg(c, B, 'soft'), circ(A, 12, 'l1 p5'), circ(O, 12, 'l1 f0'), circ(B, 12, 'l1 f0'), text([A[0] - 22, A[1] + 20], 'A', { size: 16 }), text([O[0], O[1] + 32], 'O', { size: 16 }), text([B[0] + 22, B[1] + 20], 'B', { size: 16 }));
}
/** A ball let go from a height, each jump lower than the one before. */
export const bounce: Svg = (() => {
  const G = 150; const hs = [112, 80, 56, 38]; let x = 40; const pts: P[] = []; const tops: P[] = [];
  hs.forEach((h, i) => { const w = 9 * Math.sqrt(h); for (let k = i ? -20 : 0; k <= 20; k++) pts.push([x + (i ? w : 0) + (k / 20) * w, G - 10 - h * (1 - (k / 20) ** 2)]); tops.push([x + (i ? w : 0), G - 10 - h]); x += i ? 2 * w : w; });
  return svg(516, 186, 'Quả bóng được thả rơi, sau mỗi lần chạm đất lại nảy lên thấp hơn lần trước', ground(10, 506, G), seg([20, tops[0][1]], [486, tops[0][1]], 'l5 dash'), text([482, tops[0][1] - 8], 'độ cao ban đầu', { size: 14, at: 'end', cls: 't5' }), poly(pts, 'soft dash', false), ...tops.map((p) => circ(p, 10, 'l1 p3')), ...tops.map((p, i) => text([p[0], G + 26], String(i + 1), { size: 14 })));
})();
/** A curved track: let go at A, through the lowest place B, up to C on the other side. */
export const track: Svg = svg(400, 190, 'Máng cong: viên bi ở A trên cao bên trái, B là chỗ thấp nhất, C ở bên phải, thấp hơn A', path('M40 40C80 150 130 158 200 158C270 158 300 130 330 84', 'l1 thick'), circ([52, 44], 10, 'l1 p5'), circ([200, 146], 10, 'l1 f0'), circ([316, 86], 10, 'l1 f0'), text([24, 40], 'A', { size: 16 }), text([200, 128], 'B', { size: 16 }), text([350, 82], 'C', { size: 16 }), seg([62, 44], [370, 44], 'l5 dash'), ground(20, 380, 172));

/** Boxes joined with arrows; "?" is drawn as an empty box to be found. */
export function chain(items: string[], under: string[] = []): Svg {
  const w = items.map((t) => (t === '?' ? 56 : Math.max(56, t.length * 8.2 + 20))); const gap = 38; const W = w.reduce((a, b) => a + b, 0) + gap * (items.length - 1) + 12; let x = 6; const H = under.length ? 82 : 56; const out: string[] = [];
  items.forEach((t, i) => { out.push(rect(x, 8, w[i], 40, t === '?' ? 'l3 dash p3' : 'l2 p2', 7), text([x + w[i] / 2, 34], t, { size: 15, cls: t === '?' ? 't3' : 't1' })); if (under[i]) out.push(text([x + w[i] / 2, 70], under[i], { size: 13 })); if (i < items.length - 1) out.push(arrow([x + w[i] + 4, 28], [x + w[i] + gap - 4, 28], 'l1', 9)); x += w[i] + gap; });
  return svg(Math.round(W), H, `Sơ đồ: ${items.map((t) => (t === '?' ? 'ô chưa biết' : t)).join(', rồi đến ')}`, ...out);
}
/** One stream splits into a useful part going on and a wasted part turning down; widths follow the numbers. */
export function flow(o: { total: number; useful: number; from: string; good: string; bad: string; unit?: string; hide?: 'good' | 'bad' | 'total' }): Svg {
  const u = o.unit ?? 'J'; const T = 84; const g = Math.max(9, (o.useful / o.total) * T); const b = T - g; const y = 44; const say = (v: number, k: string) => `${o.hide === k ? '?' : vn(v)} ${u}`;
  const x1 = 210; const right = 330; const down = y + T + 34; const bx = x1 + 22;
  const good = `M20 ${y}H${right}V${y - 8}L${right + 22} ${y + g / 2}L${right} ${y + g + 8}V${y + g}H20Z`; const bad = `M20 ${y + g}H${x1 + b * 0.2}Q${bx + b} ${y + g} ${bx + b} ${y + g + Math.max(b, 14)}V${down}H${bx + b + 8}L${bx + b / 2} ${down + 20}L${bx - 8} ${down}H${bx}V${y + T}H20Z`;
  return svg(490, down + 48, `Sơ đồ dòng năng lượng: ${o.from} ${say(o.total, 'total')} chia thành ${o.good} ${say(o.useful, 'good')} và ${o.bad} ${say(o.total - o.useful, 'bad')}`, path(good, 'l4 p4'), path(bad, 'l5 p5'), text([24, 20], o.from, { size: 14, at: 'start' }), text([24, 37], say(o.total, 'total'), { size: 14, at: 'start', cls: 't2' }), text([right + 28, y + g / 2 - 4], o.good, { size: 14, at: 'start' }), text([right + 28, y + g / 2 + 14], say(o.useful, 'good'), { size: 14, at: 'start', cls: 't4' }), text([bx + b / 2, down + 38], `${o.bad}: ${say(o.total - o.useful, 'bad')}`, { size: 14, cls: 't5' }));
}

/* ---------- small pictures, 170 x 126 ---------- */
const small = (alt: string, ...b: string[]) => svg(170, 126, alt, ...b);
const spring = (x0: number, x1: number, y: number, h = 13) => { const p: P[] = [[x0, y]]; const k = 12; for (let i = 0; i < k; i++) p.push([x0 + ((i + 0.5) / k) * (x1 - x0), y + (i % 2 ? h : -h)]); p.push([x1, y]); return poly(p, 'l1', false); };
const cloud = (x: number, y: number) => place(x, y, path('M-22 8a10 10 0 0 1 4 -19a13 13 0 0 1 24 -2a11 11 0 0 1 14 21Z', 'soft fs'));
export const pics = {
  bow: small('Một chiếc cung đang giương, dây cung bị kéo căng, mũi tên chưa bay', path('M92 12Q136 62 92 112', 'l1 thick'), poly([[92, 12], [36, 62], [92, 112]], 'l2', false), arrow([36, 62], [152, 62], 'l5', 10)),
  spring: small('Một lò xo bị ép giữa tường và một khối gỗ đang được giữ yên', rect(8, 26, 12, 74, 'l1 fs'), spring(20, 84, 74), rect(84, 52, 46, 44, 'l1 p5', 3), arrow([164, 74], [134, 74], 'l3 thick', 10), ground(8, 166, 100)),
  pot: small('Một chậu hoa đứng yên trên lan can ở tầng cao', rect(8, 58, 74, 9, 'l1 fs'), path('M32 34H60L55 58H37Z', 'l1 p5'), path('M46 34V18M46 26Q34 24 32 14Q44 14 46 26M46 24Q58 22 60 12Q48 12 46 24', 'l4'), arrow([110, 64], [110, 104], 'soft', 7), arrow([110, 104], [110, 62], 'soft', 7), text([118, 88], 'cao', { size: 14, at: 'start' }), ground(8, 162, 108)),
  car: small('Một ô tô đang chạy trên đường', path('M42 84V66L62 62L78 44H114L132 64L148 68V84Z', 'l1 p2'), circ([68, 86], 11, 'l1 f0'), circ([124, 86], 11, 'l1 f0'), ...[54, 66, 78].map((y, i) => seg([8 + i * 4, y], [32, y], 'soft')), ground(8, 164, 98)),
  battery: small('Một viên pin', rect(38, 44, 84, 40, 'l1 p4', 4), rect(122, 55, 8, 18, 'l1 fs'), text([106, 70], '+', { size: 20 }), text([54, 70], '−', { size: 20 })),
  candle: small('Một ngọn nến đang cháy', rect(68, 58, 26, 52, 'l1 fs', 2), seg([81, 58], [81, 48]), path('M81 18Q98 40 81 50Q64 40 81 18Z', 'l5 p5'), ...[[-34, -4], [34, -4], [-28, -22], [28, -22]].map(([x, y]) => seg([81 + x * 0.7, 36 + y * 0.7], [81 + x, 36 + y], 'l5')), seg([46, 110], [116, 110], 'l1')),
  speaker: small('Một chiếc loa đang phát nhạc', rect(28, 22, 56, 88, 'l1 fs', 5), circ([56, 78], 20, 'l1 f0'), circ([56, 78], 7, 'l1 p2'), circ([56, 40], 9, 'l1 f0'), ...[16, 30, 44].map((r) => path(`M${92 + r * 0.5} ${66 - r}Q${92 + r * 1.3} 66 ${92 + r * 0.5} ${66 + r}`, 'l2'))),
  lamp: small('Một bóng đèn đang sáng', circ([85, 50], 25, 'l1 p5'), path('M74 72V88H96V72', 'l1 fs'), seg([76, 94], [94, 94], 'l1'), ...[180, 215, 250, 290, 325, 0].map((d) => { const a = (d * Math.PI) / 180; return seg([85 + 33 * Math.cos(a), 50 + 33 * Math.sin(a)], [85 + 45 * Math.cos(a), 50 + 45 * Math.sin(a)], 'l5'); })),
};
/** Four ways to make electricity; the same size so that they can stand as answers. */
export const plants = {
  sun: small('Các tấm pin mặt trời dưới ánh nắng', circ([134, 26], 13, 'l5 p5'), ...[0, 45, 90, 135, 180, 225, 270, 315].map((d) => { const a = (d * Math.PI) / 180; return seg([134 + 17 * Math.cos(a), 26 + 17 * Math.sin(a)], [134 + 23 * Math.cos(a), 26 + 23 * Math.sin(a)], 'l5'); }), ...[14, 82].map((x) => path(`M${x} 96L${x + 20} 58H${x + 66}L${x + 46} 96Z`, 'l2 p2') + seg([x + 23, 96], [x + 43, 58], 'l2') + seg([x + 10, 77], [x + 56, 77], 'l2') + seg([x + 33, 96], [x + 33, 108], 'l1')), ground(8, 162, 108)),
  wind: small('Hai cột tua-bin gió ba cánh', ...[[54, 46, 1], [122, 58, 0.8]].map(([x, y, k]) => poly([[x - 3 * k, 108], [x - 1.5 * k, y], [x + 1.5 * k, y], [x + 3 * k, 108]], 'l1 fs') + [-90, 30, 150].map((d) => { const a = (d * Math.PI) / 180; const v: P = [Math.cos(a), Math.sin(a)]; const L = 36 * k; return poly([[x, y], [x + v[0] * 10 * k - v[1] * 4 * k, y + v[1] * 10 * k + v[0] * 4 * k], [x + v[0] * L, y + v[1] * L]], 'l1 p2'); }).join('') + dot([x, y], 'f1', 3)), ground(8, 162, 108)),
  water: small('Đập thủy điện: nước từ hồ trên cao chảy xuống', path('M8 40H74V108H8Z', 'l2 p2'), poly([[74, 28], [90, 28], [112, 108], [74, 108]], 'l1 fs'), path('M62 92H118', 'l2 thick'), path('M108 92Q128 92 130 102H162V108H112Z', 'l2 p2'), arrow([30, 60], [30, 86], 'l2', 8), ground(8, 162, 109)),
  coal: small('Nhà máy nhiệt điện đốt than, ống khói nhả khói, bên cạnh là đống than', cloud(66, 20), cloud(106, 26), path('M50 108L56 38H72L78 108Z', 'l1 fs'), rect(78, 70, 48, 38, 'l1 p5'), rect(88, 80, 10, 10, 'l1 f0'), rect(106, 80, 10, 10, 'l1 f0'), path('M8 108L22 88L30 94L44 108Z', 'l1 metal'), text([24, 82], 'than', { size: 13 }), ground(8, 162, 108)),
};
