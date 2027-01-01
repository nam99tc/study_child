/** Figures for L9.6 and L9.7: energy cycle, power stations, tables, energy label, Earth's crust, lime kiln, coal and oil in the ground, carbon cycle, trend charts. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, poly, rect, seg, svg, text, type P } from './base';

const vn = (x: number) => { const [a, b] = String(Math.round(x * 100) / 100).split('.'); return (a.length > 4 ? a.replace(/\B(?=(\d{3})+$)/g, ' ') : a).replace('-', '−') + (b ? `,${b}` : ''); };
/** Coal and oil stay black in the dark look too. */
const black = (s: string) => s.replace(/ class="[^"]*"/, ' style="fill:#0d0f14;stroke:#7a808c"');
const ground = (x0: number, x1: number, y: number) => seg([x0, y], [x1, y], 'l1') + Array.from({ length: Math.floor((x1 - x0) / 14) }, (_, i) => seg([x0 + 10 + i * 14, y + 1], [x0 + 3 + i * 14, y + 8], 'soft')).join('');
const sun = (x: number, y: number, r = 20) => circ([x, y], r, 'l5 p5') + Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return seg([x + (r + 5) * Math.cos(a), y + (r + 5) * Math.sin(a)], [x + (r + 13) * Math.cos(a), y + (r + 13) * Math.sin(a)], 'l5'); }).join('');
const cloud = (x: number, y: number, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${path('M-30 10a13 13 0 0 1 5 -25a17 17 0 0 1 32 -3a15 15 0 0 1 19 28Z', 'soft fs')}</g>`;
const tree = (x: number, y: number, k = 1) => seg([x, y], [x, y - 24 * k], 'l1 thick') + circ([x, y - 36 * k], 16 * k, 'l4 p4');
const mill = (x: number, y: number, k = 1) => poly([[x - 3 * k, y], [x - 1.5 * k, y - 62 * k], [x + 1.5 * k, y - 62 * k], [x + 3 * k, y]], 'l1 fs') + [-90, 30, 150].map((d) => { const a = (d * Math.PI) / 180; const L = 32 * k; return seg([x, y - 62 * k], [x + L * Math.cos(a), y - 62 * k + L * Math.sin(a)], 'l2 thick'); }).join('') + dot([x, y - 62 * k], 'f1', 3);

/** Sun, wind, water cycle, plants, coal in one landscape. Pass numbers to ask for the names. */
export function cycle(o: { names?: [string, string, string, string, string] } = {}): Svg {
  const [wind, rain, bio, coal, vapour] = o.names ?? ['gió', 'mưa, sông', 'cây cối', 'than, dầu, khí', 'nước bốc hơi'];
  return svg(520, 320, 'Mặt Trời chiếu xuống mặt đất và biển: nước biển bốc hơi thành mây, mưa rơi xuống núi và chảy về hồ; gió làm quay tua-bin; cây xanh lớn lên; dưới lòng đất có vỉa than, dầu, khí',
    poly([[0, 222], [150, 222], [214, 128], [246, 96], [284, 140], [306, 196], [340, 222], [360, 240], [520, 240], [520, 320], [0, 320]], 'p5'), poly([[348, 232], [520, 232], [520, 290], [392, 290]], 'p2'), seg([348, 232], [520, 232], 'l2'),
    path('M0 222H150L214 128L246 96L284 140L306 196L340 222L392 290H520', 'l1'), black(rect(26, 262, 176, 20)), sun(58, 58, 24), arrow([90, 78], [128, 104], 'l5', 8), arrow([72, 98], [84, 140], 'l5', 8),
    tree(48, 222), tree(88, 222, 0.8), tree(124, 222, 1.05), cloud(256, 42, 1.25), ...[238, 254, 270].map((x) => seg([x, 58], [x - 5, 76], 'l2')), path('M250 104Q268 140 288 168T344 228', 'l2 thick'), mill(330, 220, 1.05),
    ...[430, 456, 482].map((x) => arrow([x, 224], [x - 8, 140], 'l2 dash', 8)), arrow([400, 60], [312, 46], 'soft', 8), ...[176, 190].map((y) => arrow([412, y], [368, y], 'l7', 7)),
    text([400, 166], wind, { size: 15, cls: 't7', at: 'middle' }), text([224, 84], rain, { size: 15, cls: 't2', at: 'end' }), text([88, 158], bio, { size: 15, cls: 't4' }), text([114, 304], coal, { size: 15 }), text([452, 124], vapour, { size: 15, cls: 't2' }), text([100, 36], 'Mặt Trời', { size: 15, at: 'start', cls: 't5' }));
}

const small = (alt: string, ...b: string[]) => svg(170, 126, alt, ...b);
/** More power stations, the same size as `plants` in ly6nl. */
export const more = {
  wave: small('Phao nổi nhấp nhô theo sóng biển, nối dây xuống đáy biển', path('M6 60q13 -14 26 0t26 0t26 0t26 0t26 0t28 0V112H6Z', 'l2 p2'), rect(68, 36, 34, 26, 'l1 p5', 5), seg([85, 36], [85, 20], 'l1'), dot([85, 18], 'f3', 3.5), seg([85, 62], [85, 110], 'l1 dash'), arrow([124, 48], [124, 26], 'l3', 7), arrow([124, 26], [124, 50], 'l3', 7), ground(6, 164, 112)),
  geo: small('Nhà máy địa nhiệt: nước nóng và hơi từ lòng đất đi lên theo ống làm quay tua-bin', rect(56, 28, 66, 34, 'l1 p5', 3), circ([89, 45], 10, 'l1 f0'), seg([82, 38], [96, 52]), seg([96, 38], [82, 52]), ground(6, 164, 62), seg([72, 62], [72, 104], 'l3 thick'), seg([106, 62], [106, 104], 'l2 thick'), arrow([72, 100], [72, 72], 'l3 thick', 9), arrow([106, 74], [106, 100], 'l2 thick', 9), path('M8 108q20 -10 40 0t40 0t40 0t34 0V122H8Z', 'l3 p3')),
  tide: small('Đập thủy triều: mực nước biển bên trái cao hơn bên phải, phía trên có Mặt Trăng', path('M144 12a12 12 0 1 0 8 20a14 14 0 0 1 -8 -20Z', 'l5 p5'), rect(6, 52, 70, 58, 'p2'), rect(98, 82, 66, 28, 'p2'), seg([6, 52], [76, 52], 'l2'), seg([98, 82], [164, 82], 'l2'), rect(76, 40, 22, 70, 'l1 fs'), arrow([58, 98], [118, 98], 'l2 thick', 9), ground(6, 164, 110)),
};

/** A table as a picture, for data that go with a question. */
export function sheet(rows: string[][], widths: number[], alt: string): Svg {
  const H = 30; const W = widths.reduce((a, b) => a + b, 0) + 4; const out: string[] = [rect(2, 2, W - 4, H, 'fs')];
  rows.forEach((row, i) => { let x = 2; row.forEach((c, j) => { out.push(text(j ? [x + widths[j] / 2, 2 + i * H + 20] : [x + 8, 2 + i * H + 20], c, { size: 14, at: j ? 'middle' : 'start', cls: i && j ? 't2' : 't1' })); x += widths[j]; }); });
  for (let i = 0; i <= rows.length; i++) out.push(seg([2, 2 + i * H], [W - 2, 2 + i * H], 'soft'));
  let x = 2; for (const w of [0, ...widths]) { x += w; out.push(seg([x, 2], [x, 2 + rows.length * H], 'soft')); }
  return svg(W, rows.length * H + 4, alt, ...out);
}
/** An imagined comparison label: a name, one to five stars, energy in a year. */
export function label(name: string, stars: number, kwh: number): Svg {
  const star = (x: number, y: number, on: boolean) => poly(Array.from({ length: 10 }, (_, i): P => { const a = (i * Math.PI) / 5 - Math.PI / 2; const r = i % 2 ? 5 : 12; return [x + r * Math.cos(a), y + r * Math.sin(a)]; }), on ? 'l5 f5' : 'soft f0');
  return svg(210, 150, `Nhãn năng lượng của ${name}: ${stars} sao, mỗi năm dùng ${kwh} kWh`, rect(3, 3, 204, 144, 'l1 f0', 8), rect(3, 3, 204, 34, 'l1 p4', 8), text([105, 26], 'NHÃN NĂNG LƯỢNG', { size: 14 }), text([105, 60], name, { size: 16 }), ...[0, 1, 2, 3, 4].map((i) => star(45 + i * 30, 86, i < stars)), text([105, 130], `${vn(kwh)} kWh/năm`, { size: 17, cls: 't2' }));
}

/** A line with marked points over equal steps; the scale need not start at 0. */
export function trend(o: { x: string[]; v: number[]; lo: number; hi: number; step: number; unit: string; alt: string; values?: boolean; cls?: number }): Svg {
  const [W, H, l, r, t, b] = [480, 270, 56, 30, 36, 36]; const c = o.cls ?? 2; const X = (i: number) => l + 20 + (i * (W - l - r - 40)) / (o.x.length - 1); const Y = (v: number) => H - b - ((v - o.lo) / (o.hi - o.lo)) * (H - t - b); const out: string[] = [];
  for (let k = 0; o.lo + k * o.step <= o.hi + 1e-9; k++) { const v = o.lo + k * o.step; out.push(seg([l, Y(v)], [W - r, Y(v)], 'grid'), text([l - 7, Y(v) + 4], vn(v), { size: 13, at: 'end', cls: 'ts' })); }
  out.push(seg([l, H - b], [W - r, H - b]), seg([l, t - 8], [l, H - b])); o.x.forEach((s, i) => out.push(text([X(i), H - b + 20], s, { size: 13 })));
  out.push(text([6, 16], o.unit, { size: 13, at: 'start' }), poly(o.v.map((v, i): P => [X(i), Y(v)]), `l${c} thick`, false)); o.v.forEach((v, i) => { out.push(dot([X(i), Y(v)], `f${c}`, 4)); if (o.values !== false) out.push(text([X(i), Y(v) - 11], vn(v), { size: 13, cls: `t${c}` })); });
  return svg(W, H, o.alt, ...out);
}

/** A kiln seen in section. Numbers 1 to 4 or names. */
export function kiln(names: [string, string, string, string] = ['đá vôi', 'nhiên liệu cháy', 'vôi sống CaO', 'khí CO₂']): Svg {
  const rock = (x: number, y: number, cls: string) => poly([[x - 9, y + 3], [x - 4, y - 7], [x + 6, y - 6], [x + 10, y + 3], [x + 1, y + 8]], cls);
  return svg(440, 290, 'Mặt cắt lò nung vôi: đá vôi được đổ vào từ trên, lửa ở giữa thân lò, vôi sống lấy ra ở đáy, khí thoát ra ở đỉnh',
    path('M176 62L160 100V222L186 258H254L280 222V100L264 62Z', 'l1 thick fs'), ...[[190, 92], [214, 86], [240, 92], [202, 112], [228, 114], [252, 112], [184, 130], [216, 136], [246, 134]].map(([x, y]) => rock(x, y, 'l1 p2')),
    ...[178, 206, 234, 260].map((x) => path(`M${x} 186q-13 -14 0 -34q13 20 0 34`, 'l3 p5')), ...[[190, 206], [218, 202], [246, 208], [204, 228], [234, 230]].map(([x, y]) => rock(x, y, 'l1 f0')),
    path('M112 28C150 22 188 34 198 74', 'l1 dash'), arrow([194, 62], [199, 78], 'l1', 9), text([104, 33], names[0], { size: 16, at: 'end' }), arrow([110, 170], [156, 170], 'l3 thick', 10), text([104, 175], names[1].split(' ').slice(0, 2).join(' '), { size: 16, at: 'end', cls: 't3' }), text([104, 194], names[1].split(' ').slice(2).join(' '), { size: 16, at: 'end', cls: 't3' }),
    arrow([220, 258], [220, 282], 'l1 thick', 10), text([234, 281], names[2], { size: 16, at: 'start' }), arrow([242, 62], [262, 22], 'l5 thick', 10), text([272, 28], names[3], { size: 16, at: 'start', cls: 't5' }));
}
/** Limestone, quicklime, slaked lime and back. */
export function limes(names: [string, string, string] = ['CaCO₃', 'CaO', 'Ca(OH)₂'], under: [string, string, string] = ['đá vôi', 'vôi sống', 'vôi tôi']): Svg {
  const at: P[] = [[220, 36], [370, 180], [70, 180]]; const box = ([x, y]: P, a: string, b: string) => rect(x - 58, y - 28, 116, 58, 'l2 p2', 8) + text([x, y - 3], a, { size: 18 }) + text([x, y + 19], b, { size: 14, cls: 't2' });
  return svg(440, 218, 'Vòng biến đổi: đá vôi nung thành vôi sống, vôi sống gặp nước thành vôi tôi, vôi tôi gặp khí carbon dioxide trở lại thành calcium carbonate', ...at.map((p, i) => box(p, names[i], under[i])), arrow([282, 58], [348, 146], 'l3 thick', 11), arrow([308, 180], [134, 180], 'l3 thick', 11), arrow([92, 146], [158, 58], 'l3 thick', 11), text([328, 92], 'nung nóng', { size: 15, at: 'start', cls: 't3' }), text([220, 170], '+ nước', { size: 15, cls: 't3' }), text([112, 92], '+ CO₂', { size: 15, at: 'end', cls: 't3' }));
}

/** Coal in three times. */
export const coalAges: Svg = svg(520, 206, 'Ba giai đoạn hình thành than: rừng cây đầm lầy; cây chết bị bùn cát vùi lấp; sau hàng triệu năm thành vỉa than', ...[0, 1, 2].map((k) => {
  const x = 6 + k * 172; const body = k === 0 ? rect(x, 110, 164, 40, 'p2') + [26, 62, 100, 138].map((d, i) => seg([x + d, 126], [x + d, 58 + (i % 2) * 14], 'l1 thick') + circ([x + d, 50 + (i % 2) * 14], 19, 'l4 p4')).join('') + seg([x + 40, 140], [x + 92, 134], 'l1 thick')
    : k === 1 ? rect(x, 40, 164, 26, 'p2') + rect(x, 66, 164, 40, 'p5') + rect(x, 106, 164, 44, 'fs') + [[14, 122, 70, 116], [60, 138, 128, 130], [96, 114, 154, 124], [20, 144, 58, 138]].map(([a, b, c, d]) => seg([x + a, b], [x + c, d], 'l4 thick')).join('') + [40, 84, 126].map((d) => arrow([x + d, 72], [x + d, 98], 'l3', 7)).join('')
      : rect(x, 34, 164, 24, 'p4') + rect(x, 58, 164, 28, 'p5') + rect(x, 86, 164, 22, 'fs') + black(rect(x, 108, 164, 24)) + rect(x, 132, 164, 18, 'p5') + [56, 110].map((d) => arrow([x + d, 62], [x + d, 102], 'l3', 7)).join('');
  return body + rect(x, 24, 164, 126, 'l1') + text([x + 82, 172], ['(1) rừng đầm lầy', '(2) bị bùn cát vùi', '(3) vỉa than'][k], { size: 15 }) + text([x + 82, 194], ['cây lấy CO₂ lớn lên', 'thiếu oxygen, bị nén', 'sau hàng triệu năm'][k], { size: 14, cls: 't2' });
}));
/** Gas over oil over water under a dome of rock that lets nothing through. */
export function trap(names: [string, string, string] = ['khí thiên nhiên', 'dầu mỏ', 'nước']): Svg {
  const dome = (y: number, h: number) => `M20 ${y}Q220 ${y - h} 420 ${y}`;
  return svg(440, 262, 'Mặt cắt một mỏ dầu khí: dưới lớp đá chắn hình vòm lần lượt là khí, dầu, nước; giếng khoan đi từ mặt đất xuống', rect(20, 44, 400, 200, 'p5'), path(`${dome(190, 170)}V244H20Z`, 'p2'), black(path('M61.6 160Q220 50 378.4 160Z')), path('M125 126Q220 84 315 126Z', 'p3'), path(dome(190, 170), 'l1 fat'), rect(20, 44, 400, 200, 'l1'),
    poly([[208, 44], [218, 8], [222, 8], [232, 44]], 'l1 f0'), seg([220, 44], [220, 114], 'l1 thick'), path('M225 118h58V214h12', 'soft'), text([400, 72], 'lớp đá chắn', { size: 14, at: 'end' }), seg([330, 78], [318, 124], 'soft'), text([302, 218], names[0], { size: 15, at: 'start', cls: 't3' }), text([220, 148], names[1]).replace(/ class="[^"]*"/, ' style="fill:#fff"'), text([110, 206], names[2], { size: 16, cls: 't2' }));
}

/** A material from the mine to the waste, with the way back. */
export const life: Svg = (() => {
  const names = ['Khai thác', 'Sản xuất', 'Sử dụng', 'Bãi rác'];
  return svg(520, 150, 'Vòng đời vật liệu: khai thác, sản xuất, sử dụng rồi ra bãi rác; mũi tên tái chế đi từ sử dụng quay lại sản xuất', ...names.map((t, i) => rect(6 + i * 134, 76, 104, 44, i === 3 ? 'l3 p3' : 'l2 p2', 8) + text([58 + i * 134, 103], t, { size: 15 })), ...[0, 1, 2].map((i) => arrow([114 + i * 134, 98], [136 + i * 134, 98], i === 2 ? 'l3 dash' : 'l1', 8)), path('M326 72C322 24 196 24 192 66', 'l4 thick'), arrow([193, 56], [192, 73], 'l4 thick', 11), text([259, 26], 'tái chế', { size: 16, cls: 't4' }));
})();

export const FLOWS = ['Quang hợp', 'Hô hấp của cây', 'Động vật ăn cây', 'Hô hấp của động vật', 'Xác và chất thải vào đất', 'Vi sinh vật phân giải', 'Hình thành than, dầu, khí', 'Đốt nhiên liệu'] as const;
/** Carbon cycle. `tags[i]` is written on arrow i of FLOWS. */
export function carbon(tags: string[] = FLOWS.map((_, i) => `(${i + 1})`)): Svg {
  const box = (x: number, y: number, w: number, a: string, b: string, cls: string) => rect(x, y, w, 50, cls, 8) + text([x + w / 2, b ? y + 22 : y + 31], a, { size: 15 }) + (b ? text([x + w / 2, y + 41], b, { size: 14 }) : ''); const o = { size: 16, cls: 't3' };
  return svg(540, 330, 'Chu trình carbon: carbon dioxide trong khí quyển vào cây xanh, sang động vật, vào đất; từ cây, động vật, đất trở về khí quyển; một phần thành than, dầu, khí rồi bị đốt',
    rect(8, 8, 524, 40, 'l2 p2', 8), text([270, 34], 'CO₂ trong khí quyển', { size: 17 }), box(8, 158, 104, 'Cây xanh', '', 'l4 p4'), box(154, 158, 104, 'Động vật,', 'con người', 'l5 p5'), box(300, 158, 104, 'Vi sinh vật', 'trong đất', 'l1 fs'), box(286, 270, 132, 'Than, dầu, khí', 'trong lòng đất', 'l1 fs'), box(440, 158, 92, 'Xe cộ,', 'nhà máy', 'l3 p3'),
    arrow([36, 50], [36, 154], 'l4 thick', 10), arrow([84, 156], [84, 52], 'l2 thick', 10), arrow([114, 183], [150, 183], 'l1 thick', 9), arrow([206, 156], [206, 52], 'l2 thick', 10), arrow([260, 183], [296, 183], 'l1 thick', 9), path('M60 210V240H338', 'l1 thick'), arrow([338, 240], [338, 212], 'l1 thick', 9), arrow([352, 156], [352, 52], 'l2 thick', 10), arrow([384, 212], [384, 266], 'l1 thick dash', 9), path('M420 295H486V230', 'l3 thick'), arrow([486, 232], [486, 212], 'l3 thick', 9), arrow([486, 156], [486, 52], 'l3 thick', 10),
    text([20, 108], tags[0], o), text([102, 108], tags[1], o), text([132, 172], tags[2], o), text([226, 108], tags[3], o), text([278, 172], tags[4], o), text([190, 262], tags[4], o), text([372, 108], tags[5], o), text([404, 244], tags[6], o), text([506, 108], tags[7], o));
}
