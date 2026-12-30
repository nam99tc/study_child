import { CAST, choose, f, frac, gcd, num, range } from './kit';
import type { Fig, Gen, MathCourse, Opt, Pic, Problem, Rand } from './types';

type Pairs = (r: Rand, t: 1 | 2 | 3) => [string, string][];
/** Decimals are kept as whole numbers of tenths, hundredths...: dc(347, 2) is 3.47 and ds writes it "3,47". */
const dc = (n: number, p: number) => n / 10 ** p;
const ds = (n: number, p: number) => f(dc(n, p));
/** Keeps the zeros at the end: raw(450, 2) is "4,50". */
const raw = (n: number, p: number) => `${Math.floor(n / 10 ** p)},${String(n % 10 ** p).padStart(p, '0')}`;
const until = <T,>(make: () => T, ok: (x: T) => boolean): T => { for (;;) { const x = make(); if (ok(x)) return x; } };
const facts = (one: (r: Rand, t: number) => [string, string]): Pairs => (r, t) => Array.from({ length: 60 }, () => one(r, t));
/** A whole number that does not end in 0, so the decimal made from it keeps all its places. */
const tenths = (r: Rand, a: number, b: number) => until(() => r.int(a, b), (x) => x % 10 !== 0);
/** "3,60, tức là 3,6": shows the step where a last 0 is dropped. */
const tidy = (n: number, p: number) => (n % 10 ? ds(n, p) : `${raw(n, p)}, tức là ${ds(n, p)}`);
const upper = (s: string) => s[0].toUpperCase() + s.slice(1);
const lower = (s: string) => s[0].toLowerCase() + s.slice(1);
const pct = (r: Rand, ask: string, n: number, why: string, slips: number[], pic?: Pic): Problem => { const p = num(r, ask, n, why, { slips, pic, min: 1 }); return { ...p, unit: '%', options: p.options!.map((o): Opt => ({ id: o.id, text: `${o.id}%` })) }; };
const NOTES = [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000];
const pay = (r: Rand, target: number) => { let left = target; const own: number[] = []; for (const n of NOTES) while (left >= n) { own.push(n); left -= n; } const more = r.mix(NOTES.filter((n) => n <= Math.max(target, 20000) && n >= target / 40)).slice(0, 4); return { k: 'collect' as const, target, unit: 'money' as const, pieces: r.mix([...own, ...more]).map((v) => ({ v })) }; };
const cells = (n: number, cols: number) => range(0, n - 1).map((i): [number, number] => [i % cols, Math.floor(i / cols)]);
const order = (ask: string, list: string[], why: string): Problem => ({ ask, answer: list.join(' '), why, make: { k: 'order', items: list, answer: list } });
const line = (ask: string, from: number, to: number, step: number, at: number, why: string, start?: number): Problem => ({ ask, answer: f(at), why, make: { k: 'line', from, to, step, at, start } });
/** Steps like 0.1 are not exact in binary; keep to places that divide cleanly. */
const clean = (from: number, step: number, at: number) => Math.abs(((at - from) / step) % 1) < 1e-6;

// 1. Decimals
const placeValue: Gen = (r, t) => {
  if (t === 1 && r.yes()) { const n = tenths(r, 11, 89); return num(r, 'Bảng có 100 ô bằng nhau. Phần tô màu viết thành số thập phân nào?', dc(n, 2), `Tô ${n} ô trong 100 ô là ${n}/100, viết thành ${ds(n, 2)}.`, { pic: { k: 'grid', cols: 10, rows: 10, on: cells(n, 10) }, slips: [dc(n, 1), n, dc(n, 3)] }); }
  const [a, b, c, d] = [r.int(1, 9), ...r.mix(range(1, 9)).slice(0, 3)];
  if (t === 1) { const n = a * 100 + b * 10 + c; return num(r, `Số gồm ${a} đơn vị, ${b} phần mười và ${c} phần trăm viết là số nào?`, dc(n, 2), `Sau dấu phẩy là hàng phần mười rồi đến hàng phần trăm: ${ds(n, 2)}.`, { slips: [dc(a * 100 + c * 10 + b, 2), dc(n, 1), dc(a * 1000 + b * 10 + c, 3)] }); }
  if (t === 2) { const far = r.yes(); const p = far ? 3 : 2; const n = a * 10 ** p + b; return num(r, `Số gồm ${a} đơn vị và ${b} phần ${far ? 'nghìn' : 'trăm'} viết là số nào?`, dc(n, p), `Hàng nào không có thì viết chữ số 0: ${ds(n, p)}.`, { slips: [dc(a * 10 + b, 1), far ? dc(a * 100 + b, 2) : dc(a * 1000 + b, 3), n] }); }
  const e = until(() => r.int(1, 9), (x) => ![b, c, d].includes(x)); const n = e * 1000 + b * 100 + c * 10 + d; const p = r.int(1, 3); const digit = [b, c, d][p - 1];
  return num(r, `Trong số ${ds(n, 3)}, chữ số ${digit} có giá trị là bao nhiêu?`, dc(digit, p), `Chữ số ${digit} đứng ở hàng phần ${['mười', 'trăm', 'nghìn'][p - 1]} nên có giá trị là ${ds(digit, p)}.`, { slips: [dc(digit, p === 1 ? 2 : 1), dc(digit, p === 3 ? 2 : 3), digit] });
};
type Dec = [number, number];
const cmpDec: Gen = (r, t) => {
  const a = r.int(0, 9);
  if (t === 3) { const [b, c] = r.mix(range(1, 8)).slice(0, 2); const list = [raw(a * 10 + 9, 1), raw(a * 100 + b * 10 + 9, 2), raw(a * 1000 + c * 100 + 98, 3), raw(a * 100 + 9, 2)]; const big = r.yes(); return choose(`Số nào ${big ? 'lớn nhất' : 'bé nhất'}?`, big ? list[0] : list[3], list, big ? `Phần nguyên bằng nhau. Số ${list[0]} có hàng phần mười là 9, lớn nhất.` : `Phần nguyên bằng nhau. Số ${list[3]} có hàng phần mười là 0, bé nhất.`); }
  const b = r.int(2, 9); const c = r.int(1, b - 1);
  let [x, y]: [Dec, Dec] = [[a * 10 + b, 1], [a * 100 + r.pick(range(1, 9).filter((i) => i !== b)) * 10 + r.int(1, 9), 2]];
  if (t === 2) [x, y] = r.pick<[Dec, Dec]>([[[a * 100 + b * 10 + c, 2], [a * 10 + b, 1]], [[a * 10 + b, 1], [a * 100 + b * 10, 2]], [[a * 100 + c, 2], [a * 10 + c, 1]], [[a * 100 + b * 10 + c, 2], [a * 1000 + b * 100 + r.int(1, 9), 3]], [[a * 1000 + b * 100 + c * 10, 3], [a * 100 + b * 10 + c, 2]]]);
  if (r.yes()) [x, y] = [y, x];
  const [s, u] = [raw(...x), raw(...y)]; const p = Math.max(x[1], y[1]); const [v, w] = [x[0] * 10 ** (p - x[1]), y[0] * 10 ** (p - y[1])];
  return { ask: `Chọn dấu đúng cho ô trống: ${s} và ${u}.`, pic: { k: 'big', text: `${s} ? ${u}` }, answer: v > w ? '>' : v < w ? '<' : '=', why: v === w ? 'Thêm chữ số 0 vào tận cùng phần thập phân thì giá trị không đổi, nên hai số bằng nhau.' : `Viết cho đủ chữ số rồi so sánh từng hàng: ${raw(v, p)} ${v > w ? '>' : '<'} ${raw(w, p)}.`, options: ['>', '<', '='].map((i) => ({ id: i, text: i })) };
};
const PLACE = ['số tự nhiên gần nhất', 'hàng phần mười', 'hàng phần trăm'];
const roundDec: Gen = (r, t) => {
  const says = (up: boolean) => (up ? 'từ 5 trở lên nên làm tròn lên' : 'bé hơn 5 nên làm tròn xuống');
  if (t === 3 && r.yes()) { const n = tenths(r, 12, 98); const up = r.yes(); const right = up ? n * 10 - r.int(1, 5) : n * 10 + r.int(1, 4); return choose(`Số nào làm tròn đến hàng phần mười thì được ${ds(n, 1)}?`, raw(right, 2), [raw(n * 10 + r.int(5, 9), 2), raw(n * 10 - r.int(6, 9), 2), raw(n * 10 + r.int(11, 14), 2)], `Số ${raw(right, 2)} có hàng phần trăm là ${right % 10}, ${says(up)}: ${ds(n, 1)}.`); }
  const p = t - 1; const cut = until(() => r.int(p ? 10 ** p + 1 : 1, 10 ** (p + 1) - 2), (x) => x % 10 !== 9 && x % 10 !== 0); const last = r.int(1, 9); const n = cut * 10 + last; const up = last >= 5; const right = up ? cut + 1 : cut;
  return num(r, `Làm tròn số ${ds(n, p + 1)} đến ${PLACE[p]}.`, dc(right, p), `Chữ số ngay sau hàng làm tròn là ${last}, ${says(up)}: ${ds(right, p)}.`, { slips: [dc(up ? cut : cut + 1, p), ...(t > 1 ? [dc(right + 10, p)] : []), dc(right + 2, p)], pic: t === 1 ? { k: 'line', from: cut, to: cut + 1, step: 0.1, mark: dc(n, 1) } : undefined });
};
const placeDec: Gen = (r, t) => {
  if (r.yes()) {
    const a = r.int(1, 8); const [b, c] = r.mix(range(1, 9)).slice(0, 2);
    const list: Dec[] = t === 1 ? r.mix(range(1, 9)).slice(0, 4).map((x): Dec => [a * 10 + x, 1]) : [[a * 10 + b, 1], [a * 100 + b, 2], [a * 100 + c * 10 + r.int(1, 9), 2], [(a + 1) * 100 + c, 2]]; if (t === 3) list.push([a * 1000 + b, 3]);
    const up = t < 3 || r.yes(); const s = list.sort((x, y) => (dc(...x) - dc(...y)) * (up ? 1 : -1)).map((x) => ds(...x));
    return order(`Em chạm các số theo thứ tự từ ${up ? 'bé đến lớn' : 'lớn đến bé'}.`, s, `So sánh phần nguyên, rồi hàng phần mười, hàng phần trăm. Thứ tự đúng: ${s.join('; ')}.`);
  }
  const [from, to, step, at] = until(() => { const [a, b, i] = [r.int(0, 8), r.int(1, 8), r.int(1, 9)]; return t === 1 ? [a, a + 1, 0.1, dc(a * 10 + i, 1)] : t === 2 ? [dc(a * 10 + b, 1), dc(a * 10 + b + 1, 1), 0.01, dc(a * 100 + b * 10 + i, 2)] : [a, a + 1, 0.05, dc(a * 100 + i * 10 + 5, 2)]; }, ([x, , z, y]) => clean(x, z, y));
  return line(`Em chạm vào vị trí của số ${f(at)} trên tia số.`, from, to, step, at, `Mỗi khoảng nhỏ là ${f(step)}. Từ ${f(from)} đếm ${Math.round((at - from) / step)} khoảng thì đến ${f(at)}.`);
};

const addDec: Gen = (r, t) => {
  if (t === 1) { const [a, b] = [tenths(r, 12, 79), tenths(r, 11, 49)]; const s = a + b; return num(r, `${ds(a, 1)} + ${ds(b, 1)} = ?`, dc(s, 1), `Đặt dấu phẩy thẳng cột. Tính ${a} + ${b} = ${s}, rồi viết dấu phẩy: ${tidy(s, 1)}.`, { pic: { k: 'column', a: dc(a, 1), b: dc(b, 1), op: '+' }, slips: [dc(s - 10, 1), dc(s + 10, 1), dc(s, 2)] }); }
  if (t === 2) { const [a, b] = [tenths(r, 12, 89), tenths(r, 111, 689)]; const s = a * 10 + b; return num(r, `${ds(a, 1)} + ${ds(b, 2)} = ?`, dc(s, 2), `Viết ${ds(a, 1)} thành ${raw(a * 10, 2)} cho đủ hai chữ số, rồi cộng thẳng cột: ${ds(s, 2)}.`, { slips: [dc(a + b, 2), dc(s - 100, 2), dc(s + 10, 2)] }); }
  const a = tenths(r, 11, 69); const whole = r.int(Math.floor(a / 10) + 2, 10) * 10; const b = whole - a; const c = tenths(r, 111, 489); const s = whole * 10 + c;
  return num(r, `${ds(a, 1)} + ${ds(c, 2)} + ${ds(b, 1)} = ?`, dc(s, 2), `Gộp hai số có tổng tròn: ${ds(a, 1)} + ${ds(b, 1)} = ${ds(whole, 1)}, rồi ${ds(whole, 1)} + ${ds(c, 2)} = ${ds(s, 2)}.`, { slips: [dc(a + b + c, 2), dc(s - 100, 2), dc(s + 100, 2)] });
};
const subDec: Gen = (r, t) => {
  if (t === 1) { const b = tenths(r, 11, 49); const a = tenths(r, b + 11, 98); const s = a - b; return num(r, `${ds(a, 1)} − ${ds(b, 1)} = ?`, dc(s, 1), `Đặt dấu phẩy thẳng cột. Tính ${a} − ${b} = ${s}, rồi viết dấu phẩy: ${tidy(s, 1)}.`, { pic: { k: 'column', a: dc(a, 1), b: dc(b, 1), op: '−' }, slips: [dc(s + 10, 1), dc(a + b, 1), dc(s, 2)] }); }
  if (t === 2) { const b = tenths(r, 111, 489); const a = r.yes() ? tenths(r, 52, 98) * 10 : r.int(5, 12) * 100; const s = a - b; return num(r, `${ds(a, 2)} − ${ds(b, 2)} = ?`, dc(s, 2), `Viết ${ds(a, 2)} thành ${raw(a, 2)} rồi trừ thẳng cột: ${ds(s, 2)}.`, { slips: [dc(s + 100, 2), dc(s + 10, 2), dc(a + b, 2)] }); }
  const [b, c] = [tenths(r, 111, 489), tenths(r, 12, 59) * 10]; const s = b + c;
  return r.yes() ? num(r, `? − ${ds(b, 2)} = ${ds(c, 2)}`, dc(s, 2), `Số bị trừ bằng hiệu cộng số trừ: ${ds(c, 2)} + ${ds(b, 2)} = ${ds(s, 2)}.`, { slips: [dc(Math.abs(c - b), 2), dc(s - 100, 2), dc(s + 10, 2)] }) : num(r, `${ds(s, 2)} − ? = ${ds(c, 2)}`, dc(b, 2), `Lấy số bị trừ trừ đi hiệu: ${ds(s, 2)} − ${ds(c, 2)} = ${ds(b, 2)}.`, { slips: [dc(s + c, 2), dc(b + 100, 2), dc(b + 10, 2)] });
};
const wordDec: Gen = (r, t) => {
  const w = r.pick([{ one: 'Xô thứ nhất có', two: 'xô thứ hai có', u: 'l', ul: 'lít nước', both: 'Cả hai xô có', more: 'nhiều hơn xô thứ nhất', less: 'ít hơn xô thứ nhất' }, { one: 'Sợi dây đỏ dài', two: 'sợi dây xanh dài', u: 'm', ul: 'mét', both: 'Cả hai sợi dài', more: 'hơn sợi đỏ', less: '' }]);
  const [a, d] = [tenths(r, 32, 79), tenths(r, 11, 29)]; const [A, D] = [`${ds(a, 1)} ${w.u}`, `${ds(d, 1)} ${w.u}`];
  if (t === 1) return num(r, `${w.one} ${A}, ${w.two} ${D}. ${w.both} bao nhiêu ${w.ul}?`, dc(a + d, 1), `Gộp lại thì làm phép cộng: ${ds(a, 1)} + ${ds(d, 1)} = ${ds(a + d, 1)}.`, { unit: w.u, slips: [dc(a - d, 1), dc(a + d - 10, 1), dc(a + d + 10, 1)], pic: { k: 'model', rows: [{ name: '', parts: 1, part: A, extra: D }], total: '?' } });
  if (t === 2) { const c = d * 10 + r.int(1, 9); const s = a * 10 - c; return num(r, `${w.one} ${A}, ${w.less ? `${w.two} ${w.less}` : 'sợi dây xanh ngắn hơn sợi đỏ'} ${ds(c, 2)} ${w.u}. ${upper(w.two)} bao nhiêu ${w.ul}?`, dc(s, 2), `${ds(a, 1)} − ${ds(c, 2)} = ${ds(s, 2)}. Nhớ viết ${ds(a, 1)} thành ${raw(a * 10, 2)} trước khi trừ.`, { unit: w.u, slips: [dc(a * 10 + c, 2), dc(s + 100, 2), dc(s + 10, 2)] }); }
  const s = 2 * a + d; return num(r, `${w.one} ${A}, ${w.two} ${w.more} ${D}. ${w.both} bao nhiêu ${w.ul}?`, dc(s, 1), `Phần thứ hai: ${ds(a, 1)} + ${ds(d, 1)} = ${ds(a + d, 1)}. Tất cả: ${ds(a, 1)} + ${ds(a + d, 1)} = ${ds(s, 1)}.`, { unit: w.u, slips: [dc(a + d, 1), dc(2 * a - d, 1), dc(s - 10, 1)] });
};
const hopDec: Gen = (r, t) => {
  const end = (s: number, b: number, c: number) => (t === 1 ? s + b : t === 2 ? s - b : s + b - c);
  const [a, s, b, c] = until(() => { const o = r.int(0, 7); return [o, o * 10 + r.int(6, 14), r.int(2, t === 1 ? 5 : 6), r.int(1, 4)]; }, ([o, x, y, z]) => y !== z && clean(o, 0.1, dc(end(x, y, z), 1)));
  const e = end(s, b, c); const [S, B, C, E] = [s, b, c, e].map((x) => ds(x, 1));
  return line(t === 1 ? `Cún đứng ở số ${S} và nhảy tới ${B} đơn vị. Cún đến số nào?` : t === 2 ? `Cún đứng ở số ${S} và nhảy lùi ${B} đơn vị. Cún đến số nào?` : `Cún đứng ở số ${S}, nhảy tới ${B} đơn vị rồi nhảy lùi ${C} đơn vị. Cún đến số nào?`, a, a + 2, 0.1, dc(e, 1), `Mỗi khoảng nhỏ là 0,1. ${t === 1 ? `${S} + ${B}` : t === 2 ? `${S} − ${B}` : `${S} + ${B} − ${C}`} = ${E}.`, dc(s, 1));
};

const mulDec: Gen = (r, t) => {
  if (t === 1) { const [a, b] = [tenths(r, 12, 89), r.int(2, 9)]; return num(r, `${ds(a, 1)} × ${b} = ?`, dc(a * b, 1), `Tính như số tự nhiên: ${a} × ${b} = ${a * b}. Thừa số có 1 chữ số sau dấu phẩy nên kết quả là ${tidy(a * b, 1)}.`, { slips: [a * b, dc(a * b, 2), dc(a * b + 10, 1), dc(a * b - 10, 1)] }); }
  if (t === 2) { const [a, b] = [tenths(r, 12, 69), tenths(r, 11, 49)]; return num(r, `${ds(a, 1)} × ${ds(b, 1)} = ?`, dc(a * b, 2), `Tính ${a} × ${b} = ${f(a * b)}. Hai thừa số có tất cả 2 chữ số sau dấu phẩy nên kết quả là ${tidy(a * b, 2)}.`, { slips: [dc(a * b, 1), dc(a * b, 3), dc(a * b + 100, 2)] }); }
  if (r.yes()) { const [a, b] = [tenths(r, 12, 69), tenths(r, 2, 39)]; return num(r, `? : ${ds(b, 1)} = ${ds(a, 1)}`, dc(a * b, 2), `Số bị chia bằng thương nhân số chia: ${ds(a, 1)} × ${ds(b, 1)} = ${ds(a * b, 2)}.`, { slips: [dc(a * b, 1), dc(a + b, 1), dc(a * b, 3)] }); }
  const [c, d] = [tenths(r, 112, 389), r.int(2, 9)]; return num(r, `${ds(c, 2)} × ${ds(d, 1)} = ?`, dc(c * d, 3), `Tính ${c} × ${d} = ${f(c * d)}. Hai thừa số có tất cả 3 chữ số sau dấu phẩy nên kết quả là ${tidy(c * d, 3)}.`, { slips: [dc(c * d, 2), dc(c * d, 1), dc(c * d + 100, 3)] });
};
/** A factor and how many places it moves the comma to the right. */
const SHIFT: [string, number][] = [['0,01', -2], ['0,1', -1], ['10', 1], ['100', 2], [f(1000), 3]];
const others = (r: Rand, p: number) => r.mix(SHIFT.filter((x) => x[1] !== p)).map((x) => x[0]);
const mulTen: Gen = (r, t) => {
  const n = tenths(r, 112, 989); const [s, p] = t === 1 ? r.pick(SHIFT.slice(2, 4)) : t === 2 ? r.pick([SHIFT[1], SHIFT[4]]) : r.pick(SHIFT.slice(1)); const right = p > 0 ? dc(n * 10 ** p, 2) : dc(n, 2 - p); const move = `dấu phẩy chuyển sang ${p > 0 ? 'phải' : 'trái'} ${Math.abs(p)} chữ số${p > 2 ? ', thiếu chữ số thì viết thêm 0' : ''}`;
  if (t < 3) return num(r, `${ds(n, 2)} × ${s} = ?`, right, `Nhân với ${s} thì ${move}: ${ds(n, 2)} thành ${f(right)}.`, { slips: [right * 10, dc(n, 3), dc(n * 1000, 2), dc(n * 10, 2), n] });
  return choose(`${ds(n, 2)} × ? = ${f(right)}`, s, others(r, p), `${upper(move)}, nên số cần tìm là ${s}.`);
};
const paintMul: Gen = (r, t) => {
  const [a, b] = t === 1 ? [r.int(1, 4), r.int(2, 5)] : t === 2 ? [r.int(4, 7), r.int(4, 7)] : [r.int(2, 5), r.int(3, 6)]; const c = t === 3 ? r.int(2, 9) : 0; const x = `0,${a} × 0,${b}`; const v = ds(a * b, 2);
  return { ask: `Bảng có 100 ô, mỗi ô là 0,01. Em tô số ô ứng với kết quả của phép tính ${x}${c ? ` + 0,0${c}` : ''}.`, answer: String(a * b + c), why: c ? `${x} = ${v}, rồi ${v} + 0,0${c} = ${ds(a * b + c, 2)}. Vậy tô ${a * b + c} ô.` : `${x} = ${v}, tức là ${a * b} ô. Tô ${a} hàng, mỗi hàng ${b} ô là đủ.`, make: { k: 'paint', cols: 10, rows: 10, need: a * b + c } };
};
const wordMul: Gen = (r, t) => {
  if (t === 1) { const [a, b] = [r.pick([5, 12, 15, 18, 25]), r.int(3, 8)]; return num(r, `Mỗi chai có ${ds(a, 1)} l nước. ${b} chai như thế có bao nhiêu lít nước?`, dc(a * b, 1), `Lấy lượng nước của 1 chai nhân với số chai: ${ds(a, 1)} × ${b} = ${ds(a * b, 1)}.`, { unit: 'l', slips: [dc(a + b * 10, 1), a * b, dc(a * b, 2)], pic: { k: 'model', rows: [{ name: '', parts: b, part: ds(a, 1), text: '?' }] } }); }
  if (t === 2) { const [a, b] = [tenths(r, 41, 86), tenths(r, 21, 39)]; return num(r, `Mảnh vườn hình chữ nhật dài ${ds(a, 1)} m, rộng ${ds(b, 1)} m. Diện tích mảnh vườn là bao nhiêu mét vuông?`, dc(a * b, 2), `Diện tích bằng chiều dài nhân chiều rộng: ${ds(a, 1)} × ${ds(b, 1)} = ${ds(a * b, 2)}.`, { unit: 'm²', slips: [dc(2 * (a + b), 1), dc(a * b, 1), dc(a + b, 1)] }); }
  const [a, d] = [tenths(r, 41, 86), tenths(r, 11, 24)]; const b = a - d; return num(r, `Tấm bạt hình chữ nhật dài ${ds(a, 1)} m, chiều rộng kém chiều dài ${ds(d, 1)} m. Diện tích tấm bạt là bao nhiêu mét vuông?`, dc(a * b, 2), `Chiều rộng: ${ds(a, 1)} − ${ds(d, 1)} = ${ds(b, 1)}. Diện tích: ${ds(a, 1)} × ${ds(b, 1)} = ${ds(a * b, 2)}.`, { unit: 'm²', slips: [dc(a * d, 2), dc(2 * (a + b), 1), dc(a * (a + d), 2)] });
};

