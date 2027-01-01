/** Biosphere, biomes, climate charts (L8.6; free to use in S8.4). */
import type { Svg } from '../types';
import { arrow, circ, path, poly, rect, seg, svg, text, type P } from './base';

const r1 = (n: number) => Math.round(n * 10) / 10;
const ell = (x: number, y: number, rx: number, ry: number, cls = 'f1', turn = 0) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${rx}" ry="${ry}" class="${cls}"${turn ? ` transform="rotate(${turn} ${r1(x)} ${r1(y)})"` : ''}/>`;
const fish = (x: number, y: number, s = 1, cls = 'f5') => ell(x, y, 10 * s, 5 * s, cls) + poly([[x + 8 * s, y], [x + 16 * s, y - 5 * s], [x + 16 * s, y + 5 * s]], cls) + circ([x - 6 * s, y - 1], 1.1 * s, 'f0');
const bird = (x: number, y: number, s = 1) => path(`M${x - 11 * s} ${y - 4 * s}q${6 * s} ${-5 * s} ${11 * s} ${4 * s}q${5 * s} ${-9 * s} ${11 * s} ${-4 * s}`, 'l1');
const tree = (x: number, y: number, s = 1, crown = 'f4') => seg([x, y], [x, y - 26 * s], 'l1 thick') + circ([x, y - 36 * s], 15 * s, crown) + circ([x - 11 * s, y - 28 * s], 10 * s, crown) + circ([x + 11 * s, y - 28 * s], 10 * s, crown);
const weed = (x: number, y: number, h = 26) => path(`M${x} ${y}q-6 ${-h / 4} 0 ${-h / 2}t0 ${-h / 2}`, 'l4 thick');
const star = (x: number, y: number, r = 7, cls = 'f3') => poly(Array.from({ length: 10 }, (_, i): P => { const a = (i * Math.PI) / 5 - Math.PI / 2; const k = i % 2 ? r * 0.42 : r; return [x + k * Math.cos(a), y + k * Math.sin(a)]; }), cls);

/** Slice through air, water and ground. `names` for the three spheres, or numbers to be named; `band` marks the biosphere. */
export function spheres(names: [string, string, string] = ['Khí quyển', 'Thủy quyển', 'Thạch quyển'], band = true): Svg {
  const land: P[] = [[0, 178], [40, 168], [84, 116], [108, 134], [128, 122], [168, 166], [214, 176], [250, 196], [300, 226], [480, 232], [480, 300], [0, 300]];
  return svg(480, 300, 'Mặt cắt gồm lớp không khí ở trên, vùng nước biển bên phải, đất đá bên dưới; có chim, cây, cá, giun đất',
    rect(214, 176, 266, 60, 'p2'), poly(land, 'p5'), poly([[0, 250], [130, 246], [260, 262], [480, 266], [480, 300], [0, 300]], 'fs'), seg([214, 176], [480, 176], 'l2'),
    bird(200, 62), bird(232, 76, 0.8), tree(28, 172, 0.9), tree(186, 171, 0.8), path('M62 212q5 -7 10 0t10 0t10 0', 'l3 thick'),
    fish(344, 214), fish(400, 218, 0.8, 'f3'), weed(300, 226, 22), weed(312, 227, 16),
    text([90, 50], names[0], { size: 17 }), text([380, 196], names[1], { size: 16, cls: 't2', at: 'middle' }), text([170, 286], names[2], { size: 17 }),
    ...(band ? [seg([4, 28], [476, 28], 'l3 dash'), seg([4, 247], [476, 247], 'l3 dash'), arrow([462, 120], [462, 32], 'l3'), arrow([462, 150], [462, 243], 'l3'), text([474, 141], 'Sinh quyển', { size: 17, cls: 't3', at: 'end' })] : []));
}

export type Biome = 'Đồng rêu đới lạnh' | 'Rừng lá kim phương Bắc' | 'Rừng rụng lá ôn đới' | 'Thảo nguyên' | 'Savan' | 'Sa mạc' | 'Rừng mưa nhiệt đới';
export const BIOMES: Biome[] = ['Đồng rêu đới lạnh', 'Rừng lá kim phương Bắc', 'Rừng rụng lá ôn đới', 'Thảo nguyên', 'Savan', 'Sa mạc', 'Rừng mưa nhiệt đới'];
export type Place = Biome | 'Nước ngọt' | 'Biển';

