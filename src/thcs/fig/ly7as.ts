/** Figures for light (physics, class 7): beams, shadows, plane mirrors, images, periscope. */
import type { Svg } from '../types';
import { span } from './ly7td';
import { angle, arrow, circ, dot, mid, path, poly, right, seg, svg, text, type P } from './base';

const rad = (d: number) => (d * Math.PI) / 180;
/** The point at distance l from p; the direction is counted from the right, upwards positive. */
export const go = (p: P, deg: number, l: number): P => [p[0] + l * Math.cos(rad(deg)), p[1] - l * Math.sin(rad(deg))];
/** A ray with its arrow head part of the way along. */
export const ray = (a: P, b: P, cls = 'l3', at = 0.55): string => { const m: P = [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at]; return arrow(a, m, cls) + seg(m, b, cls); };
/** A mirror from a to b with short strokes on its back; the back lies on the left when going from a to b. */
export const glass = (a: P, b: P, cls = 'l1'): string => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const k = Math.max(2, Math.round(l / 12)); return seg(a, b, `${cls} thick`) + Array.from({ length: k }, (_, i) => { const t = ((i + 0.5) * l) / k; const p: P = [a[0] + ux * t, a[1] + uy * t]; return seg(p, [p[0] + 7 * uy + 4 * ux, p[1] - 7 * ux + 4 * uy], 'soft'); }).join(''); };
/** An eye looking to the left or to the right. */
export const eye = (x: number, y: number, left = true) => `<g transform="translate(${x} ${y})${left ? '' : ' scale(-1 1)'}">${path('M12 -9Q-2 -8 -8 0Q-2 8 12 9', 'l1 f0')}${circ([-1, 0], 4, 'l2 f2')}</g>`;
const lamp = (p: P) => circ(p, 9, 'l5 p5') + [0, 45, 90, 135, 180, 225, 270, 315].map((d) => seg(go(p, d, 12), go(p, d, 17), 'l5')).join('');

export type Beam = 'song song' | 'hội tụ' | 'phân kì';
/** `count` rays, going to the right or, with `left`, to the left. */
export function beam(k: Beam, count = 3, left = false): Svg {
  const X = (x: number) => (left ? 210 - x : x); const spread = (a: number, b: number) => Array.from({ length: count }, (_, i) => a + ((b - a) * i) / (count - 1));
  const rays = k === 'song song' ? spread(22, 78).map((v): [P, P] => [[X(20), v], [X(190), v]]) : spread(14, 86).map((v): [P, P] => (k === 'hội tụ' ? [[X(20), v], [X(190), 50]] : [[X(20), 50], [X(190), v]]));
  return svg(210, 100, `Các tia sáng ${k === 'song song' ? 'song song với nhau' : k === 'hội tụ' ? 'cùng đi tới một điểm' : 'xuất phát từ một điểm và tỏa rộng ra'}`, ...rays.map(([a, b]) => ray(a, b)));
}
/** Making a narrow beam with holes in cards. */
export const holes = (straight = true): Svg => svg(370, 130, straight ? 'Ba lỗ trên ba tấm bìa thẳng hàng, ánh sáng từ đèn đi qua cả ba lỗ tới mắt' : 'Lỗ của tấm bìa ở giữa bị lệch lên, ánh sáng bị tấm bìa giữa chặn lại', lamp([28, 70]), ...[110, 190, 270].map((x, i) => { const y = !straight && i === 1 ? 42 : 70; return seg([x, 16], [x, y - 5], 'l1 thick') + seg([x, y + 5], [x, 116], 'l1 thick'); }), ray([48, 70], [straight ? 326 : 187, 70], 'l3', 0.3), eye(342, 70));
export const panel = svg(300, 150, 'Ánh sáng Mặt Trời chiếu vào tấm pin quang điện, dòng điện chạy tới làm quạt quay', lamp([36, 32]), arrow([58, 44], [104, 68], 'l5'), arrow([54, 56], [94, 84], 'l5'), poly([[96, 104], [122, 58], [172, 58], [146, 104]], 'l2 p2'), seg([109, 81], [159, 81], 'l2'), seg([113, 104], [139, 58], 'l2'), seg([130, 104], [156, 58], 'l2'), path('M146 100V122H238V84', 'l1'), circ([238, 60], 24, 'l1 f0'), ...[90, 210, 330].map((d) => path(`M238 60L${go([238, 60], d - 22, 18).map((v) => v.toFixed(1)).join(' ')}L${go([238, 60], d + 22, 18).map((v) => v.toFixed(1)).join(' ')}Z`, 'l7 p7')), text([134, 142], 'Pin quang điện', { size: 13 }), text([238, 142], 'Quạt', { size: 13 }));