const divDec: Gen = (r, t) => {
  if (t === 1) { const [b, q] = [r.int(2, 9), tenths(r, 11, 49)]; return num(r, `${ds(b * q, 1)} : ${b} = ?`, dc(q, 1), `Chia phần nguyên trước, viết dấu phẩy vào thương rồi chia tiếp. Thử lại: ${ds(q, 1)} × ${b} = ${ds(b * q, 1)}.`, { slips: [q, dc(q, 2), dc(q + 10, 1)] }); }
  if (t === 2) { const [b, q] = [tenths(r, 2, 36), tenths(r, 12, 59)]; return num(r, `${ds(b * q, 2)} : ${ds(b, 1)} = ?`, dc(q, 1), `Chuyển dấu phẩy của cả hai số sang phải 1 chữ số: ${ds(b * q, 1)} : ${b} = ${ds(q, 1)}.`, { slips: [dc(q, 2), q, dc(q + 10, 1)] }); }
  if (r.yes()) { const b = r.pick([4, 5, 8]); const a = until(() => r.int(b + 1, 60), (x) => x % b !== 0); const q = (a * 1000) / b; return num(r, `${a} : ${b} = ?`, dc(q, 3), `Được ${Math.floor(a / b)}, dư ${a % b}. Viết dấu phẩy vào thương, thêm chữ số 0 vào số dư rồi chia tiếp: ${ds(q, 3)}.`, { slips: [Math.floor(a / b) + dc(a % b, 1), dc(q, 2), dc(q + 1000, 3)] }); }
  const [b, q] = [tenths(r, 12, 36), tenths(r, 12, 49)]; return num(r, `? × ${ds(b, 1)} = ${ds(b * q, 2)}`, dc(q, 1), `Lấy tích chia cho thừa số đã biết: ${ds(b * q, 2)} : ${ds(b, 1)} = ${ds(q, 1)}.`, { slips: [dc(q, 2), q, dc(q + 10, 1)] });
};
const divTen: Gen = (r, t) => {
  const n = tenths(r, 112, 989); const [s, p] = t === 1 ? r.pick(SHIFT.slice(2, 4)) : t === 2 ? r.pick(SHIFT.slice(0, 2)) : r.pick(SHIFT.slice(0, 4)); const at = p > 0 ? 1 : 2; const right = p > 0 ? dc(n, at + p) : dc(n * 10 ** -p, at); const move = `dấu phẩy chuyển sang ${p > 0 ? 'trái' : 'phải'} ${Math.abs(p)} chữ số`;
  if (t < 3) return num(r, `${ds(n, at)} : ${s} = ?`, right, `Chia cho ${s} thì ${move}: ${ds(n, at)} thành ${f(right)}.`, { slips: p > 0 ? [dc(n * 10 ** p, 1), dc(n, 4 - p), n] : [dc(n, 3), dc(n * 10 ** (3 + p), 2), n * 10] });
  return choose(`${ds(n, at)} : ? = ${f(right)}`, s, others(r, p), `${upper(move)}, nên số cần tìm là ${s}.`);
};
const wordDiv: Gen = (r, t) => {
  if (t === 1) { const [b, q] = [r.int(3, 6), tenths(r, 4, 19)]; const a = b * q; return num(r, `Rót đều ${ds(a, 1)} l nước vào ${b} bình. Mỗi bình có bao nhiêu lít nước?`, dc(q, 1), `Chia đều thì làm phép chia: ${ds(a, 1)} : ${b} = ${ds(q, 1)}.`, { unit: 'l', slips: [dc(a * b, 1), q, dc(q, 2), dc(q + 10, 1)], pic: { k: 'model', rows: [{ name: '', parts: b, part: '?' }], total: `${ds(a, 1)} l` } }); }
  if (t === 2) { const [b, q] = [r.pick([12, 15, 18, 25, 4, 8]), r.int(4, 12)]; const a = b * q; return num(r, `Cuộn dây dài ${ds(a, 1)} m được cắt thành các đoạn, mỗi đoạn dài ${ds(b, 1)} m. Cắt được bao nhiêu đoạn?`, q, `Lấy độ dài cuộn dây chia cho độ dài 1 đoạn: ${ds(a, 1)} : ${ds(b, 1)} = ${q}.`, { unit: 'đoạn', slips: [q + 2, q * 10, q - 1] }); }
  const [m, n, q] = [r.int(2, 5), r.int(6, 9), tenths(r, 12, 48)]; return num(r, `${m} túi gạo như nhau nặng ${ds(m * q, 1)} kg. ${n} túi gạo như thế nặng bao nhiêu ki-lô-gam?`, dc(n * q, 1), `Một túi: ${ds(m * q, 1)} : ${m} = ${ds(q, 1)}. Vậy ${n} túi: ${ds(q, 1)} × ${n} = ${ds(n * q, 1)}.`, { unit: 'kg', slips: [dc(m * q * n, 1), dc((n - m) * q, 1), dc((n + 1) * q, 1)] });
};
const sameDiv: Gen = (r, t) => {
  const b = t === 1 ? r.int(2, 9) : tenths(r, 12, 36); const q = t === 3 ? tenths(r, 12, 39) : r.int(2, 9); const a = b * q; const p = t === 3 ? 2 : 1;
  return choose(`Phép chia nào có cùng kết quả với ${ds(a, p)} : ${ds(b, 1)}?`, `${ds(a, p - 1)} : ${b}`, [`${ds(a, p)} : ${b}`, `${ds(a, p - 1)} : ${ds(b, 1)}`, `${ds(a, p + 1)} : ${b}`], 'Nhân cả số bị chia và số chia với 10 thì thương không đổi, nên dấu phẩy của hai số cùng chuyển sang phải 1 chữ số.');
};

// 2. Fractions, ratios, percent
/** Lowest terms, as a mixed number when it is more than 1. */
const mixed = (n: number, d: number) => { const g = gcd(n, d); const [a, b] = [n / g, d / g]; return b === 1 ? f(a) : a < b ? `${a}/${b}` : `${Math.floor(a / b)} ${a % b}/${b}`; };
const thenLow = (n: number, d: number) => (gcd(n, d) > 1 ? `${n}/${d} = ${frac(n, d)}` : `${n}/${d}`);
const proper = (r: Rand, a: number, b: number): [number, number] => until((): [number, number] => { const d = r.int(a, b); return [r.int(1, d - 1), d]; }, ([n, d]) => gcd(n, d) === 1);
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const addFrac: Gen = (r, t) => {
  const [[a, b], [c, d]] = until(() => [proper(r, 2, t === 1 ? 6 : 9), proper(r, 2, t === 1 ? 5 : 9)], ([x, y]) => x[1] !== y[1] && lcm(x[1], y[1]) <= (t === 1 ? 30 : 45) && x[0] / x[1] > y[0] / y[1]);
  const L = lcm(b, d); const [x, y] = [(a * L) / b, (c * L) / d];
  if (t === 3) { const w = r.int(1, 3); const top = (w * b + a) * (L / b); const n = top + y; return choose(`${w} ${a}/${b} + ${c}/${d} = ?`, mixed(n, L), [`${w} ${frac(a + c, b + d)}`, mixed(n + L, L), mixed(top - y, L), mixed(n + 1, L)], `Đổi ${w} ${a}/${b} = ${w * b + a}/${b}. Quy đồng rồi cộng: ${top}/${L} + ${y}/${L} = ${n}/${L}, tức là ${mixed(n, L)}.`); }
  const minus = t === 2 && r.yes(0.6); const n = minus ? x - y : x + y; const naive = minus ? (a > c && b > d ? [frac(a - c, b - d)] : []) : [frac(a + c, b + d)];
  return choose(`${a}/${b} ${minus ? '−' : '+'} ${c}/${d} = ?`, frac(n, L), [...naive, frac(minus ? x + y : x - y, L), frac(n + 1, L), frac(n + 2, L)], `Quy đồng: ${[b === L ? '' : `${a}/${b} = ${x}/${L}`, d === L ? '' : `${c}/${d} = ${y}/${L}`].filter(Boolean).join(', ')}. Vậy ${x}/${L} ${minus ? '−' : '+'} ${y}/${L} = ${thenLow(n, L)}.`, t === 1 ? { k: 'bars', fracs: [[a, b], [c, d]] } : undefined);
};
const mulFrac: Gen = (r, t) => {
  const [[a, b], [c, d]] = until(() => [proper(r, 2, 7), proper(r, 2, t === 1 ? 5 : 7)], ([x, y]) => x.join() !== y.join());
  const [mul, div, flip] = [frac(a * c, b * d), frac(a * d, b * c), frac(b * c, a * d)];
  if (t === 1) return choose(`${a}/${b} × ${c}/${d} = ?`, mul, [div, frac(a + c, b * d), frac(a + c, b + d), frac(a * c + 1, b * d)], `Tử nhân tử, mẫu nhân mẫu: ${a}/${b} × ${c}/${d} = ${thenLow(a * c, b * d)}.`);
  if (t === 2) return choose(`${a}/${b} : ${c}/${d} = ?`, div, [mul, flip, frac(a * d + 1, b * c)], `Nhân với phân số đảo ngược của ${c}/${d}: ${a}/${b} × ${d}/${c} = ${thenLow(a * d, b * c)}.`);
  return r.yes() ? choose(`? × ${c}/${d} = ${a}/${b}`, div, [mul, flip, frac(a * d + 1, b * c)], `Lấy tích chia cho thừa số đã biết: ${a}/${b} : ${c}/${d} = ${thenLow(a * d, b * c)}.`) : choose(`? : ${c}/${d} = ${a}/${b}`, mul, [div, flip, frac(a * c + 1, b * d)], `Lấy thương nhân với số chia: ${a}/${b} × ${c}/${d} = ${thenLow(a * c, b * d)}.`);
};
const mixedNum: Gen = (r, t) => {
  const w = r.int(1, 3); const [n, d] = proper(r, 2, t === 1 ? 6 : 9); const top = w * d + n;
  if (t === 1) return choose('Mỗi băng giấy là 1 đơn vị. Phần tô màu ứng với hỗn số nào?', `${w} ${n}/${d}`, [`${w + 1} ${n}/${d}`, `${w} ${d - n}/${d}`, `${w + 2} ${n}/${d}`, `${w + 1} ${d - n}/${d}`], `Có ${w} băng tô kín và ${n}/${d} băng nữa, viết là ${w} ${n}/${d}.`, { k: 'bars', fracs: [...range(1, w).map((): [number, number] => [d, d]), [n, d]] });
  if (t === 2) return choose(`Viết hỗn số thành phân số: ${w} ${n}/${d} = ?`, `${top}/${d}`, [`${w + n}/${d}`, `${w * n + d}/${d}`, `${top + d}/${d}`, `${top + 1}/${d}`], `Lấy phần nguyên nhân mẫu số rồi cộng tử số: ${w} × ${d} + ${n} = ${top}. Giữ nguyên mẫu số ${d}.`);
  if (r.yes()) return choose(`Viết phân số thành hỗn số: ${top}/${d} = ?`, `${w} ${n}/${d}`, [`${w + 1} ${n}/${d}`, `${w} ${d - n}/${d}`, `${w} ${n}/${d + 1}`], `${top} chia ${d} được ${w}, dư ${n}. Phần nguyên là ${w}, tử số là ${n}: ${w} ${n}/${d}.`);
  const e = r.pick([2, 4, 5, 20]); const m = until(() => r.int(1, e - 1), (x) => gcd(x, e) === 1); const h = (m * 100) / e; const v = w * 100 + h; return num(r, `Viết hỗn số ${w} ${m}/${e} thành số thập phân.`, dc(v, 2), `Đổi mẫu số thành 100: ${m}/${e} = ${h}/100, tức là ${ds(h, 2)}. Vậy được ${ds(v, 2)}.`, { slips: [dc(w * 100 + m, 2), dc(w * 1000 + h, 3), dc(v + 100, 2)] });
};
const sortFrac: Gen = (r, t) => {
  const sets = t === 1 ? r.pick([[2, 4, 8], [3, 6, 12], [2, 5, 10]]) : [2, 3, 4, 5, 6, 8, 10, 12]; const common = (l: [number, number][]) => l.reduce((m, [, d]) => lcm(m, d), 1);
  const list = until(() => r.mix(sets).slice(0, t === 1 ? 3 : 4).map((d): [number, number] => [until(() => r.int(1, t === 3 ? d * 2 - 1 : d - 1), (n) => gcd(n, d) === 1), d]), (l) => new Set(l.map(([n, d]) => (n / d).toFixed(6))).size === l.length && common(l) <= (t === 3 ? 60 : 40) && (t < 3 || l.some(([n, d]) => n > d)));
  const up = t < 3 || r.yes(); const s = list.sort((x, y) => (x[0] / x[1] - y[0] / y[1]) * (up ? 1 : -1)).map(([n, d]) => mixed(n, d));
  return order(`Em chạm các số theo thứ tự từ ${up ? 'bé đến lớn' : 'lớn đến bé'}.`, s, `${t === 3 ? 'So sánh phần nguyên trước, bằng nhau thì' : 'Muốn so sánh, ta'} quy đồng mẫu số ${common(list)}. Thứ tự đúng: ${s.join('; ')}.`);
};

const ratioOf: Gen = (r, t) => {
  if (t === 1) { const [a, b] = until(() => [r.int(2, 7), r.int(2, 7)], ([x, y]) => gcd(x, y) === 1); return choose('Tỉ số của số quả táo và số quả chuối là bao nhiêu?', `${a}/${b}`, [`${b}/${a}`, `${a}/${a + b}`, `${b}/${a + b}`], `Có ${a} quả táo và ${b} quả chuối. Số nào nhắc trước thì viết trước: ${a} : ${b} hay ${a}/${b}.`, { k: 'things', sets: [{ icon: 'red-apple', n: a }, { icon: 'banana', n: b }], perRow: 4 }); }
  const [m, n, k] = until(() => [r.int(2, 7), r.int(2, 7), r.int(2, 4)], ([x, y, z]) => gcd(x, y) === 1 && (x + y) * z <= 36); const [a, b] = [m * k, n * k]; const wrong = [`${n}/${m}`, frac(m, m + n), frac(n, m + n)];
  if (t === 2) return choose(`Câu lạc bộ có ${a} bạn nam và ${b} bạn nữ. Tỉ số của số bạn nam và số bạn nữ, viết gọn nhất, là bao nhiêu?`, `${m}/${n}`, wrong, `${a} : ${b} viết thành ${a}/${b}. Chia cả tử và mẫu cho ${k} được ${m}/${n}.`);
  return choose(`Câu lạc bộ có ${a + b} bạn, trong đó có ${a} bạn nam. Tỉ số của số bạn nam và số bạn nữ, viết gọn nhất, là bao nhiêu?`, `${m}/${n}`, [wrong[1], wrong[0], wrong[2]], `Số bạn nữ: ${a + b} − ${a} = ${b}. Tỉ số là ${a}/${b}, chia cả tử và mẫu cho ${k} được ${m}/${n}.`);
};
const pctOf: Gen = (r, t) => {
  if (t === 1) { const [c, w] = r.pick([[5, 4], [5, 5], [10, 5], [5, 2]]); const all = c * w; const n = r.int(1, all - 1); const p = (n * 100) / all; return pct(r, 'Đã tô màu bao nhiêu phần trăm số ô của bảng?', p, `Tô ${n} ô trong ${all} ô: ${n} : ${all} = ${ds(p, 2)}, tức là ${p}%.`, [100 - p, n, p + 10].filter((x) => x <= 100), { k: 'grid', cols: c, rows: w, on: cells(n, c) }); }
  const b = r.pick([20, 40, 50, 80, 200, 250, 300, 400]);
  if (t === 2) { const p = until(() => r.int(1, 19) * 5, (x) => (b * x) % 100 === 0); const a = (b * p) / 100; return pct(r, `Tỉ số phần trăm của ${a} và ${b} là bao nhiêu?`, p, `Lấy ${a} chia ${b} rồi nhân với 100: ${a} : ${b} = ${ds(p, 2)}, tức là ${p}%.`, [100 - p, a, p + 10].filter((x) => x <= 100)); }
  const q = until(() => r.pick([10, 15, 20, 25, 30, 40, 50]), (x) => (b * x) % 100 === 0); const up = (b * q) / 100;
  return pct(r, `Tháng trước đội trồng ${b} cây, tháng này trồng ${b + up} cây. Số cây tháng này tăng bao nhiêu phần trăm so với tháng trước?`, q, `Số cây tăng thêm: ${b + up} − ${b} = ${up}. So với tháng trước: ${up} : ${b} = ${ds(q, 2)}, tức là ${q}%.`, [100 + q, up, q + 10]);
};
const FR: [number, number][] = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [9, 20], [11, 20], [3, 25], [6, 25], [9, 25], [12, 25]];
const pctForm: Gen = (r, t) => {
  if (t === 1) { const n = r.int(3, 98); return pct(r, `Viết số ${ds(n, 2)} thành tỉ số phần trăm.`, n, `${ds(n, 2)} là ${n}/100, viết là ${n}%.`, [n * 10, n < 90 ? n + 10 : n - 10, n > 20 ? n - 10 : n + 5]); }
  const [a, b] = r.pick(FR); const p = (a * 100) / b;
  if (t === 2) return pct(r, `Viết phân số ${a}/${b} thành tỉ số phần trăm.`, p, `Đổi mẫu số thành 100: ${a}/${b} = ${p}/100, viết là ${p}%.`, [a * 10 + b, 100 - p, p + 5]);
  if (r.yes()) return choose(`Viết ${p}% thành phân số tối giản.`, `${a}/${b}`, [frac(100 - p, 100), frac(p, 1000), frac(p + 5, 100), frac(p + 1, 100)], `${p}% là ${p}/100. Chia cả tử và mẫu cho ${100 / b} được ${a}/${b}.`);
  const n = tenths(r, 15, 985); return pct(r, `Viết số ${ds(n, 3)} thành tỉ số phần trăm.`, dc(n, 1), `Nhân với 100 rồi viết thêm kí hiệu phần trăm: ${ds(n, 3)} × 100 = ${ds(n, 1)}, viết là ${ds(n, 1)}%.`, [n, dc(n, 2), dc(n, 3)]);
};
const paintRatio: Gen = (r, t) => {
  const [c, w] = r.pick([[5, 4], [6, 4], [6, 5], [8, 5], [10, 4], [5, 5]]); const all = c * w; const done = (ask: string, need: number, why: string): Problem => ({ ask: `Bảng có ${all} ô. Em tô ${ask}.`, answer: String(need), why, make: { k: 'paint', cols: c, rows: w, need } });
  if (t === 1) { const p = until(() => r.int(1, 9) * 10 + (r.yes(0.3) ? 5 : 0), (x) => (all * x) % 100 === 0 && (all * x) / 100 <= 24); const n = (all * p) / 100; return done(`màu ${p}% số ô`, n, `Số ô cần tô: ${all} × ${p} : 100 = ${n}.`); }
  const [a, b] = until(() => [r.int(1, 5), r.int(1, 7)], ([x, y]) => gcd(x, y) === 1 && x !== y && all % (x + y) === 0); const u = all / (a + b);
  return t === 2 ? done(`sao cho tỉ số của số ô tô màu và số ô trắng là ${a} : ${b}`, a * u, `Có ${a} + ${b} = ${a + b} phần bằng nhau, mỗi phần ${u} ô. Tô ${a} phần là ${a * u} ô.`) : done(a === 1 ? `sao cho số ô trắng gấp ${b} lần số ô tô màu` : `sao cho số ô trắng bằng ${b}/${a} số ô tô màu`, a * u, `Ô tô màu là ${a} phần, ô trắng là ${b} phần. Mỗi phần: ${all} : ${a + b} = ${u} ô. Vậy tô ${a * u} ô.`);
};

