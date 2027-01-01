/** Figures for people and evolution, class 9 (S9.4, S9.5). */
import type { Svg } from '../types';
import { arrow, circ, path, poly, rect, seg, svg, text, type P } from './base';

/** Columns from data; `from` is where the upright axis starts, `line` a dashed level with its name. */
export function bars(l: [string, number][], o: { max: number; from?: number; step: number; unit: string; line?: [number, string]; w?: number }): Svg {
  const [w, h, from] = [o.w ?? 420, 250, o.from ?? 0]; const Y = (v: number) => h - 34 - ((v - from) / (o.max - from)) * (h - 74); const gap = (w - 56) / l.length; const out: string[] = [];
  for (let v = from; v <= o.max + 1e-9; v += o.step) out.push(seg([46, Y(v)], [w - 6, Y(v)], 'grid'), text([41, Y(v) + 4], String(v), { size: 13, at: 'end' }));
  l.forEach(([name, v], i) => { const x = 50 + gap * (i + 0.5); const b = Math.min(48, gap * 0.6); out.push(rect(x - b / 2, Y(v), b, Y(from) - Y(v), 'l2 p2'), text([x, Y(v) - 7], String(v).replace('.', ','), { size: 14 }), text([x, h - 14], name, { size: 13 })); });
  if (o.line) out.push(seg([46, Y(o.line[0])], [w - 6, Y(o.line[0])], 'l3 dash'), text([w - 8, 30], o.line[1], { size: 13, at: 'end', cls: 't3' }));
  return svg(w, h, `Biểu đồ cột (${o.unit}): ${l.map(([a, v]) => `${a}: ${v}`).join('; ')}`, text([6, 14], o.unit, { size: 13, at: 'start' }), ...out, seg([46, Y(from)], [w - 6, Y(from)]));
}

