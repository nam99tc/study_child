import { circ, path, poly as shape, rect, seg, svg, text, type P } from '../fig/base';
import { box, fa, n, q, tf, yesNo } from '../kit';
import type { Chapter, Ex, Level, Rand, Rich, Svg } from '../types';

// ---------- Words
type Card = Ex & { lv: Level };
const wf = <T extends Ex>(fig: Svg, e: T): T => ({ ...e, fig });
const pairs = (lv: Level, ask: Rich, list: [Rich, Rich][], ...steps: Rich[]): Card => ({ lv, ask, field: { k: 'match', pairs: list }, steps });
const many = (lv: Level, ask: Rich, good: Rich[], wrong: Rich[], ...steps: Rich[]): Card => ({ lv, ask, field: { k: 'multi', right: good, wrong }, steps });
const ord = (lv: Level, ask: Rich, items: Rich[], ...steps: Rich[]): Card => ({ lv, ask, field: { k: 'order', items }, steps });
const list = (l: number[]) => `$${l.map(n).join('; ')}$`;
const KIND = ['Biến cố chắc chắn', 'Biến cố không thể', 'Biến cố ngẫu nhiên'];
const kindOf = (i: number): Ex['field'] => ({ k: 'choice', options: [KIND[i], ...KIND.filter((_, j) => j !== i)], show: KIND });
const COLORS = [{ name: 'đỏ', cls: 'f3', tag: 'Đ' }, { name: 'xanh', cls: 'f2', tag: 'X' }, { name: 'cam', cls: 'f5', tag: 'C' }, { name: 'tím', cls: 'f6', tag: 'T' }];

// ---------- Figures
const PIPS: P[][] = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]]];
const face = (k: number, x: number, y: number, s = 54) => rect(x, y, s, s, 'l1 f0', 9) + PIPS[k].map(([a, b]) => circ([x + s / 2 + a * s * 0.27, y + s / 2 + b * s * 0.27], s * 0.085, 'f1')).join('');
const dice = (...k: number[]) => svg(k.length * 70 + 16, 74, `Xúc xắc xuất hiện mặt ${k.join(', ')} chấm`, ...k.map((x, i) => face(x, 16 + i * 70, 10)));
/** An open box with balls; counts go with COLORS. */
const bag = (counts: number[]) => {
  const balls = counts.flatMap((c, i) => Array.from({ length: c }, () => i)); const per = balls.length > 12 ? 8 : balls.length > 8 ? 6 : 5; const rows = Math.ceil(balls.length / per); const [W, H] = [per * 34 + 44, rows * 34 + 40];
  return svg(W, H, `Hộp có ${counts.map((c, i) => (c ? `${c} quả bóng ${COLORS[i].name}` : '')).filter(Boolean).join(', ')}`, path(`M14 12L14 ${H - 10}L${W - 14} ${H - 10}L${W - 14} 12`, 'l1'), ...balls.map((c, i) => { const p: P = [39 + (i % per) * 34, H - 29 - Math.floor(i / per) * 34]; return circ(p, 14, COLORS[c].cls) + text([p[0], p[1] + 5], COLORS[c].tag, { size: 13, cls: 'tw' }); }));
};
/** A wheel; each part is [share, colour, label]. The pointer stands on top. */
const wheel = (parts: [number, number, string][]) => {
  const c: P = [105, 112]; const R = 88; const sum = parts.reduce((s, x) => s + x[0], 0); let at = -Math.PI / 2; const out: string[] = []; const p = (a: number, r = R): P => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  for (const [v, k, label] of parts) { const d = (v / sum) * 2 * Math.PI; const [s, e] = [p(at), p(at + d)]; out.push(path(`M${c[0]} ${c[1]}L${s[0].toFixed(1)} ${s[1].toFixed(1)}A${R} ${R} 0 ${d > Math.PI ? 1 : 0} 1 ${e[0].toFixed(1)} ${e[1].toFixed(1)}Z`, `${COLORS[k].cls} edge`)); const m = p(at + d / 2, 60); out.push(text([m[0], m[1] + 5], label, { size: 15, cls: 'tw' })); at += d; }
  return svg(210, 210, `Vòng quay có ${parts.length} phần: ${parts.map((x) => `${COLORS[x[1]].name} ${x[2]}`).join(', ')}`, ...out, circ(c, 6, 'f1'), shape([[105, 32], [97, 12], [113, 12]], 'f1'));
};
const cards = (l: number[]) => { const per = Math.min(8, l.length); return svg(per * 44 + 20, Math.ceil(l.length / per) * 56 + 14, `Các thẻ ghi số ${l.join(', ')}`, ...l.map((x, i) => rect(12 + (i % per) * 44, 8 + Math.floor(i / per) * 56, 38, 48, 'l1 p2', 5) + text([31 + (i % per) * 44, 38 + Math.floor(i / per) * 56], String(x), { size: 17 }))); };
/** The scale from 0 to 1 with points on it. */
const chance = (pts: [number, string][]) => { const X = (v: number) => 46 + v * 320; return svg(412, 112, `Thang xác suất từ 0 đến 1, có các điểm ${pts.map((p) => p[1]).join(', ')}`, seg([46, 56], [366, 56], 'l1 thick'), ...[0, 0.25, 0.5, 0.75, 1].map((v) => seg([X(v), 49], [X(v), 63]) + text([X(v), 80], String(v).replace('.', ','), { size: 14, cls: 'ts' })), text([46, 102], 'không thể', { size: 14 }), text([206, 102], 'ngang nhau', { size: 14 }), text([362, 102], 'chắc chắn', { size: 14 }), ...pts.map(([v, t]) => circ([X(v), 56], 6, 'f3') + text([X(v), 36], t, { cls: 't3' }))); };