const EASY = [[50, 2], [25, 4], [20, 5], [10, 10]] as const;
const HARD = [15, 30, 35, 40, 45, 60, 65, 70, 75, 80];
const partOf: Gen = (r, t) => {
  if (t === 1) { const [p, k] = r.pick(EASY); const v = r.int(2, 15); return num(r, `${p}% của ${v * k} là bao nhiêu?`, v, `${p}% là 1 phần trong ${k} phần bằng nhau: ${v * k} : ${k} = ${v}.`, { slips: [p, v * k - p, v * 2, v + 5].filter((x) => x > 0), pic: { k: 'model', rows: [{ name: '', parts: k, part: `${p}%` }], total: f(v * k) }, min: 1 }); }
  const p = r.pick(HARD); const n = t === 2 ? until(() => r.int(2, 40) * 20, (x) => (x * p) % 100 === 0) : until(() => r.int(12, 95), (x) => (x * p) % 100 !== 0); const s = n * p;
  return num(r, `${p}% của ${n} là bao nhiêu?`, dc(s, 2), `Lấy ${n} chia 100 rồi nhân ${p}: ${n} : 100 × ${p} = ${ds(s, 2)}.`, { slips: [dc(n * (100 - p), 2), dc(s, 1), dc(s, 3), dc(s + n * 10, 2)] });
};
const wholeOf: Gen = (r, t) => {
  if (t === 1) { const [p, k] = r.pick(EASY); const v = r.int(3, 15); return num(r, `${p}% của một số là ${v}. Số đó là bao nhiêu?`, v * k, `Cả số là 100%, gồm ${k} phần như thế: ${v} × ${k} = ${v * k}.`, { slips: [v * p, v + p, v * (k + 1), v * k + 10], pic: { k: 'model', rows: [{ name: '', parts: k, part: String(v), text: '?' }] }, min: 1 }); }
  if (t === 2) { const p = r.pick(HARD); const n = until(() => r.int(2, 20) * 20, (x) => (x * p) % 100 === 0); const a = (n * p) / 100; return num(r, `${p}% của một số là ${a}. Số đó là bao nhiêu?`, n, `Tìm 1% rồi tìm 100%: ${a} : ${p} × 100 = ${n}.`, { slips: [Math.round((a * p) / 100), a + p, n + 20], min: 1 }); }
  const { a: x } = r.pick(CAST); const [q, m] = until(() => [r.pick([20, 30, 40, 60, 70, 75, 80]), r.int(4, 15) * 20], ([y, z]) => (y * z) % 100 === 0); const s = (q * m) / 100;
  return num(r, `${x} đã đọc ${s} trang, bằng ${q}% số trang của quyển sách. ${x} còn phải đọc bao nhiêu trang nữa?`, m - s, `Cả quyển: ${s} : ${q} × 100 = ${m} trang. Còn lại: ${m} − ${s} = ${m - s} trang.`, { unit: 'trang', slips: [m, Math.round((s * (100 - q)) / 100), m - s + 10], min: 1 });
};
const PIES = [[50, 30, 20], [40, 35, 25], [45, 30, 25], [55, 25, 20], [60, 25, 15], [35, 40, 25]];
const wordPct: Gen = (r, t) => {
  if (t === 1) { const v = r.pick(PIES); const all = until(() => r.pick([20, 40, 60, 80, 100, 200]), (n) => v.every((x) => (x * n) % 100 === 0)); const items = ['Bóng đá', 'Cầu lông', 'Bơi'].map((name, i) => ({ name, v: v[i] })); const { name, v: p } = r.pick(items); const n = (all * p) / 100; return num(r, `Biểu đồ cho biết môn thể thao yêu thích của ${all} bạn. Có bao nhiêu bạn thích môn ${lower(name)}?`, n, `Phần này chiếm ${p}%: ${all} × ${p} : 100 = ${n}.`, { unit: 'bạn', slips: [p, all - n, n + 10, n + 5], pic: { k: 'pie', items }, min: 1 }); }
  if (t === 2) { const c = r.int(10, 40) * 10000; const p = r.pick([10, 15, 20, 25, 30, 40]); const s = (c * (100 - p)) / 100; return num(r, `Một chiếc ba lô giá ${f(c)} đồng, được giảm giá ${p}%. Giá sau khi giảm là bao nhiêu đồng?`, s, `Giá sau khi giảm bằng ${100 - p}% giá ban đầu: ${f(c)} × ${100 - p} : 100 = ${f(s)}.`, { unit: 'đồng', slips: [c - s, c + (c - s), s + 10000, s + 5000], min: 1000 }); }
  const c = r.int(2, 20) * 1000000; const p = r.int(4, 6); const s = (c * p) / 100; const all = r.yes(); const gain = `Tiền lãi: ${f(c)} × ${p} : 100 = ${f(s)}`;
  return num(r, `Mẹ gửi tiết kiệm ${f(c)} đồng, lãi suất ${p}% một năm. ${all ? 'Sau 1 năm, cả tiền gửi và tiền lãi' : 'Sau 1 năm, riêng tiền lãi'} là bao nhiêu đồng?`, all ? c + s : s, all ? `${gain}. Cộng cả tiền gửi được ${f(c + s)} đồng.` : `${gain} đồng.`, { unit: 'đồng', slips: all ? [s, c + s * 10, c - s] : [c + s, s * 10, s / 10], min: 1000 });
};
const payPct: Gen = (r, t) => {
  const p = r.pick([10, 20, 25, 30, 40, 50]); const c = until(() => r.int(4, t === 1 ? 20 : 30) * 10000, (x) => (x * p) % 100000 === 0); const cut = (c * p) / 100; const target = t === 1 ? cut : t === 2 ? c - cut : 2 * (c - cut); const shoe = `Đôi giày giá ${f(c)} đồng, được giảm giá ${p}%.`;
  return { ask: t === 1 ? `${shoe} Em chọn đúng số tiền được giảm.` : t === 2 ? `${shoe} Em chọn đúng số tiền phải trả.` : `Mỗi hộp màu giá ${f(c)} đồng, được giảm giá ${p}%. Em chọn đúng số tiền để mua 2 hộp.`, answer: String(target), why: t === 1 ? `Số tiền được giảm: ${f(c)} × ${p} : 100 = ${f(cut)} đồng.` : t === 2 ? `Được giảm ${f(cut)} đồng. Phải trả: ${f(c)} − ${f(cut)} = ${f(target)} đồng.` : `Mỗi hộp sau khi giảm: ${f(c)} − ${f(cut)} = ${f(c - cut)}. Hai hộp: ${f(c - cut)} × 2 = ${f(target)} đồng.`, make: pay(r, target) };
};

const SM = [500, 1000, 2000, 5000]; const SK = [10000, 20000, 50000, 100000, 200000];
const sc = (n: number) => `1 : ${f(n)}`;
const segment = (cm: number, text: string): Pic => ({ k: 'fig', fig: { pts: [[0, 0], [cm * 30, 0]], sides: [text, ''], names: ['A', 'B'], wide: 150 } });
const toReal: Gen = (r, t) => {
  if (t === 1) { const [n, a] = [r.pick(SM), r.int(2, 9)]; const s = (a * n) / 100; return num(r, `Trên bản đồ tỉ lệ ${sc(n)}, đoạn thẳng AB dài ${a} cm. Độ dài thật của đoạn thẳng AB là bao nhiêu mét?`, s, `Độ dài thật: ${a} × ${f(n)} = ${f(a * n)}, tức là ${f(a * n)} cm. Đổi ra mét được ${f(s)} m.`, { unit: 'm', slips: [a * n, s * 10, n / 100, s + 10], pic: segment(a, `${a} cm`), min: 1 }); }
  if (t === 2) { const [n, a] = [r.pick(SK), r.yes() ? r.int(2, 12) * 10 : tenths(r, 15, 95)]; const s = a * n; return num(r, `Trên bản đồ tỉ lệ ${sc(n)}, đường từ trạm đến rừng dài ${ds(a, 1)} cm. Quãng đường thật dài bao nhiêu ki-lô-mét?`, dc(s, 6), `${ds(a, 1)} × ${f(n)} = ${ds(s, 1)}, tức là ${ds(s, 1)} cm. Cứ ${f(100000)} cm là 1 km nên quãng đường dài ${ds(s, 6)} km.`, { unit: 'km', slips: [dc(s, 5), dc(s, 7), dc(s * 2, 6), dc(s * 3, 6)].filter((x) => Number.isInteger(Math.round(x * 1e6) / 1e3)) }); }
  const n = r.pick([200, 500]); const [b, a] = until(() => [r.int(2, 6), r.int(3, 9)], ([x, y]) => y > x); const [A, B] = [(a * n) / 100, (b * n) / 100]; const area = r.yes();
  return num(r, `Trên bản vẽ tỉ lệ ${sc(n)}, sân chơi hình chữ nhật dài ${a} cm, rộng ${b} cm. ${area ? 'Diện tích thật của sân là bao nhiêu mét vuông?' : 'Chu vi thật của sân là bao nhiêu mét?'}`, area ? A * B : 2 * (A + B), `Kích thước thật: dài ${A} m, rộng ${B} m. ${area ? `Diện tích: ${A} × ${B} = ${f(A * B)} m².` : `Chu vi: (${A} + ${B}) × 2 = ${2 * (A + B)} m.`}`, { unit: area ? 'm²' : 'm', slips: area ? [a * b, 2 * (A + B), (a * b * n) / 100] : [2 * (a + b), A + B, A * B], pic: { k: 'fig', fig: { pts: [[0, 0], [a * 22, 0], [a * 22, b * 22], [0, b * 22]], sides: ['', `${b} cm`, `${a} cm`, ''], wide: a * 22 + 26 } }, min: 1 });
};
const toMap: Gen = (r, t) => {
  if (t === 1) { const [n, a] = [r.pick(SM), r.int(4, 14)]; const s = (a * n) / 100; return num(r, `Hàng rào thật dài ${f(s)} m. Trên bản đồ tỉ lệ ${sc(n)}, hàng rào đó dài bao nhiêu xăng-ti-mét?`, a, `Đổi ${f(s)} m = ${f(s * 100)} cm. Trên bản đồ: ${f(s * 100)} : ${f(n)} = ${a} cm.`, { unit: 'cm', slips: [a * 10, a + 1, a - 1, a + 2], min: 1 }); }
  if (t === 2) { const [n, a] = [r.pick(SK), r.int(2, 15)]; const s = a * n; return num(r, `Quãng đường thật dài ${ds(s, 5)} km. Trên bản đồ tỉ lệ ${sc(n)}, quãng đường đó dài bao nhiêu xăng-ti-mét?`, a, `Đổi ${ds(s, 5)} km = ${f(s)} cm. Trên bản đồ: ${f(s)} : ${f(n)} = ${a} cm.`, { unit: 'cm', slips: [a * 10, a + 1, a * 2, a - 1], min: 1 }); }
  const [n, a] = [r.pick(SK), tenths(r, 12, 88)]; const s = a * n; return num(r, `Quãng đường thật dài ${ds(s, 6)} km. Trên bản đồ tỉ lệ ${sc(n)}, quãng đường đó dài bao nhiêu mi-li-mét?`, a, `Đổi ${ds(s, 6)} km = ${f(s)} mm. Trên bản đồ: ${f(s)} : ${f(n)} = ${a} mm.`, { unit: 'mm', slips: [a * 10, a + 10, a + 1, a - 1], min: 1 });
};
const findScale: Gen = (r, t) => {
  if (t === 1) { const n = r.pick([...SM, 10000]); return choose(`Trên bản đồ, 1 cm ứng với ${n / 100} m ngoài thực tế. Bản đồ có tỉ lệ nào?`, sc(n), [sc(n / 100), sc(n * 10), sc(n / 10)], `Đổi ${n / 100} m = ${f(n)} cm. 1 cm ứng với ${f(n)} cm nên tỉ lệ là ${sc(n)}.`); }
  const [n, a] = t === 2 ? [r.pick(SK), r.int(2, 8) * 10] : [r.pick([2000, 4000, 10000, 20000, 40000]), r.pick([15, 25, 35, 45, 55, 65, 75])]; const s = (a * n) / 10; const real = t === 2 ? `${ds(s, 5)} km` : `${f(s / 100)} m`;
  return choose(`Quãng đường ${real} được vẽ dài ${ds(a, 1)} cm trên bản đồ. Bản đồ có tỉ lệ nào?`, sc(n), [sc(n * 10), sc(n / 10), sc(n * 2)], `Đổi ${real} = ${f(s)} cm. ${f(s)} : ${ds(a, 1)} = ${f(n)}, nên tỉ lệ là ${sc(n)}.`);
};

// 3. Geometry
type XY = [number, number];
/** x is where the top corner stands along the base: 0 is a right angle, above 1 the height falls outside. */
const triangle = (b: number, h: number, x: number, lb: string, lh: string): Pic => {
  const u = Math.min(200 / (b * Math.max(1, x)), 140 / h); const [B, H, X] = [b * u, h * u, b * u * x]; const [top, foot]: XY[] = [[X, 0], [X, H]]; const s = x > 1 ? -1 : 1;
  const fig: Fig = x === 0 ? { pts: [[0, 0], [B, H], [0, H]], sides: ['', lb, ''], right: [2], lines: [{ a: [0, 0], b: [0, H], text: lh, at: [32, H * 0.62] }] } : { pts: [top, [B, H], [0, H]], sides: ['', lb, ''], wide: x > 1 ? X + 32 : undefined, lines: [{ a: top, b: foot, text: lh, dash: true, at: [X + 31, H * (x > 1 ? 0.5 : 0.64)] }, { a: [X + 11 * s, H], b: [X + 11 * s, H - 11] }, { a: [X + 11 * s, H - 11], b: [X, H - 11] }, ...(x > 1 ? [{ a: [B, H] as XY, b: foot, dash: true }] : [])] };
  return { k: 'fig', fig };
};
const cutBox = (a: number, b: number): Pic => { const u = Math.min(200 / a, 140 / b); return { k: 'fig', fig: { pts: [[0, 0], [a * u, 0], [a * u, b * u], [0, b * u]], sides: ['', `${b} cm`, `${a} cm`, ''], lines: [{ a: [0, b * u], b: [a * u, 0], dash: true }], wide: a * u + 26 } }; };
const triArea: Gen = (r, t) => {
  if (t === 1) { const [b, h] = until(() => [r.int(5, 14), r.int(4, 10)], ([x, y]) => (x * y) % 2 === 0); const s = (b * h) / 2; return num(r, 'Diện tích hình tam giác là bao nhiêu xăng-ti-mét vuông?', s, `Đáy nhân chiều cao rồi chia 2: ${b} × ${h} : 2 = ${s}.`, { unit: 'cm²', slips: [b * h, b + h, 2 * (b + h)], pic: triangle(b, h, r.pick([0.3, 0.4, 0.6]), `${b} cm`, `${h} cm`), min: 1 }); }
  if (t === 2) { const [b, h] = until(() => [tenths(r, 41, 98), r.int(3, 9)], ([x, y]) => y < x / 10 + 2); const s = b * h; return num(r, 'Diện tích hình tam giác vuông là bao nhiêu xăng-ti-mét vuông?', dc(s * 5, 2), `Lấy hai cạnh góc vuông làm đáy và chiều cao: ${ds(b, 1)} × ${h} : 2 = ${ds(s * 5, 2)}.`, { unit: 'cm²', slips: [dc(s, 1), dc(b + h * 10, 1), dc(s * 5, 1)], pic: triangle(b / 10, h, 0, `${ds(b, 1)} cm`, `${h} cm`) }); }
  const [b, h] = until(() => [r.int(3, 9), tenths(r, 12, 60)], ([x, y]) => (x * y) % 2 === 0 && y > x * 5 && y < x * 14); return num(r, `Tam giác có đáy ${b} dm, chiều cao ${h} cm. Diện tích là bao nhiêu xăng-ti-mét vuông?`, b * h * 5, `Đổi ${b} dm = ${b * 10} cm. Diện tích: ${b * 10} × ${h} : 2 = ${f(b * h * 5)}.`, { unit: 'cm²', slips: [(b * h) / 2, b * h * 10, b * 10 + h], pic: triangle(b * 10, h, 1.35, `${b} dm`, `${h} cm`), min: 1 });
};
const triBack: Gen = (r, t) => {
  if (t === 1) { const [a, b] = until(() => [r.int(5, 14), r.int(3, 9)], ([x, y]) => x > y && (x * y) % 2 === 0); return num(r, `Cắt hình chữ nhật dài ${a} cm, rộng ${b} cm theo đường chéo thành hai tam giác bằng nhau. Diện tích mỗi tam giác là bao nhiêu xăng-ti-mét vuông?`, (a * b) / 2, `Mỗi tam giác bằng một nửa hình chữ nhật: ${a} × ${b} : 2 = ${(a * b) / 2}.`, { unit: 'cm²', slips: [a * b, a + b, 2 * (a + b)], pic: cutBox(a, b), min: 1 }); }
  const [known, want] = r.pick([['chiều cao', 'Cạnh đáy'], ['cạnh đáy', 'Chiều cao']]);
  if (t === 2) { const [x, y] = until(() => [r.int(4, 15), r.int(4, 12)], ([p, q]) => (p * q) % 2 === 0 && p !== q); const s = (x * y) / 2; return num(r, `Tam giác có diện tích ${s} cm², ${known} ${x} cm. ${want} dài bao nhiêu xăng-ti-mét?`, y, `Nhân đôi diện tích rồi chia cho ${known}: ${s} × 2 : ${x} = ${y}.`, { unit: 'cm', slips: [...(s % x === 0 ? [s / x] : []), y * 2, y + 1, y + 2], min: 1 }); }
  const [x, z] = [r.int(4, 12), tenths(r, 25, 95)]; const s = x * z * 5; return num(r, `Tam giác có diện tích ${ds(s, 2)} m², ${known} ${x} m. ${want} dài bao nhiêu mét?`, dc(z, 1), `Nhân đôi diện tích rồi chia cho ${known}: ${ds(s, 2)} × 2 : ${x} = ${ds(z, 1)}.`, { unit: 'm', slips: [dc(z * 5, 2), dc(z * 2, 1), dc(z + 10, 1)] });
};
const triInside: Gen = (r, t) => {
  const [a, b] = until(() => [r.int(6, 14), r.int(4, 10)], ([x, y]) => x > y && (x * y) % 4 === 0); const u = Math.min(200 / a, 140 / b); const [A, B] = [a * u, b * u]; const half = (a * b) / 2;
  const lines: Fig['lines'] = [{ a: [0, 0], b: [A, 0] }, { a: [A, 0], b: [A, B], text: `${b} cm`, at: [A + 30, B / 2] }, { a: [A, B], b: [0, B] }, { a: [0, B], b: [0, 0] }]; const whole: Pic = { k: 'fig', fig: { pts: [[r.pick([0.25, 0.4, 0.6]) * A, 0], [A, B], [0, B]], sides: ['', `${a} cm`, ''], lines, wide: A + 32 } };
  if (t === 1) return num(r, 'Diện tích hình tam giác tô màu là bao nhiêu xăng-ti-mét vuông?', half, `Đáy và chiều cao của tam giác bằng chiều dài và chiều rộng hình chữ nhật: ${a} × ${b} : 2 = ${half}.`, { unit: 'cm²', slips: [a * b, a + b, half + b], pic: whole, min: 1 });
  if (t === 2) return num(r, 'Phần không tô màu của hình chữ nhật có diện tích là bao nhiêu xăng-ti-mét vuông?', half, `Hình chữ nhật: ${a} × ${b} = ${a * b}. Tam giác tô màu bằng một nửa, nên phần còn lại là ${half}.`, { unit: 'cm²', slips: [a * b, 2 * (a + b), half + b], pic: whole, min: 1 });
  return num(r, 'M là trung điểm của cạnh dài. Diện tích tam giác tô màu là bao nhiêu xăng-ti-mét vuông?', half / 2, `Đáy của tam giác bằng nửa chiều dài, là ${f(a / 2)} cm. Diện tích: ${f(a / 2)} × ${b} : 2 = ${half / 2}.`, { unit: 'cm²', slips: [half, a * b, half + half / 2], pic: { k: 'fig', fig: { pts: [[0, 0], [A / 2, B], [0, B]], names: ['', 'M', ''], lines: [...lines, { a: [0, 0], b: [A, 0], text: `${a} cm`, at: [A / 2, -16] }], wide: A + 32 } }, min: 1 });
};
const triPaint: Gen = (r, t) => {
  if (t < 3) { const [b, h] = until(() => [r.int(3, t === 1 ? 6 : 10), r.int(2, t === 1 ? 6 : 8)], ([x, y]) => (x * y) % 2 === 0 && x * y >= (t === 1 ? 6 : 24) && x * y <= 60); const s = (b * h) / 2; return { ask: `Mỗi ô vuông có diện tích 1 cm². Em tô số ô bằng diện tích tam giác đáy ${b} cm, cao ${h} cm.`, answer: String(s), why: `Diện tích tam giác: ${b} × ${h} : 2 = ${s}, nên tô ${s} ô.`, make: { k: 'paint', cols: 10, rows: t === 1 ? 3 : 6, need: s } }; }
  const [n, c, h] = until(() => [r.int(2, 4), r.int(3, 8), r.int(2, 5)], ([x, y, z]) => (y * z) % 2 === 0 && x * y * z >= 40 && x * y * z <= 100); const one = (c * h) / 2; return { ask: `Mỗi ô vuông có diện tích 1 cm². Em tô số ô bằng tổng diện tích ${n} tam giác, mỗi tam giác có đáy ${c} cm, cao ${h} cm.`, answer: String(one * n), why: `Một tam giác: ${c} × ${h} : 2 = ${one}. Vậy ${n} tam giác: ${one} × ${n} = ${one * n} ô.`, make: { k: 'paint', cols: 10, rows: 6, need: one * n } };
};

const trapezoid = (a: number, b: number, h: number, right: boolean, u: [string, string, string]): Pic => {
  const z = Math.min(210 / b, 130 / h); const [A, B, H] = [a * z, b * z, h * z]; const s = right ? 0 : (B - A) * 0.4; const base = { a: [0, H] as XY, b: [B, H] as XY, text: u[1], at: [B / 2, H + 17] as XY };
  return { k: 'fig', fig: { pts: [[s, 0], [s + A, 0], [B, H], [0, H]], sides: [u[0], '', '', ''], right: right ? [0, 3] : [], lines: right ? [{ a: [0, 0], b: [0, H], text: u[2], at: [32, H / 2] }, base] : [base, { a: [s, 0], b: [s, H], dash: true, text: u[2], at: [s + 30, H / 2] }, { a: [s + 11, H], b: [s + 11, H - 11] }, { a: [s + 11, H - 11], b: [s, H - 11] }] } };
};
/** Two equal trapezoids, one upside down, make a parallelogram. */
const joined = (k: number, h: number): Pic => { const z = Math.min(190 / k, 110 / h); const [K, H] = [k * z, h * z]; const s = K * 0.14; const a = K * 0.36; return { k: 'fig', fig: { pts: [[s, 0], [s + K, 0], [K, H], [0, H]], sides: ['', '', `${k} cm`, ''], lines: [{ a: [s + a, 0], b: [K - a, H] }, { a: [s, 0], b: [s, H], dash: true, text: `${h} cm`, at: [s + 30, H / 2] }] } }; };
const trapArea: Gen = (r, t) => {
  const [a, b, h] = until(() => [r.int(3, 9), r.int(6, 15), r.int(3, 9)], ([x, y, z]) => y > x + 1 && ((x + y) * z) % 2 === 0 && z < y); const s = ((a + b) * h) / 2;
  if (t === 1) return num(r, 'Diện tích hình thang là bao nhiêu xăng-ti-mét vuông?', s, `Cộng hai đáy, nhân chiều cao rồi chia 2: (${a} + ${b}) × ${h} : 2 = ${s}.`, { unit: 'cm²', slips: [(a + b) * h, b * h, a + b + h], pic: trapezoid(a, b, h, false, [`${a} cm`, `${b} cm`, `${h} cm`]), min: 1 });
  if (t === 2) { const [x, y] = [a * 10 + r.int(1, 9), b * 10 + r.int(1, 9)]; const v = (x + y) * h * 5; return num(r, 'Diện tích hình thang vuông là bao nhiêu mét vuông?', dc(v, 2), `Cạnh bên vuông góc với hai đáy là chiều cao: (${ds(x, 1)} + ${ds(y, 1)}) × ${h} : 2 = ${ds(v, 2)}.`, { unit: 'm²', slips: [dc(v * 2, 2), dc(y * h, 1), dc(v, 1)], pic: trapezoid(x, y, h * 10, true, [`${ds(x, 1)} m`, `${ds(y, 1)} m`, `${h} m`]) }); }
  return num(r, `Hình thang có hai đáy dài ${a} dm và ${b} dm, chiều cao ${h * 10} cm. Diện tích là bao nhiêu đề-xi-mét vuông?`, s, `Đổi ${h * 10} cm = ${h} dm. Diện tích: (${a} + ${b}) × ${h} : 2 = ${s}.`, { unit: 'dm²', slips: [s * 10, s * 2, s + h], pic: trapezoid(a, b, h, false, [`${a} dm`, `${b} dm`, `${h * 10} cm`]), min: 1 });
};
const trapBack: Gen = (r, t) => {
  if (t === 1) { const [k, h] = until(() => [r.int(8, 20), r.int(3, 9)], ([x, y]) => (x * y) % 2 === 0); return num(r, `Hai hình thang bằng nhau ghép thành hình bình hành có đáy ${k} cm, chiều cao ${h} cm. Diện tích mỗi hình thang là bao nhiêu xăng-ti-mét vuông?`, (k * h) / 2, `Mỗi hình thang bằng một nửa hình bình hành: ${k} × ${h} : 2 = ${(k * h) / 2}.`, { unit: 'cm²', slips: [k * h, k + h, 2 * (k + h)], pic: joined(k, h), min: 1 }); }
  const [a, b, h] = until(() => [r.int(3, 9), r.int(6, 15), r.int(3, 10)], ([x, y, z]) => y > x + 1 && ((x + y) * z) % 2 === 0); const s = ((a + b) * h) / 2;
  if (t === 2) return num(r, `Hình thang có diện tích ${s} cm², hai đáy dài ${a} cm và ${b} cm. Chiều cao là bao nhiêu xăng-ti-mét?`, h, `Nhân đôi diện tích rồi chia cho tổng hai đáy: ${s} × 2 : (${a} + ${b}) = ${h}.`, { unit: 'cm', slips: [h * 2, h + 1, h + 2], min: 1 });
  return num(r, `Hình thang có diện tích ${s} cm², chiều cao ${h} cm, đáy lớn ${b} cm. Đáy bé dài bao nhiêu xăng-ti-mét?`, a, `Tổng hai đáy: ${s} × 2 : ${h} = ${a + b}. Đáy bé: ${a + b} − ${b} = ${a}.`, { unit: 'cm', slips: [a + b, a + 1, a + 2], min: 1 });
};
const trapWord: Gen = (r, t) => {
  if (t === 3) { const [x, d, y] = until(() => [r.int(6, 20), r.int(2, 10), r.int(4, 12)], ([p, q, w]) => ((2 * p + q) * w) % 2 === 0); const v = ((2 * x + d) * y) / 2; return num(r, `Hình thang có đáy bé ${x} m, đáy lớn dài hơn đáy bé ${d} m, chiều cao ${y} m. Diện tích là bao nhiêu mét vuông?`, v, `Đáy lớn: ${x} + ${d} = ${x + d}. Diện tích: (${x} + ${x + d}) × ${y} : 2 = ${v}.`, { unit: 'm²', slips: [v * 2, (x + d) * y, x * y], min: 1 }); }
  const [a, b, h] = until(() => [r.int(10, 24), r.int(16, 36), r.int(8, 20)], ([x, y, z]) => y > x + 3 && ((x + y) * z) % 2 === 0); const s = ((a + b) * h) / 2;
  if (t === 1) return num(r, `Mảnh đất hình thang có hai đáy dài ${a} m và ${b} m, chiều cao ${h} m. Diện tích mảnh đất là bao nhiêu mét vuông?`, s, `Tổng hai đáy nhân chiều cao rồi chia 2: (${a} + ${b}) × ${h} : 2 = ${s}.`, { unit: 'm²', slips: [(a + b) * h, b * h, a * h], pic: trapezoid(a, b, h, true, [`${a} m`, `${b} m`, `${h} m`]), min: 1 });
  const k = r.int(2, 5); return num(r, `Thửa ruộng hình thang có hai đáy dài ${a} m và ${b} m, chiều cao ${h} m. Mỗi mét vuông thu được ${k} kg rau. Cả thửa ruộng thu được bao nhiêu ki-lô-gam rau?`, s * k, `Diện tích: (${a} + ${b}) × ${h} : 2 = ${s}. Số rau: ${s} × ${k} = ${f(s * k)}.`, { unit: 'kg', slips: [s * k * 2, s, s * k + 100], min: 1 });
};