/** White in the dark look too. */
const snow = (pts: P[]) => `<polygon points="${pts.map((p) => p.map(r1).join(',')).join(' ')}" style="fill:#fff"/>`;
const legs = (xs: number[], y: number, h: number, cls = 'l1 thick') => xs.map((x) => seg([x, y], [x, y + h], cls)).join('');
const deer = (x: number, y: number) => ell(x, y, 17, 8) + legs([x - 11, x - 6, x + 7, x + 12], y + 4, 18) + seg([x - 13, y - 3], [x - 23, y - 14], 'l1 fat') + ell(x - 28, y - 16, 7, 4) + path(`M${x - 24} ${y - 19}q-4 -9 3 -18m-3 10l-8 -6m9 0l7 -5M${x - 22} ${y - 19}q6 -6 12 -14m-7 7l9 1`, 'l1');
const horse = (x: number, y: number) => ell(x, y, 19, 9) + legs([x - 13, x - 8, x + 9, x + 14], y + 4, 21) + seg([x - 14, y - 4], [x - 23, y - 18], 'l1 fat') + ell(x - 29, y - 19, 9, 4.5, 'f1', -30) + path(`M${x + 18} ${y - 3}q9 5 6 19`, 'l1 thick') + path(`M${x - 11} ${y - 8}l-9 -14`, 'l5 thick');
const giraffe = (x: number, y: number) => ell(x, y, 17, 9, 'f5', -14) + legs([x - 11, x - 7, x + 9, x + 13], y + 4, 32, 'l5 thick') + seg([x - 12, y - 5], [x - 25, y - 46], 'l5 fat') + ell(x - 30, y - 49, 8, 4, 'f5', -20) + seg([x - 26, y - 52], [x - 26, y - 59], 'l5') + [[-6, -3], [2, 1], [9, 3], [-17, -20], [-20, -31]].map(([a, b]) => circ([x + a, y + b], 2, 'f1')).join('');
const camel = (x: number, y: number) => ell(x, y, 20, 8, 'f1') + ell(x + 1, y - 9, 9, 8, 'f1') + legs([x - 14, x - 9, x + 10, x + 15], y + 4, 24) + path(`M${x - 17} ${y - 1}q-12 6 -14 -18`, 'l1 fat') + ell(x - 35, y - 20, 8, 4, 'f1');
const spruce = (x: number, y: number, s: number, cls = 'f4') => rect(x - 2 * s, y - 8 * s, 4 * s, 8 * s, 'f1') + [0, 1, 2].map((i) => poly([[x, y - (44 + i * 16) * s], [x - (19 - i * 5) * s, y - (8 + i * 17) * s], [x + (19 - i * 5) * s, y - (8 + i * 17) * s]], cls)).join('') + snow([[x, y - 76 * s], [x - 5 * s, y - 62 * s], [x + 5 * s, y - 62 * s]]);
const tuft = (x: number, y: number, h = 12, cls = 'l4') => path(`M${x - 5} ${y - h * 0.8}L${x} ${y}V${y - h}M${x} ${y}l5 ${-h * 0.8}`, cls);
const W = 260, H = 170;

