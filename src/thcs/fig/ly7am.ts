/** Figures for sound (physics, class 7): air layers, vibrating bodies, oscilloscope screens, echoes, noise. */
import type { Svg } from '../types';
import { arrow, circ, dot, path, plane, poly, rect, seg, svg, text, type P } from './base';
import { span } from './ly7td';

const loud = (x: number, y: number) => rect(x, y - 13, 12, 26, 'l1 fs', 2) + poly([[x + 12, y - 13], [x + 30, y - 28], [x + 30, y + 28], [x + 12, y + 13]], 'l1 p2');
/** A standing person seen from the side; (x, y) is under the feet, h the height. */
export const person = (x: number, y: number, h = 62, c = 2) => { const k = h / 62; return circ([x, y - 54 * k], 8 * k, `l${c} f0`) + seg([x, y - 46 * k], [x, y - 20 * k], `l${c} thick`) + poly([[x - 9 * k, y], [x, y - 20 * k], [x + 9 * k, y]], `l${c}`, false) + poly([[x - 11 * k, y - 26 * k], [x, y - 40 * k], [x + 11 * k, y - 26 * k]], `l${c}`, false); };

/** Particles of air in front of a loudspeaker, crowded and spread out in turn. `names`: what is written under the places. */
export function air(names: [string, string] = ['nén', 'dãn'], many = true): Svg {
  const [x0, wave, big] = [62, 92, 12]; const out: string[] = [];
  for (let c = 0; c <= 32; c++) { const u = c * 9.2; const x = x0 + u + big * Math.sin((2 * Math.PI * u) / wave); for (let k = 0; k < 7; k++) out.push(dot([x + ((c * 7 + k * 5) % 5) - 2, 22 + k * 13 + ((c * 3 + k * 7) % 7) - 3], 'f2', 2.2)); }
  const mark = (x: number, t: string) => seg([x, 112], [x, 122], 'l1') + text([x, 138], t, { size: 14, cls: 't3' });
  return svg(372, 146, `Loa phát âm làm các hạt không khí xếp thành những chỗ dày đặc xen kẽ những chỗ thưa. Chỗ dày ghi ${names[0]}, chỗ thưa ghi ${names[1]}`, loud(12, 61), ...out, ...(many ? [0, 1, 2] : [1]).map((i) => mark(x0 + wave * (i + 0.5), names[0]) + (i ? mark(x0 + wave * i, names[1]) : '')));
}
/** A bell under a glass jar joined to a pump; `left`: how much air is left, 0 to 1. */
export function jar(left = 1): Svg {
  const spots: P[] = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const p: P = [70 + i * 15 + ((j * 5) % 7), 40 + j * 14 + ((i * 3) % 5)]; if (Math.hypot(p[0] - 135, p[1] - 92) > 36 && p[0] > 64 && p[0] < 206 && (p[1] > 62 || Math.hypot(p[0] - 135, p[1] - 88) < 62)) spots.push(p); }
  const keep = spots.filter((_, i) => (i * 37) % 100 < left * 100);
  return svg(330, 200, `Chuông đang kêu treo trong bình thủy tinh kín nối với bơm hút khí, trong bình ${left > 0.6 ? 'còn đầy không khí' : left > 0.1 ? 'còn ít không khí' : 'gần như không còn không khí'}`,
    path('M58 168V92A77 68 0 0 1 212 92V168', 'l7 thick'), rect(40, 168, 190, 12, 'l1 fs', 2), ...keep.map((p) => dot(p, 'f2', 2.2)),
    seg([135, 26], [135, 66], 'l1'), path('M117 104C119 74 125 66 135 66S151 74 153 104Z', 'l5 p5'), seg([110, 104], [160, 104], 'l5'), dot([135, 111], 'f5', 5), path('M104 78A34 34 0 0 0 100 100M166 78A34 34 0 0 1 170 100', 'l5'),
    path('M196 180V190H262V166', 'l1'), rect(248, 118, 28, 48, 'l1 fs', 3), seg([262, 118], [262, 98], 'l1 thick'), seg([250, 98], [274, 98], 'l1 thick'), text([262, 88], 'Bơm hút khí', { size: 13 }), text([135, 16], 'Chuông', { size: 13, cls: 't5' }));
}
/** A steel ruler held on the edge of a table, its free end swinging. */
export function ruler(o: { swing?: number; free?: number; name?: boolean } = {}): Svg {
  const s = o.swing ?? 34; const f = o.free ?? 150; const y = 84; const bend = (d: number, cls: string) => path(`M120 ${y}Q${120 + f * 0.55} ${y} ${120 + f} ${y + d}`, cls);
  return svg(330, 150, `Thước thép bị ép một đầu lên mép bàn, đầu tự do dao động lên xuống quanh vị trí cân bằng`, rect(14, y + 4, 106, 14, 'l1 fs'), rect(24, y + 18, 10, 44, 'l1 fs'), rect(96, y - 18, 22, 18, 'l1 p5', 3), seg([44, y], [120, y], 'l2 thick'), bend(0, 'soft dash'), bend(-s, 'l2 thick'), bend(s, 'l2'),
    ...(o.name === false ? [] : [span([120 + f + 12, y - s], [120 + f + 12, y], 'l3'), seg([120 + f, y], [120 + f + 18, y], 'soft dash'), text([120 + f + 20, y - s / 2 + 5], 'A', { at: 'start', cls: 't3' }), text([120 + f - 40, y + s + 24], 'Vị trí thấp nhất', { size: 12, cls: 'ts' }), text([120 + f - 46, y - s - 10], 'Vị trí cao nhất', { size: 12, cls: 'ts' })]));
}
/** How far a vibrating point is from rest, against time. `cycles` fill the whole axis of `total` (ms). */
export function motion(o: { a: number; top: number; stepY: number; cycles: number; total: number; stepX: number; unit?: string; show?: boolean }): Svg {
  return plane({ x: [0, o.total], y: [-o.top, o.top], stepX: o.stepX, stepY: o.stepY, w: 360, h: o.top / o.stepY > 5 ? 310 : 260, nameX: 't (ms)', nameY: `Độ lệch (${o.unit ?? 'mm'})`, fns: [{ f: (t) => o.a * Math.sin((2 * Math.PI * o.cycles * t) / o.total), cls: 'l2' }], ...(o.show ? { segs: [{ a: [o.total / o.cycles / 4, 0] as P, b: [o.total / o.cycles / 4, o.a] as P, cls: 'l3 thick' }] } : {}), alt: `Đồ thị độ lệch của vật dao động theo thời gian, trục đứng mỗi vạch ${o.stepY} ${o.unit ?? 'mm'}` });
}
/** The screen of an oscilloscope, 10 squares wide and 6 high, with its settings written below. */
export function screen(o: { n: number; a: number; cell?: number; note?: string; cls?: string; second?: { n: number; a: number } }): Svg {
  const c = o.cell ?? 20; const [w, h] = [10 * c, 6 * c]; const curve = (n: number, a: number, cls: string) => poly(Array.from({ length: 301 }, (_, i): P => { const x = i / 30; return [8 + x * c, 8 + h / 2 - a * c * Math.sin((2 * Math.PI * n * x) / 10)]; }), cls, false);
  return svg(w + 16, h + 16 + (o.note ? 24 : 0), `Màn hình dao động kí${o.note ? `, ${o.note}` : ''}`, rect(8, 8, w, h, 'f0'), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => seg([8 + i * c, 8], [8 + i * c, 8 + h], 'grid')), ...[1, 2, 3, 4, 5].map((i) => seg([8, 8 + i * c], [8 + w, 8 + i * c], i === 3 ? 'soft' : 'grid')), rect(8, 8, w, h, 'l1', 3), curve(o.n, o.a, `${o.cls ?? 'l4'} thick`), ...(o.second ? [curve(o.second.n, o.second.a, 'l5')] : []), ...(o.note ? [text([8 + w / 2, h + 32], o.note, { size: 14 })] : []));
}
/** What people, and some animals, can hear. */
export const hearing = svg(380, 104, 'Trục tần số: dưới 20 Hz là hạ âm, từ 20 Hz đến 20 000 Hz là âm tai người nghe được, trên 20 000 Hz là siêu âm', rect(10, 30, 90, 30, 'l1 fs'), rect(100, 30, 170, 30, 'l1 p4'), rect(270, 30, 100, 30, 'l1 p6'), text([55, 50], 'Hạ âm', { size: 14 }), text([185, 50], 'Tai người nghe được', { size: 14 }), text([320, 50], 'Siêu âm', { size: 14 }), seg([100, 60], [100, 70]), seg([270, 60], [270, 70]), text([100, 86], '20 Hz', { size: 13, cls: 't3' }), text([270, 86], '20 000 Hz', { size: 13, cls: 't3' }), text([10, 20], 'trầm', { size: 12, at: 'start', cls: 'ts' }), text([370, 20], 'bổng', { size: 12, at: 'end', cls: 'ts' }));

