/** Shapes for T6.5: every one is a list of outlines around a point, with its axes and whether a half turn keeps it. */
import type { Rich, Svg } from '../types';
import { circ, poly, rect, seg, svg, text, type P } from './base';

export const D = Math.PI / 180;
const span = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
export interface Part { p: P[]; c?: string; open?: true }
export interface Shape {
  /** "hình thang cân", for the middle of a sentence. */
  name: string; parts: Part[];
  /** Directions of all the axes, in degrees; they all pass through (0, 0). */
  ax: number[]; cen: boolean; endless?: true;
  /** Why it has these axes, and why it has a centre or not. */
  axT: Rich; cenT: Rich;
}
const INK = 'l2 p2';
const ring = (rx: number, ry = rx, c: P = [0, 0], turn = 0, from = 0, to = 360, k = 48): P[] => span(0, k).map((i) => { const a = (from + ((to - from) * i) / k) * D; const [x, y] = [rx * Math.cos(a), ry * Math.sin(a)]; return [c[0] + x * Math.cos(turn * D) - y * Math.sin(turn * D), c[1] + x * Math.sin(turn * D) + y * Math.cos(turn * D)]; });
export const ngon = (k: number, r = 1, turn = 90): P[] => span(0, k - 1).map((i) => [r * Math.cos((turn + (i * 360) / k) * D), r * Math.sin((turn + (i * 360) / k) * D)]);
const starPts = (k: number, inner: number): P[] => span(0, 2 * k - 1).map((i) => { const r = i % 2 ? inner : 1; const a = (90 + (i * 180) / k) * D; return [r * Math.cos(a), r * Math.sin(a)]; });
const one = (p: P[], c = INK): Part[] => [{ p, c }];
/** Axes of a figure with k equal parts around the centre, one of them upright. */
const fan = (k: number) => span(0, k - 1).map((i) => (90 + (i * 180) / k) % 180).sort((a, b) => a - b);
const turnAll = (p: P[], a: number): P[] => p.map(([x, y]) => [x * Math.cos(a * D) - y * Math.sin(a * D), x * Math.sin(a * D) + y * Math.cos(a * D)]);