/** What the picture shows, in words that do not give the name away, then the drawing. */
const SCENES: Record<Place, () => [string, string[]]> = {
  'Đồng rêu đới lạnh': () => ['Vùng đất bằng phẳng phủ tuyết loang lổ, không có cây cao, có đám rêu thấp và một con tuần lộc', [
    rect(0, 0, W, H, 'p2'), circ([214, 74], 12, 'f5'), poly([[0, 92], [60, 74], [120, 90], [190, 80], [260, 94], [260, 170], [0, 170]], 'f0'), path('M0 92L60 74L120 90L190 80L260 94', 'soft'),
    ...([[34, 122, 26], [96, 146, 34], [186, 152, 36], [234, 124, 20], [90, 112, 14]] as const).map(([x, y, a]) => path(`M${x - a} ${y}q${a * 0.5} -11 ${a} -7t${a} 7z`, 'f4')), ...([[52, 152], [140, 162], [222, 164]] as const).map(([x, y]) => circ([x, y], 4, 'f7')), deer(160, 114)]],
  'Rừng lá kim phương Bắc': () => ['Nhiều cây cao hình tháp nhọn mọc sát nhau, ngọn cây và mặt đất phủ tuyết', [
    rect(0, 0, W, H, 'p2'), ...[14, 52, 92, 132, 172, 212, 248].map((x, i) => spruce(x, 122, 0.92 + (i % 2) * 0.16, 'f7')), poly([[0, 116], [260, 116], [260, 170], [0, 170]], 'f0'), ...[34, 84, 142, 196, 240].map((x, i) => spruce(x, 150 + (i % 2) * 8, 1.25)), path('M0 164q60 -10 130 -2t130 -2', 'soft')]],
  'Rừng rụng lá ôn đới': () => ['Cây lá rộng tán tròn, lá vàng, cam, đỏ, nhiều lá rụng trên mặt đất', [
    rect(0, 0, W, 126, 'p2'), rect(0, 120, W, 50, 'p5'), ...[22, 78, 134, 190, 240].map((x, i) => tree(x, 128, 1.45, ['f5', 'f3', 'f5', 'f4', 'f3'][i])), ...[50, 108, 164, 218].map((x, i) => tree(x, 146, 1.6, ['f3', 'f5', 'f3', 'f5'][i])), ...Array.from({ length: 22 }, (_, i) => ell(8 + i * 11.6, 150 + ((i * 7) % 17), 3.6, 2, i % 3 ? 'f5' : 'f3', i * 37))]],
  'Thảo nguyên': () => ['Đồng cỏ rộng, gợn sóng, gần như không có cây to, có hai con ngựa', [
    rect(0, 0, W, H, 'p2'), poly([[0, 84], [50, 72], [110, 82], [180, 68], [260, 82], [260, 170], [0, 170]], 'p4'), path('M0 104q60 -14 130 0t130 -4', 'l4'), ...Array.from({ length: 34 }, (_, i) => tuft(6 + ((i * 97) % 249), 118 + ((i * i * 7 + i * 13) % 49), 11)), horse(180, 106), horse(96, 122)]],
  'Savan': () => ['Đồng cỏ cao màu vàng, lác đác vài cây tán dẹt như chiếc ô, có hươu cao cổ', [
    rect(0, 0, W, H, 'fs'), circ([42, 36], 14, 'f5'), rect(0, 112, W, 58, 'p5'), ...([[196, 122, 1], [92, 114, 0.55]] as const).map(([x, y, s]) => path(`M${x} ${y}V${y - 34 * s}M${x} ${y - 30 * s}l${-22 * s} ${-22 * s}M${x} ${y - 32 * s}l${24 * s} ${-20 * s}`, 'l1 thick') + ell(x, y - 56 * s, 46 * s, 9 * s, 'f4') + ell(x - 6 * s, y - 64 * s, 30 * s, 7 * s, 'f4')), giraffe(136, 112), ...Array.from({ length: 36 }, (_, i) => tuft(6 + ((i * 97) % 249), 136 + ((i * i * 7 + i * 13) % 31), 13, 'l5'))]],
  'Sa mạc': () => ['Cồn cát nối nhau dưới nắng gắt, rất ít cây, có một con lạc đà', [
    rect(0, 0, W, H, 'fs'), circ([212, 34], 17, 'f5'), ...Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return seg([212 + 22 * Math.cos(a), 34 + 22 * Math.sin(a)], [212 + 29 * Math.cos(a), 34 + 29 * Math.sin(a)], 'l5'); }), path('M0 116Q60 72 122 104T260 88V170H0Z', 'p5'), path('M0 116Q60 72 122 104T260 88', 'l5'), path('M0 148Q90 118 160 142T260 132', 'l5'), camel(128, 112), path('M222 160l-8 -12m8 12l2 -15m-2 15l9 -9', 'l1')]],
  'Rừng mưa nhiệt đới': () => ['Cây xanh rậm rạp nhiều tầng, dây leo quấn quanh thân, trời đang mưa', [
    rect(0, 0, W, H, 'p2'), rect(0, 60, W, 110, 'p4'), ...[30, 104, 176, 238].map((x, i) => rect(x - 4, 40, 8, 122, 'f1') + ell(x, 34 + (i % 2) * 8, 42, 20, 'f4') + ell(x - 14, 26 + (i % 2) * 8, 22, 14, 'f4')), ...[66, 142, 210].map((x) => rect(x - 2.5, 86, 5, 76, 'f1') + ell(x, 84, 32, 14, 'f7')), ...[10, 48, 88, 124, 160, 196, 246].map((x) => path(`M${x} 164q-14 -26 -20 -14m20 14q-3 -32 0 -34m0 34q14 -26 20 -14`, 'l4 thick')), path('M52 40q-14 40 6 62t4 58M150 44q18 34 0 62t6 50M206 46q-10 30 4 44', 'l4'), ...Array.from({ length: 20 }, (_, i) => { const x = 8 + ((i * 53) % 246); const y = 4 + ((i * 31) % 116); return seg([x, y], [x - 3, y + 9], 'l2'); })]],
  'Nước ngọt': () => ['Hồ nước có lá sen và hoa sen nổi trên mặt, cây cỏ ven bờ, dưới nước có cá', [
    rect(0, 0, W, 74, 'fs'), poly([[0, 58], [40, 66], [70, 80], [96, 140], [130, 158], [260, 160], [260, 170], [0, 170]], 'p5'), poly([[62, 76], [260, 76], [260, 160], [130, 158], [96, 140], [70, 80]], 'p2'), seg([62, 76], [260, 76], 'l2'), tree(20, 60, 0.8), ...[48, 56, 64].map((x) => seg([x, 78], [x + 2, 42], 'l4 thick')), ...[126, 176, 226].map((x) => ell(x, 76, 17, 4, 'f4') + path(`M${x} 78q-4 40 2 80`, 'l4')), ...[150, 204].map((x) => seg([x, 76], [x, 58], 'l4') + ell(x - 5, 52, 4, 8, 'f3', -25) + ell(x + 5, 52, 4, 8, 'f3', 25) + ell(x, 50, 4, 9, 'f3')), fish(152, 112), fish(204, 132, 0.9, 'f1')]],
  'Biển': () => ['Mặt nước có sóng, dưới nước có san hô, rong, sao biển, cá và sứa', [
    rect(0, 0, W, 34, 'fs'), rect(0, 32, W, 138, 'p2'), path('M0 34q16 -10 32 0t32 0t32 0t32 0t32 0t32 0t32 0t36 0', 'l2'), path('M0 154q60 -12 130 -2t130 -4V170H0Z', 'p5'), path('M40 154V122M40 140l-14 -16M40 134l14 -14M26 124v-8M54 120v-9', 'l3 fat'), path('M196 152V128M196 142l-12 -12M196 138l12 -14', 'l5 fat'), weed(86, 152, 40), weed(96, 152, 30), weed(236, 150, 44), star(134, 156, 8), fish(120, 76, 1.2), fish(196, 98), fish(152, 118, 0.8, 'f3'), path('M58 74a16 14 0 0 1 32 0z', 'f6'), ...[63, 71, 79, 86].map((x) => path(`M${x} 76q-4 8 0 14t0 12`, 'l6'))]],
};
export const scene = (p: Place): Svg => { const [alt, body] = SCENES[p](); return svg(W, H, alt, ...body, rect(1, 1, W - 2, H - 2, 'soft')); };

