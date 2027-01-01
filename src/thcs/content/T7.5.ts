import { circ, dot, pie, poly, rect, seg, svg, text, type P } from '../fig/base';
import { box, n, opts, q, round, tf } from '../kit';
import type { Chapter, Ex, Rand, Rich, Svg } from '../types';

/* ---------- Figures ---------- */
interface Line { items: string[]; v: number[]; /** A second broken line. */ w?: number[]; names?: [string, string]; step: number; to: number; /** Where the vertical axis starts, 0 unless told. */ from?: number; unit: string; values?: boolean; /** Segments to colour red, by the place of their left end. */ hot?: number[]; small?: boolean }
const comma = (x: number) => String(round(x, 2)).replace('.', ',').replace('-', '−');
function lines(o: Line): Svg {
  const from = o.from ?? 0; const [W, H] = o.small ? [230, 160] : [Math.max(340, o.items.length * 64 + 62), 250]; const [l, b, t] = [44, 32, o.names ? 46 : 32]; const fs = o.small ? 11 : 13;
  const slot = (W - l - 10) / o.items.length; const X = (i: number) => l + slot * (i + 0.5); const Y = (v: number) => H - b - ((v - from) / (o.to - from)) * (H - b - t); const out: string[] = [];
  for (let k = 0; from + k * o.step <= o.to + 1e-9; k++) { const v = from + k * o.step; out.push(seg([l, Y(v)], [W - 8, Y(v)], k ? 'grid' : 'l1'), text([l - 5, Y(v) + 4], comma(v), { size: o.small ? 11 : 12, at: 'end', cls: 'ts' })); }
  out.push(seg([l, Y(from)], [l, Y(o.to) - 8]));
  o.items.forEach((x, i) => out.push(seg([X(i), Y(from)], [X(i), Y(from) + 5]), text([X(i), H - 11], x, { size: fs })));
  const draw = (v: number[], c: string, up: boolean) => { const pts = v.map((y, i): P => [X(i), Y(y)]); out.push(poly(pts, `l${c} thick`, false)); if (up) o.hot?.forEach((i) => out.push(seg(pts[i], pts[i + 1], 'l3 thick'))); pts.forEach((p, i) => { out.push(dot(p, `f${c}`, o.small ? 3 : 4)); const dip = (i === 0 || v[i - 1] > v[i]) && (i === v.length - 1 || v[i + 1] > v[i]) && p[1] + 24 < Y(from); if (!o.values) return; const label = comma(v[i]); const above = up && !dip;
    // A steep part next to a label above its point would cross it: move the label to the other side.
    const half = label.length * fs * 0.3 + 3; const push = (k: number) => (above && v[k] > v[i] ? Math.max(0, half - (10 * Math.abs(pts[k][0] - p[0])) / (p[1] - pts[k][1])) : 0); out.push(text([p[0] + push(i - 1) - push(i + 1), p[1] + (above ? -10 : 19)], label, { size: fs })); }); };
  if (o.w) draw(o.w, '5', false);
  draw(o.v, '2', true);
  out.push(text([4, 14], `(${o.unit})`, { size: fs, at: 'start', cls: 'ts' }));
  if (o.names) { let x = W - 8; [1, 0].forEach((j) => { const s = o.names![j]; out.push(text([x, 14], s, { size: 13, at: 'end' })); x -= s.length * 7.4 + 8; out.push(seg([x - 20, 10], [x, 10], `${['l2', 'l5'][j]} thick`)); x -= 34; }); }
  const say = (v: number[]) => o.items.map((x, i) => `${x}: ${comma(v[i])}`).join(', ');
  return svg(W, H, `Biểu đồ đoạn thẳng, trục đứng từ ${comma(from)} đến ${comma(o.to)} (${o.unit}). ${o.names ? `${o.names[0]}: ` : ''}${say(o.v)}${o.w ? `. ${o.names?.[1] ?? 'Đường thứ hai'}: ${say(o.w)}` : ''}`, ...out);
}
const share = (items: string[], p: number[], label?: string[]): Svg => pie(items.map((name, i) => ({ name, v: p[i], label: label ? label[i] : `${comma(p[i])}%` })), `Biểu đồ hình quạt tròn. ${items.map((x, i) => `${x}: ${label ? label[i] : `${comma(p[i])}%`}`).join('; ')}`);
/** A school with four classes of age, a fair sample and a one-sided one. */
const sampleFig: Svg = (() => {
  const cls = ['f2', 'f5', 'f4', 'f3']; const out: string[] = [];
  const cloud = (x: number, y: number, list: number[], per: number) => list.map((c, i) => circ([x + (i % per) * 19, y + Math.floor(i / per) * 19], 6.5, cls[c])).join('');
  out.push(rect(8, 30, 178, 122, 'l1 f0', 10), cloud(26, 53, Array.from({ length: 40 }, (_, i) => (i * 3 + Math.floor(i / 8)) % 4), 8), text([97, 20], 'Cả trường (tổng thể)', { size: 14 }));
  out.push(rect(222, 30, 178, 50, 'l4 f0', 10), cloud(244, 55, [0, 1, 2, 3, 0, 1, 2, 3], 8), text([311, 20], 'Mẫu có đủ các khối', { size: 14, cls: 't4' }));
  out.push(rect(222, 116, 178, 50, 'l3 f0', 10), cloud(244, 141, [0, 0, 0, 0, 0, 0, 0, 0], 8), text([311, 106], 'Mẫu chỉ có một khối', { size: 14, cls: 't3' }));
  ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'].forEach((x, i) => out.push(circ([22 + i * 96, 188], 6, cls[i]), text([33 + i * 96, 193], x, { size: 13, at: 'start' })));
  return svg(410, 204, 'Cả trường gồm học sinh bốn khối. Một mẫu có đủ học sinh bốn khối, mẫu còn lại chỉ gồm học sinh một khối', ...out);
})();