export const S = {
  tri: (): Shape => ({ name: 'tam giác đều', parts: one(ngon(3)), ax: fan(3), cen: false, axT: 'Tam giác đều có 3 trục đối xứng: mỗi trục đi qua một đỉnh và trung điểm của cạnh đối diện.', cenT: 'Tam giác đều quay nửa vòng thì đỉnh đang ở trên chuyển xuống dưới, không trùng hình cũ, nên không có tâm đối xứng.' }),
  isoTri: (a = 1.5, h = 2): Shape => ({ name: 'tam giác cân', parts: one([[-a / 2, -h / 2], [a / 2, -h / 2], [0, h / 2]]), ax: [90], cen: false, axT: 'Tam giác cân (không đều) có 1 trục đối xứng: đường thẳng qua đỉnh và trung điểm của cạnh đáy.', cenT: 'Tam giác quay nửa vòng thì đỉnh nhọn chuyển xuống dưới, nên không có tâm đối xứng.' }),
  scalene: (): Shape => ({ name: 'tam giác có ba cạnh dài khác nhau', parts: one([[-1.3, -0.7], [1.3, -0.5], [-0.5, 0.8]]), ax: [], cen: false, axT: 'Tam giác có ba cạnh dài khác nhau: gấp theo đường nào thì hai nửa cũng lệch nhau, nên không có trục đối xứng.', cenT: 'Tam giác quay nửa vòng không trùng với chính nó, nên không có tâm đối xứng.' }),
  square: (): Shape => ({ name: 'hình vuông', parts: one([[-1, -1], [1, -1], [1, 1], [-1, 1]]), ax: [0, 45, 90, 135], cen: true, axT: 'Hình vuông có 4 trục đối xứng: 2 đường chéo và 2 đường thẳng qua trung điểm hai cạnh đối.', cenT: 'Hình vuông có tâm đối xứng là giao điểm hai đường chéo.' }),
  rect: (w = 2.6, h = 1.5): Shape => ({ name: 'hình chữ nhật', parts: one([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]), ax: [0, 90], cen: true, axT: 'Hình chữ nhật (hai cạnh kề khác nhau) có 2 trục đối xứng: hai đường thẳng qua trung điểm hai cạnh đối. Đường chéo không phải là trục.', cenT: 'Hình chữ nhật có tâm đối xứng là giao điểm hai đường chéo.' }),
  rhomb: (a = 2.8, b = 1.6): Shape => ({ name: 'hình thoi', parts: one([[0, -b / 2], [a / 2, 0], [0, b / 2], [-a / 2, 0]]), ax: [0, 90], cen: true, axT: 'Hình thoi (không là hình vuông) có 2 trục đối xứng: chính là hai đường chéo.', cenT: 'Hình thoi có tâm đối xứng là giao điểm hai đường chéo.' }),
  para: (a = 2.2, s = 0.8, h = 1.4): Shape => ({ name: 'hình bình hành', parts: one([[-(a + s) / 2, -h / 2], [(a - s) / 2, -h / 2], [(a + s) / 2, h / 2], [-(a - s) / 2, h / 2]]), ax: [], cen: true, axT: 'Hình bình hành này không có trục đối xứng: gấp theo đường chéo hay theo đường qua trung điểm hai cạnh đối thì hai nửa đều lệch nhau.', cenT: 'Hình bình hành có tâm đối xứng là giao điểm hai đường chéo.' }),
  trap: (a = 2.8, b = 1.5, h = 1.4): Shape => ({ name: 'hình thang cân', parts: one([[-a / 2, -h / 2], [a / 2, -h / 2], [b / 2, h / 2], [-b / 2, h / 2]]), ax: [90], cen: false, axT: 'Hình thang cân này có 1 trục đối xứng: đường thẳng qua trung điểm hai cạnh đáy.', cenT: 'Hình thang cân này có hai đáy dài khác nhau. Quay nửa vòng thì đáy lớn đổi chỗ cho đáy nhỏ, nên không có tâm đối xứng.' }),
  rtrap: (): Shape => ({ name: 'hình thang có một cạnh bên vuông góc với đáy', parts: one([[-1.3, -0.75], [1.3, -0.75], [0.3, 0.75], [-1.3, 0.75]]), ax: [], cen: false, axT: 'Hình thang này có một cạnh bên vuông góc với đáy, cạnh bên kia thì xiên. Gấp kiểu nào hai nửa cũng lệch nhau, nên không có trục đối xứng.', cenT: 'Hai đáy của hình thang này dài khác nhau, quay nửa vòng không trùng hình cũ, nên không có tâm đối xứng.' }),
  kite: (): Shape => ({ name: 'hình cánh diều', parts: one([[0, -1.3], [0.95, 0.3], [0, 0.95], [-0.95, 0.3]]), ax: [90], cen: false, axT: 'Hình cánh diều có 1 trục đối xứng: đường chéo dọc. Gấp theo đường chéo ngang thì phần dưới dài hơn phần trên.', cenT: 'Phần dưới của cánh diều dài hơn phần trên, quay nửa vòng không trùng hình cũ, nên không có tâm đối xứng.' }),
  penta: (): Shape => ({ name: 'hình ngũ giác đều', parts: one(ngon(5)), ax: fan(5), cen: false, axT: 'Ngũ giác đều có 5 trục đối xứng: mỗi trục đi qua một đỉnh và trung điểm của cạnh đối diện.', cenT: 'Ngũ giác đều có 5 đỉnh. Quay nửa vòng thì đỉnh ở trên chuyển xuống chỗ giữa cạnh dưới, nên không có tâm đối xứng.' }),
  hexa: (): Shape => ({ name: 'hình lục giác đều', parts: one(ngon(6)), ax: fan(6), cen: true, axT: 'Lục giác đều có 6 trục đối xứng: 3 đường chéo chính và 3 đường thẳng qua trung điểm hai cạnh đối.', cenT: 'Lục giác đều có tâm đối xứng là giao điểm ba đường chéo chính.' }),
  octa: (): Shape => ({ name: 'hình tám cạnh đều', parts: one(ngon(8, 1, 22.5)), ax: fan(8), cen: true, axT: 'Hình tám cạnh đều có 8 trục đối xứng: 4 trục qua hai đỉnh đối diện và 4 trục qua trung điểm hai cạnh đối.', cenT: 'Hình tám cạnh đều có tâm đối xứng là điểm chính giữa hình.' }),
  circle: (): Shape => ({ name: 'hình tròn', parts: one(ring(1)), ax: [], endless: true, cen: true, axT: 'Hình tròn có vô số trục đối xứng: mọi đường thẳng đi qua tâm.', cenT: 'Tâm của hình tròn cũng là tâm đối xứng của nó.' }),
  oval: (): Shape => ({ name: 'hình bầu dục', parts: one(ring(1.4, 0.85)), ax: [0, 90], cen: true, axT: 'Hình bầu dục có 2 trục đối xứng: một trục nằm ngang, một trục thẳng đứng, đều đi qua điểm chính giữa.', cenT: 'Hình bầu dục có tâm đối xứng là điểm chính giữa hình.' }),
  half: (): Shape => ({ name: 'nửa hình tròn', parts: one(ring(1.3, 1.3, [0, -0.6], 0, 0, 180)), ax: [90], cen: false, axT: 'Nửa hình tròn có 1 trục đối xứng: đường thẳng đứng đi qua trung điểm của cạnh thẳng.', cenT: 'Nửa hình tròn quay nửa vòng thì cạnh thẳng chuyển lên trên, nên không có tâm đối xứng.' }),
  star5: (): Shape => ({ name: 'ngôi sao năm cánh', parts: one(starPts(5, 0.382), 'l5 p5'), ax: fan(5), cen: false, axT: 'Ngôi sao năm cánh đều có 5 trục đối xứng: mỗi trục đi qua đỉnh một cánh và điểm chính giữa ngôi sao.', cenT: 'Ngôi sao có 5 cánh. Quay nửa vòng thì cánh đang chỉ lên chuyển xuống chỗ khe giữa hai cánh dưới, nên không có tâm đối xứng.' }),
  star4: (): Shape => ({ name: 'ngôi sao bốn cánh', parts: one(starPts(4, 0.4), 'l5 p5'), ax: fan(4), cen: true, axT: 'Ngôi sao bốn cánh đều có 4 trục đối xứng: 2 trục qua đỉnh hai cánh đối diện và 2 trục qua hai khe đối diện.', cenT: 'Ngôi sao bốn cánh có tâm đối xứng là điểm chính giữa: mỗi cánh quay nửa vòng thì trùng cánh đối diện.' }),
  star6: (): Shape => ({ name: 'ngôi sao sáu cánh', parts: one(starPts(6, 0.577), 'l5 p5'), ax: fan(6), cen: true, axT: 'Ngôi sao sáu cánh đều có 6 trục đối xứng: 3 trục qua đỉnh hai cánh đối diện và 3 trục qua hai khe đối diện.', cenT: 'Ngôi sao sáu cánh có tâm đối xứng là điểm chính giữa: mỗi cánh quay nửa vòng thì trùng cánh đối diện.' }),
  flower: (k: 3 | 4 | 5 | 6): Shape => ({
    name: `bông hoa ${{ 3: 'ba', 4: 'bốn', 5: 'năm', 6: 'sáu' }[k]} cánh`, parts: [...span(0, k - 1).map((i): Part => { const a = 90 + (i * 360) / k; return { p: ring(0.42, k > 4 ? 0.22 : 0.27, [0.6 * Math.cos(a * D), 0.6 * Math.sin(a * D)], a), c: 'l3 p3' }; }), { p: ring(0.2), c: 'l5 p5' }], ax: fan(k), cen: k % 2 === 0,
    axT: k % 2 ? `Bông hoa có ${k} cánh như nhau, xếp đều, nên có ${k} trục đối xứng: mỗi trục đi dọc giữa một cánh và qua tâm nhụy.` : `Bông hoa có ${k} cánh như nhau, xếp đều, nên có ${k} trục đối xứng: ${k / 2} trục dọc theo hai cánh đối diện và ${k / 2} trục qua hai khe đối diện.`,
    cenT: k % 2 ? `Bông hoa có ${k} cánh, là số lẻ. Quay nửa vòng thì một cánh rơi vào khe giữa hai cánh khác, nên không có tâm đối xứng.` : `Bông hoa có ${k} cánh xếp đều, mỗi cánh có một cánh đối diện, nên tâm nhụy là tâm đối xứng.`,
  }),
  heart: (): Shape => ({ name: 'hình trái tim', parts: one(span(0, 60).map((i): P => { const t = i * 6 * D; return [Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]; }), 'l3 p3'), ax: [90], cen: false, axT: 'Hình trái tim có 1 trục đối xứng: đường thẳng đứng chia trái tim thành hai nửa trái, phải như nhau.', cenT: 'Trái tim quay nửa vòng thì đầu nhọn chuyển lên trên, nên không có tâm đối xứng.' }),
  moon: (): Shape => ({ name: 'hình trăng khuyết', parts: one([...ring(1, 1, [0, 0], 0, 58.17, 301.83), ...ring(0.85, 0.85, [0.5, 0], 0, 268.14, 91.86)], 'l5 p5'), ax: [0], cen: false, axT: 'Hình trăng khuyết có 1 trục đối xứng: đường nằm ngang chia vành trăng thành nửa trên, nửa dưới như nhau.', cenT: 'Trăng khuyết quay nửa vòng thì phần khuyết đổi từ bên phải sang bên trái, nên không có tâm đối xứng.' }),
  arrow: (): Shape => ({ name: 'mũi tên một đầu', parts: one([[-1.4, 0.32], [0.3, 0.32], [0.3, 0.8], [1.4, 0], [0.3, -0.8], [0.3, -0.32], [-1.4, -0.32]], 'l4 p4'), ax: [0], cen: false, axT: 'Mũi tên một đầu có 1 trục đối xứng: đường thẳng chạy dọc giữa thân mũi tên.', cenT: 'Mũi tên quay nửa vòng thì đầu nhọn chỉ hướng ngược lại, nên không có tâm đối xứng.' }),
  arrow2: (): Shape => ({ name: 'mũi tên hai đầu', parts: one([[-1.6, 0], [-0.8, 0.7], [-0.8, 0.28], [0.8, 0.28], [0.8, 0.7], [1.6, 0], [0.8, -0.7], [0.8, -0.28], [-0.8, -0.28], [-0.8, -0.7]], 'l4 p4'), ax: [0, 90], cen: true, axT: 'Mũi tên hai đầu có 2 trục đối xứng: một trục chạy dọc giữa thân, một trục vuông góc với thân tại chính giữa.', cenT: 'Mũi tên hai đầu có tâm đối xứng là điểm chính giữa thân: quay nửa vòng thì hai đầu đổi chỗ cho nhau.' }),
  plus: (): Shape => ({ name: 'hình chữ thập', parts: one([[-0.35, -1], [0.35, -1], [0.35, -0.35], [1, -0.35], [1, 0.35], [0.35, 0.35], [0.35, 1], [-0.35, 1], [-0.35, 0.35], [-1, 0.35], [-1, -0.35], [-0.35, -0.35]], 'l4 p4'), ax: [0, 45, 90, 135], cen: true, axT: 'Hình chữ thập có bốn nhánh bằng nhau nên có 4 trục đối xứng: 1 trục đứng, 1 trục ngang và 2 trục chéo.', cenT: 'Hình chữ thập có tâm đối xứng là điểm chính giữa: mỗi nhánh quay nửa vòng thì trùng nhánh đối diện.' }),
  zig: (): Shape => ({ name: 'hình bậc thang', parts: one([[-1.5, 0.85], [0.5, 0.85], [0.5, 0], [1.5, 0], [1.5, -0.85], [-0.5, -0.85], [-0.5, 0], [-1.5, 0]]), ax: [], cen: true, axT: 'Hình này gồm hai thanh ngang như nhau xếp lệch. Gấp theo đường nào hai nửa cũng lệch nhau, nên không có trục đối xứng.', cenT: 'Quay nửa vòng quanh điểm chính giữa thì thanh trên đổi chỗ cho thanh dưới, hình trùng với chính nó, nên có tâm đối xứng.' }),
  wheel: (k: 3 | 4 | 6): Shape => ({
    name: `chong chóng ${{ 3: 'ba', 4: 'bốn', 6: 'sáu' }[k]} cánh`, parts: span(0, k - 1).map((i) => ({ p: turnAll([[0, 0], [0, 1.1], [k === 6 ? 0.42 : 0.55, 0.72]], (i * 360) / k), c: 'l6 p6' })), ax: [], cen: k % 2 === 0,
    axT: 'Các cánh chong chóng đều nghiêng về một phía. Gấp lại thì cánh nghiêng sang phía kia, không trùng nhau, nên không có trục đối xứng.',
    cenT: k % 2 ? 'Chong chóng ba cánh quay nửa vòng thì cánh này rơi vào chỗ trống giữa hai cánh kia, nên không có tâm đối xứng.' : `Chong chóng có ${k} cánh như nhau, xếp đều. Quay nửa vòng thì mỗi cánh trùng với cánh đối diện, nên có tâm đối xứng.`,
  }),
  butterfly: (): Shape => { const wing = (s: number): Part[] => [[0.72, 0.42, 0.62, 0.42, 35], [0.55, -0.45, 0.45, 0.3, -40]].map(([x, y, a, b, t]) => ({ p: ring(a, b, [x, y], t).map(([u, v]): P => [s * u, v]), c: 'l6 p6' })); return { name: 'hình con bướm', parts: [...wing(1), ...wing(-1), { p: ring(0.1, 0.75), c: 'l1 fs' }, { p: [[0.04, 0.72], [0.28, 1.05]], open: true }, { p: [[-0.04, 0.72], [-0.28, 1.05]], open: true }], ax: [90], cen: false, axT: 'Hình con bướm có 1 trục đối xứng: đường thẳng dọc theo thân, hai bên cánh trái và cánh phải như nhau.', cenT: 'Cánh trên và cánh dưới của con bướm khác nhau, quay nửa vòng không trùng hình cũ, nên không có tâm đối xứng.' }; },
};