/** Northern half of the globe in belts, each named at the side. Simplified. */
export function belts(): Svg {
  const [cx, cy, R] = [170, 262, 226]; const rad = (d: number) => (d * Math.PI) / 180; const at = (d: number, s = 1): P => [cx + s * R * Math.cos(rad(d)) * 0.72, cy - R * Math.sin(rad(d))];
  const list: [number, number, string, string[]][] = [[0, 10, 'f4', ['Rừng mưa nhiệt đới']], [10, 20, 'p4', ['Savan']], [20, 32, 'f5', ['Sa mạc']], [32, 50, 'p5', ['Rừng rụng lá ôn đới (nơi ẩm)', 'Thảo nguyên (nơi khô hơn)']], [50, 66, 'f7', ['Rừng lá kim phương Bắc']], [66, 78, 'p7', ['Đồng rêu đới lạnh']], [78, 90, 'f0', ['Băng tuyết quanh năm']]];
  const out = list.map(([a, b, cls, names]) => {
    const side = (s: number) => Array.from({ length: 7 }, (_, i) => at(a + ((b - a) * i) / 6, s)); const m = at((a + b) / 2); const y = a >= 78 ? 22 : a >= 66 ? 46 : m[1];
    return poly([...side(-1), ...side(1).reverse()], `${cls} l1`) + seg([m[0], m[1]], [350, y], 'soft') + names.map((t, i) => text([356, y + 5 + (i - (names.length - 1) / 2) * 18], t, { size: 14, at: 'start' })).join('');
  });
  return svg(560, 300, 'Nửa cầu Bắc chia thành các dải từ Xích đạo lên cực, mỗi dải ứng với một khu sinh học', ...out, text([cx, 24], 'Cực Bắc', { size: 14 }), text([cx, 284], 'Xích đạo', { size: 14 }));
}