/* ---------- selection ---------- */
const SPOTS: P[] = [[22, 24], [50, 18], [78, 26], [106, 20], [18, 52], [46, 48], [74, 54], [102, 48], [26, 80], [54, 78], [82, 82], [110, 76]];
/** Twelve bacteria at most: open circles, and filled triangles for the ones the drug does not kill. */
const dish = (x: number, y: number, open: number, full: number) => { const order = [5, 0, 7, 9, 2, 10, 4, 3, 8, 1, 11, 6]; return rect(x, y, 128, 102, 'soft', 12) + order.slice(0, open + full).map((k, i) => { const [a, b] = [x + SPOTS[k][0], y + SPOTS[k][1]]; return i < full ? poly([[a, b - 9], [a + 9, b + 7], [a - 9, b + 7]], 'l3 f3') : circ([a, b], 8, 'l2 f0'); }).join(''); };
/** Dishes side by side, with names below and arrows between them if `flow`. */
export function dishes(l: { name: string; open: number; full: number }[], o: { flow?: boolean; alt: string }): Svg {
  const w = l.length * 128 + (l.length - 1) * 26 + 8; return svg(w, 132, o.alt, ...l.map((d, i) => dish(4 + i * 154, 4, d.open, d.full) + text([68 + i * 154, 126], d.name, { size: 15 })), ...(o.flow ? l.slice(1).map((_, i) => arrow([135 + i * 154, 55], [155 + i * 154, 55], 'l1', 7)) : []));
}
/** Peppered moths; fixed colours, because light and dark are what the picture is about. */
const moth = (x: number, y: number, dark: boolean) => { const [f, s] = dark ? ['#2f2b2a', '#0f0e0e'] : ['#e9e4d8', '#6f695e']; const st = `style="fill:${f};stroke:${s};stroke-width:1.3"`; return `<path d="M${x} ${y - 8}L${x - 30} ${y + 8}Q${x - 18} ${y + 18} ${x} ${y + 8}Q${x + 18} ${y + 18} ${x + 30} ${y + 8}Z" ${st}/><ellipse cx="${x}" cy="${y + 1}" rx="4" ry="12" ${st}/>` + (dark ? '' : ([[-17, 7], [-10, 3], [10, 3], [17, 7], [-12, 11], [12, 11]] as P[]).map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="1.3" style="fill:#4d483f;stroke:none"/>`).join('')); };
export const moths: Svg = svg(420, 176, 'Bên trái: thân cây sáng màu, bướm sáng khó thấy, bướm sẫm nổi rõ. Bên phải: thân cây phủ bụi than đen, bướm sẫm khó thấy, bướm sáng nổi rõ', ...[false, true].map((dark, k) => { const x = 10 + k * 210; const [bark, spot] = dark ? ['#45403d', '#36322f'] : ['#d9d3c3', '#bdb6a3']; return `<rect x="${x}" y="6" width="190" height="140" rx="6" style="fill:${bark};stroke:none"/>` + Array.from({ length: 16 }, (_, i) => `<ellipse cx="${x + 14 + ((i * 47) % 166)}" cy="${18 + ((i * 31) % 116)}" rx="${7 + (i % 3) * 3}" ry="${3 + (i % 2) * 2}" style="fill:${spot};stroke:none"/>`).join('') + moth(x + 55, 72, false) + moth(x + 135, 72, true) + text([x + 95, 166], dark ? 'Thân cây phủ bụi than' : 'Thân cây có địa y sáng màu', { size: 14 }); }));

/* ---------- giraffes ---------- */
const giraffe = (x: number, y: number, neck: number, cls = 'l5', fill = 'p5') => { const top: P = [x + 13 + neck * 0.22, y - 34 - neck]; return ([[-11, 0], [-5, 0], [7, 0], [13, 0]] as P[]).map(([a]) => seg([x + a, y - 22], [x + a, y], cls)).join('') + seg([x + 11, y - 32], top, `${cls} fat`) + `<ellipse cx="${x}" cy="${y - 27}" rx="17" ry="9" class="${cls} ${fill}"/>` + `<ellipse cx="${(top[0] + 6).toFixed(1)}" cy="${top[1].toFixed(1)}" rx="9" ry="4.5" class="${cls} ${fill}"/>` + seg([top[0] + 1, top[1] - 4], [top[0], top[1] - 10], cls); };
const herd = (name: string, l: (number | null)[][], under: string[], alt: string): Svg => svg(494, 158, alt, text([6, 16], name, { size: 15, at: 'start' }), ...l.map((g, k) => g.map((v, i) => { const x = 24 + k * 166 + i * 42; return v === null ? '' : v < 0 ? giraffe(x, 130, -v, 'soft dash', 'f0') : giraffe(x, 130, v); }).join('') + seg([6 + k * 166, 132], [148 + k * 166, 132], 'soft') + text([77 + k * 166, 151], under[k], { size: 13 })), ...[0, 1].map((k) => arrow([150 + k * 166, 112], [168 + k * 166, 112], 'l1', 7)));
export const lamarck: Svg = herd('Theo Lamarck', [[12, 12, 12], [28, 28, 28], [46, 46, 46]], ['cổ đều ngắn', 'vươn cổ, cổ dài ra', 'con cháu cổ dài'], 'Theo Lamarck: lúc đầu mọi con cổ ngắn, con nào cũng vươn cổ nên cổ dài ra, con cháu sinh ra cổ dài');
export const darwin: Svg = herd('Theo Darwin', [[12, 46, 28], [-12, 46, 28], [46, 46, 34]], ['có sẵn cổ dài, ngắn', 'cổ ngắn khó sống', 'cổ dài ngày càng nhiều'], 'Theo Darwin: trong đàn có sẵn con cổ dài, con cổ ngắn; con cổ ngắn thiếu thức ăn, chết nhiều; con cổ dài sinh sản nhiều nên ngày càng phổ biến');

/* ---------- one wild cabbage, many vegetables ---------- */
export const cabbage: Svg = (() => { const l: [string, string][] = [['lá', 'cải xoăn'], ['chồi ngọn', 'cải bắp'], ['chồi nách', 'cải Brussels'], ['thân', 'su hào'], ['cụm hoa', 'súp lơ']]; const x0 = 142; return svg(440, 232, `Từ mù tạc hoang dại, chọn lọc theo từng bộ phận: ${l.map(([a, b]) => `${a} cho ${b}`).join('; ')}`, rect(4, 92, 122, 46, 'l4 p4', 10), text([65, 111], 'mù tạc', { size: 15 }), text([65, 129], 'hoang dại', { size: 15 }), ...l.flatMap(([a, b], i) => { const y = 24 + i * 46; return [seg([126, 115], [x0 + 16, y]), arrow([x0 + 16, y], [300, y], 'l1', 8), text([x0 + 82, y - 6], a, { size: 14, cls: 't5' }), rect(302, y - 16, 132, 32, 'l2 p2', 8), text([368, y + 5], b, { size: 15 })]; })); })();

/* ---------- time ---------- */
/** An upright time line, oldest at the bottom; places are to scale, names are spread out and joined with a thin line. */
export const ages: Svg = (() => {
  const l: [number, string][] = [[0.0003, 'người hiện đại (0,3 triệu năm)'], [0.23, 'khủng long (230 triệu năm)'], [0.47, 'thực vật lên cạn (470 triệu năm)'], [0.54, 'động vật đa dạng (540 triệu năm)'], [1.2, 'sinh vật đa bào'], [1.8, 'sinh vật nhân thực'], [2.4, 'oxygen tích lũy trong khí quyển'], [3.5, 'sinh vật nhân sơ'], [4.6, 'Trái Đất hình thành']]; const Y = (t: number) => 34 + (t / 4.6) * 300; const at = [30, 54, 78, 102, 128, Y(1.8), Y(2.4), Y(3.5), Y(4.6)];
  return svg(420, 352, `Dòng thời gian: ${l.map(([t, s]) => `${s}${t >= 1 ? `, ${String(t).replace('.', ',')} tỉ năm trước` : ''}`).reverse().join('; ')}`, text([6, 14], 'tỉ năm trước', { size: 13, at: 'start' }), seg([52, Y(0)], [52, Y(4.6)], 'l1 thick'), ...[0, 1, 2, 3, 4].flatMap((t) => [seg([46, Y(t)], [58, Y(t)]), text([40, Y(t) + 5], String(t), { size: 14, at: 'end' })]), ...l.flatMap(([t, s], i) => [seg([52, Y(t)], [92, at[i]], 'soft'), circ([52, Y(t)], 4, 'l3 f3'), text([97, at[i] + 5], s, { size: 14, at: 'start' })]));
})();
/** Life spans of our relatives on one time axis (million years ago). */
export const humans: Svg = (() => {
  const X = (t: number) => 22 + ((7 - t) / 7) * 440; const l: [string, number, number, number, string][] = [['tinh tinh', 5.6, 0, 30, '4'], ['Australopithecus', 4.2, 2, 84, '5'], ['Homo habilis', 2.4, 1.4, 128, '5'], ['Homo erectus', 1.9, 0.1, 172, '5'], ['Homo neanderthalensis', 0.4, 0.04, 216, '6'], ['Homo sapiens', 0.3, 0, 260, '2']];
  const link = (a: P, b: P) => seg(a, [b[0], a[1]], 'soft dash') + seg([b[0], a[1]], b, 'soft dash');
  return svg(484, 318, 'Cây phát sinh loài người dạng giản lược. Tổ tiên chung tách thành nhánh tinh tinh và nhánh người. Nhánh người lần lượt có Australopithecus, Homo habilis, Homo erectus, rồi Homo neanderthalensis và Homo sapiens là hai nhánh. Chỉ tinh tinh và Homo sapiens còn sống đến nay', circ([X(6.6), 57], 6, 'l1 f1'), text([6, 82], 'tổ tiên chung', { size: 14, at: 'start' }), path(`M${X(6.6)} 57L${X(5.6).toFixed(1)} 30`, 'soft dash'), path(`M${X(6.6)} 57L${X(4.2).toFixed(1)} 84`, 'soft dash'),
    link([X(2.6), 84], [X(2.4), 128]), link([X(1.9), 128], [X(1.9), 172]), link([X(0.75), 172], [X(0.75), 238]), seg([X(0.75), 216], [X(0.4), 216], 'soft dash'), link([X(0.75), 238], [X(0.75), 260]), seg([X(0.75), 260], [X(0.3), 260], 'soft dash'),
    ...l.flatMap(([s, a, b, y, c]) => [rect(X(a), y - 6, Math.max(X(b) - X(a), 5), 12, `l${c} p${c}`, 4), b > 1 || a > 1 ? text([X(a) + (s === 'Homo erectus' ? 26 : 4), y - 11], s, { size: 14, at: 'start' }) : text([X(a) - 34, y + 5], s, { size: 14, at: 'end' })]), arrow([18, 290], [476, 290]), ...[7, 6, 5, 4, 3, 2, 1, 0].flatMap((t) => [seg([X(t), 286], [X(t), 294]), text([X(t), 309], t ? String(t) : 'nay', { size: 13 })]), text([22, 281], 'triệu năm trước', { size: 13, at: 'start' }));
})();
/** Cell swallowing a bacterium that stays and becomes a mitochondrion. */
export const swallow: Svg = (() => { const bug = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="8" class="l3 p3"/>` + path(`M${x - 9} ${y}Q${x - 5} ${y - 5} ${x - 1} ${y}T${x + 8} ${y}`, 'l3'); const cell = (x: number) => circ([x, 70], 46, 'l2 f0') + circ([x - 14, 62], 14, 'l2 p2'); return svg(470, 146, 'Bên trái: vi khuẩn hiếu khí ở ngoài tế bào lớn. Giữa: màng tế bào lõm vào, bao lấy vi khuẩn. Bên phải: vi khuẩn sống trong tế bào, có thêm một lớp màng, dần thành ti thể', cell(62), bug(124, 98), arrow([146, 70], [170, 70]), path('M271 95A46 46 0 1 1 278 58Q250 66 252 80Q256 98 271 95', 'l2 f0'), circ([219, 60], 14, 'l2 p2'), bug(272, 78), arrow([300, 70], [326, 70]), cell(386), `<ellipse cx="395" cy="92" rx="21" ry="13" class="l2"/>`, bug(395, 92), text([62, 137], 'vi khuẩn hiếu khí', { size: 14 }), text([234, 137], 'bị bao lấy', { size: 14 }), text([386, 137], 'thành ti thể', { size: 14 })); })();