const roundLen: Gen = (r, t) => {
  if (t === 1) { const d = r.int(2, 20); return num(r, 'Chu vi hình tròn là bao nhiêu xăng-ti-mét?', dc(d * 314, 2), `Chu vi bằng đường kính nhân 3,14: ${d} × 3,14 = ${ds(d * 314, 2)}.`, { unit: 'cm', slips: [dc(d * 628, 2), dc(d * 157, 2), dc(d * 314, 1)], pic: { k: 'circle', d: `${d} cm` } }); }
  if (t === 2) { const d = r.pick([...range(3, 12).map((x) => x * 10), 15, 25, 35, 45]); return num(r, 'Chu vi hình tròn là bao nhiêu xăng-ti-mét?', dc(d * 628, 3), `Chu vi bằng bán kính nhân 2 rồi nhân 3,14: ${ds(d, 1)} × 2 × 3,14 = ${ds(d * 628, 3)}.`, { unit: 'cm', slips: [dc(d * 314, 3), dc(d * 1256, 3), dc(d * 628, 2)], pic: { k: 'circle', r: `${ds(d, 1)} cm` } }); }
  const x = r.int(3, 30); const rad = r.yes(); const c = ds(x * 628, 2); return num(r, `Hình tròn có chu vi ${c} cm. ${rad ? 'Bán kính' : 'Đường kính'} dài bao nhiêu xăng-ti-mét?`, rad ? x : 2 * x, rad ? `Đường kính: ${c} : 3,14 = ${2 * x}. Bán kính: ${2 * x} : 2 = ${x}.` : `Đường kính bằng chu vi chia 3,14: ${c} : 3,14 = ${2 * x}.`, { unit: 'cm', slips: [rad ? 2 * x : x, x * 4, rad ? x + 1 : 2 * x + 2], min: 1 });
};
const ring = (n: number, R: number, half = false): XY[] => range(0, half ? n : n - 1).map((i) => { const a = ((half ? 1 : 2) * i * Math.PI) / n; return [Math.round((R - R * Math.cos(a)) * 10) / 10, Math.round((R - R * Math.sin(a)) * 10) / 10]; });
const roundArea: Gen = (r, t) => {
  const x = r.int(2, t === 2 ? 12 : 10); const s = x * x * 314; const all = `${x} × ${x} × 3,14 = ${ds(s, 2)}`; const ask = 'Diện tích hình tròn là bao nhiêu xăng-ti-mét vuông?';
  if (t === 1) return num(r, ask, dc(s, 2), `Bán kính nhân bán kính rồi nhân 3,14: ${all}.`, { unit: 'cm²', slips: [dc(x * 628, 2), dc(x * 314, 2), dc(4 * s, 2), dc(s, 1)], pic: { k: 'circle', r: `${x} cm` } });
  if (t === 2) return num(r, ask, dc(s, 2), `Bán kính: ${2 * x} : 2 = ${x}. Diện tích: ${all}.`, { unit: 'cm²', slips: [dc(4 * s, 2), dc(2 * s, 2), dc(s, 1)], pic: { k: 'circle', d: `${2 * x} cm` } });
  if (r.yes()) return num(r, 'Diện tích nửa hình tròn là bao nhiêu xăng-ti-mét vuông?', dc(s / 2, 2), `Bán kính ${x} cm. Cả hình tròn: ${all}. Một nửa là ${ds(s / 2, 2)}.`, { unit: 'cm²', slips: [dc(s, 2), dc(2 * s, 2), dc(x * 314, 2), dc(s / 2 + 1000, 2)], pic: { k: 'fig', fig: { pts: ring(36, 90, true), lines: [{ a: [0, 90], b: [180, 90], text: `${2 * x} cm`, at: [90, 106] }] } } });
  const sq = 4 * x * x; const v = sq * 100 - s; return num(r, 'Phần hình vuông nằm ngoài hình tròn có diện tích là bao nhiêu xăng-ti-mét vuông?', dc(v, 2), `Hình vuông: ${2 * x} × ${2 * x} = ${sq}. Hình tròn: ${all}. Phần còn lại: ${sq} − ${ds(s, 2)} = ${ds(v, 2)}.`, { unit: 'cm²', slips: [dc(s, 2), dc(v + 100, 2), dc(sq * 100 + s, 2)], pic: { k: 'fig', fig: { pts: ring(48, 70), lines: [{ a: [0, 0], b: [140, 0] }, { a: [140, 0], b: [140, 140] }, { a: [140, 140], b: [0, 140], text: `${2 * x} cm`, at: [70, 156] }, { a: [0, 140], b: [0, 0] }] } } });
};
const wheel: Gen = (r, t) => {
  const d = r.int(4, 8); const c = d * 314; const n = r.pick([10, 50, 100, 200, 500]); const head = `Bánh xe có đường kính ${ds(d, 1)} m.`; const one = `${ds(d, 1)} × 3,14 = ${ds(c, 3)}`;
  if (t === 1) return num(r, `${head} Bánh xe lăn 1 vòng thì đi được bao nhiêu mét?`, dc(c, 3), `Lăn 1 vòng thì đi được đúng bằng chu vi: ${one}.`, { unit: 'm', slips: [dc(c * 2, 3), dc(c, 2), dc(c / 2, 3)], pic: { k: 'circle', d: `${ds(d, 1)} m` } });
  if (t === 2) return num(r, `${head} Bánh xe lăn ${n} vòng thì đi được bao nhiêu mét?`, dc(c * n, 3), `Một vòng: ${one}. Vậy ${n} vòng: ${ds(c, 3)} × ${n} = ${ds(c * n, 3)}.`, { unit: 'm', slips: [dc(c * n * 2, 3), dc((c * n) / 2, 3), dc(c * n, 2), dc(d * n, 1)] });
  return num(r, `${head} Muốn đi ${ds(c * n, 3)} m thì bánh xe phải lăn bao nhiêu vòng?`, n, `Một vòng: ${one}. Số vòng: ${ds(c * n, 3)} : ${ds(c, 3)} = ${n}.`, { unit: 'vòng', slips: [n * 2, n / 2, n * 10], min: 1 });
};
const roundHow: Gen = (r, t) => {
  const x = r.int(3, 12); const len = r.yes(); const d = 2 * x; const what = len ? 'chu vi' : 'diện tích'; const area = `${x} × ${x} × 3,14`;
  if (t === 1) return choose(`Hình tròn có bán kính ${x} cm. Phép tính nào cho biết ${what}?`, len ? `${x} × 2 × 3,14` : area, [len ? area : `${x} × 2 × 3,14`, `${x} × 3,14`, `${x} + ${x} + 3,14`], len ? `Chu vi bằng đường kính nhân 3,14. Đường kính gấp đôi bán kính nên lấy ${x} × 2 × 3,14.` : 'Diện tích bằng bán kính nhân bán kính rồi nhân 3,14.');
  if (t === 2) return choose(`Hình tròn có đường kính ${d} cm. Phép tính nào cho biết ${what}?`, len ? `${d} × 3,14` : area, len ? [area, `${d} × 2 × 3,14`, `${x} × 3,14`] : [`${d} × ${d} × 3,14`, `${d} × 3,14`, `${x} × 3,14`], len ? 'Chu vi bằng đường kính nhân 3,14, không cần nhân 2 nữa.' : `Diện tích cần bán kính. Bán kính là ${d} : 2 = ${x}, nên lấy ${area}.`);
  const k = r.int(2, 5); return num(r, `Hình tròn có bán kính ${x} cm. Nếu bán kính gấp lên ${k} lần thì ${what} gấp lên mấy lần?`, len ? k : k * k, len ? `Chu vi bằng bán kính nhân 2 rồi nhân 3,14, nên bán kính gấp ${k} lần thì chu vi cũng gấp ${k} lần.` : `Bán kính có mặt hai lần trong phép nhân, nên diện tích gấp ${k} × ${k} = ${k * k} lần.`, { unit: 'lần', slips: [len ? k * k : k, k * 2, k + 1], min: 1 });
};

const box = (a: number, b: number, c: number, u: string, cubes = false): Pic => ({ k: 'box', a, b, c, la: `${f(a)} ${u}`, lb: `${f(b)} ${u}`, lc: `${f(c)} ${u}`, cubes });
const volume: Gen = (r, t) => {
  if (t === 1) { const [a, b, c] = [r.int(3, 6), r.int(2, 4), r.int(2, 4)]; const v = a * b * c; return num(r, 'Khối hộp xếp bằng các khối lập phương 1 cm³. Thể tích của khối hộp là bao nhiêu xăng-ti-mét khối?', v, `Mỗi lớp có ${a} × ${b} = ${a * b} khối, có ${c} lớp: ${a * b} × ${c} = ${v}.`, { unit: 'cm³', slips: [a * b, a + b + c, 2 * (a + b) * c], pic: box(a, b, c, 'cm', true), min: 1 }); }
  if (t === 2 && r.yes(0.4)) { const x = r.pick([5, 15, 20, 30, 40, 50, 60]); const X = ds(x, 1); return num(r, 'Thể tích hình lập phương là bao nhiêu đề-xi-mét khối?', dc(x ** 3, 3), `Cạnh nhân cạnh nhân cạnh: ${X} × ${X} × ${X} = ${ds(x ** 3, 3)}.`, { unit: 'dm³', slips: [dc(x * x * 6, 2), dc(x * x, 2), dc(x * 3, 1), dc(x * x * 4, 2)], pic: box(x / 10, x / 10, x / 10, 'dm') }); }
  if (t === 2) { const [a, b, c] = [tenths(r, 51, 79), r.int(2, 5), r.int(2, 6)]; const v = a * b * c; return num(r, 'Thể tích hình hộp chữ nhật là bao nhiêu đề-xi-mét khối?', dc(v, 1), `Dài nhân rộng nhân cao: ${ds(a, 1)} × ${b} × ${c} = ${ds(v, 1)}.`, { unit: 'dm³', slips: [dc(a * b, 1), dc(2 * (a + b * 10) * c, 1), dc(a + (b + c) * 10, 1), dc(v + 100, 1)], pic: box(a / 10, b, c, 'dm') }); }
  const [a, b, c] = until(() => [r.int(4, 12), r.int(3, 9), r.int(2, 10)], ([x, y]) => x > y); const v = a * b * c; return num(r, `Hình hộp chữ nhật có thể tích ${f(v)} cm³, chiều dài ${a} cm, chiều rộng ${b} cm. Chiều cao là bao nhiêu xăng-ti-mét?`, c, `Lấy thể tích chia cho diện tích đáy: ${f(v)} : (${a} × ${b}) = ${c}.`, { unit: 'cm', slips: [c * b, c + 1, c + 2, c - 1], min: 1 });
};
const surface: Gen = (r, t) => {
  const side = r.yes(); const what = side ? 'xung quanh' : 'toàn phần';
  if (t === 1) { const x = r.int(2, 12); const n = side ? 4 : 6; return num(r, `Diện tích ${what} của hình lập phương là bao nhiêu xăng-ti-mét vuông?`, x * x * n, `Một mặt: ${x} × ${x} = ${x * x}. Diện tích ${side ? 'xung quanh gồm 4 mặt bên' : 'toàn phần gồm cả 6 mặt'}: ${x * x} × ${n} = ${x * x * n}.`, { unit: 'cm²', slips: [x * x * (10 - n), x * x, x ** 3], pic: box(x, x, x, 'cm'), min: 1 }); }
  const [a, b, c] = until(() => [r.int(4, 10), r.int(3, 7), r.int(3, 9)], ([x, y]) => x > y); const xq = 2 * (a + b) * c; const base = a * b; const round = `(${a} + ${b}) × 2 × ${c} = ${xq}`;
  if (t === 2) return num(r, `Diện tích ${what} của hình hộp chữ nhật là bao nhiêu xăng-ti-mét vuông?`, side ? xq : xq + 2 * base, side ? `Chu vi đáy nhân chiều cao: ${round}.` : `Xung quanh: ${round}. Cộng hai đáy: ${xq} + ${base} × 2 = ${xq + 2 * base}.`, { unit: 'cm²', slips: [side ? xq + 2 * base : xq, xq + base, base * c, xq / 2], pic: box(a, b, c, 'cm'), min: 1 });
  return num(r, 'Bể cá hình hộp chữ nhật làm bằng kính, không có nắp. Diện tích kính để làm bể là bao nhiêu đề-xi-mét vuông?', xq + base, `Bốn mặt bên: ${round}. Thêm 1 mặt đáy: ${xq} + ${a} × ${b} = ${xq + base}.`, { unit: 'dm²', slips: [xq + 2 * base, xq, base * c], pic: box(a, b, c, 'dm'), min: 1 });
};
const units3: Gen = (r, t) => {
  const [big, small] = r.pick([['dm³', 'cm³'], ['m³', 'dm³']]); const K = f(1000);
  if (t === 1) { const n = r.int(2, 25); return r.yes() ? num(r, `${n} ${big} = ? ${small}`, n * 1000, `1 ${big} = ${K} ${small}, nên ${n} ${big} = ${f(n * 1000)} ${small}.`, { slips: [n * 100, n * 10, n * 10000], min: 1 }) : num(r, `${f(n * 1000)} ${small} = ? ${big}`, n, `Cứ ${K} ${small} là 1 ${big}, nên lấy ${f(n * 1000)} : ${K} = ${n}.`, { slips: [n * 10, n * 100, n + 1], min: 1 }); }
  const n = tenths(r, 12, 985); const p = r.int(1, 3);
  if (t === 2) { const v = n * 10 ** (3 - p); return num(r, `${ds(n, p)} ${big} = ? ${small}`, v, `1 ${big} = ${K} ${small}. Lấy ${ds(n, p)} × ${K} = ${f(v)}.`, { slips: [...(p < 3 ? [v / 10] : []), v * 10, v * 100], min: 1 }); }
  if (r.yes()) return num(r, `${n} ${small} = ? ${big}`, dc(n, 3), `Cứ ${K} ${small} là 1 ${big}. Lấy ${n} : ${K} = ${ds(n, 3)}.`, { slips: [dc(n, 2), dc(n, 1), n * 1000] });
  const [a, b] = [r.int(1, 9), r.int(5, 95)]; const s = a * 1000 + b; return num(r, `${a} ${big} ${b} ${small} = ? ${big}`, dc(s, 3), `${b} ${small} = ${ds(b, 3)} ${big}. Cộng với ${a} ${big} được ${ds(s, 3)} ${big}.`, { slips: [dc(a * 100 + b, 2), dc(a * 1000 + b * 10, 3), dc(a * 10 + b, 1)] });
};
const tank: Gen = (r, t) => {
  const [a, b, c] = until(() => [r.int(4, 9), r.int(3, 6), r.int(3, 6)], ([x, y]) => x > y); const v = a * b * c; const all = `${a} × ${b} × ${c} = ${v}`; const ask = 'Bể có kích thước như hình vẽ. Bể chứa được nhiều nhất bao nhiêu lít nước?';
  if (t === 1) return num(r, ask, v, `Thể tích: ${all} dm³. Vì 1 dm³ là 1 l nên bể chứa được ${v} l.`, { unit: 'l', slips: [2 * (a + b) * c, a * b, v * 10], pic: box(a, b, c, 'dm'), min: 1 });
  if (t === 2) return num(r, ask, v, `Đổi ra đề-xi-mét: ${a} dm, ${b} dm, ${c} dm. Thể tích: ${all} dm³, tức là ${v} l.`, { unit: 'l', slips: [v * 1000, v * 10, 2 * (a + b) * c], pic: box(a * 10, b * 10, c * 10, 'cm'), min: 1 });
  const h = r.int(1, 5) * 10 + r.pick([0, 5]); const L = ds(a * b * h, 1); return num(r, `Bể nước có đáy dài ${a} dm, rộng ${b} dm. Đổ vào bể ${L} l nước thì mực nước cao bao nhiêu đề-xi-mét?`, dc(h, 1), `${L} l là ${L} dm³. Chia cho diện tích đáy: ${L} : (${a} × ${b}) = ${ds(h, 1)}.`, { unit: 'dm', slips: h % 10 ? [h, dc(h * b, 1), dc(h + 10, 1)] : [h, h / 10 + 1, h / 10 + 2, (h * b) / 10], min: 0.1 });
};

// 4. Word problems
/** Two part counts, the first smaller, that can not be made simpler. */
const share = (r: Rand, top: number) => until((): [number, number] => [r.int(1, top - 1), r.int(2, top)], ([m, n]) => m < n && gcd(m, n) === 1);
/** "9 × 3 = 27", or just the number when there is one part. */
const parts = (u: number, k: number) => (k === 1 ? `${u}` : `${u} × ${k} = ${u * k}`);
const relate = (m: number, n: number, less: string, more: string) => (m === 1 ? `${upper(more)} gấp ${n} lần ${less}` : `${upper(less)} bằng ${m}/${n} ${more}`);
const bars2 = (x: string, y: string, m: number, n: number, big: boolean, o: { total?: string; diff?: string }): Pic => ({ k: 'model', rows: [{ name: x, parts: m, text: big ? undefined : '?' }, { name: y, parts: n, text: big ? '?' : undefined }], ...o });
const sumPlain: Gen = (r, t) => {
  const [m, n] = share(r, t === 1 ? 5 : 9); const u = r.int(t === 1 ? 2 : 5, t === 1 ? 9 : 25); const S = (m + n) * u; const big = r.yes(); const k = big ? n : m; const head = `Tổng của hai số là ${S}. ${relate(m, n, 'số bé', 'số lớn')}.`;
  if (t < 3) return num(r, `${head} Tìm số ${big ? 'lớn' : 'bé'}.`, k * u, `Có ${m} + ${n} = ${m + n} phần bằng nhau. Mỗi phần: ${S} : ${m + n} = ${u}. Số ${big ? 'lớn' : 'bé'}: ${parts(u, k)}.`, { slips: [S - k * u, u, k * u + u], pic: t === 1 ? bars2('Số bé', 'Số lớn', m, n, big, { total: String(S) }) : undefined, min: 1 });
  return num(r, `${head} Hiệu của hai số là bao nhiêu?`, (n - m) * u, `Mỗi phần: ${S} : (${m} + ${n}) = ${u}. Số lớn hơn số bé ${n - m} phần: ${u} × ${n - m} = ${(n - m) * u}.`, { slips: [u, m * u, n * u], min: 1 });
};
/** Fewer casts here: each one needs many sentences of its own. */
const PAIRS = [CAST[0], CAST[1], CAST[2]];
const bare = (name: string) => name.replace(/^cái /, '');
const sumWord: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(PAIRS); const [m, n] = t === 3 ? until(() => share(r, 6), ([p, q]) => (q - p) % 2 === 0) : share(r, t === 1 ? 4 : 6); const u = t === 1 ? r.int(2, 4) : r.int(3, 6); const S = (m + n) * u; const big = r.yes(); const [who, k] = big ? [y, n] : [x, m];
  const head = `${x} và ${y} có tất cả ${S} ${name}. ${relate(m, n, `số ${bare(name)} của ${x}`, `số ${bare(name)} của ${y}`)}.`;
  if (t < 3) return num(r, `${head} ${who} có bao nhiêu ${name}?`, k * u, `Tổng số phần: ${m} + ${n} = ${m + n}. Mỗi phần: ${S} : ${m + n} = ${u}. ${who} có ${parts(u, k)}.`, { slips: [S - k * u, u, k * u + u], pic: t === 1 ? bars2(x, y, m, n, big, { total: String(S) }) : undefined, min: 1 });
  const more = (n - m) * u; return num(r, `${head} ${y} phải cho ${x} bao nhiêu ${name} để hai bạn có số ${bare(name)} bằng nhau?`, more / 2, `Mỗi phần: ${S} : (${m} + ${n}) = ${u}. ${y} hơn ${x} ${more}. Cho đi một nửa số hơn: ${more} : 2 = ${more / 2}.`, { slips: [more, u, m * u], min: 1 });
};
const sumRect: Gen = (r, t) => {
  const [m, n] = share(r, t === 1 ? 5 : 7); const u = r.int(2, 9); const [b, a] = [m * u, n * u]; const P = 2 * (a + b); const rel = relate(m, n, 'chiều rộng', 'chiều dài'); const long = r.yes(); const k = long ? n : m; const side = `${long ? 'dài' : 'rộng'}`; const ask = `Chiều ${side} là bao nhiêu mét?`; const find = `Mỗi phần: ${a + b} : (${m} + ${n}) = ${u}.`;
  if (t === 1) return num(r, `Hình chữ nhật có nửa chu vi là ${a + b} m. ${rel}. ${ask}`, k * u, `Nửa chu vi là tổng của dài và rộng. ${find} Chiều ${side}: ${parts(u, k)}.`, { unit: 'm', slips: [long ? b : a, u, a + b - u], pic: bars2('Rộng', 'Dài', m, n, long, { total: `${a + b} m` }), min: 1 });
  if (t === 2) return num(r, `Hình chữ nhật có chu vi là ${P} m. ${rel}. ${ask}`, k * u, `Nửa chu vi: ${P} : 2 = ${a + b}. ${find} Chiều ${side}: ${parts(u, k)}.`, { unit: 'm', slips: [k * u * 2, long ? b : a, u], min: 1 });
  return num(r, `Mảnh đất hình chữ nhật có chu vi là ${P} m. ${rel}. Diện tích mảnh đất là bao nhiêu mét vuông?`, a * b, `Nửa chu vi: ${P} : 2 = ${a + b}. ${find} Rộng ${b} m, dài ${a} m. Diện tích: ${a} × ${b} = ${f(a * b)}.`, { unit: 'm²', slips: [4 * a * b, P, a * b + 100], min: 1 });
};
const sumMoney: Gen = (r, t) => {
  const { a: x, b: y } = r.pick(PAIRS.slice(0, 2)); const [m, n] = share(r, t === 1 ? 4 : 6); const u = t === 1 ? 10000 : r.pick([5000, 10000, 15000]); const S = (m + n) * u; const [who, k] = t === 1 || r.yes() ? [x, m] : [y, n]; const take = t === 3 ? n - m : k;
  return { ask: `${x} và ${y} góp được ${f(S)} đồng. ${relate(m, n, `số tiền của ${x}`, `số tiền của ${y}`)}. ${t === 3 ? `Em chọn đúng số tiền ${y} góp nhiều hơn ${x}.` : `Em chọn đúng số tiền của ${who}.`}`, answer: String(take * u), why: `Có ${m} + ${n} = ${m + n} phần. Mỗi phần: ${f(S)} : ${m + n} = ${f(u)}. ${t === 3 ? `${y} hơn ${take} phần` : `${who} có ${take} phần`}, là ${f(take * u)} đồng.`, make: pay(r, take * u) };
};