/* ---------- Drawing numbers ---------- */
function until<T>(make: () => T, ok: (x: T) => boolean): T { for (let i = 0; i < 20000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers found'); }
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const distinct = (v: number[]) => new Set(v).size === v.length;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const low = (s: string) => s[0].toLowerCase() + s.slice(1);
/** Remarks on wrong numbers; those equal to the right one or repeated are left out. */
const slips = (right: number, ...list: [number, Rich][]): Record<string, Rich> => { const out: Record<string, Rich> = {}; const used = [right]; for (const [v, why] of list) if (!used.some((u) => Math.abs(u - v) < 1e-6)) { used.push(v); out[String(round(v, 6))] = why; } return out; };
/** Four different shares of a whole, multiples of 5, from 10% to 45%. */
const shares = (r: Rand) => until(() => { const a = [0, 0, 0].map(() => 5 * r.int(2, 9)); return [...a, 100 - sum(a)]; }, (v) => v[3] >= 10 && v[3] <= 45 && distinct(v));

/* ---------- T7.5.01 ---------- */
const TYPES = ['Số liệu', 'Không là số, sắp thứ tự được', 'Không là số, không sắp thứ tự được'];
const DATA: [string, number, string][] = [
  ['Số anh chị em ruột của mỗi bạn', 0, 'giá trị là 0; 1; 2...'], ['Chiều cao của mỗi bạn', 0, 'giá trị là số đo như 152 cm'], ['Thời gian đi từ nhà đến trường', 0, 'giá trị là số phút'], ['Nhiệt độ ngoài trời lúc 12 giờ mỗi ngày', 0, 'giá trị là số độ'], ['Số bàn thắng của đội bóng trong mỗi trận', 0, 'giá trị là 0; 1; 2...'], ['Khối lượng của mỗi chiếc cặp sách', 0, 'giá trị là số kilôgam'], ['Số cuốn sách mỗi bạn đọc trong tháng', 0, 'giá trị là 0; 1; 2...'], ['Quãng đường mỗi vận động viên chạy được', 0, 'giá trị là số kilômét'], ['Điểm kiểm tra môn Toán của mỗi bạn', 0, 'giá trị là số từ 0 đến 10'], ['Nhịp tim của mỗi bạn sau khi chạy', 0, 'giá trị là số lần đập trong một phút'], ['Lượng mưa của mỗi tháng', 0, 'giá trị là số milimét'],
  ['Mức độ hài lòng của khách hàng', 1, 'chưa hài lòng, hài lòng, rất hài lòng là các mức tăng dần'], ['Xếp loại học tập của mỗi bạn', 1, 'Chưa đạt, Đạt, Khá, Tốt là các mức tăng dần'], ['Cỡ áo đồng phục ghi bằng chữ', 1, 'S, M, L, XL là các cỡ lớn dần'], ['Loại huy chương của mỗi vận động viên', 1, 'đồng, bạc, vàng là các bậc cao dần'], ['Mức độ đọc sách ghi bằng lời', 1, 'không bao giờ, thỉnh thoảng, thường xuyên là các mức tăng dần'], ['Cấp học của mỗi người dự thi', 1, 'tiểu học, trung học cơ sở, trung học phổ thông là các cấp cao dần'], ['Độ cay của món ăn ghi bằng lời', 1, 'không cay, cay vừa, rất cay là các mức tăng dần'], ['Trình độ bơi của mỗi bạn', 1, 'chưa biết bơi, biết bơi, bơi giỏi là các mức tăng dần'], ['Mức nước hồ ghi bằng lời', 1, 'thấp, trung bình, cao là các mức tăng dần'],
  ['Môn thể thao yêu thích của mỗi bạn', 2, 'bóng đá không cao hơn hay thấp hơn cầu lông'], ['Phương tiện đến trường của mỗi bạn', 2, 'xe đạp, xe buýt, đi bộ chỉ là các tên gọi'], ['Màu sắc của mỗi chiếc áo', 2, 'xanh, đỏ, trắng chỉ là các tên gọi'], ['Nhóm máu của mỗi người', 2, 'A, B, AB, O chỉ là tên các nhóm'], ['Loài vật nuôi trong mỗi gia đình', 2, 'chó, mèo, gà chỉ là các tên gọi'], ['Quê của mỗi bạn', 2, 'tên các tỉnh, thành phố không có bậc cao thấp'], ['Loại quả mỗi bạn thích nhất', 2, 'cam, xoài, ổi chỉ là các tên gọi'], ['Thể loại phim mỗi bạn hay xem', 2, 'phim hài, phim hoạt hình chỉ là các tên gọi'], ['Nhạc cụ mỗi bạn đang học', 2, 'đàn tranh, sáo, trống chỉ là các tên gọi'],
];
const HINT = ['Hỏi trước: giá trị thu được có phải là số không? Nếu không, hỏi tiếp: xếp được từ thấp đến cao không?'];
function classify(r: Rand): Ex {
  if (r.yes(0.4)) { const [t, k, w] = r.pick(DATA); return { ask: `Dữ liệu "**${low(t)}**" thuộc loại nào?`, field: { k: 'choice', options: [TYPES[k], ...TYPES.filter((_, i) => i !== k)], show: TYPES }, steps: [HINT[0], `${cap(w)}. Vậy đây là ${k ? `dữ liệu ${low(TYPES[k])}` : 'số liệu'}.`] }; }
  const k = r.int(0, 2); const good = r.pick(DATA.filter((x) => x[1] === k)); const rest = [0, 1, 2].filter((x) => x !== k); const [a, b] = rest.map((m) => r.mix(DATA.filter((x) => x[1] === m))); const bad = r.mix([a[0], b[0], r.yes() ? a[1] : b[1]]);
  return { ask: `Dữ liệu nào **${['là số liệu', 'không là số nhưng sắp thứ tự được', 'không là số và không sắp thứ tự được'][k]}**?`, field: opts(good[0], ...bad.map((x) => x[0])), steps: [`${good[0]}: ${good[2]}. Đây là dữ liệu cần tìm.`, `Các dữ liệu khác: ${bad.map((x) => `${low(x[0])} (${low(TYPES[x[1]])})`).join('; ')}.`] };
}
const PRODUCTS: [string, string, string][] = [['Một hãng kem đánh răng', 'người dùng', 'hài lòng'], ['Một trung tâm dạy vẽ', 'phụ huynh', 'hài lòng với lớp học'], ['Một ứng dụng học từ vựng', 'người dùng', 'thấy mình tiến bộ'], ['Một hãng giày thể thao', 'khách hàng', 'sẽ mua lại'], ['Một quán ăn', 'khách', 'thấy món ăn ngon']];
/** 90% of those who answered, but few answered. */
function boast(r: Rand): Ex {
  const [who, them, what] = r.pick(PRODUCTS); const [N, M, p] = until(() => [100 * r.int(2, 10), 20 * r.int(1, 12), r.pick([70, 75, 80, 85, 90, 95])], ([a, b, c]) => b / a >= 0.1 && b / a <= 0.4 && Number.isInteger((b * c) / 100) && Number.isInteger((b * c) / a)); const k = (M * p) / 100; const real = (k * 100) / N;
  return { ask: `${who} quảng cáo: "**${p}% ${them} ${what}!**". Thật ra họ gửi phiếu hỏi cho $${n(N)}$ ${them}, chỉ $${M}$ người trả lời, và $${p}\\%$ là tính trên số người trả lời.`, field: { k: 'blanks', items: [{ label: `Số ${them} trả lời là ${what}:`, answer: k, unit: 'người' }, { label: 'Số đó chiếm bao nhiêu phần trăm những người được gửi phiếu?', answer: real, unit: '%' }] }, steps: [`Số người đó: $${M} \\cdot \\frac{${p}}{100} = ${k}$ (người).`, `So với cả $${n(N)}$ người được gửi phiếu: $\\frac{${k}}{${N}} \\cdot 100\\% = ${n(real)}\\%$.`, `Ta không biết $${n(N - M)}$ người không trả lời nghĩ gì. Vì vậy câu "${p}% ${them}" gây hiểu nhầm: phải nói rõ là $${p}\\%$ của **những người đã trả lời**.`], slips: { [`${k} | ${p}`]: `$${p}\\%$ là tính trên $${M}$ người trả lời, chưa phải trên $${n(N)}$ người được gửi phiếu.` } };
}

/* ---------- T7.5.02 ---------- */
/** What is counted; `of` when the unit alone does not say it. */
const count = (c: { u: string; of?: string }) => `số ${c.of ?? c.u}`;
const PARTS: { t: string; u: string; of?: string; items: string[] }[] = [
  { t: 'Phương tiện đến trường của học sinh một trường', u: 'học sinh', items: ['Đi bộ', 'Xe đạp', 'Xe buýt', 'Xe máy'] }, { t: 'Các loại sách trong một thư viện', u: 'cuốn', of: 'sách', items: ['Truyện', 'Khoa học', 'Lịch sử', 'Loại khác'] },
  { t: 'Các loại cây trong một vườn quả', u: 'cây', items: ['Cam', 'Bưởi', 'Xoài', 'Ổi'] }, { t: 'Môn thể thao yêu thích của học sinh một trường (mỗi bạn chọn một môn)', u: 'học sinh', items: ['Bóng đá', 'Cầu lông', 'Bơi', 'Bóng rổ'] },
  { t: 'Số vé các loại phim một rạp bán được trong ngày', u: 'vé', items: ['Hoạt hình', 'Hài', 'Phiêu lưu', 'Tài liệu'] }, { t: 'Các loại bánh một cửa hàng bán được trong tuần', u: 'chiếc', of: 'bánh', items: ['Bánh mì', 'Bánh bao', 'Bánh giò', 'Bánh nếp'] },
];
const pct = (x: number) => `${n(x)}\\%`;
function readPie(r: Rand): Ex {
  const c = r.pick(PARTS); const p = shares(r); const fig = share(c.items, p); const ask = `Biểu đồ cho biết ${low(c.t)}.`; const [i, j] = r.mix([0, 1, 2, 3]); const form = r.int(0, 3); const all = c.items.map((x, k) => `${x} $${pct(p[k])}$`).join('; ');
  if (form === 0) return { ask: `${ask} Phần **${c.items[i]}** chiếm bao nhiêu phần trăm?`, fig, field: box(p[i], { unit: '%' }), steps: [`Tìm màu của ${c.items[i]} ở phần chú thích, rồi đọc số ghi trên hình quạt cùng màu: $${pct(p[i])}$.`] };
  if (form === 1) return { ask: `${ask} Phần nào chiếm $${pct(p[i])}$?`, fig, field: opts(c.items[i], ...c.items.filter((_, k) => k !== i)), steps: [`Tìm hình quạt ghi $${pct(p[i])}$, nhìn màu rồi dò sang phần chú thích: đó là ${c.items[i]}.`, `Đọc cả biểu đồ: ${all}.`] };
  if (form === 2) { const big = r.yes(); const v = (big ? Math.max : Math.min)(...p); const k = p.indexOf(v); return { ask: `${ask} Phần nào chiếm tỉ lệ **${big ? 'lớn' : 'nhỏ'} nhất**?`, fig, field: opts(c.items[k], ...c.items.filter((_, m) => m !== k)), steps: [`Đọc cả biểu đồ: ${all}.`, `Hình quạt ${big ? 'lớn' : 'nhỏ'} nhất ứng với $${pct(v)}$, là ${c.items[k]}.`] }; }
  return { ask: `${ask} Hai phần **${c.items[i]}** và **${c.items[j]}** gộp lại chiếm bao nhiêu phần trăm?`, fig, field: box(p[i] + p[j], { unit: '%' }), steps: [`Đọc biểu đồ: ${c.items[i]} $${pct(p[i])}$, ${c.items[j]} $${pct(p[j])}$.`, `Gộp lại: $${pct(p[i])} + ${pct(p[j])} = ${pct(p[i] + p[j])}$.`] };
}
function amount(r: Rand): Ex {
  const c = r.pick(PARTS); const p = shares(r); const N = r.pick([80, 120, 160, 200, 240, 300, 360, 400, 500, 600, 800]); const [i, j] = r.mix([0, 1, 2, 3]); const fig = share(c.items, p); const v = p.map((x) => (x * N) / 100); const form = r.int(0, 2);
  if (form === 0) return { ask: `Biểu đồ cho biết ${low(c.t)}. Tất cả có $${N}$ ${c.u}. Tính ${count(c)} của phần **${c.items[i]}** và phần **${c.items[j]}**.`, fig, field: { k: 'blanks', items: [i, j].map((k) => ({ label: `${c.items[k]}:`, answer: v[k], unit: c.u })) }, steps: ['Muốn tìm số lượng của một phần, lấy tổng nhân với tỉ số phần trăm của phần đó.', ...[i, j].map((k) => `${c.items[k]} chiếm $${pct(p[k])}$: $${N} \\cdot \\frac{${p[k]}}{100} = ${n(v[k])}$ (${c.u}).`)], slips: { [`${p[i]} | ${p[j]}`]: 'Đây là số phần trăm, chưa phải số lượng. Phải nhân với tổng.' } };
  if (form === 1) return { ask: `Biểu đồ cho biết ${low(c.t)}. Biết phần **${c.items[i]}** có $${n(v[i])}$ ${c.u}. Hỏi tất cả có bao nhiêu ${c.u}?`, fig, field: box(N, { unit: c.u }), steps: [`Phần ${c.items[i]} chiếm $${pct(p[i])}$ của tổng, tức là $${pct(p[i])}$ của tổng bằng $${n(v[i])}$.`, `$1\\%$ của tổng là $${n(v[i])} : ${p[i]} = ${n(v[i] / p[i])}$, nên tổng là $${n(v[i] / p[i])} \\cdot 100 = ${N}$ (${c.u}).`], slips: slips(N, [(v[i] * p[i]) / 100, `Em đang tính $${pct(p[i])}$ **của** $${n(v[i])}$. Ở đây $${n(v[i])}$ là một phần, cần tìm cả tổng.`]) };
  const [a, b] = p[i] > p[j] ? [i, j] : [j, i];
  return { ask: `Biểu đồ cho biết ${low(c.t)}. Tất cả có $${N}$ ${c.u}. Phần **${c.items[a]}** nhiều hơn phần **${c.items[b]}** bao nhiêu ${c.u}?`, fig, field: box(v[a] - v[b], { unit: c.u }), steps: [`Hiệu hai tỉ lệ: $${pct(p[a])} - ${pct(p[b])} = ${pct(p[a] - p[b])}$ của tổng.`, `Số chênh lệch: $${N} \\cdot \\frac{${p[a] - p[b]}}{100} = ${n(v[a] - v[b])}$ (${c.u}).`, `Cách khác: tính riêng từng phần rồi trừ, $${n(v[a])} - ${n(v[b])} = ${n(v[a] - v[b])}$.`], slips: slips(v[a] - v[b], [p[a] - p[b], 'Đây là phần trăm chênh lệch. Đề hỏi số lượng nên phải nhân với tổng.']) };
}
function missing(r: Rand): Ex {
  const c = r.pick(PARTS); const form = r.int(0, 2); const [i, j] = r.mix([0, 1, 2, 3]);
  if (form === 0) { const p = shares(r); const known = p.filter((_, k) => k !== i); return { ask: `Biểu đồ cho biết ${low(c.t)}. Phần **${c.items[i]}** chiếm bao nhiêu phần trăm?`, fig: share(c.items, p, p.map((x, k) => (k === i ? '?' : `${x}%`))), field: box(p[i], { unit: '%' }), steps: [`Các phần ghép lại thành cả hình tròn, tức là $100\\%$.`, `Phần còn thiếu: $100\\% - ${known.map(pct).join(' - ')} = ${pct(p[i])}$.`], slips: slips(p[i], [100 - p[i], 'Đây là tổng các phần đã biết. Phải lấy $100\\%$ trừ đi số này.']) }; }
  // Two unknown shares: equal, or one a whole number of times the other.
  const m = form === 1 ? 1 : r.int(2, 3); const [x, a, b] = until(() => [5 * r.int(2, 5), 5 * r.int(2, 9), 5 * r.int(2, 9)], ([u, s, t]) => (m + 1) * u + s + t === 100 && m * u <= 50 && s !== t); const rest = [a, b]; const p = c.items.map((_, k) => (k === i ? m * x : k === j ? x : rest.shift()!));
  return { ask: `Biểu đồ cho biết ${low(c.t)}. Biết phần **${c.items[i]}** ${m === 1 ? 'bằng' : `gấp ${m} lần`} phần **${c.items[j]}**. Tính tỉ lệ của hai phần đó.`, fig: share(c.items, p, p.map((y, k) => (k === i || k === j ? '?' : `${y}%`))), field: { k: 'blanks', items: [{ label: `${c.items[i]}:`, answer: m * x, unit: '%' }, { label: `${c.items[j]}:`, answer: x, unit: '%' }] }, steps: [`Hai phần chưa biết chiếm: $100\\% - ${pct(a)} - ${pct(b)} = ${pct((m + 1) * x)}$.`, m === 1 ? `Hai phần bằng nhau nên mỗi phần là $${pct(2 * x)} : 2 = ${pct(x)}$.` : `Coi ${c.items[j]} là 1 phần thì ${c.items[i]} là ${m} phần, tất cả ${m + 1} phần. ${c.items[j]}: $${pct((m + 1) * x)} : ${m + 1} = ${pct(x)}$; ${c.items[i]}: $${pct(x)} \\cdot ${m} = ${pct(m * x)}$.`, `Thử lại: $${p.map(pct).join(' + ')} = 100\\%$.`], ...(m > 1 ? { slips: { [`${round(((m + 1) * x) / 2, 2)} | ${round(((m + 1) * x) / 2, 2)}`]: 'Hai phần không bằng nhau, đề cho phần này gấp nhiều lần phần kia.' } } : {}) };
}
function sector(r: Rand): Ex {
  const c = r.pick(PARTS); const p = shares(r); const i = r.int(0, 3); const form = r.int(0, 2); const g = p[i] * 3.6;
  if (form === 0) return { ask: `Biểu đồ cho biết ${low(c.t)}. Hình quạt của phần **${c.items[i]}** có góc ở tâm bằng bao nhiêu độ?`, fig: share(c.items, p), field: box(g, { unit: '°' }), steps: ['Cả hình tròn là $100\\%$ ứng với $360^\\circ$, nên $1\\%$ ứng với $3,6^\\circ$.', `$${pct(p[i])}$ ứng với $${p[i]} \\cdot 3,6^\\circ = ${n(g)}^\\circ$.`], slips: slips(g, [p[i], 'Phần trăm không phải là số độ. Mỗi $1\\%$ ứng với $3,6^\\circ$.'], [p[i] * 1.8, 'Cả hình tròn là $360^\\circ$, không phải $180^\\circ$.']) };
  if (form === 1) return { ask: `Trên biểu đồ về ${low(c.t)}, số ghi ở mỗi hình quạt là **góc ở tâm**. Phần **${c.items[i]}** chiếm bao nhiêu phần trăm?`, fig: share(c.items, p, p.map((x) => `${comma(x * 3.6)}°`)), field: box(p[i], { unit: '%' }), steps: ['Cả hình tròn $360^\\circ$ ứng với $100\\%$.', `Phần ${c.items[i]}: $\\frac{${n(g)}}{360} \\cdot 100\\% = ${pct(p[i])}$. Hoặc lấy $${n(g)} : 3,6 = ${p[i]}$.`], slips: slips(p[i], [round(g / 1.8, 6), 'Cả hình tròn là $360^\\circ$, không phải $180^\\circ$.']) };
  const N = r.pick([40, 60, 80, 120, 160, 200, 240, 300]); const k = (p[i] * N) / 100;
  return { ask: `Khảo sát ${low(c.t)}: trong $${N}$ ${c.u} có $${n(k)}$ ${c.u} thuộc loại **${c.items[i]}**. Khi vẽ biểu đồ hình quạt tròn, hình quạt của ${c.items[i]} có góc ở tâm bằng bao nhiêu độ?`, field: box(g, { unit: '°' }), steps: [`Tỉ số phần trăm: $\\frac{${n(k)}}{${N}} \\cdot 100\\% = ${pct(p[i])}$.`, `Góc ở tâm: $${p[i]} \\cdot 3,6^\\circ = ${n(g)}^\\circ$.`, `Cách khác: lấy thẳng $\\frac{${n(k)}}{${N}}$ của $360^\\circ$.`], slips: slips(g, [k, 'Đây là số lượng, chưa phải số độ.'], [p[i], 'Đây mới là số phần trăm. Nhân tiếp với $3,6^\\circ$.']) };
}
/** The whole found from a difference of two shares. */
function fromGap(r: Rand): Ex {
  const c = r.pick(PARTS); const p = shares(r); const N = r.pick([80, 120, 160, 200, 240, 280, 320, 360, 400, 480, 600]); const [i, j] = until(() => r.mix([0, 1, 2, 3]).slice(0, 2), ([a, b]) => p[a] > p[b]); const third = [0, 1, 2, 3].find((k) => k !== i && k !== j)!; const d = p[i] - p[j]; const gap = (d * N) / 100; const v = (p[third] * N) / 100;
  return { ask: `Biểu đồ cho biết ${low(c.t)}. Phần **${c.items[i]}** nhiều hơn phần **${c.items[j]}** $${n(gap)}$ ${c.u}. Tính tổng ${count(c)} và ${count(c)} của phần **${c.items[third]}**.`, fig: share(c.items, p), field: { k: 'blanks', items: [{ label: 'Tất cả:', answer: N, unit: c.u }, { label: `${c.items[third]}:`, answer: v, unit: c.u }] }, steps: [`Phần chênh lệch chiếm $${pct(p[i])} - ${pct(p[j])} = ${pct(d)}$ của tổng.`, `$${pct(d)}$ của tổng là $${n(gap)}$, nên tổng là $${n(gap)} : ${d} \\cdot 100 = ${N}$ (${c.u}).`, `${c.items[third]}: $${N} \\cdot \\frac{${p[third]}}{100} = ${n(v)}$ (${c.u}).`] };
}

/* ---------- T7.5.03 ---------- */
interface Time { t: string; u: string; of?: string; items: string[]; at: (x: string) => string; steps: [step: number, low: number, high: number][] }
const day = ['Hai', 'Ba', 'Tư', 'Năm', 'Sáu'];
const TIMES: Time[] = [
  { t: 'Số lượt mượn sách của một thư viện', u: 'lượt', items: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6'], at: (x) => `thứ ${day[+x.slice(-1) - 2]}`, steps: [[10, 2, 7], [20, 1, 6]] },
  { t: 'Số áo mưa một cửa hàng bán được', u: 'chiếc', of: 'áo mưa', items: ['Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8', 'Tháng 9'], at: low, steps: [[10, 1, 7], [20, 1, 7]] },
  { t: 'Số khách của một khu cắm trại', u: 'khách', items: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5'], at: low, steps: [[50, 1, 7], [100, 1, 7]] },
  { t: 'Số cây giống một vườn ươm bán được', u: 'cây', items: ['Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'], at: low, steps: [[50, 1, 7], [100, 2, 7]] },
  { t: 'Số học sinh đi xe buýt của một trường', u: 'học sinh', items: ['2020', '2021', '2022', '2023', '2024'], at: (x) => `năm ${x}`, steps: [[20, 1, 7], [50, 1, 6]] },
];
const HOURS = ['6 giờ', '9 giờ', '12 giờ', '15 giờ', '18 giờ'];
interface Set { t: string; u: string; of?: string; items: string[]; at: (x: string) => string; v: number[]; step: number; from: number; to: number }
/** Values at the marks of the axis; the temperature of a day goes up, then down. */
function series(r: Rand): Set {
  if (r.yes(0.3)) { const v = until(() => { const a = 2 * r.int(8, 13); const d = [2 * r.int(1, 3), 2 * r.int(1, 3), 2 * r.int(-1, 1), -2 * r.int(1, 3)]; return d.reduce((l, x) => [...l, l[l.length - 1] + x], [a]); }, (l) => Math.max(...l) <= 38 && l[3] !== l[2] && l[4] > l[0]); const from = Math.min(...v) - 2; return { t: 'Nhiệt độ ngoài trời trong một ngày', u: '°C', items: HOURS, at: (x) => x, v, step: 2, from, to: Math.max(...v) + 2 }; }
  const c = r.pick(TIMES); const [step, a, b] = r.pick(c.steps); const v = until(() => c.items.map(() => step * r.int(a, b)), (l) => l.every((x, i) => !i || x !== l[i - 1]) && l.filter((x) => x === Math.max(...l)).length === 1 && l.filter((x) => x === Math.min(...l)).length === 1);
  return { t: c.t, u: c.u, of: c.of, items: c.items, at: c.at, v, step, from: 0, to: step * (b + 1) };
}
const draw = (s: Set, more: Partial<Line> = {}) => lines({ items: s.items, v: s.v, step: s.step, from: s.from, to: s.to, unit: s.u, ...more });
const moves = (s: Set) => s.v.slice(1).map((x, i) => x - s.v[i]);
const span = (s: Set, i: number) => `từ ${s.at(s.items[i])} đến ${s.at(s.items[i + 1])}`;
function readLine(r: Rand): Ex {
  const s = series(r); const fig = draw(s); const i = r.int(0, 4); const form = r.int(0, 2); const head = `Biểu đồ cho biết ${low(s.t)} (${s.u}).`; const temp = s.u === '°C'; const what = temp ? 'nhiệt độ' : count(s);
  const how = `Trục đứng: mỗi vạch cách nhau $${s.step}$ ${s.u}${s.from ? `, bắt đầu từ $${s.from}$ chứ không phải từ $0$` : ''}.`;
  if (form === 0) return { ask: `${head} ${cap(s.at(s.items[i]))}, ${what} là bao nhiêu?`.replace(/^(.*?\. )(\d)/, '$1Lúc $2'), fig, field: box(s.v[i], { unit: s.u }), steps: [how, `Từ "${s.items[i]}" trên trục ngang dóng thẳng lên gặp điểm của biểu đồ, rồi dóng ngang sang trục đứng: $${s.v[i]}$ ${s.u}.`] };
  if (form === 1) { const big = r.yes(); const k = s.v.indexOf((big ? Math.max : Math.min)(...s.v)); const near = [k - 1, k + 1, k + 2, k - 2, k + 3, k - 3].filter((x) => x >= 0 && x < 5); return { ask: `${head} ${cap(what)} **${temp ? (big ? 'cao' : 'thấp') : big ? 'nhiều' : 'ít'} nhất** vào lúc nào?`, fig, field: opts(cap(s.at(s.items[k])), ...near.map((x) => cap(s.at(s.items[x])))), steps: [`Tìm điểm nằm ${big ? 'cao' : 'thấp'} nhất trên biểu đồ. Điểm đó ứng với $${s.v[k]}$ ${s.u}.`, `Dóng thẳng xuống trục ngang được ${s.at(s.items[k])}.`] }; }
  const j = (i + r.int(1, 4)) % 5; const [a, b] = s.v[i] >= s.v[j] ? [i, j] : [j, i];
  if (s.v[a] === s.v[b]) return { ask: `${head} Có bao nhiêu mốc thời gian được ghi lại trên biểu đồ?`, fig, field: box(5, { unit: 'mốc' }), steps: [`Đếm các điểm trên biểu đồ: ${s.items.join('; ')}. Có 5 mốc.`] };
  return { ask: `${head} ${cap(what)} ${temp ? 'lúc ' : ''}${s.at(s.items[a])} ${temp ? 'cao' : 'nhiều'} hơn ${temp ? 'lúc ' : ''}${s.at(s.items[b])} bao nhiêu?`, fig, field: box(s.v[a] - s.v[b], { unit: s.u }), steps: [how, `Đọc biểu đồ: ${s.at(s.items[a])} là $${s.v[a]}$ ${s.u}, ${s.at(s.items[b])} là $${s.v[b]}$ ${s.u}.`, `Hơn nhau: $${s.v[a]} - ${s.v[b]} = ${s.v[a] - s.v[b]}$ (${s.u}).`] };
}
function fastest(r: Rand): Ex {
  const up = r.yes(0.6); const pick = (d: number[]) => (up ? Math.max(...d) : Math.min(...d));
  // In half of the cases the steepest rise does not end at the highest point.
  const trap = r.yes(0.6); const s = until(() => series(r), (x) => { const d = moves(x); const b = pick(d); const top = x.v.indexOf(up ? Math.max(...x.v) : Math.min(...x.v)); return (up ? b > 0 : b < 0) && d.filter((y) => y === b).length === 1 && (!trap || (d.indexOf(b) + 1 !== top && top > 0)); });
  const d = moves(s); const k = d.indexOf(pick(d)); const top = s.v.indexOf(up ? Math.max(...s.v) : Math.min(...s.v)); const wrong = [top - 1, 0, 1, 2, 3].filter((x, i, l) => x >= 0 && x !== k && l.indexOf(x) === i); const say = (i: number) => cap(span(s, i));
  const extra = top > 0 && top - 1 !== k ? { slips: { [say(top - 1)]: `Khoảng này kết thúc ở điểm ${up ? 'cao' : 'thấp'} nhất, nhưng mức ${up ? 'tăng' : 'giảm'} chưa phải lớn nhất. Phải so **độ dốc**, tức là hiệu hai giá trị.` } } : {};
  return { ask: `Biểu đồ cho biết ${low(s.t)} (${s.u}). Trong khoảng nào ${s.u === '°C' ? 'nhiệt độ' : count(s)} **${up ? 'tăng' : 'giảm'} nhanh nhất**?`, fig: draw(s), field: opts(say(k), ...wrong.map(say)), steps: [`Tính thay đổi của từng khoảng (giá trị sau trừ giá trị trước): ${d.map((x, i) => `${span(s, i)} ${x > 0 ? 'tăng' : 'giảm'} $${Math.abs(x)}$`).join('; ')}.`, `Các khoảng dài bằng nhau nên chỉ cần so mức thay đổi: ${up ? 'tăng' : 'giảm'} nhiều nhất là $${Math.abs(d[k])}$ ${s.u}, ${span(s, k)}. Đó cũng là đoạn đi ${up ? 'lên' : 'xuống'} dốc nhất.`], ...extra };
}
const RISE = [20, 25, 40, 50, 60, 80, 100, 120, 150, 160, 200, 250, 300, 400].flatMap((o) => [5, 10, 15, 20, 25, 30, 40, 50, 60, 75].filter((p) => (o * p) % 100 === 0).map((p) => ({ o, p, d: (o * p) / 100 })));
function percent(r: Rand): Ex {
  const c = r.pick(TIMES); const up = r.yes(0.65); const e = r.pick(RISE); const [a, b] = up ? [e.o, e.o + e.d] : [e.o, e.o - e.d]; const k = r.int(0, 3);
  const v = until(() => c.items.map((_, i) => (i === k ? a : i === k + 1 ? b : Math.round((Math.min(a, b) * (0.6 + 0.1 * r.int(0, 9))) / 5) * 5)), (l) => l.every((x, i) => !i || x !== l[i - 1])); const top = Math.max(...v); const step = [5, 10, 20, 25, 50, 100, 200].find((x) => x * 6 >= top)!; const to = Math.ceil((top * 1.08) / step) * step;
  const s: Set = { t: c.t, u: c.u, items: c.items, at: c.at, v, step, from: 0, to }; const word = up ? 'tăng' : 'giảm'; const wrong = (e.d / b) * 100;
  return { ask: `Biểu đồ cho biết ${low(c.t)} (${c.u}). So với ${c.at(c.items[k])}, ${count(c)} của ${c.at(c.items[k + 1])} ${word} bao nhiêu phần trăm?`, fig: draw(s, { values: true }), field: box(e.p, { unit: '%' }), steps: [`Mức ${word}: $${Math.max(a, b)} - ${Math.min(a, b)} = ${e.d}$ (${c.u}).`, `So với số **ban đầu** là $${a}$ (${c.at(c.items[k])}): $\\frac{${e.d}}{${a}} \\cdot 100\\% = ${pct(e.p)}$.`, `Vậy ${count(c)} ${word} $${pct(e.p)}$.`], slips: slips(e.p, [e.d, `Đây là ${count(c)} ${word}, chưa phải phần trăm.`], ...(Math.abs(wrong * 1000 - Math.round(wrong * 1000)) < 1e-9 ? [[wrong, `Em đã chia cho $${b}$ là số lúc sau. Phải chia cho số ban đầu $${a}$.`] as [number, Rich]] : []), [(b / a) * 100, `Đây là tỉ số phần trăm của số lúc sau so với lúc đầu, chưa phải mức ${word}.`]) };
}
const GROW: { t: string; u: string; what: string; items: string[]; next: string; unit: string; a: [number, number, number]; d: number[] }[] = [
  { t: 'Chiều cao của một cây đậu', what: 'chiều cao cây đậu', u: 'cm', items: ['Ngày 4', 'Ngày 5', 'Ngày 6', 'Ngày 7'], next: 'ngày 8', unit: 'mỗi ngày', a: [2, 6, 1], d: [1, 2, 3] },
  { t: 'Số thành viên của một câu lạc bộ cờ vua', what: 'số thành viên', u: 'người', items: ['2021', '2022', '2023', '2024'], next: 'năm 2025', unit: 'mỗi năm', a: [10, 40, 5], d: [5, 10, 15] },
  { t: 'Số bản in mỗi tháng của một nhà in nhỏ', what: 'số bản in', u: 'bản', items: ['Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6'], next: 'tháng 7', unit: 'mỗi tháng', a: [100, 300, 50], d: [50, 100] },
  { t: 'Số lượt thuê xe đạp của một cửa hàng', what: 'số lượt thuê xe', u: 'lượt', items: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4'], next: 'tháng 5', unit: 'mỗi tháng', a: [20, 80, 10], d: [10, 20, 30] },
];
function forecast(r: Rand): Ex {
  const c = r.pick(GROW); const [lo, hi, by] = c.a; const a = lo + by * r.int(0, (hi - lo) / by); const m = r.pick(c.d); const unit = c.d[0]; const wave = r.pick([[0, 0, 0], [1, -1, 0], [0, 1, -1], [-1, 1, 0], [0, -1, 1]]).map((x) => (m > unit ? x * unit : c.u === 'cm' ? 0.5 * x : unit === 5 ? x * 2 : (x * unit) / 2)); const d = wave.map((x) => m + x); const v = d.reduce((l, x) => [...l, round(l[l.length - 1] + x)], [a]); const even = d.every((x) => x === m); const last = v[3]; const step = [1, 2, 5, 10, 20, 50, 100].find((x) => x * 7 >= last + m)!; const to = Math.ceil((last + m) / step) * step;
  const steps = even ? [`${cap(c.unit)} tăng đều $${n(m)}$ ${c.u}: $${v.slice(1).map((x, i) => `${n(x)} - ${n(v[i])}`).join(' = ')} = ${n(m)}$.`] : [`Mức tăng lần lượt là $${d.map((x) => n(x)).join('; ')}$ (${c.u}), lúc nhiều lúc ít nên lấy trung bình.`, `Trung bình ${c.unit} tăng $\\frac{${n(last)} - ${n(a)}}{3} = ${n(m)}$ (${c.u}).`];
  return { ask: `Biểu đồ cho biết ${low(c.t)} (${c.u}). Nếu xu hướng này tiếp tục, với mức tăng ${c.unit} bằng mức tăng **trung bình** trên biểu đồ, thì ${c.next} ${c.what} là bao nhiêu?`, fig: lines({ items: c.items, v, step, to, unit: c.u, values: true }), field: box(round(last + m), { unit: c.u }), steps: [...steps, `Dự đoán ${c.next}: $${n(last)} + ${n(m)} = ${n(round(last + m))}$ (${c.u}).`, 'Đây chỉ là dự đoán. Nó đúng hay không còn tùy xu hướng có giữ nguyên không.'], slips: slips(round(last + m), [last, `Đây là giá trị cuối cùng trên biểu đồ. Đề hỏi ${c.next}, phải cộng thêm mức tăng.`], [round((last - a) / 4 + last), 'Bốn điểm chỉ tạo thành **ba** khoảng, nên chia cho 3.']) };
}
const heat = { items: ['6 giờ', '9 giờ', '12 giờ', '15 giờ', '18 giờ'], v: [22, 28, 31, 32, 27], step: 2, from: 20, to: 34, unit: '°C' };
const sales = { items: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5'], v: [40, 50, 80, 90, 70], step: 20, to: 100, unit: 'chiếc' };
const baby = { items: ['Mới sinh', '1 tháng', '2 tháng', '3 tháng', '4 tháng', '5 tháng'], v: [3.2, 4.2, 5.2, 5.9, 6.5, 6.9], step: 1, to: 8, unit: 'kg' };

const chapter: Chapter = {
  id: 'T7.5', name: 'Thu thập và biểu diễn dữ liệu', lessons: [
    {
      id: 'T7.5.01', title: 'Phân loại dữ liệu, tính đại diện', use: 'Đọc một khảo sát hay một quảng cáo và biết nên tin đến đâu.', need: ['T6.9.01'],
      core: [
        'Dữ liệu chia thành hai nhóm: **là số** (gọi là số liệu) và **không là số**.',
        { table: [['Loại', 'Ví dụ'], ['Số liệu', 'chiều cao, số anh chị em, điểm kiểm tra'], ['Không là số, sắp thứ tự được', 'Chưa đạt, Đạt, Khá, Tốt; cỡ áo S, M, L'], ['Không là số, không sắp thứ tự được', 'màu sắc, nhóm máu, môn thể thao yêu thích']] },
        'Không hỏi được tất cả thì chọn một nhóm nhỏ, gọi là **mẫu**. Muốn kết luận cho cả nhóm lớn thì mẫu phải **đại diện** được cho nhóm đó.',
        { fig: sampleFig, cap: 'Hỏi 8 bạn cùng một khối thì chưa nói được gì cho cả trường.' },
        { list: ['Mẫu nên có đủ các nhóm người khác nhau và được chọn **ngẫu nhiên**.', 'Mẫu quá ít người thì kết quả rất dễ lệch.', 'Mẫu lệch thì kết luận chỉ đúng cho những người đã hỏi.'] },
      ],
      why: ['Muốn biết nồi canh mặn hay nhạt, em khuấy đều rồi nếm một thìa. Thìa canh nói đúng về cả nồi vì đã được trộn đều. Chọn mẫu ngẫu nhiên cũng là "khuấy đều" như vậy.', 'Hỏi về chiều cao mà chỉ hỏi đội bóng rổ thì ai cũng cao. Số liệu không sai, nhưng nó chỉ nói về đội bóng rổ.'],
      example: { ask: 'Bạn Minh muốn biết học sinh trường mình (khối 6 đến khối 9) có thích đọc sách không. Minh hỏi 30 bạn đang ngồi trong thư viện, có 27 bạn trả lời thích, rồi kết luận: "90% học sinh trường em thích đọc sách". Nhận xét kết luận này.', steps: ['Dữ liệu thu được là "thích" hoặc "không thích": không là số.', '$\\frac{27}{30} = 90\\%$. Phép tính đúng.', 'Nhưng người vào thư viện thường là người thích đọc sách, nên 30 bạn này không đại diện cho cả trường.', 'Kết luận không hợp lí. Minh nên chọn ngẫu nhiên một số bạn ở **mỗi khối** để hỏi.'] },
      mistakes: ['Mẫu lệch mà vẫn kết luận chung cho mọi người.', 'Thấy phần trăm rất cao là tin ngay, không hỏi: đã hỏi bao nhiêu người, là những ai?', 'Coi số áo cầu thủ, số điện thoại là số liệu. Chúng viết bằng chữ số nhưng chỉ dùng như tên gọi.'],
      kinds: [
        { id: 'T7.5.01a', name: 'Phân loại dữ liệu', lv: [1], gen: classify, bank: [
          { lv: 1, ask: 'Ghép mỗi dữ liệu với loại của nó.', field: { k: 'match', pairs: [['Số giờ ngủ mỗi đêm', 'Số liệu'], ['Khối lượng của quả bưởi', 'Số liệu'], ['Mức độ khó của bài tập: dễ, vừa, khó', 'Không là số, sắp thứ tự được'], ['Tên loài hoa trong vườn', 'Không là số, không sắp thứ tự được']] }, steps: ['Số giờ và khối lượng có giá trị là số.', 'Dễ, vừa, khó xếp được theo thứ tự tăng dần. Tên các loài hoa thì không có loài nào "cao" hơn loài nào.'] },
          q(1, 'Dãy nào viết bằng chữ số nhưng chỉ dùng như một **cái tên**, không phải để tính toán?', 'Số in trên áo của mỗi cầu thủ', ['Số bàn thắng của mỗi cầu thủ', 'Số phút thi đấu của mỗi cầu thủ', 'Số tuổi của mỗi cầu thủ'], 'Số áo dùng để nhận ra cầu thủ. Nói áo số 10 "gấp đôi" áo số 5 thì vô nghĩa.', 'Bàn thắng, số phút, số tuổi đều cộng được, so sánh nhiều ít được nên là số liệu.'),
          { lv: 1, ask: 'Phiếu hỏi của lớp 7A có sáu mục. Chọn **mọi** mục cho dữ liệu là số liệu.', field: { k: 'multi', right: ['Số giờ tự học mỗi ngày', 'Chiều cao', 'Số thành viên trong gia đình'], wrong: ['Môn học thích nhất', 'Màu thích nhất', 'Mức độ thích thể thao: ít, vừa, nhiều'] }, steps: ['Số giờ, chiều cao, số thành viên có giá trị là số.', 'Môn học, màu sắc và mức độ thích có giá trị là chữ nên không phải số liệu. Riêng mức độ thích thì sắp thứ tự được.'] },
          tf(1, 'Một phòng khám ghi về mỗi người: nhóm máu, cân nặng, mức đau (nhẹ, vừa, nặng), số lần đến khám.', [['Cân nặng là số liệu.', true, 'Giá trị là số kilôgam.'], ['Nhóm máu là dữ liệu sắp thứ tự được.', false, 'A, B, AB, O chỉ là tên các nhóm, không có nhóm nào cao hơn.'], ['Mức đau là dữ liệu không là số nhưng sắp thứ tự được.', true, 'Nhẹ, vừa, nặng là ba mức tăng dần.'], ['Số lần đến khám là dữ liệu không là số.', false, 'Đếm được 1; 2; 3... nên là số liệu.']], 'Xét lần lượt: có phải là số không, rồi có xếp được từ thấp đến cao không.'),
          q(1, 'Bạn Hà ghi thứ hạng của năm đội là: nhất, nhì, ba, tư, năm. Đây là loại dữ liệu nào?', 'Không là số, sắp thứ tự được', ['Không là số, không sắp thứ tự được', 'Không phải là dữ liệu'], 'Các giá trị viết bằng chữ nhưng có thứ tự rõ ràng: nhất trên nhì, nhì trên ba.', 'Chỉ những dữ liệu như màu sắc, tên gọi mới không sắp thứ tự được. Mọi thông tin thu được đều là dữ liệu.'),
        ] },
        { id: 'T7.5.01b', name: 'Nhận xét kết luận từ khảo sát', lv: [2], bank: [
          q(2, 'Muốn biết thời gian tự học của học sinh **toàn trường** (khối 6 đến khối 9). Cách chọn 80 bạn nào cho mẫu đại diện nhất?', 'Bốc thăm 20 bạn ở mỗi khối', ['Hỏi 80 bạn đầu tiên trong đội tuyển', 'Hỏi 80 bạn khối 9 vì học nhiều nhất', 'Hỏi 80 bạn về muộn nhất trong ngày'], 'Bốc thăm ở mỗi khối thì khối nào cũng có mặt và bạn nào cũng có thể được chọn.', 'Đội tuyển, khối 9 hay các bạn về muộn đều có thói quen học riêng, kết quả sẽ lệch.'),
          q(2, 'Bạn An hỏi 50 người đang chạy bộ ở công viên lúc 5 giờ sáng: "Bạn có thường tập thể dục không?". Có 48 người nói có. Kết luận nào hợp lí?', 'Phần lớn người chạy bộ sáng ở công viên này thường tập thể dục', ['Khoảng 96% người dân của thành phố thường tập thể dục', 'Phần lớn học sinh của thành phố thường tập thể dục', 'Khoảng 4% người dân thành phố không bao giờ tập thể dục'], 'Mẫu gồm toàn người đang tập thể dục, nên chỉ kết luận được cho chính nhóm này.', 'Người đang ngủ, đang đi làm không có mặt trong mẫu. Vì vậy không thể nói về cả thành phố.'),
          q(2, 'Một nhóm hỏi **3 bạn** trong lớp 40 bạn, cả 3 đều thích môn Toán, rồi kết luận cả lớp thích Toán. Kết luận này sai ở chỗ nào?', 'Mẫu quá ít người so với cả lớp', ['Môn Toán không phải là dữ liệu', 'Phải hỏi những bạn giỏi Toán nhất', 'Phải hỏi thêm học sinh lớp khác'], 'Chỉ 3 bạn thì rất dễ tình cờ gặp toàn người thích Toán.', 'Hỏi các bạn giỏi Toán làm mẫu lệch thêm. Hỏi lớp khác thì không nói về lớp này.'),
          tf(2, 'Trường có 800 học sinh, số nam và số nữ gần bằng nhau. Bạn Bình hỏi 60 bạn **nam** về môn thể thao yêu thích: 42 bạn chọn bóng đá.', [['Trong các bạn được hỏi, 70% chọn bóng đá.', true, '$\\frac{42}{60} = 70\\%$.'], ['Có thể kết luận khoảng 70% học sinh toàn trường thích bóng đá.', false, 'Mẫu không có bạn nữ nào nên không đại diện cho cả trường.'], ['Dữ liệu "môn thể thao yêu thích" là số liệu.', false, 'Giá trị là tên môn, không là số.'], ['Muốn kết luận cho cả trường, nên hỏi cả nam lẫn nữ, chọn ngẫu nhiên.', true, 'Khi đó mẫu có đủ các nhóm.']], 'Phép tính phần trăm đúng, nhưng chỉ đúng cho nhóm đã hỏi.'),
          { lv: 2, ask: 'Muốn biết người dân một xã có hài lòng về chợ mới không. Chọn **mọi** cách chọn mẫu làm kết quả bị lệch.', field: { k: 'multi', right: ['Chỉ hỏi những người bán hàng trong chợ', 'Chỉ hỏi những người đã gửi đơn khen chợ', 'Chỉ hỏi những nhà ở sát cổng chợ'], wrong: ['Bốc thăm một số nhà ở mỗi thôn', 'Bốc thăm từ danh sách tất cả các hộ'] }, steps: ['Người bán hàng, người đã khen, nhà sát chợ đều có lí do riêng để khen hoặc chê, không giống người dân nói chung.', 'Bốc thăm từ danh sách đầy đủ, hoặc bốc thăm ở từng thôn, thì hộ nào cũng có thể được chọn.'] },
          q(2, 'Một trang web hỏi: "Bạn có dùng Internet hằng ngày không?". 99% người trả lời là có. Vì sao kết quả này **không** dùng để nói về mọi người dân được?', 'Người trả lời đều là người đang dùng Internet', ['Câu hỏi này không cho dữ liệu là số', 'Trang web không tính được số phần trăm', 'Phần trăm lớn hơn 90% thì luôn là sai'], 'Ai không dùng Internet thì không thấy câu hỏi, nên không có mặt trong mẫu.', 'Dữ liệu không là số vẫn tính phần trăm được. Kết quả cao chưa chắc sai, vấn đề là đã hỏi ai.'),
          q(2, 'Trường có 300 bạn nam và 500 bạn nữ. Lấy mẫu 80 bạn sao cho tỉ lệ nam, nữ trong mẫu giống trong trường. Cần chọn thế nào?', '30 bạn nam và 50 bạn nữ', ['40 bạn nam và 40 bạn nữ', '50 bạn nam và 30 bạn nữ', '20 bạn nam và 60 bạn nữ'], 'Trường có 800 bạn, mẫu 80 bạn là $\\frac{1}{10}$. Lấy $\\frac{1}{10}$ của mỗi nhóm: $300 : 10 = 30$ nam và $500 : 10 = 50$ nữ.', 'Chia đều 40 và 40 thì các bạn nam có tiếng nói nhiều hơn tỉ lệ thật của mình.'),
          { lv: 2, ask: 'Ghép mỗi khảo sát với điều cần nhắc.', field: { k: 'match', pairs: [['Hỏi chiều cao của đội bóng rổ để biết chiều cao học sinh cả khối', 'Mẫu lệch về một nhóm đặc biệt'], ['Hỏi 2 bạn để biết ý kiến cả khối 300 bạn', 'Mẫu quá ít người'], ['Hỏi "Bạn cũng ghét bài tập khó, đúng không?"', 'Câu hỏi gợi sẵn câu trả lời'], ['Bốc thăm 60 bạn từ danh sách cả khối', 'Cách làm hợp lí']] }, steps: ['Đội bóng rổ thường cao hơn các bạn khác. Hai bạn thì không nói thay được cho 300 bạn.', 'Câu hỏi có "đúng không?" đẩy người trả lời về phía đồng ý.', 'Bốc thăm từ danh sách đầy đủ, số người đủ lớn: hợp lí.'] },
        ] },
        { id: 'T7.5.01c', name: 'Quảng cáo gây hiểu nhầm', lv: [3], gen: boast, bank: [
          q(3, 'Quảng cáo ghi: "**4 trên 5 người** dùng thử khen sản phẩm". Dòng chữ nhỏ ở dưới: "khảo sát 5 người là nhân viên công ty". Nhận xét nào đúng nhất?', 'Mẫu vừa quá nhỏ vừa không đại diện', ['Sai vì 4 trên 5 không bằng 80%', 'Đáng tin vì công ty đã nói rõ số người', 'Chỉ cần hỏi thêm 5 nhân viên nữa là đủ'], 'Có 5 người thì quá ít, lại đều là nhân viên của chính công ty nên dễ khen.', '$\\frac{4}{5} = 80\\%$ là đúng, lỗi không nằm ở phép tính. Hỏi thêm nhân viên thì mẫu vẫn lệch.'),
          q(3, 'Một lớp học thêm quảng cáo: "100% học viên tăng điểm". Biết rằng lớp chỉ tính những bạn học **đủ cả khóa**, còn 15 trên 25 bạn đã nghỉ giữa chừng. Kết luận nào hợp lí?', 'Chỉ biết 10 bạn học hết khóa đều tăng điểm', ['Cả 25 bạn đăng kí học đều tăng điểm', 'Có đúng 15 bạn nghỉ học bị giảm điểm', 'Lớp có 60% học viên tăng điểm'], 'Còn lại $25 - 15 = 10$ bạn học đủ khóa, và "100%" là tính trên 10 bạn này.', 'Ta không có số liệu về 15 bạn đã nghỉ, nên không được nói họ tăng hay giảm. Số $60\\%$ là tỉ lệ các bạn đã nghỉ.'),
          q(3, 'Nhãn sữa chua ghi: "Lượng đường **giảm 50%**" mà không viết gì thêm. Em cần hỏi điều gì để hiểu đúng?', 'Giảm 50% so với sản phẩm nào', ['Vì sao không ghi giảm một nửa', 'Có bao nhiêu người đã mua sữa', 'Giá bán có giảm 50% theo không'], 'Phần trăm nào cũng phải có số để so. Giảm 50% so với một loại rất ngọt thì vẫn có thể còn nhiều đường.', '"Giảm 50%" và "giảm một nửa" là như nhau, nên đổi cách nói không giúp gì. Số người mua và giá bán không cho biết trong hộp có bao nhiêu đường.'),
          tf(3, 'Quảng cáo: "Ứng dụng X được yêu thích nhất: 900 trên 1 000 người đánh giá 5 sao". Thực ra ứng dụng tặng quà cho người chấm 5 sao, và có 50 000 người đang dùng.', [['90% số người **đánh giá** đã chấm 5 sao.', true, '$\\frac{900}{1000} = 90\\%$.'], ['Có thể kết luận 90% số người **dùng** ứng dụng yêu thích nó.', false, 'Mới có 1 000 trên 50 000 người dùng đánh giá, tức là 2%. Không biết những người khác nghĩ gì.'], ['Việc tặng quà có thể làm kết quả đẹp hơn sự thật.', true, 'Nhiều người chấm 5 sao để nhận quà.'], ['Số liệu này đủ để nói X được yêu thích hơn mọi ứng dụng khác.', false, 'Không có số liệu nào của các ứng dụng khác để so sánh.']], 'Ba câu cần hỏi: hỏi ai, hỏi bao nhiêu người, so với cái gì.'),
          q(3, 'Cửa hàng A treo biển: "Doanh thu tăng 200%". Tháng trước cửa hàng bán được 2 triệu đồng, tháng này 6 triệu đồng. Cửa hàng B bên cạnh tăng từ 100 triệu lên 120 triệu đồng. Nhận xét nào đúng?', 'A tăng 200% nhưng số tiền tăng ít hơn B', ['A tăng nhiều tiền hơn B vì 200% lớn hơn 20%', 'Biển của A sai vì phải ghi là tăng 300%', 'B tăng 120% nên hai bên gần như nhau'], 'A tăng $6 - 2 = 4$ (triệu), $\\frac{4}{2} = 200\\%$. B tăng $120 - 100 = 20$ (triệu), $\\frac{20}{100} = 20\\%$.', 'Con số 300% là tỉ số $\\frac{6}{2}$, không phải mức tăng. Phần trăm lớn chưa chắc số tiền lớn, vì còn tùy số ban đầu.'),
        ] },
      ],
    },
    {
      id: 'T7.5.02', title: 'Biểu đồ hình quạt tròn', use: 'Nhìn là biết mỗi phần chiếm bao nhiêu trong cả nhóm.', need: ['T6.7.04'],
      formulas: [
        { name: 'Số lượng của một phần', tex: '\\text{số lượng} = \\text{tổng} \\cdot \\frac{p}{100}', when: 'Phần đó chiếm $p\\%$ của tổng.', keys: ['hình quạt', 'phần trăm của một số'] },
        { name: 'Góc của hình quạt', tex: '\\text{góc} = p \\cdot 3,6^\\circ', when: 'Phần đó chiếm $p\\%$ của cả hình tròn.', keys: ['góc ở tâm', 'vẽ biểu đồ quạt tròn'] },
      ],
      core: [
        { fig: share(['Xe đạp', 'Đi bộ', 'Xe buýt', 'Xe máy'], [40, 25, 20, 15]), cap: 'Phương tiện đến trường của 200 học sinh' },
        'Cả hình tròn là **100%**, ứng với góc $360^\\circ$. Mỗi $1\\%$ ứng với $360^\\circ : 100 = 3,6^\\circ$.',
        '**Đọc:** nhìn màu, tìm tên ở phần chú thích, đọc số phần trăm.',
        '**Tính số lượng:** lấy **tổng** nhân với tỉ lệ. Số bạn đi xe đạp là $200 \\cdot \\frac{40}{100} = 80$ (bạn).',
        '**Thiếu một phần:** lấy $100\\%$ trừ các phần đã biết.',
      ],
      why: ['Góc càng lớn thì hình quạt càng lớn, và lớn theo đúng tỉ lệ: phần chiếm một nửa ($50\\%$) có góc $180^\\circ$, phần chiếm một phần tư ($25\\%$) có góc $90^\\circ$. Vì $100\\%$ ứng với $360^\\circ$ nên $1\\%$ ứng với $3,6^\\circ$.', 'Tổng các phần luôn là $100\\%$ vì mỗi đối tượng được đếm đúng một lần và không ai bị bỏ sót.'],
      example: { ask: 'Biểu đồ cho biết loại sách mà 160 bạn khối 7 thích nhất. Tính tỉ lệ của phần Lịch sử, số bạn thích Truyện và góc ở tâm của hình quạt Khoa học.', fig: share(['Truyện', 'Khoa học', 'Lịch sử'], [45, 30, 25], ['45%', '30%', '?']), steps: ['Lịch sử: $100\\% - 45\\% - 30\\% = 25\\%$.', 'Số bạn thích Truyện: $160 \\cdot \\frac{45}{100} = 72$ (bạn).', 'Góc của phần Khoa học: $30 \\cdot 3,6^\\circ = 108^\\circ$.'] },
      mistakes: ['Lấy số phần trăm làm số lượng: phần ghi 45% **không** có nghĩa là 45 bạn, trừ khi tổng đúng bằng 100.', 'Lấy số phần trăm làm số độ. $30\\%$ ứng với $108^\\circ$, không phải $30^\\circ$.', 'So hai biểu đồ có tổng khác nhau mà chỉ nhìn phần trăm: $20\\%$ của 500 bạn nhiều hơn $50\\%$ của 100 bạn.'],
      trick: [{ name: 'Nhẩm qua 10%', body: 'Lấy $10\\%$ trước (chia tổng cho 10), rồi nhân hoặc chia đôi. Ví dụ $35\\%$ của 240: $10\\%$ là 24, $30\\%$ là 72, $5\\%$ là 12, cộng lại được 84.', because: '$35\\% = 3 \\cdot 10\\% + 5\\%$, và $5\\%$ là một nửa của $10\\%$.', when: 'Số phần trăm là bội của 5.' }],
      kinds: [
        { id: 'T7.5.02a', name: 'Đọc biểu đồ', lv: [1], gen: readPie, bank: [
          q(1, 'Trong biểu đồ hình quạt tròn, cả hình tròn biểu diễn bao nhiêu phần trăm?', '$100\\%$', ['$360\\%$', '$180\\%$', '$50\\%$'], 'Cả hình tròn là toàn bộ nhóm đang xét, tức là $100\\%$.', 'Số 360 là số **độ** của cả hình tròn, không phải số phần trăm.'),
          { ...tf(1, 'Biểu đồ cho biết các loại cây trong một vườn quả.', [['Cam là loại chiếm nhiều nhất.', true, 'Hình quạt của Cam lớn nhất, $40\\%$.'], ['Bưởi và Xoài gộp lại chiếm hơn một nửa vườn.', false, '$30\\% + 20\\% = 50\\%$, đúng bằng một nửa, không hơn.'], ['Số cây xoài gấp đôi số cây ổi.', true, '$20\\%$ gấp đôi $10\\%$, và cả hai tính trên cùng một vườn.'], ['Trong vườn có đúng 40 cây cam.', false, '$40\\%$ là tỉ lệ. Chưa biết tổng số cây thì chưa biết số cây cam.']], 'Đọc bốn phần: Cam 40%, Bưởi 30%, Xoài 20%, Ổi 10%.'), fig: share(['Cam', 'Bưởi', 'Xoài', 'Ổi'], [40, 30, 20, 10]) },
          q(1, 'Hình quạt nào chiếm đúng $25\\%$ hình tròn?', 'Hình quạt bằng một phần tư hình tròn', ['Hình quạt bằng một nửa hình tròn', 'Hình quạt bằng một phần ba hình tròn', 'Hình quạt có góc ở tâm $25^\\circ$'], '$25\\% = \\frac{25}{100} = \\frac{1}{4}$, góc ở tâm là $90^\\circ$.', 'Góc $25^\\circ$ chỉ ứng với khoảng $7\\%$ hình tròn. Đừng lẫn số độ với số phần trăm.'),
        ] },
        { id: 'T7.5.02b', name: 'Tính số lượng', lv: [2], gen: amount, bank: [
          q(2, 'Trường A có 400 học sinh, $30\\%$ đi xe đạp. Trường B có 1000 học sinh, $20\\%$ đi xe đạp. Trường nào có nhiều học sinh đi xe đạp hơn?', 'Trường B, nhiều hơn 80 học sinh', ['Trường A, vì $30\\%$ lớn hơn $20\\%$', 'Hai trường có số học sinh như nhau', 'Trường A, nhiều hơn 80 học sinh'], 'Trường A: $400 \\cdot \\frac{30}{100} = 120$ (học sinh). Trường B: $1000 \\cdot \\frac{20}{100} = 200$ (học sinh).', 'Hai phần trăm tính trên hai tổng khác nhau, nên phải đổi ra số lượng rồi mới so.'),
        ] },
        { id: 'T7.5.02c', name: 'Tìm phần còn thiếu', lv: [2], gen: missing },
        { id: 'T7.5.02d', name: 'Góc của hình quạt', lv: [2], gen: sector, bank: [
          { lv: 2, ask: 'Ghép mỗi tỉ lệ với góc ở tâm của hình quạt.', field: { k: 'match', pairs: [['$10\\%$', '$36^\\circ$'], ['$25\\%$', '$90^\\circ$'], ['$50\\%$', '$180^\\circ$'], ['$75\\%$', '$270^\\circ$']] }, steps: ['Nhân số phần trăm với $3,6^\\circ$: $10 \\cdot 3,6 = 36$; $25 \\cdot 3,6 = 90$; $50 \\cdot 3,6 = 180$; $75 \\cdot 3,6 = 270$.', 'Nên nhớ sẵn: $25\\%$ là góc vuông, $50\\%$ là nửa hình tròn.'] },
        ] },
        { id: 'T7.5.02e', name: 'Tìm tổng từ phần chênh lệch', lv: [3], gen: fromGap },
      ],
    },
    {
      id: 'T7.5.03', title: 'Biểu đồ đoạn thẳng', use: 'Theo dõi một đại lượng thay đổi theo thời gian: nhiệt độ, chiều cao, doanh số.', need: ['T6.9.03'],
      formulas: [{ name: 'Phần trăm tăng (giảm)', tex: '\\frac{\\text{mức tăng (giảm)}}{\\text{số ban đầu}} \\cdot 100\\%', when: 'Luôn chia cho số **ban đầu**, khác 0.', keys: ['tăng bao nhiêu phần trăm', 'tỉ lệ tăng'] }],
      core: [
        { fig: lines({ ...heat, hot: [0] }), cap: 'Nhiệt độ một ngày hè. Đoạn đỏ dốc nhất: tăng nhanh nhất.' },
        'Trục ngang là **thời gian**, trục đứng là đại lượng đang theo dõi. Các điểm được nối lại bằng đoạn thẳng.',
        { list: ['Đoạn **đi lên**: tăng. Đoạn **đi xuống**: giảm. Đoạn nằm ngang: không đổi.', 'Các mốc cách đều nhau thì đoạn **càng dốc**, thay đổi càng nhanh.', 'Điểm cao nhất là giá trị lớn nhất, **không** phải chỗ tăng nhanh nhất.'] },
        'Trước khi đọc, xem trục đứng: đơn vị gì, mỗi vạch bao nhiêu, có bắt đầu từ 0 không.',
      ],
      why: ['Hai mốc liền nhau cách đều, nên khoảng ngang của mọi đoạn bằng nhau. Đoạn nào lên cao hơn thì giá trị tăng nhiều hơn trong cùng một khoảng thời gian, tức là tăng nhanh hơn. Vì vậy nhìn độ dốc là biết nhanh hay chậm.', 'Trong hình, từ 6 giờ đến 9 giờ tăng $28 - 22 = 6$ (°C), còn từ 12 giờ đến 15 giờ chỉ tăng $32 - 31 = 1$ (°C), dù 15 giờ là lúc nóng nhất.'],
      example: { ask: 'Biểu đồ cho biết số quạt một cửa hàng bán được. Tháng nào bán nhiều nhất? Khoảng nào tăng nhanh nhất? Tháng 3 tăng bao nhiêu phần trăm so với tháng 2?', fig: lines({ ...sales, values: true }), steps: ['Điểm cao nhất ở tháng 4: 90 chiếc.', 'Mức tăng: tháng 1 đến tháng 2 là 10; tháng 2 đến tháng 3 là 30; tháng 3 đến tháng 4 là 10. Tăng nhanh nhất từ tháng 2 đến tháng 3.', 'Phần trăm tăng: $\\frac{80 - 50}{50} \\cdot 100\\% = 60\\%$.'] },
      mistakes: ['Nhầm nơi có giá trị cao nhất với nơi tăng nhanh nhất.', 'Tính phần trăm tăng mà chia cho số lúc sau. Từ 50 lên 80 phải chia cho 50.', 'Kéo dài xu hướng mãi: em bé tăng 1 kg mỗi tháng lúc đầu không có nghĩa là năm nào cũng tăng 12 kg.'],
      kinds: [
        { id: 'T7.5.03a', name: 'Đọc giá trị', lv: [1], gen: readLine, bank: [
          q(1, 'Đại lượng nào hợp nhất để vẽ bằng biểu đồ đoạn thẳng?', 'Nhiệt độ mỗi giờ trong một ngày', ['Số học sinh thích từng môn thể thao', 'Tỉ lệ các loại đất của một xã', 'Chiều cao của năm bạn trong tổ'], 'Biểu đồ đoạn thẳng cho thấy một đại lượng thay đổi theo **thời gian**.', 'Môn thể thao, loại đất hay năm bạn trong tổ không phải các mốc thời gian, nối các điểm lại không có ý nghĩa.'),
        ] },
        { id: 'T7.5.03b', name: 'Tăng, giảm nhanh nhất', lv: [2], gen: fastest, bank: [
          { ...tf(2, 'Biểu đồ cho biết cân nặng của một em bé trong 5 tháng đầu (kg).', [['Cân nặng của em bé tăng liên tục.', true, 'Đường gấp khúc luôn đi lên: $3,2 < 4,2 < 5,2 < 5,9 < 6,5 < 6,9$.'], ['Từ 4 tháng đến 5 tháng em bé tăng nhanh nhất.', false, 'Khoảng này chỉ tăng $6,9 - 6,5 = 0,4$ (kg), chậm nhất. Đây là lúc nặng nhất, không phải lúc tăng nhanh nhất.'], ['Trong tháng đầu tiên em bé tăng 1 kg.', true, '$4,2 - 3,2 = 1$ (kg).'], ['Càng về sau em bé càng nhẹ đi.', false, 'Đoạn thẳng bớt dốc nghĩa là tăng **chậm lại**, cân nặng vẫn tăng.']], 'Đoạn thẳng đi lên là tăng; bớt dốc là tăng chậm hơn, chưa phải là giảm.'), fig: lines({ ...baby, values: true }) },
          { ...q(2, 'Biểu đồ cho biết số khách mỗi tháng của hai quán. Khoảng nào **hai quán thay đổi ngược chiều nhau**?', 'Từ tháng 3 đến tháng 4', ['Từ tháng 1 đến tháng 2', 'Từ tháng 2 đến tháng 3', 'Từ tháng 4 đến tháng 5'], 'Từ tháng 3 đến tháng 4, quán An đi lên (300 lên 350) còn quán Bình đi xuống (250 xuống 150).', 'Ở ba khoảng còn lại, hai đường cùng đi lên hoặc cùng đi xuống.'), fig: lines({ items: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5'], v: [200, 250, 300, 350, 400], w: [100, 150, 250, 150, 200], names: ['Quán An', 'Quán Bình'], step: 50, to: 450, unit: 'khách' }) },
        ] },
        { id: 'T7.5.03c', name: 'Tăng, giảm bao nhiêu phần trăm', lv: [3], gen: percent, bank: [
          q(3, 'Số học sinh của câu lạc bộ tăng từ 40 lên 50, rồi lại giảm từ 50 về 40. Nhận xét nào đúng?', 'Tăng $25\\%$ rồi giảm $20\\%$', ['Tăng $25\\%$ rồi giảm $25\\%$', 'Tăng $20\\%$ rồi giảm $20\\%$', 'Tăng $10\\%$ rồi giảm $10\\%$'], 'Lúc tăng, số ban đầu là 40: $\\frac{10}{40} = 25\\%$. Lúc giảm, số ban đầu là 50: $\\frac{10}{50} = 20\\%$.', 'Cùng là 10 bạn nhưng chia cho hai số ban đầu khác nhau nên phần trăm khác nhau. Còn $10\\%$ là lấy nhầm số bạn làm phần trăm.'),
        ] },
        { id: 'T7.5.03d', name: 'Dự đoán xu hướng', lv: [3], gen: forecast, bank: [
          { ...q(3, 'Biểu đồ cho biết cân nặng của một em bé. Dự đoán nào về cân nặng lúc **6 tháng** hợp lí nhất?', 'Khoảng 7,2 kg', ['Khoảng 7,9 kg', 'Khoảng 6,5 kg', 'Khoảng 9,0 kg'], 'Mức tăng mỗi tháng đang giảm dần: 1; 1; 0,7; 0,6; 0,4 (kg). Tháng tới có thể tăng thêm khoảng 0,3 kg, được khoảng 7,2 kg.', 'Con số 7,9 kg lấy theo mức tăng 1 kg của hai tháng đầu, không còn đúng nữa. Con số 6,5 kg là giảm, trái với xu hướng.'), fig: lines({ ...baby, values: true }) },
          q(3, 'Từ 6 giờ đến 12 giờ trưa, nhiệt độ tăng đều từ 24 °C lên 33 °C, mỗi giờ tăng 1,5 °C. Bạn Nam dự đoán lúc 18 giờ sẽ là 42 °C. Nhận xét nào đúng?', 'Không hợp lí, vì chiều tối trời mát dần', ['Hợp lí, vì $33 + 6 \\cdot 1,5 = 42$', 'Không hợp lí, vì phải là 40,5 °C', 'Hợp lí, vì nhiệt độ đã tăng đều cả buổi sáng'], 'Phép tính của Nam đúng nhưng xu hướng buổi sáng không kéo dài đến chiều tối, khi Mặt Trời xuống thấp.', 'Dự đoán phải dựa vào cả số liệu lẫn hiểu biết về điều đang xét. Số 40,5 °C cũng là kéo dài xu hướng, chỉ tính cho 5 giờ.'),
          q(3, 'Số lượt mượn sách ở năm tháng là 200; 210; 195; 205; 200. Dự đoán nào về tháng thứ sáu hợp lí nhất?', 'Khoảng 200 lượt, vì số liệu dao động quanh đó', ['Khoảng 250 lượt, vì có tháng từng tăng lên', 'Khoảng 150 lượt, vì tháng cuối đang giảm', 'Đúng 210 lượt, vì đó là số lớn nhất từng có'], 'Số lượt khi lên khi xuống, không quá 10 so với 200. Không có xu hướng tăng hay giảm rõ rệt.', 'Một lần tăng hay một lần giảm nhỏ chưa phải là xu hướng.'),
          tf(3, 'Số học sinh đi xe đạp điện của một trường: năm 2021 có 60 bạn, năm 2022 có 80, năm 2023 có 100, năm 2024 có 120. Trường có 400 học sinh.', [['Mỗi năm số bạn đi xe đạp điện tăng 20 bạn.', true, '$80 - 60 = 100 - 80 = 120 - 100 = 20$.'], ['Mỗi năm số bạn đi xe đạp điện tăng cùng một số phần trăm.', false, '$\\frac{20}{60} \\approx 33,3\\%$; $\\frac{20}{80} = 25\\%$; $\\frac{20}{100} = 20\\%$. Phần trăm tăng nhỏ dần.'], ['Nếu xu hướng giữ nguyên, năm 2025 có khoảng 140 bạn.', true, '$120 + 20 = 140$ (bạn).'], ['Có thể dựa vào xu hướng này để tin rằng 20 năm sau, trường có 520 bạn đi xe đạp điện.', false, '$120 + 20 \\cdot 20 = 520$ nhưng trường chỉ có 400 học sinh. Không thể kéo dài xu hướng mãi.']], 'Dự đoán gần thì đáng tin hơn dự đoán xa.'),
        ] },
      ],
    },
  ],
};
export default chapter;