/* ---------- Letters ---------- */
const st = (...p: P[]): Part => ({ p, open: true, c: 'l1 fat' });
const LETTER: Record<string, { parts: Part[]; ax: number[]; cen: boolean }> = {
  A: { parts: [st([-0.8, -1], [0, 1], [0.8, -1]), st([-0.48, -0.2], [0.48, -0.2])], ax: [90], cen: false },
  B: { parts: [st([-0.6, -1], [-0.6, 1], [0.1, 1], ...ring(0.5, 0.5, [0.1, 0.5], 0, 90, -90, 20), [-0.6, 0]), st([0.1, 0], ...ring(0.5, 0.5, [0.1, -0.5], 0, 90, -90, 20), [-0.6, -1])], ax: [0], cen: false },
  C: { parts: [st(...ring(0.85, 1, [0, 0], 0, 45, 315))], ax: [0], cen: false },
  D: { parts: [st([-0.7, -1], [-0.7, 1], [-0.2, 1], ...ring(0.95, 1, [-0.2, 0], 0, 90, -90, 30), [-0.7, -1])], ax: [0], cen: false },
  E: { parts: [st([0.6, 1], [-0.6, 1], [-0.6, -1], [0.6, -1]), st([-0.6, 0], [0.4, 0])], ax: [0], cen: false },
  F: { parts: [st([0.6, 1], [-0.6, 1], [-0.6, -1]), st([-0.6, 0], [0.4, 0])], ax: [], cen: false },
  G: { parts: [st(...ring(0.85, 1, [0, 0], 0, 45, 320), [0.75, 0], [0.15, 0])], ax: [], cen: false },
  H: { parts: [st([-0.7, -1], [-0.7, 1]), st([0.7, -1], [0.7, 1]), st([-0.7, 0], [0.7, 0])], ax: [0, 90], cen: true },
  I: { parts: [st([0, -1], [0, 1])], ax: [0, 90], cen: true },
  L: { parts: [st([-0.5, 1], [-0.5, -1], [0.6, -1])], ax: [], cen: false },
  M: { parts: [st([-0.9, -1], [-0.9, 1], [0, -0.3], [0.9, 1], [0.9, -1])], ax: [90], cen: false },
  N: { parts: [st([-0.7, -1], [-0.7, 1], [0.7, -1], [0.7, 1])], ax: [], cen: true },
  O: { parts: [st(...ring(0.8, 1))], ax: [0, 90], cen: true },
  P: { parts: [st([-0.55, -1], [-0.55, 1], [0.1, 1], ...ring(0.52, 0.52, [0.1, 0.48], 0, 90, -90, 20), [-0.55, -0.04])], ax: [], cen: false },
  R: { parts: [st([-0.55, -1], [-0.55, 1], [0.1, 1], ...ring(0.52, 0.52, [0.1, 0.48], 0, 90, -90, 20), [-0.55, -0.04]), st([0.05, -0.04], [0.65, -1])], ax: [], cen: false },
  S: { parts: [st(...ring(0.6, 0.5, [0, 0.5], 0, 30, 270, 30), ...ring(0.6, 0.5, [0, -0.5], 0, 90, -150, 30))], ax: [], cen: true },
  T: { parts: [st([-0.75, 1], [0.75, 1]), st([0, 1], [0, -1])], ax: [90], cen: false },
  U: { parts: [st([-0.7, 1], [-0.7, -0.3], ...ring(0.7, 0.7, [0, -0.3], 0, 180, 360, 24), [0.7, 1])], ax: [90], cen: false },
  V: { parts: [st([-0.8, 1], [0, -1], [0.8, 1])], ax: [90], cen: false },
  X: { parts: [st([-0.7, -1], [0.7, 1]), st([-0.7, 1], [0.7, -1])], ax: [0, 90], cen: true },
  Y: { parts: [st([-0.75, 1], [0, 0.05], [0.75, 1]), st([0, 0.05], [0, -1])], ax: [90], cen: false },
  Z: { parts: [st([-0.7, 1], [0.7, 1], [-0.7, -1], [0.7, -1])], ax: [], cen: true },
};
export const LETTERS = Object.keys(LETTER);
const way = (a: number) => (a === 90 ? 'trục đứng' : a === 0 ? 'trục ngang' : 'trục chéo');
export const letter = (c: string): Shape => { const l = LETTER[c]; return { name: `chữ ${c}`, ...l, axT: l.ax.length ? `Chữ ${c} có ${l.ax.length} trục đối xứng (${l.ax.map(way).join(', ')}).` : `Chữ ${c} không có trục đối xứng.`, cenT: l.cen ? `Chữ ${c} quay nửa vòng vẫn là chữ ${c}, nên có tâm đối xứng.` : `Chữ ${c} quay nửa vòng thì khác hình cũ, nên không có tâm đối xứng.` }; };