const onePart = (m: number, n: number, u: number) => (n - m === 1 ? `Hiệu số phần: ${n} − ${m} = 1, nên mỗi phần là ${u}.` : `Hiệu số phần: ${n} − ${m} = ${n - m}. Mỗi phần: ${(n - m) * u} : ${n - m} = ${u}.`);
const diffPlain: Gen = (r, t) => {
  const [m, n] = share(r, t === 1 ? 5 : 9); const u = r.int(t === 1 ? 2 : 5, t === 1 ? 9 : 25); const D = (n - m) * u; const big = r.yes(); const k = big ? n : m; const head = `Hiệu của hai số là ${D}. ${relate(m, n, 'số bé', 'số lớn')}.`;
  if (t < 3) return num(r, `${head} Tìm số ${big ? 'lớn' : 'bé'}.`, k * u, `${onePart(m, n, u)} Số ${big ? 'lớn' : 'bé'}: ${parts(u, k)}.`, { slips: [(m + n - k) * u, D, k * u + u, u], pic: t === 1 ? bars2('Số bé', 'Số lớn', m, n, big, { diff: String(D) }) : undefined, min: 1 });
  return num(r, `${head} Tổng của hai số là bao nhiêu?`, (m + n) * u, `${onePart(m, n, u)} Tổng gồm ${m} + ${n} = ${m + n} phần: ${u} × ${m + n} = ${(m + n) * u}.`, { slips: [n * u, m * u, (m + n) * u + D], min: 1 });
};
const diffWord: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(PAIRS); const [m, n] = share(r, t === 1 ? 5 : 7); const u = t === 1 ? r.int(2, 4) : r.int(3, 5); const D = (n - m) * u; const big = r.yes(); const [who, k] = big ? [y, n] : [x, m]; const head = `${y} có nhiều hơn ${x} ${D} ${name}. ${relate(m, n, `số ${bare(name)} của ${x}`, `số ${bare(name)} của ${y}`)}.`;
  if (t < 3) return num(r, `${head} ${who} có bao nhiêu ${name}?`, k * u, `${onePart(m, n, u)} ${who} có ${parts(u, k)}.`, { slips: [(m + n - k) * u, D, k * u + u, u], pic: t === 1 ? bars2(x, y, m, n, big, { diff: String(D) }) : undefined, min: 1 });
  return num(r, `${head} Cả hai bạn có bao nhiêu ${name}?`, (m + n) * u, `${onePart(m, n, u)} Cả hai có ${m + n} phần: ${u} × ${m + n} = ${(m + n) * u}.`, { slips: [n * u, m * u, (m + n) * u + u], min: 1 });
};
const ages: Gen = (r, t) => {
  const apart = (d: number) => d >= 22 && d <= 34;
  if (t === 1) { const [c, k] = until(() => [r.int(5, 12), r.int(3, 6)], ([x, y]) => apart(x * (y - 1))); const D = c * (k - 1); const mom = r.yes(); return num(r, `Mẹ hơn con ${D} tuổi. Tuổi mẹ gấp ${k} lần tuổi con. ${mom ? 'Mẹ' : 'Con'} bao nhiêu tuổi?`, mom ? c * k : c, `Mẹ hơn con ${k} − 1 = ${k - 1} phần. Mỗi phần: ${D} : ${k - 1} = ${c}. ${mom ? `Tuổi mẹ: ${c} × ${k} = ${c * k}.` : `Tuổi con là 1 phần, tức là ${c}.`}`, { unit: 'tuổi', slips: [mom ? c : c * k, c + k, D], pic: bars2('Con', 'Mẹ', 1, k, mom, { diff: `${D} tuổi` }), min: 1 }); }
  if (t === 2) { const [m, n, u] = until(() => [r.int(2, 5), r.int(5, 9), r.int(2, 8)], ([p, q, w]) => gcd(p, q) === 1 && q > p && apart((q - p) * w) && p * w >= 6 && p * w <= 25); return num(r, `Bố hơn con ${(n - m) * u} tuổi. Tuổi con bằng ${m}/${n} tuổi bố. Con bao nhiêu tuổi?`, m * u, `${onePart(m, n, u)} Tuổi con: ${u} × ${m} = ${m * u}.`, { unit: 'tuổi', slips: [n * u, u, m * u + u], min: 1 }); }
  const [now, later, q] = until(() => [r.int(3, 9), r.int(6, 14), r.int(3, 5)], ([p, w, z]) => w > p && apart(w * (z - 1))); const d = later * (q - 1);
  return num(r, `Năm nay con ${now} tuổi, mẹ ${now + d} tuổi. Mấy năm nữa tuổi mẹ gấp ${q} lần tuổi con?`, later - now, `Mẹ luôn hơn con ${d} tuổi. Khi đó tuổi con là ${d} : (${q} − 1) = ${later}. Vậy cần ${later} − ${now} = ${later - now} năm.`, { unit: 'năm', slips: [later, later - now + 1, later - now + 2], min: 1 });
};
const diffPaint: Gen = (r, t) => {
  const [m, n, u] = until(() => [...share(r, t === 1 ? 4 : 7), r.int(2, 5)], ([, q, w]) => (t === 1 ? q * w <= 14 : q * w > 8 && q * w <= 30)); const D = (n - m) * u; const need = t === 1 ? m * u : t === 2 ? n * u : (m + n) * u; const rel = m === 1 ? `Vườn hồng rộng gấp ${n} lần vườn cúc và hơn vườn cúc ${D} ô.` : `Vườn cúc rộng bằng ${m}/${n} vườn hồng và kém vườn hồng ${D} ô.`;
  return { ask: `${rel} Em tô số ô của ${t === 1 ? 'vườn cúc' : t === 2 ? 'vườn hồng' : 'cả hai vườn'}.`, answer: String(need), why: `${onePart(m, n, u)} Cần tô ${need / u} phần, là ${need} ô.`, make: { k: 'paint', cols: 10, rows: t === 3 ? 6 : t === 2 ? 4 : 2, need } };
};

const VEH = [{ name: 'Xe đạp', icon: 'bicycle', v: [10, 12, 14, 15] }, { name: 'Xe máy', icon: 'motor-scooter', v: [30, 32, 36, 40] }, { name: 'Ô tô', icon: 'automobile', v: [44, 50, 56, 60] }] as const;
/** Minutes as "2 giờ 30 phút". */
const hm = (min: number) => [min >= 60 ? `${Math.floor(min / 60)} giờ` : '', min % 60 ? `${min % 60} phút` : ''].filter(Boolean).join(' ');
const road = (label: string, icon: string): Pic => ({ k: 'road', from: 'A', to: 'B', label, icon });
const findV: Gen = (r, t) => {
  const { name, icon, v: vs } = r.pick(VEH); const v = r.pick(vs); const ask = `Vận tốc của ${lower(name)} là bao nhiêu ki-lô-mét trên giờ?`;
  if (t === 1 && r.yes(0.35)) { const { a: who } = r.pick(CAST); const [m, s] = [r.int(3, 6), r.int(2, 12) * 5]; return num(r, `${who} chạy ${m * s} m hết ${s} giây. Vận tốc của ${who} là bao nhiêu mét trên giây?`, m, `Vận tốc bằng quãng đường chia thời gian: ${m * s} : ${s} = ${m}.`, { unit: 'm/s', slips: [m * 10, m + 1, m + 2], min: 1 }); }
  if (t === 1) { const h = r.int(2, 4); return num(r, `${name} đi ${v * h} km hết ${h} giờ. ${ask}`, v, `Vận tốc bằng quãng đường chia thời gian: ${v * h} : ${h} = ${v}.`, { unit: 'km/h', slips: [v * h * h, v + h, v * h - h], pic: road(`${v * h} km`, icon), min: 1 }); }
  if (t === 2) { const h = r.pick([15, 25, 35, 5]); const S = ds(v * h, 1); return num(r, `${name} đi ${S} km hết ${hm(h * 6)}. ${ask}`, v, `Đổi ${hm(h * 6)} = ${ds(h, 1)} giờ. Vận tốc: ${S} : ${ds(h, 1)} = ${v}.`, { unit: 'km/h', slips: [v + 5, v * 2, v - 2], min: 1 }); }
  if (r.yes()) { const { a: who } = r.pick(CAST); const [m, k] = [r.int(3, 5), r.int(2, 5)]; const S = f(m * k * 60); return num(r, `${who} chạy ${S} m hết ${k} phút. Vận tốc của ${who} là bao nhiêu mét trên giây?`, m, `Đổi ${k} phút = ${k * 60} giây. Vận tốc: ${S} : ${k * 60} = ${m}.`, { unit: 'm/s', slips: [m * 60, m * 10, m + 1, m + 2], min: 1 }); }
  const [from, h, rest] = [r.int(6, 8), r.int(2, 3), r.pick([15, 30])]; return num(r, `${name} xuất phát lúc ${from} giờ, tới nơi lúc ${from + h} giờ ${rest} phút, dọc đường nghỉ ${rest} phút. Quãng đường dài ${v * h} km. ${ask}`, v, `Không tính lúc nghỉ thì thời gian đi là ${h} giờ. Vận tốc: ${v * h} : ${h} = ${v}.`, { unit: 'km/h', slips: [v * h, v + 5, v - 5, v * 2], min: 1 });
};
const findS: Gen = (r, t) => {
  const { name, icon, v: vs } = r.pick(VEH); const v = r.pick(vs); const ask = 'Quãng đường đi được là bao nhiêu ki-lô-mét?';
  if (t !== 2 && r.yes(0.35)) { const { a: who } = r.pick(CAST); const m = r.int(3, 5); const go = 'Quãng đường chạy được là bao nhiêu mét?'; if (t === 1) { const s = r.int(2, 12) * 5; return num(r, `${who} chạy với vận tốc ${m} m/s trong ${s} giây. ${go}`, m * s, `Quãng đường bằng vận tốc nhân thời gian: ${m} × ${s} = ${m * s}.`, { unit: 'm', slips: [m + s, m * (s + 5), m * (s - 5)], min: 1 }); } const k = r.int(2, 5); return num(r, `${who} chạy với vận tốc ${m} m/s trong ${k} phút. ${go}`, m * k * 60, `Đổi ${k} phút = ${k * 60} giây. Quãng đường: ${m} × ${k * 60} = ${f(m * k * 60)}.`, { unit: 'm', slips: [m * k, m * k * 100, m * k * 10], min: 1 }); }
  if (t === 1) { const h = r.int(2, 5); return num(r, `${name} đi với vận tốc ${v} km/h trong ${h} giờ. ${ask}`, v * h, `Quãng đường bằng vận tốc nhân thời gian: ${v} × ${h} = ${v * h}.`, { unit: 'km', slips: [v + h, v * (h + 1), v * (h - 1)], pic: road('? km', icon), min: 1 }); }
  const h = r.pick([15, 25, 35, 5]); const s = v * h; const slips = [(v * (h - 5)) / 10, (v * (h + 5)) / 10, (v * (h - 2)) / 10].filter((x) => x > 0);
  if (t === 2) return num(r, `${name} đi với vận tốc ${v} km/h trong ${hm(h * 6)}. ${ask}`, dc(s, 1), `Đổi ${hm(h * 6)} = ${ds(h, 1)} giờ. Quãng đường: ${v} × ${ds(h, 1)} = ${ds(s, 1)}.`, { unit: 'km', slips, min: 1 });
  const from = r.int(6, 9) * 60 + r.pick([0, 15, 30]); return num(r, `${name} đi từ lúc ${hm(from)} đến ${hm(from + h * 6)} với vận tốc ${v} km/h. ${ask}`, dc(s, 1), `Thời gian đi là ${hm(h * 6)}, bằng ${ds(h, 1)} giờ. Quãng đường: ${v} × ${ds(h, 1)} = ${ds(s, 1)}.`, { unit: 'km', slips, min: 1 });
};
const findT: Gen = (r, t) => {
  if (t !== 2 && r.yes(0.35)) { const { a: who } = r.pick(CAST); const m = r.int(3, 5); if (t === 1) { const s = r.int(2, 12) * 5; return num(r, `${who} chạy ${m * s} m với vận tốc ${m} m/s. Thời gian chạy là bao nhiêu giây?`, s, `Thời gian bằng quãng đường chia vận tốc: ${m * s} : ${m} = ${s}.`, { unit: 'giây', slips: [s + 5, s + 10, m * s - m], min: 1 }); } const k = r.int(2, 5); const S = m * k * 60; return num(r, `${who} chạy ${f(S)} m với vận tốc ${m} m/s. Thời gian chạy là bao nhiêu phút?`, k, `Thời gian: ${f(S)} : ${m} = ${k * 60} giây. Đổi ${k * 60} giây = ${k} phút.`, { unit: 'phút', slips: [k * 60, k + 1, k * 6], min: 1 }); }
  if (t < 3) { const { name, icon, v: vs } = r.pick(VEH); const v = r.pick(vs); const h = t === 1 ? r.int(2, 5) * 10 : r.pick([15, 25, 35, 45]); const S = ds(v * h, 1); return num(r, `${name} đi ${S} km với vận tốc ${v} km/h. Thời gian đi là bao nhiêu giờ?`, dc(h, 1), `Thời gian bằng quãng đường chia vận tốc: ${S} : ${v} = ${ds(h, 1)}.`, { unit: 'giờ', slips: t === 1 ? [h / 10 + 1, h / 10 - 1, h / 10 + 2] : [dc(h - 2, 1), dc(h + 10, 1), dc(h - 10, 1)], pic: t === 1 ? road(`${S} km`, icon) : undefined, min: 0.1 }); }
  const [v, name] = r.pick([[12, 'Xe đạp'], [15, 'Xe đạp'], [30, 'Xe máy'], [36, 'Xe máy'], [48, 'Ô tô'], [60, 'Ô tô']] as const); const k = r.int(2, 11) * 5; const one = (v * 100) / 60; const S = ds(one * k, 2);
  return num(r, `${name} đi ${S} km với vận tốc ${v} km/h. Thời gian đi là bao nhiêu phút?`, k, `60 phút đi được ${v} km nên 1 phút đi được ${ds(one, 2)} km. Thời gian: ${S} : ${ds(one, 2)} = ${k} phút.`, { unit: 'phút', slips: [k + 5, k * 2, k + 10], min: 1 });
};
const turnTo = (end: number, step: 60 | 30 | 15) => ({ k: 'clock' as const, h: Math.floor(end / 60), m: end % 60, step });
const arrive: Gen = (r, t) => {
  const { name, v: vs } = r.pick(VEH); const v = r.pick(vs); const from = r.int(6, 9) * 60 + (t === 1 ? 0 : t === 2 ? r.pick([0, 30]) : r.pick([15, 30, 45])); const h = t === 1 ? r.int(1, 3) * 10 : r.pick([5, 15, 25]); const rest = t === 3 ? r.pick([15, 30]) : 0; const end = from + h * 6 + rest; const S = ds(v * h, 1);
  return { ask: `${name} xuất phát lúc ${hm(from)}, đi ${S} km với vận tốc ${v} km/h${rest ? `, dọc đường nghỉ ${rest} phút` : ''}. Em quay kim đến giờ tới nơi.`, answer: `${Math.floor(end / 60)}:${end % 60}`, why: `Thời gian đi: ${S} : ${v} = ${ds(h, 1)} giờ${h % 10 ? `, tức là ${hm(h * 6)}` : ''}. ${rest ? `Cộng thêm ${rest} phút nghỉ, tới` : 'Tới'} nơi lúc ${hm(end)}.`, make: turnTo(end, t === 1 ? 60 : t === 2 ? 30 : 15) };
};

const FAST = [[36, 'Xe máy', 'motor-scooter'], [40, 'Xe máy', 'motor-scooter'], [44, 'Ô tô', 'automobile'], [50, 'Ô tô', 'automobile'], [60, 'Ô tô', 'automobile']] as const;
const SLOW = [[10, 'xe đạp', 'bicycle'], [12, 'xe đạp', 'bicycle'], [14, 'xe đạp', 'bicycle'], [30, 'xe máy', 'motor-scooter'], [32, 'xe máy', 'motor-scooter']] as const;
const duo = (r: Rand) => until(() => [r.pick(FAST), r.pick(SLOW)] as const, ([a, b]) => lower(a[1]) !== b[1]);
const closer: Gen = (r, t) => {
  const [[a, x, i], [b, y, j]] = duo(r); const meet = r.yes(); const v = meet ? a + b : a - b; const head = `${x} đi ${a} km/h, ${y} đi ${b} km/h.`; const go = meet ? 'đi ngược chiều để gặp nhau' : `đi cùng chiều, ${lower(x)} đuổi theo ${y}`;
  if (t === 1) return num(r, `${head} Hai xe ${go}. Sau mỗi giờ, hai xe gần nhau thêm bao nhiêu ki-lô-mét?`, v, meet ? `Đi ngược chiều thì cộng hai vận tốc: ${a} + ${b} = ${v}.` : `Đi cùng chiều thì trừ hai vận tốc: ${a} − ${b} = ${v}.`, { unit: 'km', slips: [meet ? a - b : a + b, a, b], pic: meet ? { k: 'road', from: 'A', to: 'B', icon: i, other: j } : undefined, min: 1 });
  const q = t === 2 ? r.int(1, 3) * 10 : r.pick([5, 15, 25]); const s = (v * q) / 10; const left = r.int(2, 9) * 5;
  return num(r, `${head} Hai xe cách nhau ${s + left} km và ${go}. Sau ${hm(q * 6)}, hai xe còn cách nhau bao nhiêu ki-lô-mét?`, left, t === 2 ? `Mỗi giờ gần thêm ${v} km, sau ${q / 10} giờ gần thêm ${s} km. Còn cách nhau: ${s + left} − ${s} = ${left}.` : `Đổi ${hm(q * 6)} = ${ds(q, 1)} giờ. Hai xe gần thêm ${v} × ${ds(q, 1)} = ${s}. Còn cách nhau: ${s + left} − ${s} = ${left}.`, { unit: 'km', slips: [s, left + 10, left + 5], min: 1 });
};
const meetGen: Gen = (r, t) => {
  const [[a, x, i], [b, y, j]] = duo(r); const h = t === 1 ? r.int(1, 4) * 10 : r.pick([5, 15, 20, 25, 30]); const S = ((a + b) * h) / 10; const pic: Pic = { k: 'road', from: 'A', to: 'B', label: `${S} km`, icon: i, other: j };
  if (t === 1) return num(r, `Quãng đường AB dài ${S} km. Cùng lúc, ${lower(x)} đi từ A với vận tốc ${a} km/h, ${y} đi từ B với vận tốc ${b} km/h, ngược chiều nhau. Sau mấy giờ hai xe gặp nhau?`, h / 10, `Mỗi giờ hai xe gần nhau thêm ${a} + ${b} = ${a + b} km. Thời gian gặp nhau: ${S} : ${a + b} = ${h / 10} giờ.`, { unit: 'giờ', slips: [h / 10 + 1, h / 10 + 2, h / 10 - 1], pic, min: 1 });
  if (t === 2) return num(r, `Cùng lúc, ${lower(x)} đi từ A với vận tốc ${a} km/h, ${y} đi từ B với vận tốc ${b} km/h, ngược chiều nhau. Sau ${hm(h * 6)} hai xe gặp nhau. Quãng đường AB dài bao nhiêu ki-lô-mét?`, S, `Mỗi giờ hai xe đi được ${a} + ${b} = ${a + b} km. Quãng đường AB: ${a + b} × ${ds(h, 1)} = ${S}.`, { unit: 'km', slips: [((a - b) * h) / 10, a + b, (a * h) / 10, S + 10], min: 1 });
  return num(r, `Quãng đường AB dài ${S} km. Cùng lúc, ${lower(x)} đi từ A, ${y} đi từ B, ngược chiều nhau, sau ${hm(h * 6)} thì gặp nhau. ${x} đi ${a} km/h. ${upper(y)} đi bao nhiêu ki-lô-mét trên giờ?`, b, `Tổng hai vận tốc: ${S} : ${ds(h, 1)} = ${a + b}. Vận tốc của ${y}: ${a + b} − ${a} = ${b}.`, { unit: 'km/h', slips: [a + b, a - b, b + 5], pic, min: 1 });
};
/** Scooter, bicycle, head start in hours, hours until it catches up. */
const CHASE = [[36, 12, 2, 1], [36, 12, 1, 0.5], [30, 10, 1, 0.5], [30, 10, 2, 1], [30, 10, 3, 1.5], [36, 12, 3, 1.5], [30, 12, 3, 2], [40, 10, 3, 1], [40, 8, 2, 0.5], [30, 15, 1, 1], [30, 15, 2, 2], [45, 15, 1, 0.5], [45, 15, 2, 1], [42, 14, 2, 1], [42, 14, 1, 0.5]] as const;
const catchUp: Gen = (r, t) => {
  if (t < 3) { const [[a, x], [b, y]] = until(() => duo(r), ([p, q]) => p[0] - q[0] >= 8); const h = t === 1 ? r.int(1, 3) * 10 : r.pick([5, 15, 25]); const v = a - b; const S = (v * h) / 10; return num(r, `${x} đi ${a} km/h, đuổi theo ${y} đi ${b} km/h ở phía trước, cách ${S} km. Sau mấy giờ ${lower(x)} đuổi kịp?`, dc(h, 1), `Mỗi giờ ${lower(x)} gần thêm ${a} − ${b} = ${v} km. Thời gian đuổi kịp: ${S} : ${v} = ${ds(h, 1)} giờ.`, { unit: 'giờ', slips: t === 1 ? [h / 10 + 1, h / 10 + 2, h / 10 - 1] : [dc(h + 10, 1), dc(h + 5, 1), dc(h + 2, 1)], pic: t === 1 ? { k: 'model', rows: [{ name: upper(y), parts: 1, part: `${b} km` }, { name: x, parts: 1, part: `${b} km`, extra: '?' }], total: 'mỗi giờ' } : undefined, min: 0.1 }); }
  const [a, b, w, h] = r.pick(CHASE); return num(r, `Xe đạp đi trước ${w} giờ với vận tốc ${b} km/h. Sau đó xe máy đuổi theo với vận tốc ${a} km/h. Xe máy đi mấy giờ thì đuổi kịp?`, h, `Xe đạp đã đi trước ${b} × ${w} = ${b * w} km. Mỗi giờ xe máy gần thêm ${a - b} km. Thời gian: ${b * w} : ${a - b} = ${f(h)} giờ.`, { unit: 'giờ', slips: Number.isInteger(h) ? [w, h + 1, h + 2] : [h + 0.5, h + 1, h * 3], min: 0.1 });
};
const meetClock: Gen = (r, t) => {
  const [[a, x], [b, y]] = duo(r); const h = t === 1 ? r.int(1, 3) * 10 : r.pick([5, 15, 25]); const from = r.int(6, 8) * 60 + (t === 1 ? 0 : 30); const chase = t === 3; const v = chase ? a - b : a + b; const S = (v * h) / 10; const end = from + h * 6;
  return { ask: chase ? `Lúc ${hm(from)}, ${lower(x)} đi ${a} km/h đuổi theo ${y} đi ${b} km/h ở phía trước, cách ${S} km. Em quay kim đến lúc đuổi kịp.` : `Lúc ${hm(from)}, ${lower(x)} đi ${a} km/h và ${y} đi ${b} km/h từ hai nơi cách nhau ${S} km, ngược chiều nhau. Em quay kim đến lúc hai xe gặp nhau.`, answer: `${Math.floor(end / 60)}:${end % 60}`, why: `Mỗi giờ gần thêm ${a} ${chase ? '−' : '+'} ${b} = ${v} km. Thời gian: ${S} : ${v} = ${ds(h, 1)} giờ. Lúc đó là ${hm(end)}.`, make: turnTo(end, t === 1 ? 60 : 30) };
};