/* ---------- shadows ---------- */
export interface Shade { /** Top and bottom of the source; equal for a point. */ s: [number, number]; xo: number; o: [number, number]; xc: number; rows: number }
/** Where the edges of the full and of the partial shadow fall on the screen. */
export function edges(d: Shade): { full: [number, number]; part: [number, number] } { const k = (d.xc - 1) / (d.xo - 1); const hit = (s: number, o: number) => s + (o - s) * k; return { full: [hit(d.s[0], d.o[0]), hit(d.s[1], d.o[1])], part: [hit(d.s[1], d.o[0]), hit(d.s[0], d.o[1])] }; }
/** Source on the left, body in the middle, screen on the right, on squared paper. Colours of the shadows are the same in light and dark. */
export function shadow(d: Shade, o: { shade?: boolean; /** Wrong drawings to choose from: no partial shadow, all of it dark, the two swapped. */ fake?: 'missing' | 'all' | 'swap'; rays?: boolean; pts?: [string, number][]; names?: boolean; grid?: boolean; cell?: number } = {}): Svg {
  const c = o.cell ?? 26; const [X, Y] = [(x: number) => 6 + x * c, (y: number) => (o.names ? 24 : 8) + y * c]; const W = X(d.xc) + (o.names ? 92 : 34); const H = Y(d.rows) + 8; const p = (x: number, y: number): P => [X(x), Y(y)]; const e = edges(d); const point = d.s[0] === d.s[1];
  const fill = (pts: P[], colour: string) => `<polygon points="${pts.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" style="fill:${colour};stroke:none"/>`; const [T, B] = [p(d.xo, d.o[0]), p(d.xo, d.o[1])]; const out: string[] = [];
  if (o.grid !== false) { for (let x = 0; x <= d.xc; x++) out.push(seg(p(x, 0), p(x, d.rows), 'grid')); for (let y = 0; y <= d.rows; y++) out.push(seg(p(0, y), p(d.xc, y), 'grid')); }
  const [pale, dark] = o.fake === 'swap' ? ['#4b5368', '#b4b9c6'] : [o.fake === 'all' ? '#4b5368' : '#b4b9c6', '#4b5368']; const partial = !point && o.fake !== 'missing';
  if (o.shade) { if (partial) out.push(fill([T, p(d.xc, e.part[0]), p(d.xc, e.part[1]), B], pale)); out.push(fill([T, p(d.xc, e.full[0]), p(d.xc, e.full[1]), B], dark)); }
  if (o.rays) { const from: [number, number, number][] = [[d.s[0], d.o[0], e.full[0]], [d.s[1], d.o[1], e.full[1]], ...(point ? [] : [[d.s[1], d.o[0], e.part[0]], [d.s[0], d.o[1], e.part[1]]] as [number, number, number][])]; out.push(...from.map(([s, , t]) => ray(p(1, s), p(d.xc, t), 'l5', 0.25))); }
  out.push(seg(p(d.xc, 0), p(d.xc, d.rows), 'l1 thick'), seg(T, B, 'l2 fat'), point ? dot(p(1, d.s[0]), 'f5', 6) : seg(p(1, d.s[0]), p(1, d.s[1]), 'l5 fat'));
  if (o.shade) { const strip = (a: number, b: number, colour: string) => `<line x1="${X(d.xc) + 6}" y1="${Y(a).toFixed(1)}" x2="${X(d.xc) + 6}" y2="${Y(b).toFixed(1)}" style="stroke:${colour};stroke-width:6;stroke-linecap:butt"/>`; if (partial) out.push(strip(e.part[0], e.full[0], pale), strip(e.full[1], e.part[1], pale)); out.push(strip(e.full[0], e.full[1], dark)); }
  if (o.names) { const side = (y: number, t: string) => text([X(d.xc) + 13, Y(y) + 5], t, { size: 13, at: 'start' }); out.push(text([X(1), 14], 'Nguồn', { size: 13, cls: 't5' }), text([X(d.xo), 14], 'Vật cản', { size: 13, cls: 't2' }), text([X(d.xc), 14], 'Màn', { size: 13 }), side((e.full[0] + e.full[1]) / 2, 'Vùng tối')); if (!point) out.push(side((e.part[0] + e.full[0]) / 2, 'Nửa tối'), side((e.part[1] + e.full[1]) / 2, 'Nửa tối')); }
  for (const [n, y] of o.pts ?? []) out.push(dot(p(d.xc, y), 'f3', 4), text([X(d.xc) + 12, Y(y) + 5], n, { size: 15, at: 'start', cls: 't3' }));
  return svg(Math.round(W), Math.round(H), `${point ? 'Nguồn sáng nhỏ' : 'Nguồn sáng rộng'} chiếu vào vật cản, phía sau là màn chắn${o.shade ? `, có vùng tối${point ? '' : ' và vùng nửa tối'}` : ''}`, ...out);
}
/** The lamp, a card and its shadow, for sizes. */
export const similar = (h: string, H: string, d: string, D: string): Svg => svg(350, 226, `Nguồn sáng nhỏ S, vật cao ${h} cách S ${d}, bóng cao ${H} trên màn cách S ${D}`, seg([284, 8], [284, 164], 'l1 thick'), ray([24, 86], [284, 8], 'l5', 0.25), ray([24, 86], [284, 164], 'l5', 0.25), seg([24, 86], [284, 86], 'soft dash'), seg([124, 56], [124, 116], 'l2 fat'), dot([24, 86], 'f5', 6), text([22, 70], 'S', { size: 15 }), text([134, 104], h, { size: 14, at: 'start', cls: 't2' }), text([292, 104], H, { size: 14, at: 'start' }), span([24, 178], [124, 178]), text([74, 172], d, { size: 13 }), span([24, 200], [284, 200]), text([154, 218], D, { size: 13 }), seg([124, 122], [124, 178], 'soft'), seg([284, 168], [284, 200], 'soft'), seg([24, 96], [24, 200], 'soft'));