/* ---------- Road signs, drawn simply ---------- */
const disc = (c = 'f3', r = 1): Part => ({ p: ring(r), c });
const bar = (w: number, h: number, turn: number, c: string): Part => ({ p: turnAll([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], turn), c });
const warn = (turn: number): Part[] => [{ p: ngon(3, 1.15, turn), c: 'f3' }, { p: ngon(3, 0.78, turn), c: 'f5' }];
export const SIGNS: Shape[] = [
  { name: 'biển "Cấm đi ngược chiều"', parts: [disc(), bar(1.4, 0.36, 0, 'f0')], ax: [0, 90], cen: true, axT: 'Biển "Cấm đi ngược chiều" có 2 trục đối xứng: một trục dọc giữa vạch trắng, một trục vuông góc với vạch tại chính giữa.', cenT: 'Quay nửa vòng thì hình tròn và vạch trắng đều trùng chỗ cũ, nên tâm hình tròn là tâm đối xứng.' },
  { name: 'biển "Đường cấm"', parts: [disc(), disc('f0', 0.72)], ax: [], endless: true, cen: true, axT: 'Biển "Đường cấm" gồm hai hình tròn cùng tâm nên có vô số trục đối xứng: mọi đường thẳng qua tâm.', cenT: 'Hai hình tròn cùng tâm, nên tâm đó là tâm đối xứng của biển.' },
  { name: 'biển "Cấm đỗ xe"', parts: [disc(), disc('f2', 0.78), bar(1.6, 0.2, 135, 'f3')], ax: [45, 135], cen: true, axT: 'Biển "Cấm đỗ xe" có 2 trục đối xứng: một trục dọc theo gạch chéo, một trục vuông góc với gạch tại chính giữa.', cenT: 'Gạch chéo đi qua tâm hình tròn, quay nửa vòng thì trùng chỗ cũ, nên tâm hình tròn là tâm đối xứng.' },
  { name: 'biển "Cấm dừng xe và đỗ xe"', parts: [disc(), disc('f2', 0.78), bar(1.6, 0.2, 45, 'f3'), bar(1.6, 0.2, 135, 'f3')], ax: [0, 45, 90, 135], cen: true, axT: 'Biển "Cấm dừng xe và đỗ xe" có hai gạch chéo vuông góc nên có 4 trục đối xứng: đứng, ngang và dọc theo hai gạch.', cenT: 'Hai gạch chéo cắt nhau tại tâm hình tròn, quay nửa vòng thì trùng chỗ cũ, nên tâm hình tròn là tâm đối xứng.' },
  { name: 'biển "Bắt đầu đường ưu tiên"', parts: [{ p: ngon(4, 1.15), c: 'l1 f0' }, { p: ngon(4, 0.78), c: 'f5' }], ax: [0, 45, 90, 135], cen: true, axT: 'Biển "Bắt đầu đường ưu tiên" là hình vuông đặt nghiêng nên có 4 trục đối xứng.', cenT: 'Biển là hình vuông đặt nghiêng, có tâm đối xứng là giao điểm hai đường chéo.' },
  { name: 'biển "Giao nhau với đường ưu tiên"', parts: warn(-90), ax: [30, 90, 150], cen: false, axT: 'Biển "Giao nhau với đường ưu tiên" là tam giác đều có đỉnh quay xuống nên có 3 trục đối xứng.', cenT: 'Biển là tam giác đều có đỉnh quay xuống. Quay nửa vòng thì đỉnh lại quay lên, nên không có tâm đối xứng.' },
  { name: 'biển "Nguy hiểm khác"', parts: [...warn(90), { p: [[-0.09, 0.34], [0.09, 0.34], [0.05, -0.08], [-0.05, -0.08]], c: 'f1' }, { p: ring(0.08, 0.08, [0, -0.24]), c: 'f1' }], ax: [90], cen: false, axT: 'Biển "Nguy hiểm khác" có dấu chấm than thẳng đứng ở giữa nên chỉ còn 1 trục đối xứng là đường thẳng đứng.', cenT: 'Quay nửa vòng thì cả tam giác lẫn dấu chấm than đều lộn ngược, nên không có tâm đối xứng.' },
  { name: 'biển "Các xe chỉ được đi thẳng"', parts: [disc('f2'), { p: [[-0.12, -0.65], [0.12, -0.65], [0.12, 0.1], [0.4, 0.1], [0, 0.68], [-0.4, 0.1], [-0.12, 0.1]], c: 'f0' }], ax: [90], cen: false, axT: 'Biển "Các xe chỉ được đi thẳng" có 1 trục đối xứng: đường thẳng dọc giữa mũi tên.', cenT: 'Quay nửa vòng thì mũi tên chỉ xuống dưới, nên không có tâm đối xứng.' },
  { name: 'biển "Các xe chỉ được rẽ phải"', parts: [disc('f2'), { p: [[-0.5, -0.6], [-0.26, -0.6], [-0.26, 0.08], [0.2, 0.08], [0.2, -0.16], [0.66, 0.2], [0.2, 0.56], [0.2, 0.32], [-0.5, 0.32]], c: 'f0' }], ax: [], cen: false, axT: 'Mũi tên trên biển "Các xe chỉ được rẽ phải" bị gập góc, gấp lại thì hai nửa không trùng nhau, nên không có trục đối xứng.', cenT: 'Quay nửa vòng thì mũi tên chỉ sang trái và gốc của nó quay lên trên, nên không có tâm đối xứng.' },
];