/** Sea from shore to open water, with three depths. Pass other names to ask for them. */
export function sea(o: { layers?: [string, string, string]; zones?: [string, string] } = {}): Svg {
  const [a, b, c] = o.layers ?? ['Tầng nước mặt', 'Tầng giữa', 'Tầng đáy']; const [z1, z2] = o.zones ?? ['Ven bờ', 'Vùng khơi'];
  return svg(480, 290, 'Mặt cắt biển từ bờ ra xa: sinh vật nổi ở trên, cá bơi ở giữa, sao biển và cua ở đáy',
    rect(40, 50, 440, 220, 'p2'), poly([[0, 40], [60, 50], [120, 96], [180, 118], [220, 200], [280, 244], [480, 252], [480, 290], [0, 290]], 'p5'), seg([60, 50], [480, 50], 'l2'), seg([134, 108], [480, 108], 'l2 dash'), seg([208, 196], [480, 196], 'l2 dash'), seg([184, 28], [184, 118], 'l1 dash'),
    ...Array.from({ length: 18 }, (_, i) => circ([206 + ((i * 53) % 150), 62 + ((i * 23) % 40)], i % 3 ? 2 : 3, i % 2 ? 'f4' : 'f3')), weed(108, 86, 24), weed(120, 95, 30), weed(150, 107, 34), fish(152, 72, 0.7, 'f3'),
    fish(256, 140, 1.5), fish(312, 168, 1.2, 'f1'), fish(236, 176, 0.9, 'f3'), star(300, 240, 9), star(384, 244, 8, 'f5'), ell(340, 240, 10, 6, 'f3') + path('M331 243l-8 6M349 243l8 6M332 238l-7 -7M348 238l7 -7', 'l3'),
    text([118, 20], z1, { size: 15 }), text([330, 20], z2, { size: 15 }), text([472, 84], a, { size: 15, at: 'end', cls: 't2' }), text([472, 157], b, { size: 15, at: 'end', cls: 't2' }), text([472, 222], c, { size: 15, at: 'end', cls: 't2' }));
}