// ---------- Trials with numbers as outcomes
type Say = [string, (x: number) => boolean];
interface Trial { ask: string; what: string; all: number[]; fig?: Svg }
const prime = (x: number) => x > 1 && Array.from({ length: x }, (_, i) => i + 1).filter((k) => x % k === 0).length === 2;
const SETS: ((r: Rand) => number[])[] = [
  (r) => { const a = r.int(1, 6) * 2; return [0, 2, 4, 6, 8].map((k) => a + k); }, (r) => { const a = r.int(0, 6) * 2 + 1; return [0, 2, 4, 6, 8].map((k) => a + k); },
  (r) => { const a = r.int(1, 4) * 3; return [0, 3, 6, 9, 12].map((k) => a + k); }, (r) => { const a = r.int(1, 3) * 5; return [0, 5, 10, 15].map((k) => a + k); },
  () => [2, 3, 5, 7, 11], (r) => { const a = r.int(1, 15); return Array.from({ length: r.int(5, 8) }, (_, k) => a + k); },
];
const trial = (r: Rand): Trial => {
  const way = r.int(0, 3);
  if (way === 0) return { ask: 'Gieo một con xúc xắc sáu mặt một lần.', what: 'Số chấm xuất hiện', all: [1, 2, 3, 4, 5, 6], fig: dice(1, 2, 3, 4, 5, 6) };
  if (way === 1) return { ask: 'Gieo đồng thời hai con xúc xắc sáu mặt.', what: 'Tổng số chấm trên hai con xúc xắc', all: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };
  const all = r.pick(SETS)(r); return { ask: `Trong hộp có ${all.length} thẻ cùng loại ghi các số ${list(all)}. Rút ngẫu nhiên một thẻ.`, what: 'Số ghi trên thẻ', all, fig: cards(all) };
};
const sayings = (all: number[]): Say[] => {
  const [a, b] = [all[0], all[all.length - 1]];
  return [
    ['là số chẵn', (x) => x % 2 === 0], ['là số lẻ', (x) => x % 2 === 1], ['là số nguyên tố', prime], ['chia hết cho 3', (x) => x % 3 === 0], ['chia hết cho 5', (x) => x % 5 === 0], ['là số có hai chữ số', (x) => x > 9], ['là số có một chữ số', (x) => x < 10],
    [`lớn hơn ${a - 1}`, (x) => x > a - 1], [`lớn hơn ${a}`, (x) => x > a], [`lớn hơn ${b - 1}`, (x) => x > b - 1], [`lớn hơn ${b}`, (x) => x > b], [`nhỏ hơn ${a}`, (x) => x < a], [`nhỏ hơn ${a + 1}`, (x) => x < a + 1], [`nhỏ hơn ${b}`, (x) => x < b], [`nhỏ hơn ${b + 1}`, (x) => x < b + 1], [`không vượt quá ${b}`, (x) => x <= b], [`bằng ${b + 2}`, (x) => x === b + 2], [`bằng ${b}`, (x) => x === b],
  ];
};
const sort = (all: number[], f: Say[1]) => { const k = all.filter(f).length; return k === all.length ? 0 : k === 0 ? 1 : 2; };
const because = (all: number[], f: Say[1]) => { const yes = all.filter(f); const i = sort(all, f); return i === 0 ? 'Kết quả nào cũng làm biến cố xảy ra, nên đây là **biến cố chắc chắn**.' : i === 1 ? 'Không có kết quả nào làm biến cố xảy ra, nên đây là **biến cố không thể**.' : `Biến cố xảy ra khi kết quả là ${list(yes)}, không xảy ra với ${yes.length === all.length - 1 ? 'kết quả còn lại' : 'các kết quả khác'}. Không biết trước được nên đây là **biến cố ngẫu nhiên**.`; };
/** Small amounts of balls in words: "4 quả bóng đỏ và 3 quả bóng xanh". */
const holds = (c: number[]) => { const l = c.map((k, i) => (k ? `${k} quả bóng ${COLORS[i].name}` : '')).filter(Boolean); return l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} và ${l[l.length - 1]}`; };
const SAME = 'Các quả bóng có cùng kích thước và khối lượng.';

const chapter: Chapter = {
  id: 'T7.8', name: 'Biến cố và xác suất', lessons: [
    {
      id: 'T7.8.01', title: 'Làm quen với biến cố', use: 'Biết điều gì chắc chắn xảy ra, điều gì không thể, điều gì còn phải chờ xem.', need: ['T6.9.05'],
      core: [
        'Các hiện tượng, sự kiện trong tự nhiên và cuộc sống được gọi chung là **biến cố**.',
        { table: [['Loại biến cố', 'Nghĩa là', 'Ví dụ khi gieo một con xúc xắc'], ['**Chắc chắn**', 'Biết trước là luôn xảy ra', 'Số chấm xuất hiện nhỏ hơn 7'], ['**Không thể**', 'Biết trước là không bao giờ xảy ra', 'Số chấm xuất hiện bằng 8'], ['**Ngẫu nhiên**', 'Không biết trước có xảy ra hay không', 'Xuất hiện mặt 6 chấm']] },
        'Cách phân loại: **liệt kê các kết quả có thể**, rồi xem có bao nhiêu kết quả làm biến cố xảy ra.',
        { list: ['Tất cả kết quả: biến cố chắc chắn.', 'Không kết quả nào: biến cố không thể.', 'Có kết quả làm xảy ra, có kết quả không: biến cố ngẫu nhiên.'] },
        { fig: bag([5, 1]), cap: 'Lấy một quả. "Lấy được quả xanh" ít khi xảy ra nhưng vẫn **có thể** xảy ra, nên là biến cố ngẫu nhiên.' },
      ],
      why: ['Biến cố ngẫu nhiên không có nghĩa là hai khả năng bằng nhau. Chỉ cần còn **một** kết quả làm nó xảy ra và **một** kết quả làm nó không xảy ra là ta chưa thể nói trước.', 'Cùng một câu nhưng đổi tình huống thì loại biến cố có thể đổi. "Lấy được quả đỏ" là ngẫu nhiên với hộp ở hình trên, nhưng là chắc chắn nếu hộp chỉ có bóng đỏ.'],
      example: { ask: 'Hộp có 3 quả bóng đỏ và 2 quả bóng xanh. Lấy cùng lúc 3 quả. Các biến cố sau thuộc loại nào?\nA: "Lấy được 3 quả xanh".\nB: "Có ít nhất một quả đỏ".\nC: "Cả 3 quả đều đỏ".', fig: bag([3, 2]), steps: ['Ba quả lấy ra có thể là: 3 đỏ; 2 đỏ 1 xanh; 1 đỏ 2 xanh.', 'A: hộp chỉ có 2 quả xanh nên không có kết quả nào làm A xảy ra. A là biến cố **không thể**.', 'B: cả ba trường hợp đều có quả đỏ. B là biến cố **chắc chắn**.', 'C: xảy ra ở trường hợp 3 đỏ, không xảy ra ở hai trường hợp kia. C là biến cố **ngẫu nhiên**.'] },
      mistakes: ['Coi điều rất ít xảy ra là không thể. Trúng giải đặc biệt rất khó nhưng vẫn là biến cố ngẫu nhiên.', 'Coi điều hầu như luôn xảy ra là chắc chắn. Chỉ gọi là chắc chắn khi không có ngoại lệ nào.', 'Bỏ sót kết quả khi liệt kê, nhất là kết quả ở hai đầu như 1 và 6.'],
      kinds: [
        { id: 'T7.8.01a', name: 'Phân loại biến cố', lv: [1], gen: (r): Ex => {
          const t = trial(r); const want = r.int(0, 2); const fit = sayings(t.all).filter((s) => sort(t.all, s[1]) === want); const [say, f] = r.pick(fit); const few = want === 2 && t.all.filter(f).length * 4 <= t.all.length; const most = want === 2 && t.all.filter(f).length * 4 >= t.all.length * 3;
          return { ask: `${t.ask}\n"${t.what} ${say}" là biến cố loại nào?`, fig: t.fig, field: kindOf(want), steps: [`${t.what === 'Tổng số chấm trên hai con xúc xắc' ? 'Tổng số chấm có thể là' : 'Các kết quả có thể'}: ${list(t.all)}.`, because(t.all, f)], ...(few ? { slips: { [KIND[1]]: 'Ít khi xảy ra không có nghĩa là không thể xảy ra.' } } : most ? { slips: { [KIND[0]]: 'Vẫn có kết quả làm biến cố không xảy ra, nên chưa chắc chắn.' } } : {}) };
        }, bank: [
          tf(1, 'Mỗi câu sau đúng hay sai?', [['"Mặt Trời mọc ở hướng đông" là biến cố chắc chắn.', true, 'Trái Đất tự quay từ tây sang đông nên ngày nào cũng vậy.'], ['"Tháng Hai năm sau có 30 ngày" là biến cố ngẫu nhiên.', false, 'Tháng Hai chỉ có 28 hoặc 29 ngày, nên đó là biến cố không thể.'], ['"Ngày mai ở Hà Nội có mưa" là biến cố ngẫu nhiên.', true, 'Hôm nay ta chưa biết chắc ngày mai có mưa hay không.'], ['"Trận bóng tới, đội lớp 7A thắng" là biến cố chắc chắn.', false, 'Đội mạnh vẫn có thể hòa hoặc thua, nên đó là biến cố ngẫu nhiên.']], 'Hỏi: có biết trước được không? Biết chắc là có, biết chắc là không, hay chưa biết?'),
          pairs(1, 'Ghép mỗi biến cố với loại của nó.', [['Ở điều kiện thường, nước đá đặt ngoài nắng $35^\\circ\\text{C}$ tan ra', 'Biến cố chắc chắn'], ['Một người chạy bộ 100 m hết 2 giây', 'Biến cố không thể'], ['Chuyến xe buýt tiếp theo đến đúng giờ', 'Biến cố ngẫu nhiên']], 'Nước đá tan khi ở trên $0^\\circ\\text{C}$. Kỉ lục chạy 100 m của con người vẫn hơn 9 giây. Xe buýt có thể đến sớm, đúng giờ hoặc muộn.'),
          q(1, 'Biến cố nào là biến cố ngẫu nhiên?', 'Gieo đồng xu thì xuất hiện mặt ngửa', ['Gieo xúc xắc thì được số chấm nhỏ hơn 10', 'Sau thứ Hai là đến ngày thứ Ba', 'Một tam giác có hai góc vuông'], 'Đồng xu có thể xuất hiện mặt sấp hoặc mặt ngửa, không biết trước.', 'Số chấm lớn nhất là 6 và thứ tự các ngày trong tuần không đổi: hai biến cố chắc chắn. Tam giác có hai góc vuông thì tổng ba góc vượt quá $180^\\circ$: biến cố không thể.'),
          q(1, 'Một hộp có 99 quả bóng trắng và 1 quả bóng đen. Lấy ngẫu nhiên một quả. "Lấy được quả đen" là biến cố loại nào?', KIND[2], [KIND[0], KIND[1]], 'Trong hộp có quả đen nên vẫn có thể lấy trúng nó, dù khả năng rất nhỏ.', 'Chỉ gọi là biến cố không thể khi trong hộp không có quả đen nào.'),
          many(1, 'Chọn tất cả các biến cố **chắc chắn**.', ['Trong 13 học sinh bất kì có hai bạn sinh cùng tháng', 'Gieo một con xúc xắc thì số chấm là số tự nhiên', 'Hai góc đối đỉnh có số đo bằng nhau'], ['Trong 7 học sinh bất kì có hai bạn sinh cùng một thứ trong tuần', 'Bạn An được điểm 10 trong bài kiểm tra tới'], 'Có 12 tháng nên 13 bạn không thể sinh vào 13 tháng khác nhau: chắc chắn có hai bạn trùng tháng.', 'Có 7 thứ trong tuần nên 7 bạn vẫn có thể sinh vào 7 thứ khác nhau: chưa chắc chắn.'),
          q(1, 'Bạn Nam nói: "Tuần này mình mua một vé số, trúng giải đặc biệt là biến cố không thể, vì rất khó trúng." Nhận xét nào đúng?', 'Sai, vì vé vẫn có thể trúng nên đó là biến cố ngẫu nhiên', ['Đúng, vì rất ít người mua vé số mà trúng giải đặc biệt', 'Sai, vì vé nào cũng có số nên đó là biến cố chắc chắn', 'Đúng, vì khả năng rất nhỏ thì được coi như không xảy ra'], 'Biến cố không thể là biến cố không bao giờ xảy ra. Khả năng trúng rất nhỏ nhưng vẫn có, nên đây là biến cố ngẫu nhiên.'),
        ] },
        { id: 'T7.8.01b', name: 'Nêu biến cố theo yêu cầu', lv: [2], gen: (r): Ex => {
          if (r.yes(0.35)) {
            for (;;) {
              const [a, b] = [r.int(2, 6), r.int(1, 5)]; const k = r.int(2, 4); if (a === b || k >= a + b) continue; const [lo, hi] = [Math.max(0, k - b), Math.min(a, k)]; const all = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
              const ev: Say[] = [['Có ít nhất một quả đỏ', (x) => x > 0], ['Có ít nhất một quả xanh', (x) => x < k], [`Cả ${k} quả đều đỏ`, (x) => x === k], [`Cả ${k} quả đều xanh`, (x) => x === 0], [`Số quả đỏ lấy được nhiều hơn ${hi}`, (x) => x > hi], [`Lấy được không quá ${a} quả đỏ`, (x) => x <= a]];
              const want = r.int(0, 2); const good = r.mix(ev.filter((e) => sort(all, e[1]) === want)); const bad = r.mix(ev.filter((e) => sort(all, e[1]) !== want)); if (!good.length || bad.length < 3) continue;
              return { ask: `Hộp có ${holds([a, b])}. Lấy cùng lúc ${k} quả. Biến cố nào là **${KIND[want].toLowerCase()}**?`, fig: bag([a, b]), field: { k: 'choice', options: [good[0][0], ...bad.slice(0, 3).map((e) => e[0])] }, steps: [`Trong ${k} quả lấy ra, số quả đỏ có thể là ${list(all)}${lo ? ` (chỉ có ${b} quả xanh nên phải có ít nhất ${lo} quả đỏ)` : ''}.`, `"${good[0][0]}": ${['lần nào lấy cũng xảy ra', 'không cách lấy nào làm nó xảy ra', 'có cách lấy làm nó xảy ra, có cách không'][want]}, nên là ${KIND[want].toLowerCase()}.`, ...bad.slice(0, 3).map((e) => `"${e[0]}" là ${KIND[sort(all, e[1])].toLowerCase()}.`)] };
            }
          }
          for (;;) {
            const t = trial(r); const want = r.int(0, 2); const s = sayings(t.all); const good = r.mix(s.filter((e) => sort(t.all, e[1]) === want)); const bad = r.mix(s.filter((e) => sort(t.all, e[1]) !== want)); if (!good.length || bad.length < 3) continue;
            return { ask: `${t.ask} Biến cố nào là **${KIND[want].toLowerCase()}**?`, fig: t.fig, field: { k: 'choice', options: [good[0], ...bad.slice(0, 3)].map((e) => `${t.what} ${e[0]}`) }, steps: [`Các giá trị có thể: ${list(t.all)}.`, `"${t.what} ${good[0][0]}": ${because(t.all, good[0][1]).replace(/^./, (c) => c.toLowerCase())}`, ...bad.slice(0, 3).map((e) => `"${t.what} ${e[0]}" là ${KIND[sort(t.all, e[1])].toLowerCase()}.`)] };
          }
        }, bank: [
          q(2, 'Lớp 7B có 18 bạn nữ và 20 bạn nam. Cô giáo gọi ngẫu nhiên một bạn lên bảng. Biến cố nào là biến cố chắc chắn?', 'Bạn được gọi là học sinh lớp 7B', ['Bạn được gọi là một bạn nam', 'Bạn được gọi sinh vào tháng Năm', 'Bạn được gọi là học sinh lớp 7A'], 'Cô gọi trong lớp 7B nên ai được gọi cũng là học sinh lớp 7B.', '"Bạn nam" và "sinh tháng Năm" còn tùy người được gọi: biến cố ngẫu nhiên. "Học sinh lớp 7A" là biến cố không thể.'),
          q(2, 'Vòng quay may mắn có các ô ghi 10; 20; 30; 40; 50 điểm. Quay một lần. Biến cố nào là biến cố không thể?', 'Số điểm nhận được là số lẻ', ['Số điểm nhận được là 50', 'Số điểm nhận được chia hết cho 10', 'Số điểm nhận được nhỏ hơn 20'], 'Mọi ô đều ghi số chẵn nên không thể nhận số điểm lẻ.', '"Chia hết cho 10" là chắc chắn; "là 50" và "nhỏ hơn 20" chỉ xảy ra ở một ô nên là ngẫu nhiên.'),
          many(2, 'Gieo đồng thời hai con xúc xắc. Chọn tất cả các biến cố **ngẫu nhiên**.', ['Tổng số chấm bằng 12', 'Hai con xúc xắc có số chấm bằng nhau', 'Tích hai số chấm lớn hơn 1'], ['Tổng số chấm lớn hơn 1', 'Hiệu hai số chấm bằng 6'], 'Tổng bằng 12 chỉ khi cả hai đều ra 6 chấm: hiếm nhưng vẫn có thể.', 'Tích bằng 1 khi cả hai ra 1 chấm, nên "tích lớn hơn 1" chưa chắc chắn.', 'Tổng nhỏ nhất là 2 nên "tổng lớn hơn 1" là chắc chắn. Hiệu lớn nhất là $6 - 1 = 5$ nên "hiệu bằng 6" là không thể.'),
          tf(2, 'Chọn ngẫu nhiên một số trong tập hợp $\\{3; 6; 9; 12; 15\\}$. Mỗi câu sau đúng hay sai?', [['"Số được chọn chia hết cho 3" là biến cố chắc chắn.', true, 'Cả năm số đều chia hết cho 3.'], ['"Số được chọn chia hết cho 6" là biến cố chắc chắn.', false, 'Chỉ có 6 và 12 chia hết cho 6, nên đó là biến cố ngẫu nhiên.'], ['"Số được chọn là số nguyên tố" là biến cố không thể.', false, 'Số 3 là số nguyên tố, nên đó là biến cố ngẫu nhiên.'], ['"Số được chọn chia 3 dư 1" là biến cố không thể.', true, 'Cả năm số đều chia 3 dư 0.']], 'Thử lần lượt từng số trong tập hợp, đừng bỏ sót số ở đầu và ở cuối.'),
          pairs(2, 'Hộp A chỉ có bóng đỏ, hộp B chỉ có bóng xanh, hộp C có cả bóng đỏ và bóng xanh. Lấy ngẫu nhiên một quả từ mỗi hộp. Ghép mỗi biến cố với loại của nó.', [['Quả lấy từ hộp A có màu đỏ', 'Biến cố chắc chắn'], ['Quả lấy từ hộp B có màu đỏ', 'Biến cố không thể'], ['Quả lấy từ hộp C có màu đỏ', 'Biến cố ngẫu nhiên']], 'Cùng nói về "quả màu đỏ" nhưng loại biến cố còn tùy trong hộp có những gì.'),
          q(2, 'Năm nay bố bạn Hà 45 tuổi, Hà 13 tuổi. Biến cố nào là biến cố chắc chắn?', '5 năm nữa bố Hà vẫn hơn Hà 32 tuổi', ['5 năm nữa tuổi bố gấp 3 lần tuổi Hà', '5 năm nữa Hà cao hơn bố của mình', '5 năm nữa bố Hà kém Hà 32 tuổi'], 'Mỗi năm cả hai cùng thêm 1 tuổi nên hiệu số tuổi luôn là $45 - 13 = 32$.', '5 năm nữa bố 50 tuổi, Hà 18 tuổi, mà $3 \\cdot 18 = 54$ nên "gấp 3 lần" là không thể. Chiều cao của Hà thì chưa biết trước.'),
        ] },
        { id: 'T7.8.01c', name: 'Biến cố có xảy ra hay không', lv: [2], gen: (r): Ex => {
          if (r.yes(0.4)) {
            for (;;) {
              const t = trial(r); if (t.all.length > 8) continue; const fit = sayings(t.all).filter((s) => { const k = t.all.filter(s[1]).length; return k > 1 && k < t.all.length; }); if (!fit.length) continue; const [say, f] = r.pick(fit); const [yes, no] = [t.all.filter(f), t.all.filter((x) => !f(x))];
              return { ask: `${t.ask} Chọn tất cả các kết quả làm cho biến cố "${t.what} ${say}" xảy ra.`, field: { k: 'multi', right: yes.map((x) => `$${x}$`), wrong: no.map((x) => `$${x}$`) }, steps: [`Xét từng kết quả trong ${list(t.all)} xem câu "${t.what} ${say}" đúng hay sai.`, `Biến cố xảy ra với ${list(yes)}; không xảy ra với ${list(no)}.`, ...(say === 'là số nguyên tố' ? ['Số nguyên tố là số lớn hơn 1, chỉ có hai ước là 1 và chính nó. Số 2 là số nguyên tố chẵn duy nhất, số 1 không phải số nguyên tố.'] : [])] };
            }
          }
          const [a, b] = [r.int(1, 6), r.int(1, 6)]; const s = a + b; const k = r.int(5, 9); const m = r.int(1, 6);
          const ev: [Rich, boolean, Rich][] = [
            ['Tổng số chấm là số chẵn.', s % 2 === 0, `Tổng là $${a} + ${b} = ${s}$, là số ${s % 2 ? 'lẻ' : 'chẵn'}.`], [`Tổng số chấm lớn hơn ${k}.`, s > k, `Tổng là $${s}$, ${s > k ? `lớn hơn ${k}` : s === k ? `đúng bằng ${k} nên không lớn hơn ${k}` : `nhỏ hơn ${k}`}.`],
            ['Hai con xúc xắc có số chấm bằng nhau.', a === b, a === b ? `Cả hai đều có ${a} chấm.` : `Một con ${a} chấm, một con ${b} chấm.`], [`Có ít nhất một con xuất hiện mặt ${m} chấm.`, a === m || b === m, a === m || b === m ? `Có con xuất hiện mặt ${m} chấm${a === b ? ' (cả hai con)' : ''}.` : `Số chấm là ${a} và ${b}, không có ${m}.`],
            ['Tích hai số chấm là số lẻ.', (a * b) % 2 === 1, `Tích là $${a} \\cdot ${b} = ${a * b}$, là số ${(a * b) % 2 ? 'lẻ' : 'chẵn'}.`], ['Số chấm trên cả hai con đều là số nguyên tố.', prime(a) && prime(b), prime(a) && prime(b) ? (a === b ? `Cả hai đều có ${a} chấm, mà $${a}$ là số nguyên tố.` : `$${a}$ và $${b}$ đều là số nguyên tố.`) : a === b ? `$${a}$ không phải số nguyên tố.` : `${[a, b].filter((x) => !prime(x)).map((x) => `$${x}$`).join(' và ')} không phải số nguyên tố.`],
            ['Hai số chấm hơn kém nhau 1.', Math.abs(a - b) === 1, `Hiệu hai số chấm là $${Math.abs(a - b)}$.`],
          ];
          return { ask: 'Gieo hai con xúc xắc được kết quả như hình. Mỗi biến cố sau có xảy ra không? Chọn Đ nếu xảy ra, S nếu không xảy ra.', fig: dice(a, b), field: { k: 'tf', items: r.mix(ev).slice(0, 4) }, steps: [`Hai con xúc xắc xuất hiện mặt ${a} chấm và mặt ${b} chấm.`, 'Sau khi đã có kết quả, thay số vào từng câu để biết biến cố có xảy ra hay không.'] };
        } },
        { id: 'T7.8.01d', name: 'Lấy bao nhiêu thì chắc chắn', lv: [3], gen: (r): Ex => {
          const way = r.int(0, 3);
          if (way === 0) {
            const c = [r.int(2, 7), r.int(2, 7), r.yes() ? r.int(2, 5) : 0]; const i = r.int(0, c[2] ? 2 : 1); const rest = c.reduce((s, x) => s + x, 0) - c[i]; const other = COLORS.slice(0, c[2] ? 3 : 2).filter((_, j) => j !== i).map((x) => x.name).join(' và ');
            return { ask: `Hộp có ${holds(c)}. Không nhìn vào hộp, phải lấy ra ít nhất bao nhiêu quả để "Có ít nhất một quả ${COLORS[i].name}" là biến cố chắc chắn?`, fig: bag(c), field: box(rest + 1, { unit: 'quả' }), steps: [`Nghĩ đến trường hợp xấu nhất: lấy phải toàn bộ quả ${other} trước. Có $${rest}$ quả như vậy.`, `Lấy $${rest}$ quả thì vẫn có thể chưa có quả ${COLORS[i].name} nào.`, `Lấy thêm 1 quả thì quả đó phải màu ${COLORS[i].name}: $${rest} + 1 = ${rest + 1}$ quả.`], slips: { [rest]: `Lấy ${rest} quả vẫn có thể toàn là quả ${other}.`, 1: 'Một quả thì chưa chắc đã đúng màu cần tìm.' } };
          }
          if (way === 1) {
            const m = r.int(2, 4); const k = r.int(2, 3); const c = Array.from({ length: m }, () => r.int(k, 5)); const v = m * (k - 1) + 1;
            return { ask: `Hộp có ${holds(c)}. Không nhìn vào hộp, phải lấy ra ít nhất bao nhiêu quả để chắc chắn có ${k} quả **cùng màu** (màu nào cũng được)?`, fig: bag(c), field: box(v, { unit: 'quả' }), steps: [`Trường hợp xấu nhất: mỗi màu mới được ${k - 1} quả. Có ${m} màu nên đã lấy $${m}${k > 2 ? ` \\cdot ${k - 1} = ${m * (k - 1)}` : ''}$ quả mà chưa có ${k} quả cùng màu.`, `Lấy thêm 1 quả, quả này trùng với một trong ${m} màu, nên màu đó đủ ${k} quả.`, `Vậy cần ít nhất $${m * (k - 1)} + 1 = ${v}$ quả.`], slips: { [m * (k - 1)]: `Với ${m * (k - 1)} quả, mỗi màu vẫn có thể chỉ có ${k - 1} quả.` } };
          }
          if (way === 2) {
            const a = r.int(1, 6); const size = r.int(7, 16); const all = Array.from({ length: size }, (_, i) => a + i); const [say, f] = r.pick<Say>([['là số chẵn', (x) => x % 2 === 0], ['là số lẻ', (x) => x % 2 === 1], ['chia hết cho 3', (x) => x % 3 === 0]]); const no = all.filter((x) => !f(x)).length;
            return { ask: `Hộp có các thẻ ghi số từ ${a} đến ${a + size - 1}, mỗi số một thẻ. Rút cùng lúc một số thẻ. Phải rút ít nhất bao nhiêu thẻ để "Có ít nhất một thẻ ghi số ${say.replace('là số ', '')}" là biến cố chắc chắn?`, field: box(no + 1, { unit: 'thẻ' }), steps: [`Hộp có $${a + size - 1} - ${a} + 1 = ${size}$ thẻ. Số thẻ ghi số ${say.replace('là số ', '')}: ${list(all.filter(f))}, có ${size - no} thẻ.`, `Còn lại $${size} - ${size - no} = ${no}$ thẻ không thỏa mãn. Xấu nhất là rút đúng cả ${no} thẻ này.`, `Rút thêm 1 thẻ nữa thì chắc chắn có: $${no} + 1 = ${no + 1}$ thẻ.`], slips: { [no]: `Rút ${no} thẻ vẫn có thể trúng toàn thẻ không thỏa mãn.` } };
          }
          const [a, b] = [r.int(3, 8), r.int(2, 7)];
          return { ask: `Hộp có ${holds([a, b])}. Lấy cùng lúc $k$ quả và xét biến cố "Cả $k$ quả đều màu đỏ". Số $k$ **nhỏ nhất** là bao nhiêu để biến cố đó là biến cố không thể?`, fig: bag([a, b]), field: box(a + 1, { label: '$k =$' }), steps: [`Hộp có ${a} quả đỏ nên với $k \\le ${a}$ vẫn có thể lấy được toàn quả đỏ.`, `Lấy $${a + 1}$ quả thì không đủ quả đỏ, phải có ít nhất một quả xanh. Vậy $k$ nhỏ nhất là $${a} + 1 = ${a + 1}$.`], slips: { [a]: `Lấy ${a} quả vẫn có thể trúng đúng ${a} quả đỏ, nên biến cố này còn có thể xảy ra.`, ...(a === b ? {} : { [b + 1]: 'Đây là số quả phải lấy để chắc chắn có quả đỏ. Đề hỏi khi nào không thể toàn quả đỏ.' }) } };
        }, bank: [
          q(3, 'Một hộp có 10 tấm thẻ ghi số từ 1 đến 10. Muốn "Rút một thẻ được số chẵn" trở thành biến cố chắc chắn thì làm cách nào?', 'Bỏ hết các thẻ ghi số lẻ ra khỏi hộp', ['Thêm 5 thẻ ghi số chẵn vào trong hộp', 'Bỏ hết các thẻ ghi số chẵn ra khỏi hộp', 'Chỉ bỏ các thẻ ghi số 1; 3; 5 ra khỏi hộp'], 'Biến cố chắc chắn khi **mọi** thẻ trong hộp đều ghi số chẵn, nên không được còn thẻ lẻ nào.', 'Thêm thẻ chẵn hay bỏ bớt vài thẻ lẻ chỉ làm khả năng tăng lên, vẫn có thể rút trúng thẻ lẻ.'),
          tf(3, 'Ngăn kéo có 6 chiếc tất đen và 6 chiếc tất trắng (không phân biệt trái phải), lẫn lộn. Trời tối, Minh lấy tất mà không nhìn thấy màu. Mỗi câu sau đúng hay sai?', [['Lấy 2 chiếc thì chắc chắn được một đôi cùng màu.', false, 'Có thể được một chiếc đen, một chiếc trắng.'], ['Lấy 3 chiếc thì chắc chắn có một đôi cùng màu.', true, 'Ba chiếc mà chỉ có hai màu nên ít nhất hai chiếc trùng màu.'], ['Lấy 6 chiếc thì chắc chắn có tất trắng.', false, 'Sáu chiếc đó có thể đều là tất đen.'], ['Lấy 8 chiếc thì chắc chắn có ít nhất 2 chiếc trắng.', true, 'Nhiều nhất chỉ có 6 chiếc đen, nên ít nhất $8 - 6 = 2$ chiếc trắng.']], 'Muốn nói "chắc chắn" thì phải đúng cả trong trường hợp xấu nhất.'),
        ] },
      ],
    },
    {
      id: 'T7.8.02', title: 'Làm quen với xác suất của biến cố', use: 'Dùng một số từ 0 đến 1 để nói một việc dễ hay khó xảy ra.', need: ['T7.8.01'],
      formulas: [
        { name: 'Xác suất của các biến cố đồng khả năng', tex: 'P = \\frac{1}{k}', when: 'Có $k$ biến cố **đồng khả năng** và luôn xảy ra đúng một trong $k$ biến cố đó. Mỗi biến cố có xác suất $\\frac{1}{k}$.', keys: ['xác suất', 'đồng khả năng', 'xúc xắc', 'đồng xu'] },
        { name: 'Xác suất nằm trong đoạn nào', tex: '0 \\le P \\le 1', when: 'Biến cố không thể có xác suất 0, biến cố chắc chắn có xác suất 1.', keys: ['xác suất bằng 0', 'xác suất bằng 1'] },
      ],
      core: [
        '**Xác suất** của một biến cố là số đo khả năng xảy ra của biến cố đó, từ 0 đến 1 (có thể viết thành phần trăm, từ 0% đến 100%).',
        { fig: chance([[0.1, 'khó xảy ra'], [0.9, 'dễ xảy ra']]), cap: 'Xác suất càng gần 1 thì biến cố càng có nhiều khả năng xảy ra.' },
        'Hai biến cố **đồng khả năng** khi khả năng xảy ra của chúng như nhau. Khi đó xác suất của chúng bằng nhau.',
        { list: ['Gieo đồng xu cân đối: mặt sấp, mặt ngửa đồng khả năng, mỗi mặt có xác suất $\\frac{1}{2}$.', 'Gieo xúc xắc cân đối: sáu mặt đồng khả năng, mỗi mặt có xác suất $\\frac{1}{6}$.', 'Rút ngẫu nhiên một trong $k$ thẻ giống nhau: mỗi thẻ có xác suất $\\frac{1}{k}$.'] },
        'Trước khi viết $\\frac{1}{k}$, kiểm tra hai điều: các biến cố có **đồng khả năng** không, và có **luôn xảy ra đúng một** biến cố không.',
      ],
      why: ['Chắc chắn có đúng một trong $k$ biến cố xảy ra, nên toàn bộ khả năng (bằng 1, tức 100%) được chia cho $k$ biến cố đó.', 'Vì chúng đồng khả năng nên chia đều, mỗi biến cố nhận $\\frac{1}{k}$.', 'Nếu không đồng khả năng thì không được chia đều. Hộp có 1 quả đỏ, 9 quả xanh chỉ có hai màu, nhưng khả năng lấy được quả đỏ nhỏ hơn hẳn $\\frac{1}{2}$.'],
      example: { ask: 'Gieo một con xúc xắc cân đối. Tính xác suất của các biến cố:\nA: "Xuất hiện mặt 4 chấm".\nB: "Số chấm là số chẵn".', fig: dice(2, 4, 6), steps: ['A: sáu mặt đồng khả năng và luôn xuất hiện đúng một mặt, nên xác suất của A là $\\frac{1}{6}$.', 'B: xét hai biến cố "số chấm chẵn" (2; 4; 6) và "số chấm lẻ" (1; 3; 5). Mỗi biến cố gồm 3 mặt nên đồng khả năng, và luôn xảy ra đúng một trong hai.', 'Vậy xác suất của B là $\\frac{1}{2}$.'] },
      mistakes: ['Thấy có hai khả năng thì viết ngay $\\frac{1}{2}$. Chỉ đúng khi hai khả năng đó ngang nhau.', 'Nghĩ xác suất $\\frac{1}{6}$ nghĩa là cứ 6 lần gieo phải có đúng một lần được mặt đó.', 'Đếm số thẻ từ 5 đến 20 là $20 - 5 = 15$. Phải cộng thêm 1, có 16 thẻ.'],
      kinds: [
        { id: 'T7.8.02a', name: 'Tính xác suất 1/k', lv: [1], gen: (r): Ex => {
          const way = r.int(0, 5);
          if (way === 5) {
            const t = trial(r); const want = r.int(0, 1); const [say, f] = r.pick(sayings(t.all).filter((s) => sort(t.all, s[1]) === want)); const show = ['$0$', '$\\frac{1}{2}$', '$1$'];
            return { ask: `${t.ask} Xác suất của biến cố "${t.what} ${say}" bằng bao nhiêu?`, fig: t.fig, field: { k: 'choice', options: want ? ['$0$', '$\\frac{1}{2}$', '$1$'] : ['$1$', '$\\frac{1}{2}$', '$0$'], show }, steps: [because(t.all, f), want ? 'Biến cố không thể có xác suất bằng 0.' : 'Biến cố chắc chắn có xác suất bằng 1.'], slips: { '$\\frac{1}{2}$': 'Xác suất $\\frac{1}{2}$ dành cho biến cố có khả năng xảy ra và không xảy ra ngang nhau. Hãy thử từng kết quả trước.' } };
          }
          const k = way === 0 ? 6 : way === 1 ? r.int(5, 10) : way === 2 ? r.int(5, 20) : way === 3 ? r.int(28, 45) : r.int(3, 12);
          const num = r.int(1, k);
          const [ask, fig, each] = way === 0 ? [`Gieo một con xúc xắc cân đối. Tính xác suất để xuất hiện mặt ${num} chấm.`, dice(num), 'Sáu mặt của xúc xắc cân đối'] as const : way === 1 ? [`Vòng quay được chia thành ${k} phần bằng nhau, ghi các số từ 1 đến ${k}. Quay một lần (kim không dừng đúng vạch chia). Tính xác suất để mũi tên chỉ vào phần ghi số ${num}.`, wheel(Array.from({ length: k }, (_, i): [number, number, string] => [1, k % 2 && i === k - 1 ? 2 : i % 2, String(i + 1)])), `${k} phần bằng nhau của vòng quay`] as const : way === 2 ? [`Hộp có ${k} thẻ cùng loại, ghi các số từ 1 đến ${k}. Rút ngẫu nhiên một thẻ. Tính xác suất để rút được thẻ ghi số ${num}.`, undefined, `${k} thẻ trong hộp`] as const : way === 3 ? [`Lớp 7A có ${k} học sinh, trong đó chỉ có một bạn tên là ${r.pick(['Linh', 'Khoa', 'Trang', 'Bảo', 'Ngân'])}. Cô giáo bốc thăm ngẫu nhiên một học sinh để trực nhật. Tính xác suất để bạn đó được chọn.`, undefined, `${k} học sinh trong lớp`] as const : [`Một chùm có ${k} chiếc chìa khóa trông giống nhau, chỉ có một chiếc mở được tủ. Chọn ngẫu nhiên một chiếc. Tính xác suất để chọn đúng chìa.`, undefined, `${k} chiếc chìa khóa`] as const;
          return { ask: `${ask} Viết kết quả dưới dạng phân số.`, fig, field: box(fa(1, k), { type: 'num' }), steps: [`${each} đồng khả năng, và luôn xảy ra đúng một trong ${k} trường hợp.`, `Vậy xác suất bằng $\\frac{1}{${k}}$.`], slips: { ...(num > 1 && way < 3 && num < k ? { [fa(num, k)]: `Số ${num} chỉ là tên của mặt (phần, thẻ) đó. Trong ${k} trường hợp chỉ có một trường hợp được tính.` } : {}), '1/2': `Không phải cứ "được hoặc không được" là $\\frac{1}{2}$. Ở đây có ${k} khả năng ngang nhau.` } };
        } },
        { id: 'T7.8.02b', name: 'So sánh khả năng xảy ra', lv: [2], gen: (r): Ex => {
          const way = r.int(0, 3);
          if (way === 0) {
            const m = r.int(3, 4); const c = r.mix([1, 2, 3, 4, 5, 6]).slice(0, m); const most = r.yes(); const v = most ? Math.max(...c) : Math.min(...c); const i = c.indexOf(v); const name = (j: number) => `Màu ${COLORS[j].name}`; const show = c.map((_, j) => name(j));
            return { ask: `Hộp có ${holds(c)}. ${SAME} Lấy ngẫu nhiên một quả. Màu nào có khả năng được lấy ra **${most ? 'nhiều' : 'ít'} nhất**?`, fig: bag(c), field: { k: 'choice', options: [name(i), ...show.filter((x) => x !== name(i))], show }, steps: ['Mỗi quả bóng có khả năng được lấy như nhau, nên màu nào nhiều quả hơn thì dễ được lấy hơn.', `So sánh số quả: ${c.map((x, j) => `${COLORS[j].name} ${x}`).join(', ')}. Màu ${COLORS[i].name} có ${most ? 'nhiều' : 'ít'} quả nhất (${v} quả).`] };
          }
          if (way === 1) {
            for (;;) {
              const t = trial(r); if (t.all.length === 11) continue; const s = r.mix(sayings(t.all).filter((e) => sort(t.all, e[1]) === 2)); if (s.length < 2) continue; const [A, B] = s; const [x, y] = [t.all.filter(A[1]), t.all.filter(B[1])]; if (x.join() === y.join()) continue; const show = ['Biến cố A', 'Biến cố B', 'Hai biến cố đồng khả năng']; const right = show[x.length > y.length ? 0 : x.length < y.length ? 1 : 2];
              return { ask: `${t.ask.replace('một con xúc xắc sáu mặt', 'một con xúc xắc cân đối')}\nA: "${t.what} ${A[0]}".\nB: "${t.what} ${B[0]}".\nBiến cố nào có khả năng xảy ra cao hơn?`, fig: t.fig, field: { k: 'choice', options: [right, ...show.filter((z) => z !== right)], show }, steps: [`A xảy ra với ${list(x)}: ${x.length} kết quả.`, `B xảy ra với ${list(y)}: ${y.length} kết quả.`, `Các kết quả đồng khả năng, nên ${x.length === y.length ? 'hai biến cố có số kết quả bằng nhau thì đồng khả năng' : `biến cố ${x.length > y.length ? 'A' : 'B'} có nhiều kết quả hơn thì dễ xảy ra hơn`}.`] };
            }
          }
          if (way === 2) {
            const k = r.int(2, 4); const [x, y] = r.mix([1, 2, 3, 4, 5, 6]).slice(0, 2); const red = r.yes(); const c = COLORS[red ? 0 : 1].name; const show = ['Hộp thứ nhất', 'Hộp thứ hai', 'Hai hộp như nhau']; const first = red ? x < y : x > y; const right = show[first ? 0 : 1];
            return { ask: `Hộp thứ nhất có ${holds([k, x])}. Hộp thứ hai có ${holds([k, y])}. Lấy ngẫu nhiên một quả từ mỗi hộp. Với hộp nào, khả năng lấy được quả **${c}** cao hơn?`, field: { k: 'choice', options: [right, ...show.filter((z) => z !== right)], show }, steps: [`Hai hộp cùng có ${k} quả đỏ, chỉ khác số quả xanh.`, red ? `Hộp nào có ít quả xanh hơn thì quả đỏ dễ được lấy hơn: $${Math.min(x, y)} < ${Math.max(x, y)}$ nên chọn ${right.toLowerCase()}.` : `Hộp nào có nhiều quả xanh hơn thì quả xanh dễ được lấy hơn: $${Math.max(x, y)} > ${Math.min(x, y)}$ nên chọn ${right.toLowerCase()}.`], ...(red ? { slips: { 'Hai hộp như nhau': 'Số quả đỏ bằng nhau nhưng số quả xanh khác nhau, nên khả năng cũng khác nhau.' } } : {}) };
          }
          const w = r.mix(r.pick([[1, 2, 3], [2, 3, 4], [1, 3, 4], [2, 3, 5], [1, 2, 5]])); const name = (j: number) => `Ô ${COLORS[j].name}`; const ids = [0, 1, 2].sort((a, b) => w[a] - w[b]); const up = r.yes(); const seq = up ? ids : [...ids].reverse();
          return { ask: `Vòng quay như hình được chia thành ba ô không bằng nhau. Quay một lần. Sắp xếp các ô theo khả năng mũi tên chỉ vào, từ ${up ? 'thấp đến cao' : 'cao đến thấp'}.`, fig: wheel(w.map((v, j): [number, number, string] => [v, j, COLORS[j].tag])), field: { k: 'order', items: seq.map(name) }, steps: ['Ô càng rộng thì mũi tên càng dễ chỉ vào.', `Từ ${up ? 'hẹp đến rộng' : 'rộng đến hẹp'}: ${seq.map((j) => name(j).toLowerCase()).join(', ')}.`] };
        }, bank: [
          tf(2, 'Bản tin dự báo: khả năng có mưa ngày mai ở Huế là 80%, ở Vinh là 30%. Mỗi câu sau đúng hay sai?', [['Ngày mai ở Huế dễ có mưa hơn ở Vinh.', true, '$80\\% > 30\\%$ nên mưa ở Huế có khả năng xảy ra cao hơn.'], ['Ngày mai ở Huế chắc chắn có mưa.', false, 'Xác suất $80\\%$ chưa phải $100\\%$ nên vẫn có thể không mưa.'], ['Ngày mai ở Vinh không thể có mưa.', false, 'Xác suất $30\\%$ khác 0 nên vẫn có thể mưa.'], ['Ngày mai ở Vinh, khả năng không mưa cao hơn khả năng mưa.', true, '$30\\% < 50\\%$ nên mưa là việc ít khả năng hơn.']], 'Xác suất gần 1 chỉ nói là dễ xảy ra. Chỉ khi bằng 1 mới là chắc chắn.'),
          wf(chance([[0.05, 'A'], [0.5, 'B'], [0.8, 'C']]), q(2, 'Ba biến cố A, B, C có xác suất như trên thang. Câu nào mô tả đúng?', 'C có nhiều khả năng xảy ra nhất, A ít nhất', ['A không thể xảy ra, còn C chắc chắn xảy ra', 'B có nhiều khả năng xảy ra nhất vì ở chính giữa', 'A dễ xảy ra hơn B vì đứng ở bên trái của B'], 'Càng về phía 1 thì càng dễ xảy ra, nên thứ tự từ khó đến dễ là A, B, C.', 'A nằm gần 0 nhưng chưa bằng 0 nên vẫn có thể xảy ra; C chưa bằng 1 nên chưa chắc chắn.')),
          ord(2, 'Gieo một con xúc xắc cân đối. Sắp xếp các biến cố theo khả năng xảy ra từ thấp đến cao.', ['Số chấm lớn hơn 6', 'Số chấm bằng 6', 'Số chấm là số lẻ', 'Số chấm lớn hơn 2', 'Số chấm nhỏ hơn 7'], 'Đếm số mặt làm mỗi biến cố xảy ra: 0 mặt; 1 mặt; 3 mặt (1; 3; 5); 4 mặt (3; 4; 5; 6); 6 mặt.', 'Càng nhiều mặt thì khả năng xảy ra càng cao.'),
          q(2, 'Xác suất của một biến cố được bốn bạn tính ra như sau. Kết quả nào **chắc chắn sai**?', '$\\frac{7}{5}$', ['$0$', '$\\frac{5}{7}$', '$100\\%$'], 'Xác suất luôn từ 0 đến 1, mà $\\frac{7}{5} > 1$.', '$0$ là xác suất của biến cố không thể, $100\\% = 1$ là của biến cố chắc chắn, $\\frac{5}{7}$ nằm giữa 0 và 1. Ba kết quả này đều có thể đúng.'),
          q(2, 'Xác suất để một xạ thủ bắn trúng bia trong một lần bắn là 0,95. Câu nào đúng?', 'Khả năng bắn trúng cao hơn hẳn khả năng bắn trượt', ['Cứ bắn 100 lần thì trúng đúng 95 lần', 'Xạ thủ này chắc chắn bắn trúng trong lần tới', 'Khả năng trúng và trượt ngang nhau vì có hai kết quả'], '0,95 rất gần 1 nên việc bắn trúng rất dễ xảy ra.', 'Xác suất không cho biết chính xác số lần trúng: bắn 100 lần có thể trúng 93, 95 hay 97 lần. Nó cũng chưa bằng 1 nên chưa chắc chắn.'),
          pairs(2, 'Ghép mỗi xác suất với lời mô tả phù hợp.', [['$0$', 'Không thể xảy ra'], ['$0,02$', 'Rất khó xảy ra'], ['$0,5$', 'Xảy ra hay không ngang nhau'], ['$0,98$', 'Rất dễ xảy ra'], ['$1$', 'Chắc chắn xảy ra']], 'Đọc trên thang từ 0 đến 1: gần 0 thì khó xảy ra, gần 1 thì dễ xảy ra.'),
        ] },
        { id: 'T7.8.02c', name: 'Xúc xắc, bóng, vòng quay, thẻ', lv: [2], gen: (r): Ex => {
          const way = r.int(0, 4); const ans = (k: number): Ex['field'] => box(fa(1, k), { type: 'num' }); const TAIL = ' Viết kết quả dưới dạng phân số.';
          if (way === 0) {
            const [say, yes] = r.pick<[string, number[]]>([['là số chẵn', [2, 4, 6]], ['là số lẻ', [1, 3, 5]], ['là số nguyên tố', [2, 3, 5]], ['lớn hơn 3', [4, 5, 6]], ['nhỏ hơn 4', [1, 2, 3]], ['là ước của 4', [1, 2, 4]], ['không vượt quá 2', [1, 2]], ['lớn hơn 4', [5, 6]], ['chia hết cho 3', [3, 6]], ['là hợp số', [4, 6]], ['là 2 hoặc 5', [2, 5]], ['là 1 hoặc 6', [1, 6]]]);
            const k = 6 / yes.length; const no = [1, 2, 3, 4, 5, 6].filter((x) => !yes.includes(x)); const groups = [yes, ...Array.from({ length: k - 1 }, (_, i) => no.slice(i * yes.length, (i + 1) * yes.length))];
            return { ask: `Gieo một con xúc xắc cân đối. Tính xác suất của biến cố "Số chấm xuất hiện ${say}".${TAIL}`, fig: dice(1, 2, 3, 4, 5, 6), field: ans(k), steps: [`Biến cố xảy ra khi số chấm là ${list(yes)}, gồm ${yes.length} mặt.`, `Chia sáu mặt thành ${k} nhóm, mỗi nhóm ${yes.length} mặt: ${groups.map((g) => `{${g.join('; ')}}`).join(', ')}. Các biến cố "ra mặt thuộc nhóm đó" đồng khả năng và luôn xảy ra đúng một.`, `Vậy xác suất bằng $\\frac{1}{${k}}$.`], slips: { '1/6': `$\\frac{1}{6}$ là xác suất của **một** mặt. Biến cố này có tới ${yes.length} mặt.` } };
          }
          if (way === 1) {
            const m = r.int(2, 4); const k = r.int(2, 5); const i = r.int(0, m - 1); const c = Array.from({ length: m }, () => k);
            return { ask: `Hộp có ${holds(c)}. ${SAME} Lấy ngẫu nhiên một quả. Tính xác suất để lấy được quả ${COLORS[i].name}.${TAIL}`, fig: bag(c), field: ans(m), steps: [`Số quả của ${m} màu bằng nhau (mỗi màu ${k} quả), nên ${m} biến cố "lấy được quả ${COLORS.slice(0, m).map((x) => x.name).join('", "lấy được quả ')}" đồng khả năng.`, 'Quả lấy ra có đúng một màu, nên luôn xảy ra đúng một trong các biến cố đó.', `Xác suất để lấy được quả ${COLORS[i].name} là $\\frac{1}{${m}}$.`], slips: m * k === m || k === m ? {} : { [fa(1, m * k)]: `$\\frac{1}{${m * k}}$ là xác suất lấy trúng **một quả định trước**. Màu ${COLORS[i].name} có tới ${k} quả.`, [fa(1, k)]: `${k} là số quả mỗi màu, còn ở đây có ${m} màu đồng khả năng.` } };
          }
          if (way === 2) {
            const m = r.int(2, 4); const k = r.int(2, m === 2 ? 5 : 3); const i = r.int(0, m - 1); const t = m * k;
            return { ask: `Vòng quay được chia thành ${t} phần bằng nhau, tô ${m} màu như hình. Quay một lần (kim không dừng đúng vạch chia). Tính xác suất để mũi tên chỉ vào phần màu ${COLORS[i].name}.${TAIL}`, fig: wheel(Array.from({ length: t }, (_, j): [number, number, string] => [1, j % m, COLORS[j % m].tag])), field: ans(m), steps: [`Đếm trên hình: mỗi màu có ${k} phần bằng nhau, nên ${m} màu đồng khả năng.`, `Mũi tên luôn chỉ vào đúng một màu. Vậy xác suất để chỉ vào màu ${COLORS[i].name} là $\\frac{1}{${m}}$.`], slips: { [fa(1, t)]: `$\\frac{1}{${t}}$ là xác suất chỉ vào **một phần** định trước. Màu ${COLORS[i].name} có ${k} phần.` } };
          }
          if (way === 3) {
            const d = r.int(2, 5); const k = r.int(d === 2 ? 4 : 2, d === 2 ? 15 : 8); const t = d * k; const all = Array.from({ length: k }, (_, i) => d * (i + 1));
            return { ask: `Hộp có ${t} thẻ cùng loại, ghi các số từ 1 đến ${t}. Rút ngẫu nhiên một thẻ. Tính xác suất để số ghi trên thẻ chia hết cho ${d}.${TAIL}`, field: ans(d), steps: [`Một số chia cho ${d} có thể dư ${Array.from({ length: d }, (_, i) => i).join('; ')}: ${d} trường hợp, luôn xảy ra đúng một.`, `Từ 1 đến ${t} có $${t} : ${d} = ${k}$ số chia hết cho ${d}${k <= 6 ? ` (${list(all)})` : ''}, và mỗi số dư khác cũng ứng với ${k} số. Vậy ${d} trường hợp đồng khả năng.`, `Xác suất cần tìm là $\\frac{1}{${d}}$.`], slips: { [fa(1, t)]: `$\\frac{1}{${t}}$ là xác suất rút được một thẻ định trước. Có tới ${k} thẻ chia hết cho ${d}.` } };
          }
          const a = r.int(3, 10); const g = r.pick(['7A', '7B', '7C']); const m = r.int(3, 6);
          return { ask: `Câu lạc bộ cờ vua có học sinh của ${m} lớp, mỗi lớp cử ${a} bạn, trong đó có lớp ${g}. Chọn ngẫu nhiên một bạn làm trưởng nhóm. Tính xác suất để bạn được chọn học lớp ${g}.${TAIL}`, field: ans(m), steps: [`Mỗi lớp có ${a} bạn nên ${m} lớp có khả năng được chọn như nhau.`, `Bạn được chọn thuộc đúng một lớp. Vậy xác suất để bạn đó học lớp ${g} là $\\frac{1}{${m}}$.`], slips: a === m ? {} : { [fa(1, a * m)]: `$\\frac{1}{${a * m}}$ là xác suất để **một bạn định trước** được chọn.`, [fa(1, a)]: `${a} là số bạn của mỗi lớp. Có ${m} lớp đồng khả năng.` } };
        } },
        { id: 'T7.8.02d', name: 'Có đồng khả năng hay không', lv: [2], gen: (r): Ex => {
          if (r.yes(0.4)) {
            const [a, b] = [r.int(1, 8), r.int(1, 8)]; const even = r.yes(0.4); const c = [a, even ? a : b]; const ok = c[0] === c[1];
            return { ask: `Hộp có ${holds(c)}. ${SAME} Lấy ngẫu nhiên một quả. Hai biến cố "Lấy được quả đỏ" và "Lấy được quả xanh" có đồng khả năng không?`, fig: bag(c), field: yesNo(ok), steps: [`Hộp có ${c[0]} quả đỏ và ${c[1]} quả xanh.`, ok ? 'Số quả hai màu bằng nhau nên khả năng lấy được mỗi màu như nhau. Mỗi biến cố có xác suất $\\frac{1}{2}$.' : `Số quả ${c[0] > c[1] ? 'đỏ' : 'xanh'} nhiều hơn nên dễ lấy được quả ${c[0] > c[1] ? 'đỏ' : 'xanh'} hơn. Có hai màu nhưng xác suất mỗi màu **không** phải $\\frac{1}{2}$.`] };
          }
          for (;;) {
            const t = trial(r); if (t.all.length === 11) continue; const s = r.mix(sayings(t.all).filter((e) => sort(t.all, e[1]) === 2)); if (s.length < 2) continue; const want = r.yes(); const [A, B] = s; const [x, y] = [t.all.filter(A[1]), t.all.filter(B[1])]; if (x.join() === y.join() || (x.length === y.length) !== want) continue;
            return { ask: `${t.ask.replace('một con xúc xắc sáu mặt', 'một con xúc xắc cân đối')} Hai biến cố "${t.what} ${A[0]}" và "${t.what} ${B[0]}" có đồng khả năng không?`, fig: t.fig, field: yesNo(want), steps: [`Biến cố thứ nhất xảy ra với ${list(x)}: ${x.length} kết quả.`, `Biến cố thứ hai xảy ra với ${list(y)}: ${y.length} kết quả.`, want ? 'Số kết quả bằng nhau nên hai biến cố đồng khả năng.' : 'Số kết quả khác nhau nên hai biến cố không đồng khả năng.'] };
          }
        }, bank: [
          q(2, 'Hộp có 1 quả bóng đỏ và 4 quả bóng xanh cùng loại. Bình nói: "Lấy một quả thì chỉ có thể là đỏ hoặc xanh, nên xác suất được quả đỏ là $\\frac{1}{2}$." Bình sai ở đâu?', 'Hai khả năng đỏ và xanh không ngang nhau', ['Còn khả năng thứ ba là không lấy được quả nào', 'Xác suất được quả đỏ phải là $\\frac{1}{4}$ vì có 4 quả xanh', 'Xác suất được quả đỏ phải là 1 vì có 1 quả đỏ'], 'Chỉ được viết $\\frac{1}{2}$ khi hai biến cố đồng khả năng. Ở đây quả xanh nhiều hơn nên dễ lấy hơn.', 'Hộp có 5 quả đồng khả năng, quả đỏ là một trong 5 quả đó, nên xác suất đúng là $\\frac{1}{5}$.'),
          q(2, 'Trường hợp nào hai biến cố đồng khả năng?', 'Gieo một đồng xu cân đối: ra mặt sấp và ra mặt ngửa', ['Mua một vé số: trúng giải đặc biệt và không trúng', 'Gieo một xúc xắc cân đối: ra 1 chấm và ra khác 1 chấm', 'Gọi một bạn của lớp có 15 nam, 20 nữ: là nam và là nữ'], 'Đồng xu cân đối thì hai mặt có khả năng xuất hiện như nhau.', 'Ở ba trường hợp kia, hai khả năng không ngang nhau: trúng giải đặc biệt khó hơn hẳn không trúng; ra khác 1 chấm có tới 5 mặt; lớp có nhiều bạn nữ hơn bạn nam.'),
          tf(2, 'Gieo một con xúc xắc cân đối. Mỗi cặp biến cố sau có đồng khả năng không? Chọn Đ nếu có.', [['"Ra mặt 1 chấm" và "ra mặt 6 chấm"', true, 'Mỗi biến cố gồm đúng một mặt.'], ['"Số chấm chẵn" và "số chấm lẻ"', true, 'Mỗi biến cố gồm ba mặt.'], ['"Số chấm lớn hơn 4" và "số chấm nhỏ hơn 4"', false, 'Lớn hơn 4 có 2 mặt (5; 6), nhỏ hơn 4 có 3 mặt (1; 2; 3).'], ['"Số chấm là số nguyên tố" và "số chấm là hợp số"', false, 'Số nguyên tố: 2; 3; 5. Hợp số: 4; 6. Số 1 không thuộc loại nào.']], 'Mỗi mặt có khả năng như nhau, nên chỉ cần đếm số mặt của từng biến cố.'),
          q(2, 'Gieo một con xúc xắc cân đối. Nhóm biến cố nào vừa đồng khả năng, vừa **luôn xảy ra đúng một** biến cố?', '"Ra 1 hoặc 2", "ra 3 hoặc 4", "ra 5 hoặc 6"', ['"Ra số chẵn", "ra số lẻ", "ra số nguyên tố"', '"Ra 1 hoặc 2", "ra 2 hoặc 3", "ra 3 hoặc 4"', '"Ra 1 chấm", "ra 2 chấm", "ra 3 chấm"'], 'Ba biến cố này mỗi biến cố có hai mặt, không trùng nhau và gộp lại đủ sáu mặt, nên mỗi biến cố có xác suất $\\frac{1}{3}$.', 'Ra 3 chấm thì vừa "ra số lẻ" vừa "ra số nguyên tố"; ra 2 chấm thì "1 hoặc 2" và "2 hoặc 3" cùng xảy ra; ra 5 chấm thì nhóm cuối không có biến cố nào xảy ra.'),
          q(2, 'Gieo một đồng xu cân đối 5 lần đều được mặt ngửa. Xác suất để lần thứ 6 được mặt ngửa là bao nhiêu?', '$\\frac{1}{2}$', ['$\\frac{1}{6}$', 'Nhỏ hơn $\\frac{1}{2}$, vì mặt ngửa ra nhiều rồi', 'Lớn hơn $\\frac{1}{2}$, vì mặt ngửa đang ra liên tiếp'], 'Đồng xu không nhớ các lần gieo trước. Ở lần thứ 6, mặt sấp và mặt ngửa vẫn đồng khả năng.'),
          wf(wheel([[1, 0, 'Đ'], [3, 1, 'X']]), q(2, 'Vòng quay như hình có hai ô đỏ và xanh. Nhận xét nào đúng về xác suất để mũi tên chỉ vào ô đỏ?', 'Nhỏ hơn $\\frac{1}{2}$, vì ô đỏ hẹp hơn ô xanh', ['Bằng $\\frac{1}{2}$, vì vòng quay chỉ có hai ô', 'Bằng $0$, vì mũi tên luôn chỉ vào ô rộng hơn', 'Lớn hơn $\\frac{1}{2}$, vì ô đỏ nằm ngay cạnh mũi tên'], 'Hai ô có độ rộng khác nhau nên không đồng khả năng; ô hẹp thì khó trúng hơn.', 'Ô đỏ vẫn có thể trúng nên xác suất khác 0. Vị trí lúc đầu của ô đỏ không quan trọng vì vòng quay nhiều vòng.')),
        ] },
        { id: 'T7.8.02e', name: 'Tìm số bóng, số thẻ; trò chơi công bằng', lv: [3], gen: (r): Ex => {
          const way = r.int(0, 4);
          if (way === 0) {
            const a = r.int(2, 9); const b = a + r.int(1, 7); const [A, B] = r.mix([0, 1]); const c = [0, 0]; c[A] = a; c[B] = b;
            return { ask: `Hộp có ${holds(c)}. ${SAME} Cần thêm vào bao nhiêu quả ${COLORS[A].name} để khi lấy ngẫu nhiên một quả, xác suất được quả ${COLORS[A].name} bằng $\\frac{1}{2}$?`, fig: bag(c), field: box(b - a, { unit: 'quả' }), steps: ['Chỉ có hai màu, nên xác suất mỗi màu bằng $\\frac{1}{2}$ khi hai màu đồng khả năng, tức là số quả hai màu bằng nhau.', `Cần thêm $${b} - ${a} = ${b - a}$ quả ${COLORS[A].name}.`], slips: { [a + b]: 'Đây là tổng số quả đang có. Ta chỉ cần làm cho số quả hai màu bằng nhau.', [b]: `Khi đó số quả ${COLORS[A].name} phải là ${b}, nhưng trong hộp đã có sẵn ${a} quả.` } };
          }
          if (way === 1) {
            const m = r.int(5, 9); const i = r.int(0, 2); const c = [0, 1, 2].map((j) => (j === i ? m : r.int(1, m - 1))); const rest = [0, 1, 2].filter((j) => j !== i);
            return { ask: `Hộp có ${holds(c)}. ${SAME} Giữ nguyên số quả ${COLORS[i].name}, cần thêm bao nhiêu quả mỗi màu còn lại để khi lấy ngẫu nhiên một quả, mỗi màu có xác suất $\\frac{1}{3}$?`, field: { k: 'blanks', items: rest.map((j) => ({ label: `Thêm bóng ${COLORS[j].name}:`, answer: m - c[j], unit: 'quả' })) }, steps: ['Ba màu có xác suất bằng nhau khi số quả của ba màu bằng nhau.', `Giữ ${m} quả ${COLORS[i].name} thì mỗi màu còn lại cũng phải có ${m} quả.`, ...rest.map((j) => `Bóng ${COLORS[j].name}: thêm $${m} - ${c[j]} = ${m - c[j]}$ quả.`)] };
          }
          if (way === 2) {
            const a = r.int(3, 30); const k = r.int(8, 30); const b = a + k - 1;
            return { ask: `Hộp có các thẻ cùng loại ghi những số tự nhiên liên tiếp từ ${a} đến ${b}, mỗi số một thẻ. Rút ngẫu nhiên một thẻ. Tính xác suất để rút được thẻ ghi số ${r.int(a, b)}. Viết kết quả dưới dạng phân số.`, field: box(fa(1, k), { type: 'num' }), steps: [`Số thẻ trong hộp: $${b} - ${a} + 1 = ${k}$ thẻ.`, `Các thẻ đồng khả năng nên xác suất là $\\frac{1}{${k}}$.`], slips: { [fa(1, k - 1)]: `Em đếm thiếu một thẻ: từ ${a} đến ${b} có $${b} - ${a} + 1$ số.`, [fa(1, b)]: `Các số bắt đầu từ ${a} chứ không phải từ 1, nên hộp không có ${b} thẻ.` } };
          }
          if (way === 3) {
            const a = r.int(2, 25); const k = r.int(8, 40);
            return { ask: `Hộp có các thẻ cùng loại ghi những số tự nhiên liên tiếp, bắt đầu từ số ${a}, mỗi số một thẻ. Rút ngẫu nhiên một thẻ thì mỗi thẻ có xác suất $\\frac{1}{${k}}$. Thẻ cuối cùng ghi số nào?`, field: box(a + k - 1), steps: [`Các thẻ đồng khả năng và mỗi thẻ có xác suất $\\frac{1}{${k}}$ nên hộp có ${k} thẻ.`, `Gọi số cuối là $x$: $x - ${a} + 1 = ${k}$, suy ra $x = ${k} + ${a} - 1 = ${a + k - 1}$.`], slips: { [a + k]: `Nếu số cuối là ${a + k} thì hộp có tới ${k + 1} thẻ.`, [k]: `${k} là số thẻ. Các số không bắt đầu từ 1.` } };
          }
          const m = r.int(3, 6); const k = r.int(2, 6);
          return { ask: `Vòng quay chia thành ${m * k} phần bằng nhau. Người ta tô một số phần màu đỏ, các phần còn lại tô những màu khác sao cho mỗi màu có số phần như nhau. Biết xác suất để mũi tên chỉ vào màu đỏ là $\\frac{1}{${m}}$. Hỏi có bao nhiêu phần màu đỏ?`, field: box(k, { unit: 'phần' }), steps: [`Các màu có số phần như nhau nên đồng khả năng. Xác suất mỗi màu là $\\frac{1}{${m}}$ nên có ${m} màu.`, `Số phần màu đỏ: $${m * k} : ${m} = ${k}$.`], ...(m === k ? {} : { slips: { [m]: `${m} là số màu, không phải số phần của mỗi màu.` } }) };
        }, bank: [
          q(3, 'An và Bình chơi: gieo một con xúc xắc cân đối, mỗi lần gieo có đúng một người thắng. Luật nào công bằng?', 'An thắng nếu số chấm là 1; 2; 3, Bình thắng nếu là 4; 5; 6', ['An thắng nếu số chấm chia hết cho 3, Bình thắng nếu không', 'An thắng nếu số chấm lớn hơn 4, Bình thắng nếu không', 'An thắng nếu số chấm là hợp số, Bình thắng nếu không'], 'Luật công bằng khi hai người có khả năng thắng như nhau. Mỗi người có 3 mặt thì xác suất thắng của mỗi người là $\\frac{1}{2}$.', 'Ở ba luật kia An chỉ có 2 mặt (3; 6), (5; 6) hoặc (4; 6), còn Bình có 4 mặt.'),
          q(3, 'Gieo đồng thời hai con xúc xắc cân đối. Xác suất để tổng số chấm là số chẵn bằng bao nhiêu?', '$\\frac{1}{2}$', ['$\\frac{6}{11}$', '$\\frac{1}{3}$', '$\\frac{1}{6}$'], 'Giả sử con thứ nhất đã dừng. Nếu nó ra số chẵn thì tổng chẵn khi con thứ hai ra số chẵn; nếu nó ra số lẻ thì tổng chẵn khi con thứ hai ra số lẻ.', 'Ở cả hai trường hợp, con thứ hai có 3 mặt cho tổng chẵn và 3 mặt cho tổng lẻ. Vậy "tổng chẵn" và "tổng lẻ" đồng khả năng, mỗi biến cố có xác suất $\\frac{1}{2}$.', '$\\frac{6}{11}$ là do đếm 6 tổng chẵn trong 11 tổng từ 2 đến 12, nhưng các tổng đó không đồng khả năng.'),
          tf(3, 'Gieo đồng thời hai đồng xu cân đối, một đồng 1 nghìn và một đồng 2 nghìn. Mỗi câu sau đúng hay sai?', [['Có 4 kết quả đồng khả năng: SS, SN, NS, NN.', true, 'Mỗi đồng xu có hai mặt đồng khả năng, ghép lại được 4 kết quả như nhau.'], ['Xác suất để cả hai đồng cùng ngửa là $\\frac{1}{3}$.', false, 'NN là một trong 4 kết quả đồng khả năng nên xác suất là $\\frac{1}{4}$.'], ['"Hai mặt giống nhau" và "hai mặt khác nhau" đồng khả năng.', true, 'Giống nhau: SS, NN. Khác nhau: SN, NS. Mỗi biến cố có 2 kết quả.'], ['"Hai sấp", "hai ngửa", "một sấp một ngửa" là ba biến cố đồng khả năng.', false, 'Một sấp một ngửa có 2 kết quả (SN, NS), hai biến cố kia chỉ có 1.']], 'S là sấp, N là ngửa, chữ đầu chỉ đồng 1 nghìn. Phải liệt kê các kết quả ngang nhau trước khi viết $\\frac{1}{k}$.'),
          q(3, 'Hộp có 5 quả bóng đỏ và 5 quả bóng xanh cùng loại. An lấy ra một quả đỏ, **không trả lại**, rồi Bình lấy ngẫu nhiên một quả. Với lượt của Bình, câu nào đúng?', 'Bình dễ lấy được quả xanh hơn quả đỏ', ['Bình có xác suất $\\frac{1}{2}$ lấy được quả đỏ', 'Bình dễ lấy được quả đỏ hơn quả xanh', 'Bình chắc chắn lấy được quả xanh'], 'Sau lượt của An, hộp còn 4 quả đỏ và 5 quả xanh, nên hai màu không còn đồng khả năng nữa.', 'Muốn xác suất vẫn là $\\frac{1}{2}$ thì An phải trả quả bóng lại hộp. Trong hộp vẫn còn quả đỏ nên Bình chưa chắc chắn lấy được quả xanh.'),
        ] },
      ],
    },
  ],
};
export default chapter;