/* ---------- Drawing ---------- */
interface Look { w?: number; h?: number; turn?: number; /** Draw these directions as dashed red lines. */ axes?: number[]; centre?: string; alt?: string; pad?: number }
const reach = (s: Shape, a: number) => Math.max(...s.parts.flatMap((q) => q.p.map(([x, y]) => x * Math.cos(a * D) + y * Math.sin(a * D))));
/** The shape inside a w × h box whose corner is (x, y). */
export function put(s: Shape, x: number, y: number, w: number, h: number, o: Look = {}): string {
  const parts = s.parts.map((q) => ({ ...q, p: o.turn ? turnAll(q.p, o.turn) : q.p })); const all = parts.flatMap((q) => q.p); const [xs, ys] = [all.map((p) => p[0]), all.map((p) => p[1])]; const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const pad = o.pad ?? (o.axes?.length ? 20 : 8); const k = Math.min((w - 2 * pad) / (x1 - x0 || 0.01), (h - 2 * pad) / (y1 - y0 || 0.01)); const at = ([u, v]: P): P => [x + w / 2 + (u - (x0 + x1) / 2) * k, y + h / 2 - (v - (y0 + y1) / 2) * k];
  const line = (a: number) => { const t = a + (o.turn ?? 0); const end = (b: number, f: number): P => { const l = reach(s, b) + 13 / k; return [f * l * Math.cos(t * D), f * l * Math.sin(t * D)]; }; return seg(at(end(a + 180, -1)), at(end(a, 1)), 'l3 dash'); };
  return parts.map((q) => poly(q.p.map(at), q.c ?? 'l1', !q.open)).join('') + (o.axes ?? []).map(line).join('') + (o.centre ? circ(at([0, 0]), 4, 'f3') + text([at([0, 0])[0] + 9, at([0, 0])[1] - 7], o.centre, { size: 15, cls: 't3', at: 'start' }) : '');
}
export const draw = (s: Shape, o: Look = {}): Svg => { const [w, h] = [o.w ?? 190, o.h ?? 140]; return svg(w, h, o.alt ?? 'Một hình phẳng', put(s, 0, 0, w, h, o)); };
/** Many shapes in rows, each with one or two lines under it. */
export function gallery(items: { s: Shape; look?: Look; under?: string[] }[], cols: number, alt: string, cell: [number, number] = [150, 120]): Svg {
  const lines = Math.max(...items.map((i) => i.under?.length ?? 0)); const H = cell[1] + lines * 18 + 6;
  return svg(cols * cell[0], Math.ceil(items.length / cols) * H, alt, ...items.map((it, i) => { const [x, y] = [(i % cols) * cell[0], Math.floor(i / cols) * H]; return put(it.s, x, y, cell[0], cell[1], it.look) + (it.under ?? []).map((t, j) => text([x + cell[0] / 2, y + cell[1] + 14 + j * 18], t, { size: 14, cls: j ? 't3' : 't1' })).join(''); }));
}
/** A word in block letters. */
export const word = (w: string): Svg => svg(w.length * 62 + 16, 96, `Từ ${w} viết bằng chữ in hoa nét đều`, ...[...w].map((c, i) => put(letter(c), 8 + i * 62, 8, 62, 80, { pad: 9 })));