/** Monthly mean temperature (°C) and rainfall (mm). WMO/NOAA normals 1991-2020, as tabulated on Wikipedia on 01/01/2027; °F and inches converted. */
export interface Station { city: string; land: string; biome: Biome; t: number[]; p: number[] }
export const STATIONS: Station[] = [
  { city: 'Utqiagvik', land: 'Hoa Kỳ', biome: 'Đồng rêu đới lạnh', t: [-24.2, -24.4, -23.6, -15.6, -5.2, 2.2, 5.4, 4.3, 0.9, -6, -14.6, -21.3], p: [4, 5, 5, 5, 7, 11, 25, 28, 20, 14, 9, 6] },
  { city: 'Arkhangelsk', land: 'Nga', biome: 'Rừng lá kim phương Bắc', t: [-11.6, -10.7, -5.5, 0.8, 7.5, 13.1, 16.5, 13.6, 8.8, 2.5, -4.2, -8.2], p: [42, 32, 31, 32, 48, 65, 75, 82, 62, 68, 51, 48] },
  { city: 'Fairbanks', land: 'Hoa Kỳ', biome: 'Rừng lá kim phương Bắc', t: [-22.4, -17.7, -11.8, 0.9, 10.2, 16.1, 17.2, 13.9, 7.7, -3.2, -15.5, -20.2], p: [15, 13, 10, 9, 14, 38, 57, 53, 34, 19, 19, 14] },
  { city: 'Warszawa', land: 'Ba Lan', biome: 'Rừng rụng lá ôn đới', t: [-1.5, -0.4, 3.2, 9.2, 14.3, 17.7, 19.7, 19.1, 14, 8.7, 3.8, -0.1], p: [31, 30, 29, 35, 56, 64, 82, 61, 50, 40, 36, 36] },
  { city: 'Berlin', land: 'Đức', biome: 'Rừng rụng lá ôn đới', t: [0.7, 1.6, 4.6, 9.7, 14.2, 17.6, 19.6, 19.2, 14.7, 9.6, 4.9, 1.8], p: [42, 30, 36, 28, 53, 60, 70, 52, 44, 40, 39, 39] },
  { city: 'Ulaanbaatar', land: 'Mông Cổ', biome: 'Thảo nguyên', t: [-21.3, -16.2, -6.7, 3, 10.2, 16.6, 19, 16.6, 10, 0.9, -10.6, -19], p: [2, 3, 5, 8, 22, 47, 75, 65, 28, 9, 6, 4] },
  { city: 'Saskatoon', land: 'Canada', biome: 'Thảo nguyên', t: [-14.3, -12.2, -5.1, 4.4, 11.6, 16.3, 19, 18.3, 12.9, 4.7, -4.6, -11.9], p: [13, 9, 11, 23, 38, 74, 60, 46, 33, 20, 14, 10] },
  { city: 'Bamako', land: 'Mali', biome: 'Savan', t: [24.9, 27.9, 30.6, 32.3, 31.6, 29.1, 26.8, 26.1, 26.7, 27.8, 26.7, 25.1], p: [2, 1, 4, 18, 71, 130, 227, 264, 176, 53, 2, 0] },
  { city: 'Tamale', land: 'Ghana', biome: 'Savan', t: [27.9, 30.1, 30.9, 29.8, 28.6, 26.8, 26, 25.8, 25.9, 27.3, 28.2, 27.5], p: [3, 10, 35, 82, 114, 140, 178, 189, 206, 106, 6, 3] },
  { city: 'Aswan', land: 'Ai Cập', biome: 'Sa mạc', t: [16.3, 18.6, 22.9, 28, 32.2, 34.4, 35.1, 35, 32.7, 29.2, 22.7, 17.6], p: [0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0] },
  { city: 'Riyadh', land: 'Ả Rập Xê Út', biome: 'Sa mạc', t: [14.6, 17.5, 21.5, 27.2, 33, 36, 36.8, 36.9, 33.7, 28.5, 21.4, 16.4], p: [15, 6, 21, 24, 5, 0, 0, 1, 0, 1, 11, 15] },
  { city: 'Singapore', land: 'Singapore', biome: 'Rừng mưa nhiệt đới', t: [26.8, 27.3, 27.8, 28.2, 28.6, 28.5, 28.2, 28.1, 28, 27.9, 27.2, 26.8], p: [222, 105, 152, 164, 164, 135, 147, 147, 125, 168, 252, 332] },
  { city: 'Belém', land: 'Brasil', biome: 'Rừng mưa nhiệt đới', t: [26.3, 26.1, 26.3, 26.5, 26.8, 26.9, 26.8, 27.1, 27.3, 27.3, 27.4, 27], p: [394, 438, 506, 466, 324, 206, 156, 129, 120, 136, 151, 284] },
];
export const rainOf = (s: Station) => s.p.reduce((a, b) => a + b, 0);
/** The top of the rain scale that suits a place, in mm. */
export const rainTop = (s: Station) => { const m = Math.max(...s.p); return m <= 90 ? 100 : m <= 280 ? 300 : 600; };