/* ---------- reflection ---------- */
/** A ray on a level mirror. i: angle of incidence in degrees; the texts name angles. */
export function bounce(o: { i: number; names?: boolean; inc?: string; ref?: string; low?: string; lowRef?: string; whole?: string; marks?: boolean; noRef?: boolean }): Svg {
  const I: P = [160, 160]; const [S, R, N] = [go(I, 90 + o.i, 130), go(I, 90 - o.i, 130), go(I, 90, 138)]; const [A, B]: P[] = [[24, 160], [296, 160]]; const out = [glass(B, A), ray(S, I), ...(o.noRef ? [] : [ray(I, R, 'l2')]), ...(o.whole ? [] : [seg(I, N, 'soft dash')])];
  if (o.inc) out.push(angle(S, I, N, { r: o.i < 35 ? 76 : 46, label: o.inc })); if (o.ref) out.push(angle(N, I, R, { r: 46, label: o.ref, cls: 'l2' })); if (o.low) out.push(angle(A, I, S, { r: 34, label: o.low })); if (o.lowRef) out.push(angle(R, I, B, { r: 34, label: o.lowRef, cls: 'l2' })); if (o.whole) out.push(angle(S, I, R, { r: 30 }), text([I[0], I[1] - Math.max(42, 24 / Math.tan(rad(o.i)) + 4)], o.whole, { size: 14, cls: 't3' }));
  if (o.names) out.push(text([S[0] - 10, S[1] + 2], 'S'), text([R[0] + 12, R[1] + 2], 'R'), text([N[0] + 14, N[1] + 8], 'N'), text([I[0], I[1] + 24], 'I'), right(N, I, B));
  if (o.marks) { const near = (p: P, t: string, dx: number, dy = 0) => text([p[0] + dx, p[1] + dy], t, { cls: 't3', size: 17 }); out.push(near(mid(S, I), '1', -15, 17), near(mid(R, I), '2', 15, 17), near(N, '3', 12, 10), near(go(I, 90 + o.i / 2, 62), '4', 0, 4), near(go(I, 90 - o.i / 2, 62), '5', 0, 4), angle(S, I, N, { r: 42 }), angle(N, I, R, { r: 42, cls: 'l2' })); }
  return svg(320, 190, `Tia tới gặp gương phẳng tại I${o.noRef ? '' : ' rồi phản xạ'}, đường nét đứt là pháp tuyến`, ...out);
}
/** The mirror turned about I while the incoming ray stays. */
export function turned(i: number, a: number, label = 'α'): Svg {
  const I: P = [170, 160]; const S = go(I, 90 + i, 130); const [R1, R2] = [go(I, 90 - i, 130), go(I, 90 - i - 2 * a, 130)];
  return svg(340, 236, 'Giữ nguyên tia tới, gương quay quanh điểm tới I, tia phản xạ quay theo', seg([50, 160], [290, 160], 'soft dash'), glass(go(I, -a, 120), go(I, 180 - a, 120)), ray(S, I), ray(I, R1, 'l2 dash', 0.7), ray(I, R2, 'l2', 0.7), angle([290, 160], I, go(I, -a, 100), { r: 78, label }), text([S[0] - 10, S[1] + 4], 'S'), text([R1[0] + 14, R1[1] + 4], 'R₁'), text([R2[0] + 14, R2[1] + 4], 'R₂'), text([I[0] - 6, I[1] + 28], 'I'));
}
/** Sunlight sent straight down a well; `mirror` draws the answer. */
export function well(h: number, mirror = false): Svg {
  const I: P = [180, 100]; const S = go(I, 180 - h, 100); const m = 45 + h / 2; const down: P = [180, 196];
  return svg(330, 214, 'Tia sáng Mặt Trời chiếu xiên xuống điểm I, cần phản xạ thẳng đứng xuống giếng', seg([60, 100], [300, 100], 'soft dash'), ...(mirror ? [glass(go(I, 180 - m, 50), go(I, -m, 50))] : []), ray(S, I), ray(I, down, 'l2'), angle(S, I, [60, 100], { r: 40, label: `${h}°` }), path('M152 212V160M208 160V212', 'l1 thick'), seg([40, 160], [152, 160], 'l1'), seg([208, 160], [310, 160], 'l1'), text([S[0] - 8, S[1] + 14], 'S', { at: 'end' }), text([168, 122], 'I', { size: 15 }), text([260, 180], 'Miệng giếng', { size: 13 }), text([290, 92], 'nằm ngang', { size: 12, cls: 'ts' }), ...(mirror ? [text([go(I, 180 - m, 58)[0] + 8, go(I, 180 - m, 58)[1] + 6], 'gương', { size: 13, at: 'start' })] : []));
}
/** Parallel rays on a smooth or a rough surface, each obeying the law at its own spot. */
export function surface(rough: boolean, small = false): Svg {
  const tilts = rough ? [-11, 9, -4, 12, -8, 3] : [0, 0, 0, 0, 0, 0]; const w = 42; let y = 128; const line: P[] = [[30, y]]; const out: string[] = [];
  tilts.forEach((t, i) => { const y2 = y - w * Math.tan(rad(t)); const m: P = [30 + (i + 0.5) * w, (y + y2) / 2]; line.push([30 + (i + 1) * w, y2]); y = y2; if (i > 0 && i < 5) { out.push(ray(go(m, 130, 92), m, 'l3', 0.45), ray(m, go(m, 50 + 2 * t, 92), 'l2', 0.7)); } });
  return svg(312, small ? 146 : 160, rough ? 'Bề mặt nhám: chùm tia tới song song bị phản xạ theo nhiều hướng khác nhau' : 'Bề mặt nhẵn: chùm tia tới song song cho chùm tia phản xạ song song', poly([...line, [282, 144], [30, 144]], 'fs'), poly(line, 'l1 thick', false), ...out);
}