// 5. Tricks and challenges
const quickHalf: Gen = (r, t) => {
  if (t === 1) { const n = r.int(6, 45); return r.yes() ? num(r, `${n * 2} × 0,5 = ?`, n, `Nhân với 0,5 là lấy một nửa: ${n * 2} : 2 = ${n}.`, { slips: [n * 4, n * 10, n + 1], min: 1 }) : num(r, `${n} : 0,5 = ?`, n * 2, `Trong 1 đơn vị có 2 lần 0,5, nên lấy ${n} × 2 = ${n * 2}.`, { slips: [...(n % 2 ? [] : [n / 2]), n * 5, n * 2 + 2], min: 1 }); }
  if (t === 2) { const n = r.int(3, 30); return r.yes() ? num(r, `${n * 4} × 0,25 = ?`, n, `0,25 là một phần tư, nên lấy ${n * 4} : 4 = ${n}.`, { slips: [n * 16, n * 2, n + 1], min: 1 }) : num(r, `${n} : 0,25 = ?`, n * 4, `Trong 1 đơn vị có 4 lần 0,25, nên lấy ${n} × 4 = ${n * 4}.`, { slips: [n * 2, n * 5, n * 4 + 10], min: 1 }); }
  const n = r.int(2, 20); const kind = r.int(1, 4);
  if (kind === 1) return num(r, `${n * 4} × 0,75 = ?`, n * 3, `0,75 là ba phần tư: ${n * 4} : 4 × 3 = ${n * 3}.`, { slips: [n, n * 2, n * 3 + 3], min: 1 });
  if (kind === 2) return num(r, `${n * 2} × 1,5 = ?`, n * 3, `1,5 lần là cả số và thêm một nửa: ${n * 2} + ${n} = ${n * 3}.`, { slips: [n * 2 + 5, n * 4, n * 3 + 1], min: 1 });
  if (kind === 3) return num(r, `? × 0,25 = ${n}`, n * 4, `Lấy tích chia cho 0,25, tức là nhân với 4: ${n} × 4 = ${n * 4}.`, { slips: [n * 2, n * 5, n * 4 + 2], min: 1 });
  return num(r, `? : 0,5 = ${n * 2}`, n, `Chia cho 0,5 là gấp đôi, nên số cần tìm là ${n * 2} : 2 = ${n}.`, { slips: [n * 4, n * 2, n + 1], min: 1 });
};
const quickTen: Gen = (r, t) => {
  const n = tenths(r, 12, 989); const N = ds(n, 1);
  if (t === 1) { const [p, s] = r.pick([[1, '10'], [2, '100']] as const); return num(r, `${ds(n, 2)} × ${s} = ?`, dc(n * 10 ** p, 2), `Mỗi chữ số có giá trị gấp lên ${s} lần, nên dấu phẩy chuyển sang phải ${p} chữ số: ${f(dc(n * 10 ** p, 2))}.`, { slips: [dc(n * 10 ** (3 - p), 2), dc(n, 2 + p), n * 10] }); }
  if (t === 2) return r.yes() ? num(r, `${N} × 0,1 = ?`, dc(n, 2), `Nhân với 0,1 là chia cho 10, dấu phẩy chuyển sang trái 1 chữ số: ${ds(n, 2)}.`, { slips: [n, dc(n, 3), n * 10] }) : num(r, `${ds(n, 2)} : 0,1 = ?`, dc(n, 1), `Chia cho 0,1 là nhân với 10, dấu phẩy chuyển sang phải 1 chữ số: ${N}.`, { slips: [dc(n, 3), n, n * 10] });
  return r.yes() ? num(r, `${N} × 0,1 × 100 = ?`, n, `0,1 × 100 = 10, nên chỉ cần lấy ${N} × 10 = ${n}.`, { slips: [n * 10, n * 100, n + 10], min: 1 }) : num(r, `${N} × 100 × 0,01 = ?`, dc(n, 1), `100 × 0,01 = 1, nên số không thay đổi: ${N}.`, { slips: [n, dc(n, 2), dc(n, 3)] });
};
const quickPair: Gen = (r, t) => {
  if (t < 3) { const [a, b, s] = t === 1 ? r.pick([['0,5', '2', 1], ['0,2', '5', 1], ['2,5', '4', 10]] as const) : r.pick([['0,25', '4', 1], ['1,25', '8', 10], ['0,125', '8', 1], ['12,5', '8', 100], ['0,25', '40', 10]] as const); const n = tenths(r, 12, 98); return num(r, `${a} × ${ds(n, 1)} × ${b} = ?`, dc(n * s, 1), `Đổi chỗ để gặp số tròn trước: ${a} × ${b} = ${s}, rồi ${s} × ${ds(n, 1)} = ${ds(n * s, 1)}.`, { slips: [dc(n * s * 2, 1), dc(n * s, 2), dc(n * s * 10, 1)] }); }
  const a = tenths(r, 12, 98); const sum = r.pick([10, 100]); const b = tenths(r, sum === 10 ? 12 : 120, sum === 10 ? 88 : 880); const [A, B, C] = [a, b, sum * 10 - b].map((x) => ds(x, 1));
  return num(r, `${A} × ${B} + ${A} × ${C} = ?`, dc(a * sum, 1), `Cả hai tích đều có thừa số ${A}, nên gộp lại: ${A} × (${B} + ${C}) = ${A} × ${sum}, bằng ${ds(a * sum, 1)}.`, { slips: [dc(a * sum * 2, 1), dc(a * sum, 2), dc(a * sum * 10, 1)] });
};
const TWIN: [string, string][] = [['0,5', '2'], ['0,25', '4'], ['0,2', '5'], ['0,1', '10'], ['0,125', '8'], ['0,05', '20']];
const sameAs: Gen = (r, t) => {
  const n = r.int(3, 20) * 4; const [x, k] = r.pick(t === 1 ? TWIN.slice(0, 1) : t === 2 ? TWIN.slice(0, 3) : TWIN.slice(1)); const [op, back] = r.pick([['×', ':'], [':', '×']]); const other = r.mix(TWIN.filter((y) => y[1] !== k)).map((y) => `${n} ${back} ${y[1]}`);
  return choose(`Phép tính nào có cùng kết quả với ${n} ${op} ${x}?`, `${n} ${back} ${k}`, [`${n} ${op} ${k}`, ...other], `Vì ${x} × ${k} = 1 nên ${op === '×' ? 'nhân với' : 'chia cho'} ${x} cũng là ${op === '×' ? 'chia cho' : 'nhân với'} ${k}.`);
};

const square5: Gen = (r, t) => {
  const k = t === 1 ? r.int(1, 5) : t === 2 ? r.int(4, 9) : r.int(1, 9); const n = k * 10 + 5; const s = n * n; const m = k * (k + 1);
  if (t < 3) return num(r, `${n} × ${n} = ?`, s, `Lấy ${k} × ${k + 1} = ${m}, viết 25 vào sau: ${f(s)}. Đó chính là ${k * 10} × ${k * 10 + 10} thêm 5 × 5.`, { slips: [k * k * 100 + 25, s + 100, s - 50], min: 1 });
  return r.yes() ? num(r, `${ds(n, 1)} × ${ds(n, 1)} = ?`, dc(s, 2), `Lấy ${k} × ${k + 1} = ${m}, viết 25 vào sau rồi tách 2 chữ số thập phân: ${ds(s, 2)}.`, { slips: [dc(k * k * 100 + 25, 2), dc(s, 1), dc(s + 100, 2)] }) : num(r, `Hình vuông có diện tích ${f(s)} cm². Cạnh hình vuông dài bao nhiêu xăng-ti-mét?`, n, `Bỏ 25 ở cuối còn ${m}, mà ${k} × ${k + 1} = ${m}. Vậy cạnh là ${n}, vì ${n} × ${n} = ${f(s)}.`, { unit: 'cm', slips: [n + 10, n - 5, n + 5], min: 1 });
};
const by11: Gen = (r, t) => {
  if (t === 3 && r.yes()) { const n = tenths(r, 12, 98); return num(r, `${ds(n, 1)} × 1,1 = ?`, dc(n * 11, 2), `Tính ${n} × 11 = ${f(n * 11)}, rồi tách 2 chữ số thập phân: ${ds(n * 11, 2)}.`, { slips: [dc(n * 11, 1), dc(n * 11 + 10, 2), dc(n * 11, 3)] }); }
  if (t === 3) { const n = r.int(112, 480); return num(r, `${n} × 11 = ?`, n * 11, `Nhân 11 là nhân 10 rồi cộng thêm 1 lần: ${f(n * 10)} + ${n} = ${f(n * 11)}.`, { slips: [n * 10, n * 11 - 100, n * 11 + 10], min: 1 }); }
  const [a, b] = until(() => [r.int(1, 9), r.int(1, 9)], ([x, y]) => (t === 1 ? x + y < 10 : x + y > 9)); const n = a * 10 + b;
  return num(r, `${n} × 11 = ?`, n * 11, t === 1 ? `Tính ${a} + ${b} = ${a + b}, viết ${a + b} vào giữa ${a} và ${b}: ${n * 11}. Đó chính là ${n * 10} + ${n}.` : `Tính ${a} + ${b} = ${a + b}. Viết ${a + b - 10} vào giữa, nhớ 1 sang hàng trăm: ${f(n * 11)}. Đó chính là ${n * 10} + ${n}.`, { slips: t === 1 ? [n * 10, n * 11 + 10, n * 11 - 10] : [n * 11 - 100, n * 10, n * 11 + 10], min: 1 });
};
const nearTen: Gen = (r, t) => {
  if (t < 3) { const n = r.int(12, t === 1 ? 79 : 98); const [m, s] = t === 1 ? [9, 10] : [99, 100]; return num(r, `${n} × ${m} = ?`, n * m, `${m} kém ${s} đúng 1 đơn vị, nên lấy ${f(n * s)} − ${n} = ${f(n * m)}.`, { slips: [n * s - m, n * s, n * m + 10], min: 1 }); }
  const [k, a] = [r.int(1, 9), r.int(1, 4)]; const [x, y, e] = [k * 10 + a, k * 10 + 10 - a, a * (10 - a)]; const s = x * y; return num(r, `${x} × ${y} = ?`, s, `Hai chữ số cuối có tổng là 10, nên lấy ${k * 10} × ${k * 10 + 10} = ${f(k * (k + 1) * 100)}, rồi thêm ${a} × ${10 - a} = ${e}: được ${f(s)}.`, { slips: [k * k * 100 + e, s + 100, s + 10], min: 1 });
};

const RULE: Record<number, string> = { 2: 'Số chia hết cho 2 có chữ số tận cùng là 0, 2, 4, 6 hoặc 8.', 5: 'Số chia hết cho 5 có chữ số tận cùng là 0 hoặc 5.', 3: 'Số chia hết cho 3 có tổng các chữ số chia hết cho 3.', 9: 'Số chia hết cho 9 có tổng các chữ số chia hết cho 9.' };
type Test = readonly [string, (n: number) => boolean, string];
const BOTH: Test[] = [['chia hết cho cả 2 và 5', (n) => n % 10 === 0, 'Chia hết cho cả 2 và 5 thì chữ số tận cùng phải là 0.'], ['chia hết cho 3 nhưng không chia hết cho 9', (n) => n % 3 === 0 && n % 9 !== 0, 'Tổng các chữ số phải chia hết cho 3 mà không chia hết cho 9.'], ['chia hết cho cả 2 và 3', (n) => n % 6 === 0, 'Chữ số tận cùng phải chẵn và tổng các chữ số phải chia hết cho 3.'], ['chia hết cho cả 5 và 9', (n) => n % 45 === 0, 'Chữ số tận cùng phải là 0 hoặc 5, và tổng các chữ số phải chia hết cho 9.']];
const digits = (n: number) => String(n).split('').map(Number);
const divides: Gen = (r, t) => {
  if (t < 3) {
    const k = r.pick([2, 5, 3, 9]); const [ask, ok, why] = t === 1 ? [`chia hết cho ${k}`, (n: number) => n % k === 0, RULE[k]] as Test : r.pick(BOTH); const near = (n: number) => t === 1 || [2, 3, 5, 9].filter((x) => n % x === 0).length > 0;
    const right = until(() => r.int(102, 989), ok); const bad = until(() => range(1, 3).map(() => r.int(102, 989)), (l) => new Set(l).size === 3 && l.every((n) => !ok(n) && near(n))); return choose(`Số nào ${ask}?`, String(right), bad.map(String), `${why} Đó là số ${right}.`);
  }
  const [a, b] = [r.int(1, 9), r.int(0, 9)]; const s = a + b; const k = s % 9 === 0 ? r.pick([3, 6]) : r.pick([9, 9, 3, 6]); const fits = range(0, 9).filter((x) => (k === 6 ? x % 2 === 0 && (s + x) % 3 === 0 : (s + x) % k === 0)); const top = Math.max(...fits); const mid = k !== 6 && r.yes(); const [A, B] = [{ text: String(a) }, { text: String(b) }];
  return num(r, k === 9 ? 'Điền chữ số nào vào ô trống để số này chia hết cho 9?' : `Chữ số lớn nhất điền được vào ô trống để số này chia hết cho ${k === 3 ? '3' : 'cả 2 và 3'} là chữ số nào?`, top, `${k === 6 ? 'Chữ số tận cùng phải chẵn. ' : ''}Tổng các chữ số: ${a} + ${b} + ${top} = ${s + top}, chia hết cho ${k === 9 ? 9 : 3}. Số cần tìm là ${mid ? a * 100 + top * 10 + b : a * 100 + b * 10 + top}.`, { pic: { k: 'row', items: mid ? [A, '?', B] : [A, B, '?'] }, slips: range(0, 9).filter((x) => !fits.includes(x)).sort((x, y) => Math.abs(x - top) - Math.abs(y - top)).slice(0, 3), min: 0 });
};
/** Digit put in front, how many times bigger the number gets, the number. */
const LEAD = range(1, 6).flatMap((d) => range(3, 11).map((k): [number, number, number] => [d, k, (d * 100) / (k - 1)])).filter(([, , n]) => Number.isInteger(n) && n > 9 && n < 100);
const digitPuzzle: Gen = (r, t) => {
  if (t === 1) { const [a, b] = until(() => [r.int(2, 9), r.int(1, 8)], ([x, y]) => x > y); const n = a * 10 + b; return num(r, `Một số có hai chữ số. Tổng hai chữ số là ${a + b}, chữ số hàng chục hơn chữ số hàng đơn vị ${a - b}. Đó là số nào?`, n, `Chữ số hàng chục: (${a + b} + ${a - b}) : 2 = ${a}. Chữ số hàng đơn vị: ${a} − ${a - b} = ${b}. Số đó là ${n}.`, { slips: [b * 10 + a, n - 9, n + 9, n - 10].filter((x) => x < 100), min: 10 }); }
  if (t === 2) { const n = r.int(12, 95); return num(r, `Viết thêm chữ số 0 vào bên phải một số tự nhiên thì số đó tăng thêm ${n * 9} đơn vị. Số ban đầu là bao nhiêu?`, n, `Số mới gấp 10 lần, tức là tăng thêm 9 lần số ban đầu. Số ban đầu: ${n * 9} : 9 = ${n}.`, { slips: [n + 10, n * 10, n - 1, n + 1], min: 1 }); }
  const [d, k, n] = r.pick(LEAD); return num(r, `Viết thêm chữ số ${d} vào bên trái một số có hai chữ số thì được số mới gấp ${k} lần số ban đầu. Số ban đầu là bao nhiêu?`, n, `Số mới hơn số ban đầu ${d * 100}, bằng ${k} − 1 = ${k - 1} lần số ban đầu. Số ban đầu là ${d * 100} : ${k - 1} = ${n}.`, { slips: [n + 10, n - 5, n + 5].filter((x) => x < 100), min: 10 });
};
const perms = (l: number[]): number[][] => (l.length < 2 ? [l] : l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((p) => [x, ...p])));
const makeNumber: Gen = (r, t) => {
  const k = t === 1 ? 2 : r.pick([2, 5]); const big = t === 1 || r.yes(); const all = until(() => perms(r.mix(range(0, 9)).slice(0, t === 3 ? 4 : 3)).filter((p) => p[0] !== 0 && p[p.length - 1] % k === 0).map((p) => p.join('')), (l) => l.length > 1).sort(); const s = big ? all[all.length - 1] : all[0]; const items = s.split('');
  return { ask: `Em xếp ${items.length} chữ số thành số ${big ? 'lớn nhất' : 'bé nhất'} chia hết cho ${k}.`, answer: items.join(' '), why: `${k === 2 ? 'Chữ số tận cùng phải chẵn.' : 'Chữ số tận cùng phải là 0 hoặc 5.'} Các hàng đầu chọn chữ số ${big ? 'lớn trước' : 'bé trước, nhưng 0 không đứng đầu'}. Được số ${f(Number(s))}.`, make: { k: 'order', items, answer: items } };
};
const remainder: Gen = (r, t) => {
  if (t < 3) { const k = r.pick(t === 1 ? [5, 10] : [3, 9]); const n = until(() => r.int(103, 989), (x) => x % k > 0 || r.yes(0.4)); const m = n % k; const l = digits(n); const sum = l.reduce((a, b) => a + b, 0); return choose(`Số ${n} chia cho ${k} dư mấy?`, String(m), r.mix(range(0, k - 1).filter((x) => x !== m)).map(String), t === 1 ? `Chỉ cần nhìn chữ số tận cùng: ${l[2]} chia cho ${k} dư ${m}.` : `Tổng các chữ số: ${l.join(' + ')} = ${sum}. Số ${sum} chia cho ${k} dư ${m} nên số ${n} cũng dư ${m}.`); }
  const n = until(() => r.int(20, 90), (x) => x % 3 === 0 && x % 5 !== 0); const lo = until(() => r.int(3, 18) * 5, (x) => x <= n && n < x + 15); const e = n % 5; return num(r, `Hộp có từ ${lo} đến ${lo + 14} cái kẹo. Chia đều cho 3 bạn thì vừa hết, chia đều cho 5 bạn thì dư ${e} cái. Hộp có bao nhiêu cái kẹo?`, n, `Chia cho 5 dư ${e} nên tận cùng là ${e} hoặc ${e + 5}. Trong các số đó chỉ có ${n} chia hết cho 3.`, { unit: 'cái', slips: [n + 5 <= lo + 14 ? n + 5 : n - 5, n + 3, n - 3], min: 1 });
};