/** Rain in blue columns (right scale), temperature as a red line (left scale, always -30 to 40). `small` for use as an option. */
export function climate(s: Station, o: { top?: number; small?: boolean } = {}): Svg {
  const small = !!o.small; const [w, h] = small ? [250, 176] : [460, 290]; const top = o.top ?? rainTop(s); const [l, r, t, b] = small ? [30, 34, 26, 20] : [44, 48, 44, 30]; const f = small ? 11 : 13;
  const X = (i: number) => l + ((i + 0.5) * (w - l - r)) / 12; const T = (v: number) => h - b - ((v + 30) / 70) * (h - t - b); const Y = (v: number) => h - b - (v / top) * (h - t - b); const bw = ((w - l - r) / 12) * 0.66; const out: string[] = [];
  for (let v = -30; v <= 40; v += small ? 20 : 10) { const z = small ? v + 10 : v; if (z <= 40) out.push(seg([l, T(z)], [w - r, T(z)], z ? 'grid' : 'soft dash'), text([l - 5, T(z) + 4], String(z).replace('-', '−'), { size: f, at: 'end', cls: 't3' })); }
  const cut = small ? 2 : top === 100 ? 5 : 6; for (let k = 0; k <= cut; k++) { const v = (top / cut) * k; out.push(seg([w - r, Y(v)], [w - r + 4, Y(v)], 'l2'), text([w - r + 7, Y(v) + 4], String(v), { size: f, at: 'start', cls: 't2' })); }
  s.p.forEach((v, i) => { if (v) out.push(rect(X(i) - bw / 2, Y(v), bw, h - b - Y(v), 'f2')); });
  out.push(seg([l, h - b], [w - r, h - b], 'l1'), seg([l, t - 4], [l, h - b], 'l3'), seg([w - r, t - 4], [w - r, h - b], 'l2'), poly(s.t.map((v, i): P => [X(i), T(v)]), 'l3 thick', false), ...(small ? [] : s.t.map((v, i) => circ([X(i), T(v)], 3, 'f3'))));
  s.p.forEach((_, i) => { if (!small || i % 2 === 0) out.push(text([X(i), h - b + (small ? 14 : 18)], String(i + 1), { size: f })); });
  out.push(text([4, 14], '°C', { size: f + 1, at: 'start', cls: 't3' }), text([w - 4, 14], 'mm', { size: f + 1, at: 'end', cls: 't2' }), text([w / 2, 15], `Mưa cả năm: ${rainOf(s)} mm`, { size: f + 1 })); if (!small) out.push(text([w - r, h - 6], 'Tháng', { size: 12, at: 'start', cls: 'ts' }));
  return svg(w, h, 'Biểu đồ khí hậu của một địa điểm: cột là lượng mưa, đường là nhiệt độ trung bình từng tháng', ...out);
}
/** The same numbers as a table, six months in a row. */
export function climateTable(s: Station): Svg {
  const [x0, cw, rh] = [104, 56, 28]; const w = x0 + 6 * cw + 4; const out: string[] = [];
  [0, 1].forEach((k) => { const y = 4 + k * (rh * 3 + 12); out.push(rect(2, y, w - 4, rh, 'fs'), ...[0, 1, 2, 3].map((i) => seg([2, y + i * rh], [w - 2, y + i * rh], 'soft')));
    ['Tháng', 'Nhiệt độ (°C)', 'Mưa (mm)'].forEach((name, i) => out.push(text([8, y + 19 + i * rh], name, { size: 14, at: 'start', cls: ['t1', 't3', 't2'][i] })));
    for (let i = 0; i < 6; i++) { const m = k * 6 + i; [String(m + 1), String(s.t[m]).replace('.', ',').replace('-', '−'), String(s.p[m])].forEach((v, j) => out.push(text([x0 + (i + 0.5) * cw, y + 19 + j * rh], v, { size: 14 }))); } });
  return svg(w, 8 + 2 * (rh * 3) + 12, 'Bảng nhiệt độ trung bình và lượng mưa 12 tháng', ...out);
}