/* ---------- squared paper ---------- */
export interface Paper { cols: number; rows: number; cell?: number }
export type Mir = { at: P; kind: 'h' | 'v' | 'd'; from: number; to: number };
/** Lattice drawing; `draw` turns lattice points into places on the page. */
export function paper(o: Paper, alt: string, draw: (p: (x: number, y: number) => P) => string[]): Svg {
  const c = o.cell ?? 28; const p = (x: number, y: number): P => [8 + x * c, 8 + y * c]; const out: string[] = []; for (let x = 0; x <= o.cols; x++) out.push(seg(p(x, 0), p(x, o.rows), 'grid')); for (let y = 0; y <= o.rows; y++) out.push(seg(p(0, y), p(o.cols, y), 'grid'));
  return svg(o.cols * c + 16, o.rows * c + 16, alt, ...out, ...draw(p));
}
/** Which way does it go? S and I are joined; the named points are the choices. */
export const aim = (o: Paper & { S: P; I: P; mirror: [P, P]; pts: [string, P][]; answer?: P; normal?: P }): Svg => paper(o, 'Tia tới SI gặp gương tại I trên giấy kẻ ô, có bốn điểm để chọn', (p) => [glass(p(...o.mirror[0]), p(...o.mirror[1])), ...(o.normal ? [seg(p(...o.I), p(...o.normal), 'soft dash')] : []), ray(p(...o.S), p(...o.I)), ...(o.answer ? [ray(p(...o.I), p(...o.answer), 'l2')] : []), dot(p(...o.S)), dot(p(...o.I)), text([p(...o.S)[0] - 12, p(...o.S)[1] - 6], 'S'), text([p(...o.I)[0] + 13, p(...o.I)[1] + 19], 'I'), ...o.pts.flatMap(([n, q]) => [dot(p(...q), 'f2', 4.5), text([p(...q)[0] + 13, p(...q)[1] - 7], n, { cls: 't2' })])]);
/** An upright or level mirror with shapes on squared paper. */
export const images = (o: Paper & { x: number; body: P[]; image?: P[]; pts?: [string, P][]; join?: boolean }): Svg => paper(o, 'Vật trước gương phẳng trên giấy kẻ ô', (p) => [glass(p(o.x, 0), p(o.x, o.rows)), ...(o.body.length > 1 ? [poly(o.body.map((q) => p(...q)), 'l3 p3 thick')] : [dot(p(...o.body[0]), 'f3', 5), text([p(...o.body[0])[0], p(...o.body[0])[1] - 11], 'S', { cls: 't3' })]), ...(o.image ? [poly(o.image.map((q) => p(...q)), 'l2 dash')] : []), ...(o.pts ?? []).flatMap(([n, q]) => [dot(p(...q), 'f2', 4.5), text([p(...q)[0] + 13, p(...q)[1] - 7], n, { cls: 't2' })])]);
/** Seen from above: a mirror along the top line from a to b, an eye M and small things in front. */
export const field = (o: Paper & { a: number; b: number; M: P; pts: [string, P][]; back?: number; show?: boolean }): Svg => { const k = o.back ?? 0; return paper({ ...o, rows: o.rows + k }, 'Nhìn từ trên xuống: gương phẳng, mắt M và các vật nhỏ ở trước gương', (p) => { const [A, B, E]: P[] = [p(o.a, k), p(o.b, k), p(o.M[0], k - o.M[1])]; const far = (q: P): P => { const t = (p(0, k + o.rows)[1] - E[1]) / (q[1] - E[1]); let s = t; const x = E[0] + (q[0] - E[0]) * t; const [l, r] = [p(0, 0)[0], p(o.cols, 0)[0]]; if (x < l) s = (l - E[0]) / (q[0] - E[0]); if (x > r) s = (r - E[0]) / (q[0] - E[0]); return [E[0] + (q[0] - E[0]) * s, E[1] + (q[1] - E[1]) * s]; };
  return [...(o.show ? [dot(E, 'f2', 4), text([E[0] + 14, E[1] + 5], 'M′', { cls: 't2' }), seg(E, A, 'l2 dash'), seg(E, B, 'l2 dash'), arrow(A, far(A), 'l2'), arrow(B, far(B), 'l2')] : []), glass(A, B), dot(p(o.M[0], k + o.M[1]), 'f1', 5), text([p(o.M[0], 0)[0] + 14, p(0, k + o.M[1])[1] + 5], 'M'), ...o.pts.flatMap(([n, q]) => { const s = p(q[0], k + q[1]); return [dot(s, 'f3', 4.5), text([s[0] + 12, s[1] - 6], n, { cls: 't3' })]; })]; }); };