const backwards: Gen = (r, t) => {
  if (t === 1) { const [x, a, b] = [r.int(3, 20), r.int(2, 6), r.int(3, 20)]; const s = x * a + b; return num(r, `Mơ nghĩ một số. Lấy số đó nhân với ${a} rồi cộng ${b} thì được ${s}. Mơ nghĩ số nào?`, x, `Làm ngược từ cuối: ${s} − ${b} = ${x * a}, rồi ${x * a} : ${a} = ${x}.`, { slips: [x + b, x * a, x + 1], pic: { k: 'row', items: ['?', { text: `× ${a}` }, { text: `+ ${b}` }, { text: `= ${s}` }] }, min: 1 }); }
  if (t === 2) { const [x, a, b, c] = until(() => [r.int(4, 30), r.int(2, 5), r.int(5, 30), r.int(2, 5)], ([p, q, w, z]) => p * q > w && (p * q - w) % z === 0 && (p * q - w) / z > 1); const e = x * a - b; return num(r, `Mơ nghĩ một số. Lấy số đó nhân với ${a}, trừ đi ${b}, rồi chia cho ${c} thì được ${e / c}. Mơ nghĩ số nào?`, x, `Làm ngược từ cuối: ${e / c} × ${c} = ${e}, rồi ${e} + ${b} = ${x * a}, rồi ${x * a} : ${a} = ${x}.`, { slips: [x * a, e, x + 2], min: 1 }); }
  const [left, more] = [r.int(5, 30), r.int(4, 20)]; const half = left + more; return num(r, `Đậu dùng một nửa số gạch để xây tường, rồi dùng thêm ${more} viên lát sân thì còn ${left} viên. Lúc đầu Đậu có bao nhiêu viên gạch?`, half * 2, `Trước khi lát sân có: ${left} + ${more} = ${half} viên, đó là một nửa. Lúc đầu: ${half} × 2 = ${half * 2} viên.`, { unit: 'viên', slips: [half, left * 2 + more, half * 2 + 10], min: 1 });
};
/** Cost and a percent of it that comes to whole thousands. */
const trade = (r: Rand) => until(() => [r.int(3, 40) * 10000, r.pick([5, 10, 20, 25, 30, 40, 50])], ([c, p]) => (c * p) % 100000 === 0);
const profit: Gen = (r, t) => {
  const [c, p] = trade(r); const d = (c * p) / 100; const win = r.yes(0.6); const word = win ? 'lãi' : 'lỗ'; const sell = win ? c + d : c - d;
  if (t === 1) return num(r, `Cửa hàng mua chiếc ba lô với giá ${f(c)} đồng và bán với giá ${f(sell)} đồng. Cửa hàng ${word} bao nhiêu đồng?`, d, win ? `Lãi là tiền bán trừ tiền vốn: ${f(sell)} − ${f(c)} = ${f(d)}.` : `Bán thấp hơn tiền vốn nên bị lỗ: ${f(c)} − ${f(sell)} = ${f(d)}.`, { unit: 'đồng', slips: [c + sell, d + 10000, sell, d + 5000], pic: win ? { k: 'model', rows: [{ name: 'Vốn', parts: 1, part: f(c) }, { name: 'Bán', parts: 1, part: f(c), extra: '?' }] } : undefined, min: 1000 });
  if (t === 2) return pct(r, `Tiền vốn của món hàng là ${f(c)} đồng, giá bán là ${f(sell)} đồng. Cửa hàng ${word} bao nhiêu phần trăm so với tiền vốn?`, p, `Tiền ${word}: ${f(d)} đồng. So với tiền vốn: ${f(d)} : ${f(c)} = ${ds(p, 2)}, tức là ${p}%.`, [win ? 100 + p : 100 - p, p + 10, p + 5]);
  if (r.yes()) return num(r, `Món hàng có tiền vốn ${f(c)} đồng. Muốn lãi ${p}% so với tiền vốn thì phải bán với giá bao nhiêu đồng?`, c + d, `Giá bán bằng ${100 + p}% tiền vốn: ${f(c)} × ${100 + p} : 100 = ${f(c + d)}.`, { unit: 'đồng', slips: [d, c - d, c + d + 10000, c + d - 5000], min: 1000 });
  return num(r, `Bán món hàng với giá ${f(c + d)} đồng thì lãi ${p}% so với tiền vốn. Tiền vốn là bao nhiêu đồng?`, c, `Giá bán bằng ${100 + p}% tiền vốn. Tiền vốn: ${f(c + d)} : ${100 + p} × 100 = ${f(c)}.`, { unit: 'đồng', slips: [((c + d) * (100 - p)) / 100, d, c + 10000, c + 5000], min: 1000 });
};
const payTrade: Gen = (r, t) => {
  const [c, p] = until(() => trade(r), ([x, y]) => x <= 200000 && y >= 10); const d = (c * p) / 100; const target = t === 1 ? d : t === 2 ? c + d : c - d; const own = `Tiền vốn là ${f(c)} đồng`;
  return { ask: t === 1 ? `${own}, giá bán là ${f(c + d)} đồng. Em chọn đúng số tiền lãi.` : `${own}, cửa hàng ${t === 2 ? 'muốn lãi' : 'bán lỗ'} ${p}% so với tiền vốn. Em chọn đúng số tiền bán.`, answer: String(target), why: t === 1 ? `Lãi là tiền bán trừ tiền vốn: ${f(c + d)} − ${f(c)} = ${f(d)} đồng.` : `Tiền ${t === 2 ? 'lãi' : 'lỗ'}: ${f(c)} × ${p} : 100 = ${f(d)}. Tiền bán: ${f(c)} ${t === 2 ? '+' : '−'} ${f(d)} = ${f(target)} đồng.`, make: pay(r, target) };
};
const twice: Gen = (r, t) => {
  const up = r.yes(); const word = up ? 'tăng' : 'giảm'; const by = (p: number, more: boolean) => (more ? 100 + p : 100 - p);
  if (t === 1) { const p = r.int(1, 18) * 5; return pct(r, `Giá mới ${word} ${p}% so với giá cũ. Giá mới bằng bao nhiêu phần trăm giá cũ?`, by(p, up), `Giá cũ là 100%. Giá mới ${word} ${p}% nên bằng ${by(p, up)}% giá cũ.`, [p, by(p, !up), by(p, up) + 5]); }
  const [c, p] = [r.int(1, 9) * 100000, r.int(1, 5) * 10]; const q = t === 2 ? p : until(() => r.int(1, 5) * 10, (x) => x !== p); const again = t === 2 && !up; const one = (c * by(p, up)) / 100; const end = (one * by(q, again)) / 100; const then = again ? 'lại tăng' : up ? 'lại giảm' : 'giảm tiếp';
  return num(r, `Chiếc áo giá ${f(c)} đồng. Cửa hàng ${word} giá ${p}%, sau đó ${then} ${q}% so với giá mới. Giá cuối cùng là bao nhiêu đồng?`, end, `Lần đầu: ${f(c)} × ${by(p, up)} : 100 = ${f(one)}. Lần sau tính trên giá mới: ${f(one)} × ${by(q, again)} : 100 = ${f(end)}.`, { unit: 'đồng', slips: [t === 2 ? c : (c * (by(p, up) - q)) / 100, one, end + 10000, end + 5000], min: 1000 });
};

/** 35 x 35 cut into 30 x 30, two strips of 30 x 5 and a corner of 5 x 5. */
const squareCut: Pic = { k: 'fig', fig: { size: 21, pts: [[0, 0], [175, 0], [175, 175], [0, 175]], sides: ['35', '35', '', ''], lines: [{ a: [150, 0], b: [150, 175], text: '30 × 30', at: [75, 75] }, { a: [0, 150], b: [175, 150], text: '30 × 5', at: [75, 163] }] } };

/** A circle inside four squares whose side is the radius. */
const fourSquares: Pic = { k: 'fig', fig: { pts: ring(48, 70), lines: [{ a: [0, 0], b: [140, 0] }, { a: [140, 0], b: [140, 140] }, { a: [140, 140], b: [0, 140] }, { a: [0, 140], b: [0, 0] }, { a: [70, 0], b: [70, 140] }, { a: [0, 70], b: [140, 70] }, { a: [70, 70], b: [140, 70], text: '5 cm', at: [105, 84] }] } };
/** 48 x 42 cut into 40 x 40, 8 x 40, 40 x 2 and a corner of 8 x 2. */
const tenCut: Pic = { k: 'fig', fig: { size: 21, pts: [[0, 0], [192, 0], [192, 168], [0, 168]], sides: ['48', '42', '', ''], lines: [{ a: [160, 0], b: [160, 168], text: '40 × 40', at: [80, 80] }, { a: [0, 160], b: [192, 160] }] } };
/** A triangle in its rectangle, cut in two by the height. */
const halfBox: Pic = { k: 'fig', fig: { pts: [[70, 0], [180, 110], [0, 110]], lines: [{ a: [0, 0], b: [180, 0] }, { a: [180, 0], b: [180, 110] }, { a: [0, 0], b: [0, 110] }, { a: [70, 0], b: [70, 110], dash: true }] } };

