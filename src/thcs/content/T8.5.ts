import type { Chapter, Ex, Rand, Rich, Svg } from '../types';
import { box, n, opts, q, round, tf } from '../kit';
import { dot, pie, poly, rect, seg, svg, text, type P } from '../fig/base';

/* ---------- figures ---------- */
interface Chart { items: string[]; series: { name?: string; v: number[] }[]; step: number; to: number; /** The vertical axis starts here, 0 unless told. */ from?: number; line?: boolean; y?: string; small?: boolean; values?: boolean; alt?: string }
const plain = (x: number) => String(round(x, 2)).replace('.', ',');
const sizeOf = (o: Chart): P => (o.small ? [250, 165] : [Math.max(320, o.items.length * o.series.length * 32 + 90), 240]);
/** Columns or a broken line whose axis may start above 0, which columns() of the shared tools cannot do. */
function marks(o: Chart): string {
  const [W, H] = sizeOf(o); const fs = o.small ? 11 : 13; const named = o.series.some((s) => s.name); const from = o.from ?? 0;
  const l = o.small ? 34 : 46, b = o.small ? 24 : 32, t = named || o.y ? (o.small ? 28 : 40) : 16;
  const Y = (v: number) => H - b - ((v - from) / (o.to - from)) * (H - b - t); const slot = (W - l - 10) / o.items.length; const bw = Math.min(o.small ? 24 : 38, (slot * 0.76) / o.series.length); const out: string[] = [];
  for (let k = 0; from + k * o.step <= o.to + 1e-9; k++) { const v = from + k * o.step; out.push(seg([l, Y(v)], [W - 8, Y(v)], k ? 'grid' : 'l1'), text([l - 5, Y(v) + 4], plain(v), { size: fs - 1 < 11 ? 11 : fs - 1, at: 'end', cls: 'ts' })); }
  const X = (i: number) => l + slot * (i + 0.5);
  o.items.forEach((name, i) => out.push(text([X(i), H - (o.small ? 8 : 11)], name, { size: fs })));
  o.series.forEach((s, j) => {
    if (o.line) { const pts = s.v.map((v, i): P => [X(i), Y(v)]); out.push(poly(pts, `${['l2', 'l5'][j]} thick`, false), ...pts.map((p) => dot(p, ['f2', 'f5'][j], o.small ? 3 : 4))); }
    s.v.forEach((v, i) => {
      const x = X(i) + (j - o.series.length / 2) * bw; if (!o.line) out.push(rect(x + 1, Y(v), bw - 2, Y(from) - Y(v), ['f2', 'f5'][j], 1));
      if (o.values) out.push(text([o.line ? X(i) + lean(s.v, i) : x + bw / 2, Y(v) - (o.line ? 9 : 5)], plain(v), { size: fs }));
    });
  });
  if (o.y) out.push(text([4, 13], o.y, { size: fs, at: 'start', cls: 'ts' }));
  if (named) { let x = W - 8; [...o.series].reverse().forEach((s, k) => { const j = o.series.length - 1 - k; const w = (s.name?.length ?? 0) * fs * 0.68 + 3; out.push(text([x, 13], s.name ?? '', { size: fs, at: 'end' }), rect(x - w - 16, 3, 11, 11, ['f2', 'f5'][j], 2)); x -= w + 30; }); }
  return out.join('');
}
/** Moves the number at a point of a broken line away from a steep piece next to it. */
const lean = (v: number[], i: number) => { const before = i > 0 && v[i - 1] > v[i], after = i < v.length - 1 && v[i + 1] > v[i]; return before === after ? 0 : after ? -9 : 9; };
const say = (o: Chart) => o.series.map((s) => `${s.name ? `${s.name}: ` : ''}${o.items.map((x, i) => `${x} ${plain(s.v[i])}`).join(', ')}`).join('; ');
const chart = (o: Chart): Svg => svg(...sizeOf(o), o.alt ?? `${o.line ? 'Biểu đồ đoạn thẳng' : o.series.length > 1 ? 'Biểu đồ cột kép' : 'Biểu đồ cột'}. Trục đứng từ ${plain(o.from ?? 0)} đến ${plain(o.to)}. ${say(o)}`, marks(o));
/** Two charts of the same data next to each other, each under its name. */
const both = (a: Chart, b: Chart, na: string, nb: string): Svg => svg(520, 192, `Hai biểu đồ cùng số liệu. ${na}: trục đứng từ ${plain(a.from ?? 0)}. ${nb}: trục đứng từ ${plain(b.from ?? 0)}. ${say(a)}`, text([140, 14], na, { size: 14 }), text([405, 14], nb, { size: 14 }), `<g transform="translate(0 24)">${marks({ ...a, small: true })}</g><g transform="translate(265 24)">${marks({ ...b, small: true })}</g>`);
/** A table as a figure; the first row and the first column are headings. */
function table(rows: (string | number)[][], alt = 'Bảng số liệu'): Svg {
  const cells = rows.map((r) => r.map((x) => (typeof x === 'number' ? plain(x) : x))); const w = cells[0].map((_, c) => Math.max(...cells.map((r) => r[c].length)) * 8.4 + 26); const W = w.reduce((a, b) => a + b, 0) + 4; const out: string[] = [];
  cells.forEach((r, i) => { let x = 2; r.forEach((t, c) => { out.push(rect(x, 2 + i * 34, w[c], 34, 'l1 f0'), text(c ? [x + w[c] / 2, 24 + i * 34] : [x + 10, 24 + i * 34], t, { size: 14, at: c ? 'middle' : 'start', cls: i && c ? 't2' : 't1' })); x += w[c]; }); });
  return svg(W, cells.length * 34 + 4, `${alt}. ${cells.map((r) => r.join(', ')).join('; ')}`, ...out);
}
/** Two finished figures in one, the second under the first. */
function stack(a: Svg, b: Svg): Svg {
  const [x, y] = [a, b].map((s) => { const m = /viewBox="0 0 (\S+) (\S+)" role="img" aria-label="([^"]*)"[^>]*>(.*)<\/svg>$/s.exec(s)!; return { w: +m[1], h: +m[2], alt: m[3], body: m[4] }; });
  return svg(Math.max(x.w, y.w), x.h + 16 + y.h, `${x.alt}. ${y.alt}`, x.body, `<g transform="translate(0 ${x.h + 16})">${y.body}</g>`);
}
/** The four kinds of chart in one picture. */
const four: Svg = (() => {
  const cell = (x: number, y: number, name: string, use: string, ...body: string[]) => `<g transform="translate(${x} ${y})">${body.join('')}${text([80, 100], name, { size: 14 })}${text([80, 118], use, { size: 12, cls: 'ts' })}</g>`; const base = seg([20, 80], [140, 80]);
  const col = (x: number, h: number, c = 'f2', w = 18) => rect(x, 80 - h, w, h, c, 1); const pts: P[] = [[28, 62], [54, 44], [80, 52], [106, 26], [132, 18]];
  const arc = (a: number, b: number, c: string) => { const p = (t: number) => `${(80 + 36 * Math.sin(t * 2 * Math.PI)).toFixed(1)} ${(42 - 36 * Math.cos(t * 2 * Math.PI)).toFixed(1)}`; return `<path d="M80 42L${p(a)}A36 36 0 ${b - a > 0.5 ? 1 : 0} 1 ${p(b)}Z" class="${c} edge"/>`; };
  return svg(340, 266, 'Bốn loại biểu đồ: cột để so sánh, cột kép cho hai nhóm, đoạn thẳng cho thay đổi theo thời gian, quạt tròn cho tỉ lệ trong tổng',
    cell(5, 5, 'Cột', 'so sánh các đối tượng', base, col(32, 40), col(60, 62), col(88, 28), col(116, 50)),
    cell(175, 5, 'Cột kép', 'so sánh hai nhóm', base, col(28, 40, 'f2', 13), col(41, 56, 'f5', 13), col(68, 60, 'f2', 13), col(81, 34, 'f5', 13), col(108, 26, 'f2', 13), col(121, 48, 'f5', 13)),
    cell(5, 138, 'Đoạn thẳng', 'thay đổi theo thời gian', base, poly(pts, 'l2 thick', false), ...pts.map((p) => dot(p, 'f2', 3))),
    cell(175, 138, 'Hình quạt tròn', 'tỉ lệ trong tổng', arc(0, 0.45, 'f2'), arc(0.45, 0.75, 'f5'), arc(0.75, 1, 'f4')));
})();