/** A ship sounding the depth of the sea. */
export function sonar(depth = 'd', fish = false): Svg {
  return svg(364, 214, `Tàu trên mặt nước phát sóng âm xuống ${fish ? 'đàn cá' : 'đáy biển'}, sóng phản xạ trở lại tàu`, rect(6, 56, 352, 126, 'p7'), seg([6, 56], [358, 56], 'l7'), path('M6 182C60 174 110 190 170 182S300 176 358 184V208H6Z', 'l1 fs'),
    path('M118 44H222L206 66H134Z', 'l1 p5'), rect(150, 26, 40, 18, 'l1 f0', 2), seg([170, 26], [170, 10], 'l1'), arrow([158, 68], [158, fish ? 138 : 174], 'l3'), arrow([182, fish ? 138 : 174], [182, 68], 'l2'), text([146, fish ? 108 : 126], 'phát', { size: 13, at: 'end', cls: 't3' }), text([194, fish ? 108 : 126], 'phản xạ', { size: 13, at: 'start', cls: 't2' }), ...(fish ? ([[120, 152], [160, 148], [200, 154], [140, 168], [182, 168]] as P[]).map(([x, y]) => path(`M${x - 13} ${y}Q${x} ${y - 9} ${x + 9} ${y}L${x + 17} ${y - 6}V${y + 6}L${x + 9} ${y}Q${x} ${y + 9} ${x - 13} ${y}Z`, 'l5 p5')) : [span([292, 58], [292, 178], 'l1'), text([304, 122], depth, { size: 14, at: 'start' })]), text([170, 202], fish ? '' : 'Đáy biển', { size: 13 })).replace(/<text[^>]*><\/text>/, '');
}
/** Somebody calls towards a wall. */
export const echo = (d: string) => svg(350, 146, `Một người đứng cách bức tường ${d}, âm đi tới tường rồi phản xạ lại`, seg([8, 112], [342, 112], 'l1'), person(46, 112), rect(300, 22, 20, 90, 'l1 p5'), arrow([66, 54], [294, 54], 'l3'), arrow([294, 74], [66, 74], 'l2'), text([180, 46], 'âm truyền tới', { size: 13, cls: 't3' }), text([180, 94], 'âm phản xạ', { size: 13, cls: 't2' }), span([46, 124], [300, 124]), text([173, 141], d, { size: 14 }));
/** Lightning seen first, thunder heard later. */
export const storm = (note: string) => svg(350, 150, 'Tia sét ở xa và một người quan sát', path('M232 56a16 16 0 0 1 6 -29a23 23 0 0 1 42 -5a16 16 0 0 1 22 18a9 9 0 0 1 -4 16z', 'l1 fs'), poly([[268, 60], [256, 86], [268, 86], [260, 116], [286, 80], [272, 80], [283, 60]], 'l5 p5'), seg([8, 118], [342, 118], 'l1'), person(40, 118), path('M226 66Q216 80 226 94M210 60Q196 80 210 100M194 54Q176 80 194 106', 'l2'), arrow([176, 80], [72, 80], 'l2'), text([124, 70], 'tiếng sấm', { size: 13, cls: 't2' }), span([40, 130], [266, 130]), text([153, 146], note, { size: 13 }));
/** Two ways for one knock: along the rail and through the air. */
export const rail = (s: string) => svg(370, 140, 'Tiếng gõ vào đường ray truyền tới tai người nghe theo hai đường: trong ray thép và trong không khí', rect(10, 84, 350, 14, 'l1 p7'), path('M36 82L52 50', 'l1 thick'), rect(22, 72, 22, 12, 'l1 f1', 2), text([62, 44], 'gõ', { size: 13 }), circ([318, 74], 9, 'l2 f0'), seg([327, 77], [360, 81], 'l2 thick'), text([326, 56], 'áp tai', { size: 13 }), arrow([70, 62], [296, 62], 'l2'), text([180, 54], 'trong không khí', { size: 13, cls: 't2' }), arrow([70, 91], [300, 91], 'l3'), text([180, 80], 'trong thép', { size: 13, cls: 't3' }), span([34, 112], [318, 112]), text([176, 132], s, { size: 14 }));
/** Equal bottles with different amounts of water; `w`: 0 to 1. */
export const bottles = (w: number[], names: string[] = w.map((_, i) => String(i + 1))): Svg => svg(w.length * 62 + 14, 160, `${w.length} chai giống nhau chứa lượng nước khác nhau: ${w.map((x, i) => `chai ${names[i]} ${Math.round(x * 100)}% chiều cao`).join(', ')}`, ...w.map((v, i) => { const x = 16 + i * 62; const low = 132; const h = 78 * v; return (h ? rect(x + 2, low - h, 38, h - 1, 'p2') + seg([x + 1, low - h], [x + 41, low - h], 'l2') : '') + path(`M${x + 14} 14V34C${x + 14} 44 ${x} 44 ${x} 58V126Q${x} ${low} ${x + 6} ${low}H${x + 36}Q${x + 42} ${low} ${x + 42} 126V58C${x + 42} 44 ${x + 28} 44 ${x + 28} 34V14Z`, 'l1') + text([x + 21, 152], names[i], { size: 15 }); }));
/** A drum with grains of rice on the skin. */
export const drum = svg(230, 140, 'Trống có vài hạt gạo trên mặt, dùi vừa gõ, các hạt gạo nảy lên', path('M40 66V108A75 20 0 0 0 190 108V66', 'l1 p5'), `<ellipse cx="115" cy="66" rx="75" ry="20" class="l1 f0"/>`, ...([[84, 46], [100, 34], [116, 50], [134, 38], [148, 48]] as P[]).map((p) => dot(p, 'f5', 3)), path('M206 14L160 56', 'l1 thick'), dot([158, 58], 'f1', 6), path('M94 60v-6M110 46v-6M128 62v-6M144 52v-6', 'soft'));
/** A tuning fork touching a light ball on a thread. */
export const fork = svg(230, 150, 'Âm thoa vừa được gõ chạm vào quả bóng bàn treo trên sợi chỉ, quả bóng bị nảy ra', path('M70 28V84Q70 100 84 100Q98 100 98 84V28', 'l1 fat'), seg([84, 100], [84, 138], 'l1 fat'), path('M58 34v34M110 34v14', 'soft'), seg([128, 6], [190, 6], 'l1 thick'), seg([150, 6], [118, 58], 'soft dash'), circ([114, 66], 9, 'soft dash'), seg([150, 6], [168, 58], 'l1'), circ([171, 67], 11, 'l5 p5'), arrow([128, 74], [154, 74], 'l3', 8));
/** A noisy road, something on the way and a house. The numbers show where a measure works. */
export const noise = svg(380, 160, 'Xe cộ gây ồn trên đường (1), hàng cây và tường chắn trên đường truyền (2), ngôi nhà có cửa kính và rèm (3)', seg([8, 122], [372, 122], 'l1'), rect(16, 92, 78, 22, 'l1 p3', 4), rect(60, 74, 34, 20, 'l1 p3', 3), circ([34, 115], 7, 'l1 f0'), circ([78, 115], 7, 'l1 f0'), path('M106 74Q116 90 106 106M120 66Q134 90 120 114', 'l3'), rect(164, 64, 10, 58, 'l1 p5'), seg([200, 122], [200, 92], 'l5 thick'), circ([200, 74], 20, 'l4 p4'), seg([232, 122], [232, 92], 'l5 thick'), circ([232, 74], 20, 'l4 p4'), rect(286, 68, 72, 54, 'l1 p7'), poly([[278, 68], [322, 36], [366, 68]], 'l1 p3'), rect(298, 82, 20, 20, 'l1 f0'), rect(332, 90, 16, 32, 'l1 p5'), text([56, 146], '1. Nguồn ồn', { size: 13, cls: 't3' }), text([198, 146], '2. Đường truyền', { size: 13, cls: 't3' }), text([322, 146], '3. Nơi nghe', { size: 13, cls: 't3' }));