/* ---------- Squares ---------- */
export type Cell = [number, number];
/** "B4": row B from the top, column 4. */
export const cellName = ([c, r]: Cell) => `${'ABCDEFGH'[r]}${c + 1}`;
export function board(cols: number, rows: number, on: Cell[], o: { v?: true; h?: true; centre?: true; extra?: Cell[]; alt?: string } = {}): Svg {
  const u = 32; const [x, y] = [34, 34]; const [W, H] = [cols * u, rows * u]; const out: string[] = [];
  for (const [c, r] of on) out.push(rect(x + c * u, y + r * u, u, u, 'p2'));
  for (const [c, r] of o.extra ?? []) out.push(rect(x + c * u, y + r * u, u, u, 'p5'));
  for (const i of span(0, cols)) out.push(seg([x + i * u, y], [x + i * u, y + H], 'soft'));
  for (const i of span(0, rows)) out.push(seg([x, y + i * u], [x + W, y + i * u], 'soft'));
  for (const i of span(0, cols - 1)) out.push(text([x + (i + 0.5) * u, y - (o.v ? 14 : 9)], String(i + 1), { size: 14, cls: 'ts' }));
  for (const i of span(0, rows - 1)) out.push(text([x - 18, y + (i + 0.5) * u + 5], 'ABCDEFGH'[i], { size: 14, cls: 'ts' }));
  if (o.v) out.push(seg([x + W / 2, y - 12], [x + W / 2, y + H + 14], 'l3 thick dash'), text([x + W / 2 + 12, y + H + 17], 'd', { cls: 't3' }));
  if (o.h) out.push(seg([x - 10, y + H / 2], [x + W + 14, y + H / 2], 'l3 thick dash'), text([x + W + 22, y + H / 2 + 5], 'd', { cls: 't3' }));
  if (o.centre) out.push(circ([x + W / 2, y + H / 2], 5, 'f3'), text([x + W / 2 + 13, y + H / 2 - 7], 'O', { cls: 't3' }));
  return svg(x + W + 34, y + H + 24, o.alt ?? `Lưới ${rows} hàng, ${cols} cột có một số ô được tô màu`, ...out);
}