export const GRADE5: MathCourse = { id: 6, name: 'Số thập phân và phần trăm', age: 'Lớp 5', icon: 'glowing-star', scene: 3, chapters: [
  { name: 'Số thập phân', stations: [
    { id: 'm6-decimals', title: 'Đọc, so sánh, làm tròn', sub: '3,5 ? 3,12', icon: 'magnifying-glass-tilted-left', story: 'Đồng hồ trên máy bay của Mơ toàn số có dấu phẩy. Mình giúp Mơ đọc cho đúng nhé!', rescued: 'Mơ đọc đúng độ cao và hạ cánh an toàn!', gens: [placeValue, cmpDec, roundDec, placeDec], pairs: facts((r, t) => { const n = tenths(r, 3, t === 1 ? 99 : 999); return t === 1 ? [`${n}/100`, ds(n, 2)] : [`${n}/1000`, ds(n, 3)]; }), cards: [
      { title: 'Phần mười, phần trăm', body: 'Bảng có 100 ô, tô 35 ô là 35/100, viết thành 0,35. Chữ số 3 chỉ 3 phần mười, chữ số 5 chỉ 5 phần trăm.', pic: { k: 'grid', cols: 10, rows: 10, on: cells(35, 10) } },
      { title: 'So sánh từng hàng', body: 'Viết thêm số 0 cho hai số dài bằng nhau rồi so sánh từng hàng: 3,5 thành 3,50, và 3,50 > 3,12 nên 3,5 > 3,12.', trick: true, because: { body: 'Bên trái là 3,5: tô 50 ô trong 100 ô. Bên phải là 3,12: chỉ tô 12 ô. Phần nguyên đều là 3 nên phần tô nhiều hơn thì lớn hơn, dù 3,5 viết ngắn hơn.', pic: { k: 'two', a: { k: 'grid', cols: 10, rows: 10, on: cells(50, 10) }, b: { k: 'grid', cols: 10, rows: 10, on: cells(12, 10) }, la: '0,50', lb: '0,12' } }, pic: { k: 'big', text: '3,5 > 3,12' } },
      { title: 'Làm tròn', body: '2,7 gần 3 hơn gần 2 nên làm tròn thành 3. Chữ số ngay sau từ 5 trở lên thì làm tròn lên, bé hơn 5 thì làm tròn xuống.', pic: { k: 'line', from: 2, to: 3, step: 0.1, mark: 2.7 } }] },
    { id: 'm6-dec-add', title: 'Cộng, trừ số thập phân', sub: '3,5 + 1,27 = ?', icon: 'plus', story: 'Tia nối các ống nước dài ngắn khác nhau. Mình cộng trừ thật chuẩn để ống vừa khít nhé!', rescued: 'Ống nước vừa khít, đám cháy đã tắt!', gens: [addDec, subDec, wordDec, hopDec], pairs: facts((r, t) => { const [a, b] = [tenths(r, 11, t === 1 ? 49 : 98), tenths(r, 11, 49)]; return [`${ds(a, 1)} + ${ds(b, 1)}`, ds(a + b, 1)]; }), cards: [
      { title: 'Dấu phẩy thẳng cột', body: 'Đặt các chữ số cùng hàng thẳng cột, dấu phẩy thẳng dấu phẩy, rồi cộng như số tự nhiên: 4,6 + 2,8 = 7,4.', pic: { k: 'column', a: 4.6, b: 2.8, op: '+', result: '7,4' } },
      { title: 'Thêm số 0 cho đủ', body: 'Tính 6 − 2,35: viết 6 thành 6,00 cho đủ hai chữ số sau dấu phẩy, rồi trừ thẳng cột: 6,00 − 2,35 = 3,65.', trick: true, because: { body: 'Tô 5 hàng trong 10 hàng cũng là tô 50 ô trong 100 ô, nên 0,5 = 0,50. Số 6 cũng vậy: 6 = 6,00. Thêm 0 vào cuối phần thập phân không làm số thay đổi.', pic: { k: 'two', a: { k: 'grid', cols: 10, rows: 10, on: cells(50, 10) }, b: { k: 'grid', cols: 10, rows: 10, on: cells(50, 10) }, la: '5 hàng', lb: '50 ô' } }, pic: { k: 'big', text: '6,00 − 2,35 = 3,65' }, gen: 1 }] },
    { id: 'm6-dec-mul', title: 'Nhân số thập phân', sub: '2,4 × 1,5 = ?', icon: 'multiply', story: 'Đậu đo gỗ và tính diện tích sàn nhà. Mình nhân giúp Đậu nhé!', rescued: 'Sàn nhà vừa khít, không thừa miếng gỗ nào!', gens: [mulDec, mulTen, paintMul, wordMul], pairs: facts((r, t) => { const [a, b] = [tenths(r, 2, t === 1 ? 29 : 49), t === 1 ? r.int(2, 6) : tenths(r, 2, 9)]; return t === 1 ? [`${ds(a, 1)} × ${b}`, ds(a * b, 1)] : [`${ds(a, 1)} × ${ds(b, 1)}`, ds(a * b, 2)]; }), cards: [
      { title: 'Nhân rồi đặt dấu phẩy', body: 'Tính 2,4 × 1,5: nhân 24 × 15 = 360. Hai thừa số có tất cả 2 chữ số sau dấu phẩy, nên tách 2 chữ số: 3,60, tức là 3,6.', pic: { k: 'big', text: '2,4 × 1,5 = 3,6' } },
      { title: 'Nhìn bảng 100 ô', body: 'Cả bảng là 1 đơn vị. Tô 3 hàng, mỗi hàng 4 ô, được 12 ô, tức là 12 phần trăm. Vậy 0,3 × 0,4 = 0,12.', pic: { k: 'grid', cols: 10, rows: 10, on: range(0, 11).map((i): [number, number] => [i % 4, Math.floor(i / 4)]) }, gen: 2 },
      { title: 'Nhân với 10, 100', body: 'Nhân với 10 thì dấu phẩy sang phải 1 chữ số: 3,47 × 10 = 34,7. Nhân với 100 thì sang phải 2 chữ số: 3,47 × 100 = 347.', trick: true, because: { body: '10 lần 0,1 là 1 đơn vị. Vậy 4 phần mười của 3,47 thành 4 đơn vị, 3 đơn vị thành 3 chục. Chữ số nào cũng lên một hàng nên dấu phẩy sang phải 1 chữ số.', pic: { k: 'model', rows: [{ name: '', parts: 10, part: '0,1' }], total: '1' } }, pic: { k: 'big', text: '3,47 × 10 = 34,7' }, gen: 1 }] },
    { id: 'm6-dec-div', title: 'Chia số thập phân', sub: '7,2 : 3 = ?', icon: 'divide', story: 'Cam chia đều nước uống cho các xuồng cứu hộ. Mình chia giúp Cam nhé!', rescued: 'Xuồng nào cũng đủ nước, cả đội ra khơi!', gens: [divDec, divTen, wordDiv, sameDiv], pairs: facts((r, t) => { const [b, q] = [r.int(2, 9), tenths(r, 11, t === 1 ? 29 : 59)]; return t === 1 ? [`${ds(b * q, 1)} : ${b}`, ds(q, 1)] : [`${ds(b * q, 2)} : 0,${b}`, ds(q, 1)]; }), cards: [
      { title: 'Chia cho số tự nhiên', body: 'Tính 7,2 : 3. Lấy 7 chia 3 được 2, dư 1. Viết dấu phẩy, hạ 2 được 12, chia 3 được 4. Vậy 7,2 : 3 = 2,4.', pic: { k: 'model', rows: [{ name: '', parts: 3, part: '2,4' }], total: '7,2' } },
      { title: 'Chia cho số thập phân', body: 'Nhân cả hai số với 10 để số chia thành số tự nhiên: 6,4 : 0,8 = 64 : 8 = 8.', trick: true, because: { body: 'Rót 6,4 l vào các chai 0,8 l thì được 8 chai. Có gấp 10 lần nước, mà chai cũng to gấp 10 lần, thì vẫn đúng 8 chai. Vì vậy thương không đổi.', pic: { k: 'model', rows: [{ name: '6,4 l', parts: 8, part: '0,8' }, { name: '64 l', parts: 8, part: '8' }] } }, pic: { k: 'big', text: '6,4 : 0,8 = 64 : 8' }, gen: 3 }] }] },
  { name: 'Phân số, tỉ số, phần trăm', stations: [
    { id: 'm6-fractions', title: 'Phân số và hỗn số', sub: '1/2 + 1/3 = ?', icon: 'pizza', story: 'Bơ chia bánh cho các bạn thú trong rừng, miếng to miếng nhỏ khác nhau. Mình tính giúp Bơ nhé!', rescued: 'Bánh chia thật công bằng, cả rừng cùng vui!', gens: [addFrac, mulFrac, mixedNum, sortFrac], pairs: facts((r) => { const w = r.int(1, 4); const [n, d] = proper(r, 2, 9); return [`${w} ${n}/${d}`, `${w * d + n}/${d}`]; }), cards: [
      { title: 'Quy đồng rồi mới cộng', body: '1/2 = 3/6 và 1/3 = 2/6. Các phần đã to bằng nhau nên cộng được: 3/6 + 2/6 = 5/6.', pic: { k: 'bars', fracs: [[1, 2], [1, 3], [5, 6]] } },
      { title: 'Hỗn số', body: '2 3/4 gồm 2 đơn vị và 3/4 đơn vị. Mỗi đơn vị là 4 phần tư, nên có tất cả 2 × 4 + 3 = 11 phần tư, là 11/4.', pic: { k: 'bars', fracs: [[4, 4], [4, 4], [3, 4]] }, gen: 2 },
      { title: 'Chia là nhân đảo ngược', body: 'Muốn chia cho một phân số, ta nhân với phân số đảo ngược: 2 : 1/3 = 2 × 3 = 6.', trick: true, because: { body: 'Mỗi băng giấy cắt được 3 miếng, mỗi miếng 1/3 băng. Có 2 băng thì được 2 × 3 = 6 miếng. Hỏi 2 có mấy lần 1/3 chính là phép chia 2 : 1/3.', pic: { k: 'bars', fracs: [[3, 3], [3, 3]] } }, pic: { k: 'big', text: '2 : 1/3 = 2 × 3' }, gen: 1 }] },
    { id: 'm6-ratio', title: 'Tỉ số và phần trăm', sub: '3/4 = 75%', icon: 'bar-chart', story: 'Bim so sánh kết quả tập luyện của hai đội. Mình tìm tỉ số giúp Bim nhé!', rescued: 'Bim đã biết mỗi đội giỏi phần nào!', gens: [ratioOf, pctOf, pctForm, paintRatio], pairs: (r) => r.mix(FR).map(([a, b]) => [`${a}/${b}`, `${(a * 100) / b}%`]), cards: [
      { title: 'Tỉ số', body: 'Có 3 quả táo và 5 quả chuối. Tỉ số của số táo và số chuối là 3 : 5 hay 3/5. Số nào nhắc trước thì viết trước.', pic: { k: 'things', sets: [{ icon: 'red-apple', n: 3 }, { icon: 'banana', n: 5 }] } },
      { title: 'Tỉ số phần trăm', body: 'Tô 5 ô trong 20 ô: 5 : 20 = 0,25, viết là 25%. Nghĩa là nếu bảng có 100 ô thì tô 25 ô.', pic: { k: 'grid', cols: 5, rows: 4, on: cells(5, 5) } },
      { title: 'Đổi mẫu số thành 100', body: 'Muốn đổi phân số ra phần trăm, ta đưa mẫu số về 100: 3/5 = 60/100, viết là 60%.', trick: true, because: { body: 'Phần trăm nghĩa là số phần trong 100 phần. Bảng 100 ô chia làm 5 dải, mỗi dải 20 ô. Tô 3 dải là 3 × 20 = 60 ô, tức là 60%.', pic: { k: 'grid', cols: 10, rows: 10, on: cells(60, 10) } }, pic: { k: 'bars', fracs: [[3, 5], [6, 10]] } }] },
    { id: 'm6-percent', title: 'Phần trăm của một số', sub: '25% của 80', icon: 'shopping-cart', story: 'Cửa hàng giảm giá đồ cứu hộ. Mình tính giúp Bim để mua cho đúng tiền nhé!', rescued: 'Mua đủ đồ mà còn tiết kiệm được tiền!', gens: [partOf, wholeOf, wordPct, payPct], pairs: facts((r, t) => { const [p, k] = r.pick(EASY); const v = r.int(2, 30); return t === 1 || r.yes() ? [`${p}% của ${v * k}`, `${v}`] : [`75% của ${v * 4}`, `${v * 3}`]; }), cards: [
      { title: 'Phần trăm của một số', body: 'Tìm 25% của 80: cả số 80 là 100%. Lấy 80 : 100 × 25 = 20. Vậy 25% của 80 là 20.', pic: { k: 'model', rows: [{ name: '', parts: 4, part: '25%' }], total: '80' } },
      { title: 'Tìm lại cả số', body: '20% của một số là 6. Lấy 6 : 20 × 100 = 30. Đúng vậy, vì 100% gồm 5 lần 20%, mà 6 × 5 = 30.', pic: { k: 'model', rows: [{ name: '', parts: 5, part: '6', text: '30' }] } },
      { title: 'Bắt đầu từ 10%', body: 'Tìm 10% chỉ cần chia cho 10, rồi nhân lên: 10% của 90 là 9, nên 30% của 90 là 9 × 3 = 27.', trick: true, because: { body: 'Cả thanh là 100%, chia làm 10 phần bằng nhau thì mỗi phần là 10%. Thanh dài 90 nên mỗi phần là 90 : 10 = 9. Lấy 3 phần như thế là 30%.', pic: { k: 'model', rows: [{ name: '', parts: 10, part: '9' }], total: '90' } }, pic: { k: 'big', text: '90 : 10 × 3 = 27' }, gen: 0 }] },
    { id: 'm6-scale', title: 'Tỉ lệ bản đồ', sub: sc(1000), icon: 'world-map', story: 'Mơ cầm bản đồ tìm đường đến khu rừng. Mình tính quãng đường thật giúp Mơ nhé!', rescued: 'Mơ bay đúng đường, đón được bạn thú nhỏ!', gens: [toReal, toMap, findScale], pairs: (r) => r.mix([500, 1000, 2000, 3000, 4000, 5000, 10000]).map((n) => [sc(n), `1 cm là ${f(n / 100)} m`]), cards: [
      { title: 'Tỉ lệ nói gì?', body: `Tỉ lệ ${sc(1000)} nghĩa là 1 cm trên bản đồ ứng với ${f(1000)} cm ngoài thực tế, tức là 10 m.`, pic: { k: 'big', text: '1 cm → 10 m' }, gen: 2 },
      { title: 'Từ bản đồ ra thực tế', body: `Bản đồ tỉ lệ ${sc(1000)}, đoạn AB dài 3 cm. Độ dài thật là 3 × ${f(1000)} = ${f(3000)}, tức là ${f(3000)} cm hay 30 m.`, pic: segment(3, '3 cm'), gen: 0 },
      { title: 'Bỏ bớt hai chữ số 0', body: `Bỏ hai chữ số 0 ở số sau là ra mét: ở tỉ lệ ${sc(5000)}, 1 cm trên bản đồ ứng với 50 m ngoài thực tế.`, trick: true, because: { body: `Tỉ lệ ${sc(5000)} cho biết 1 cm ứng với ${f(5000)} cm. Cứ 100 cm là 1 m, nên lấy ${f(5000)} : 100 = 50. Chia cho 100 chính là bỏ đi hai chữ số 0 ở cuối.`, pic: { k: 'big', text: `${f(5000)} : 100 = 50` } }, pic: { k: 'big', text: `${f(5000)} cm = 50 m` }, gen: 1 }] }] },
  { name: 'Hình học', stations: [
    { id: 'm6-triangle', title: 'Diện tích tam giác', sub: 'Đáy × cao : 2', icon: 'triangular-ruler', story: 'Đậu may cánh buồm hình tam giác cho xuồng cứu hộ. Mình tính số vải giúp Đậu nhé!', rescued: 'Cánh buồm căng gió, xuồng lướt đi rồi!', gens: [triArea, triBack, triInside, triPaint], cards: [
      { title: 'Một nửa hình chữ nhật', body: 'Cắt hình chữ nhật dài 8 cm, rộng 5 cm theo đường chéo được 2 tam giác bằng nhau. Mỗi tam giác: 8 × 5 : 2 = 20, là 20 cm².', pic: cutBox(8, 5), gen: 1 },
      { title: 'Đáy và chiều cao', body: 'Chiều cao là đoạn thẳng kẻ từ đỉnh, vuông góc với đáy. Diện tích bằng đáy nhân chiều cao rồi chia 2: 10 × 6 : 2 = 30, là 30 cm².', pic: triangle(10, 6, 0.35, '10 cm', '6 cm'), gen: 0 },
      { title: 'Đừng quên chia 2', body: 'Tính xong đáy nhân chiều cao thì nhớ chia 2. Đáy 9 cm, cao 6 cm: 9 × 6 : 2 = 27, là 27 cm².', trick: true, because: { body: 'Đường cao chia hình chữ nhật thành hai hình nhỏ. Mỗi hình nhỏ có đúng một nửa được tô màu, nên tam giác bằng một nửa hình chữ nhật.', pic: halfBox }, pic: { k: 'big', text: '9 × 6 : 2 = 27' }, gen: 2 }] },
    { id: 'm6-trapezoid', title: 'Diện tích hình thang', sub: '(Đáy + đáy) × cao : 2', icon: 'ladder', story: 'Mảnh vườn của Bơ có dạng hình thang. Mình tính diện tích để Bơ trồng cây nhé!', rescued: 'Vườn cây xanh mát, chim về làm tổ!', gens: [trapArea, trapBack, trapWord], cards: [
      { title: 'Hình thang', body: 'Hình thang có hai cạnh đáy song song: đáy bé và đáy lớn. Chiều cao là đoạn thẳng nối hai đáy và vuông góc với chúng.', pic: trapezoid(6, 11, 6, false, ['đáy bé', 'đáy lớn', 'cao']) },
      { title: 'Cộng đáy, nhân cao, chia 2', body: 'Lấy tổng hai đáy nhân chiều cao rồi chia 2. Đáy 6 cm và 10 cm, cao 7 cm: (6 + 10) × 7 : 2 = 56, là 56 cm².', trick: true, because: { body: 'Ghép thêm một hình thang giống hệt nhưng lật ngược, ta được hình bình hành có đáy 6 + 10 = 16 cm, cao 7 cm. Mỗi hình thang là một nửa hình đó.', pic: joined(16, 7) }, pic: trapezoid(6, 10, 7, false, ['6 cm', '10 cm', '7 cm']), gen: 0 }] },
    { id: 'm6-circle', title: 'Chu vi, diện tích hình tròn', sub: 'Đường kính × 3,14', icon: 'ferris-wheel', story: 'Bánh xe của Tia bị mòn. Mình đo hình tròn để thay bánh mới cho vừa nhé!', rescued: 'Bánh xe mới lăn êm, xe chữa cháy lên đường!', gens: [roundLen, roundArea, wheel, roundHow], cards: [
      { title: 'Chu vi', body: 'Chu vi hình tròn dài khoảng 3,14 lần đường kính. Đường kính 10 cm thì chu vi là 10 × 3,14 = 31,4, tức là 31,4 cm.', pic: { k: 'circle', d: '10 cm' } },
      { title: 'Diện tích', body: 'Lấy bán kính nhân bán kính rồi nhân 3,14. Bán kính 5 cm: 5 × 5 × 3,14 = 78,5, là 78,5 cm².', pic: { k: 'circle', r: '5 cm' } },
      { title: 'Đừng nhầm hai công thức', body: 'Bán kính r, đường kính d. Chu vi lấy d × 3,14. Diện tích lấy r × r × 3,14.', trick: true, because: { body: 'Ghép 4 hình vuông cạnh 5 cm quanh tâm thì hình tròn nằm gọn bên trong, chiếm khoảng 3,14 hình. Mỗi hình vuông là 5 × 5, nên diện tích là 5 × 5 × 3,14. Còn chu vi là độ dài nên chỉ cần đường kính.', pic: fourSquares }, pic: { k: 'two', a: { k: 'circle', d: 'd' }, b: { k: 'circle', r: 'r' }, la: 'd × 3,14', lb: 'r × r × 3,14' }, gen: 3 }] },
    { id: 'm6-box', title: 'Hộp và khối lập phương', sub: 'cm³, dm³, m³', icon: 'package', story: 'Cam đổ nước vào bể cho rùa con. Mình tính xem bể chứa bao nhiêu nhé!', rescued: 'Rùa con bơi thỏa thích trong bể mới!', gens: [volume, surface, units3, tank], pairs: facts((r, t) => { const n = t === 1 ? r.int(1, 20) * 1000 : tenths(r, 12, 98) * 100; return [`${f(n / 1000)} dm³`, `${f(n)} cm³`]; }), cards: [
      { title: 'Thể tích', body: 'Hộp dài 4 cm, rộng 3 cm, cao 2 cm. Mỗi lớp có 4 × 3 = 12 khối 1 cm³, có 2 lớp: 12 × 2 = 24, là 24 cm³.', pic: box(4, 3, 2, 'cm', true) },
      { title: 'Diện tích các mặt', body: 'Diện tích xung quanh là 4 mặt bên: chu vi đáy nhân chiều cao. Diện tích toàn phần thì cộng thêm 2 mặt đáy.', pic: box(6, 4, 3, 'cm') },
      { title: `Hơn kém nhau ${f(1000)} lần`, body: `Hai đơn vị thể tích liền nhau hơn kém nhau ${f(1000)} lần: 1 dm³ = ${f(1000)} cm³ và 1 m³ = ${f(1000)} dm³. Bình 1 dm³ chứa vừa đúng 1 l nước.`, trick: true, because: { body: `Khối 1 dm³ có cạnh 10 cm. Mỗi lớp xếp được 10 × 10 = 100 khối 1 cm³, có 10 lớp: 100 × 10 = ${f(1000)} khối.`, pic: box(10, 10, 10, 'cm', true) }, pic: { k: 'big', text: `1 dm³ = ${f(1000)} cm³` } }] }] },
  { name: 'Giải toán', stations: [
    { id: 'm6-sum-ratio', title: 'Tổng và tỉ số', sub: 'Tổng 45, tỉ số 2/3', icon: 'balance-scale', story: 'Hai đội cùng góp đồ cứu trợ. Mình tìm phần của mỗi đội giúp Bim nhé!', rescued: 'Phần đội nào ra đội đó, xe cứu trợ khởi hành!', gens: [sumPlain, sumWord, sumRect, sumMoney], cards: [
      { title: 'Vẽ các phần bằng nhau', body: 'Tổng hai số là 45, số bé bằng 2/3 số lớn. Số bé là 2 phần, số lớn là 3 phần như thế. Tất cả có 2 + 3 = 5 phần.', pic: { k: 'model', rows: [{ name: 'Số bé', parts: 2 }, { name: 'Số lớn', parts: 3 }], total: '45' } },
      { title: 'Tìm một phần trước', body: '5 phần là 45 nên mỗi phần là 45 : 5 = 9. Số bé: 9 × 2 = 18. Số lớn: 9 × 3 = 27.', pic: { k: 'model', rows: [{ name: 'Số bé', parts: 2, part: '9' }, { name: 'Số lớn', parts: 3, part: '9' }], total: '45' } },
      { title: 'Thử lại', body: 'Cộng hai số vừa tìm: 18 + 27 = 45, đúng bằng tổng đã cho. Nhờ vậy mình biết chắc là đã chia phần không nhầm.', pic: { k: 'big', text: '18 + 27 = 45' }, gen: 2 }] },
    { id: 'm6-diff-ratio', title: 'Hiệu và tỉ số', sub: 'Hiệu 12, tỉ số 2/5', icon: 'straight-ruler', story: 'Cổng rừng có câu đố về tuổi của mẹ và con. Mình giải giúp Mơ nhé!', rescued: 'Mơ giải được câu đố và cổng rừng đã mở!', gens: [diffPlain, diffWord, ages, diffPaint], cards: [
      { title: 'Nhìn phần hơn', body: 'Hiệu hai số là 12, số bé bằng 2/5 số lớn. Số lớn hơn số bé 5 − 2 = 3 phần, và 3 phần đó chính là 12.', pic: { k: 'model', rows: [{ name: 'Số bé', parts: 2 }, { name: 'Số lớn', parts: 5 }], diff: '12' } },
      { title: 'Tìm một phần', body: 'Mỗi phần: 12 : 3 = 4. Số bé: 4 × 2 = 8. Số lớn: 4 × 5 = 20. Thử lại: 20 − 8 = 12.', pic: { k: 'model', rows: [{ name: 'Số bé', parts: 2, part: '4' }, { name: 'Số lớn', parts: 5, part: '4' }], diff: '12' } },
      { title: 'Tổng thì cộng, hiệu thì trừ', body: 'Biết tổng thì cộng số phần, biết hiệu thì trừ số phần. Tỉ số 1/4, tổng 40: 40 : (1 + 4) = 8. Tỉ số 1/4, hiệu 24: 24 : (4 − 1) = 8.', trick: true, because: { body: 'Con 1 phần, mẹ 4 phần. Gộp cả hai thanh lại là 5 phần, đó là tổng. Đoạn mẹ dài hơn con chỉ có 3 phần, đó là hiệu. Số nào thì chia cho số phần của nó.', pic: { k: 'model', rows: [{ name: 'Con', parts: 1 }, { name: 'Mẹ', parts: 4 }], total: '5 phần', diff: '3 phần' } }, pic: { k: 'model', rows: [{ name: 'Con', parts: 1, part: '8' }, { name: 'Mẹ', parts: 4, part: '8' }], diff: '24' }, gen: 2 }] },
    { id: 'm6-speed', title: 'Vận tốc, quãng đường, thời gian', sub: 'Mỗi giờ đi bao xa?', icon: 'racing-car', story: 'Tia phải tới đám cháy đúng giờ. Mình tính vận tốc và thời gian giúp Tia nhé!', rescued: 'Tia đến kịp lúc, mọi người đều an toàn!', gens: [findV, findS, findT, arrive], cards: [
      { title: 'Vận tốc', body: 'Xe đi 80 km hết 2 giờ thì mỗi giờ đi được 80 : 2 = 40 km. Vận tốc của xe là 40 km/h. Chạy 20 m hết 5 giây thì vận tốc là 20 : 5 = 4 m/s.', pic: road('80 km', 'automobile') },
      { title: 'Quãng đường, thời gian', body: 'Lấy vận tốc nhân thời gian được quãng đường. Lấy quãng đường chia vận tốc được thời gian: đi 120 km với 40 km/h hết 120 : 40 = 3 giờ.', pic: { k: 'model', rows: [{ name: '', parts: 3, part: '40 km' }], total: '120 km' } },
      { title: 'Đổi phút ra giờ', body: 'Lấy số phút chia cho 60: 30 : 60 = 0,5. Vậy 1 giờ 30 phút là 1,5 giờ, không phải 1,3 giờ.', trick: true, because: { body: 'Kim dài đi hết 1 vòng 60 phút mới được 1 giờ. Đi 30 phút là nửa vòng, tức là nửa giờ, bằng 0,5 giờ. Còn 0,3 giờ chỉ là 0,3 × 60 = 18 phút.', pic: { k: 'clock', h: 1, m: 30 } }, pic: { k: 'big', text: '1 giờ 30 phút = 1,5 giờ' }, gen: 1 }] },
    { id: 'm6-meet', title: 'Gặp nhau và đuổi kịp', sub: 'Hai xe, một con đường', icon: 'motorway', story: 'Hai xe cứu hộ chạy đến gặp nhau để trao thuốc. Mình tính giờ gặp giúp cả đội nhé!', rescued: 'Hai xe gặp nhau đúng giờ, thuốc đã được trao!', gens: [closer, meetGen, catchUp, meetClock], cards: [
      { title: 'Đi ngược chiều', body: 'Hai xe cách nhau 100 km, đi 40 km/h và 10 km/h. Mỗi giờ gần thêm 40 + 10 = 50 km, nên gặp nhau sau 100 : 50 = 2 giờ.', pic: { k: 'road', from: 'A', to: 'B', label: '100 km', icon: 'motor-scooter', other: 'bicycle' }, gen: 1 },
      { title: 'Đi cùng chiều', body: 'Xe máy 40 km/h đuổi theo xe đạp 10 km/h, cách 30 km. Mỗi giờ gần thêm 40 − 10 = 30 km, nên đuổi kịp sau 30 : 30 = 1 giờ.', pic: { k: 'model', rows: [{ name: 'Xe đạp', parts: 1, part: '10' }, { name: 'Xe máy', parts: 4, part: '10' }], diff: '30 km' }, gen: 2 },
      { title: 'Cộng hay trừ?', body: 'Đi ngược chiều thì cộng hai vận tốc, đi cùng chiều thì trừ. Hai xe đi 40 km/h và 30 km/h: 40 + 30 = 70, còn 40 − 30 = 10.', trick: true, because: { body: 'Ngược chiều: mỗi giờ xe này đi 40 km, xe kia đi 30 km về phía nhau, nên gần thêm cả 70 km. Cùng chiều: xe trước cũng đi được 30 km, nên xe sau chỉ gần thêm 10 km.', pic: { k: 'model', rows: [{ name: 'Xe trước', parts: 3, part: '10' }, { name: 'Xe sau', parts: 4, part: '10' }], diff: '10 km' } }, pic: { k: 'road', from: 'A', to: 'B', icon: 'automobile', other: 'motor-scooter' }, gen: 0 }] }] },
  { name: 'Mẹo và thử thách', stations: [
    { id: 'm6-quick', title: 'Tính nhanh số thập phân', sub: '48 × 0,25 = ?', icon: 'high-voltage', story: 'Máy tính của Bim hết pin giữa rừng. Mình tính nhẩm thật nhanh giúp Bim nhé!', rescued: 'Tính nhẩm còn nhanh hơn cả máy tính!', gens: [quickHalf, quickTen, quickPair, sameAs], pairs: facts((r, t) => { const n = r.int(3, 25); const list: [string, string][] = [[`${n * 2} × 0,5`, `${n}`], [`${n} : 0,5`, `${n * 2}`], [`${n * 4} × 0,25`, `${n}`], [`${n} : 0,25`, `${n * 4}`]]; return r.pick(t === 1 ? list.slice(0, 2) : list); }), cards: [
      { title: 'Nhân 0,5 là chia 2', body: 'Nhân với 0,5 thì chia cho 2: 36 × 0,5 = 36 : 2 = 18. Nhân với 0,25 thì chia cho 4: 48 × 0,25 = 48 : 4 = 12.', trick: true, because: { body: '4 lần 0,25 ghép lại vừa đúng 1, nên 0,25 là một phần tư. Lấy 0,25 của 48 là lấy một phần tư của 48. Tương tự, 0,5 là một nửa.', pic: { k: 'model', rows: [{ name: '', parts: 4, part: '0,25' }], total: '1' } }, pic: { k: 'big', text: '48 × 0,25 = 48 : 4' } },
      { title: 'Chia 0,5 là nhân 2', body: 'Chia cho 0,5 thì nhân với 2: 7 : 0,5 = 7 × 2 = 14. Chia cho 0,25 thì nhân với 4: 7 : 0,25 = 7 × 4 = 28.', trick: true, because: { body: 'Rót 1 l nước vào cốc 0,5 l thì được 2 cốc. Có 7 l thì được 7 × 2 = 14 cốc. Cốc càng nhỏ thì số cốc càng nhiều, nên kết quả lớn hơn 7.', pic: { k: 'model', rows: [{ name: '', parts: 2, part: '0,5 l' }], total: '1 l' } }, pic: { k: 'big', text: '7 : 0,5 = 7 × 2' }, gen: 3 },
      { title: 'Ghép cặp cho tròn số', body: 'Tính 2,5 × 7,3 × 4: ghép 2,5 × 4 = 10 trước, rồi 10 × 7,3 = 73.', trick: true, because: { body: 'Một hình chữ nhật xoay ngang hay dọc vẫn có ngần ấy ô: 3 × 4 = 4 × 3. Đổi chỗ các thừa số thì tích không đổi, nên mình được chọn cặp dễ để nhân trước.', pic: { k: 'two', a: { k: 'grid', cols: 4, rows: 3, on: cells(12, 4) }, b: { k: 'grid', cols: 3, rows: 4, on: cells(12, 3) }, la: '3 × 4', lb: '4 × 3' } }, pic: { k: 'big', text: '2,5 × 4 = 10' }, gen: 2 }] },
    { id: 'm6-squares', title: 'Nhân nhẩm siêu tốc', sub: '35 × 35 = ?', icon: 'rocket', story: 'Tên lửa cứu hộ cần mã số để cất cánh. Mình nhân nhẩm siêu tốc nhé!', rescued: 'Đúng mã số! Tên lửa bay vút lên trời!', gens: [square5, by11, nearTen], pairs: facts((r, t) => { if (r.yes()) { const n = r.int(1, 9) * 10 + 5; return [`${n} × ${n}`, f(n * n)]; } const n = r.int(t === 1 ? 12 : 23, t === 1 ? 45 : 98); return [`${n} × 11`, f(n * 11)]; }), cards: [
      { title: 'Số tận cùng là 5', body: `Hai số giống nhau, tận cùng là 5: 35 × 35 thì lấy 3 × 4 = 12, rồi viết 25 vào sau, được ${f(1225)}.`, trick: true, because: { body: `Cắt dải 30 × 5 ở dưới, ghép sang bên phải thì được hình 30 × 40 = ${f(1200)}. Còn thừa góc nhỏ 5 × 5 = 25. Vì vậy có 3 × 4 ở trước và 25 ở sau.`, pic: squareCut }, pic: { k: 'big', text: `35 × 35 = ${f(1225)}` } },
      { title: 'Nhân với 11', body: 'Số có hai chữ số nhân với 11: viết tổng hai chữ số vào giữa. 34 × 11: 3 + 4 = 7, được 374. Tổng từ 10 trở lên thì nhớ 1 sang hàng trăm.', trick: true, because: { body: '34 × 11 là 10 lần 34 thêm 1 lần 34, tức là 340 + 34. Đặt thẳng cột sẽ thấy 4 và 3 gặp nhau ở hàng chục, nên ở giữa là 4 + 3 = 7.', pic: { k: 'column', a: 340, b: 34, op: '+', result: '374' } }, pic: { k: 'row', items: [{ text: '3' }, { text: '3 + 4' }, { text: '4' }] } },
      { title: 'Nhân với 9 và 99', body: 'Nhân với 9 thì nhân 10 rồi bớt 1 lần: 27 × 9 = 270 − 27 = 243. Nhân với 99 thì nhân 100 rồi bớt 1 lần.', trick: true, because: { body: '10 lần 27 là 10 phần như trên hình. Mình chỉ cần 9 phần, nên bớt đi 1 phần 27: 270 − 27 = 243.', pic: { k: 'model', rows: [{ name: '', parts: 9, part: '27', extra: '27' }], total: '270' } }, pic: { k: 'big', text: '27 × 9 = 270 − 27' } },
      { title: 'Cùng chục, đuôi cộng lại bằng 10', body: `42 × 48 có cùng 4 chục, còn 2 + 8 = 10. Lấy 4 × 5 = 20, viết 2 × 8 = 16 vào sau, được ${f(2016)}. Nếu tích chỉ là 9 thì viết 09: 41 × 49 = ${f(2009)}.`, trick: true, because: { body: `Hai dải 40 × 8 và 40 × 2 ghép lại thành 40 × 10. Cùng với hình 40 × 40 thì được 40 × 50 = ${f(2000)}. Còn góc nhỏ 2 × 8 = 16, cộng thêm vào là ${f(2016)}.`, pic: tenCut }, pic: { k: 'big', text: `42 × 48 = ${f(2016)}` }, gen: 2 }] },
    { id: 'm6-digits', title: 'Bí mật các chữ số', sub: 'Chia hết cho 2, 5, 3, 9', icon: 'detective', story: 'Kho báu khóa bằng câu đố chữ số. Mình cùng Bim làm thám tử nhé!', rescued: 'Ổ khóa bật mở, kho báu đầy sách hay!', gens: [divides, digitPuzzle, makeNumber, remainder], cards: [
      { title: 'Nhìn chữ số tận cùng', body: 'Tận cùng là 0, 2, 4, 6, 8 thì chia hết cho 2. Tận cùng là 0 hoặc 5 thì chia hết cho 5. Số 730 chia hết cho cả 2 và 5.', trick: true, because: { body: 'Mỗi thanh 1 chục chia đều cho 2 hay cho 5 đều vừa hết, trăm cũng vậy. Vì thế chỉ cần xem mấy ô lẻ: 36 lẻ 6 ô, chia hết cho 2 nhưng không chia hết cho 5.', pic: { k: 'blocks', n: 36 } }, pic: { k: 'row', items: [{ text: '7' }, { text: '3' }, { text: '0' }] }, gen: 0 },
      { title: 'Cộng các chữ số', body: 'Tổng các chữ số chia hết cho 9 thì số đó chia hết cho 9: 252 có 2 + 5 + 2 = 9. Với 3 cũng làm như vậy.', trick: true, because: { body: '1 trăm chia 9 dư 1, 1 chục chia 9 cũng dư 1. Vậy 252 còn dư 2 từ hàng trăm, 5 từ hàng chục và 2 đơn vị: 2 + 5 + 2 = 9, vừa đủ một nhóm 9 nữa. Số 3 cũng thế.', pic: { k: 'blocks', n: 252 } }, pic: { k: 'row', items: [{ text: '2' }, { text: '5' }, { text: '2' }] }, gen: 3 },
      { title: 'Thêm chữ số', body: 'Viết thêm 0 vào bên phải 28 được 280, gấp 10 lần. Viết thêm 3 vào bên trái 28 được 328, tức là cộng thêm 300.', pic: { k: 'row', items: [{ text: '28' }, { text: '280' }, { text: '328' }] }, gen: 1 }] },
    { id: 'm6-profit', title: 'Tính ngược, lãi và lỗ', sub: 'Vốn, bán, lãi', icon: 'money-bag', story: 'Cả đội mở quầy hàng gây quỹ cứu hộ. Mình tính xem lãi hay lỗ nhé!', rescued: 'Quỹ cứu hộ đầy ắp nhờ em tính giỏi!', gens: [backwards, profit, payTrade, twice], cards: [
      { title: 'Đi ngược từ cuối', body: 'Một số nhân 3 rồi cộng 5 được 26. Làm ngược từ cuối: 26 − 5 = 21, rồi 21 : 3 = 7.', trick: true, because: { body: 'Cả thanh là 26, gồm 3 phần bằng nhau và thêm 5. Bỏ phần 5 ra trước thì còn 21, đúng 3 phần. Chia cho 3 là ra một phần: 7.', pic: { k: 'model', rows: [{ name: '', parts: 3, part: '?', extra: '5' }], total: '26' } }, pic: { k: 'row', items: ['?', { text: '× 3' }, { text: '+ 5' }, { text: '= 26' }] } },
      { title: 'Lãi và lỗ', body: `Mua ${f(100000)} đồng, bán ${f(120000)} đồng thì lãi ${f(20000)} đồng. Bán thấp hơn tiền vốn thì bị lỗ.`, pic: { k: 'model', rows: [{ name: 'Vốn', parts: 1, part: f(100000) }, { name: 'Bán', parts: 1, part: f(100000), extra: f(20000) }] } },
      { title: 'Tăng 10% rồi giảm 10%', body: `Tăng 10% rồi giảm 10% thì không về giá cũ: ${f(100000)} đồng thành ${f(110000)}, rồi còn ${f(99000)}. Lần sau phải tính trên giá mới.`, trick: true, because: { body: `Lúc tăng, 10% của ${f(100000)} là ${f(10000)}. Lúc giảm, 10% của ${f(110000)} là ${f(11000)}. Phần bớt nhiều hơn phần thêm ${f(1000)} đồng nên giá cuối thấp hơn.`, pic: { k: 'model', rows: [{ name: 'Tăng', parts: 1, part: f(10000) }, { name: 'Giảm', parts: 1, part: f(10000), extra: f(1000) }] } }, pic: { k: 'chart', type: 'columns', items: [{ name: 'Đầu', v: 100 }, { name: 'Tăng', v: 110 }, { name: 'Giảm', v: 99 }] }, gen: 3 }] }] },
] };