/* ---------- numbers ---------- */
function until<T>(make: () => T, ok: (x: T) => boolean): T { for (let i = 0; i < 3000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers found'); }
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const distinct = (v: number[]) => new Set(v).size === v.length;
const swap = (v: number[], i: number, j: number) => v.map((x, k) => (k === i ? v[j] : k === j ? v[i] : x));
const put = (v: number[], i: number, x: number) => v.map((y, k) => (k === i ? x : y));
const some = (r: Rand, count: number, size: number) => r.mix(Array.from({ length: size }, (_, i) => i)).slice(0, count);
/** Four different whole percentages that make 100. */
const shares = (r: Rand) => until(() => { const a = [0, 0, 0].map(() => 5 * r.int(2, 9)); return [...a, 100 - sum(a)]; }, (v) => v[3] >= 10 && v[3] <= 45 && distinct(v));
const range = (list: number[]) => list.map((x) => `$${n(x)}$`).join('; ');

/** What is counted, its unit, the objects. Only counts, so every number is whole. */
const COUNTS: { t: string; u: string; items: string[] }[] = [
  { t: 'Số sách các lớp quyên góp', u: 'quyển', items: ['8A', '8B', '8C', '8D'] },
  { t: 'Số cây các khối lớp trồng được', u: 'cây', items: ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'] },
  { t: 'Số bạn chọn môn thể thao yêu thích', u: 'bạn', items: ['Bơi', 'Cầu lông', 'Bóng đá', 'Chạy'] },
  { t: 'Số cốc nước quán bán trong một ngày', u: 'cốc', items: ['Cam', 'Chanh', 'Mía', 'Dừa'] },
  { t: 'Số vé các gian hàng hội chợ bán được', u: 'vé', items: ['Trò chơi', 'Đồ ăn', 'Sách cũ', 'Quà'] },
];
/** Parts that make a whole: everybody or everything is counted once. */
const PARTS: { t: string; one: string; u: string; items: string[] }[] = [
  { t: 'phương tiện đến trường', one: 'mỗi bạn dùng một phương tiện', u: 'bạn', items: ['Đi bộ', 'Xe đạp', 'Xe buýt', 'Ô tô'] },
  { t: 'câu lạc bộ đã đăng kí', one: 'mỗi bạn đăng kí một câu lạc bộ', u: 'bạn', items: ['Cờ vua', 'Vẽ', 'Âm nhạc', 'Bóng đá'] },
  { t: 'loại sách trong tủ', one: 'mỗi quyển thuộc một loại', u: 'quyển', items: ['Truyện', 'Khoa học', 'Lịch sử', 'Từ điển'] },
  { t: 'mùa yêu thích', one: 'mỗi bạn chọn một mùa', u: 'bạn', items: ['Xuân', 'Hạ', 'Thu', 'Đông'] },
];
const TIMES: { t: string; u: string; items: string[] }[] = [
  { t: 'Số lượt mượn sách của thư viện', u: 'lượt', items: ['T9', 'T10', 'T11', 'T12'] },
  { t: 'Số khách của khu cắm trại', u: 'khách', items: ['T2', 'T3', 'T4', 'T5'] },
  { t: 'Số áo cửa hàng bán được', u: 'áo', items: ['T5', 'T6', 'T7', 'T8'] },
];
const month = (x: string) => `tháng ${x.slice(1)}`;
const DOUBLE: { t: string; u: string; items: string[]; two: [string, string] }[] = [
  { t: 'Số học sinh các khối tham gia ngày hội đọc sách', u: 'học sinh', items: ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'], two: ['Nam', 'Nữ'] },
  { t: 'Số sách các lớp quyên góp trong hai năm', u: 'quyển', items: ['8A', '8B', '8C', '8D'], two: ['Năm trước', 'Năm nay'] },
  { t: 'Số cây các khối trồng trong hai đợt', u: 'cây', items: ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9'], two: ['Đợt 1', 'Đợt 2'] },
];
const at = (x: string) => (x.startsWith('8') ? `lớp ${x}` : x.toLowerCase());

/* ---------- lesson 1 ---------- */
const DISCRETE: [string, string][] = [
  ['Số học sinh của mỗi lớp', 'đếm từng người'], ['Số bàn thắng trong mỗi trận bóng đá', 'đếm từng bàn'], ['Số anh chị em ruột của mỗi bạn', 'đếm từng người'], ['Số trang của mỗi quyển sách', 'đếm từng trang'],
  ['Số xe máy qua cổng trường mỗi phút', 'đếm từng xe'], ['Số tin nhắn gửi đi mỗi ngày', 'đếm từng tin'], ['Số quả trứng gà đẻ trong mỗi tuần', 'đếm từng quả'], ['Số ngày mưa trong mỗi tháng', 'đếm từng ngày'],
  ['Số câu trả lời đúng trong bài trắc nghiệm', 'đếm từng câu'], ['Năm sinh của mỗi giáo viên', 'chỉ nhận các số nguyên'], ['Số bậc thang của mỗi tòa nhà', 'đếm từng bậc'], ['Số vé xem phim bán ra mỗi buổi', 'đếm từng vé'],
];
const CONTINUOUS: [string, string][] = [
  ['Chiều cao của mỗi học sinh', 'đo độ dài'], ['Cân nặng của mỗi học sinh', 'đo khối lượng'], ['Thời gian chạy 100 m của mỗi bạn', 'đo thời gian'], ['Nhiệt độ ngoài trời lúc 12 giờ mỗi ngày', 'đo nhiệt độ'],
  ['Lượng mưa của mỗi tháng', 'đo chiều cao cột nước mưa'], ['Quãng đường từ nhà đến trường của mỗi bạn', 'đo độ dài'], ['Thể tích nước uống mỗi ngày của mỗi bạn', 'đo thể tích'], ['Khối lượng của mỗi quả bưởi', 'đo khối lượng'],
  ['Thời gian ngủ mỗi đêm của mỗi bạn', 'đo thời gian'], ['Diện tích của mỗi thửa ruộng', 'đo diện tích'], ['Nhiệt độ cơ thể của bệnh nhân', 'đo nhiệt độ'], ['Tốc độ của mỗi xe trên đường', 'đo tốc độ'],
];
const whyKind = ([t, w]: [string, string], d: boolean): Rich => (d ? `${t ? `${t}: ${w}` : w[0].toUpperCase() + w.slice(1)}, các giá trị tách rời nhau nên là số liệu rời rạc.` : `${t ? `${t}: ${w}` : w[0].toUpperCase() + w.slice(1)}, có thể nhận mọi giá trị trong một khoảng nên là số liệu liên tục.`);
function classify(r: Rand): Ex {
  const cont = r.yes(0.5);
  if (r.yes(0.5)) {
    const [good, bad, w1, w2] = cont ? [CONTINUOUS, DISCRETE, 'liên tục', 'rời rạc'] : [DISCRETE, CONTINUOUS, 'rời rạc', 'liên tục'];
    const g = r.pick(good); const b = r.mix(bad).slice(0, 3);
    return { ask: `Số liệu nào sau đây là số liệu **${w1}**?`, field: opts(g[0], ...b.map((x) => x[0])), steps: [whyKind(g, !cont), `Ba số liệu còn lại ${cont ? 'có được bằng cách đếm hoặc chỉ nhận các số tách rời' : 'có được bằng cách đo'} nên là số liệu ${w2}.`] };
  }
  const d = r.int(1, 3); const list = r.mix([...r.mix(DISCRETE).slice(0, d).map((x) => ({ x, d: true })), ...r.mix(CONTINUOUS).slice(0, 4 - d).map((x) => ({ x, d: false }))]);
  const lie = r.int(0, 3);
  return { ask: 'Mỗi câu sau xếp loại một số liệu. Câu nào đúng, câu nào sai?', field: { k: 'tf', items: list.map((e, i) => { const claim = i === lie || (i !== (lie + 1) % 4 && r.yes(0.5)) ? !e.d : e.d; return [`${e.x[0]} là số liệu ${claim ? 'rời rạc' : 'liên tục'}.`, claim === e.d, whyKind(['', e.x[1]], e.d)]; }) }, steps: ['Hỏi: số liệu có được nhờ **đếm** hay nhờ **đo**?', 'Đếm thì các giá trị tách rời: rời rạc. Đo thì giá trị có thể rơi vào bất kì chỗ nào trong một khoảng: liên tục.'] };
}
/** A list with one value that cannot be true. */
function odd(r: Rand): Ex {
  const kinds: { t: string; v: () => number; bad: (v: number[]) => number; why: (x: number) => string }[] = [
    { t: 'Chiều cao (cm) của 7 học sinh lớp 8', v: () => r.int(145, 170), bad: () => r.int(148, 168) / 100, why: (x) => `Không học sinh nào cao $${n(x)}$ cm. Người ghi đã viết theo mét, đúng phải là $${n(round(x * 100))}$ cm` },
    { t: 'Nhiệt độ cơ thể (°C) của 7 bạn khỏe mạnh', v: () => r.int(362, 371) / 10, bad: () => r.pick([63.4, 63.5, 63.6, 63.7, 63.8, 63.9]), why: (x) => `Cơ thể người không thể nóng tới $${n(x)}$ °C. Có lẽ người ghi viết ngược hai chữ số đầu` },
    { t: 'Số người trong gia đình của 7 bạn', v: () => r.int(3, 7), bad: () => r.pick([2.5, 3.5, 4.5, 5.5]), why: (x) => `Số người có được nhờ đếm nên phải là số tự nhiên, không thể là $${n(x)}$` },
    { t: 'Điểm kiểm tra (thang điểm 10) của 7 bạn', v: () => r.int(10, 20) / 2, bad: () => 10 * r.int(5, 9) + 5, why: (x) => `Điểm cao nhất là $10$, không thể là $${x}$. Người ghi quên dấu phẩy của $${n(x / 10)}$` },
    { t: 'Cân nặng (kg) của 7 học sinh lớp 8', v: () => r.int(38, 60), bad: () => r.int(4, 5) + r.int(1, 9) / 10, why: (x) => `Học sinh lớp 8 không thể chỉ nặng $${n(x)}$ kg. Có lẽ người ghi thừa dấu phẩy, số đúng là $${n(x * 10)}$` },
    { t: 'Số ngày mưa trong mỗi tháng của 7 tháng', v: () => r.int(4, 22), bad: () => r.int(32, 48), why: (x) => `Một tháng có nhiều nhất $31$ ngày nên không thể có $${x}$ ngày mưa` },
    { t: 'Thời gian chạy 100 m (giây) của 7 học sinh lớp 8', v: () => r.int(140, 190) / 10, bad: () => r.int(140, 190) / 100, why: (x) => `Không ai chạy 100 m chỉ trong $${n(x)}$ giây. Người ghi đặt sai dấu phẩy, số đúng là $${n(round(x * 10))}$ giây` },
  ];
  const k = r.pick(kinds); const good = Array.from({ length: 6 }, k.v); const bad = k.bad(good); const list = r.mix([...good, bad]);
  return { ask: `${k.t} được ghi lại như sau:\n${range(list)}.\nCó một giá trị không hợp lí. Đó là giá trị nào?`, field: box(bad, { label: 'Giá trị không hợp lí:' }), steps: [`${k.why(bad)}.`, `Sáu giá trị còn lại, từ $${n(Math.min(...good))}$ đến $${n(Math.max(...good))}$, đều hợp với thực tế.`, 'Gặp giá trị vô lí thì phải hỏi hoặc đo lại, không tự sửa theo ý mình.'] };
}

/* ---------- lesson 2 ---------- */
const BY = ['Biểu đồ cột', 'Biểu đồ cột kép', 'Biểu đồ đoạn thẳng', 'Biểu đồ hình quạt tròn'];
const GOALS: [string, number][] = [
  ['Một trường có số quyển sách của 5 lớp khối 8 quyên góp. Nhà trường muốn so sánh lớp nào góp nhiều, lớp nào góp ít.', 0], ['Có chiều cao của 6 ngọn núi. Bạn Lan muốn so sánh độ cao các ngọn núi với nhau.', 0], ['Có số huy chương vàng của 6 đoàn thể thao. Ban tổ chức muốn thấy ngay đoàn nào nhiều, đoàn nào ít.', 0], ['Có giá một kilôgam của 5 loại quả. Em muốn so sánh loại nào đắt hơn, đắt hơn bao nhiêu.', 0], ['Có tuổi thọ trung bình của 6 loài vật. Em muốn so sánh các loài với nhau.', 0], ['Có số lượt xem của 5 video khác nhau. Em muốn so sánh video nào được xem nhiều hơn.', 0],
  ['Có số học sinh nam và số học sinh nữ của 4 lớp. Em muốn so sánh nam với nữ trong từng lớp.', 1], ['Có số cây mỗi tổ trồng được ở đợt 1 và đợt 2. Em muốn so sánh hai đợt của từng tổ.', 1], ['Có điểm trung bình các môn Toán, Văn, Anh của lớp 8A và lớp 8B. Em muốn so sánh hai lớp ở từng môn.', 1], ['Có số xe máy và số xe đạp gửi ở 5 bãi xe. Em muốn so sánh hai loại xe tại từng bãi.', 1], ['Có số giờ học và số giờ chơi thể thao trong tuần của 4 bạn. Em muốn so sánh hai hoạt động của từng bạn.', 1], ['Có số áo cỡ M và số áo cỡ L bán được ở 4 cửa hàng. Chủ hàng muốn so sánh hai cỡ áo tại từng cửa hàng.', 1],
  ['Nhiệt độ ngoài trời được đo 2 giờ một lần trong cả ngày. Em muốn thấy nhiệt độ tăng, giảm ra sao.', 2], ['Có cân nặng của một em bé vào cuối mỗi tháng trong năm đầu. Mẹ muốn theo dõi sự tăng cân của bé.', 2], ['Có số dân của một xã qua các năm từ 2015 đến 2024. Xã muốn thấy xu hướng thay đổi số dân.', 2], ['Có chiều cao của một cây đậu đo hằng ngày trong hai tuần. Em muốn thấy cây lớn lên thế nào.', 2], ['Có giá xăng vào đầu mỗi tháng trong năm. Em muốn thấy giá xăng thay đổi theo thời gian.', 2], ['Có mực nước của một con sông đo hằng giờ trong ngày lũ. Người trực muốn theo dõi nước lên hay xuống.', 2],
  ['Có số tiền gia đình chi cho ăn uống, học tập, đi lại và các khoản khác trong tháng. Mẹ muốn thấy mỗi khoản chiếm bao nhiêu phần trăm tổng chi.', 3], ['Cả khối 8 bầu chọn địa điểm tham quan, mỗi bạn chọn một nơi. Cô giáo muốn thấy tỉ lệ bạn chọn từng nơi trong cả khối.', 3], ['Có khối lượng các loại chất trong 100 g ngô. Em muốn thấy mỗi chất chiếm bao nhiêu phần của tổng khối lượng.', 3], ['Một khu vườn được chia thành phần trồng rau, trồng hoa, ao cá và lối đi. Em muốn thấy mỗi phần chiếm tỉ lệ nào của khu vườn.', 3], ['Một thư viện có truyện, sách khoa học, sách lịch sử và từ điển. Cô thủ thư muốn thấy mỗi loại chiếm tỉ lệ nào trong toàn bộ số sách.', 3], ['Rác của một khu phố gồm rác hữu cơ, nhựa, giấy và loại khác. Em muốn thấy tỉ lệ của từng loại trong tổng lượng rác.', 3],
];
const FIT = ['Có nhiều đối tượng, mỗi đối tượng một số, cần so sánh nhiều hay ít: dùng biểu đồ cột.', 'Mỗi đối tượng có **hai** số cần đặt cạnh nhau: dùng biểu đồ cột kép.', 'Số liệu của một đại lượng đo theo **thời gian**, cần thấy tăng hay giảm: dùng biểu đồ đoạn thẳng.', 'Các phần ghép lại thành **một tổng** và cần thấy tỉ lệ từng phần: dùng biểu đồ hình quạt tròn.'];
const NOT = ['Biểu đồ cột cho thấy phần nào lớn nhưng không cho thấy ngay tỉ lệ trong tổng.', 'Cột kép cần hai số cho mỗi đối tượng, ở đây chỉ có một.', 'Biểu đồ đoạn thẳng chỉ hợp khi trục ngang là thời gian; nối các đối tượng khác nhau thì đoạn nối không có ý nghĩa.', 'Hình quạt tròn cần các phần ghép thành một tổng; ở đây mục đích không phải là xem tỉ lệ trong tổng.'];
const chooseChart = (r: Rand): Ex => { const [t, k] = r.pick(GOALS); return { ask: `${t}\nLoại biểu đồ nào phù hợp nhất?`, field: opts(BY[k], ...BY.filter((_, i) => i !== k)), steps: [FIT[k], k === 3 ? NOT[0] : k === 1 ? 'Biểu đồ cột thường chỉ đặt được một số cho mỗi đối tượng nên phải tách thành hai biểu đồ, khó so sánh.' : k === 2 ? 'Biểu đồ cột cũng cho đọc từng số, nhưng đường gấp khúc cho thấy sự tăng, giảm liên tục rõ hơn, nhất là khi có nhiều mốc.' : NOT[3]] }; };

const STEPS: [number, number, number][] = [[5, 2, 8], [10, 2, 8], [20, 2, 7]];
function toChart(r: Rand): Ex {
  const form = r.int(0, 3); const [step, lo, hi] = r.pick(STEPS); const vals = () => until(() => [0, 0, 0, 0].map(() => step * r.int(lo, hi)), distinct); const near = (v: number[], i: number) => put(v, i, v[i] + (v[i] >= step * hi ? -step : step)); const to = step * (hi + 1);
  if (form === 3) {
    const c = r.pick(PARTS); const p = shares(r); const N = r.pick([20, 40, 60, 80, 200]); const v = p.map((x) => (x * N) / 100); const [i, j, k] = some(r, 3, 4);
    const draw = (w: number[], lab: number[] = w) => pie(c.items.map((name, m) => ({ name, v: w[m], label: `${plain(lab[m])}%` })), `Biểu đồ hình quạt tròn. ${c.items.map((x, m) => `${x} ${plain(lab[m])}%`).join(', ')}`);
    const off = put(put(p, i, p[i] + 5), k, p[k] - 5);
    return { ask: `Bảng cho biết ${c.t} (${c.one}). Biểu đồ hình quạt tròn nào biểu diễn đúng bảng này?`, fig: table([['Loại', ...c.items], [`Số ${c.u}`, ...v]]), field: opts(draw(p), draw(swap(p, i, j)), draw(p, v), draw(off)), steps: [`Tổng số ${c.u}: $${v.map(n).join(' + ')} = ${N}$.`, `Đổi từng số ra phần trăm của tổng: ${c.items.map((x, m) => `${x} $\\frac{${n(v[m])}}{${N}} = ${p[m]}\\%$`).join('; ')}.`, 'So từng hình quạt với kết quả trên, cả phần trăm lẫn tên trong chú thích. Hình có tổng phần trăm khác 100% thì loại ngay.'] };
  }
  if (form === 1) {
    const c = r.pick(DOUBLE); const [a, b] = until(() => [vals(), vals()], ([x, y]) => x.every((e, i) => e !== y[i])); const [i, j] = some(r, 2, 4); const draw = (x: number[], y: number[]) => chart({ items: c.items, series: [{ name: c.two[0], v: x }, { name: c.two[1], v: y }], step, to, small: true });
    return { ask: `${c.t} (${c.u}) được ghi trong bảng. Biểu đồ cột kép nào vẽ đúng?`, fig: table([['', ...c.items], [c.two[0], ...a], [c.two[1], ...b]]), field: opts(draw(a, b), draw(b, a), draw(put(a, i, b[i]), put(b, i, a[i])), draw(a, near(b, j))), steps: [`Xem chú thích màu trước: màu xanh là ${c.two[0].toLowerCase()}, màu cam là ${c.two[1].toLowerCase()}.`, `Kiểm tra từng cặp cột: ${c.items.map((x, m) => `${x}: $${a[m]}$ và $${b[m]}$`).join('; ')}.`, 'Các hình còn lại đổi màu hai nhóm, đổi chỗ hai số ở một cặp, hoặc vẽ sai chiều cao một cột.'] };
  }
  const c = r.pick(form ? TIMES : COUNTS); const v = vals(); const [i, j, k] = some(r, 3, 4); const draw = (x: number[]) => chart({ items: c.items, series: [{ v: x }], step, to, small: true, line: form === 2 });
  return { ask: `${c.t} (${c.u}) được ghi trong bảng. ${form ? 'Biểu đồ đoạn thẳng' : 'Biểu đồ cột'} nào vẽ đúng?`, fig: table([[form ? 'Tháng' : 'Tên', ...c.items], [`Số ${c.u}`, ...v]]), field: opts(draw(v), draw(swap(v, i, j)), draw(near(v, k)), draw(swap(v, j, k))), steps: [`Mỗi vạch trên trục đứng cách nhau $${step}$ ${c.u}.`, `Gióng từng ${form ? 'điểm' : 'đỉnh cột'} sang trục đứng: ${c.items.map((x, m) => `${x} phải là $${v[m]}$`).join('; ')}.`, 'Chỉ cần một chỗ không khớp là loại được hình đó. Các hình sai đổi chỗ hai giá trị hoặc vẽ lệch một vạch.'] };
}
function percent(r: Rand): Ex {
  const c = r.pick(PARTS); const p = shares(r); const N = r.pick([20, 40, 60, 80, 120, 200]); const v = p.map((x) => (x * N) / 100); const [i, j] = some(r, 2, 4); const form = r.int(0, 2); const name = c.items[i];
  if (form === 0) return { ask: `Bảng cho biết ${c.t} (${c.one}). Để vẽ biểu đồ hình quạt tròn, hãy tính cho phần **${name}**.`, fig: table([['Loại', ...c.items], [`Số ${c.u}`, ...v]]), field: { k: 'blanks', items: [{ label: 'Chiếm', answer: p[i], unit: '%' }, { label: 'Góc của hình quạt:', answer: round(p[i] * 3.6), unit: '°' }] }, steps: [`Tổng: $${v.map(n).join(' + ')} = ${N}$ (${c.u}).`, `Phần ${name}: $\\frac{${n(v[i])}}{${N}} \\cdot 100\\% = ${p[i]}\\%$.`, `Cả hình tròn là $360^\\circ$, ứng với $100\\%$, nên $1\\%$ ứng với $3,6^\\circ$. Góc cần vẽ: $${p[i]} \\cdot 3,6^\\circ = ${n(p[i] * 3.6)}^\\circ$.`] };
  const fig = pie(c.items.map((x, m) => ({ name: x, v: p[m], label: form === 2 && m === i ? '?' : `${p[m]}%` })), `Biểu đồ hình quạt tròn. ${c.items.map((x, m) => `${x} ${form === 2 && m === i ? 'chưa biết' : `${p[m]}%`}`).join(', ')}`);
  if (form === 1) { const [a, b] = p[i] > p[j] ? [i, j] : [j, i]; return { ask: `Biểu đồ cho biết ${c.t} (có tất cả $${N}$ ${c.u}, ${c.one}). Hãy đổi phần trăm ra số ${c.u} rồi so sánh.`, fig, field: { k: 'blanks', items: [{ label: `Số ${c.u} thuộc phần ${c.items[a]}:`, answer: v[a] }, { label: `${c.items[a]} nhiều hơn ${c.items[b]}:`, answer: round(v[a] - v[b]), unit: c.u }] }, steps: [`Phần ${c.items[a]}: $${N} \\cdot ${p[a]}\\% = ${n(v[a])}$ (${c.u}).`, `Phần ${c.items[b]}: $${N} \\cdot ${p[b]}\\% = ${n(v[b])}$ (${c.u}).`, `Nhiều hơn: $${n(v[a])} - ${n(v[b])} = ${n(v[a] - v[b])}$ (${c.u}). Phần trăm chưa phải là số ${c.u}, phải nhân với tổng $${N}$.`] }; }
  return { ask: `Biểu đồ cho biết ${c.t} (có tất cả $${N}$ ${c.u}, ${c.one}). Phần **${name}** bị mất số. Hãy tìm lại.`, fig, field: { k: 'blanks', items: [{ label: `${name} chiếm`, answer: p[i], unit: '%' }, { label: `Số ${c.u} thuộc phần ${name}:`, answer: v[i] }] }, steps: [`Cả hình tròn là $100\\%$ nên ${name} chiếm $100\\% - ${p.filter((_, m) => m !== i).map((x) => `${x}\\%`).join(' - ')} = ${p[i]}\\%$.`, `Số ${c.u}: $${N} \\cdot ${p[i]}\\% = ${n(v[i])}$.`] };
}
function mismatch(r: Rand): Ex {
  const form = r.int(0, 2); const [step, lo, hi] = r.pick(STEPS); const to = step * (hi + 1); const vals = () => until(() => [0, 0, 0, 0].map(() => step * r.int(lo, hi)), distinct);
  if (form === 0) {
    const c = r.pick(PARTS); const p = shares(r); const N = r.pick([20, 40, 60, 80, 120]); const v = p.map((x) => (x * N) / 100); const [i, j] = some(r, 2, 4).sort((a, b) => a - b); const w = swap(p, i, j); const two = (a: number, b: number) => `${c.items[a]} và ${c.items[b]}`; const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].filter(([a, b]) => a !== i || b !== j);
    return { ask: `Bảng cho biết ${c.t} (${c.one}). Bạn Minh vẽ biểu đồ từ bảng nhưng ghi đổi chỗ hai phần cho nhau. Đó là hai phần nào?`, fig: stack(table([['Loại', ...c.items], [`Số ${c.u}`, ...v]]), pie(c.items.map((name, m) => ({ name, v: w[m] })), `Biểu đồ của Minh. ${c.items.map((x, m) => `${x} ${w[m]}%`).join(', ')}`)), field: opts(two(i, j), ...r.mix(pairs).slice(0, 3).map(([a, b]) => two(a, b))), steps: [`Tổng: $${v.map(n).join(' + ')} = ${N}$ (${c.u}).`, `Tính phần trăm từ bảng: ${c.items.map((x, m) => `${x} $${p[m]}\\%$`).join('; ')}.`, `Trên hình ${c.items[i]} ghi $${w[i]}\\%$, ${c.items[j]} ghi $${w[j]}\\%$. Hai phần này bị đổi chỗ. Tổng vẫn là $100\\%$ nên chỉ cộng lại thì không phát hiện được.`] };
  }
  if (form === 1) {
    const c = r.pick(DOUBLE); const [a, b] = until(() => [vals(), vals()], ([x, y]) => x.every((e, i) => e !== y[i])); const i = r.int(0, 3), s = r.int(0, 1); const good = [a, b][s]; const bad = put(good, i, good[i] + (good[i] >= step * (hi - 1) || (good[i] > step * lo && r.yes(0.5)) ? -step : step)); const lab = (k: number, m: number) => `${c.two[k]}, ${at(c.items[m])}`; const rest = r.mix([0, 1].flatMap((k) => [0, 1, 2, 3].map((m) => [k, m]))).filter(([k, m]) => k !== s || m !== i).slice(0, 3);
    return { ask: `${c.t} (${c.u}): biểu đồ vẽ theo bảng nhưng có một cột sai. Đó là cột nào?`, fig: stack(table([['', ...c.items], [c.two[0], ...a], [c.two[1], ...b]]), chart({ items: c.items, series: [{ name: c.two[0], v: s ? a : bad }, { name: c.two[1], v: s ? bad : b }], step, to })), field: opts(lab(s, i), ...rest.map(([k, m]) => lab(k, m))), steps: [`Mỗi vạch trên trục đứng ứng với $${step}$ ${c.u}. Gióng từng đỉnh cột sang trục rồi so với bảng.`, `Cột "${lab(s, i)}" trên hình cao tới $${bad[i]}$ nhưng bảng ghi $${good[i]}$.`, 'Bảy cột còn lại đều khớp với bảng.'] };
  }
  const c = r.pick(TIMES); const v = vals(); const i = r.int(0, 3); const bad = put(v, i, v[i] + (v[i] >= step * (hi - 1) || (v[i] > step * lo && r.yes(0.5)) ? -step : step)); const total = sum(v);
  return { ask: `${c.t} (${c.u}) trong bốn tháng có tổng là $${n(total)}$. Biểu đồ vẽ sai đúng một điểm, đó là điểm **${month(c.items[i])}**. Giá trị đúng của tháng đó là bao nhiêu, hình đã vẽ lệch bao nhiêu ${c.u}?`, fig: chart({ items: c.items, series: [{ v: bad }], step, to, line: true }), field: { k: 'blanks', items: [{ label: 'Giá trị đúng:', answer: v[i], unit: c.u }, { label: 'Hình vẽ lệch:', answer: step, unit: c.u }] }, steps: [`Đọc ba điểm đúng: ${c.items.map((x, m) => (m === i ? '' : `${month(x)} là $${v[m]}$`)).filter(Boolean).join('; ')}.`, `Giá trị đúng của ${month(c.items[i])}: $${n(total)} - ${v.filter((_, m) => m !== i).join(' - ')} = ${v[i]}$ (${c.u}).`, `Hình vẽ $${bad[i]}$, lệch $${Math.max(v[i], bad[i])} - ${Math.min(v[i], bad[i])} = ${step}$ (${c.u}).`] };
}

/* ---------- lesson 3 ---------- */
type Claim = [Rich, boolean, Rich];
function remark(r: Rand): Ex {
  const [step, lo, hi] = r.pick(STEPS); const to = step * (hi + 1); const vals = () => [0, 0, 0, 0].map(() => step * r.int(lo, hi)); const list: Claim[] = []; const say2 = (yes: boolean, a: number, b: number) => (yes ? a : b);
  if (r.yes(0.5)) {
    const c = r.pick(DOUBLE); const [a, b] = until(() => [vals(), vals()], ([x, y]) => { const t = x.map((e, i) => e + y[i]); return x.every((e, i) => e !== y[i]) && t.filter((e) => e === Math.max(...t)).length === 1 && sum(x) !== sum(y) && distinct(x) && distinct(y); });
    const t = a.map((e, i) => e + b[i]); const top = t.indexOf(Math.max(...t)); const [i, k] = some(r, 2, 4); const more = b.filter((e, m) => e > a[m]).length; const [A, B] = [c.two[0].toLowerCase(), c.two[1].toLowerCase()]; const place = c.items[0].startsWith('8') ? 'lớp' : 'khối';
    let y = r.yes(0.5); const wrongTop = [b, a].map((x) => x.indexOf(Math.max(...x))).find((x) => x !== top) ?? (top + 1) % 4; const named = y ? top : wrongTop;
    list.push([`Tính cả ${A} và ${B}, ${at(c.items[named])} có số ${c.u} nhiều nhất.`, y, `Cộng hai cột của từng ${place}: ${c.items.map((x, m) => `${x} $${t[m]}$`).join('; ')}. Nhiều nhất là ${at(c.items[top])}.`]);
    y = r.yes(0.5); list.push([`Tổng số ${c.u} (${A}) của bốn ${place} là $${say2(y, sum(a), sum(b))}$.`, y, `Cộng bốn cột màu xanh: $${a.join(' + ')} = ${sum(a)}$${y ? '' : `. Số $${sum(b)}$ là tổng của ${B}`}.`]);
    y = r.yes(0.5); const d = Math.abs(a[i] - b[i]); list.push([`Ở ${at(c.items[i])}, hai cột chênh nhau $${say2(y, d, d + step)}$ ${c.u}.`, y, `$${Math.max(a[i], b[i])} - ${Math.min(a[i], b[i])} = ${d}$ (${c.u}).`]);
    y = r.yes(0.5); const m2 = y ? more : more === 4 ? 3 : more + 1; list.push([`Có đúng $${m2}$ ${place} mà cột ${B} cao hơn cột ${A}.`, y, more ? `Đó là ${c.items.filter((_, m) => b[m] > a[m]).map(at).join(', ')}: có $${more}$ ${place}.` : `Ở cả bốn ${place}, cột ${B} đều thấp hơn cột ${A}.`]);
    y = r.yes(0.5); const [hiK, loK] = a[i] > a[k] ? [i, k] : [k, i]; list.push([`Tính riêng ${A}, ${at(c.items[y ? hiK : loK])} có nhiều ${c.u} hơn ${at(c.items[y ? loK : hiK])}.`, y, `So hai cột màu xanh: ${at(c.items[hiK])} là $${a[hiK]}$, ${at(c.items[loK])} là $${a[loK]}$.`]);
    return { ask: `Biểu đồ cho biết ${c.t.toLowerCase()} (${c.u}). Mỗi nhận xét sau đúng hay sai?`, fig: chart({ items: c.items, series: [{ name: c.two[0], v: a }, { name: c.two[1], v: b }], step, to }), field: { k: 'tf', items: r.mix(list).slice(0, 4) }, steps: [`Mỗi vạch trên trục đứng cách nhau $${step}$ ${c.u}. Màu xanh là ${A}, màu cam là ${B}.`, `Đọc hết tám cột ra số rồi mới tính: ${A} $${a.join('; ')}$; ${B} $${b.join('; ')}$.`] };
  }
  const c = r.pick(TIMES); const v = until(() => vals(), (x) => { const d = [1, 2, 3].map((i) => x[i] - x[i - 1]); return distinct(x) && Math.max(...d) > 0 && d.filter((e) => e === Math.max(...d)).length === 1; }); const d = [1, 2, 3].map((i) => v[i] - v[i - 1]); const best = d.indexOf(Math.max(...d)) + 1; const i = r.int(1, 3); const up = d.every((e) => e > 0); const M = c.items.map(month);
  const low = c.t[0].toLowerCase() + c.t.slice(1);
  let y = r.yes(0.5); list.push([`Từ ${M[i - 1]} đến ${M[i]}, ${low} ${(d[i - 1] > 0) === y ? 'tăng' : 'giảm'} $${Math.abs(d[i - 1])}$ ${c.u}.`, y, `${M[i - 1][0].toUpperCase()}${M[i - 1].slice(1)} là $${v[i - 1]}$, ${M[i]} là $${v[i]}$, nên ${d[i - 1] > 0 ? 'tăng' : 'giảm'} $${Math.abs(d[i - 1])}$ ${c.u}.`]);
  list.push([`${c.t} tăng liên tục từ ${M[0]} đến ${M[3]}.`, up, up ? `Đường gấp khúc luôn đi lên: $${v.join(' < ')}$.` : `Có lúc đường đi xuống: từ ${M[d.findIndex((e) => e < 0)]} đến ${M[d.findIndex((e) => e < 0) + 1]}.`]);
  y = r.yes(0.5); const other = best === 1 ? 2 : best - 1; list.push([`So với tháng liền trước, ${M[y ? best : other]} tăng nhiều nhất.`, y, `Thay đổi so với tháng liền trước: ${d.map((e, k) => `${M[k + 1]} ${e > 0 ? 'tăng' : 'giảm'} $${Math.abs(e)}$`).join('; ')}. Tăng nhiều nhất là ${M[best]}.`]);
  y = r.yes(0.5); const S = sum(v); list.push([`Cả bốn tháng có $${say2(y, S, S - Math.min(...v))}$ ${c.u}.`, y, `$${v.join(' + ')} = ${S}$ (${c.u}).`]);
  y = r.yes(0.5); const [mx, mn] = [Math.max(...v), Math.min(...v)]; list.push([`Tháng cao nhất hơn tháng thấp nhất $${say2(y, mx - mn, mx - mn + step)}$ ${c.u}.`, y, `Cao nhất $${mx}$, thấp nhất $${mn}$, hơn nhau $${mx - mn}$.`]);
  return { ask: `Biểu đồ cho biết ${low} qua các tháng (${c.u}). Mỗi nhận xét sau đúng hay sai?`, fig: chart({ items: c.items, series: [{ v }], step, to, line: true }), field: { k: 'tf', items: r.mix(list).slice(0, 4) }, steps: [`Mỗi vạch trên trục đứng cách nhau $${step}$ ${c.u}.`, `Đọc bốn điểm: ${c.items.map((x, m) => `${x} là $${v[m]}$`).join('; ')}. Đoạn đi lên là tăng, đi xuống là giảm, càng dốc thì thay đổi càng nhiều.`] };
}

/** Two columns over an axis that starts at m·d: they look k times apart but are not. */
const CUTS = [5, 10, 20, 50].flatMap((d) => [2, 3, 4, 5, 7, 9].flatMap((m) => [2, 3, 4, 5].map((k) => ({ d, k, from: m * d, a: (m + 1) * d, b: (m + k) * d })))).filter((x) => Math.abs(round((x.b / x.a) * 100, 6) - Math.round((x.b / x.a) * 100)) < 1e-9 && x.b / x.a <= 1.6 && x.a <= 300);
const RIVALS: [string, string, string, string][] = [['Lượng nước uống hai xưởng đóng chai mỗi giờ', 'thùng', 'Xưởng 1', 'Xưởng 2'], ['Số vé hai rạp bán được trong ngày', 'vé', 'Rạp A', 'Rạp B'], ['Số bạn đọc của hai thư viện trong tuần', 'người', 'Thư viện 1', 'Thư viện 2'], ['Số áo hai tổ may được trong ngày', 'áo', 'Tổ 1', 'Tổ 2']];
function findFault(r: Rand): Ex {
  const form = r.int(0, 2);
  if (form === 0) {
    const [t, u, A, B] = r.pick(RIVALS); const x = r.pick(CUTS); const real = round(x.b / x.a);
    return { ask: `Biểu đồ vẽ ${t[0].toLowerCase()}${t.slice(1)} (${u}). Hãy xem kĩ trục đứng rồi tính.`, fig: chart({ items: [A, B], series: [{ v: [x.a, x.b] }], from: x.from, step: x.d, to: x.b + x.d }), field: { k: 'blanks', items: [{ label: `Trên hình, cột ${B} cao gấp cột ${A}:`, answer: x.k, unit: 'lần' }, { label: `Thực tế, ${B} gấp ${A}:`, answer: real, unit: 'lần' }] }, steps: [`Trục đứng bắt đầu từ $${x.from}$ chứ không từ $0$.`, `Phần cột nhìn thấy: ${A} là $${x.a} - ${x.from} = ${x.a - x.from}$; ${B} là $${x.b} - ${x.from} = ${x.b - x.from}$. Nhìn thì gấp $${x.k}$ lần.`, `Số thật đọc trên trục là $${x.a}$ và $${x.b}$, nên $${x.b} : ${x.a} = ${n(real)}$ (lần).`, 'Chênh lệch bị phóng đại. Muốn so chiều cao cột thì trục phải bắt đầu từ 0.'] };
  }
  const c = r.pick(PARTS); const p = shares(r); const i = r.int(0, 3); const d = r.pick([5, 10]) * (p[i] > 20 && r.yes(0.5) ? -1 : 1); const w = put(p, i, p[i] + d);
  if (form === 1) return { ask: `Biểu đồ cho biết ${c.t} (${c.one}). Phần trăm ghi trên hình có một số sai, đó là số của phần **${c.items[i]}**. Hãy kiểm tra và sửa.`, fig: pie(c.items.map((name, m) => ({ name, v: p[m], label: `${w[m]}%` })), `Biểu đồ hình quạt tròn. ${c.items.map((x, m) => `${x} ${w[m]}%`).join(', ')}`), field: { k: 'blanks', items: [{ label: 'Tổng các phần trăm ghi trên hình:', answer: sum(w), unit: '%' }, { label: `Số đúng của phần ${c.items[i]}:`, answer: p[i], unit: '%' }] }, steps: [`Cộng lại: $${w.map((x) => `${x}\\%`).join(' + ')} = ${sum(w)}\\%$, khác $100\\%$ nên chắc chắn có chỗ sai.`, `Ba phần kia đúng nên phần ${c.items[i]} là $100\\% - ${p.filter((_, m) => m !== i).map((x) => `${x}\\%`).join(' - ')} = ${p[i]}\\%$.`, `Hình ghi ${d > 0 ? 'thừa' : 'thiếu'} $${Math.abs(d)}\\%$.`] };
  const N = r.pick([20, 40, 60, 80, 120, 200]); const v = p.map((x) => (x * N) / 100);
  return { ask: `Bảng cho biết ${c.t} (có tất cả $${N}$ ${c.u}, ${c.one}). Hàng số ${c.u} đúng, nhưng có **một** số phần trăm tính sai. Số sai nằm ở phần nào?`, fig: table([['Loại', ...c.items], [`Số ${c.u}`, ...v], ['Phần trăm', ...w.map((x) => `${x}%`)]]), field: opts(c.items[i], ...c.items.filter((_, m) => m !== i)), steps: [`Tổng phần trăm trong bảng là $${sum(w)}\\%$, khác $100\\%$, nên có chỗ sai. Tổng không cho biết sai ở đâu, phải tính lại từng phần.`, `${c.items.map((x, m) => `${x}: $\\frac{${n(v[m])}}{${N}} = ${p[m]}\\%$`).join('; ')}.`, `Phần ${c.items[i]} ghi $${w[i]}\\%$, đúng phải là $${p[i]}\\%$.`] };
}
const GROW: { t: string; u: string; a: string; b: string }[] = [
  { t: 'Số thành viên của hai câu lạc bộ trong thành phố', u: 'bạn', a: 'Câu lạc bộ Cờ vua', b: 'Câu lạc bộ Bóng đá' }, { t: 'Số cuốn sách của hai thư viện lớp', u: 'cuốn', a: 'Lớp 8A', b: 'Lớp 8B' },
  { t: 'Số khách mỗi ngày của hai quán', u: 'khách', a: 'Quán An', b: 'Quán Bình' }, { t: 'Số cây trong hai vườn ươm', u: 'cây', a: 'Vườn 1', b: 'Vườn 2' },
];
const RISE = [20, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400].flatMap((o) => [5, 10, 15, 20, 25, 30, 40, 50, 60].filter((p) => (o * p) % 100 === 0).map((p) => ({ o, p, d: (o * p) / 100, now: o + (o * p) / 100 })));
function growth(r: Rand): Ex {
  const c = r.pick(GROW); const [s, g] = until(() => [r.pick(RISE.filter((x) => x.o <= 100)), r.pick(RISE.filter((x) => x.o >= 100))], ([x, y]) => x.d < y.d && x.p > y.p && y.o >= 2 * x.o && y.now <= 6 * x.now); const flip = r.yes(0.5); const [x, y] = flip ? [g, s] : [s, g];
  const calc = (name: string, e: typeof s) => `${name}: tăng $${e.now} - ${e.o} = ${e.d}$ (${c.u}), tức là $\\frac{${e.d}}{${e.o}} \\cdot 100\\% = ${e.p}\\%$ so với ban đầu.`; const small = flip ? c.b : c.a, big = flip ? c.a : c.b;
  const fig = table([['', 'Năm trước', 'Năm nay'], [c.a, x.o, x.now], [c.b, y.o, y.now]]);
  if (r.yes(0.6)) return { ask: `${c.t} trong hai năm được ghi trong bảng. Mỗi nơi tăng thêm bao nhiêu ${c.u}, tăng bao nhiêu phần trăm so với năm trước?`, fig, field: { k: 'blanks', items: [{ label: `${c.a} tăng`, answer: x.d, unit: c.u }, { label: `${c.a} tăng theo phần trăm:`, answer: x.p, unit: '%' }, { label: `${c.b} tăng`, answer: y.d, unit: c.u }, { label: `${c.b} tăng theo phần trăm:`, answer: y.p, unit: '%' }] }, steps: [calc(c.a, x), calc(c.b, y), `${big} tăng nhiều ${c.u} hơn, nhưng ${small} tăng nhanh hơn tính theo phần trăm, vì số ban đầu nhỏ hơn.`] };
  return { ask: `${c.t} trong hai năm được ghi trong bảng. Nhận xét nào đúng?`, fig, field: opts(`${big} tăng nhiều ${c.u} hơn, ${small} tăng nhiều phần trăm hơn`, `${big} tăng nhiều ${c.u} hơn và cũng tăng nhiều phần trăm hơn`, `${small} tăng nhiều ${c.u} hơn, ${big} tăng nhiều phần trăm hơn`, `${small} tăng nhiều ${c.u} hơn và cũng tăng nhiều phần trăm hơn`), steps: [calc(c.a, x), calc(c.b, y), `So số ${c.u}: $${g.d} > ${s.d}$. So phần trăm: $${s.p}\\% > ${g.p}\\%$. Hai cách so cho hai kết quả khác nhau, nên khi nhận xét phải nói rõ so theo cách nào.`] };
}

/* ---------- fixed figures ---------- */
const milk: Chart = { items: ['2022', '2023', '2024'], series: [{ v: [50, 52, 56] }], step: 10, to: 60 };
const cutMilk: Chart = { ...milk, from: 48, step: 2, to: 58 };
const loans = chart({ items: ['T9', 'T10', 'T11', 'T12'], series: [{ v: [120, 150, 160, 200] }], step: 40, to: 240, line: true, values: true });
const heat = chart({ items: ['6 h', '9 h', '12 h', '15 h', '18 h'], series: [{ v: [22, 26, 32, 33, 28] }], from: 20, step: 2, to: 36, line: true, values: true, y: '°C' });
const ride = pie([{ name: 'Xe đạp', v: 40 }, { name: 'Đi bộ', v: 30 }, { name: 'Xe buýt', v: 20 }, { name: 'Ô tô', v: 10 }], 'Biểu đồ hình quạt tròn. Xe đạp 40%, đi bộ 30%, xe buýt 20%, ô tô 10%');

const chapter: Chapter = {
  id: 'T8.5', name: 'Dữ liệu và biểu đồ',
  lessons: [
    {
      id: 'T8.5.01', title: 'Thu thập và phân loại dữ liệu', use: 'Biết dữ liệu của mình thuộc loại nào để lấy cho đúng, xử lí cho đúng.', need: ['T7.5.01'],
      core: [
        'Dữ liệu là số gọi là **số liệu**. Có hai loại số liệu.',
        { table: [['Loại', 'Nhận ra', 'Ví dụ'], ['**Rời rạc**', 'Thường do **đếm**; các giá trị tách rời nhau', 'số học sinh, số bàn thắng, cỡ giày'], ['**Liên tục**', 'Thường do **đo**; có thể nhận mọi giá trị trong một khoảng', 'chiều cao, cân nặng, thời gian, nhiệt độ']] },
        'Dữ liệu **không là số**: có loại sắp thứ tự được (Tốt, Khá, Đạt), có loại không (màu sắc, nhóm máu).',
        { list: ['**Thu thập trực tiếp**: tự quan sát, làm thí nghiệm, phỏng vấn, phát phiếu hỏi.', '**Thu thập gián tiếp**: lấy từ nguồn có sẵn như sách, báo, trang web.'] },
        'Có dữ liệu rồi, em kiểm tra: có giá trị nào **vô lí** không, người được hỏi có **đại diện** cho cả nhóm không.',
      ],
      why: ['Giữa 3 và 4 học sinh không có giá trị nào khác, nên số học sinh là rời rạc.', 'Giữa 150 cm và 151 cm còn vô số chiều cao: 150,2 cm; 150,25 cm... Ta ghi 150 hay 151 chỉ vì đã làm tròn khi đo. Bản thân chiều cao vẫn là liên tục.'],
      example: { ask: 'Bạn Hà ghi về mỗi bạn trong lớp: số lần đi thư viện trong tháng, thời gian đọc mỗi lần, thể loại sách thích nhất. Phân loại ba dữ liệu này và chọn cách thu thập.', steps: ['Số lần đi thư viện: đếm được, là số liệu rời rạc.', 'Thời gian đọc: đo được, là số liệu liên tục.', 'Thể loại sách thích nhất: không là số, không sắp thứ tự được.', 'Chỉ các bạn trong lớp mới trả lời được, nên phát phiếu hỏi hoặc phỏng vấn. Đó là thu thập trực tiếp.'] },
      mistakes: ['Coi chiều cao là rời rạc vì thấy bảng toàn ghi số nguyên như 150, 151. Đó là số đã làm tròn, chiều cao có thể nhận mọi giá trị ở giữa.', 'Thấy có dấu phẩy là cho rằng liên tục. Cỡ giày 36,5 hay điểm 7,25 vẫn rời rạc vì chỉ nhận một số giá trị định sẵn.'],
      kinds: [
        { id: 'T8.5.01a', name: 'Rời rạc hay liên tục', lv: [1], gen: classify, bank: [
          q(1, 'Bảng ghi chiều cao các bạn: 150 cm, 152 cm, 155 cm. Bạn Nam nói đây là số liệu rời rạc vì toàn số nguyên. Nam nói đúng hay sai?', 'Sai, chiều cao liên tục, số nguyên là do làm tròn', ['Đúng, vì cả ba số trong bảng đều là số nguyên', 'Đúng, vì mỗi bạn chỉ có một chiều cao', 'Sai, vì chiều cao không phải là số liệu'], 'Giữa 150 cm và 152 cm còn 150,4 cm; 151,37 cm... nên chiều cao là số liệu liên tục.', 'Cách ghi (làm tròn đến cm) không làm đổi loại của số liệu.'),
          q(1, 'Cỡ giày của các bạn là 36; 36,5; 37; 38. Đây là số liệu loại nào?', 'Rời rạc, vì chỉ có một số cỡ định sẵn', ['Liên tục, vì có số viết với dấu phẩy', 'Liên tục, vì bàn chân đo được độ dài', 'Không phải số liệu, vì cỡ giày chỉ là tên gọi'], 'Không có cỡ 36,2 hay 36,71. Các cỡ tách rời nhau nên là rời rạc.', 'Độ dài bàn chân mới là số liệu liên tục. Cỡ giày là số liệu khác.'),
          q(1, 'Điểm bài kiểm tra làm tròn đến 0,25 (như 7; 7,25; 7,5) là số liệu loại nào?', 'Rời rạc, vì chỉ nhận một số giá trị cách rời', ['Liên tục, vì điểm có thể là số thập phân', 'Liên tục, vì điểm nằm trong khoảng 0 đến 10', 'Không là số liệu, vì điểm do thầy cô cho'], 'Giữa 7 và 7,25 không có điểm nào khác nên các giá trị tách rời.', 'Dấu phẩy không quyết định loại số liệu. Điều quyết định là có nhận được mọi giá trị ở giữa hay không.'),
          { lv: 1, ask: 'Chọn **mọi** số liệu liên tục.', field: { k: 'multi', right: ['Thời gian làm xong bài tập', 'Khối lượng của mỗi con cá', 'Độ dài mỗi bước chân'], wrong: ['Số bài tập đã làm xong', 'Số con cá trong mỗi bể', 'Số bước chân trong một ngày'] }, steps: ['Thời gian, khối lượng, độ dài đều đo được và nhận mọi giá trị trong một khoảng.', 'Ba số liệu còn lại bắt đầu bằng "số bài", "số con", "số bước": đều là đếm.'] },
          tf(1, 'Một cửa hàng ghi về mỗi đơn hàng: số món, tổng khối lượng, số kilômét phải giao.', [['Số món là số liệu rời rạc.', true, 'Đếm từng món.'], ['Tổng khối lượng là số liệu liên tục.', true, 'Cân được, có thể là 1,2 kg hay 1,25 kg.'], ['Quãng đường giao là số liệu rời rạc vì đếm từng kilômét.', false, 'Quãng đường là độ dài, có thể là 3,7 km. Đó là số liệu liên tục.'], ['Cả ba đều là số liệu vì đều là số.', true, 'Số liệu là dữ liệu có giá trị là số.']], 'Hỏi: đếm hay đo? Sau đó hỏi: giữa hai giá trị có thể có giá trị khác không?'),
          { lv: 1, ask: 'Ghép mỗi số liệu với lí do xếp loại.', field: { k: 'match', pairs: [['Số chuyến xe buýt mỗi ngày', 'Rời rạc, vì đếm từng chuyến'], ['Thời gian của mỗi chuyến xe', 'Liên tục, vì đo bằng đồng hồ'], ['Lượng dầu mỗi chuyến dùng', 'Liên tục, vì đo thể tích'], ['Số khách trên mỗi chuyến', 'Rời rạc, vì đếm từng người']] }, steps: ['Đếm từng chuyến, từng người: các giá trị tách rời, là rời rạc.', 'Thời gian và lượng dầu đo được, nhận mọi giá trị trong một khoảng: liên tục.'] },
        ] },
        { id: 'T8.5.01b', name: 'Chọn cách thu thập', lv: [2], bank: [
          q(2, 'Em muốn biết món ăn được các bạn **trong lớp** thích nhất. Cách nào hợp lí nhất?', 'Phát phiếu hỏi cho các bạn trong lớp', ['Tìm kết quả khảo sát trên trang web', 'Hỏi cô phụ trách bếp ăn của trường', 'Đếm số món ăn có trong thực đơn'], 'Chỉ các bạn trong lớp mới biết mình thích gì, nên phải hỏi chính các bạn.', 'Kết quả trên mạng là của nhóm người khác. Cô phụ trách bếp chỉ đoán được.'),
          q(2, 'Em cần số dân của các tỉnh, thành phố nước ta để làm bài địa lí. Nên thu thập thế nào?', 'Tra số liệu của cơ quan thống kê nhà nước', ['Phát phiếu hỏi người dân ở từng tỉnh', 'Quan sát và đếm số người đi trên đường', 'Hỏi ý kiến của các bạn trong nhóm'], 'Em không thể tự đếm dân cả nước. Đã có nguồn tin cậy thì dùng nguồn đó.', 'Đây là thu thập gián tiếp. Nhớ ghi lại nguồn và năm của số liệu.'),
          q(2, 'Em muốn biết từ 7 giờ đến 7 giờ 15 có bao nhiêu xe máy đi qua cổng trường. Cách nào cho số đúng nhất?', 'Đứng quan sát rồi đếm xe trong 15 phút đó', ['Hỏi bác bảo vệ xem thường có mấy xe', 'Tra trên trang web số xe máy của thành phố', 'Phát phiếu hỏi học sinh nhà có mấy xe máy'], 'Số xe đi qua cần được đếm tại chỗ, đúng khoảng thời gian đó.', 'Lời của bác bảo vệ chỉ là ước chừng. Hai cách còn lại cho số liệu về chuyện khác.'),
          q(2, 'Em muốn biết 200 ml, 300 ml và 400 ml nước cần bao lâu để sôi trên bếp nhà em. Nên làm gì?', 'Đun từng lượng nước rồi bấm giờ', ['Phỏng vấn người hay nấu ăn nhất nhà', 'Tra thời gian đun ghi ở một trang web', 'Phát phiếu hỏi các bạn cùng lớp'], 'Thời gian đun phụ thuộc bếp và ấm của nhà em, nên phải tự làm thí nghiệm.', 'Khi đo nhớ dùng cùng một ấm, cùng mức lửa và có người lớn ở cạnh.'),
          tf(2, 'Mỗi việc sau là thu thập trực tiếp hay gián tiếp?', [['Phỏng vấn ông bà về trò chơi ngày xưa là thu thập trực tiếp.', true, 'Em tự hỏi và tự ghi lại câu trả lời.'], ['Chép nhiệt độ các ngày từ bản tin thời tiết là thu thập trực tiếp.', false, 'Người khác đã đo. Em lấy lại từ nguồn có sẵn nên là gián tiếp.'], ['Dùng nhiệt kế đo nhiệt độ sân trường là thu thập trực tiếp.', true, 'Em tự đo.'], ['Lấy số huy chương các đoàn từ một bài báo là thu thập gián tiếp.', true, 'Bài báo là nguồn có sẵn.']], 'Tự mình hỏi, đếm, đo: trực tiếp. Lấy lại của người khác: gián tiếp.'),
          { lv: 2, ask: 'Ghép mỗi điều muốn biết với cách thu thập phù hợp nhất.', field: { k: 'match', pairs: [['Môn học các bạn trong lớp thích nhất', 'Phát phiếu hỏi'], ['Số chim đậu trên cây ở sân trường mỗi sáng', 'Quan sát và đếm'], ['Hạt đậu nảy mầm sau mấy ngày khi tưới đủ nước', 'Làm thí nghiệm'], ['Diện tích các châu lục', 'Tra sách địa lí']] }, steps: ['Ý thích thì phải hỏi. Việc đang diễn ra trước mắt thì quan sát.', 'Muốn biết kết quả trong một điều kiện định sẵn thì làm thí nghiệm. Số liệu lớn đã được công bố thì tra nguồn tin cậy.'] },
          { lv: 2, ask: 'Chọn **mọi** cách thu thập dữ liệu trực tiếp.', field: { k: 'multi', right: ['Đo chiều dài lá của 20 cây trong vườn', 'Phỏng vấn các cô chú bán hàng ở chợ', 'Gieo xúc xắc 50 lần rồi ghi kết quả'], wrong: ['Chép bảng xếp hạng bóng đá từ một tờ báo', 'Lấy lượng mưa các năm từ sách địa lí', 'Tải bảng giá vàng từ một trang web'] }, steps: ['Tự đo, tự hỏi, tự làm thí nghiệm là trực tiếp.', 'Báo, sách, trang web là nguồn có sẵn nên là gián tiếp.'] },
          q(2, 'Em muốn biết học sinh **toàn trường** (khối 6 đến khối 9) dùng điện thoại bao lâu mỗi ngày nhưng chỉ hỏi được 80 bạn. Nên hỏi ai?', 'Chọn ngẫu nhiên 20 bạn ở mỗi khối', ['Hỏi 80 bạn cùng khối với em cho dễ', 'Hỏi 80 bạn đang dùng điện thoại lúc ra chơi', 'Hỏi 80 bạn của câu lạc bộ tin học'], 'Người được hỏi phải đại diện cho cả trường, nên khối nào cũng có và chọn ngẫu nhiên.', 'Các bạn đang dùng điện thoại hoặc ở câu lạc bộ tin học có thể dùng nhiều hơn các bạn khác, kết quả sẽ lệch.'),
          q(2, 'Em cần biết mỗi bạn đọc sách nhiều hay ít. Câu hỏi nào trong phiếu cho số liệu rõ ràng nhất?', 'Mỗi ngày bạn đọc sách khoảng bao nhiêu phút?', ['Bạn có phải là người chăm đọc sách không?', 'Bạn thấy đọc sách có quan trọng không?', 'Bạn có đồng ý là nên đọc sách nhiều hơn không?'], 'Câu hỏi về số phút cho một con số so sánh được.', '"Chăm" thì mỗi người hiểu một kiểu. Hai câu còn lại hỏi ý kiến chứ không hỏi việc đọc.'),
          { lv: 2, ask: 'Sắp xếp các bước làm một cuộc khảo sát về thời gian ngủ của học sinh lớp 8.', field: { k: 'order', items: ['Xác định điều muốn biết: mỗi bạn ngủ bao nhiêu giờ một đêm', 'Soạn phiếu hỏi rõ ràng và chọn người được hỏi', 'Phát phiếu, thu phiếu về', 'Kiểm tra phiếu, loại các giá trị vô lí như 30 giờ', 'Lập bảng số liệu rồi rút ra nhận xét'] }, steps: ['Phải biết mình cần gì thì mới soạn được câu hỏi.', 'Kiểm tra giá trị vô lí trước khi lập bảng, nếu không thì mọi nhận xét về sau đều sai theo.'] },
        ] },
        { id: 'T8.5.01c', name: 'Dữ liệu không là số, giá trị vô lí', lv: [1, 2], gen: (r, lv) => (lv === 1 ? sortData(r) : odd(r)), bank: [
          q(1, 'Dãy nào viết bằng chữ số nhưng **không** phải là số liệu để tính toán, so sánh nhiều ít?', 'Số điện thoại của mỗi bạn trong lớp', ['Số giờ tự học mỗi ngày của mỗi bạn', 'Số thành viên trong gia đình mỗi bạn', 'Số kilôgam giấy vụn mỗi bạn nộp'], 'Số điện thoại chỉ để gọi, giống như một cái tên. Cộng hai số điện thoại hay nói số này lớn hơn số kia đều vô nghĩa.', 'Ba dữ liệu còn lại đều so sánh và tính trung bình được.'),
          { lv: 1, ask: 'Ghép mỗi dữ liệu với loại của nó.', field: { k: 'match', pairs: [['Số quyển vở của mỗi bạn', 'Số liệu rời rạc'], ['Thời gian bơi 50 m', 'Số liệu liên tục'], ['Mức hài lòng: thấp, vừa, cao', 'Không là số, sắp thứ tự được'], ['Nhóm máu: A, B, AB, O', 'Không là số, không sắp thứ tự được']] }, steps: ['Trước hết hỏi có phải là số không. Là số thì hỏi đếm hay đo.', 'Không là số thì hỏi có xếp được từ thấp đến cao không. Mức hài lòng xếp được, nhóm máu thì không.'] },
          tf(1, 'Phiếu của một câu lạc bộ ghi: họ tên, năm sinh, môn thích nhất, trình độ (mới học, khá, giỏi).', [['Họ tên là dữ liệu không là số.', true, 'Họ tên là chữ.'], ['Năm sinh là số liệu rời rạc.', true, 'Chỉ nhận các số nguyên như 2012, 2013.'], ['Môn thích nhất sắp được từ thấp đến cao.', false, 'Các môn không có môn nào cao hơn môn nào.'], ['Trình độ là dữ liệu không là số nhưng sắp thứ tự được.', true, 'Mới học, khá, giỏi là ba mức tăng dần.']], 'Tách riêng dữ liệu là số và không là số trước khi xếp loại tiếp.'),
          { lv: 1, ask: 'Chọn **mọi** dữ liệu không là số.', field: { k: 'multi', right: ['Màu mắt của mỗi bạn', 'Phương tiện đến trường', 'Xếp loại rèn luyện'], wrong: ['Số lần đi học muộn', 'Quãng đường đến trường', 'Số huy hiệu đạt được'] }, steps: ['Màu mắt, phương tiện, xếp loại có giá trị là chữ.', 'Số lần, quãng đường, số huy hiệu có giá trị là số.'] },
        ] },
      ],
    },
    {
      id: 'T8.5.02', title: 'Chọn biểu đồ, chuyển bảng thành biểu đồ', use: 'Cùng một bảng số, chọn đúng biểu đồ thì người xem hiểu ngay.', need: ['T7.5.02', 'T7.5.03'],
      core: [
        'Chọn biểu đồ theo **điều muốn cho người xem thấy**.', { fig: four },
        'Chỉ vẽ hình quạt tròn khi các phần **ghép lại thành một tổng** và không phần nào bị tính hai lần.',
        { list: ['Vẽ cột: chia trục đứng **đều nhau**, bắt đầu từ 0, ghi đơn vị, tên biểu đồ. Đoạn thẳng cũng vậy; nếu trục bắt đầu từ số khác thì phải ghi rõ.', 'Vẽ quạt tròn: tính tổng, đổi từng phần ra phần trăm, rồi ra góc.'] },
      ],
      formulas: [
        { name: 'Phần trăm của một phần trong tổng', tex: 'p\\% = \\frac{a}{S} \\cdot 100\\%', when: '$a$ là số của phần đang xét, $S$ là tổng tất cả các phần.', keys: ['tỉ lệ phần trăm', 'quạt tròn'] },
        { name: 'Góc của hình quạt', tex: '\\alpha = p \\cdot 3,6^\\circ', when: 'Phần chiếm $p\\%$ của cả hình tròn. Cả hình tròn $360^\\circ$ ứng với $100\\%$.', keys: ['góc hình quạt', 'biểu đồ tròn'] },
      ],
      why: ['Cả hình tròn là $360^\\circ$ ứng với $100\\%$. Vậy $1\\%$ ứng với $360^\\circ : 100 = 3,6^\\circ$.', 'Biểu đồ đoạn thẳng nối các điểm vì giữa hai mốc thời gian đại lượng vẫn thay đổi. Giữa "Bơi" và "Cầu lông" thì không có gì ở giữa, nên không nối.'],
      example: { ask: 'Lớp có 40 bạn chọn địa điểm tham quan, mỗi bạn một nơi: Bảo tàng 18, Vườn thú 12, Bãi biển 10. Vẽ biểu đồ cho thấy tỉ lệ chọn từng nơi.', fig: pie([{ name: 'Bảo tàng', v: 45 }, { name: 'Vườn thú', v: 30 }, { name: 'Bãi biển', v: 25 }], 'Biểu đồ hình quạt tròn: Bảo tàng 45%, Vườn thú 30%, Bãi biển 25%'), steps: ['Cần thấy tỉ lệ, các phần ghép lại đủ $18 + 12 + 10 = 40$ bạn, nên chọn hình quạt tròn.', 'Đổi ra phần trăm: $\\frac{18}{40} = 45\\%$; $\\frac{12}{40} = 30\\%$; $\\frac{10}{40} = 25\\%$. Kiểm tra: tổng là $100\\%$.', 'Đổi ra góc: $45 \\cdot 3,6^\\circ = 162^\\circ$; $30 \\cdot 3,6^\\circ = 108^\\circ$; $25 \\cdot 3,6^\\circ = 90^\\circ$. Tổng là $360^\\circ$.'] },
      mistakes: ['Dùng hình quạt tròn khi các phần không tạo thành tổng, như nhiệt độ của bốn tháng hay chiều cao của bốn bạn.', 'Lấy ngay số của bảng làm phần trăm. Chỉ đúng khi tổng bằng 100, còn lại phải chia cho tổng.', 'Nối các đỉnh cột của những đối tượng khác nhau thành đường gấp khúc.'],
      kinds: [
        { id: 'T8.5.02a', name: 'Chọn loại biểu đồ', lv: [2], gen: chooseChart, bank: [
          { lv: 2, ask: 'Ghép mỗi mục đích với loại biểu đồ phù hợp nhất.', field: { k: 'match', pairs: [['So sánh số sách của 6 lớp', 'Biểu đồ cột'], ['So sánh số bạn nam và nữ ở từng lớp', 'Biểu đồ cột kép'], ['Theo dõi nhiệt độ trong một ngày', 'Biểu đồ đoạn thẳng'], ['Xem mỗi khoản chiếm mấy phần tổng chi', 'Biểu đồ hình quạt tròn']] }, steps: ['Một số cho mỗi lớp: cột. Hai số cho mỗi lớp: cột kép.', 'Theo thời gian: đoạn thẳng. Tỉ lệ trong tổng: quạt tròn.'] },
          q(2, 'Nhiệt độ trung bình của bốn tháng là 18 °C, 20 °C, 24 °C, 28 °C. Vì sao **không** nên vẽ hình quạt tròn?', 'Vì cộng bốn nhiệt độ lại không có ý nghĩa', ['Vì hình tròn không chia được thành bốn phần', 'Vì các số không phải là số thập phân', 'Vì tổng bốn nhiệt độ không bằng 100'], 'Hình quạt tròn cho thấy từng phần trong một tổng. Tổng $18 + 20 + 24 + 28 = 90$ (°C) không phải là nhiệt độ của cái gì cả.', 'Tổng khác 100 thì không sao, vì ta đổi ra phần trăm được. Lí do thật là các số này không phải các phần của một tổng.'),
          tf(2, 'Lớp 8A có 40 bạn. Mỗi bạn được chọn **nhiều** môn thể thao mình thích: Bơi 25 bạn, Bóng đá 20 bạn, Cầu lông 15 bạn.', [['Biểu đồ cột cho thấy môn nào nhiều bạn thích.', true, 'Mỗi môn một số, cần so sánh nhiều ít.'], ['Hình quạt tròn cho thấy tỉ lệ các bạn của lớp ở từng môn.', false, 'Có bạn được đếm ở hai, ba môn. $25 + 20 + 15 = 60$ vượt quá 40 bạn nên các phần không ghép thành cả lớp.'], ['Nên nối ba số bằng biểu đồ đoạn thẳng để thấy xu hướng.', false, 'Ba môn không phải ba mốc thời gian nên không có xu hướng.'], ['Số bạn thích bơi chiếm hơn một nửa lớp.', true, '$\\frac{25}{40} = 62,5\\%$.']], 'Hỏi trước: mỗi người có được đếm đúng một lần không? Nếu không, đừng vẽ hình quạt tròn.'),
          { lv: 2, ask: 'Chọn **mọi** bảng số liệu vẽ được bằng biểu đồ hình quạt tròn.', field: { k: 'multi', right: ['Số bạn đi học bằng từng phương tiện, mỗi bạn dùng một phương tiện', 'Số giờ trong một ngày dành cho ngủ, học, ăn và việc khác', 'Diện tích đất trồng lúa, trồng rau, làm ao của một nông trại'], wrong: ['Chiều cao của bốn bạn trong một tổ', 'Giá của một cân cam, một cân táo, một cân nho', 'Nhiệt độ lúc 6 giờ, 12 giờ và 18 giờ của một ngày'] }, steps: ['Ba bảng đầu có tổng rõ ràng: cả lớp, 24 giờ, cả nông trại; mỗi phần chỉ được tính một lần.', 'Cộng chiều cao, cộng đơn giá hay cộng nhiệt độ đều không ra một tổng có ý nghĩa.'] },
          q(2, 'Có số học sinh của một trường từ năm 2010 đến năm 2024, mỗi năm một số. Vì sao biểu đồ đoạn thẳng hợp hơn biểu đồ cột?', 'Vì đường gấp khúc cho thấy rõ xu hướng tăng, giảm', ['Vì biểu đồ cột không vẽ được số liệu theo năm', 'Vì biểu đồ đoạn thẳng cho biết tỉ lệ từng năm', 'Vì số học sinh là số liệu liên tục nên phải nối'], 'Có 15 mốc thời gian. Nhìn đoạn đi lên, đi xuống là thấy ngay xu hướng.', 'Biểu đồ cột vẫn vẽ được nhưng nhiều cột, khó thấy xu hướng. Số học sinh là số liệu rời rạc.'),
          q(2, 'Bảng ghi số vé người lớn và số vé trẻ em bán ra ở 4 buổi chiếu. Muốn so sánh hai loại vé **trong từng buổi**, nên vẽ gì?', 'Một biểu đồ cột kép, mỗi buổi có hai cột', ['Một biểu đồ cột, mỗi buổi là một cột tổng', 'Một hình quạt tròn chia thành bốn buổi', 'Một biểu đồ cột chỉ gồm vé người lớn'], 'Hai cột của cùng một buổi đứng cạnh nhau thì so sánh được ngay.', 'Cột tổng hay hình quạt theo buổi làm mất thông tin về hai loại vé. Chỉ vẽ vé người lớn thì thiếu vé trẻ em.'),
        ] },
        { id: 'T8.5.02b', name: 'Chuyển bảng thành biểu đồ', lv: [2], gen: toChart, bank: [
          { lv: 2, ask: 'Sắp xếp các bước vẽ biểu đồ cột từ một bảng số liệu.', field: { k: 'order', items: ['Tìm số lớn nhất trong bảng', 'Chọn khoảng chia để trục đứng chứa được số lớn nhất', 'Kẻ hai trục, chia đều trục đứng bắt đầu từ 0', 'Vẽ các cột rộng bằng nhau, cao đúng theo số liệu', 'So lại từng cột với bảng'] }, steps: ['Phải biết số lớn nhất thì mới chọn được khoảng chia vừa trang giấy.', 'Có trục rồi mới vẽ cột. So lại với bảng là bước cuối để phát hiện cột vẽ nhầm.'] },
          { lv: 2, ask: 'Sắp xếp các bước vẽ biểu đồ hình quạt tròn từ bảng số lượng.', field: { k: 'order', items: ['Cộng tất cả các phần để có tổng', 'Tính mỗi phần chiếm bao nhiêu phần trăm của tổng', 'Nhân số phần trăm với 3,6° để có góc', 'Vẽ hình tròn, dùng thước đo góc chia thành các hình quạt', 'Tô màu, ghi phần trăm và chú thích'] }, steps: ['Có tổng mới tính được phần trăm, có phần trăm mới tính được góc.', 'Trước khi vẽ nên kiểm tra các góc cộng lại đủ 360°.'] },
          q(2, 'Số liệu lớn nhất trong bảng là 92, nhỏ nhất là 15. Trục đứng của biểu đồ cột nên chia thế nào?', 'Từ 0 đến 100, mỗi vạch 20', ['Từ 15 đến 92, mỗi vạch 1', 'Từ 0 đến 80, mỗi vạch 20', 'Từ 0 đến 100, vạch 15, 40, 92'], 'Trục từ 0 đến 100 chứa được số 92, các vạch cách đều 20 nên dễ đọc.', 'Trục chỉ đến 80 thì cột 92 bị cụt. Trục từ 15 làm cột 15 mất hẳn. Vạch 15, 40, 92 không cách đều.'),
          q(2, 'Lớp có 50 bạn, 13 bạn chọn câu lạc bộ Vẽ. Bạn Bình ghi "Vẽ 13%" lên hình quạt tròn. Bình sai ở đâu?', 'Chưa chia cho tổng, đúng phải là 26%', ['Chưa nhân với 3,6, đúng phải là 46,8%', 'Chưa lấy tổng trừ đi, đúng phải là 37%', 'Không sai, vì có 13 bạn nên là 13%'], '$\\frac{13}{50} \\cdot 100\\% = 26\\%$.', 'Số 13 chỉ trùng với 13% khi tổng là 100 bạn. Nhân 3,6 là để ra số đo góc, không phải phần trăm.'),
        ] },
        { id: 'T8.5.02c', name: 'Tìm biểu đồ không khớp', lv: [3], gen: mismatch, bank: [
          q(3, 'Bạn Tú vẽ hình quạt tròn cho chiều cao của bốn bạn: 150 cm, 155 cm, 160 cm, 145 cm. Tú tính phần trăm và góc rất cẩn thận. Biểu đồ này có hợp lí không?', 'Không, vì đó không phải các phần của một tổng', ['Có, vì các phần trăm Tú tính cộng lại đủ 100%', 'Có, vì bốn góc Tú vẽ cộng lại đúng 360°', 'Không, vì tổng bốn chiều cao lớn hơn 100'], 'Tính đúng vẫn có thể vẽ sai loại. "Chiều cao của An chiếm 25%" không nói lên điều gì.', 'Muốn so sánh bốn bạn thì vẽ biểu đồ cột.'),
          q(3, 'Trong 40 bạn có 24 bạn thích truyện tranh, 16 bạn thích truyện chữ. Hình quạt nào khớp với số liệu?', 'Truyện tranh 216°, truyện chữ 144°', ['Truyện tranh 240°, truyện chữ 160°', 'Truyện tranh 60°, truyện chữ 40°', 'Truyện tranh 144°, truyện chữ 216°'], '$\\frac{24}{40} = 60\\%$ nên góc là $60 \\cdot 3,6^\\circ = 216^\\circ$. Phần còn lại: $360^\\circ - 216^\\circ = 144^\\circ$.', '240° và 160° cộng lại quá 360°. 60° và 40° là lấy phần trăm làm số đo góc. Phương án còn lại đổi chỗ hai phần.'),
          tf(3, 'Bảng: lớp 8A có 10 nam, 30 nữ; lớp 8B có 20 nam, 20 nữ. Vẽ biểu đồ từ các số này thì câu nào đúng, câu nào sai?', [['Hình quạt tròn của lớp 8A phải có phần nữ là 75%.', true, '$\\frac{30}{10 + 30} = 75\\%$.'], ['Hình quạt tròn của lớp 8B phải có phần nam là 20%.', false, '$\\frac{20}{40} = 50\\%$. Số 20 là số bạn, không phải phần trăm.'], ['Trong biểu đồ cột kép, cột nữ của 8A cao gấp ba cột nam của 8A.', true, '$30 : 10 = 3$, khi trục đứng bắt đầu từ 0.'], ['Hình quạt tròn của hai lớp có phần nữ to bằng nhau.', false, 'Phần nữ của 8A là 75%, của 8B là 50%.']], 'Đổi từng số của bảng sang đúng thứ mà biểu đồ dùng: phần trăm cho hình quạt, chiều cao cho cột.'),
          q(3, 'Trường A có 200 học sinh, 40% thích bơi. Trường B có 500 học sinh, 20% thích bơi. Hai hình quạt tròn vẽ cạnh nhau. Nhìn hình, bạn Hoa nói trường A có nhiều bạn thích bơi hơn. Hoa đúng hay sai?', 'Sai, A có 80 bạn còn B có 100 bạn', ['Đúng, vì phần bơi của A to gấp đôi của B', 'Đúng, vì 40% luôn nhiều hơn 20%', 'Sai, hai trường có số bạn bằng nhau'], 'A: $200 \\cdot 40\\% = 80$ (bạn). B: $500 \\cdot 20\\% = 100$ (bạn).', 'Hai hình quạt chỉ so được **tỉ lệ**. Muốn so số bạn phải nhân với tổng của từng trường, hoặc vẽ biểu đồ cột.'),
        ] },
        { id: 'T8.5.02d', name: 'Phần trăm và góc của hình quạt', lv: [2], gen: percent },
      ],
    },
    {
      id: 'T8.5.03', title: 'Phân tích biểu đồ, phát hiện chỗ sai', use: 'Đọc biểu đồ trên báo, quảng cáo mà không bị hiểu nhầm.', need: ['T8.5.02'],
      core: [
        'Trước khi nhận xét, xem đủ bốn thứ: tên biểu đồ, đơn vị, **trục đứng bắt đầu từ đâu**, chú thích màu.',
        { fig: both(milk, cutMilk, 'Trục từ 0', 'Trục từ 48'), cap: 'Cùng số liệu 50; 52; 56. Hình phải làm chênh lệch trông lớn hơn nhiều.' },
        { list: ['Trục cột bị cắt: **đọc số trên trục**, không so chiều cao cột.', 'Hình quạt tròn: tổng các phần trăm phải bằng **100%** (lệch rất ít thì có thể do làm tròn).', 'So tăng trưởng: nói rõ tăng **bao nhiêu** hay tăng **bao nhiêu phần trăm**.'] },
      ],
      formulas: [
        { name: 'Mức tăng (tuyệt đối)', tex: '\\text{tăng} = \\text{số mới} - \\text{số cũ}', when: 'Có đơn vị như số ban đầu. Kết quả âm nghĩa là giảm.', keys: ['tăng tuyệt đối', 'chênh lệch'] },
        { name: 'Phần trăm tăng', tex: '\\frac{\\text{số mới} - \\text{số cũ}}{\\text{số cũ}} \\cdot 100\\%', when: 'Luôn chia cho số **cũ**, số cũ khác 0.', keys: ['tăng phần trăm', 'tốc độ tăng'] },
      ],
      why: ['Khi trục bắt đầu từ 48, mỗi cột bị cắt mất phần dưới dài bằng nhau. Cột 50 còn 2, cột 56 còn 8. Nhìn thì gấp 4 lần, thật ra $56 : 50 = 1,12$ lần.', 'Cùng tăng 10 bạn, từ 20 lên 30 là thêm một nửa, còn từ 200 lên 210 chỉ thêm một phần nhỏ. Vì vậy phần trăm phải so với số ban đầu.'],
      example: { ask: 'Số vé bán của rạp A tăng từ 80 lên 120, rạp B từ 400 lên 460. Rạp nào tăng nhiều hơn?', steps: ['Tính số vé tăng thêm: rạp A $120 - 80 = 40$; rạp B $460 - 400 = 60$. Theo số vé, rạp B tăng nhiều hơn.', 'Tính phần trăm: rạp A $\\frac{40}{80} = 50\\%$; rạp B $\\frac{60}{400} = 15\\%$. Theo phần trăm, rạp A tăng nhiều hơn.', 'Kết luận phải nêu rõ cách so: B tăng nhiều vé hơn, A tăng nhanh hơn so với ban đầu.'] },
      mistakes: ['So chiều cao cột khi trục đứng không bắt đầu từ 0.', 'Tính phần trăm tăng mà chia cho số mới. Phải chia cho số cũ.', 'Suy ra nguyên nhân từ biểu đồ. Biểu đồ chỉ cho biết số thay đổi thế nào, không cho biết vì sao.'],
      kinds: [
        { id: 'T8.5.03a', name: 'Nhận xét biểu đồ', lv: [2], gen: remark, bank: [
          { ...q(2, 'Biểu đồ cho biết số lượt mượn sách của thư viện từ tháng 9 đến tháng 12. Kết luận nào rút ra được **từ biểu đồ**?', 'Tháng 12 có nhiều lượt mượn hơn tháng 9', ['Học sinh mượn nhiều hơn vì sắp thi học kì', 'Tháng 1 số lượt mượn chắc chắn sẽ tăng tiếp', 'Mọi học sinh đều mượn nhiều sách hơn trước'], 'Tháng 12 có 200 lượt, tháng 9 có 120 lượt: đọc thẳng được trên hình.', 'Biểu đồ không nói lí do, không nói về tháng 1, cũng không nói về từng học sinh. Tổng tăng nhưng có bạn vẫn có thể mượn ít đi.'), fig: loans },
          { ...q(2, 'Biểu đồ ghi nhiệt độ trong một ngày. Nhiệt độ tăng nhiều nhất trong khoảng nào?', 'Từ 9 giờ đến 12 giờ', ['Từ 6 giờ đến 9 giờ', 'Từ 12 giờ đến 15 giờ', 'Từ 15 giờ đến 18 giờ'], 'Từ 9 giờ đến 12 giờ tăng $32 - 26 = 6$ (°C), là đoạn dốc lên nhất.', 'Từ 6 giờ đến 9 giờ tăng 4 °C, từ 12 giờ đến 15 giờ chỉ tăng 1 °C dù lúc 15 giờ nóng nhất. Sau 15 giờ thì giảm.'), fig: heat },
          { ...tf(2, 'Biểu đồ cho biết phương tiện đến trường của 200 học sinh, mỗi bạn dùng một phương tiện.', [['Có 80 bạn đi xe đạp.', true, '$200 \\cdot 40\\% = 80$.'], ['Số bạn đi bộ gấp ba số bạn đi ô tô.', true, '$30\\% : 10\\% = 3$ và cùng tính trên 200 bạn.'], ['Có 20 bạn đi xe buýt.', false, '20 là số phần trăm. Số bạn là $200 \\cdot 20\\% = 40$.'], ['Hơn một nửa số bạn đi bộ hoặc đi xe đạp.', true, '$40\\% + 30\\% = 70\\%$, lớn hơn 50%.']], 'Hình quạt cho phần trăm. Hỏi số bạn thì nhân với 200.'), fig: ride },
          q(2, 'Lớp 8A có 40 bạn, 25% thích bơi. Lớp 8B có 30 bạn, 30% thích bơi. Nhận xét nào đúng?', '8A có nhiều hơn 8B 1 bạn thích bơi', ['8B có nhiều bạn thích bơi hơn vì 30% > 25%', '8B có nhiều hơn 8A 5 bạn thích bơi', 'Hai lớp có số bạn thích bơi bằng nhau'], '8A: $40 \\cdot 25\\% = 10$ (bạn). 8B: $30 \\cdot 30\\% = 9$ (bạn).', 'Hai phần trăm tính trên hai tổng khác nhau nên không so thẳng để biết số bạn được.'),
        ] },
        { id: 'T8.5.03b', name: 'Phát hiện chỗ sai trong số liệu, biểu đồ', lv: [3], gen: findFault, bank: [
          { lv: 3, ask: 'Ba biểu đồ vẽ cùng số liệu 50; 52; 56. Biểu đồ nào dễ làm người xem tưởng số liệu tăng rất mạnh?', field: { k: 'choice', options: [chart({ ...cutMilk, small: true }), chart({ ...milk, small: true }), chart({ ...milk, small: true, step: 20, to: 100 })] }, steps: ['Biểu đồ có trục bắt đầu từ 48 cắt mất phần lớn mỗi cột, nên cột 56 trông cao gấp bốn cột 50.', 'Hai biểu đồ kia có trục từ 0. Các cột gần bằng nhau, đúng với thực tế là chỉ tăng $12\\%$.'] },
          { ...tf(3, 'Hai biểu đồ vẽ sản lượng sữa (tấn) của một trang trại trong ba năm.', [['Hai biểu đồ dùng cùng một bảng số liệu.', true, 'Đọc trên trục thì cả hai đều là 50, 52, 56.'], ['Theo Hình 2, sản lượng năm 2024 gấp bốn lần năm 2022.', false, 'Phần cột nhìn thấy gấp bốn, nhưng số thật là $56 : 50 = 1,12$ lần.'], ['Hình 2 ghi sai số liệu.', false, 'Các số trên trục vẫn đúng. Cách vẽ làm người xem dễ hiểu nhầm.'], ['Từ 2022 đến 2024 sản lượng tăng 12%.', true, '$\\frac{56 - 50}{50} = 12\\%$.']], 'Đọc số trên trục rồi mới tính, không ước lượng bằng mắt khi trục không bắt đầu từ 0.'), fig: both(milk, cutMilk, 'Hình 1', 'Hình 2') },
          q(3, 'Phiếu hỏi cho phép mỗi bạn chọn nhiều môn thể thao. Kết quả: 60% thích bơi, 45% thích bóng đá, 30% thích cầu lông. Bạn An nói số liệu chắc chắn sai vì tổng là 135%. An nói đúng không?', 'Không, vì một bạn có thể được đếm ở nhiều môn', ['Đúng, vì mọi phần trăm cộng lại phải bằng 100%', 'Đúng, vì không có tổng nào vượt quá 100%', 'Không, vì tổng phần trăm luôn vượt quá 100%'], 'Tổng bằng 100% chỉ bắt buộc khi mỗi người được đếm đúng **một** lần.', 'Số liệu này hợp lí, nhưng không được vẽ bằng hình quạt tròn. Nên vẽ biểu đồ cột.'),
          q(3, 'Ba phần bằng nhau được ghi 33,3%; 33,3%; 33,3%. Tổng là 99,9%. Hiểu thế nào cho đúng?', 'Không sai, thiếu 0,1% là do làm tròn', ['Sai, một phần phải ghi thành 34%', 'Sai, đã quên mất một nhóm chiếm 0,1%', 'Không sai, tổng phần trăm bao nhiêu cũng được'], 'Mỗi phần là $\\frac{1}{3} = 33,333...\\%$, làm tròn thành 33,3%. Ba lần làm tròn xuống nên thiếu 0,1%.', 'Lệch rất nhỏ như vậy là bình thường. Tổng là 95% hay 110% thì mới có chỗ sai.'),
          q(3, 'Trục đứng của một biểu đồ cột có các vạch **cách đều nhau** ghi 0; 10; 20; 40; 80. Chỗ nào không ổn?', 'Các khoảng bằng nhau lại ứng với số khác nhau', ['Trục đứng phải ghi các số lẻ mới dễ đọc', 'Trục đứng phải kết thúc ở số 100', 'Trục đứng không được bắt đầu từ số 0'], 'Từ 10 đến 20 là 10, từ 40 đến 80 là 40, vậy mà vẽ bằng nhau. Cột 80 bị ép thấp xuống.', 'Ở đây cột 80 chỉ cao gấp đôi cột 20 dù số thật gấp bốn. Vạch cách đều thì số phải tăng đều.'),
          q(3, 'Biểu đồ đoạn thẳng có các mốc 2010, 2015, 2020, 2021, 2022 đặt cách đều nhau. Đoạn 2010 đến 2015 dốc hơn đoạn 2020 đến 2021. Vì sao chưa thể kết luận rằng mỗi năm trong giai đoạn 2010 đến 2015 tăng nhanh hơn?', 'Vì cùng một khoảng trên trục nhưng lúc là 5 năm, lúc là 1 năm', ['Vì biểu đồ đoạn thẳng không dùng cho số liệu theo năm được', 'Vì độ dốc chỉ cho biết số liệu lớn hay nhỏ, không cho biết tăng', 'Vì trục ngang phải bắt đầu từ năm 0 thì độ dốc mới đúng'], 'Muốn so tốc độ tăng phải tính mức tăng trung bình **mỗi năm**: lấy mức tăng chia cho số năm. Chẳng hạn tăng 10 trong 5 năm là mỗi năm tăng 2, còn tăng 6 trong 1 năm thì nhanh hơn, dù đoạn vẽ ít dốc hơn.', 'Trục thời gian vẽ đúng thì 5 năm phải dài gấp năm lần 1 năm.'),
        ] },
        { id: 'T8.5.03c', name: 'Tăng bao nhiêu, tăng bao nhiêu phần trăm', lv: [3], gen: growth, bank: [
          q(3, 'Một câu lạc bộ có 20 bạn, sau một năm số bạn tăng **thêm 100%**. Bây giờ có bao nhiêu bạn?', '40 bạn, tức là gấp đôi ban đầu', ['20 bạn, vì 100% là toàn bộ số bạn', '120 bạn, vì cộng thêm 100 bạn', '100 bạn, vì tăng đến 100 bạn'], 'Tăng thêm 100% nghĩa là thêm đúng bằng số ban đầu: $20 + 20 \\cdot 100\\% = 40$.', '100% ở đây là 100% của 20 bạn, không phải 100 bạn.'),
          q(3, 'Một chiếc áo giá 200 nghìn đồng giảm 20%, sau đó tăng lại 20%. Giá cuối so với giá đầu thế nào?', 'Thấp hơn 8 nghìn đồng', ['Đúng bằng giá ban đầu', 'Thấp hơn 40 nghìn đồng', 'Cao hơn 8 nghìn đồng'], 'Giảm 20%: $200 - 200 \\cdot 20\\% = 160$ (nghìn đồng).', 'Tăng 20% nhưng tính trên 160: $160 + 160 \\cdot 20\\% = 192$ (nghìn đồng). Thấp hơn $200 - 192 = 8$ (nghìn đồng).', 'Hai lần 20% tính trên hai số khác nhau nên không bù hết cho nhau.'),
          tf(3, 'Số bạn học bơi ở lớp 8A tăng từ 10 lên 15, ở lớp 8B tăng từ 20 lên 26.', [['Lớp 8B tăng nhiều bạn hơn.', true, '8A tăng 5 bạn, 8B tăng 6 bạn.'], ['Lớp 8A tăng 50%.', true, '$\\frac{5}{10} = 50\\%$.'], ['Lớp 8B tăng 60% vì thêm 6 bạn.', false, '$\\frac{6}{20} = 30\\%$.'], ['Tính theo phần trăm, lớp 8B tăng nhiều hơn.', false, '30% nhỏ hơn 50%, lớp 8A tăng nhiều hơn.']], 'Tính riêng hai thứ: số bạn tăng thêm, và số đó chiếm bao nhiêu phần trăm của số **cũ**.'),
          q(3, 'Một trung tâm quảng cáo: "Số học viên đạt giải tăng 200%". Thật ra năm trước có 1 bạn đạt giải, năm nay có 3 bạn. Nên hiểu quảng cáo này thế nào?', 'Tính đúng, nhưng thực ra chỉ thêm 2 bạn', ['Tính sai, vì 3 gấp 1 ba lần nên phải là 300%', 'Tính sai, vì phần trăm tăng không quá 100%', 'Tính đúng, nên trung tâm có rất nhiều giải'], '$\\frac{3 - 1}{1} \\cdot 100\\% = 200\\%$, phép tính đúng.', 'Số ban đầu quá nhỏ nên phần trăm trông rất lớn. Khi đọc phần trăm, em hỏi thêm: phần trăm của bao nhiêu?', '300% là tỉ số giữa số mới và số cũ, không phải phần tăng thêm.'),
          q(3, 'Số khách của quán tăng từ 40 lên 50 người. Bạn Dũng tính phần trăm tăng là $\\frac{10}{50} = 20\\%$. Dũng sai ở đâu?', 'Chia cho số mới, đúng phải là 25%', ['Quên cộng số cũ, đúng phải là 120%', 'Trừ sai mức tăng, đúng phải là 80%', 'Lẫn với số khách, đúng phải là 10%'], 'Phần trăm tăng so với số ban đầu: $\\frac{50 - 40}{40} = \\frac{10}{40} = 25\\%$.', 'Kiểm tra: $40 + 40 \\cdot 25\\% = 50$, đúng. Nếu tăng 20% thì chỉ được 48 người.'),
        ] },
      ],
    },
  ],
};
export default chapter;

/** Level 1 of 01c: words or numbers, with an order or without. */
function sortData(r: Rand): Ex {
  const NUM = ['Số bạn trong mỗi tổ', 'Chiều dài bàn chân', 'Thời gian đi đến trường', 'Số lần đi thư viện', 'Cân nặng của cặp sách', 'Số cây trong vườn'];
  const RANK: [string, string][] = [['Xếp loại học tập: Tốt, Khá, Đạt, Chưa đạt', 'từ Chưa đạt đến Tốt'], ['Cỡ áo: S, M, L, XL', 'từ nhỏ đến lớn'], ['Mức độ đọc sách: hiếm khi, thỉnh thoảng, thường xuyên', 'từ ít đến nhiều'], ['Cấp học: tiểu học, THCS, THPT', 'từ thấp đến cao'], ['Độ khó: dễ, vừa, khó', 'từ dễ đến khó']];
  const FREE = ['Màu áo yêu thích: đỏ, xanh, vàng', 'Nhóm máu: A, B, AB, O', 'Phương tiện: xe đạp, xe buýt, đi bộ', 'Môn thể thao: bơi, cầu lông, bóng đá', 'Loại quả yêu thích: cam, xoài, ổi', 'Tỉnh nơi sinh: Huế, Nghệ An, Lào Cai'];
  if (r.yes(0.5)) { const [t, w] = r.pick(RANK); return { ask: 'Dữ liệu nào không là số nhưng **sắp thứ tự được**?', field: opts(t, ...r.mix(FREE).slice(0, 3)), steps: [`Dữ liệu "${t}" xếp được ${w}.`, 'Ba dữ liệu còn lại chỉ là các tên gọi khác nhau, không có tên nào cao hay thấp hơn tên khác.'] }; }
  const t = r.pick([...FREE, ...RANK.map((x) => x[0])]).split(':')[0]; return { ask: 'Dữ liệu nào sau đây **không là số**?', field: opts(t, ...r.mix(NUM).slice(0, 3)), steps: [`Dữ liệu "${t}" có giá trị là chữ, không phải số.`, 'Ba dữ liệu còn lại có được nhờ đếm hoặc đo, giá trị là số.'] };
}