/* ---------- branching trees ---------- */
export type Twig = string | [Twig, Twig];
export const leaves = (t: Twig): string[] => (typeof t === 'string' ? [t] : [...leaves(t[0]), ...leaves(t[1])]);
/** Tree lying on its side: old on the left, living species on the right; forks numbered from the oldest. */
export function twigs(t: Twig): { fig: Svg; forks: { no: number; both: string[] }[] } {
  const names = leaves(t); const row = (s: string) => 24 + names.indexOf(s) * 34; const h = names.length * 34 + 36; const X1 = 262; const out: string[] = []; const forks: { x: number; y: number; both: string[] }[] = [];
  const deep = (u: Twig): number => (typeof u === 'string' ? 0 : 1 + Math.max(deep(u[0]), deep(u[1]))); let extra = 0;
  const draw = (u: Twig, x0: number): number => { if (typeof u === 'string') { out.push(seg([x0, row(u)], [X1, row(u)], 'l2')); return row(u); } const x = Math.min(X1 - 34, X1 - deep(u) * 52 + (extra++ % 2) * 14); const [a, b] = [draw(u[0], x), draw(u[1], x)]; const y = (a + b) / 2; out.push(seg([x, a], [x, b], 'l2'), seg([x0, y], [x, y], 'l2')); forks.push({ x, y, both: leaves(u) }); return y; };
  draw(t, 10); forks.sort((a, b) => a.x - b.x || a.y - b.y); const fig = svg(350, h, `Cây phát sinh gồm ${names.join(', ')}. ${forks.map((f, i) => `Mốc ${i + 1} là tổ tiên chung của ${f.both.join(', ')}`).join('; ')}`, ...out, ...names.map((s) => text([X1 + 8, row(s) + 5], s, { size: 15, at: 'start' })), ...forks.map((f, i) => circ([f.x, f.y], 10, 'l1 f0') + text([f.x, f.y + 5], String(i + 1), { size: 14 })), arrow([10, h - 20], [X1, h - 20], 'soft', 7), text([10, h - 4], 'quá khứ', { size: 13, at: 'start' }), text([X1, h - 4], 'hiện nay', { size: 13, at: 'end' }));
  return { fig, forks: forks.map((f, i) => ({ no: i + 1, both: f.both })) };
}
