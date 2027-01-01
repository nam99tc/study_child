import { line, svg } from '../fig/base';
import { an, chain, dots, firstWrong, J, non0, parts, rect, seg, slipsN, text, tiles, tx, until } from '../fig/t8dathuc';
import { box, br, fa, fr, n, opts, plus, q, tf, yesNo } from '../kit';
import type { Blank, Chapter, Ex, Rand, Rich, Svg } from '../types';

/* ---------- Polynomials in x: the coefficient of x^i stands at place i ---------- */
type C = number[];
const src = (c: C, v = 'x') => c.map((k, i) => (k ? `${k}*${v}^${i}` : '')).filter(Boolean).reverse().join('+') || '0';
/** LaTeX, and the same as an answer. */
const T = (c: C, v = 'x') => tx(src(c, v));
const A = (c: C) => an(src(c));
const mono = (k: number, i: number): C => [...Array<number>(i).fill(0), k];
const cut = (c: C): C => { const d = [...c]; while (d.length > 1 && !d[d.length - 1]) d.pop(); return d.map((x) => x || 0); };
const deg = (c: C) => cut(c).length - 1;
const top = (c: C) => cut(c)[deg(c)];
const add = (a: C, b: C, k = 1): C => cut(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + k * (b[i] ?? 0)));
const mul = (a: C, b: C): C => { const o = Array<number>(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return cut(o); };
const val = (c: C, x: number) => c.reduceRight((s, k) => s * x + k, 0);
const size = (c: C) => cut(c).filter(Boolean).length;
const zero = (c: C) => size(c) === 0;
/** Brackets when there is more than one term or a minus in front. */
const B = (c: C) => (size(c) > 1 || top(c) < 0 ? `(${T(c)})` : T(c));
/** Terms from the highest power down, each a polynomial of its own. */
const terms = (c: C): C[] => cut(c).map((k, i) => (k ? mono(k, i) : null)).filter((x): x is C => !!x).reverse();
/** A sum written as it stands, not collected. */
const S = (...l: C[]) => J(...l.map((c) => src(c)));
/** x^2 with a number put in: 2 \cdot (-3)^2 - 5 \cdot (-3) + 1; x may be a fraction p/q. */
const put = (c: C, x: string): string => terms(c).map((t, i) => { const [k, e] = [top(t), deg(t)]; const w = e ? `${x}${e > 1 ? `^${e}` : ''}` : ''; const a = Math.abs(k); return (k < 0 ? (i ? ' - ' : '-') : i ? ' + ' : '') + [...(a === 1 && w ? [] : [n(a)]), ...(w ? [w] : [])].join(' \\cdot '); }).join('') || '0';
const work = (c: C, x: number) => chain(put(c, br(x)), S(...terms(c).map((t) => [val(t, x)])), n(val(c, x)));
/** Some of these are typed as expressions. */
const ex = (label: Rich, c: C, form?: 'expanded'): Blank => ({ label, answer: A(c), type: 'expr', ...(form ? { form } : {}) });
/** Remarks on wrong expressions, without those equal to the right one. */
const wrongs = (right: C, ...l: [C, Rich][]): Record<string, Rich> => { const o: Record<string, Rich> = {}; const used = [A(right)]; for (const [c, why] of l) { const k = A(c); if (used.includes(k)) continue; used.push(k); o[k] = why; } return o; };
/** A polynomial with small whole coefficients; `full`: no power is missing. */
const rnd = (r: Rand, d: number, m = 5, full = false): C => { const c = Array.from({ length: d + 1 }, () => (full ? non0(r, m) : r.int(-m, m))); c[d] = non0(r, Math.min(m, 4)); return c; };

/* ---------- Written work in columns ---------- */
const SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶']; const u = (x: number) => n(Math.abs(x)).replace('\\,', ' ');
const word = (k: number, i: number) => `${Math.abs(k) === 1 && i ? '' : u(k)}${i ? `x${i > 1 ? SUP[i] : ''}` : ''}`;
const plain = (c: C) => terms(c).map((t, i) => `${top(t) < 0 ? (i ? ' − ' : '−') : i ? ' + ' : ''}${word(top(t), deg(t))}`).join('') || '0';
const CW = 62;
/** One line of a column sum: every term under the terms of the same degree. `all` also shows the missing powers. */
function row(c: C, d: number, x0: number, y: number, cls: string, all = false): string {
  const e = deg(c); if (zero(c)) return text([x0 + (d + 1) * CW, y], '0', { at: 'end', cls });
  return Array.from({ length: d + 1 }, (_, k) => d - k).map((i, k) => { const v = c[i] ?? 0; if (!v && !(all && i < e)) return ''; const s = v < 0 ? (i === e ? '−' : '− ') : i === e ? '' : '+ '; return text([x0 + (k + 1) * CW, y], s + (v ? word(v, i) : `0x${i > 1 ? SUP[i] : ''}`.replace(/x$/, i ? 'x' : '')), { at: 'end', cls: v ? cls : 'ts' }); }).join('');
}
/** Two polynomials under each other, added or taken away. */
function column(a: C, b: C, sign: 1 | -1): Svg {
  const s = add(a, b, sign); const d = Math.max(deg(a), deg(b)); const W = 34 + (d + 1) * CW + 12;
  return svg(W, 104, `Đặt cột: ${plain(a)} ${sign > 0 ? 'cộng' : 'trừ'} ${plain(b)} bằng ${plain(s)}`, row(a, d, 30, 24, 't2'), text([14, 40], sign > 0 ? '+' : '−', { size: 20 }), row(b, d, 30, 54, 't5'), seg([10, 66], [W - 6, 66]), row(s, d, 30, 90, 't4'));
}
interface Step { t: C; prod: C; rest: C }
function divide(a: C, b: C): { q: C; r: C; steps: Step[] } {
  let r = cut(a); let qq: C = [0]; const steps: Step[] = [];
  while (!zero(r) && deg(r) >= deg(b)) { const t = mono(top(r) / top(b), deg(r) - deg(b)); const prod = mul(t, b); r = add(r, prod, -1); qq = add(qq, t); steps.push({ t, prod, rest: r }); }
  return { q: qq, r, steps };
}
/** Long division as written in class: the divisor and the quotient to the right of the bar. `hide`: only the question. */
function long(a: C, b: C): Svg {
  const { q: Q, steps } = divide(a, b); const d = deg(a); const x0 = 18; const bar = x0 + (d + 1) * CW + 12; const right = Math.max(plain(b).length, plain(Q).length) * 9 + 20; const out: string[] = [row(a, d, x0, 24, 't1', true)]; let y = 24;
  steps.forEach((s) => { const e = deg(s.prod); const left = x0 + (d - e) * CW; const end = x0 + (d - Math.min(...terms(s.prod).map(deg)) + 1) * CW; out.push(text([left + 2, y + 15], '−', { size: 17, at: 'end' }), row(s.prod, d, x0, y + 27, 't3'), seg([left + 4, y + 35], [end + 3, y + 35])); y += 58; out.push(row(s.rest, d, x0, y, zero(s.rest) || deg(s.rest) < deg(b) ? 't4' : 't1')); });
  out.push(seg([bar, 6], [bar, Math.max(66, Math.min(y + 6, 120))]), seg([bar, 33], [bar + right, 33]), text([bar + 10, 24], plain(b), { at: 'start', cls: 't5' }), text([bar + 10, 56], plain(Q), { at: 'start', cls: 't2' }));
  return svg(bar + right + 6, y + 14, `Đặt tính chia ${plain(a)} cho ${plain(b)}: thương ${plain(Q)}, dư ${plain(steps[steps.length - 1]?.rest ?? a)}`, ...out);
}
/** The same work told in words. */
const told = (b: C, steps: Step[]): Rich[] => steps.map((s, i) => { const lead = mono(top(s.prod), deg(s.prod)); return `${i ? 'Chia tiếp' : 'Chia hạng tử bậc cao nhất'}: $${T(lead)} : ${B(mono(top(b), deg(b)))} = ${T(s.t)}$. Nhân ngược lại: $${B(s.t)} \\cdot (${T(b)}) = ${T(s.prod)}$. Trừ đi còn $${T(s.rest)}$.`; });
/** Products of all pairs of terms, not collected. */
const spread = (a: C, b: C) => S(...terms(a).flatMap((x) => terms(b).map((y) => mul(x, y))));
/** 2x \cdot (x - 5) + 3 \cdot (x - 5) */
const share = (a: C, b: C) => terms(a).map((t, i) => { const w = T(t); return `${w[0] === '-' ? (i ? ' - ' : '-') : i ? ' + ' : ''}${w.replace('-', '')}(${T(b)})`; }).join('');

/* ---------- Figures of the theory ---------- */
const polyFig = parts([{ t: '−2x³', name: 'bậc 3, hệ số cao nhất −2', cls: '2' }, { t: '+ 5x', name: 'bậc 1', cls: '5' }, { t: '− 7', name: 'hệ số tự do', cls: '3' }], 'Đa thức −2x³ + 5x − 7: hạng tử bậc cao nhất −2x³, hạng tử 5x, hệ số tự do −7');
const rootsFig = line({ from: -3, to: 4, pts: [{ at: -1, label: 'P(−1) = 0' }, { at: 2, label: 'P(2) = 0' }], alt: 'Trục số có hai điểm −1 và 2 là hai nghiệm của đa thức P(x) = x² − x − 2' });
const areaFig = tiles({ cols: [['x', 110], ['3', 56]], rows: [['x', 88], ['2', 44]], cells: [['x²', '3x'], ['2x', '6']], alt: 'Hình chữ nhật có hai cạnh x + 3 và x + 2 chia thành bốn ô có diện tích x², 3x, 2x và 6' });
/** (ax + b)(cx + d) with positive numbers, as an area. */
const area = (a: C, b: C) => tiles({ cols: [[plain([0, a[1]]), 110], [plain([a[0]]), 60]], rows: [[plain([0, b[1]]), 80], [plain([b[0]]), 44]], cells: [[plain(mul([0, a[1]], [0, b[1]])), plain(mul([a[0]], [0, b[1]]))], [plain(mul([0, a[1]], [b[0]])), plain([a[0] * b[0]])]], alt: `Hình chữ nhật có hai cạnh ${plain(a)} và ${plain(b)} chia thành bốn ô` });

/* ---------- T7.7.01 ---------- */
function evaluate(r: Rand, lv: number): Ex {
  if (lv === 1) {
    const c = until(() => [r.int(-9, 9), r.int(-6, 6), r.pick([1, 1, 2, 3, -1, -1, -2])], (p) => size(p) > 1); const x = r.pick([-5, -4, -3, -2, -1, -1, -2, -3, 2, 3, 4, 5]); const v = val(c, x); const [k, b] = [c[2], c[1]];
    return { ask: `Tính giá trị của biểu thức $${T(c)}$ tại $x = ${x}$.`, field: box(v), steps: [`Thay $x$ bằng $${x}$${x < 0 ? ', nhớ đặt số âm trong ngoặc' : ''}: $${put(c, br(x))}$.`, `Tính lũy thừa trước, rồi nhân, cuối cùng cộng trừ: $${chain(S(...terms(c).map((t) => [val(t, x)])), n(v))}$.`], slips: slipsN(v, x < 0 ? [[-k * x * x + b * x + c[0], `$(${x})^2 = ${x * x}$ chứ không phải $${-x * x}$. Số âm phải đặt trong ngoặc rồi mới bình phương.`], [k * x * x - b * x + c[0], `Xem lại dấu của tích $${n(b)} \\cdot (${x})$.`]] : [[k * k * x * x + b * x + c[0], `Trong $${T([0, 0, k])}$ chỉ có $x$ được bình phương, hệ số thì không.`], [2 * k * x + b * x + c[0], `$${x}^2 = ${x} \\cdot ${x}$, không phải $${x} \\cdot 2$.`]]) };
  }
  if (r.yes()) { // a fraction for x
    const p = r.pick([1, -1, 3, -3]); const c = [r.int(-6, 6), 2 * non0(r, 4), 4 * r.pick([1, -1, 2, -2])]; const h = p / 2; const v = val(c, h); const x = `\\left(${fr(p, 2)}\\right)`;
    return { ask: `Tính giá trị của biểu thức $${T(c)}$ tại $x = ${fr(p, 2)}$.`, field: box(v), steps: [`Thay $x$ bằng $${fr(p, 2)}$, đặt phân số trong ngoặc: $${put(c, x)}$.`, `$${x}^2 = \\frac{${p * p}}{4}$ nên biểu thức bằng $${chain(S(...terms(c).map((t) => [val(t, h)])), n(v))}$.`], slips: slipsN(v, [[(c[2] * p * p) / 2 + c[1] * h + c[0], 'Khi bình phương phân số phải bình phương cả tử lẫn mẫu.'], ...(p < 0 ? [[-c[2] * h * h + c[1] * h + c[0], 'Bình phương của số âm là số dương.'] as [number, Rich]] : [])]) };
  }
  const [a, b, x, y] = until(() => [non0(r, 5), non0(r, 5), non0(r, 4), non0(r, 4)], ([, , s, t]) => s !== t && (s < 0 || t < 0)); const form = r.int(0, 1); const v = form ? a * x * x + b * y : a * x * y + b * y * y; const E = form ? tx(`${a}*x^2+${b}*y`) : J(`${a}*x*y`, `${b}*y^2`);
  const w = form ? [a * x * x, b * y] : [a * x * y, b * y * y]; const k = (m: number, i: boolean) => `${m < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${Math.abs(m) === 1 ? '' : `${Math.abs(m)} \\cdot `}`; const sub = form ? `${k(a, false)}${br(x)}^2${k(b, true)}${br(y)}` : `${k(a, false)}${br(x)} \\cdot ${br(y)}${k(b, true)}${br(y)}^2`;
  return { ask: `Tính giá trị của biểu thức $${E}$ tại $x = ${x}$; $y = ${y}$.`, field: box(v), steps: [`Thay cả hai chữ, số âm đặt trong ngoặc: $${sub}$.`, `Tính lũy thừa và tích trước: $${chain(S([w[0]], [w[1]]), n(v))}$.`], slips: slipsN(v, form ? [[-a * x * x + b * y, 'Bình phương của một số khác 0 luôn là số dương.'], [a * y * y + b * x, 'Em đã thay nhầm $x$ và $y$ cho nhau.']] : [[a * x * y - b * y * y, 'Bình phương của một số khác 0 luôn là số dương.'], [a * x * y + b * x * x, 'Em đã thay nhầm $x$ vào chỗ của $y$.']]) };
}
function express(r: Rand): Ex {
  const [a, b] = [r.int(2, 9), r.int(2, 12)]; const pick = r.int(0, 7); const ask = (t: string) => `${t}\nViết biểu thức, thu gọn nếu được.`;
  const one = (t: string, c: C, steps: Rich[], sl: [C, Rich][] = []): Ex => ({ ask: ask(t), field: { k: 'blanks', items: [{ answer: A(c), type: 'expr' }] }, steps, slips: wrongs(c, ...sl) });
  if (pick === 0) { const p = r.int(5, 12); return one(`Một quyển vở giá $x$ nghìn đồng, một chiếc bút giá $${p}$ nghìn đồng. Mua $${a}$ quyển vở và $${b}$ chiếc bút hết bao nhiêu nghìn đồng?`, [p * b, a], [`Tiền vở: $${a} \\cdot x = ${a}x$ (nghìn đồng). Tiền bút: $${b} \\cdot ${p} = ${p * b}$ (nghìn đồng).`, `Tất cả: $${a}x + ${p * b}$ (nghìn đồng).`], [[[p, a], `Có $${b}$ chiếc bút, phải lấy $${b}$ nhân với giá một chiếc.`]]); }
  if (pick === 1) return one(`Hình chữ nhật có chiều rộng $x$ cm, chiều dài hơn chiều rộng $${b}$ cm. Tính chu vi (cm).`, [2 * b, 4], [`Chiều dài là $x + ${b}$ (cm).`, `Chu vi: $2(x + x + ${b}) = 2(2x + ${b}) = 4x + ${2 * b}$ (cm).`], [[[b, 2], 'Đây mới là nửa chu vi. Phải nhân đôi.'], [[0, b, 1], 'Đây là diện tích. Đề hỏi chu vi.']]);
  if (pick === 2) return one(`Hình chữ nhật có chiều rộng $x$ cm, chiều dài hơn chiều rộng $${b}$ cm. Tính diện tích ($\\text{cm}^2$).`, [0, b, 1], [`Chiều dài là $x + ${b}$ (cm).`, `Diện tích: $x(x + ${b})$, cũng là $x^2 + ${b}x$ ($\\text{cm}^2$).`], [[[2 * b, 4], 'Đây là chu vi. Đề hỏi diện tích.'], [[b, 0, 1], `$x$ phải nhân với cả $${b}$ nữa: $x \\cdot ${b} = ${b}x$.`]]);
  if (pick === 3) { const v = r.int(10, 15), w = r.int(4, 6); return one(`Bạn An đi xe đạp trong $x$ giờ với tốc độ $${v}$ km/h, rồi đi bộ $1$ giờ với tốc độ $${w}$ km/h. Tính cả quãng đường (km).`, [w, v], ['Quãng đường bằng tốc độ nhân với thời gian.', `Đi xe đạp: $${v}x$ (km). Đi bộ: $${w} \\cdot 1 = ${w}$ (km).`, `Cả quãng đường: $${v}x + ${w}$ (km).`], [[[0, v + w], `Hai tốc độ dùng cho hai khoảng thời gian khác nhau, không cộng $${v}$ với $${w}$ được.`]]); }
  if (pick === 4) { const s = 10 * r.int(10, 20); return one(`Lan có $${s}$ nghìn đồng. Lan mua $${a}$ ổ bánh mì, mỗi ổ giá $x$ nghìn đồng. Lan còn lại bao nhiêu nghìn đồng?`, [s, -a], [`Tiền mua bánh: $${a}x$ (nghìn đồng).`, `Còn lại: $${s} - ${a}x$ (nghìn đồng).`], [[[-s, a], 'Em đã trừ ngược. Số tiền còn lại bằng số tiền ban đầu trừ số tiền đã tiêu.'], [[s, -1], `Lan mua $${a}$ ổ, không phải một ổ.`]]); }
  if (pick === 5) return one(`Năm nay An $x$ tuổi. Mẹ hơn An $${b + 20}$ tuổi. Hỏi sau $${a}$ năm nữa, tổng số tuổi của hai mẹ con là bao nhiêu?`, [b + 20 + 2 * a, 2], [`Sau $${a}$ năm: An $x + ${a}$ tuổi, mẹ $x + ${b + 20} + ${a} = x + ${b + 20 + a}$ tuổi.`, `Tổng: $(x + ${a}) + (x + ${b + 20 + a}) = 2x + ${b + 20 + 2 * a}$ (tuổi).`], [[[b + 20 + a, 2], `Cả hai người đều thêm $${a}$ tuổi, nên phải cộng $${a}$ hai lần.`], [[b + 20, 2], 'Đây là tổng số tuổi hiện nay.']]);
  if (pick === 6) return one(`Hai số tự nhiên có số lớn hơn số bé $${b}$ đơn vị. Gọi số bé là $x$. Viết tổng của số lớn và $${a}$ lần số bé.`, [b, a + 1], [`Số lớn là $x + ${b}$. $${a}$ lần số bé là $${a}x$.`, `Tổng: $${a}x + (x + ${b}) = ${a + 1}x + ${b}$.`], [[[b, a], `Trong số lớn $x + ${b}$ còn một $x$ nữa.`], [[a * b, 2 * a], `Chỉ số bé được nhân với $${a}$.`]]);
  const w = r.int(3, 9); return one(`Một bể đang có $${10 * b}$ lít nước. Mỗi phút vòi chảy vào $${a + w}$ lít, đồng thời có $${w}$ lít chảy ra. Sau $x$ phút (bể chưa đầy) trong bể có bao nhiêu lít?`, [10 * b, a], [`Mỗi phút bể thêm $${a + w} - ${w} = ${a}$ (lít).`, `Sau $x$ phút thêm $${a}x$ (lít), nên trong bể có $${10 * b} + ${a}x$ (lít).`], [[[10 * b, a + w], `Còn $${w}$ lít chảy ra mỗi phút, em chưa trừ.`], [[10 * b, a + 2 * w], 'Nước chảy ra thì phải trừ đi, không cộng.']]);
}
function realLife(r: Rand): Ex {
  const k = r.int(0, 2);
  if (k === 0) { const [o, p, x] = until(() => [r.int(10, 15), r.int(12, 17), r.int(3, 12)], (l) => l[0] !== l[1]); return { ask: `Một hãng taxi tính $${o}$ nghìn đồng tiền mở cửa, sau đó mỗi kilômét $${p}$ nghìn đồng. Viết biểu thức tính số tiền (nghìn đồng) phải trả khi đi $x$ km, rồi tính số tiền khi đi $${x}$ km.`, field: { k: 'blanks', items: [ex('Đi $x$ km:', [o, p]), { label: `Đi $${x}$ km:`, answer: o + p * x, unit: 'nghìn đồng' }] }, steps: [`Tiền mở cửa chỉ trả một lần: $${o}$. Tiền đường là $${p}x$. Tất cả: $${p}x + ${o}$ (nghìn đồng).`, `Thay $x = ${x}$: $${p} \\cdot ${x} + ${o} = ${p * x} + ${o} = ${p * x + o}$ (nghìn đồng).`], slips: { [`${A([p, o])}`]: 'Em đã đổi chỗ hai số: tiền mở cửa chỉ trả một lần, tiền mỗi kilômét mới nhân với $x$.' } }; }
  if (k === 1) { const [a, h, t] = [r.int(6, 15) * 10, r.int(2, 5), r.int(2, 6)]; const c = [a, -5]; return { ask: `Một thùng có $${a}$ lít nước. Mỗi giờ người ta dùng hết $5$ lít. Viết biểu thức tính số lít nước còn lại sau $x$ giờ (khi thùng chưa cạn), rồi tính số nước còn lại sau $${h + t - 1}$ giờ.`, field: { k: 'blanks', items: [ex('Sau $x$ giờ còn:', c), { label: `Sau $${h + t - 1}$ giờ còn:`, answer: val(c, h + t - 1), unit: 'lít' }] }, steps: [`Sau $x$ giờ đã dùng $5x$ lít, còn lại $${a} - 5x$ (lít).`, `Thay $x = ${h + t - 1}$: $${a} - 5 \\cdot ${h + t - 1} = ${a} - ${5 * (h + t - 1)} = ${val(c, h + t - 1)}$ (lít).`] }; }
  const [d, x] = [r.int(2, 8), r.int(5, 20)]; const c = [0, d, 1]; return { ask: `Một mảnh vườn hình chữ nhật có chiều rộng $x$ m, chiều dài hơn chiều rộng $${d}$ m. Viết biểu thức tính diện tích mảnh vườn ($\\text{m}^2$), rồi tính diện tích khi $x = ${x}$.`, field: { k: 'blanks', items: [ex('Diện tích:', c), { label: `Khi $x = ${x}$:`, answer: val(c, x), unit: '$\\text{m}^2$' }] }, steps: [`Chiều dài là $x + ${d}$ (m), nên diện tích là $x(x + ${d})$, hay $x^2 + ${d}x$ ($\\text{m}^2$).`, `Thay $x = ${x}$: $${x} \\cdot (${x} + ${d}) = ${x} \\cdot ${x + d} = ${x * (x + d)}$ ($\\text{m}^2$).`] };
}

/* ---------- T7.7.02 ---------- */
/** Terms in mixed order that collect to c; `gone`: a power that cancels, above the others when it can be. */
function mess(r: Rand, c: C, gone?: number): C[] {
  const l = terms(c); const i = r.int(0, l.length - 1); const [k, e] = [top(l[i]), deg(l[i])]; const s = until(() => non0(r, 6), (x) => x !== k); l.splice(i, 1, mono(s, e), mono(k - s, e)); if (gone !== undefined) { const g = r.int(2, 6); l.push(mono(g, gone), mono(-g, gone)); }
  return until(() => r.mix(l), (m) => m.some((t, j) => j && deg(t) > deg(m[j - 1])) && m.every((t, j) => !j || deg(t) !== deg(m[j - 1])));
}
const byPower = (l: C[]) => [...new Set(l.map(deg))].sort((a, b) => b - a).map((d) => { const g = l.filter((t) => deg(t) === d); return { d, g, s: g.reduce((x, t) => x + top(t), 0) }; });
const grouped = (l: C[]) => byPower(l).map(({ g }, i) => `${i ? ' + ' : ''}${g.length > 1 || (i && top(g[0]) < 0) ? `(${S(...g)})` : T(g[0])}`).join('');
function readPoly(r: Rand): Ex {
  const d = r.int(2, 5); const c = until(() => { const p = rnd(r, d, 7); return p.map((x, i) => (i && i < d && r.yes(0.4) ? 0 : x)); }, (p) => size(p) >= 2 && size(p) <= 4); const l = r.yes(0.35) ? terms(c) : until(() => r.mix(terms(c)), (m) => deg(m[0]) !== d); const k = top(c);
  return { ask: `Cho đa thức $P(x) = ${S(...l)}$. Tìm bậc, hệ số cao nhất và hệ số tự do của $P(x)$.`, field: { k: 'blanks', items: [{ label: 'Bậc:', answer: d }, { label: 'Hệ số cao nhất:', answer: k }, { label: 'Hệ số tự do:', answer: c[0] }] }, steps: [`Đa thức đã thu gọn. Hạng tử có số mũ lớn nhất là $${T(mono(k, d))}$${deg(l[0]) === d ? '' : ', dù nó không đứng đầu'}. Bậc là $${d}$.`, `Hệ số cao nhất là hệ số của hạng tử đó: $${n(k)}$.${Math.abs(k) === 1 ? ` Không ghi số thì hiểu là $${k}$.` : ''}`, c[0] ? `Hệ số tự do là hạng tử không chứa $x$: $${n(c[0])}$.` : 'Không có hạng tử nào không chứa $x$, nên hệ số tự do bằng $0$.'], ...(deg(l[0]) === d ? {} : { slips: { [`${deg(l[0])} | ${top(l[0])} | ${c[0]}`]: 'Em lấy hạng tử đứng đầu. Bậc phải lấy ở hạng tử có số mũ **lớn nhất**.' } }) };
}
function tidyUp(r: Rand): Ex {
  const d = r.int(2, 4); const c = until(() => rnd(r, d, 6), (p) => size(p) >= 3 && size(p) <= 4); const gone = r.yes(0.4) && d < 4 ? d + 1 : undefined; const l = mess(r, c, gone); const k = top(c);
  return { ask: `Thu gọn đa thức $P(x) = ${S(...l)}$ và sắp xếp theo lũy thừa giảm dần của $x$. Tìm bậc và hệ số cao nhất.`, field: { k: 'blanks', items: [ex('$P(x) =$', c), { label: 'Bậc:', answer: d }, { label: 'Hệ số cao nhất:', answer: k }] }, steps: [`Nhóm các hạng tử cùng bậc, từ bậc cao xuống bậc thấp: $${grouped(l)}$.`, `Cộng các hệ số, giữ nguyên phần biến: $P(x) = ${T(c)}$.${gone ? ` Hai hạng tử bậc ${gone} triệt tiêu nhau.` : ''}`, `Bây giờ mới đọc bậc: hạng tử bậc cao nhất là $${T(mono(k, d))}$, nên bậc là $${d}$, hệ số cao nhất là $${n(k)}$.`], ...(gone ? { slips: { [`${A(c)} | ${gone} | ${k}`]: `Hai hạng tử bậc $${gone}$ đã triệt tiêu, không còn trong đa thức. Phải thu gọn **trước** rồi mới đọc bậc.` } } : {}) };
}
function monomials(r: Rand): Ex {
  const form = r.int(0, 2); const [a, b] = until(() => [non0(r, 9), non0(r, 9)], ([x, y]) => x + y !== 0 && x !== y); const e = r.int(1, 5);
  if (form === 0) { const minus = r.yes(); const s = minus ? a - b : a + b; const [m, p] = [mono(a, e), mono(b, e)]; return { ask: `Tính $${T(m)} ${minus ? '-' : '+'} ${b < 0 ? `(${T(p)})` : T(p)}$.`, field: { k: 'blanks', items: [{ answer: A(mono(s, e)), type: 'expr' }] }, steps: [`Hai đơn thức cùng bậc nên cộng, trừ hệ số, giữ nguyên $${T(mono(1, e))}$.`, `$(${n(a)} ${minus ? '-' : '+'} ${br(b)})${T(mono(1, e))} = ${T(mono(s, e))}$.`], slips: wrongs(mono(s, e), [mono(s, 2 * e), 'Khi cộng, trừ thì số mũ giữ nguyên, không cộng số mũ.'], [mono(minus ? a + b : a - b, e), 'Xem lại dấu.']) }; }
  if (form === 1) { const f = r.int(1, 4); const [m, p] = [mono(a, e), mono(b, f)]; return { ask: `Tính $${dots(src(m), src(p))}$.`, field: { k: 'blanks', items: [{ answer: A(mul(m, p)), type: 'expr' }] }, steps: [`Nhân hai hệ số: $${n(a)} \\cdot ${br(b)} = ${n(a * b)}$.`, `Nhân hai lũy thừa cùng cơ số thì cộng số mũ: $${T(mono(1, e))} \\cdot ${T(mono(1, f))} = ${T(mono(1, e + f))}$.`, `Kết quả: $${T(mul(m, p))}$.`], slips: wrongs(mul(m, p), [mono(a * b, e * f), 'Số mũ phải **cộng**, không nhân.'], [mono(a + b, e + f), 'Hai hệ số phải **nhân** với nhau, không cộng.']) }; }
  const f = until(() => r.int(1, 5), (x) => x !== e); const [x, y] = [Math.abs(a), Math.abs(b)]; const s = (k: number, i: number) => `$${T(mono(k, i))}$`;
  return { ask: `Tổng $${S(mono(x, e), mono(y, f))}$ thu gọn được thành đơn thức nào?`, field: opts('Không thu gọn được nữa', s(x + y, e + f), s(x + y, Math.max(e, f)), s(x * y, e + f)), steps: [`$${T(mono(1, e))}$ và $${T(mono(1, f))}$ khác bậc nên không cộng hệ số được.`, `Thử với $x = 2$: $${S(mono(x, e), mono(y, f))}$ bằng $${n(x * 2 ** e)} + ${n(y * 2 ** f)} = ${n(x * 2 ** e + y * 2 ** f)}$, còn $${T(mono(x + y, e + f))}$ bằng $${n((x + y) * 2 ** (e + f))}$. Hai số khác nhau.`], slips: { [s(x + y, e + f)]: `Chỉ khi **nhân** mới cộng số mũ. Ở đây là phép cộng hai đơn thức khác bậc.` } };
}
/** m, -m or 3m. */
const times = (k: number, v: string) => `${k === 1 ? '' : k === -1 ? '-' : k}${v}`;
function letters(r: Rand): Ex {
  const form = r.int(0, 2);
  if (form === 0) { const [k, d] = [non0(r, 6), r.int(2, 4)]; const low = until(() => rnd(r, d, 5), (p) => size(p) > 1); const lead = `(m ${k < 0 ? '+' : '-'} ${Math.abs(k)})x^${d + 1}`; return { ask: `Tìm $m$ để đa thức $P(x) = ${lead} ${T(low)[0] === '-' ? '- ' : '+ '}${T(low).replace(/^-/, '')}$ có bậc $${d}$.`, field: box(k, { label: '$m =$' }), steps: [`Hạng tử $${T(mono(top(low), d))}$ có bậc $${d}$. Muốn cả đa thức có bậc $${d}$ thì hạng tử chứa $x^${d + 1}$ phải mất đi, tức là hệ số của nó bằng 0.`, `$m ${k < 0 ? '+' : '-'} ${Math.abs(k)} = 0$, suy ra $m = ${k}$.`], slips: slipsN(k, [[-k, 'Xem lại dấu khi chuyển vế.'], [0, `Hệ số của $x^${d + 1}$ là cả $m ${k < 0 ? '+' : '-'} ${Math.abs(k)}$, không phải chỉ $m$.`]]) }; }
  if (form === 1) { const [x, m] = [r.pick([1, -1, 2, -2]), non0(r, 6)]; const [a, c] = [non0(r, 4), non0(r, 7)]; const v = val([c, m, a], x); const k = a * x * x + c; return { ask: `Cho đa thức $P(x) = ${T([0, 0, a])} + mx${plus(c)}$. Tìm $m$ biết $P(${x}) = ${v}$.`, field: box(m, { label: '$m =$' }), steps: [`Thay $x = ${x}$: $P(${x}) = ${put([0, 0, a], br(x))} + m \\cdot ${br(x)}${plus(c)} = ${times(x, 'm')}${k ? plus(k) : ''}$.`, `Cho bằng $${v}$: $${times(x, 'm')}${k ? plus(k) : ''} = ${v}$${k ? `, suy ra $${times(x, 'm')} = ${n(m * x)}$` : ''}.`, ...(x === 1 ? [] : [`Vậy $m = ${m}$.`])], slips: slipsN(m, [[m * x, `Đây mới là $${x === -1 ? '-' : x}m$. Còn phải chia cho $${x}$.`]]) }; }
  const [b, c, a] = [non0(r, 5), non0(r, 8), non0(r, 4)]; const s = a + b + c;
  return { ask: `Đa thức $P(x) = ax^2 + bx + c$ có hệ số cao nhất là $${a}$, hệ số tự do là $${c}$ và $P(1) = ${s}$. Tìm $b$.`, field: box(b, { label: '$b =$' }), steps: [`Hệ số cao nhất là $a = ${a}$, hệ số tự do là $c = ${c}$. Vậy $P(x) = ${T([0, 0, a])} + bx${plus(c)}$.`, `$P(1) = ${a} + b${plus(c)} = ${s}$.`, `Suy ra $b = ${s}${plus(-a)}${plus(-c)} = ${b}$.`], slips: slipsN(b, [[s, 'Đây là cả tổng $a + b + c$. Phải trừ đi $a$ và $c$.']]) };
}

/* ---------- T7.7.03 ---------- */
function isRoot(r: Rand): Ex {
  const [x, y] = until(() => [r.int(-5, 5), r.int(-5, 5)], ([a, b]) => a !== b); const k = r.pick([1, 1, 1, 2, -1]); const c = mul([k], mul([-x, 1], [-y, 1])); const good = r.yes();
  const t = good ? x : until(() => r.pick([-x, -y, x + 1, y - 1, 0]), (z) => z !== x && z !== y); const v = val(c, t);
  return { ask: `Số $${t}$ có phải là nghiệm của đa thức $P(x) = ${T(c)}$ không?`, field: yesNo(good), steps: [t ? `Thay $x = ${t}$: $P(${t}) = ${work(c, t)}$.` : `Thay $x = 0$, mọi hạng tử chứa $x$ đều bằng 0, còn lại hệ số tự do: $P(0) = ${n(v)}$.`, good ? `$P(${t}) = 0$ nên $${t}$ là nghiệm.` : `$P(${t}) \\ne 0$ nên $${t}$ không phải là nghiệm.`] };
}
function findRoot(r: Rand, lv: number): Ex {
  if (lv === 2) {
    const [a, p, s] = until(() => [non0(r, 8), non0(r, 9), r.pick([1, 1, 1, 2, 3, 4])], ([k, z, w]) => Math.abs(k) > 1 && Number.isInteger((k * z) / w) && (w === 1 || z % w !== 0)); const c = [-(a * p) / s, a]; const low = fr(p, s);
    return { ask: `Tìm nghiệm của đa thức $P(x) = ${T(c)}$.`, field: box(fa(p, s), { type: 'num', form: 'lowest', label: '$x =$' }), steps: [`Cho $P(x) = 0$: $${T(c)} = 0$.`, `Chuyển vế: $${T([0, a])} = ${n(-c[0])}$.`, `Chia cho $${a}$: $x = ${chain(...(fr(-c[0], a) === `\\frac{${Math.abs(c[0])}}{${Math.abs(a)}}` ? [] : [`\\frac{${n(-c[0])}}{${a}}`]), low)}$. Vậy nghiệm là $${low}$.`], slips: { [fa(-p, s)]: 'Xem lại dấu khi chuyển vế.', ...(fa(c[0], 1) !== fa(p, s) && fa(c[0], 1) !== fa(-p, s) ? { [fa(c[0], 1)]: '$P(0)$ là hệ số tự do, không phải nghiệm. Nghiệm là số làm cho $P(x) = 0$.' } : {}) } };
  }
  const form = r.int(0, 2);
  if (form === 0) { const [k, x] = [r.pick([1, 1, 2, 3, -1]), non0(r, 8)]; const c = mul([0, k], [-x, 1]); return { ask: `Tìm tất cả các nghiệm của đa thức $P(x) = ${T(c)}$.`, field: { k: 'set', answer: [0, x], label: '$x =$' }, steps: [`Mọi hạng tử đều chứa $x$, viết thành tích: $${T(c)} = ${T([0, k])}(${T([-x, 1])})$.`, `Tích bằng 0 khi có một thừa số bằng 0: $x = 0$ hoặc $${T([-x, 1])} = 0$.`, `Vậy có hai nghiệm: $0$ và $${x}$.`], slips: { [String(x)]: 'Em bỏ sót nghiệm $x = 0$. Thay $x = 0$ vào cũng được $P(0) = 0$.', [`0; ${-x}`]: `Xem lại: $${T([-x, 1])} = 0$ thì $x = ${x}$.` } }; }
  if (form === 1) { const x = r.int(1, 9); const k = r.pick([1, 1, 2, 3]); const c = [-k * x * x, 0, k]; return { ask: `Tìm tất cả các nghiệm của đa thức $P(x) = ${T(c)}$.`, field: { k: 'set', answer: [x, -x], label: '$x =$' }, steps: [`Cho $P(x) = 0$: $${T([0, 0, k])} = ${k * x * x}$${k > 1 ? `, chia hai vế cho $${k}$: $x^2 = ${x * x}$` : ''}.`, `Có hai số bình phương bằng $${x * x}$ là $${x}$ và $${-x}$.`, `Vậy có hai nghiệm: $${x}$ và $${-x}$.`], slips: { [String(x)]: `Còn thiếu $${-x}$, vì $(${-x})^2$ cũng bằng $${x * x}$.` } }; }
  const [x, y] = until(() => [non0(r, 7), non0(r, 7)], ([a, b]) => a !== b); const a = r.pick([1, 2, 1]); const F: C[] = [[-a * x, a], [-y, 1]]; const zeros = F.map((c) => T(c));
  return { ask: `Tìm tất cả các nghiệm của $P(x) = (${zeros[0]})(${zeros[1]})$.`, field: { k: 'set', answer: [x, y], label: '$x =$' }, steps: ['Tích bằng 0 khi có một thừa số bằng 0.', `$${zeros[0]} = 0$ thì $x = ${x}$; $${zeros[1]} = 0$ thì $x = ${y}$.`, `Vậy có hai nghiệm: $${x}$ và $${y}$.`], slips: { ...(x === -y ? {} : { [`${-x}; ${-y}`]: `Thử lại: thay $x = ${-x}$ vào $${zeros[0]}$ được $${val(F[0], -x)}$, khác 0.` }), [String(x)]: 'Còn một thừa số nữa cũng có thể bằng 0.' } };
}
function findM(r: Rand): Ex {
  const x = r.pick([1, -1, 2, -2, 3, -3]); const m = non0(r, 9); const k = r.pick([1, 1, 2, -1]);
  if (r.yes()) { const b = until(() => non0(r, 6), (t) => k * x * x + t * x !== 0); const w = k * x * x + b * x; const mm = -w; return { ask: `Tìm $m$ để $x = ${x}$ là nghiệm của đa thức $P(x) = ${T([0, b, k])} + m$.`, field: box(mm, { label: '$m =$' }), steps: [`$x = ${x}$ là nghiệm nghĩa là $P(${x}) = 0$.`, `$P(${x}) = ${put([0, b, k], br(x))} + m = ${n(w)} + m$.`, `$${n(w)} + m = 0$ nên $m = ${n(mm)}$.`], slips: slipsN(mm, [[w, `Đây là phần chưa có $m$. Phải có $${n(w)} + m = 0$.`], [-(k * x * x - b * x), 'Xem lại dấu khi thay số.']]) }; }
  const c = -(k * x * x + m * x); const base = k * x * x + c; return { ask: `Tìm $m$ để $x = ${x}$ là nghiệm của đa thức $P(x) = ${T([0, 0, k])} + mx${c ? plus(c) : ''}$.`, field: box(m, { label: '$m =$' }), steps: [`$x = ${x}$ là nghiệm nghĩa là $P(${x}) = 0$.`, `$P(${x}) = ${put([0, 0, k], br(x))} + m \\cdot ${br(x)}${c ? plus(c) : ''} = ${x === 1 ? '' : x === -1 ? '-' : x}m${plus(base)}$.`, `$${times(x, 'm')}${plus(base)} = 0$${x === 1 ? '' : `, tức là $${times(x, 'm')} = ${n(-base)}$,`} nên $m = ${m}$.`], slips: slipsN(m, [[-m, 'Xem lại dấu khi chuyển vế.'], [-base, `Đây mới là $${x === -1 ? '-' : x}m$, còn phải chia cho $${x}$.`]]) };
}

/* ---------- T7.7.04 ---------- */
const pairOf = (r: Rand): [C, C] => until(() => { const d = r.int(2, 3); return [rnd(r, d, 7), rnd(r, r.pick([d, d, d - 1]), 7)] as [C, C]; }, ([a, b]) => size(a) >= 3 && size(b) >= 2 && deg(b) >= 1 && size(add(a, b)) >= 2 && size(add(a, b, -1)) >= 2);
/** Only the first term of b changes its sign: the usual slip. */
const half = (a: C, b: C): C => add(add(a, b), mono(-2 * top(b), deg(b)));
const opened = (a: C, b: C, k: 1 | -1) => S(...terms(a), ...terms(b).map((t) => mul(t, [k])));
function sumDiff(r: Rand): Ex {
  const [a, b] = pairOf(r); const k = r.yes(0.4) ? 1 : -1; const s = add(a, b, k);
  return { ask: `Cho $A(x) = ${T(a)}$ và $B(x) = ${T(b)}$. Tính $A(x) ${k > 0 ? '+' : '-'} B(x)$.`, field: { k: 'blanks', items: [{ answer: A(s), type: 'expr' }] }, steps: [`Viết mỗi đa thức trong ngoặc rồi bỏ ngoặc${k > 0 ? '' : ', **mọi** hạng tử của $B(x)$ đều đổi dấu'}: $(${T(a)}) ${k > 0 ? '+' : '-'} (${T(b)}) = ${opened(a, b, k as 1 | -1)}$.`, `Cộng các hạng tử cùng bậc: $${T(s)}$.`, 'Có thể đặt cột, các hạng tử cùng bậc thẳng hàng:', column(a, b, k as 1 | -1)], slips: wrongs(s, ...(k < 0 ? [[half(a, b), 'Em mới đổi dấu hạng tử đầu của $B(x)$. Trước ngoặc là dấu trừ thì **mọi** hạng tử đều đổi dấu.'], [add(a, b), 'Đây là $A(x) + B(x)$.'], [add(b, a, -1), 'Em đã tính $B(x) - A(x)$.']] : [[add(a, b, -1), 'Đây là $A(x) - B(x)$.']]) as [C, Rich][]) };
}
function unknown(r: Rand): Ex {
  const [a, b] = pairOf(r); const form = r.int(0, 2); const [t1, t2] = [T(a), T(b)];
  const [eq, why, m, calc, bad] = form === 0 ? [`(${t2}) + M(x) = ${t1}`, 'Muốn tìm số hạng chưa biết, lấy tổng trừ số hạng kia', add(a, b, -1), `(${t1}) - (${t2})`, add(a, b)] : form === 1 ? [`M(x) - (${t2}) = ${t1}`, 'Muốn tìm số bị trừ, lấy hiệu cộng số trừ', add(a, b), `(${t1}) + (${t2})`, add(a, b, -1)] : [`(${t1}) - M(x) = ${t2}`, 'Muốn tìm số trừ, lấy số bị trừ trừ đi hiệu', add(a, b, -1), `(${t1}) - (${t2})`, add(b, a, -1)];
  return { ask: `Tìm đa thức $M(x)$ biết $${eq}$.`, field: { k: 'blanks', items: [{ label: '$M(x) =$', answer: A(m), type: 'expr' }] }, steps: [`${why}: $M(x) = ${calc}$.`, `Bỏ ngoặc${form === 1 ? '' : ', đổi dấu mọi hạng tử trong ngoặc thứ hai'}: $M(x) = ${opened(a, b, form === 1 ? 1 : -1)}$.`, `Thu gọn: $M(x) = ${T(m)}$.`], slips: wrongs(m, [bad, form === 2 ? 'Em đã lấy hiệu trừ số bị trừ, bị ngược.' : 'Xem lại vai trò của $M(x)$: phải cộng hay phải trừ?'], ...(form === 1 ? [] : [[half(a, b), 'Trước ngoặc là dấu trừ thì **mọi** hạng tử trong ngoặc đều đổi dấu.'] as [C, Rich]])) };
}
function sumThen(r: Rand): Ex {
  if (r.yes()) { // the third side of a triangle
    const [a, b, c] = until(() => [[r.int(1, 6), r.int(1, 3)], [r.int(1, 6), r.int(1, 3)], [r.int(1, 6), r.int(1, 3)]] as C[], ([x, y, z]) => [[x, y, z], [y, z, x], [x, z, y]].every(([s, t, w]) => s[1] + t[1] >= w[1] && s[0] + t[0] > w[0])); const p = add(add(a, b), c); const x = r.int(2, 8);
    return { ask: `Tam giác $ABC$ có chu vi $${T(p)}$ (cm), $AB = ${T(a)}$ (cm), $BC = ${T(b)}$ (cm) với $x > 0$. Tìm độ dài $CA$ theo $x$, rồi tính $CA$ khi $x = ${x}$.`, field: { k: 'blanks', items: [ex('$CA =$', c), { label: `Khi $x = ${x}$, $CA =$`, answer: val(c, x), unit: 'cm' }] }, steps: [`Lấy chu vi trừ hai cạnh đã biết: $CA = (${T(p)}) - (${T(a)}) - (${T(b)})$.`, `Bỏ ngoặc và thu gọn: $CA = ${S(...terms(p), ...terms(a).map((t) => mul(t, [-1])), ...terms(b).map((t) => mul(t, [-1])))} = ${T(c)}$ (cm).`, `Khi $x = ${x}$: $CA = ${work(c, x)}$ (cm).`], slips: wrongsWith(c, val(c, x), add(p, a, -1), x, 'Còn phải trừ cả cạnh $BC$.') };
  }
  const [a, b, x] = until(() => { const [s, t] = [rnd(r, 2, 6, true), rnd(r, 2, 6, true)]; t[2] = s[2]; const y = non0(r, 6); const k = s[1] - t[1]; t[0] = s[0] + k * y; return [s, t, [y]] as [C, C, C]; }, ([s, t]) => { const k = s[1] - t[1]; return Math.abs(k) > 1 && t[0] !== 0 && Math.abs(t[0]) <= 30; }); const d = add(a, b, -1);
  return { ask: `Cho $A(x) = ${T(a)}$ và $B(x) = ${T(b)}$. Tính $C(x) = A(x) - B(x)$ rồi tìm nghiệm của $C(x)$.`, field: { k: 'blanks', items: [ex('$C(x) =$', d), { label: 'Nghiệm: $x =$', answer: x[0] }] }, steps: [`$C(x) = (${T(a)}) - (${T(b)}) = ${opened(a, b, -1)}$.`, `Các hạng tử bậc hai triệt tiêu: $C(x) = ${T(d)}$.`, `$C(x) = 0$ khi $${T([0, d[1]])} = ${n(-d[0])}$, tức là $x = ${x[0]}$.`], slips: { [`${A(d)} | ${-x[0]}`]: 'Xem lại dấu khi chuyển vế.' } };
}
/** A slip for two boxes: a wrong expression and its value. */
function wrongsWith(right: C, v: number, bad: C, x: number, why: Rich): Record<string, Rich> { return A(right) === A(bad) || v === val(bad, x) ? {} : { [`${A(bad)} | ${val(bad, x)}`]: why }; }
function spot(r: Rand): Ex {
  const [a, b] = until(() => pairOf(r), ([, y]) => size(y) >= 2); const s = add(a, b, -1); const where = r.int(1, 3); const l: Rich[] = []; const why: Rich[] = [];
  // Step 1 opens the brackets, step 2 brings like terms together, step 3 collects them.
  const neg = terms(b).map((t) => mul(t, [-1])); const bad1 = terms(b).map((t, i) => (i ? t : mul(t, [-1]))); const list1 = where === 1 ? [...terms(a), ...bad1] : [...terms(a), ...neg];
  const g = byPower(list1); const flip = r.int(0, g.length - 1); const g2 = g.map((x, i) => (where === 2 && i === flip ? { ...x, g: x.g.map((t, j) => (j === x.g.length - 1 ? mul(t, [-1]) : t)) } : x)); const total2 = g2.flatMap((x) => x.g).reduce((x, y) => add(x, y), [0]);
  const slip3 = mono(r.pick([1, -1]) * r.int(1, 2), r.pick(g).d); const total3 = where === 3 ? add(total2, slip3) : total2; const moved = g[flip].g[g[flip].g.length - 1]; const group = g.find((t) => t.d === deg(slip3))!;
  const show = (m: typeof g) => m.map(({ g: e }, i) => `${i ? ' + ' : ''}${e.length > 1 || (i && top(e[0]) < 0) ? `(${S(...e)})` : T(e[0])}`).join('');
  l.push(`Bước 1: $= ${S(...list1)}$`, `Bước 2: $= ${show(g2)}$`, `Bước 3: $= ${T(total3)}$`);
  why.push('Bước 1 sai: trước ngoặc là dấu trừ nên mọi hạng tử trong ngoặc phải đổi dấu, ở đây chỉ đổi dấu hạng tử đầu.', `Bước 1 đúng. Bước 2 sai: khi nhóm các hạng tử cùng bậc phải giữ nguyên dấu, nhưng $${T(moved)}$ ở bước 1 đã bị viết thành $${T(mul(moved, [-1]))}$.`, `Hai bước đầu đúng. Bước 3 sai ở ${group.d ? `nhóm bậc ${group.d}` : 'nhóm các số'}: kết quả phải là $${T(mono(group.s, group.d))}$, bạn ấy lại ra $${T(mono(top(slip3) + group.s, group.d))}$.`);
  return { ask: `Tính $(${T(a)}) - (${T(b)})$. Một bạn làm như sau:\n${l.join('\n')}\nBước **đầu tiên** bị sai là bước nào?`, field: firstWrong(3, where), steps: [why[where - 1], `Làm đúng: $${opened(a, b, -1)} = ${T(s)}$.`] };
}

/* ---------- T7.7.05 ---------- */
function monoTimes(r: Rand): Ex {
  const m = mono(non0(r, 5), r.int(1, 3)); const c = until(() => rnd(r, 2, 6), (p) => size(p) >= 2 && Math.abs(top(m)) + size(p) > 3); const p = mul(m, c); const bad = add(mul(m, mono(top(c), deg(c))), add(c, mono(top(c), deg(c)), -1));
  return { ask: `Tính $${T(m)} \\cdot (${T(c)})$.`, field: { k: 'blanks', items: [{ answer: A(p), type: 'expr', form: 'expanded' }] }, steps: [`Nhân $${T(m)}$ với **từng** hạng tử trong ngoặc: ${terms(c).map((t) => `$${dots(src(m), src(t))} = ${T(mul(m, t))}$`).join('; ')}.`, `Cộng lại: $${T(p)}$.`], slips: wrongs(p, [bad, `Em mới nhân với hạng tử đầu. $${T(m)}$ phải nhân với mọi hạng tử trong ngoặc.`], ...(top(m) < 0 ? [[mul(m, c.map((x, i) => (i === deg(c) ? x : -x))), 'Xem lại dấu: nhân với số âm thì mọi hạng tử đều đổi dấu.'] as [C, Rich]] : [])) };
}
function polyTimes(r: Rand): Ex {
  const deg2 = r.yes(0.35); const [a, b] = until(() => [[non0(r, 7), r.pick([1, 1, 2, 3, -1])], deg2 ? rnd(r, 2, 5, true) : [non0(r, 7), r.pick([1, 1, 2, 3])]] as [C, C], ([x, y]) => size(mul(x, y)) >= 2 && T(x) !== T(y)); const p = mul(a, b); const pos = !deg2 && [...a, ...b].every((x) => x > 0);
  const ends = add(mul(mono(a[1], 1), mono(top(b), deg(b))), [a[0] * b[0]]);
  return { ask: `Tính $(${T(a)})(${T(b)})$.`, field: { k: 'blanks', items: [{ answer: A(p), type: 'expr', form: 'expanded' }] }, steps: [`Lấy từng hạng tử của đa thức thứ nhất nhân với đa thức thứ hai: $${share(a, b)}$.`, `Nhân ra: $${spread(a, b)}$.`, `Thu gọn các hạng tử cùng bậc: $${T(p)}$.`, ...(pos ? ['Kiểm tra bằng hình: tổng diện tích bốn ô đúng bằng kết quả.', area(a, b)] : [])], slips: wrongs(p, [ends, deg2 ? 'Mỗi hạng tử của đa thức này phải nhân với **mọi** hạng tử của đa thức kia, em còn thiếu các tích ở giữa.' : 'Em thiếu hai tích ở giữa. Có tất cả **bốn** tích.'], [mul([-a[0], a[1]], b), 'Xem lại dấu của các tích.']) };
}
function solveX(r: Rand): Ex {
  const k = r.pick([1, 1, 2]); const [p, s, c] = [non0(r, 7), non0(r, 7), non0(r, 7)]; const x = non0(r, 9); const left = mul([p, k], [s, 1]); const right = mul([0, k], [c, 1]); const d = add(left, right, -1); const m = d[1] ?? 0;
  if (Math.abs(m) < 2 || !d[0]) return solveX(r);
  const v = m * x + d[0];
  return { ask: `Tìm $x$ biết $(${T([p, k])})(${T([s, 1])}) - ${T([0, k])}(${T([c, 1])}) = ${n(v)}$.`, field: box(x, { label: '$x =$' }), steps: [`Nhân ra: $(${T([p, k])})(${T([s, 1])}) = ${T(left)}$ và $${T([0, k])}(${T([c, 1])}) = ${T(right)}$.`, `Trừ, nhớ đổi dấu: $${opened(left, right, -1)} = ${T(d)}$. Các hạng tử $x^2$ triệt tiêu.`, `$${T(d)} = ${n(v)}$ nên $${T([0, m])} = ${n(v - d[0])}$, suy ra $x = ${x}$.`], slips: slipsN(x, [[-x, 'Xem lại dấu ở bước cuối.'], ...(left[1] + right[1] && Number.isInteger(((v - left[0]) / (left[1] + right[1])) * 1000) ? [[(v - left[0]) / (left[1] + right[1]), `Khi bỏ ngoặc có dấu trừ phía trước, $${T([0, right[1]])}$ phải đổi dấu.`] as [number, Rich]] : [])]) };
}
function noX(r: Rand): Ex {
  const k = r.pick([1, 1, 2, 3]); const [p, s, c] = until(() => [non0(r, 7), non0(r, 7), non0(r, 9)], ([a, b]) => a + k * b !== 0); const left = mul([p, k], [s, 1]); const mid = p + k * s; const v = p * s - c; const inner: C = [mid, k];
  const E = `(${T([p, k])})(${T([s, 1])}) - x(${T(inner)})${plus(-c)}`;
  return { ask: `Giá trị của biểu thức sau không phụ thuộc vào $x$. Tìm giá trị đó.\n$${E}$`, field: box(v), steps: [`Nhân ra: $(${T([p, k])})(${T([s, 1])}) = ${T(left)}$ và $x(${T(inner)}) = ${T([0, ...inner])}$.`, `Thay vào: $${S(...terms(left), ...terms([0, ...inner]).map((t) => mul(t, [-1])), [-c])}$.`, `Các hạng tử chứa $x$ triệt tiêu hết, còn $${chain(S([p * s], [-c]), n(v))}$. Vì không còn $x$ nên $x$ lấy giá trị nào biểu thức cũng bằng $${n(v)}$.`, 'Tự kiểm tra: thay $x = 0$ vào đề bài sẽ được đúng số này.'], slips: slipsN(v, [[p * s + c, `Xem lại số hạng tự do cuối cùng: là $${n(-c)}$.`], [p * s, `Em quên số hạng $${n(-c)}$ ở cuối.`]]) };
}
function garden(r: Rand): Ex {
  const [a, b] = [r.int(2, 15), r.int(1, 3)]; const [w, h]: C[] = [[a, 1], [0, 1]]; const outer = [add(w, [2 * b]), add(h, [2 * b])]; const s = add(mul(outer[0], outer[1]), mul(w, h), -1); const [x0, y0, W, H, t] = [58, 30, 220, 130, 24];
  const fig = svg(W + 110, H + 66, `Vườn hoa hình chữ nhật có hai cạnh ${plain(w)} và x, xung quanh là lối đi rộng ${b} m`, rect(x0, y0, W, H, 'l1 p5'), rect(x0 + t, y0 + t, W - 2 * t, H - 2 * t, 'l1 p4'), text([x0 + W / 2, y0 + H / 2 + 6], 'Vườn hoa'), text([x0 + W / 2, y0 + t + 18], plain(w), { size: 15, cls: 't2' }), text([x0 + t + 8, y0 + H / 2 + 5], 'x', { at: 'start', size: 15, cls: 't2' }), seg([x0 + W - t, y0 + H - 34], [x0 + W, y0 + H - 34], 'l3'), text([x0 + W + 6, y0 + H - 29], `${b} m`, { at: 'start', size: 14, cls: 't3' }), text([x0 + W / 2, y0 + H + 20], 'Lối đi', { size: 14, cls: 't5' }));
  return { ask: `Một vườn hoa hình chữ nhật có chiều rộng $x$ (m), chiều dài $${T(w)}$ (m). Xung quanh vườn, ở phía ngoài, có lối đi rộng $${b}$ m. Viết đa thức thu gọn biểu diễn diện tích lối đi ($\\text{m}^2$).`, fig, field: { k: 'blanks', items: [{ answer: A(s), type: 'expr', form: 'expanded', unit: '$\\text{m}^2$' }] }, steps: [`Kể cả lối đi, chiều dài và chiều rộng đều tăng thêm $2 \\cdot ${b} = ${2 * b}$ (m), vì lối đi có ở cả hai phía. Chiều dài là $${T(outer[0])}$, chiều rộng là $${T(outer[1])}$.`, `Diện tích cả khu: $(${T(outer[0])})(${T(outer[1])}) = ${T(mul(outer[0], outer[1]))}$.`, `Diện tích vườn hoa: $x(${T(w)}) = ${T(mul(w, h))}$.`, `Diện tích lối đi: $(${T(mul(outer[0], outer[1]))}) - (${T(mul(w, h))}) = ${T(s)}$ ($\\text{m}^2$).`], slips: wrongs(s, [add(mul(add(w, [b]), add(h, [b])), mul(w, h), -1), `Lối đi có ở **cả hai phía**, nên mỗi chiều thêm $2 \\cdot ${b}$ m, không phải $${b}$ m.`], [mul(outer[0], outer[1]), 'Đây là diện tích cả khu, chưa trừ vườn hoa.']) };
}

/* ---------- T7.7.06 ---------- */
function byMono(r: Rand): Ex {
  const m = mono(r.pick([2, 3, 4, 5, -2, -3, 1, -1]), r.int(1, 3)); const single = r.yes(0.3); const c = single ? mono(non0(r, 8), r.int(1, 4)) : until(() => rnd(r, 2, 6), (p) => size(p) >= 2); const a = mul(m, c); const last = terms(c)[size(c) - 1];
  return { ask: `Tính $${single ? T(a) : `(${T(a)})`} : ${B(m)}$.`, field: { k: 'blanks', items: [{ answer: A(c), type: 'expr', form: 'expanded' }] }, steps: single ? [`Chia hệ số: $${n(top(a))} : ${br(top(m))} = ${n(top(c))}$.`, `Chia hai lũy thừa cùng cơ số thì trừ số mũ: $${T(mono(1, deg(a)))} : ${T(mono(1, deg(m)))} = ${T(mono(1, deg(c)))}$.`, `Kết quả: $${T(c)}$.`] : [`Chia **từng** hạng tử cho $${T(m)}$: ${terms(a).map((t) => `$${T(t)} : ${B(m)} = ${T(mul([1], divide(t, m).q))}$`).join('; ')}.`, `Cộng lại: $${T(c)}$.`], slips: wrongs(c, ...((single ? [[mono(top(c), deg(a) + deg(m)), 'Chia hai lũy thừa cùng cơ số thì **trừ** số mũ.']] : [[add(c, last, -1), `$${T(terms(a)[size(a) - 1])}$ cũng phải chia cho $${T(m)}$, được $${T(last)}$ chứ không mất đi.`], [add(c, mul(last, [-1]), 2), 'Xem lại dấu của hạng tử cuối.']]) as [C, Rich][])) };
}
function exact(r: Rand): Ex {
  const gap = r.yes(0.4); const [b, c] = until(() => [r.yes(0.75) ? [non0(r, 5), r.pick([1, 1, 1, 2])] : rnd(r, 2, 3, true).map((x, i) => (i === 2 ? 1 : x)), rnd(r, r.pick([1, 2, 2]), 5, true)] as [C, C], ([x, y]) => { const p = mul(x, y); return deg(p) >= 2 && deg(p) <= 4 && Math.max(...p.map(Math.abs)) <= 40 && deg(y) >= 1 && (gap ? p.slice(0, -1).some((k) => !k) && p[0] !== 0 : p.every((k) => k !== 0)); }); const a = mul(b, c);
  const { steps } = divide(a, b); const other = divide(a, b.map((x, i) => (i === deg(b) ? x : -x))).q; const miss = a.map((k, i) => (k ? -1 : i)).filter((i) => i > 0);
  return { ask: `Đặt tính rồi tính $(${T(a)}) : (${T(b)})$.`, field: { k: 'blanks', items: [{ answer: A(c), type: 'expr', form: 'expanded' }] }, steps: [...(miss.length ? [`Đa thức bị chia khuyết bậc ${miss.reverse().join('; ')}: để trống cột đó hoặc viết $${miss.map((i) => `0${T(mono(1, i))}`).join('; ')}$ cho khỏi lệch cột.`] : []), ...told(b, steps), long(a, b), `Dư bằng 0. Thử lại: $(${T(b)})(${T(c)}) = ${T(a)}$.`], slips: other.every(Number.isInteger) ? wrongs(c, [other, 'Ở các bước trừ, em mới trừ hạng tử đầu, còn các hạng tử sau thì lại cộng. Phải trừ cả dòng: mọi hạng tử đều đổi dấu.']) : {} };
}
function sideOf(r: Rand): Ex {
  const [w, l] = until(() => [[non0(r, 4), 1], [r.int(-3, 9), r.int(1, 3)]] as C[], ([a, b]) => T(a) !== T(b) && b[0] !== 0); const s = mul(w, l); const x = r.int(5, 12); const { steps } = divide(s, w);
  return { ask: `Một hình chữ nhật có diện tích $${T(s)}$ ($\\text{cm}^2$) và một cạnh dài $${T(w)}$ (cm), với $x > 4$. Tìm cạnh kia theo $x$, rồi tính cạnh đó khi $x = ${x}$.`, field: { k: 'blanks', items: [ex('Cạnh kia:', l, 'expanded'), { label: `Khi $x = ${x}$:`, answer: val(l, x), unit: 'cm' }] }, steps: [`Cạnh kia bằng diện tích chia cho cạnh đã biết: $(${T(s)}) : (${T(w)})$.`, ...told(w, steps), long(s, w), `Cạnh kia là $${T(l)}$ (cm). Khi $x = ${x}$: $${work(l, x)}$ (cm).`] };
}

/* ---------- T7.7.07 ---------- */
function withRest(r: Rand): Ex {
  const two = r.yes(0.4); const [b, c, s] = until(() => [two ? [r.int(-3, 3), r.int(-3, 3), 1] : [non0(r, 5), r.pick([1, 1, 2])], rnd(r, r.pick(two ? [1, 1, 2] : [1, 2, 2]), 4, true), two ? [r.int(-6, 6), r.int(-5, 5)] : [non0(r, 9)]] as [C, C, C], ([x, y, z]) => { const p = add(mul(x, y), z); return !zero(z) && size(x) >= 2 && size(p) >= 3 && Math.max(...p.map(Math.abs)) <= 35; }); const a = add(mul(b, c), s); const { steps, r: R } = divide(a, b); const early = steps.length > 1 ? steps[steps.length - 2] : null; const q1 = early ? steps.slice(0, -1).reduce((t, x) => add(t, x.t), [0]) : null;
  return { ask: `Chia $A(x) = ${T(a)}$ cho $B(x) = ${T(b)}$. Tìm thương $Q(x)$ và dư $R(x)$.`, field: { k: 'blanks', items: [ex('$Q(x) =$', c, 'expanded'), ex('$R(x) =$', R)] }, steps: [...told(b, steps), long(a, b), `$${T(R)}$ có bậc ${deg(R)}, nhỏ hơn bậc ${deg(b)} của $B(x)$, nên dừng lại. $Q(x) = ${T(c)}$, $R(x) = ${T(R)}$.`, `Viết lại: $${T(a)} = (${T(b)})(${T(c)})${size(R) > 1 ? ` + (${T(R)})` : top(R) < 0 ? ` - ${T(mul(R, [-1]))}` : ` + ${T(R)}`}$.`], ...(early && q1 ? { slips: { [`${A(q1)} | ${A(early.rest)}`]: `Dư $${T(early.rest)}$ có bậc ${deg(early.rest)}, chưa nhỏ hơn bậc ${deg(b)} của $B(x)$. Phải chia tiếp.` } } : {}) };
}
function mFor(r: Rand): Ex {
  const two = r.yes(0.35); const [b, c] = until(() => [two ? [r.int(-3, 3), non0(r, 3), 1] : [non0(r, 4), r.pick([1, 1, 1, 2])], rnd(r, two ? 1 : 2, 4, true)] as [C, C], ([x, y]) => { const p = mul(x, y); return p[0] !== 0 && size(p) >= 3 && Math.max(...p.map(Math.abs)) <= 30; }); const a = mul(b, c); const m = a[0]; const rest = [0, ...a.slice(1)]; const { steps } = divide(rest, b); const R = steps[steps.length - 1].rest;
  if (r.yes(0.35)) { const d = non0(r, 5); return { ask: `Tìm $m$ để đa thức $${T(rest)} + m$ chia cho $${T(b)}$ có dư là $${d}$.`, field: box(m + d, { label: '$m =$' }), steps: [`Đặt tính chia $${T(rest)} + m$ cho $${T(b)}$, coi $m$ như một số. Các bước chia không đụng đến $m$ cho tới bước cuối:`, ...told(b, steps), `Thêm $m$ vào: thương là $${T(c)}$, dư là $m${plus(R[0] ?? 0)}$.`, `Dư bằng $${d}$: $m${plus(R[0])} = ${d}$, suy ra $m = ${n(m + d)}$.`], slips: slipsN(m + d, [[m, 'Với số này phép chia hết. Đề yêu cầu dư khác 0.'], [m - d, 'Xem lại dấu khi chuyển vế.']]) }; }
  return { ask: `Tìm $m$ để đa thức $${T(rest)} + m$ chia hết cho đa thức $${T(b)}$.`, field: box(m, { label: '$m =$' }), steps: [`Đặt tính chia $${T(rest)} + m$ cho $${T(b)}$, coi $m$ như một số. Các bước chia không đụng đến $m$ cho tới bước cuối:`, ...told(b, steps), `Thêm $m$ vào: thương là $${T(c)}$, dư là $m${plus(R[0])}$.`, `Chia hết khi dư bằng 0: $m${plus(R[0])} = 0$, suy ra $m = ${n(m)}$.`], slips: slipsN(m, [[-m, 'Dư là $m$ cộng với phần còn lại. Xem lại dấu khi chuyển vế.']]) };
}
const divs = (k: number) => { const l: number[] = []; for (let d = 1; d <= Math.abs(k); d++) if (k % d === 0) l.push(d, -d); return l.sort((a, b) => a - b); };
function wholeX(r: Rand): Ex {
  const a = r.pick([1, 1, 2]); const k = a === 1 ? non0(r, 6) : r.pick([1, -1, 3, -3, 5, -5]); const s = r.pick([2, 3, 4, 5, 6, 7, 8, 9, 10]) * r.pick([1, 1, -1]); const lin = r.yes(0.4); const Q: C = lin ? [non0(r, 4), r.pick([1, 2])] : [non0(r, 6)]; const b: C = [k, a]; const A1 = add(mul(b, Q), [s]); const ds = divs(s); const good = ds.filter((d) => (d - k) % a === 0); const xs = good.map((d) => (d - k) / a).sort((x, y) => x - y); const posX = good.filter((d) => d > 0).map((d) => (d - k) / a);
  return { ask: `Tìm tất cả các số nguyên $x$ để giá trị của $\\frac{${T(A1)}}{${T(b)}}$ là số nguyên.`, field: { k: 'set', answer: xs, label: '$x =$' }, steps: [`Chia tử cho mẫu: $${T(A1)} = (${T(b)})${size(Q) > 1 || Q[0] < 0 ? `(${T(Q)})` : ` \\cdot ${T(Q)}`}${plus(s)}$.`, `Vậy $\\frac{${T(A1)}}{${T(b)}} = ${T(Q)}${s < 0 ? ' - ' : ' + '}\\frac{${Math.abs(s)}}{${T(b)}}$. ${size(Q) > 1 || deg(Q) ? `Khi $x$ nguyên thì $${T(Q)}$ nguyên` : `$${T(Q)}$ đã là số nguyên`}, nên chỉ cần $${T(b)}$ là ước của $${Math.abs(s)}$.`, `Các ước của $${Math.abs(s)}$: $${ds.join('; ')}$.${good.length < ds.length ? ` $${T(b)}$ luôn là số lẻ nên chỉ lấy các ước lẻ: $${good.join('; ')}$.` : ''}`, `Cho $${T(b)}$ lần lượt bằng các số đó: ${[...good].map((d) => `$${T(b)} = ${d}$ thì $x = ${(d - k) / a}$`).join('; ')}.`, `Vậy các số nguyên cần tìm là $${xs.join('; ')}$.`], slips: { [posX.join('; ')]: 'Em mới xét các ước dương. Các ước **âm** cũng làm cho phân số nguyên.' } };
}

/* ---------- T7.7.08 ---------- */
const by = (a: number) => T([-a, 1]);
function bezout(r: Rand): Ex {
  const form = r.int(0, 2); const rule = (a: number) => (a < 0 ? `$x + ${-a} = x - (${a})$, nên dư là $P(${a})$.` : `Dư khi chia $P(x)$ cho $x - ${a}$ là $P(${a})$.`);
  if (form === 0) { const a = r.pick([1, -1, 2, -2, 3, -3]); const c = until(() => rnd(r, r.int(3, 4), 5), (p) => size(p) >= 3 && Math.abs(val(p, a)) <= 200 && val(p, a) !== val(p, -a)); const v = val(c, a); return { ask: `Không đặt tính chia, tìm dư khi chia $P(x) = ${T(c)}$ cho $${by(a)}$.`, field: box(v), steps: [rule(a), `$P(${a}) = ${work(c, a)}$.`, `Vậy dư là $${n(v)}$.`], slips: slipsN(v, [[val(c, -a), `Em đã thay $x = ${-a}$. Chia cho $${by(a)}$ thì phải thay số làm cho $${by(a)} = 0$, tức là $x = ${a}$.`], [c[0], 'Đây là $P(0)$, tức là hệ số tự do.']]) }; }
  if (form === 1) { const a = r.pick([1, -1]); const [e, f, g] = until(() => [r.int(20, 99), r.int(5, 19), r.int(1, 4)], (l) => l[0] % 2 !== l[1] % 2 || r.yes(0.3)); const [k, l, m, h] = [r.pick([1, 2, 3]), non0(r, 6), non0(r, 6), non0(r, 9)]; const list: [number, number][] = [[k, e], [l, f], [m, g], [h, 0]]; const at = (x: number) => list.reduce((s, [c, i]) => s + c * (x < 0 && i % 2 ? -1 : 1), 0); const v = at(a); const P = J(...list.map(([c, i]) => `${c}*x^${i}`)); const vals = list.map(([c, i]) => [c * (a < 0 && i % 2 ? -1 : 1)]);
    return { ask: `Tìm dư khi chia $P(x) = ${P}$ cho $${by(a)}$.`, field: box(v), steps: [`Đặt tính với bậc $${e}$ thì quá dài. ${rule(a)}`, a > 0 ? 'Mọi lũy thừa của 1 đều bằng 1, nên $P(1)$ là tổng các hệ số.' : '$(-1)$ mũ chẵn bằng $1$, mũ lẻ bằng $-1$.', `$P(${a}) = ${chain(S(...vals), n(v))}$. Vậy dư là $${n(v)}$.`], slips: slipsN(v, [[at(-a), `Chia cho $${by(a)}$ thì thay $x = ${a}$, không phải $x = ${-a}$.`]]) }; }
  const [a, b] = until(() => [r.int(-3, 3), r.int(-3, 3)], ([x, y]) => x < y); const [u1, w] = [non0(r, 5), r.int(-6, 6)]; const [va, vb] = [u1 * a + w, u1 * b + w]; const R: C = [w, u1];
  return { ask: `Đa thức $P(x)$ chia cho $${by(a)}$ dư $${n(va)}$, chia cho $${by(b)}$ dư $${n(vb)}$. Tìm dư khi chia $P(x)$ cho $${factor(a, b)}$.`, field: { k: 'blanks', items: [{ label: 'Dư:', answer: A(R), type: 'expr' }] }, steps: [`Đa thức chia có bậc 2 nên dư có bậc nhỏ hơn 2, viết dạng $mx + k$: $P(x) = ${factor(a, b)} \\cdot Q(x) + mx + k$.`, `Thay $x = ${a}$ và $x = ${b}$, tích đầu bằng 0: $${lin(a)} = ${n(va)}$ và $${lin(b)} = ${n(vb)}$.`, `Lấy đẳng thức sau trừ đẳng thức trước: ${b - a === 1 ? '' : `$${b - a}m = ${n(vb - va)}$ nên `}$m = ${u1}$. Từ đó $k = ${n(w)}$.`, `Vậy dư là $${T(R)}$.`], slips: wrongs(R, [[va * vb], 'Không nhân hai số dư với nhau được. Dư khi chia cho đa thức bậc 2 thường là đa thức bậc nhất.'], [[va + vb], 'Không cộng hai số dư với nhau được. Hãy đặt dư là $mx + k$.']) };
}
const factor = (a: number, b: number) => [a, b].sort((x, y) => (x === 0 ? -1 : y === 0 ? 1 : 0)).map((x) => (x ? `(${by(x)})` : 'x')).join('');
const lin = (a: number, m = 'm', k = 'k') => (a === 0 ? k : `${a === 1 ? '' : a === -1 ? '-' : a}${m} + ${k}`);
function coefSum(r: Rand): Ex {
  const c = until(() => [non0(r, 7), non0(r, 7), non0(r, 5)], (p) => [1, -1, 0, 2, -2, 3].includes(val(p, 1)) && Math.abs(val(p, -1)) <= 12); const v = val(c, 1); const e = Math.abs(v) < 2 ? r.pick([10, 11, 20, 25, 50, 99, 100, 2025, 2026]) : r.int(3, 6); const s = v ** e; const P = `(${T(c)})^{${e}}`; const form = r.int(0, 2);
  if (form === 0) return { ask: `Khai triển và thu gọn $P(x) = ${P}$ thành đa thức. Tính tổng tất cả các hệ số của đa thức đó (kể cả hệ số tự do).`, field: box(s || 0), steps: ['Thay $x = 1$ thì mọi lũy thừa của $x$ đều bằng 1, nên $P(1)$ đúng bằng tổng các hệ số. Không cần khai triển.', `$P(1) = (${S(...terms(c).map((t) => [val(t, 1)]))})^{${e}} = ${br(v)}^{${e}} = ${n(s || 0)}$.`], slips: slipsN(s || 0, [[v * e, `$${br(v)}^{${e}}$ là tích của $${e}$ thừa số, không phải $${v} \\cdot ${e}$.`], [v, `Đây là tổng các hệ số trong ngoặc, còn phải nâng lên lũy thừa $${e}$.`]]) };
  if (form === 1) { const k = r.pick([2, 3, 4]); const o = c[0]; const w = o ** k; return { ask: `Khai triển và thu gọn $P(x) = (${T(c)})^{${k}}$ thành đa thức. Tìm hệ số tự do và tổng tất cả các hệ số của đa thức đó.`, field: { k: 'blanks', items: [{ label: 'Hệ số tự do:', answer: w }, { label: 'Tổng các hệ số:', answer: v ** k || 0 }] }, steps: [`Hệ số tự do là $P(0)$: $P(0) = ${br(o)}^{${k}} = ${n(w)}$.`, `Tổng các hệ số là $P(1)$: $P(1) = ${br(v)}^{${k}} = ${n(v ** k || 0)}$.`], slips: { ...(o ** k === v ** k ? {} : { [`${v ** k || 0} | ${w}`]: 'Em đã đổi chỗ: $P(0)$ là hệ số tự do, $P(1)$ là tổng các hệ số.' }) } }; }
  const k = r.pick([2, 3, 4]); const d = until(() => [non0(r, 4), non0(r, 4), r.pick([0, 1, 1, 2, -1])], (p) => Math.abs(val(p, 1)) <= 5 && Math.abs(val(p, -1)) <= 5 && val(p, 1) !== val(p, -1) && val(p, 1) !== -val(p, -1)); const [x, y] = [val(d, 1) ** k || 0, val(d, -1) ** k || 0]; const even = (x + y) / 2;
  return { ask: `Khai triển và thu gọn $P(x) = (${T(d)})^{${k}}$ thành đa thức. Tính tổng các hệ số của những hạng tử bậc **chẵn** (kể cả hệ số tự do).`, field: box(even), steps: [`$P(1)$ là tổng tất cả các hệ số: $P(1) = ${br(val(d, 1))}^{${k}} = ${n(x)}$.`, `$P(-1)$ giữ nguyên hệ số bậc chẵn, đổi dấu hệ số bậc lẻ: $P(-1) = ${br(val(d, -1))}^{${k}} = ${n(y)}$.`, `Cộng lại, các hệ số bậc lẻ triệt tiêu, hệ số bậc chẵn được tính hai lần: $\\frac{${n(x)}${plus(y)}}{2} = ${n(even)}$.`], slips: slipsN(even, [[x, 'Đây là tổng **tất cả** các hệ số.'], [(x - y) / 2, 'Đây là tổng các hệ số bậc **lẻ**.'], [x + y, 'Em quên chia đôi.']]) };
}
function fromValues(r: Rand): Ex {
  const form = r.int(0, 2);
  if (form === 0) { const [a, b, x, y] = until(() => [non0(r, 6), non0(r, 9), r.int(-3, 4), r.int(-3, 4)], (l) => l[2] < l[3]); const c = [b, a]; return { ask: `Tìm đa thức bậc nhất $P(x) = ax + b$ biết $P(${x}) = ${val(c, x)}$ và $P(${y}) = ${val(c, y)}$.`, field: { k: 'blanks', items: [{ label: '$a =$', answer: a }, { label: '$b =$', answer: b }] }, steps: [`Thay số: $${lin(x, 'a', 'b')} = ${val(c, x)}$ và $${lin(y, 'a', 'b')} = ${val(c, y)}$.`, `Lấy đẳng thức sau trừ đẳng thức trước, $b$ mất đi: ${y - x === 1 ? '' : `$${y - x}a = ${val(c, y) - val(c, x)}$, nên `}$a = ${a}$.`, `Thay lại: $b = ${chain(S([val(c, y)], [-a * y]), n(b))}$. Vậy $P(x) = ${T(c)}$.`] }; }
  if (form === 1) { const c = until(() => rnd(r, 2, 6, true), (p) => Math.abs(top(p)) <= 4); const [p, m] = [val(c, 1), val(c, -1)]; return { ask: `Tìm đa thức $P(x) = ax^2 + bx + c$ biết $P(0) = ${c[0]}$; $P(1) = ${p}$; $P(-1) = ${m}$.`, field: { k: 'blanks', items: [{ label: '$a =$', answer: c[2] }, { label: '$b =$', answer: c[1] }, { label: '$c =$', answer: c[0] }] }, steps: [`$P(0) = c$ nên $c = ${c[0]}$.`, `$P(1) = a + b + c = ${p}$ nên $a + b = ${p}${plus(-c[0])} = ${p - c[0]}$. $P(-1) = a - b + c = ${m}$ nên $a - b = ${m}${plus(-c[0])} = ${m - c[0]}$.`, `Cộng hai kết quả: $2a = ${2 * c[2]}$ nên $a = ${c[2]}$. Suy ra $b = ${p - c[0]}${plus(-c[2])} = ${c[1]}$.`, `Vậy $P(x) = ${T(c)}$.`], slips: { [`${c[2]} | ${-c[1]} | ${c[0]}`]: 'Xem lại dấu của $b$: thay $x = -1$ thì $bx = -b$.' } }; }
  const [a, b, k, t] = until(() => [non0(r, 5), non0(r, 6), r.pick([2, 3, -2]), r.pick([1, 2, 3])], ([x, y, m]) => (x * (1 - m) !== 0) && (y * (1 + m) !== 0)); const g: C = [b * (1 + k), a * (1 - k)]; const f = (x: number) => a * x + b; const [g1, g2] = [val(g, t), val(g, -t)]; const K = k < 0 ? ` - ${-k}` : ` + ${k}`;
  return { ask: `Với mọi $x$, đa thức $P(x)$ thỏa mãn $P(x)${K}P(-x) = ${T(g)}$. Tính $P(${t})$.`, field: box(f(t)), steps: [`Đẳng thức đúng với mọi $x$ nên được chọn $x$ tùy ý. Thay $x = ${t}$: $P(${t})${K}P(${-t}) = ${n(g1)}$.`, `Thay $x = ${-t}$: $P(${-t})${K}P(${t}) = ${n(g2)}$, tức là $P(${-t}) = ${n(g2)}${k < 0 ? ' + ' : ' - '}${Math.abs(k)}P(${t})$.`, `Thế vào đẳng thức đầu: $P(${t})${K}\\left(${n(g2)}${k < 0 ? ' + ' : ' - '}${Math.abs(k)}P(${t})\\right) = ${n(g1)}$.`, `Thu gọn: $${1 - k * k}P(${t}) = ${g2 ? `${n(g1)}${plus(-k * g2)} = ` : ''}${n(g1 - k * g2)}$, nên $P(${t}) = ${n(f(t))}$.`], slips: slipsN(f(t), [[g1, `Đây là giá trị của cả vế phải khi $x = ${t}$, chưa phải $P(${t})$.`], [f(-t), `Đây là $P(${-t})$.`]]) };
}
function twoLetters(r: Rand): Ex {
  const [p, s, t] = until(() => [non0(r, 3), non0(r, 3), non0(r, 4)], ([x, y]) => x < y); const c = mul(mul([-p, 1], [-s, 1]), [-t, 1]); const [k, b, a] = c;
  if (!a || !b) return twoLetters(r);
  // p³ + ap² + bp + k = 0 divided by p gives pa + b = -p² - k/p.
  const rhs = (x: number) => -(x * x) - k / x; const eq = (x: number) => `${br(x)}^3 + a \\cdot ${br(x)}^2 + b \\cdot ${br(x)}${plus(k)} = 0`; const M = (x: number) => lin(x, 'a', 'b'); const halfway = (x: number) => `${x === 1 ? 'Tính ra' : `Chia hai vế cho $${x}$`}: $${x * x}${x < 0 ? ' - ' : ' + '}${Math.abs(x) === 1 ? '' : Math.abs(x)}a + b${plus(k / x)} = 0$, nên $${M(x)} = ${n(rhs(x))}$.`;
  return { ask: `Tìm $a, b$ để đa thức $P(x) = x^3 + ax^2 + bx${plus(k)}$ chia hết cho $(${by(p)})(${by(s)})$.`, field: { k: 'blanks', items: [{ label: '$a =$', answer: a }, { label: '$b =$', answer: b }] }, steps: [`$P(x)$ chia hết cho cả $${by(p)}$ và $${by(s)}$ nên $P(${p}) = 0$ và $P(${s}) = 0$.`, `$P(${p}) = 0$: $${eq(p)}$. ${halfway(p)}`, `$P(${s}) = 0$: $${eq(s)}$. ${halfway(s)}`, `Trừ hai đẳng thức, $b$ mất đi: ${s - p === 1 ? '' : `$${s - p}a = ${n(rhs(s) - rhs(p))}$, nên `}$a = ${a}$. Thay lại được $b = ${b}$.`, `Thử lại: $P(x) = ${T(c)} = (${by(p)})(${by(s)})(${by(t)})$.`] };
}

const chapter: Chapter = {
  id: 'T7.7', name: 'Biểu thức đại số và đa thức một biến', lessons: [
    {
      id: 'T7.7.01', title: 'Biểu thức đại số', use: 'Viết một công thức dùng được cho mọi số: tính tiền, quãng đường, diện tích.', need: ['T7.1.06'],
      core: [
        '**Biểu thức đại số** gồm các số và các chữ nối với nhau bởi phép tính. Chữ thay cho một số chưa biết hoặc thay đổi được, gọi là **biến**.',
        { table: [['Lời văn', 'Biểu thức'], ['Tổng của $x$ và 5', '$x + 5$'], ['5 lần $x$', '$5x$'], ['Bình phương của tổng $x$ và 5', '$(x + 5)^2$'], ['Tổng các bình phương của $x$ và 5', '$x^2 + 5^2$']] },
        'Dấu nhân giữa số và chữ, giữa hai chữ thường bỏ đi: $5 \\cdot x = 5x$; $x \\cdot y = xy$. Viết $x$ thay cho $1 \\cdot x$.',
        '**Tính giá trị tại** $x = a$: thay mọi chữ $x$ bằng $a$ rồi tính. Số âm, phân số phải đặt trong **ngoặc**.',
      ],
      why: ['Chữ giữ chỗ cho một con số. Khi biết số đó, ta đặt nó vào đúng chỗ của chữ và mọi phép tính giữ nguyên thứ tự: lũy thừa, rồi nhân chia, rồi cộng trừ.', 'Vì sao cần ngoặc? $x^2$ nghĩa là $x \\cdot x$. Với $x = -3$ thì đó là $(-3) \\cdot (-3) = 9$. Viết $-3^2$ thì chỉ số 3 được bình phương, ra $-9$.'],
      example: { ask: 'Tính giá trị của biểu thức $2x^2 - 5x + 1$ tại $x = -3$.', steps: ['Thay $x$ bằng $(-3)$: $2 \\cdot (-3)^2 - 5 \\cdot (-3) + 1$.', 'Lũy thừa trước: $(-3)^2 = 9$. Rồi đến nhân: $2 \\cdot 9 = 18$ và $-5 \\cdot (-3) = 15$.', 'Cộng lại: $18 + 15 + 1 = 34$.'] },
      mistakes: ['Thay số âm mà không đặt ngoặc: $-3^2 = -9$ nhưng $(-3)^2 = 9$.', 'Bình phương luôn cả hệ số: tại $x = 3$ thì $2x^2 = 2 \\cdot 9 = 18$, không phải $6^2 = 36$.', 'Đọc nhầm "bình phương của tổng" với "tổng các bình phương".'],
      kinds: [
        { id: 'T7.7.01a', name: 'Tính giá trị của biểu thức', lv: [1, 2], gen: evaluate },
        { id: 'T7.7.01b', name: 'Viết biểu thức cho lời văn', lv: [2], gen: express, bank: [
          { lv: 2, ask: 'Ghép mỗi câu với biểu thức của nó.', field: { k: 'match', pairs: [['Bình phương của hiệu $x$ và $y$', '$(x - y)^2$'], ['Hiệu các bình phương của $x$ và $y$', '$x^2 - y^2$'], ['Hai lần tích của $x$ và $y$', '$2xy$'], ['Tổng của $x$ và hai lần $y$', '$x + 2y$']] }, steps: ['Từ đứng **đầu** câu là phép tính làm **sau cùng**. "Bình phương của hiệu": tính hiệu trước, bình phương sau nên cần ngoặc.', '"Hiệu các bình phương": bình phương từng số rồi mới trừ.'] },
          q(2, 'Biểu thức nào biểu thị "tích của tổng $a$ và $b$ với hiệu $a$ và $b$"?', '$(a + b)(a - b)$', ['$a + b \\cdot a - b$', '$ab(a - b)$', '$(a + b) - (a - b)$'], 'Tính tổng $a + b$ và hiệu $a - b$ trước, rồi nhân hai kết quả, nên cả hai phải nằm trong ngoặc.', 'Không có ngoặc thì $a + b \\cdot a - b$ chỉ nhân $b$ với $a$.'),
          q(2, 'Giá một chiếc áo là $x$ nghìn đồng. Cửa hàng giảm giá $20\\%$. Biểu thức nào cho giá sau khi giảm (nghìn đồng)?', '$0,8x$', ['$x - 20$', '$0,2x$', '$x - 0,2$'], 'Giảm $20\\%$ của $x$ là giảm $0,2x$, còn lại $x - 0,2x = 0,8x$.', '$0,2x$ là số tiền được giảm. $x - 20$ là giảm 20 nghìn đồng, khác với giảm $20\\%$.'),
        ] },
        { id: 'T7.7.01c', name: 'Đọc hiểu biểu thức', lv: [1], bank: [
          q(1, 'Biểu thức nào là "nửa tổng của $x$ và $y$"?', '$\\frac{x + y}{2}$', ['$\\frac{x}{2} + y$', '$2(x + y)$', '$x + \\frac{y}{2}$'], 'Tính tổng $x + y$ trước rồi chia cho 2, nên cả tổng nằm trên tử.', '$\\frac{x}{2} + y$ chỉ lấy nửa của $x$.'),
          q(1, 'Cách viết gọn nào đúng?', '$x \\cdot 3 \\cdot y = 3xy$', ['$x + x + x = x^3$', '$x \\cdot x = 2x$', '$1 \\cdot x = 1 + x$'], 'Số viết trước, bỏ dấu nhân: $x \\cdot 3 \\cdot y = 3xy$.', '$x + x + x = 3x$ và $x \\cdot x = x^2$. Cộng nhiều lần là nhân, nhân nhiều lần mới là lũy thừa.'),
          tf(1, 'Xét biểu thức $E = 3x^2 - 4y$.', [['Các biến của $E$ là $x$ và $y$.', true, 'Hai chữ có trong biểu thức là $x$ và $y$.'], ['$3x^2$ nghĩa là $3x \\cdot 3x$.', false, '$3x^2 = 3 \\cdot x \\cdot x$. Chỉ $x$ được bình phương.'], ['$4y$ nghĩa là $4 \\cdot y$.', true, 'Dấu nhân giữa số và chữ được bỏ đi.'], ['Tại $x = 0$; $y = 0$ thì $E = -1$.', false, '$3 \\cdot 0^2 - 4 \\cdot 0 = 0$, không phải $3 - 4$.']], 'Khi đọc biểu thức, nhớ dấu nhân bị ẩn và phạm vi của số mũ.'),
          q(1, 'Quãng đường đi được sau $t$ giờ với tốc độ $v$ km/h là biểu thức nào?', '$vt$ (km)', ['$v + t$ (km)', '$\\frac{v}{t}$ (km)', '$\\frac{t}{v}$ (km)'], 'Quãng đường bằng tốc độ nhân với thời gian.', 'Thử số: đi 3 giờ, mỗi giờ 10 km thì được 30 km, đúng bằng $10 \\cdot 3$.'),
          { lv: 1, ask: 'Chọn **mọi** biểu thức có giá trị bằng 9 tại $x = -3$.', field: { k: 'multi', right: ['$x^2$', '$-3x$', '$6 - x$'], wrong: ['$-x^2$', '$3x$', '$x + 6$'] }, steps: ['$(-3)^2 = 9$; $-3 \\cdot (-3) = 9$; $6 - (-3) = 6 + 3 = 9$.', '$-(-3)^2 = -9$; $3 \\cdot (-3) = -9$; $-3 + 6 = 3$.'] },
        ] },
        { id: 'T7.7.01d', name: 'Bài toán thực tế', lv: [3], gen: realLife },
      ],
    },
    {
      id: 'T7.7.02', title: 'Đa thức một biến', use: 'Sắp xếp gọn gàng để cộng, trừ, nhân, chia về sau không bị nhầm.', need: ['T7.7.01'],
      formulas: [{ name: 'Cộng, trừ đơn thức cùng bậc', tex: 'ax^k + bx^k = (a + b)x^k', when: 'Hai đơn thức phải có **cùng số mũ** $k$.', keys: ['đơn thức đồng dạng', 'thu gọn'] }, { name: 'Nhân hai đơn thức', tex: 'ax^m \\cdot bx^n = ab \\cdot x^{m + n}', when: 'Nhân hệ số với hệ số, cộng số mũ.' }],
      core: [
        '**Đơn thức một biến** có dạng $ax^k$: $a$ là hệ số, $k$ là số tự nhiên và là bậc của đơn thức (khi $a \\ne 0$). **Đa thức** là tổng của những đơn thức, mỗi đơn thức là một hạng tử.',
        '**Thu gọn:** cộng các hạng tử **cùng bậc**. **Sắp xếp:** thường viết theo lũy thừa giảm dần.',
        { fig: polyFig, cap: 'Bậc của đa thức là 3: lấy ở hạng tử có số mũ lớn nhất.' },
        { list: ['**Hệ số cao nhất:** hệ số của hạng tử có bậc cao nhất.', '**Hệ số tự do:** hạng tử không chứa $x$. Không có thì bằng 0.', 'Một số khác 0 là đa thức bậc 0. Đa thức 0 **không có** bậc.'] },
      ],
      why: ['$2x^3 + 5x^3 = (2 + 5)x^3 = 7x^3$ nhờ tính chất phân phối: hai lần $x^3$ thêm năm lần $x^3$ là bảy lần $x^3$.', '$x^2$ và $x^3$ là hai số khác nhau (với $x = 2$ là 4 và 8) nên không gộp được. $x^2 + x^3 = 4 + 8 = 12$, còn $x^5 = 32$.', 'Phải thu gọn trước khi đọc bậc, vì các hạng tử bậc cao có thể triệt tiêu: $x^4 + 2x - x^4 = 2x$ chỉ có bậc 1.'],
      example: { ask: 'Thu gọn, sắp xếp $P(x) = 5x - 2x^3 + 4 + 3x^3 - 7x$. Tìm bậc, hệ số cao nhất, hệ số tự do.', steps: ['Nhóm các hạng tử cùng bậc: $P(x) = (-2x^3 + 3x^3) + (5x - 7x) + 4$.', 'Cộng hệ số: $P(x) = x^3 - 2x + 4$.', 'Bậc 3, hệ số cao nhất là 1 (vì $x^3 = 1 \\cdot x^3$), hệ số tự do là 4.'] },
      mistakes: ['Cộng $x^2 + x^3 = x^5$. Số mũ chỉ cộng khi **nhân**.', 'Đọc bậc khi chưa thu gọn, hoặc lấy số mũ của hạng tử đứng đầu.', 'Quên dấu của hệ số: trong $4 - 3x^2$ hệ số cao nhất là $-3$, không phải 3.'],
      kinds: [
        { id: 'T7.7.02a', name: 'Đọc bậc và hệ số', lv: [1], gen: readPoly, bank: [
          q(1, 'Biểu thức nào **không** phải là đa thức một biến?', '$\\frac{3}{x} + 1$', ['$-7$', '$\\frac{x}{3} + 1$', '$x^4$'], '$\\frac{3}{x}$ là phép chia cho biến, không viết được dưới dạng $ax^k$ với $k$ là số tự nhiên.', '$\\frac{x}{3} = \\frac{1}{3}x$ là đơn thức. Một số như $-7$ cũng là đa thức.'),
          tf(1, 'Mỗi khẳng định sau đúng hay sai?', [['Số 8 là đa thức bậc 0.', true, '$8 = 8x^0$ và 8 khác 0.'], ['Số 0 là đa thức bậc 0.', false, 'Số 0 là một đa thức nhưng không có bậc.'], ['Đa thức $x^2 - x$ có hệ số tự do bằng 0.', true, 'Không có hạng tử nào không chứa $x$.'], ['Đa thức $2^3x^2 + 1$ có bậc 3.', false, 'Số mũ 3 là của số 2. Bậc chỉ tính theo số mũ của $x$, nên bậc là 2.']], 'Bậc là số mũ lớn nhất của **biến** sau khi thu gọn.'),
          { lv: 1, ask: 'Ghép mỗi đa thức với bậc của nó.', field: { k: 'match', pairs: [['$5 - x^4 + x$', '4'], ['$x^5 + x - x^5$', '1'], ['$3x + 2x^2$', '2'], ['$-6$', '0']] }, steps: ['$5 - x^4 + x$: số mũ lớn nhất là 4. $3x + 2x^2$: số mũ lớn nhất là 2.', '$x^5 + x - x^5 = x$ nên bậc là 1, phải thu gọn trước. $-6$ là số khác 0 nên bậc là 0.'] },
        ] },
        { id: 'T7.7.02b', name: 'Thu gọn, sắp xếp', lv: [2], gen: tidyUp, bank: [
          q(2, 'Đa thức nào đã được sắp xếp theo lũy thừa **giảm dần** của $x$?', '$-x^4 + 3x^2 - 5x + 8$', ['$8 - 5x + 3x^2 - x^4$', '$3x^2 - x^4 - 5x + 8$', '$8 + 3x^2 - 5x - x^4$'], 'Số mũ phải giảm dần từ trái sang phải: 4; 2; 1; 0.', '$8 - 5x + 3x^2 - x^4$ là sắp xếp tăng dần. Sắp xếp theo **số mũ**, không theo độ lớn của hệ số.'),
          q(2, 'Đa thức $4x - 7 + 2x^3 - x^2$ viết theo lũy thừa giảm dần là gì?', '$2x^3 - x^2 + 4x - 7$', ['$2x^3 + x^2 + 4x - 7$', '$4x + 2x^3 - x^2 - 7$', '$2x^3 - x^2 + 4x + 7$'], 'Chuyển chỗ hạng tử nào thì mang theo cả **dấu đứng trước** nó: $-x^2$ và $-7$ vẫn mang dấu trừ.', 'Hai phương án sai dấu là do chuyển số mà bỏ lại dấu.'),
        ] },
        { id: 'T7.7.02c', name: 'Cộng, trừ, nhân đơn thức', lv: [1], gen: monomials },
        { id: 'T7.7.02d', name: 'Tìm hệ số chưa biết', lv: [3], gen: letters },
      ],
    },
    {
      id: 'T7.7.03', title: 'Nghiệm của đa thức', use: 'Tìm giá trị của biến làm cho đa thức bằng 0.', need: ['T7.7.02'],
      formulas: [{ name: 'Nghiệm của đa thức', tex: 'P(a) = 0 \\iff a \\text{ là nghiệm của } P(x)', keys: ['nghiệm', 'P(x) = 0'] }, { name: 'Nghiệm của đa thức bậc nhất', tex: 'ax + b = 0 \\iff x = -\\frac{b}{a}', when: 'Khi $a \\ne 0$.' }],
      core: [
        'Số $a$ là **nghiệm** của $P(x)$ nếu thay $x = a$ vào thì $P(a) = 0$.',
        { table: [['$x$', '$-2$', '$-1$', '$0$', '$1$', '$2$', '$3$'], ['$P(x) = x^2 - x - 2$', '$4$', '**$0$**', '$-2$', '$-2$', '**$0$**', '$4$']] },
        { fig: rootsFig, cap: 'Đa thức $x^2 - x - 2$ có hai nghiệm là $-1$ và $2$.' },
        { list: ['**Kiểm tra** nghiệm: thay vào, xem có bằng 0 không.', '**Tìm** nghiệm: cho $P(x) = 0$ rồi tìm $x$.', 'Đa thức bậc $n$ ($n \\ge 1$) có **không quá** $n$ nghiệm. Có đa thức không có nghiệm nào.'] },
      ],
      why: ['Đa thức $x^2 + 1$ không có nghiệm: với mọi $x$ ta có $x^2 \\ge 0$ nên $x^2 + 1 \\ge 1 > 0$, không bao giờ bằng 0.', 'Nếu hệ số tự do bằng 0 thì $x = 0$ là một nghiệm, vì mọi hạng tử đều chứa $x$ nên $P(0) = 0$.'],
      example: { ask: 'Tìm nghiệm của $A(x) = 3x - 12$ và $B(x) = x^2 - 4x$.', steps: ['$A(x) = 0$ khi $3x = 12$, tức là $x = 4$. Vậy $A(x)$ có một nghiệm là 4.', '$B(x) = x \\cdot x - 4 \\cdot x = x(x - 4)$.', 'Tích bằng 0 khi $x = 0$ hoặc $x - 4 = 0$. Vậy $B(x)$ có hai nghiệm là 0 và 4.'] },
      mistakes: ['Coi $P(0)$ là nghiệm. $P(0)$ là giá trị của đa thức, còn nghiệm là giá trị của $x$.', 'Bỏ sót nghiệm $x = 0$ khi chia cả hai vế cho $x$.', 'Tìm nghiệm của $x^2 - 9$ mà chỉ nêu 3, quên $-3$.'],
      kinds: [
        { id: 'T7.7.03a', name: 'Kiểm tra nghiệm', lv: [1], gen: isRoot, bank: [
          { lv: 1, ask: 'Trong các số sau, chọn **mọi** nghiệm của $P(x) = x^3 - 4x$.', field: { k: 'multi', right: ['$0$', '$2$', '$-2$'], wrong: ['$4$', '$1$', '$-4$'] }, steps: ['$P(0) = 0 - 0 = 0$; $P(2) = 8 - 8 = 0$; $P(-2) = -8 + 8 = 0$.', '$P(4) = 64 - 16 = 48$; $P(1) = 1 - 4 = -3$; $P(-4) = -64 + 16 = -48$: đều khác 0.', 'Đa thức bậc 3 có không quá 3 nghiệm, và ta đã tìm đủ 3.'] },
          q(1, 'Biết $P(5) = 0$ và $P(0) = 7$. Khẳng định nào đúng?', '$5$ là nghiệm của $P(x)$', ['$7$ là nghiệm của $P(x)$', '$0$ là nghiệm của $P(x)$', '$0$ và $5$ là nghiệm của $P(x)$'], 'Nghiệm là số thay vào $x$ để đa thức bằng 0. $P(5) = 0$ nên 5 là nghiệm.', '$P(0) = 7 \\ne 0$ nên 0 không phải là nghiệm. Số 7 là hệ số tự do.'),
          tf(1, 'Cho đa thức $Q(x) = x^2 - 3x$.', [['$x = 3$ là một nghiệm của $Q(x)$.', true, '$Q(3) = 9 - 9 = 0$.'], ['$x = 0$ là một nghiệm của $Q(x)$.', true, '$Q(0) = 0 - 0 = 0$.'], ['$x = -3$ là một nghiệm của $Q(x)$.', false, '$Q(-3) = 9 + 9 = 18 \\ne 0$.'], ['$Q(x)$ có thể có thêm một nghiệm thứ ba.', false, '$Q(x)$ có bậc 2 nên không quá 2 nghiệm, mà đã có 0 và 3.']], 'Thay từng số vào và xem kết quả có bằng 0 không.'),
        ] },
        { id: 'T7.7.03b', name: 'Tìm nghiệm', lv: [2, 3], gen: findRoot },
        { id: 'T7.7.03c', name: 'Chứng tỏ đa thức không có nghiệm', lv: [3], bank: [
          { lv: 3, ask: 'Sắp xếp các bước chứng tỏ đa thức $P(x) = x^2 + 1$ không có nghiệm.', field: { k: 'order', items: ['Với mọi giá trị của $x$ ta có $x^2 \\ge 0$.', 'Cộng 1 vào hai vế: $x^2 + 1 \\ge 1$.', 'Mà $1 > 0$ nên $P(x) > 0$ với mọi $x$.', 'Không có giá trị nào của $x$ làm $P(x) = 0$, vậy $P(x)$ không có nghiệm.'] }, steps: ['Mấu chốt là bình phương của mọi số đều không âm.', 'Chỉ thử vài số thấy khác 0 thì chưa đủ, vì còn vô số giá trị khác của $x$.'] },
          { lv: 3, ask: 'Sắp xếp các bước chứng tỏ $Q(x) = 2x^4 + 3x^2 + 5$ không có nghiệm.', field: { k: 'order', items: ['Với mọi $x$: $x^4 \\ge 0$ và $x^2 \\ge 0$.', 'Nhân với số dương: $2x^4 \\ge 0$ và $3x^2 \\ge 0$.', 'Cộng lại: $2x^4 + 3x^2 + 5 \\ge 5$.', 'Vậy $Q(x) > 0$ với mọi $x$, nên $Q(x)$ không có nghiệm.'] }, steps: ['$x^4 = (x^2)^2$ cũng là một bình phương nên không âm.', 'Các hạng tử không âm cộng với 5 thì ít nhất bằng 5, không thể bằng 0.'] },
          q(3, 'Đa thức nào **không** có nghiệm?', '$x^2 + 4$', ['$x^2 - 4$', '$x^2 + 4x$', '$x + 4$'], '$x^2 \\ge 0$ nên $x^2 + 4 \\ge 4 > 0$ với mọi $x$.', '$x^2 - 4$ có nghiệm 2 và $-2$; $x^2 + 4x = x(x + 4)$ có nghiệm 0 và $-4$; $x + 4$ có nghiệm $-4$.'),
          q(3, 'Bạn Hùng viết: "$P(x) = x^2 + 2x + 3$ có $P(0) = 3$; $P(1) = 6$; $P(-1) = 2$ đều khác 0, nên $P(x)$ không có nghiệm". Nhận xét nào đúng?', 'Chưa đủ, vì mới thử ba giá trị của $x$', ['Đủ, vì đa thức bậc 2 chỉ cần thử ba giá trị', 'Sai, vì $P(-1) = 0$ nên $P(x)$ có nghiệm', 'Đủ, vì ba kết quả đều là số dương'], 'Còn vô số giá trị khác của $x$ chưa thử. Phải có lập luận đúng cho **mọi** $x$.', 'Kết luận của Hùng tình cờ đúng, vì $x^2 + 2x + 3 = (x + 1)(x + 1) + 2 \\ge 2$. Nhưng cách lập luận thì chưa đúng. $P(-1) = 1 - 2 + 3 = 2$.'),
          tf(3, 'Mỗi khẳng định sau đúng hay sai?', [['$x^2 + 5$ không có nghiệm.', true, '$x^2 + 5 \\ge 5 > 0$ với mọi $x$.'], ['$x^3 + 1$ không có nghiệm.', false, '$x = -1$ thì $(-1)^3 + 1 = 0$. Lũy thừa bậc lẻ có thể âm.'], ['$-x^2 - 2$ không có nghiệm.', true, '$-x^2 \\le 0$ nên $-x^2 - 2 \\le -2 < 0$ với mọi $x$.'], ['Đa thức bậc 2 nào cũng có đúng 2 nghiệm.', false, 'Bậc 2 thì có **không quá** 2 nghiệm. Ví dụ $x^2 + 1$ không có nghiệm nào.']], 'Lũy thừa bậc chẵn không âm. Lũy thừa bậc lẻ thì có thể âm hoặc dương.'),
          { lv: 3, ask: 'Sắp xếp các bước chứng tỏ $P(x) = (x - 3)^2 + 2$ không có nghiệm.', field: { k: 'order', items: ['$(x - 3)^2$ là bình phương của số $x - 3$ nên không âm với mọi $x$.', 'Do đó $(x - 3)^2 + 2 \\ge 2$ với mọi $x$.', 'Vì $2 > 0$ nên $P(x)$ luôn dương, không có giá trị nào của $x$ để $P(x) = 0$.'] }, steps: ['Không cần khai triển. Coi cả $x - 3$ là một số, bình phương của nó không âm.', 'Tại $x = 3$ đa thức nhỏ nhất và bằng 2, vẫn lớn hơn 0.'] },
        ] },
        { id: 'T7.7.03d', name: 'Tìm m để a là nghiệm', lv: [3], gen: findM },
      ],
    },
    {
      id: 'T7.7.04', title: 'Cộng, trừ đa thức một biến', use: 'Gộp hay so sánh hai công thức: tổng chi phí, phần còn lại, cạnh chưa biết.', need: ['T7.7.02'],
      core: [
        'Viết mỗi đa thức trong ngoặc, bỏ ngoặc rồi cộng các hạng tử **cùng bậc**.',
        { list: ['Trước ngoặc là dấu **cộng**: bỏ ngoặc, giữ nguyên dấu.', 'Trước ngoặc là dấu **trừ**: bỏ ngoặc, đổi dấu **mọi** hạng tử bên trong.'] },
        '**Đặt cột:** sắp xếp cả hai theo lũy thừa giảm dần, hạng tử cùng bậc thẳng cột. Khuyết bậc nào thì để trống cột đó.',
        { fig: column([4, 0, -5, 2], [-1, 3, -2], -1), cap: 'Cột cuối: $4 - (-1) = 5$. Cột bậc nhất: trống trừ $3x$ được $-3x$.' },
        'Tìm đa thức chưa biết: làm như tìm số chưa biết. $A + M = B$ thì $M = B - A$.',
      ],
      why: ['Trừ một tổng là trừ từng số hạng của tổng đó: $5 - (2 + 3) = 5 - 2 - 3$. Còn $5 - (2 - 3) = 5 - 2 + 3$, vì trừ đi $-3$ là cộng 3. Do đó mọi hạng tử trong ngoặc đều đổi dấu.', 'Đặt cột dùng được vì mỗi cột chỉ chứa các hạng tử cùng bậc, giống như cộng số tự nhiên thẳng hàng đơn vị, hàng chục.'],
      example: { ask: 'Cho $A(x) = 2x^3 - 5x^2 + 4$ và $B(x) = -2x^2 + 3x - 1$. Tính $A(x) - B(x)$.', steps: ['Viết trong ngoặc: $(2x^3 - 5x^2 + 4) - (-2x^2 + 3x - 1)$.', 'Bỏ ngoặc, đổi dấu cả ba hạng tử của $B(x)$: $2x^3 - 5x^2 + 4 + 2x^2 - 3x + 1$.', 'Thu gọn: $2x^3 - 3x^2 - 3x + 5$.'] },
      mistakes: ['Khi trừ chỉ đổi dấu hạng tử đầu trong ngoặc: $A - (x^2 - 3x)$ là $A - x^2 + 3x$, không phải $A - x^2 - 3x$.', 'Đặt cột mà không để trống bậc khuyết, làm lệch hết các cột sau.'],
      kinds: [
        { id: 'T7.7.04a', name: 'Tính tổng, hiệu', lv: [2], gen: sumDiff },
        { id: 'T7.7.04b', name: 'Tìm đa thức chưa biết', lv: [2], gen: unknown },
        { id: 'T7.7.04c', name: 'Tìm bước làm sai', lv: [2], gen: spot },
        { id: 'T7.7.04d', name: 'Bài toán dùng tổng, hiệu', lv: [3], gen: sumThen },
      ],
    },
    {
      id: 'T7.7.05', title: 'Nhân đa thức một biến', use: 'Tính diện tích khi hai cạnh là hai tổng; rút gọn để tìm $x$.', need: ['T7.7.04'],
      formulas: [{ name: 'Nhân đơn thức với đa thức', tex: 'a(b + c) = ab + ac', keys: ['phân phối'] }, { name: 'Nhân đa thức với đa thức', tex: '(a + b)(c + d) = ac + ad + bc + bd', when: 'Mỗi hạng tử của đa thức này nhân với **mọi** hạng tử của đa thức kia.', keys: ['nhân hai tổng', 'khai triển'] }],
      core: [
        'Nhân từng hạng tử của đa thức này với **từng** hạng tử của đa thức kia, rồi cộng các tích.',
        { fig: areaFig, cap: '$(x + 3)(x + 2) = x^2 + 3x + 2x + 6 = x^2 + 5x + 6$' },
        'Hai hạng tử nhân hai hạng tử: **bốn** tích. Hai nhân ba: sáu tích.',
        'Khi nhân nhớ cả dấu: cùng dấu ra cộng, khác dấu ra trừ. Nhân xong thì thu gọn.',
      ],
      why: ['Hình chữ nhật có hai cạnh $x + 3$ và $x + 2$ gồm bốn ô. Diện tích cả hình bằng tổng diện tích bốn ô, nên không được bỏ ô nào.', 'Viết bằng tính chất phân phối: coi $x + 2$ là một số $m$ thì $(x + 3)m = xm + 3m = x(x + 2) + 3(x + 2)$. Phân phối thêm lần nữa thì ra bốn tích.'],
      example: { ask: 'Tính $(2x - 3)(x^2 - x + 4)$.', steps: ['Lấy $2x$ nhân với cả ngoặc sau: $2x^3 - 2x^2 + 8x$.', 'Lấy $-3$ nhân với cả ngoặc sau: $-3x^2 + 3x - 12$.', 'Cộng hai kết quả: $2x^3 - 5x^2 + 11x - 12$.'] },
      mistakes: ['Thiếu hai tích ở giữa: $(x + 3)(x + 2)$ không bằng $x^2 + 6$. Thử $x = 1$: vế trái là 12, còn $x^2 + 6$ chỉ bằng 7.', 'Quên dấu trừ của hạng tử: trong $(x - 3)$ thì số đem nhân là $-3$.', 'Sau dấu trừ, nhân ra mà không giữ kết quả trong ngoặc nên đổi dấu thiếu.'],
      kinds: [
        { id: 'T7.7.05a', name: 'Đơn thức nhân đa thức', lv: [1], gen: monoTimes },
        { id: 'T7.7.05b', name: 'Đa thức nhân đa thức', lv: [2], gen: polyTimes },
        { id: 'T7.7.05c', name: 'Rút gọn rồi tìm x', lv: [3], gen: solveX },
        { id: 'T7.7.05d', name: 'Không phụ thuộc vào x', lv: [3], gen: noX, bank: [
          { lv: 3, ask: 'Sắp xếp các bước chứng tỏ giá trị của $A = (x + 2)(x - 5) - x(x - 3)$ không phụ thuộc vào $x$.', field: { k: 'order', items: ['Nhân hai đa thức đầu: $(x + 2)(x - 5) = x^2 - 3x - 10$.', 'Nhân tích sau: $x(x - 3) = x^2 - 3x$.', 'Thay vào: $A = x^2 - 3x - 10 - x^2 + 3x$.', 'Thu gọn: $A = -10$, không còn $x$.', 'Vậy với mọi $x$, $A$ luôn bằng $-10$.'], deps: [[], [], [0, 1], [2], [3]] }, steps: ['Hai phép nhân làm trước, theo thứ tự nào cũng được.', 'Thu gọn mà mọi hạng tử chứa $x$ đều mất thì giá trị của $A$ là một số cố định.'] },
        ] },
        { id: 'T7.7.05e', name: 'Diện tích lối đi quanh vườn', lv: [3], gen: garden },
      ],
    },
    {
      id: 'T7.7.06', title: 'Chia đa thức: phép chia hết', use: 'Biết diện tích và một cạnh, tìm cạnh còn lại.', need: ['T7.7.05'],
      formulas: [{ name: 'Chia hai đơn thức', tex: 'ax^m : bx^n = \\frac{a}{b}x^{m - n}', when: 'Khi $b \\ne 0$ và $m \\ge n$.', keys: ['chia đơn thức'] }, { name: 'Chia đa thức cho đơn thức', tex: '(A + B) : C = A : C + B : C', when: 'Chia từng hạng tử cho $C$ ($C \\ne 0$).' }],
      core: [
        '$A : B = Q$ nghĩa là $A = B \\cdot Q$, với $B \\ne 0$.',
        '**Đặt tính chia** (sắp xếp cả hai theo lũy thừa giảm dần), lặp lại ba việc:',
        { list: ['**Chia** hạng tử bậc cao nhất cho hạng tử bậc cao nhất.', '**Nhân** ngược kết quả với đa thức chia, viết thẳng cột.', '**Trừ**, rồi làm tiếp với phần còn lại cho đến khi được 0.'] },
        { fig: long([-6, 5, -5, 2], [-2, 1]), cap: '$(2x^3 - 5x^2 + 5x - 6) : (x - 2) = 2x^2 - x + 3$' },
        'Đa thức bị chia **khuyết bậc** nào thì chừa trống cột đó, hoặc viết hạng tử với hệ số 0.',
      ],
      why: ['Giống chia số tự nhiên: mỗi bước tìm một chữ số của thương bằng cách nhìn chữ số đầu, nhân ngược lại, trừ đi. Ở đây mỗi bước làm mất hạng tử bậc cao nhất, nên bậc của phần còn lại giảm dần và phép chia phải kết thúc.', 'Mỗi vòng ta lấy khỏi $A$ một phần, bằng $B$ nhân với một hạng tử của thương. Khi còn lại 0 thì $A$ đúng bằng tổng các phần đã lấy, tức là $A = B \\cdot Q$.'],
      example: { ask: 'Tính $(x^3 - 7x + 6) : (x - 2)$.', steps: ['Đa thức bị chia khuyết bậc 2, chừa cột $x^2$.', '$x^3 : x = x^2$. Nhân ngược: $x^3 - 2x^2$. Trừ, còn $2x^2 - 7x + 6$.', '$2x^2 : x = 2x$. Nhân ngược: $2x^2 - 4x$. Trừ, còn $-3x + 6$.', '$-3x : x = -3$. Nhân ngược: $-3x + 6$. Trừ, còn 0.', long([6, -7, 0, 1], [-2, 1]), 'Vậy thương là $x^2 + 2x - 3$.'] },
      mistakes: ['Quên chừa cột cho bậc khuyết, nên trừ nhầm các hạng tử khác bậc.', 'Khi trừ một hạng tử mang dấu âm lại quên đổi thành cộng: $0 - (-2x^2) = 2x^2$.', 'Chia đa thức cho đơn thức mà bỏ mất hạng tử bằng 1: $(x^2 + x) : x = x + 1$, không phải $x$.'],
      kinds: [
        { id: 'T7.7.06a', name: 'Chia cho đơn thức', lv: [1], gen: byMono, bank: [
          q(1, 'Kết quả của $(6x^3 - 4x^2 + 2x) : 2x$ là gì?', '$3x^2 - 2x + 1$', ['$3x^2 - 2x$', '$3x^2 - 4x^2 + 2x$', '$3x^4 - 2x^3 + x^2$'], 'Chia từng hạng tử: $6x^3 : 2x = 3x^2$; $-4x^2 : 2x = -2x$; $2x : 2x = 1$.', 'Hạng tử cuối chia ra 1, không mất đi. Phải chia **mọi** hạng tử, và khi chia thì trừ số mũ.'),
          q(1, 'Đơn thức nào chia hết được cho $5x^3$ (thương là một đơn thức)?', '$2x^4$', ['$10x^2$', '$15x$', '$25$'], '$2x^4 : 5x^3 = \\frac{2}{5}x$. Hệ số của thương được phép là phân số.', 'Ba đơn thức kia có bậc nhỏ hơn 3 nên không chia hết, dù hệ số 10; 15; 25 chia hết cho 5. Quyết định là **số mũ**.'),
        ] },
        { id: 'T7.7.06b', name: 'Đặt tính chia hết', lv: [2], gen: exact },
        { id: 'T7.7.06c', name: 'Hiểu cách đặt tính', lv: [2], bank: [
          { lv: 2, ask: 'Sắp xếp các việc phải làm khi chia $x^2 + 5x + 6$ cho $x + 2$.', field: { k: 'order', items: ['$x^2 : x = x$, viết $x$ vào thương', 'Nhân ngược $x(x + 2) = x^2 + 2x$', 'Trừ: $(x^2 + 5x + 6) - (x^2 + 2x) = 3x + 6$', '$3x : x = 3$, viết $+ 3$ vào thương', 'Nhân ngược $3(x + 2) = 3x + 6$, trừ đi còn 0'] }, steps: ['Mỗi vòng gồm ba việc: chia, nhân, trừ. Ở đây có hai vòng.', 'Thương là $x + 3$. Thử lại: $(x + 2)(x + 3) = x^2 + 5x + 6$.'] },
          q(2, 'Khi đặt tính chia $x^3 + 4x - 5$ cho $x - 1$, nên viết đa thức bị chia thế nào?', '$x^3 + 0x^2 + 4x - 5$', ['$x^3 + 4x + 0 - 5$', '$4x + x^3 - 5$', '$x^3 + 4x^2 - 5$'], 'Đa thức khuyết bậc 2 nên thêm $0x^2$ để giữ cột. Giá trị của đa thức không đổi.', 'Viết thêm số 0 sau $4x$ thì cột bậc 2 vẫn thiếu. Đổi $4x$ thành $4x^2$ là đã thành đa thức khác. Đảo thứ tự thì các cột không còn giảm dần.'),
          q(2, 'Chia $6x^3 - x^2 + 2$ cho $2x + 1$. Hạng tử đầu tiên của thương là gì?', '$3x^2$', ['$6x^2$', '$3x^3$', '$4x^2$'], 'Lấy hạng tử bậc cao nhất chia cho nhau: $6x^3 : 2x = 3x^2$.', '$6x^2$ là quên chia cho hệ số 2. $3x^3$ là quên trừ số mũ. $4x^2$ là lấy $6 - 2$: hệ số phải **chia**, chỉ có số mũ mới trừ.'),
          q(2, 'Bước trừ $(2x^2 - 3x) - (2x^2 - 8x)$ trong một phép chia cho kết quả nào?', '$5x$', ['$-11x$', '$-5x$', '$11x$'], '$-3x - (-8x) = -3x + 8x = 5x$.', '$-11x$ là do quên đổi dấu $-8x$ khi trừ. Đây là lỗi hay gặp nhất khi đặt tính chia.'),
          tf(2, 'Cho $A = (x - 4)(x^2 + 3)$.', [['$A$ chia hết cho $x - 4$.', true, '$A$ là tích của $x - 4$ với một đa thức.'], ['$A : (x^2 + 3) = x - 4$.', true, 'Đổi vai trò hai thừa số.'], ['$x = 4$ là một nghiệm của $A$.', true, 'Thay $x = 4$ thì thừa số $x - 4 = 0$ nên $A = 0$.'], ['Bậc của $A$ là 2.', false, 'Bậc của tích bằng tổng các bậc: $1 + 2 = 3$.']], '$A = B \\cdot Q$ thì $A$ chia hết cho cả $B$ và $Q$ (khi chúng khác 0).'),
        ] },
        { id: 'T7.7.06d', name: 'Tìm cạnh của hình chữ nhật', lv: [3], gen: sideOf },
      ],
    },
    {
      id: 'T7.7.07', title: 'Chia đa thức: phép chia có dư', use: 'Viết một đa thức qua đa thức khác để xét tính chia hết.', need: ['T7.7.06'],
      formulas: [{ name: 'Phép chia có dư', tex: 'A = B \\cdot Q + R', when: '$B \\ne 0$; $R = 0$ hoặc bậc của $R$ **nhỏ hơn** bậc của $B$.', keys: ['thương và dư', 'đa thức dư'] }],
      core: [
        'Đặt tính như phép chia hết. **Dừng** khi phần còn lại bằng 0 hoặc có bậc **nhỏ hơn** bậc của đa thức chia. Phần đó là dư $R$.',
        { fig: long([5, 1, -3, 2], [1, -1, 1]), cap: 'Dư $-2x + 6$ có bậc 1, nhỏ hơn bậc 2 của $x^2 - x + 1$ nên dừng.' },
        'Kết quả viết là $2x^3 - 3x^2 + x + 5 = (x^2 - x + 1)(2x - 1) + (-2x + 6)$.',
        { list: ['$A$ **chia hết** cho $B$ khi $R = 0$.', 'Chia cho đa thức bậc nhất thì dư luôn là một **số**.', 'Kiểm tra nhanh: thay một giá trị của $x$ vào hai vế, kết quả khác nhau là đã làm sai.'] },
      ],
      why: ['Khi bậc của phần còn lại vẫn lớn hơn hoặc bằng bậc của $B$ thì còn chia được hạng tử cao nhất, nên chưa xong. Khi bậc đã nhỏ hơn, phép chia hạng tử cao nhất sẽ ra số mũ âm, không còn là đa thức.', 'Giống số tự nhiên: $17 = 5 \\cdot 3 + 2$, dư 2 phải nhỏ hơn số chia 5. Với đa thức ta so **bậc** thay cho so độ lớn.'],
      example: { ask: 'Tìm $m$ để $x^2 - 5x + m$ chia hết cho $x - 3$.', steps: ['$x^2 : x = x$. Nhân ngược $x^2 - 3x$, trừ còn $-2x + m$.', '$-2x : x = -2$. Nhân ngược $-2x + 6$, trừ còn $m - 6$.', 'Dư là $m - 6$. Chia hết khi $m - 6 = 0$, tức là $m = 6$.'] },
      mistakes: ['Dừng quá sớm, khi bậc của phần còn lại vẫn bằng bậc của đa thức chia.', 'Tìm $x$ nguyên mà chỉ xét các ước dương, bỏ quên ước âm.', 'Viết $A : B = Q + R$. Đúng phải là $A = B \\cdot Q + R$, hay $\\frac{A}{B} = Q + \\frac{R}{B}$.'],
      kinds: [
        { id: 'T7.7.07a', name: 'Tìm thương và dư', lv: [2], gen: withRest },
        { id: 'T7.7.07b', name: 'Nhận ra kết quả đúng', lv: [1], bank: [
          q(1, 'Chia một đa thức cho $x^2 + 3$. Đa thức nào có thể là **dư**?', '$4x - 1$', ['$x^2$', '$2x^2 + 1$', '$x^3 - x$'], 'Dư phải bằng 0 hoặc có bậc nhỏ hơn 2. $4x - 1$ có bậc 1.', 'Ba đa thức kia có bậc từ 2 trở lên nên còn chia tiếp được.'),
          q(1, 'Chia $A(x)$ cho $x + 5$ được dư $R$. Khẳng định nào đúng về $R$?', '$R$ là một số (có thể bằng 0)', ['$R$ là đa thức bậc nhất', '$R$ luôn nhỏ hơn 5', '$R$ luôn là số dương'], 'Đa thức chia có bậc 1 nên dư bằng 0 hoặc có bậc 0, tức là một số.', 'Với đa thức ta so bậc, không so độ lớn. Dư có thể là 100 hay $-7$.'),
          q(1, 'Biết $A = (x - 1)(x + 4) + 9$. Chia $A$ cho $x - 1$ được kết quả nào?', 'Thương $x + 4$, dư $9$', ['Thương $x - 1$, dư $9$', 'Thương $x + 13$, dư $0$', 'Thương $9$, dư $x + 4$'], 'So với $A = B \\cdot Q + R$: $B = x - 1$, $Q = x + 4$, $R = 9$. Dư 9 có bậc 0, nhỏ hơn 1.', 'Không được cộng 9 vào thương: 9 chưa chia cho $x - 1$.'),
          tf(1, 'Chia $x^2 + 1$ cho $x$ được $x^2 + 1 = x \\cdot x + 1$.', [['Thương là $x$.', true, '$Q = x$.'], ['Dư là 1.', true, 'Số 1 có bậc 0, nhỏ hơn bậc 1 của $x$.'], ['$x^2 + 1$ chia hết cho $x$.', false, 'Dư khác 0 nên không chia hết.'], ['$\\frac{x^2 + 1}{x} = x + 1$ với mọi $x \\ne 0$.', false, '$\\frac{x^2 + 1}{x} = x + \\frac{1}{x}$. Thử $x = 2$: vế trái là 2,5 còn $x + 1 = 3$.']], 'Dư phải chia tiếp cho đa thức chia thì mới cộng vào thương được.'),
          q(1, 'Đẳng thức nào cho ta ngay thương và dư khi chia một đa thức cho $x^2 + 1$?', '$(x^2 + 1)(x + 2) + 3x$', ['$(x^2 + 1)x + x^2$', '$(x + 1)(x + 2) + 3$', '$(x^2 + 1)(x - 1) + x^3$'], 'Đa thức chia là $x^2 + 1$, dư là $3x$ có bậc 1, nhỏ hơn 2.', 'Dư $x^2$ hay $x^3$ thì bậc còn lớn. Còn $(x + 1)(x + 2) + 3$ không có đa thức chia $x^2 + 1$.'),
        ] },
        { id: 'T7.7.07c', name: 'Tìm m để chia hết', lv: [3], gen: mFor },
        { id: 'T7.7.07d', name: 'Tìm x nguyên để thương nguyên', lv: [4], gen: wholeX },
      ],
    },
    {
      id: 'T7.7.08', title: 'Định lí Bézout, đa thức đặc biệt', extra: true, use: 'Tìm dư mà không cần chia, tìm tổng hệ số mà không cần khai triển.', need: ['T7.7.07'],
      formulas: [
        { name: 'Định lí Bézout', tex: 'P(x) = (x - a) \\cdot Q(x) + P(a)', when: 'Dư khi chia $P(x)$ cho $x - a$ là $P(a)$. Chia cho $x + a$ thì dư là $P(-a)$.', keys: ['Bezout', 'Bơ-du', 'dư khi chia cho x - a'] },
        { name: 'Chia hết cho x − a', tex: 'P(x) \\text{ chia hết cho } x - a \\iff P(a) = 0', keys: ['nghiệm và chia hết'] },
        { name: 'Tổng các hệ số', tex: 'P(1) = \\text{tổng tất cả các hệ số}', when: 'Kể cả hệ số tự do. Còn $P(0)$ là hệ số tự do.', keys: ['tổng hệ số'] },
      ],
      core: [
        '**Dư khi chia cho** $x - a$: chỉ cần tính $P(a)$. Số phải thay là số làm cho đa thức chia bằng 0.',
        { table: [['Chia cho', 'Thay', 'Dư'], ['$x - 2$', '$x = 2$', '$P(2)$'], ['$x + 2$', '$x = -2$', '$P(-2)$'], ['$x$', '$x = 0$', '$P(0)$']] },
        '**Hệ số:** $P(0)$ là hệ số tự do, $P(1)$ là tổng các hệ số. $\\frac{P(1) + P(-1)}{2}$ là tổng các hệ số của hạng tử bậc chẵn.',
        '**Tìm đa thức qua giá trị:** thay các giá trị đã cho để có các đẳng thức chứa hệ số, rồi cộng hoặc trừ chúng cho mất bớt chữ.',
      ],
      why: ['Chia $P(x)$ cho $x - a$ thì dư là một số $r$: $P(x) = (x - a)Q(x) + r$. Đẳng thức đúng với mọi $x$, nên thay $x = a$: $P(a) = 0 \\cdot Q(a) + r = r$.', 'Thay $x = 1$ vào $ax^2 + bx + c$ được $a + b + c$, vì mọi lũy thừa của 1 đều bằng 1.'],
      example: { ask: 'Tìm dư khi chia $P(x) = x^{50} - 3x^7 + 5$ cho $x + 1$.', steps: ['$x + 1 = x - (-1)$ nên dư là $P(-1)$.', '$(-1)^{50} = 1$ vì mũ chẵn; $(-1)^7 = -1$ vì mũ lẻ.', '$P(-1) = 1 - 3 \\cdot (-1) + 5 = 1 + 3 + 5 = 9$. Vậy dư là 9.'] },
      trick: [{ name: 'Thay số thay cho đặt tính', body: 'Cần dư khi chia $P(x)$ cho $x - a$ thì tính $P(a)$, một dòng là xong. Cần xem $P(x)$ có chia hết cho $x - 1$ không thì cộng các hệ số, bằng 0 là chia hết.', because: '$P(x) = (x - a)Q(x) + r$, thay $x = a$ thì tích đầu bằng 0, còn lại đúng $r$.', when: 'Đa thức chia có bậc nhất với hệ số của $x$ bằng 1. Cách này không cho thương. Trong bài tự luận, ghi lại dòng giải thích trên vì đây là phần mở rộng.' }],
      mistakes: ['Chia cho $x + 2$ mà lại thay $x = 2$. Phải thay $x = -2$.', 'Lẫn $P(0)$ với $P(1)$: một bên là hệ số tự do, một bên là tổng các hệ số.', 'Tưởng dư khi chia cho đa thức bậc 2 cũng là một số. Dư có thể là đa thức bậc nhất $mx + k$.'],
      kinds: [
        { id: 'T7.7.08a', name: 'Tính dư không cần chia', lv: [4], gen: bezout },
        { id: 'T7.7.08b', name: 'Tổng các hệ số', lv: [4], gen: coefSum },
        { id: 'T7.7.08c', name: 'Tìm đa thức qua giá trị', lv: [4], gen: fromValues },
        { id: 'T7.7.08d', name: 'Tìm hai hệ số để chia hết', lv: [4], gen: twoLetters },
        { id: 'T7.7.08e', name: 'Lập luận với nghiệm và chia hết', lv: [4], bank: [
          { lv: 4, ask: 'Sắp xếp các bước chứng minh: dư khi chia $P(x)$ cho $x - a$ là $P(a)$.', field: { k: 'order', items: ['Đa thức chia $x - a$ có bậc 1 nên dư là một số $r$.', 'Gọi thương là $Q(x)$, ta có $P(x) = (x - a)Q(x) + r$ với mọi $x$.', 'Thay $x = a$: $P(a) = (a - a)Q(a) + r$.', 'Vì $a - a = 0$ nên $P(a) = r$, đúng điều phải chứng minh.'] }, steps: ['Phải biết dư là một số thì khi thay $x = a$ nó mới giữ nguyên.', 'Cách chọn $x = a$ làm cho phần chứa $Q$ mất đi, nên không cần biết $Q(x)$.'] },
          { lv: 4, ask: 'Cho $P(x) = ax^2 + bx + c$ với $a + b + c = 0$. Sắp xếp các bước chứng tỏ $P(x)$ chia hết cho $x - 1$.', field: { k: 'order', items: ['Thay $x = 1$: $P(1) = a \\cdot 1^2 + b \\cdot 1 + c$.', 'Tức là $P(1) = a + b + c = 0$.', 'Dư khi chia $P(x)$ cho $x - 1$ là $P(1)$, nên dư bằng 0.', 'Vậy $P(x)$ chia hết cho $x - 1$.'] }, steps: ['Tổng các hệ số bằng 0 cũng có nghĩa là $x = 1$ là một nghiệm.'] },
          q(4, 'Đa thức $P(x) = 5x^3 - 7x^2 + 4x - 2$ chia hết cho đa thức nào?', '$x - 1$', ['$x + 1$', '$x - 2$', '$x$'], '$P(1) = 5 - 7 + 4 - 2 = 0$ nên $P(x)$ chia hết cho $x - 1$.', '$P(-1) = -5 - 7 - 4 - 2 = -18$; $P(2) = 40 - 28 + 8 - 2 = 18$; $P(0) = -2$: đều khác 0 nên không chia hết.'),
          { lv: 4, ask: 'Đa thức $P(x)$ thỏa mãn $x \\cdot P(x + 1) = (x + 2) \\cdot P(x)$ với mọi $x$. Chọn **mọi** số chắc chắn là nghiệm của $P(x)$.', field: { k: 'multi', right: ['$0$', '$-1$'], wrong: ['$1$', '$2$', '$-2$'] }, steps: ['Chọn $x$ để một vế bằng 0. Thay $x = 0$: $0 = 2 \\cdot P(0)$ nên $P(0) = 0$.', 'Thay $x = -2$: $-2 \\cdot P(-1) = 0$ nên $P(-1) = 0$. Vậy $0$ và $-1$ là hai nghiệm.', 'Các số còn lại không chắc chắn là nghiệm. Ví dụ $P(x) = x(x + 1)$ thỏa mãn đề bài nhưng $P(1) = 2$; $P(2) = 6$; $P(-2) = 2$ đều khác 0.'], slips: { '$-2$': 'Thay $x = -2$ cho biết $P(-1) = 0$, vì vế trái là $P(x + 1)$.' } },
          tf(4, 'Cho $P(x) = x^3 + ax + b$ với $a, b$ là các số nguyên. Biết $P(x)$ chia hết cho $x - 2$.', [['$P(2) = 0$.', true, 'Dư khi chia cho $x - 2$ là $P(2)$, mà phép chia hết.'], ['$2a + b = -8$.', true, '$P(2) = 8 + 2a + b = 0$.'], ['$b$ là số chẵn.', true, '$b = -8 - 2a = 2(-4 - a)$, với $a$ nguyên thì $b$ chẵn.'], ['Chỉ có một cặp số nguyên $a, b$ thỏa mãn.', false, 'Mỗi số nguyên $a$ cho một $b = -8 - 2a$. Ví dụ $a = 0$; $b = -8$ hoặc $a = -4$; $b = 0$.']], 'Một điều kiện chia hết chỉ cho một đẳng thức, chưa đủ để tìm ra hai số.'),
        ] },
      ],
    },
  ],
};
export default chapter;