/** A clock face without figures, hands as at h:m. */
export function clock(h: number, m: number): Svg { const c: P = [84, 84]; const at = (d: number, l: number) => go(c, 90 - d, l); return svg(168, 168, 'Mặt đồng hồ kim không ghi số, nhìn thấy trong gương', circ(c, 76, 'l1 thick f0'), ...Array.from({ length: 60 }, (_, i) => seg(at(i * 6, i % 5 ? 70 : i % 15 ? 63 : 58), at(i * 6, 73), i % 5 ? 'soft' : 'l1')), seg(c, at((h % 12) * 30 + m / 2, 36), 'l1 fat'), seg(c, at(m * 6, 58), 'l2 thick'), dot(c, 'f1', 5)); }

/* ---------- uses of mirrors ---------- */
/** The tube seen from the side: window on the left at the top, eye below. */
export function periscope(top: '\\' | '/', low: '\\' | '/', o: { light?: boolean; eyeLeft?: boolean; names?: boolean } = {}): Svg {
  const [T, L]: P[] = [[106, 42], [106, 142]]; const m = (p: P, k: string) => (k === '\\' ? (p === T ? glass([p[0] - 17, p[1] - 17], [p[0] + 17, p[1] + 17]) : glass([p[0] + 17, p[1] + 17], [p[0] - 17, p[1] - 17])) : glass([p[0] + 17, p[1] - 17], [p[0] - 17, p[1] + 17])); const left = o.eyeLeft;
  return svg(212, 176, 'Kính tiềm vọng nhìn từ bên cạnh: ống thẳng đứng, một gương ở trên, một gương ở dưới', path(left ? 'M82 24V14H130V170H82V160M82 124V60' : 'M82 24V14H130V124M130 160V170H82V60', 'l1'), m(T, top), m(L, low), ...(o.light ? [ray([14, 42], T, 'l3'), ray(T, L, 'l3'), ray(L, left ? [34, 142] : [178, 142], 'l3')] : [arrow([14, 42], [66, 42], 'l3')]), eye(left ? 24 : 188, 142, !left), ...(o.names ? [text([150, 40], '1', { cls: 't3' }), text([66, 148], '2', { cls: 't3' })] : []));
}
/** Head to foot in a wall mirror of the smallest height. */
export const wholeBody = (show = true): Svg => { const [top, brow, foot] = [34, 50, 194]; const body = (x: number, cls: string) => circ([x, 46], 12, `${cls} f0`) + seg([x, 58], [x, 124], cls) + poly([[x - 14, foot], [x, 124], [x + 14, foot]], cls, false) + poly([[x - 17, 104], [x, 74], [x + 17, 104]], cls, false); const [a, b] = [(top + brow) / 2, (brow + foot) / 2];
  return svg(370, 222, 'Người đứng trước gương treo tường, ảnh ở phía sau gương; các tia sáng từ đỉnh đầu và bàn chân tới mắt', seg([10, foot], [360, foot], 'l1'), body(70, 'l1'), body(300, 'l2 dash'), ...(show ? [seg([185, 20], [185, foot], 'soft')] : []), glass([185, a], [185, b]), ray([70, top], [185, a], 'l3'), ray([185, a], [76, brow], 'l3'), ray([70, foot], [185, b], 'l3'), ray([185, b], [76, brow], 'l3'), seg([185, a], [300, top], 'soft dash'), seg([185, b], [300, foot], 'soft dash'), text([198, a - 2], 'A', { cls: 't3' }), text([203, b - 1], 'B', { cls: 't3' }), text([50, 38], 'Đ', { size: 14 }), text([50, 56], 'M', { size: 14 }), text([48, 190], 'C', { size: 14 }), text([70, 214], 'Người', { size: 13 }), text([185, 214], 'Gương', { size: 13 }), text([300, 214], 'Ảnh', { size: 13 })); };
/** Two mirrors at a right angle send light back the way it came. */
export const corner = svg(260, 190, 'Hai gương phẳng vuông góc, tia sáng phản xạ lần lượt trên hai gương', glass([210, 160], [30, 160]), glass([210, 20], [210, 160]), ray([40, 60], [140, 160], 'l3'), ray([140, 160], [210, 90], 'l3'), ray([210, 90], [140, 20], 'l3'), text([30, 54], 'S'), text([140, 184], 'I'), text([230, 94], 'K'), text([128, 20], 'R'));
