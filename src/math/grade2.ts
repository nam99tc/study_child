import { CAST, choose, choosePic, f, num, range } from './kit';
import type { Cell, Fig, Gen, MathCourse, Pic, Problem, Rand, Shape } from './types';

type P2 = [number, number];
const D = (n: number) => [n % 10, Math.floor(n / 10) % 10, Math.floor(n / 100) % 10];
/** Grade 2 carries or borrows at most once in a sum. */
const carries = (a: number, b: number) => { let c = 0; let n = 0; D(a).forEach((x, i) => { c = x + D(b)[i] + c > 9 ? 1 : 0; n += c; }); return n; };
const borrows = (a: number, b: number) => { let c = 0; let n = 0; D(a).forEach((x, i) => { c = x - D(b)[i] - c < 0 ? 1 : 0; n += c; }); return n; };
const until = <T>(make: () => T, ok: (x: T) => boolean): T => { for (;;) { const x = make(); if (ok(x)) return x; } };
const PLACE = ['Đơn vị', 'Chục', 'Trăm'];
/** Column by column, the way it is said at school. */
const addWhy = (a: number, b: number) => {
  const [x, y, s] = [D(a), D(b), D(a + b)]; let c = 0; const out: string[] = [];
  for (let i = 0; i < String(a + b).length; i++) {
    const t = x[i] + y[i]; const all = t + c;
    const tail = all > 9 ? `, viết ${s[i]} nhớ 1` : '';
    out.push(`${PLACE[i]}: ${i && !y[i] ? `${x[i]}${c ? ` thêm 1 là ${all}` : ' giữ nguyên'}` : `${x[i]} + ${y[i]} = ${t}${c ? `, thêm 1 là ${all}` : ''}`}${tail}.`);
    c = all > 9 ? 1 : 0;
  }
  return `${out.join(' ')} Được ${f(a + b)}.`;
};
const subWhy = (a: number, b: number) => {
  const [x, y] = [D(a), D(b)]; let c = 0; const out: string[] = [];
  for (let i = 0; i < String(a).length; i++) {
    const take = y[i] + c; const low = x[i] < take; const top = low ? x[i] + 10 : x[i];
    out.push(`${PLACE[i]}: ${i && !take ? `${x[i]} giữ nguyên` : `${c && y[i] ? `${y[i]} thêm 1 là ${take}, rồi ` : ''}${top} − ${take} = ${top - take}${low ? ', nhớ 1' : ''}`}.`);
    c = low ? 1 : 0;
  }
  return `${out.join(' ')} Được ${f(a - b)}.`;
};
const facts = (make: (r: Rand, t: number) => [string, number]) => (r: Rand, t: number): [string, string][] => Array.from({ length: 60 }, () => { const [a, b] = make(r, t); return [a, f(b)] as [string, string]; });
const order = (ask: string, items: string[]): Problem => ({ ask, answer: items.join(' '), why: `Thứ tự đúng là: ${items.join('; ')}.`, make: { k: 'order', items, answer: items } });
const compare = (a: string, x: number, b: string, y: number, why: string): Problem => ({ ask: `Chọn dấu đúng cho ô trống: ${a} và ${b}.`, pic: { k: 'big', text: `${a} ? ${b}` }, answer: x > y ? '>' : x < y ? '<' : '=', why, options: ['>', '<', '='].map((s) => ({ id: s, text: s })) });
/** The pup jumps along the line; at the hardest level the start is asked for. */
const jump = (r: Rand, o: { from: number; step: number; n: number; a: number; by: number; back?: boolean; reverse?: boolean }): Problem => {
  const end = o.back ? o.a - o.by : o.a + o.by; const word = o.back ? 'lùi' : 'lên';
  const line = { k: 'line' as const, from: o.from, to: o.from + o.n * o.step, step: o.step };
  return o.reverse
    ? { ask: `Cún nhảy ${word} ${o.by} đơn vị thì đến số ${f(end)}. Lúc đầu cún đứng ở số nào?`, answer: f(o.a), why: `Làm ngược lại: ${f(end)} ${o.back ? '+' : '−'} ${o.by} = ${f(o.a)}. Lúc đầu cún đứng ở số ${f(o.a)}.`, make: { ...line, at: o.a } }
    : { ask: `Cún đứng ở số ${f(o.a)} và nhảy ${word} ${o.by} đơn vị. Cún đến số nào?`, answer: f(end), why: `${f(o.a)} ${o.back ? '−' : '+'} ${o.by} = ${f(end)}, cún đến số ${f(end)}.`, make: { ...line, at: end, start: o.a } };
};

// ---- 1. Carrying and borrowing
const make10 = (a: number, b: number) => { const [x, y] = a >= b ? [a, b] : [b, a]; return `Tách ${y} thành ${10 - x} và ${x + y - 10}. ${x} + ${10 - x} = 10, rồi 10 + ${x + y - 10} = ${x + y}.`; };
const pair20 = (r: Rand, lo = 2) => until(() => [r.int(lo, 9), r.int(2, 9)] as P2, ([a, b]) => a + b > 10);
const add20: Gen = (r, t) => {
  const [a, b] = t === 1 ? until(() => pair20(r, 6), ([x, y]) => x >= y) : pair20(r);
  if (t < 3) return num(r, `${a} + ${b} = ?`, a + b, make10(a, b), { pic: t === 1 ? { k: 'frame', n: a, more: b } : undefined, slips: [a + b - 1, a + b + 1], min: 1 });
  const c = r.int(1, 19 - a - b > 0 ? 19 - a - b : 1);
  return num(r, `${a} + ${b} + ${c} = ?`, a + b + c, `Tính từ trái sang phải: ${a} + ${b} = ${a + b}, rồi ${a + b} + ${c} = ${a + b + c}.`, { slips: [a + b, a + b + c - 1], min: 1 });
};
const line20: Gen = (r, t) => { const [a, b] = t === 1 ? until(() => pair20(r, 6), ([, y]) => y < 6) : pair20(r); return jump(r, { from: 0, step: 1, n: 20, a, by: b, reverse: t === 3 }); };
const hole20: Gen = (r, t) => {
  const [a, b] = until(() => pair20(r), ([x, y]) => t < 3 || x + y < 17);
  if (t === 1) { const [x, y] = [Math.max(a, b), Math.min(a, b)]; return num(r, `${x} + ${10 - x} + ${x + y - 10} = ?`, x + y, `Gộp cho tròn 10 trước: ${x} + ${10 - x} = 10, rồi 10 + ${x + y - 10} = ${x + y}.`, { slips: [10, x + y - 1], min: 1 }); }
  if (t === 2) return num(r, r.yes() ? `${a} + ? = ${a + b}` : `? + ${a} = ${a + b}`, b, `Từ ${a} đến 10 là ${10 - a}, từ 10 đến ${a + b} là ${a + b - 10}. ${10 - a} + ${a + b - 10} = ${b}.`, { slips: [b + 1, b - 1], min: 1 });
  const c = until(() => r.int(2, 9), (x) => x !== a && a + b - x < 10 && a + b - x > 1 && x !== b);
  return num(r, `${a} + ${b} = ${c} + ?`, a + b - c, `Bên trái: ${a} + ${b} = ${a + b}. Vì ${c} + ${a + b - c} = ${a + b} nên số cần tìm là ${a + b - c}.`, { slips: [a + b, b], min: 1 });
};
const pick20: Gen = (r, t) => {
  const [a, b] = until(() => pair20(r), ([x, y]) => (t === 1 ? x + y < 14 : t === 2 ? x + y > 11 : x + y > 13 && x + y < 18));
  const other = r.mix(range(2, 9).flatMap((x) => range(2, 9).map((y): P2 => [x, y]))).filter(([x, y]) => x + y > 10 && (t === 3 ? x + y < a + b : x + y !== a + b && Math.abs(x + y - a - b) < 3));
  if (t === 3) return choose('Phép cộng nào có kết quả lớn nhất?', `${a} + ${b}`, other.slice(0, 3).map(([x, y]) => `${x} + ${y}`), `Tính từng phép cộng rồi so sánh. ${a} + ${b} = ${a + b} là lớn nhất.`);
  return choose(`Phép cộng nào có kết quả là ${a + b}?`, `${a} + ${b}`, other.slice(0, 3).map(([x, y]) => `${x} + ${y}`), make10(a, b));
};

const from20 = (r: Rand, t = 2) => { const a = r.int(11, t === 1 ? 14 : 18); return [a, r.int((a % 10) + 1, 9)] as P2; };
const back10 = (a: number, b: number) => `Tách ${b} thành ${a - 10} và ${b - a + 10}. ${a} − ${a - 10} = 10, rồi 10 − ${b - a + 10} = ${a - b}.`;
const sub20: Gen = (r, t) => {
  const [a, b] = from20(r, t);
  if (t < 3) return num(r, `${a} − ${b} = ?`, a - b, back10(a, b), { pic: t === 1 ? { k: 'things', sets: [{ icon: r.pick(CAST).icon, n: a }], gone: b, perRow: 10 } : undefined, slips: [a - b + 1, a - b - 1], min: 1 });
  const c = r.int(2, 9); const less = c < a - b && r.yes(); const s = less ? a - b - c : a - b + c;
  return num(r, `${a} − ${b} ${less ? '−' : '+'} ${c} = ?`, s, `Tính từ trái sang phải: ${a} − ${b} = ${a - b}, rồi ${a - b} ${less ? '−' : '+'} ${c} = ${s}.`, { slips: [a - b, s + 1], min: 0 });
};
const lineSub20: Gen = (r, t) => { const [a, b] = from20(r, t); return jump(r, { from: 0, step: 1, n: 20, a, by: b, back: true, reverse: t === 3 }); };
const holeSub20: Gen = (r, t) => {
  const [a, b] = from20(r, t);
  if (t === 1) return num(r, `${b} + ? = ${a}`, a - b, `Tìm số còn thiếu bằng phép trừ: ${a} − ${b} = ${a - b}.`, { slips: [a - b + 1], min: 1 });
  if (t === 2) return num(r, `${a} − ? = ${b}`, a - b, `Lấy ${a} trừ đi ${b}: ${a} − ${b} = ${a - b}.`, { slips: [a - b + 1], min: 1 });
  return num(r, `? − ${b} = ${a - b}`, a, `Cộng ngược lại: ${a - b} + ${b} = ${a}.`, { slips: [Math.abs(a - 2 * b), a - 1], min: 1 });
};
const pickSub20: Gen = (r, t) => {
  const [a, b] = until(() => from20(r, t), ([x, y]) => t < 3 || x - y < 7);
  const other = r.mix(range(11, t === 1 ? 14 : 18).flatMap((x) => range((x % 10) + 1, 9).map((y): P2 => [x, y]))).filter(([x, y]) => (t === 3 ? x - y > a - b : x - y !== a - b)).slice(0, 3).map(([x, y]) => `${x} − ${y}`);
  if (t === 3) return choose('Phép trừ nào có kết quả bé nhất?', `${a} − ${b}`, other, `Tính từng phép trừ rồi so sánh. ${a} − ${b} = ${a - b} là bé nhất.`);
  return choose(`Phép trừ nào có kết quả là ${a - b}?`, `${a} − ${b}`, other, back10(a, b));
};

const pair100 = (r: Rand, small = false): P2 => until(() => [r.int(11, 88), small ? r.int(2, 9) : r.int(11, 79)] as P2, ([a, b]) => a + b < 100 && (a % 10) + (b % 10) > 9);
const add100: Gen = (r, t) => {
  const [a, b] = pair100(r, t === 1); const s = a + b;
  if (t < 3) return num(r, `${a} + ${b} = ?`, s, addWhy(a, b), { pic: { k: 'column', a, b, op: '+' }, slips: [s - 10, s + 10], min: 1 });
  const c = r.int(1, Math.max(1, 9 - (s % 10))); const [x, y, z] = s % 10 === 9 ? [a, b, 0] : [a, b, c];
  if (!z) return num(r, `${x} + ${y} = ?`, s, addWhy(x, y), { slips: [s - 10, s + 10] });
  return num(r, `${x} + ${y} + ${z} = ?`, s + z, `${x} + ${y} = ${s}, nhớ 1 vào hàng chục. Rồi ${s} + ${z} = ${s + z}.`, { slips: [s + z - 10, s], min: 1 });
};
const round100: Gen = (r, t) => {
  const a = until(() => r.int(12, t === 3 ? 58 : 78), (x) => x % 10 > 0); const u = 10 - (a % 10); const up = a + u;
  if (t === 1) return num(r, `${a} + ${u} = ?`, up, addWhy(a, u), { slips: [up - 10, up + 10], min: 1 });
  const k = r.int(1, t === 2 ? Math.max(1, Math.floor((90 - up) / 10)) : 3) * 10;
  if (t === 2) return num(r, `${a} + ${k + u} = ?`, up + k, addWhy(a, k + u), { slips: [up + k - 10, up + k + 10], min: 1 });
  return num(r, `${a} + ? = ${up + k}`, k + u, `Từ ${a} thêm ${u} được ${up}. Từ ${up} thêm ${k} được ${up + k}. Vậy số cần tìm là ${k + u}.`, { slips: [k + u + 10, k + u - 10], min: 1 });
};
const line100: Gen = (r, t) => { const from = r.int(1, 7) * 10; const a = from + r.int(3, 9); const b = r.int(11 - (a % 10), 9); return jump(r, { from, step: 1, n: 20, a, by: b < 2 ? 2 : b, reverse: t === 3 }); };
const orderBy = (make: (r: Rand, t: number) => [string, number]): Gen => (r, t) => {
  const seen = new Map<number, string>(); while (seen.size < (t === 1 ? 3 : 4)) { const [s, v] = make(r, t); if (![...seen.values()].includes(s)) seen.set(v, s); }
  const up = t < 3 || r.yes(); const list = [...seen].sort((a, b) => (up ? a[0] - b[0] : b[0] - a[0]));
  return { ...order(`Bé chạm các phép tính theo kết quả từ ${up ? 'bé đến lớn' : 'lớn đến bé'}.`, list.map((x) => x[1])), why: `Các kết quả lần lượt là: ${list.map((x) => x[0]).join('; ')}.` };
};
const order100 = orderBy((r, t) => { const [a, b] = pair100(r, t === 1); return [`${a} + ${b}`, a + b]; });

const from100 = (r: Rand, small = false): P2 => until(() => [r.int(21, 98), small ? r.int(2, 9) : r.int(12, 89)] as P2, ([a, b]) => a - b > 1 && a % 10 < b % 10);
const sub100: Gen = (r, t) => {
  const [a, b] = from100(r, t === 1); const s = a - b;
  if (t < 3) return num(r, `${a} − ${b} = ?`, s, subWhy(a, b), { pic: { k: 'column', a, b, op: '−' }, slips: [s + 10, Math.floor(a / 10) * 10 - Math.floor(b / 10) * 10 + (b % 10) - (a % 10)], min: 0 });
  return r.yes() ? num(r, `? − ${b} = ${s}`, a, `Cộng ngược lại để tìm số lúc đầu: ${s} + ${b} = ${a}.`, { slips: [a - 10, Math.abs(s - b)], min: 1 }) : num(r, `${a} − ? = ${s}`, b, `Lấy ${a} trừ đi ${s}: ${a} − ${s} = ${b}.`, { slips: [b + 10, b - 10], min: 1 });
};
const roundSub: Gen = (r, t) => {
  const a = r.int(3, 9) * 10; const b = t === 1 ? r.int(2, 9) : until(() => r.int(11, a - 2), (x) => x % 10 > 0);
  if (t === 3) return num(r, `${b} + ? = ${a}`, a - b, `Tìm số còn thiếu bằng phép trừ: ${a} − ${b} = ${a - b}.`, { slips: [a - b + 10], min: 1 });
  return num(r, `${a} − ${b} = ?`, a - b, subWhy(a, b), { slips: [a - b + 10, a - b - 10], min: 1 });
};
const lineSub100: Gen = (r, t) => { const from = r.int(1, 7) * 10; const a = from + 10 + r.int(1, 7); const b = r.int((a % 10) + 1, 9); return jump(r, { from, step: 1, n: 20, a, by: b, back: true, reverse: t === 3 }); };
const orderSub100 = orderBy((r, t) => { const [a, b] = from100(r, t === 1); return [`${a} − ${b}`, a - b]; });

// ---- 2. Times and divide
const PLATES = [{ box: 'đĩa', each: 'Mỗi đĩa có', name: 'quả táo', icon: 'red-apple' }, { box: 'hộp', each: 'Mỗi hộp có', name: 'cái bánh', icon: 'cookie' }, { box: 'lọ', each: 'Mỗi lọ có', name: 'bông hoa', icon: 'tulip' }, { box: 'túi', each: 'Mỗi túi có', name: 'cái kẹo', icon: 'candy' }] as const;
const again = (e: number, g: number) => Array(g).fill(e).join(' + ');
const small = (r: Rand, t: number): P2 => [r.int(2, t === 1 ? 4 : 5), r.int(t === 1 ? 2 : 3, t === 1 ? 4 : 5)];
const groupTimes: Gen = (r, t) => {
  const p = r.pick(PLATES); const [e, g] = small(r, t); const pic: Pic | undefined = t < 3 ? { k: 'groups', icon: p.icon, groups: g, each: e } : undefined;
  const why = `${e} ${p.name} được lấy ${g} lần: ${e} × ${g} = ${again(e, g)} = ${e * g}.`;
  if (t === 1) return choose(`${p.each} ${e} ${p.name}, có ${g} ${p.box}. Phép tính nào cho biết có tất cả bao nhiêu ${p.name}?`, `${e} × ${g}`, [`${e} + ${g}`, `${e} × ${g + 1}`, `${e} × ${g - 1}`].filter((w) => w !== '2 + 2'), why, pic);
  return num(r, `${p.each} ${e} ${p.name}. ${g} ${p.box} như thế có tất cả bao nhiêu ${p.name}?`, e * g, why, { pic, slips: [e + g, e * (g - 1), e * (g + 1)], min: 1 });
};
const sumTimes: Gen = (r, t) => {
  const [e, g] = until(() => [r.int(2, t === 1 ? 5 : 9), r.int(t === 1 ? 2 : 3, t === 1 ? 4 : 6)] as P2, ([x, y]) => x !== y);
  if (t < 3) return choose(`Viết ${again(e, g)} thành phép nhân.`, `${e} × ${g}`, [`${e} × ${g + 1}`, `${e} × ${g - 1}`, `${e} + ${g}`].filter((w) => !(e === 2 && w === `2 + ${g}` && g === 2)), `Số ${e} được lấy ${g} lần nên viết là ${e} × ${g}.`);
  return choose(`${e} × ${g} bằng tổng nào?`, again(e, g), [again(e, g - 1), again(e, g + 1), `${e} + ${g}`], `${e} × ${g} là số ${e} được lấy ${g} lần, nên tổng có ${g} số ${e}.`);
};
const paintTimes: Gen = (r, t) => {
  const e = r.int(2, t === 1 ? 4 : 6); const g = r.int(2, t === 1 ? 3 : 5);
  return { ask: t < 3 ? `Bé tô ${g} hàng, mỗi hàng ${e} ô nhé!` : `Bé tô số ô bằng kết quả của ${e} × ${g} nhé!`, answer: String(e * g), why: `Mỗi hàng ${e} ô, tô ${g} hàng: ${e} × ${g} = ${again(e, g)} = ${e * g}.`, make: { k: 'paint', cols: t < 3 ? e : 6, rows: t < 3 ? g + 2 : 6, need: e * g } };
};
const nextTimes: Gen = (r, t) => {
  const e = r.int(2, t === 1 ? 4 : 5); const g = r.int(2, t === 1 ? 3 : 5); const s = e * g;
  if (t === 1) return num(r, `${again(e, g)} = ${e} × ?`, g, `Có ${g} số ${e} cộng với nhau, nên số ${e} được lấy ${g} lần.`, { slips: [s, g + 1], min: 1 });
  if (t === 2) return num(r, `Biết ${e} × ${g} = ${s}. Vậy ${e} × ${g + 1} = ?`, s + e, `Lấy thêm một lần ${e} nữa: ${s} + ${e} = ${s + e}.`, { slips: [s + 1, s + g], min: 1 });
  return num(r, `${e} × ${g} + ${e} = ${e} × ?`, g + 1, `Đang có ${g} lần ${e}, thêm một lần ${e} nữa là ${g + 1} lần.`, { slips: [g, s + e], min: 1 });
};

const two5 = (r: Rand, t: number): P2 => [r.pick([2, 5]), t === 1 ? r.int(1, 5) : r.int(4, 10)];
const tableWhy = (e: number, g: number) => (g === 1 ? `${e} được lấy 1 lần thì vẫn là ${e}.` : e === 2 ? `2 × ${g} cũng bằng hai lần ${g}: ${g} + ${g} = ${2 * g}.` : g % 2 ? `5 × ${g - 1} = ${5 * (g - 1)}, thêm 5 nữa là ${5 * g}.` : `Cứ hai lần 5 là 10. ${g} lần 5 là ${g / 2} lần 10, được ${5 * g}.`);
const table: Gen = (r, t) => {
  const [e, g] = two5(r, t); const s = e * g;
  if (t < 3) return num(r, `${e} × ${g} = ?`, s, tableWhy(e, g), { pic: t === 1 ? { k: 'groups', icon: r.pick(['cookie', 'strawberry', 'bone']), groups: g, each: e } : undefined, slips: [e + g, s + e, s - e], min: 1 });
  return num(r, `${e} × ? = ${s}`, g, `Đọc bảng nhân ${e} đến khi gặp ${s}: ${e} × ${g} = ${s}.`, { slips: [s - e, g + 1, g - 1], min: 1 });
};
const skip: Gen = (r, t) => {
  const e = r.pick([2, 5]); const g = t === 1 ? r.int(2, 5) : t === 2 ? r.int(5, 10) : r.int(3, 6); const a = t < 3 ? 0 : r.int(1, 10 - g) * e; const end = a + e * g;
  return { ask: `Cún đứng ở số ${a}. Mỗi bước cún nhảy ${e} đơn vị. Sau ${g} bước, cún đến số nào?`, answer: String(end), why: `${g} bước, mỗi bước ${e} đơn vị: ${e} × ${g} = ${e * g}.${a ? ` Rồi ${a} + ${e * g} = ${end}.` : ''}`, make: { k: 'line', from: 0, to: e * 10, step: e, at: end, start: a } };
};
const inTable: Gen = (r, t) => {
  const [e, g] = two5(r, t);
  if (t === 3) { const c = until(() => r.int(2, 9), (x) => carries(e * g, x) < 2); return num(r, `${e} × ${g} + ${c} = ?`, e * g + c, `Nhân trước: ${e} × ${g} = ${e * g}. Rồi cộng: ${e * g} + ${c} = ${e * g + c}.`, { slips: [e * g, e + g + c], min: 1 }); }
  const s = e * g; const wrong = r.mix(range(1, e * (t === 1 ? 6 : 10))).filter((x) => x % e).slice(0, 3);
  return choose(`Số nào là kết quả trong bảng nhân ${e}?`, String(s), wrong.map(String), `${e} × ${g} = ${s}. ${e === 5 ? 'Các kết quả của bảng nhân 5 có tận cùng là 0 hoặc 5.' : 'Các kết quả của bảng nhân 2 có tận cùng là 0, 2, 4, 6 hoặc 8.'}`);
};
const TIMES = [{ e: 2, a: 'Mỗi xe đạp có 2 bánh.', b: 'xe đạp có bao nhiêu bánh xe?' }, { e: 5, a: 'Mỗi bông hoa có 5 cánh.', b: 'bông hoa có bao nhiêu cánh hoa?' }, { e: 2, a: 'Mỗi đôi tất có 2 chiếc.', b: 'đôi tất có bao nhiêu chiếc?' }, { e: 5, a: 'Mỗi đội có 5 chú cún.', b: 'đội có bao nhiêu chú cún?' }] as const;
const timesWord: Gen = (r, t) => {
  if (t === 3) { const [a, b] = [r.int(2, 8), r.int(3, 10)]; const [x, y] = [5 * a, 2 * b]; const flip = r.yes(); const w = `5 × ${a} = ${x} và 2 × ${b} = ${y}. So sánh ${x} với ${y}.`; return flip ? compare(`2 × ${b}`, y, `5 × ${a}`, x, w) : compare(`5 × ${a}`, x, `2 × ${b}`, y, w); }
  const w = r.pick(TIMES); const g = t === 1 ? r.int(2, 5) : r.int(6, 10);
  return num(r, `${w.a} ${g} ${w.b}`, w.e * g, `${w.e} được lấy ${g} lần: ${w.e} × ${g} = ${w.e * g}.`, { pic: t === 1 ? { k: 'model', rows: [{ name: '', parts: g, part: String(w.e), text: '?' }] } : undefined, slips: [w.e + g, w.e * (g - 1)], min: 1 });
};

const SHARE = [{ name: 'cái kẹo', icon: 'candy' }, { name: 'quả táo', icon: 'red-apple' }, { name: 'khúc xương', icon: 'bone' }] as const;
const share: Gen = (r, t) => {
  const th = r.pick(SHARE); const d = r.pick([2, 5]); const q = t === 1 ? r.int(2, d === 2 ? 5 : 3) : r.int(d === 2 ? 5 : 3, 10); const n = d * q;
  const why = `${d} × ${q} = ${n} nên ${n} : ${d} = ${q}.`;
  if (t === 3) return num(r, `Có ${n} ${th.name}, xếp vào các đĩa, mỗi đĩa ${d} ${th.name}. Xếp được bao nhiêu đĩa?`, q, why, { slips: [n - d, q + 1], min: 1 });
  return num(r, `Chia đều ${n} ${th.name} cho ${d} bạn. Mỗi bạn được bao nhiêu ${th.name}?`, q, why, { pic: t === 1 ? { k: 'things', sets: [{ icon: th.icon, n }] } : undefined, slips: [n - d, q + 1, q - 1], min: 1 });
};
const shareHand: Gen = (r, t) => {
  const th = r.pick(SHARE); const n = t === 1 ? r.pick([4, 6, 8, 5]) : t === 2 ? r.pick([10, 12, 14]) : 10; const d = n === 5 ? 5 : t === 3 ? 5 : n === 10 ? r.pick([2, 5]) : 2; const k = t === 3 ? r.int(2, 4) : 1; const q = n / d;
  return { ask: `Chia đều ${n} ${th.name} cho ${d} bạn. Bé lấy phần của ${k} bạn nhé!`, answer: String(q * k), why: `Mỗi bạn được ${n} : ${d} = ${q}.${k > 1 ? ` Phần của ${k} bạn là ${q} × ${k} = ${q * k}.` : ''}`, make: { k: 'collect', target: q * k, pieces: range(1, n).map(() => ({ v: 1, icon: th.icon })), unit: 'things' } };
};
const divide: Gen = (r, t) => {
  const d = r.pick([2, 5]); const q = t === 1 ? r.int(1, 5) : r.int(3, 10); const n = d * q; const why = `Nhớ bảng nhân ${d}: ${d} × ${q} = ${n} nên ${n} : ${d} = ${q}.`;
  if (t < 3) return num(r, `${n} : ${d} = ?`, q, why, { slips: [n - d, q + 1, q - 1], min: 0 });
  return r.yes() ? num(r, `? : ${d} = ${q}`, n, `Lấy ${q} nhân với số chia. ${d} × ${q} = ${n} nên số cần tìm là ${n}.`, { slips: [n + d, n - d, q + d], min: 1 }) : num(r, `${n} : ? = ${q}`, d, why, { slips: [n - q, 2, 5, 10], min: 1 });
};
const family: Gen = (r, t) => {
  const d = r.pick([2, 5]); const q = until(() => r.int(2, t === 1 ? 5 : 10), (x) => x !== d); const n = d * q;
  if (t === 3) return choose(`Từ ${d} × ${q} = ${n}, viết được phép chia nào?`, `${n} : ${d} = ${q}`, [`${n} : ${d} = ${n - d}`, `${d} : ${q} = ${n}`, `${n} : ${q} = ${q}`], `Lấy tích ${n} chia cho ${d} thì được ${q}.`);
  const by = t === 1 ? d : q; const out = t === 1 ? q : d;
  return num(r, `Biết ${d} × ${q} = ${n}. Vậy ${n} : ${by} = ?`, out, `Lấy tích chia cho thừa số này thì được thừa số kia. ${n} : ${by} = ${out}.`, { slips: [by, n, out + 1], min: 1 });
};

const hundreds = (r: Rand, t: number) => (t === 1 ? r.int(1, 4) * 100 + r.int(1, 5) * 10 + r.int(1, 5) : until(() => r.int(101, 999), (n) => D(n).filter((x) => !x).length === 1 || r.yes(0.4)));
const parts = (n: number) => { const [u, t, h] = D(n); return `${h} trăm, ${t} chục và ${u} đơn vị`; };
const read1000: Gen = (r, t) => {
  const n = hundreds(r, t); const [u, c, h] = D(n); const slips = [h * 100 + u * 10 + c, h * 100 + c * 10 + u + 100, c * 100 + h * 10 + u, h * 10 + (c || u)].filter((x) => x > 9 && x < 1000);
  if (t < 3) return num(r, 'Các khối trong hình chỉ số nào?', n, `Có ${parts(n)}, là số ${n}.`, { pic: { k: 'blocks', n }, slips, min: 1 });
  const zero = r.yes(); const [x, y, z] = [r.int(1, 9), r.int(1, 9), r.int(1, 9)]; const v = zero ? x * 100 + z : x * 100 + y * 10;
  return num(r, zero ? `Số gồm ${x} trăm và ${z} đơn vị là số nào?` : `Số gồm ${x} trăm và ${y} chục là số nào?`, v, zero ? `Không có chục nào nên viết 0 ở hàng chục: ${v}.` : `Không có đơn vị lẻ nào nên viết 0 ở hàng đơn vị: ${v}.`, { slips: zero ? [x * 10 + z, x * 100 + z * 10] : [x * 10 + y, x * 100 + y], min: 1 });
};
const digit1000: Gen = (r, t) => {
  const n = until(() => r.int(112, 987), (x) => new Set(D(x)).size === 3 && !D(x).includes(0)); const i = r.int(t === 1 ? 0 : 1, 2); const d = D(n)[i];
  if (t === 1) return num(r, `Trong số ${n}, chữ số hàng ${['đơn vị', 'chục', 'trăm'][i]} là chữ số nào?`, d, `${n} gồm ${parts(n)}.`, { slips: D(n), min: 0 });
  if (t === 2) return num(r, `Trong số ${n}, chữ số ${d} có giá trị là bao nhiêu?`, d * 10 ** i, `Chữ số ${d} ở hàng ${i === 1 ? 'chục' : 'trăm'} nên có giá trị là ${d * 10 ** i}.`, { slips: [d, d * 10, d * 100], min: 1 });
  const [u, c, h] = D(n); const hide = r.int(0, 2); const p = [`${h * 100}`, `${c * 10}`, `${u}`]; const v = Number(p[hide]); p[hide] = '?';
  return num(r, `${n} = ${p.join(' + ')}`, v, `${n} gồm ${parts(n)}, nên số còn thiếu là ${v}.`, { slips: [hide < 2 ? v / 10 : v * 10, D(n)[2 - hide]], min: 1 });
};
const cmp1000: Gen = (r, t) => {
  const a = r.int(110, 989); const [u, c, h] = D(a);
  const b = t === 1 ? until(() => r.int(101, 999), (x) => D(x)[2] !== h) : r.pick([h * 100 + u * 10 + c, a + 1, a - 1, a, a + 10]);
  const [x, y] = [D(a), D(b)]; const at = [2, 1, 0].find((i) => x[i] !== y[i]);
  const why = at === undefined ? 'Các hàng đều bằng nhau nên hai số bằng nhau.' : `${at === 2 ? 'So hàng trăm trước' : at === 1 ? 'Hàng trăm bằng nhau, ta so hàng chục' : 'Hàng trăm và hàng chục bằng nhau, ta so hàng đơn vị'}: ${x[at]} ${x[at] > y[at] ? '>' : '<'} ${y[at]}.`;
  return t < 3 ? compare(`${a}`, a, `${b}`, b, why) : compare(`${b}`, b, [`${h * 100}`, c && `${c * 10}`, u && `${u}`].filter(Boolean).join(' + '), a, `Bên phải là ${a}. ${b === a ? 'Hai bên bằng nhau.' : `${Math.max(a, b)} lớn hơn ${Math.min(a, b)}.`}`);
};
const find1000: Gen = (r, t) => { const [step, from] = t === 1 ? [100, 0] : t === 2 ? [10, r.int(1, 8) * 100] : [1, r.int(11, 97) * 10]; const n = t === 3 ? 20 : 10; const at = from + step * until(() => r.int(1, n - 1), (x) => x % 5 > 0); return { ask: `Số ${at} ở đâu trên tia số? Bé chạm vào đúng chỗ nhé!`, answer: String(at), why: `Tia số bắt đầu từ ${from}, mỗi vạch thêm ${step} đơn vị. Đếm ${(at - from) / step} vạch thì đến ${at}.`, make: { k: 'line', from, to: from + n * step, step, at } }; };
const sort1000: Gen = (r, t) => {
  if (r.yes(0.4)) { const n = t === 1 ? r.int(101, 989) : r.pick([...range(1, 9).map((x) => x * 100), ...range(11, 98).map((x) => x * 10)]) - (r.yes() ? 1 : 0); const up = n % 10 === 9 ? true : n % 10 === 0 ? false : r.yes(); return num(r, `Số liền ${up ? 'sau' : 'trước'} của ${n} là số nào?`, up ? n + 1 : n - 1, `${up ? 'Thêm' : 'Bớt'} 1 đơn vị: ${n} ${up ? '+' : '−'} 1 = ${up ? n + 1 : n - 1}.`, { slips: [up ? n - 1 : n + 1, up ? n + 10 : n - 10], min: 1 }); }
  const [x, y, z] = r.mix(range(1, 9)); const pool = t === 1 ? [x * 100 + 10 * y, y * 100 + 10 * z, z * 100 + 10 * x] : t === 2 ? [x * 100 + y, x * 100 + y * 10, x * 100 + z * 10 + y, x * 100 + z] : [x * 100 + y * 10 + z, x * 100 + z * 10 + y, y * 100 + x * 10 + z, z * 100 + y * 10 + x];
  const up = t < 3 || r.yes(); return order(`Bé chạm các số theo thứ tự từ ${up ? 'bé đến lớn' : 'lớn đến bé'}.`, [...pool].sort((a, b) => (up ? a - b : b - a)).map(String));
};

// ---- 3. Measuring and shapes
const conv: Gen = (r, t) => {
  if (t === 1) { const k = r.int(2, 9); const [a, b] = r.pick([['dm', 'cm'], ['m', 'dm']]); return r.yes() ? num(r, `${k} ${a} = ? ${b}`, k * 10, `1 ${a} = 10 ${b} nên ${k} ${a} = ${k * 10} ${b}.`, { unit: b, slips: [k, k * 100, k + 10], min: 1 }) : num(r, `${k * 10} ${b} = ? ${a}`, k, `10 ${b} = 1 ${a} nên ${k * 10} ${b} = ${k} ${a}.`, { unit: a, slips: [k * 10, k + 1], min: 1 }); }
  if (t === 2) { const k = r.int(2, 9); if (r.yes(0.12)) return num(r, '1 km = ? m', 1000, `1 km = ${f(1000)} m. Ki-lô-mét dùng để đo những quãng đường dài.`, { unit: 'm', slips: [100, 10], min: 1 }); return r.yes() ? num(r, `${k} m = ? cm`, k * 100, `1 m = 100 cm nên ${k} m = ${k * 100} cm.`, { unit: 'cm', slips: [k * 10, k], min: 1 }) : num(r, `${k * 100} cm = ? m`, k, `100 cm = 1 m nên ${k * 100} cm = ${k} m.`, { unit: 'm', slips: [k * 10, k * 100], min: 1 }); }
  const [k, u] = [r.int(1, 9), r.int(1, 9)]; const [a, b, by] = r.pick<[string, string, number]>([['dm', 'cm', 10], ['m', 'dm', 10], ['m', 'cm', 100]]); const v = k * by + u;
  return num(r, `${k} ${a} ${u} ${b} = ? ${b}`, v, `${k} ${a} = ${k * by} ${b}, thêm ${u} ${b} là ${v} ${b}.`, { unit: b, slips: [k + u, k * 10 + u, k * 100 + u], min: 1 });
};
const LONG: [string, number, string, string, 1 | 2][] = [['Cái bút chì dài khoảng bao nhiêu?', 15, 'cm', 'pencil', 1], ['Cửa lớp học cao khoảng bao nhiêu?', 2, 'm', 'door', 1], ['Quãng đường giữa hai thành phố dài khoảng bao nhiêu?', 90, 'km', 'motorway', 1], ['Quyển sách dài khoảng bao nhiêu?', 24, 'cm', 'closed-book', 1], ['Chiếc xe buýt dài khoảng bao nhiêu?', 10, 'm', 'bus', 2], ['Cái ghế có lưng tựa cao khoảng bao nhiêu?', 8, 'dm', 'chair', 2], ['Cái cây to cao khoảng bao nhiêu?', 8, 'm', 'deciduous-tree', 1], ['Con kiến dài khoảng bao nhiêu?', 1, 'cm', 'ant', 1], ['Con sông dài khoảng bao nhiêu?', 100, 'km', 'national-park', 2]];
const guess: Gen = (r, t) => {
  if (t === 3) { const a = r.int(2, 9); const by = r.pick([10, 100]); const [u, v] = by === 10 ? r.pick([['dm', 'cm'], ['m', 'dm']]) : ['m', 'cm']; const y = r.pick([a * by, a * by + r.int(1, 9), a * by - r.int(1, 9), a * (by === 10 ? 1 : 10)]); return compare(`${a} ${u}`, a * by, `${y} ${v}`, y, `Đổi về cùng đơn vị: ${a} ${u} = ${a * by} ${v}. Rồi so sánh ${a * by} với ${y}.`); }
  const [ask, n, u, icon] = r.pick(LONG.filter((x) => t === 2 || x[4] === 1)); return choose(ask, `${n} ${u}`, r.mix(['cm', 'dm', 'm', 'km'].filter((x) => x !== u)).map((x) => `${n} ${x}`), u === 'km' ? 'Đường rất dài thì đo bằng ki-lô-mét.' : u === 'm' ? 'Vật cao hay dài bằng nhiều bước chân thì đo bằng mét.' : u === 'dm' ? '1 dm ngắn hơn một gang tay của bé một chút. Cái ghế cao mấy gang tay nên đo bằng đề-xi-mét.' : 'Vật ngắn, cầm được trong tay thì đo bằng xăng-ti-mét.', { k: 'icon', name: icon });
};
const lenCalc: Gen = (r, t) => {
  if (t === 3) { const [u, v, by] = r.pick<[string, string, number]>([['dm', 'cm', 10], ['m', 'dm', 10], ['m', 'cm', 100]]); const k = r.int(1, 5); const x = by === 100 ? r.int(1, 9) * 10 : r.int(2, 9); const plus = r.yes(); const s = plus ? k * by + x : k * by - x; return num(r, `${k} ${u} ${plus ? '+' : '−'} ${x} ${v} = ? ${v}`, s, `Đổi ${k} ${u} = ${k * by} ${v}. Rồi tính ${k * by} ${plus ? '+' : '−'} ${x} = ${s}.`, { unit: v, slips: [plus ? k + x : Math.abs(k - x), plus ? s - by : s + by], min: 1 }); }
  const u = r.pick(['cm', 'dm', 'm', 'km']); const plus = r.yes(); const [a, b] = plus ? (t === 1 ? [r.int(4, 20), r.int(2, 9)] : pair100(r)) : t === 1 ? [r.int(11, 20), r.int(2, 9)] : from100(r); const s = plus ? a + b : a - b;
  return num(r, `${a} ${u} ${plus ? '+' : '−'} ${b} ${u} = ?`, s, `Cùng đơn vị thì tính như số thường: ${a} ${plus ? '+' : '−'} ${b} = ${s}, viết thêm ${u}.`, { unit: u, slips: [plus ? s - 10 : s + 10], min: 1 });
};
const lenOrder: Gen = (r, t) => {
  const k = r.int(2, 9); const names = ['cm', 'dm', 'm', 'km'];
  const list = t === 1 ? r.mix([0, 1, 2, 3]).slice(0, 3).sort().map((i) => `${k} ${names[i]}`) : t === 2 ? [`${r.int(3, 9)} cm`, `${r.int(1, 5)} dm`, `${r.int(1, 3)} m`, '1 km'] : [`${k * 10 - r.int(1, 8)} cm`, `${k} dm`, `${k * 10 + r.int(1, 8)} cm`, `${k} m`];
  const up = t === 1 || r.yes(); return { ...order(`Bé chạm các độ dài từ ${up ? 'ngắn đến dài' : 'dài đến ngắn'}.`, up ? list : [...list].reverse()), why: t === 3 ? `${k} dm = ${k * 10} cm và ${k} m = ${k * 100} cm. Đổi ra xăng-ti-mét rồi so sánh.` : 'Xăng-ti-mét ngắn nhất, rồi đến đề-xi-mét, mét, và dài nhất là ki-lô-mét.' };
};
const roadWord: Gen = (r, t) => {
  if (t === 3) { const a = r.int(1, 9) * 100; return num(r, `Đường đến trạm dài 1 km. Xe đã đi ${a} m. Còn bao nhiêu mét nữa?`, 1000 - a, `1 km = ${f(1000)} m. Còn lại: ${f(1000)} − ${a} = ${f(1000 - a)} m.`, { unit: 'm', slips: [1000 - a + 100, a], min: 1 }); }
  const [a, b] = t === 1 ? [r.int(2, 5) * 10, r.int(5, 19)] : pair100(r); const s = a + b;
  if (t === 1) return num(r, `Xe đã đi ${a} km, còn phải đi ${b} km nữa. Cả đoạn đường dài bao nhiêu ki-lô-mét?`, s, `Gộp hai phần đường lại: ${a} + ${b} = ${s} km.`, { unit: 'km', pic: { k: 'model', rows: [{ name: '', parts: 1, part: `${a} km`, extra: `${b} km`, text: '? km' }] }, slips: [a - b], min: 1 });
  return num(r, `Đoạn đường dài ${s} km. Xe đã đi ${a} km. Còn phải đi bao nhiêu ki-lô-mét nữa?`, b, `Lấy cả đoạn đường bớt phần đã đi: ${s} − ${a} = ${b} km.`, { unit: 'km', slips: [b + 10, b - 10], min: 1 });
};

const LOAD: [string, string, number, number][] = [['Quả dưa hấu', 'watermelon', 3, 6], ['Chú chó', 'dog', 9, 25], ['Thùng hàng', 'package', 6, 25]];
const weigh: Gen = (r, t) => {
  const [name, icon, lo, hi] = r.pick(LOAD); const w = r.int(lo, hi);
  if (t === 1) { const a = r.int(1, w - 1); return num(r, `Cân thăng bằng. ${name} nặng bao nhiêu ki-lô-gam?`, w, `Hai bên nặng bằng nhau. Bên phải có ${a} + ${w - a} = ${w} kg.`, { unit: 'kg', pic: { k: 'scale', left: '', li: icon, right: `${a} + ${w - a} kg`, tilt: 0 }, slips: [Math.max(a, w - a)], min: 1 }); }
  const b = r.int(2, 9);
  if (t === 2) return num(r, `Cân thăng bằng. ${name} nặng bao nhiêu ki-lô-gam?`, w, `Bớt ${b} kg ở cả hai bên: ${w + b} − ${b} = ${w} kg.`, { unit: 'kg', pic: { k: 'scale', left: `+ ${b} kg`, li: icon, right: `${w + b} kg`, tilt: 0 }, slips: [w + b, w + 2 * b], min: 1 });
  const c = r.int(1, Math.min(9, w + b - 2)); return num(r, `Cân thăng bằng. ${name} nặng bao nhiêu ki-lô-gam?`, w, `Bên phải có ${w + b - c} + ${c} = ${w + b} kg. Bớt ${b} kg ở cả hai bên: ${w + b} − ${b} = ${w} kg.`, { unit: 'kg', pic: { k: 'scale', left: `+ ${b} kg`, li: icon, right: `${w + b - c} + ${c} kg`, tilt: 0 }, slips: [w + b, w + b - c], min: 1 });
};
const HEAVY = [['Ba lô', 'backpack'], ['Hộp quà', 'wrapped-gift'], ['Gấu bông', 'teddy-bear'], ['Quả dưa hấu', 'watermelon']] as const;
const heavier: Gen = (r, t) => {
  const [a, b, c] = r.mix(HEAVY); const scale = (x: readonly [string, string], y: readonly [string, string]): Pic => { const flip = r.yes(); return { k: 'scale', left: '', right: '', li: flip ? y[1] : x[1], ri: flip ? x[1] : y[1], tilt: flip ? 1 : -1 }; };
  const want = r.yes() ? 'nặng' : 'nhẹ';
  if (t === 1) return choose(`Vật nào ${want} hơn?`, want === 'nặng' ? a[0] : b[0], [want === 'nặng' ? b[0] : a[0], 'Bằng nhau'], `Bên nặng hơn thì chìm xuống, bên nhẹ hơn thì nâng lên.`, scale(a, b));
  const right = t === 2 ? (want === 'nặng' ? a : c) : b; const pics = r.mix([scale(a, b), scale(b, c)]);
  return choose(t === 2 ? `Vật nào ${want} nhất?` : 'Vật nào không nặng nhất và cũng không nhẹ nhất?', right[0], [a, b, c].filter((x) => x !== right).map((x) => x[0]), `Nhìn hai chiếc cân, xếp từ nặng đến nhẹ là: ${[a, b, c].map((x) => x[0].toLowerCase()).join(', ')}.`, { k: 'two', a: pics[0], b: pics[1] });
};
const litre: Gen = (r, t) => {
  if (t === 3) { const g = r.int(2, 9); const e = r.pick([2, 5]); return r.yes() ? num(r, `Mỗi can có ${e} l nước. ${g} can như thế có bao nhiêu lít nước?`, e * g, `${e} được lấy ${g} lần: ${e} × ${g} = ${e * g} l.`, { unit: 'l', slips: [e + g, e * g + e], min: 1 }) : num(r, `Rót đều ${e * g} l nước vào ${e} can. Mỗi can có bao nhiêu lít nước?`, g, `Chia đều cho ${e} can: ${e * g} : ${e} = ${g} l.`, { unit: 'l', slips: [e * g - e, g + 1], min: 1 }); }
  const plus = r.yes(); const [a, b] = plus ? (t === 1 ? pair20(r, 6) : pair100(r, true)) : t === 1 ? from20(r) : from100(r, true); const s = plus ? a + b : a - b;
  return plus ? num(r, `Xe chở ${a} l nước, đổ thêm ${b} l nữa. Xe có tất cả bao nhiêu lít nước?`, s, `Đổ thêm thì nhiều lên: ${a} + ${b} = ${s} l.`, { unit: 'l', pic: t === 1 ? { k: 'model', rows: [{ name: '', parts: 1, part: `${a} l`, extra: `${b} l`, text: '? l' }] } : undefined, slips: [a - b, s - 10], min: 1 })
    : num(r, `Xe chở ${a} l nước, đã dùng hết ${b} l. Xe còn lại bao nhiêu lít nước?`, s, `Dùng đi thì ít hơn: ${a} − ${b} = ${s} l.`, { unit: 'l', pic: t === 1 ? { k: 'model', rows: [{ name: '', parts: 1, part: '? l', extra: `${b} l`, text: `${a} l` }] } : undefined, slips: [a + b, s + 10], min: 1 });
};
const kgCalc: Gen = (r, t) => { const u = r.pick(['kg', 'l']); if (t === 3) { const [a, b] = pair100(r, true); const u0 = (a + b) % 10; const c = until(() => r.int(1, 9), (x) => x <= u0 || u0 + x < 10); const less = c <= u0; return num(r, `${a} ${u} + ${b} ${u} ${less ? '−' : '+'} ${c} ${u} = ?`, less ? a + b - c : a + b + c, `${a} + ${b} = ${a + b}, rồi ${a + b} ${less ? '−' : '+'} ${c} = ${less ? a + b - c : a + b + c}.`, { unit: u, slips: [a + b], min: 1 }); } const plus = r.yes(); const [a, b] = plus ? (t === 1 ? pair20(r) : pair100(r)) : t === 1 ? from20(r) : from100(r); const s = plus ? a + b : a - b; return num(r, `${a} ${u} ${plus ? '+' : '−'} ${b} ${u} = ?`, s, `Tính ${a} ${plus ? '+' : '−'} ${b} = ${s}, rồi viết thêm ${u}.`, { unit: u, slips: [plus ? s - 10 : s + 10], min: 1 }); };

const at = (h: number, m: number) => (m === 0 ? `${h} giờ` : m === 30 ? `${h} giờ rưỡi` : `${h} giờ 15 phút`);
const clockWhy = (h: number, m: number) => (m === 15 ? `Kim dài chỉ số 3 là 15 phút, kim ngắn vừa qua số ${h}. Đồng hồ chỉ ${h} giờ 15 phút.` : m === 30 ? `Kim dài chỉ số 6 là 30 phút, kim ngắn ở giữa số ${h} và số ${(h % 12) + 1}. Đồng hồ chỉ ${h} giờ rưỡi.` : `Kim dài chỉ số 12, kim ngắn chỉ số ${h}. Đồng hồ chỉ ${h} giờ.`);
const later = (h: number, m: number, by: number): P2 => { const x = (h % 12) * 60 + m + by; return [Math.floor(x / 60) % 12 || 12, x % 60]; };
const readClock: Gen = (r, t) => {
  const h = r.int(1, 12); const m = r.pick([15, 30]); const next = (h % 12) + 1;
  if (t === 1) return choose('Đồng hồ chỉ mấy giờ?', at(h, m), m === 15 ? [at(h, 30), at(3, h === 3 ? 0 : 30), at(next, 15)] : [at(next, 30), at(h, 15), at(6, h === 6 ? 0 : 15)], clockWhy(h, m), { k: 'clock', h, m });
  if (t === 2) { const pic = (x: number, y: number) => ({ id: `${x}:${y}`, pic: { k: 'clock', h: x, m: y } as Pic }); return choosePic(`Đồng hồ nào chỉ ${at(h, m)}?`, pic(h, m), [pic(h, m === 15 ? 30 : 15), pic(next, m), pic(h, 0)], clockWhy(h, m)); }
  const from = r.pick([0, 15, 30]); const by = from === 15 ? 15 : from === 0 ? r.pick([15, 30]) : 30; const [x, y] = later(h, from, by);
  return choose(`Bây giờ là ${at(h, from)}. Sau ${by} phút nữa là mấy giờ?`, at(x, y), [at(h, from), at((x % 12) + 1, y), at(x, y === 30 ? 15 : 30)], from + by === 60 ? `Nửa giờ và nửa giờ nữa là tròn 1 giờ. Đồng hồ chỉ ${at(x, y)}.` : `Kim dài đi thêm ${by} phút. Đồng hồ chỉ ${at(x, y)}.`, { k: 'clock', h, m: from });
};
const setClock: Gen = (r, t) => {
  const h = r.int(1, 12);
  if (t < 3) { const m = r.yes(0.8) === (t === 1) ? 15 : 30; return { ask: `Bé quay kim để đồng hồ chỉ ${at(h, m)} nhé!`, answer: `${h}:${m}`, why: clockWhy(h, m), make: { k: 'clock', h, m, step: 15 } }; }
  const from = r.pick([0, 15]); const by = from ? 15 : r.pick([15, 30]); const [x, y] = later(h, from, by);
  return { ask: `Phim bắt đầu lúc ${at(h, from)} và dài ${by} phút. Bé quay kim đến giờ hết phim nhé!`, answer: `${x}:${y}`, why: `Từ ${at(h, from)}, thêm ${by} phút là ${at(x, y)}.`, make: { k: 'clock', h: x, m: y, step: 15 } };
};
const partOf = (h: number) => (h < 18 ? 'chiều' : h < 22 ? 'tối' : 'đêm');
const day24: Gen = (r, t) => {
  if (t === 1 && r.yes(0.2)) return r.yes() ? num(r, 'Một ngày có bao nhiêu giờ?', 24, 'Một ngày có 24 giờ, tính từ 12 giờ đêm hôm trước đến 12 giờ đêm hôm sau.', { slips: [12, 20, 60], unit: 'giờ', min: 1 }) : num(r, 'Một giờ có bao nhiêu phút?', 60, 'Kim dài đi hết một vòng là 60 phút, bằng 1 giờ.', { slips: [30, 24, 100], unit: 'phút', min: 1 });
  const h = r.int(13, 23); const p = partOf(h);
  if (t === 1) return num(r, `${h} giờ còn gọi là mấy giờ ${p}?`, h - 12, `Sau 12 giờ trưa, lấy số giờ trừ đi 12: ${h} − 12 = ${h - 12}.`, { slips: [h - 10, h - 11], unit: 'giờ', min: 1 });
  if (t === 2) return num(r, `${h - 12} giờ ${p} còn gọi là bao nhiêu giờ?`, h, `Sau 12 giờ trưa, lấy số giờ cộng thêm 12: ${h - 12} + 12 = ${h}.`, { slips: [h - 2, h + 1], unit: 'giờ', min: 1 });
  const [a, b] = [r.int(7, 11), r.int(1, 5)]; return num(r, `Đội cứu hộ làm việc từ ${a} giờ sáng đến ${b} giờ chiều. Đội làm việc trong mấy giờ?`, 12 - a + b, `Từ ${a} giờ đến 12 giờ trưa là ${12 - a} giờ, thêm ${b} giờ nữa. ${12 - a} + ${b} = ${12 - a + b}.`, { slips: [Math.abs(a - b), a + b], unit: 'giờ', min: 1 });
};

/** Points along a zigzag, true to the lengths given in cm. */
const zigzag = (lens: number[], k: number): P2[] => { const out: P2[] = [[0, 0]]; lens.forEach((n, i) => { const a = ((i % 2 ? 38 : -38) * Math.PI) / 180; const [x, y] = out[i]; out.push([x + Math.cos(a) * n * k, y + Math.sin(a) * n * k]); }); return out; };
const dot = (p: P2, text: string, dx: number, dy: number) => ({ a: p, b: p, text, at: [p[0] + dx, p[1] + dy] as P2 });
/** A point that stands alone: a small cross with its name. */
const cross = ([x, y]: P2, text: string) => [{ a: [x - 5, y - 5] as P2, b: [x + 5, y + 5] as P2, text, at: [x, y - 20] as P2 }, { a: [x - 5, y + 5] as P2, b: [x + 5, y - 5] as P2 }];
const broken = (lens: number[], names: string, label: (n: number, i: number) => string): Pic => {
  const k = Math.min(20, 400 / lens.reduce((a, b) => a + b, 0)); const pts = zigzag(lens, k); const last = pts.length - 1;
  const lines: Fig['lines'] = lens.map((n, i) => { const [a, b] = [pts[i], pts[i + 1]]; return { a, b, text: label(n, i), at: [(a[0] + b[0]) / 2 - 20, (a[1] + b[1]) / 2 + (i % 2 ? 16 : -16)] as P2 }; });
  return { k: 'fig', fig: { pts: [], lines: [...lines, ...pts.map((p, i) => dot(p, names[i], i === 0 ? -14 : i === last ? 14 : 0, i % 2 ? -17 : 17))] } };
};
const brokenLen: Gen = (r, t) => {
  const n = t === 1 ? 2 : t === 2 ? 3 : r.int(2, 3); const lens = range(1, n).map(() => r.int(3, 9)); const s = lens.reduce((a, b) => a + b, 0); const hide = r.int(0, n - 1); const rest = s - lens[hide];
  if (t < 3) return num(r, 'Đường gấp khúc trong hình dài bao nhiêu xăng-ti-mét?', s, `Cộng độ dài các đoạn thẳng: ${lens.join(' + ')} = ${s} cm.`, { unit: 'cm', pic: broken(lens, 'ABCDE', (x) => `${x} cm`), slips: [s - lens[n - 1], s + 1], min: 1 });
  return num(r, `Cả đường gấp khúc dài ${s} cm. Đoạn thẳng còn lại dài bao nhiêu xăng-ti-mét?`, lens[hide], `${n === 2 ? `Đoạn đã biết dài ${rest} cm.` : `Hai đoạn đã biết dài ${lens.filter((_, i) => i !== hide).join(' + ')} = ${rest} cm.`} Đoạn còn lại dài ${s} − ${rest} = ${lens[hide]} cm.`, { unit: 'cm', pic: broken(lens, 'ABCDE', (x, i) => (i === hide ? '? cm' : `${x} cm`)), slips: [rest, s], min: 1 });
};
const pointsOn: Gen = (r, t) => {
  if (t === 1) { const n = r.int(2, 5); const lens = range(1, n).map(() => r.int(3, 6)); const pts = r.yes(); return num(r, `Đường gấp khúc trong hình có mấy ${pts ? 'điểm được đặt tên' : 'đoạn thẳng'}?`, pts ? n + 1 : n, pts ? `Mỗi chữ cái là tên của một điểm. Có ${n + 1} điểm.` : `Mỗi đoạn thẳng nối hai điểm liền nhau. Có ${n} đoạn.`, { pic: broken(lens, 'ABCDEG', () => ''), slips: [n, n + 1, n + 2], min: 1 }); }
  const names = r.mix(['A', 'B', 'C', 'D']); const tilt = r.pick([-0.3, -0.15, 0.15, 0.3]); const y = (x: number) => 80 + (x - 130) * tilt; const xs = [r.int(0, 30), r.int(100, 150), r.int(220, 260)]; const off: P2 = [r.int(50, 200), 0]; off[1] = y(off[0]) + r.pick([-1, 1]) * r.int(50, 70);
  const on = xs.map((x): P2 => [x, y(x)]); const all = [...on, off]; const set = (i: number[]) => i.map((k) => names[k]).sort().join(', ');
  const lines: Fig['lines'] = all.flatMap((p, i) => cross(p, names[i])); if (t === 2) lines.unshift({ a: [on[0][0] - 25, y(on[0][0] - 25)], b: [on[2][0] + 25, y(on[2][0] + 25)] });
  return choose('Ba điểm nào thẳng hàng?', set([0, 1, 2]), r.mix([[0, 1, 3], [0, 2, 3], [1, 2, 3]].map(set)), 'Ba điểm thẳng hàng cùng nằm trên một đường thẳng. Bé đặt thước qua ba điểm để kiểm tra.', { k: 'fig', fig: { pts: [], lines } });
};
const HUE = ['#2f7df6', '#ff8a1f', '#35b64a', '#ff7fc0', '#7a5cf0'];
const FOUR: Shape[] = ['quad', 'trapezoid', 'parallelogram', 'rhombus', 'square', 'rect'];
const NOT4: Shape[] = ['triangle', 'pentagon', 'hexagon', 'circle'];
const findShape: Gen = (r, t) => {
  const pic = (shape: Shape) => ({ id: shape, pic: { k: 'shape', shape, color: r.pick(HUE) } as Pic });
  if (t === 3) { const [a, b] = [r.int(2, 4), r.int(2, 3)]; const items = r.mix<Cell>([...r.mix(FOUR).slice(0, a), ...r.mix(NOT4).slice(0, b)].map((shape) => ({ shape, color: r.pick(HUE) }))); return num(r, 'Có mấy hình tứ giác?', a, `Hình tứ giác có 4 cạnh. Hình vuông và hình chữ nhật cũng là tứ giác. Có ${a} hình.`, { pic: { k: 'row', items }, slips: [a - 1, a + 1, a + b], min: 0 }); }
  const k = r.int(0, 2);
  if (k === 0) return choosePic('Đâu là hình tứ giác?', pic(r.pick(t === 1 ? FOUR.slice(0, 2) : FOUR)), r.mix(NOT4).map(pic), 'Hình tứ giác có 4 cạnh và 4 góc.');
  const s = k === 1 ? 'cylinder' : 'sphere'; return choosePic(`Đâu là khối ${k === 1 ? 'trụ' : 'cầu'}?`, pic(s), r.mix<Shape>(['cylinder', 'sphere', 'cube', 'cuboid', ...(t === 2 ? ['circle' as const, 'oval' as const] : [])].filter((x) => x !== s) as Shape[]).map(pic), k === 1 ? 'Khối trụ giống lon nước: hai đầu là hai hình tròn bằng nhau.' : 'Khối cầu tròn như quả bóng, lăn được về mọi phía.');
};
const SOLID: [string, string, 0 | 1 | 2 | 3][] = [['Cái lon', 'canned-food', 0], ['Quả bóng đá', 'soccer-ball', 1], ['Quả bóng rổ', 'basketball', 1], ['Viên xúc xắc', 'game-die', 2], ['Cuộn giấy', 'roll-of-paper', 0], ['Viên pin', 'battery', 0], ['Quyển sách dày', 'closed-book', 3]];
const SOLIDS = ['Khối trụ', 'Khối cầu', 'Khối lập phương', 'Khối hộp chữ nhật'];
const solid: Gen = (r, t) => {
  if (t === 1) { const [n, icon, s] = r.pick(SOLID); return choose(`${n} có dạng khối gì?`, SOLIDS[s], SOLIDS.filter((_, i) => i !== s), ['Hai đầu là hình tròn bằng nhau, thân tròn đều: đó là khối trụ.', 'Tròn đều về mọi phía: đó là khối cầu.', 'Các mặt đều là hình vuông: đó là khối lập phương.', 'Các mặt là hình chữ nhật: đó là khối hộp chữ nhật.'][s], { k: 'icon', name: icon }); }
  const kinds = r.mix<[Shape, string]>([['cylinder', 'khối trụ'], ['sphere', 'khối cầu'], ['cube', 'khối lập phương']]); const n = t === 2 ? r.int(1, 3) : r.int(2, 4); const m = r.int(1, 3); const items = r.mix<Cell>([...range(1, n).map(() => kinds[0][0]), ...range(1, m).map(() => kinds[1][0]), ...(t === 3 ? [kinds[2][0]] : [])].map((shape) => ({ shape, color: r.pick(HUE) })));
  return num(r, `Có mấy ${kinds[0][1]}?`, n, `Bé chỉ đếm ${kinds[0][1]}. Có ${n} khối.`, { pic: { k: 'row', items }, slips: [m, items.length, n + 1], min: 0 });
};

// ---- 4. Word problems and data
const sums = (r: Rand, t: number): P2 => (t === 1 ? until(() => [r.int(5, 12), r.int(2, 8)] as P2, ([a, b]) => b < a) : until(() => [r.int(15, 36), r.int(4, 18)] as P2, ([a, b]) => b < a && carries(a, b) === 1));
const moreThan: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(CAST); const [a, b] = sums(r, t); const s = a + b;
  if (t < 3) return num(r, `${x} có ${a} ${name}. ${y} có nhiều hơn ${x} ${b} ${name}. Hỏi ${y} có bao nhiêu ${name}?`, s, `${y} có bằng ${x} rồi thêm ${b} nữa: ${a} + ${b} = ${s}.`, { pic: t === 1 ? { k: 'model', rows: [{ name: x, parts: 1, part: String(a) }, { name: y, parts: 1, part: String(a), extra: String(b), text: '?' }] } : undefined, slips: [a - b, s - 10], min: 1 });
  return num(r, `${x} có ${s} ${name}. ${x} có nhiều hơn ${y} ${b} ${name}. Hỏi ${y} có bao nhiêu ${name}?`, a, `${x} nhiều hơn nghĩa là ${y} ít hơn, nên làm phép trừ: ${s} − ${b} = ${a}.`, { slips: [s + b, a + 10], min: 1 });
};
const lessThan: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(CAST); const [a, b] = sums(r, t); const s = a + b;
  if (t < 3) return num(r, `${x} có ${s} ${name}. ${y} có ít hơn ${x} ${b} ${name}. Hỏi ${y} có bao nhiêu ${name}?`, a, `Ít hơn thì làm phép trừ: ${s} − ${b} = ${a}.`, { pic: t === 1 ? { k: 'model', rows: [{ name: x, parts: 1, extra: String(b), text: String(s) }, { name: y, parts: 1, part: '?' }] } : undefined, slips: [s + b, a + 10], min: 1 });
  return num(r, `${x} có ${a} ${name}. ${x} có ít hơn ${y} ${b} ${name}. Hỏi ${y} có bao nhiêu ${name}?`, s, `${x} ít hơn nghĩa là ${y} nhiều hơn, nên làm phép cộng: ${a} + ${b} = ${s}.`, { slips: [a - b, s - 10], min: 1 });
};
const howMany: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(CAST); const [a, b] = sums(r, t); const s = a + b;
  if (t < 3) return num(r, `${x} có ${s} ${name}, ${y} có ${a} ${name}. Hỏi ${x} có nhiều hơn ${y} bao nhiêu ${name}?`, b, `Tìm phần nhiều hơn thì lấy số lớn trừ số bé: ${s} − ${a} = ${b}.`, { pic: t === 1 ? { k: 'model', rows: [{ name: x, parts: 1, extra: '?', text: String(s) }, { name: y, parts: 1, part: String(a) }] } : undefined, slips: [s + a, b + 10], min: 1 });
  return num(r, `${x} có ${s} ${name}, ${y} có ${a} ${name}. Hỏi ${y} cần thêm bao nhiêu ${name} để bằng ${x}?`, b, `${y} còn thiếu phần chênh lệch: ${s} − ${a} = ${b}.`, { slips: [s + a, b + 10], min: 1 });
};
const pickWord: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(CAST); const [a, b] = sums(r, t); const more = r.yes(); const turn = t === 3; const plus = more !== turn;
  const ask = turn ? `${x} có ${a} ${name}. ${x} có ${more ? 'nhiều' : 'ít'} hơn ${y} ${b} ${name}. Muốn biết ${y} có bao nhiêu ${name}, ta làm phép tính nào?` : `${x} có ${a} ${name}. ${y} có ${more ? 'nhiều' : 'ít'} hơn ${x} ${b} ${name}. Muốn biết ${y} có bao nhiêu ${name}, ta làm phép tính nào?`;
  return choose(ask, `${a} ${plus ? '+' : '−'} ${b}`, [`${a} ${plus ? '−' : '+'} ${b}`, `${a} + ${a}`], plus ? `${y} có nhiều hơn ${x} nên lấy ${a} + ${b} = ${a + b}.` : `${y} có ít hơn ${x} nên lấy ${a} − ${b} = ${a - b}.`);
};

const DATA = [{ icon: 'red-apple', verb: 'hái được', name: 'quả táo', who: ['Bim', 'Mơ', 'Đậu', 'Bơ'] }, { icon: 'bone', verb: 'tìm được', name: 'khúc xương', who: ['Tia', 'Bim', 'Cam', 'Đậu'] }, { icon: 'star', verb: 'được thưởng', name: 'ngôi sao', who: ['Mơ', 'Cam', 'Tia', 'Bơ'] }] as const;
const data = (r: Rand, t: number) => {
  const d = r.pick(DATA); const unit = t === 3 ? r.pick([2, 5]) : 1; const n = t === 1 ? 3 : 4;
  const v = r.mix(range(t === 1 ? 1 : 2, t === 1 ? 6 : t === 2 ? 9 : 7)).slice(0, n).map((x) => x * unit); const who = d.who.slice(0, n) as string[];
  return { ...d, unit, who, v, pic: { k: 'chart', type: 'icons', icon: d.icon, unit, items: who.map((name, i) => ({ name, v: v[i] })) } as Pic };
};
const count = (d: { unit: number }, v: number) => (d.unit === 1 ? `Đếm hình trong hàng đó: có ${v}.` : `Mỗi hình thay cho ${d.unit}. Có ${v / d.unit} hình: ${d.unit} × ${v / d.unit} = ${v}.`);
const chartRead: Gen = (r, t) => { const d = data(r, t); const i = r.int(0, d.v.length - 1); return num(r, `${d.who[i]} ${d.verb} bao nhiêu ${d.name}?`, d.v[i], count(d, d.v[i]), { pic: d.pic, slips: [d.v[i] / d.unit, d.v[(i + 1) % d.v.length]], min: 1 }); };
const chartMost: Gen = (r, t) => { const d = data(r, t); const most = r.yes(); const s = most ? Math.max(...d.v) : Math.min(...d.v); const i = d.v.indexOf(s); return choose(`Bạn nào ${d.verb} ${most ? 'nhiều' : 'ít'} ${d.name} nhất?`, d.who[i], d.who.filter((_, k) => k !== i), `Hàng ${most ? 'dài' : 'ngắn'} nhất là của ${d.who[i]}, có ${s} ${d.name}.`, d.pic); };
const chartDiff: Gen = (r, t) => {
  const d = until(() => data(r, t), (x) => borrows(Math.max(...x.v), Math.min(...x.v)) < 2); const [a, b] = [Math.max(...d.v), Math.min(...d.v)];
  if (t === 1) { const s = d.v.reduce((x, y) => x + y, 0); return num(r, `Cả ba bạn ${d.verb} tất cả bao nhiêu ${d.name}?`, s, `Cộng số của ba bạn: ${d.v.join(' + ')} = ${s}.`, { pic: d.pic, slips: [s - d.v[2], s + 1], min: 1 }); }
  return num(r, `Bạn có nhiều nhất hơn bạn có ít nhất bao nhiêu ${d.name}?`, a - b, `Bạn nhiều nhất có ${a}, bạn ít nhất có ${b}: ${a} − ${b} = ${a - b}.`, { pic: d.pic, slips: [(a - b) / d.unit, a, a + b], min: 1 });
};
const chartPaint: Gen = (r, t) => { const d = data(r, t); const i = r.int(0, d.v.length - 1); return { ask: `Bé tô số ô bằng số ${d.name} của ${d.who[i]} nhé!`, pic: d.pic, answer: String(d.v[i]), why: count(d, d.v[i]), make: { k: 'paint', cols: t === 3 ? 10 : 5, rows: t === 3 ? 4 : 2, need: d.v[i] } }; };

const BALL = [['đỏ', '#ef3e4a'], ['xanh', '#2f7df6'], ['vàng', '#ffc928'], ['tím', '#7a5cf0']] as const;
const LUCK = ['chắc chắn', 'có thể', 'không thể'];
const bag = (r: Rand, sets: [string, number][]): Pic => ({ k: 'row', items: r.mix<Cell>(sets.flatMap(([color, n]) => range(1, n).map(() => ({ shape: 'circle' as const, color })))) });
const luck = (ask: string, i: number, why: string, pic?: Pic): Problem => ({ ask, pic, answer: LUCK[i], why, options: LUCK.map((x) => ({ id: x, text: x })) });
const balls: Gen = (r, t) => {
  const [a, b, c] = r.mix(BALL); const i = r.int(0, 2); const n = t === 1 ? r.int(3, 5) : r.int(4, 6); const k = r.int(1, n - 1);
  if (t === 3) { // Two balls at once: with a single other ball, one of this colour must come along.
    const other = i === 0 ? 1 : r.int(2, 3); const mine = i === 2 ? 1 : r.int(2, 3);
    if (i === 2) return luck(`Bé nhắm mắt lấy ra 2 quả bóng. Cả 2 quả đều màu ${a[0]} là chắc chắn, có thể hay không thể?`, 2, `Trong hộp chỉ có 1 quả màu ${a[0]} nên không thể lấy được 2 quả.`, bag(r, [[a[1], 1], [b[1], other]]));
    return luck(`Bé nhắm mắt lấy ra 2 quả bóng. Có ít nhất 1 quả màu ${a[0]} là chắc chắn, có thể hay không thể?`, i, i === 0 ? `Chỉ có 1 quả màu khác, nên trong 2 quả lấy ra luôn có quả màu ${a[0]}.` : `Có thể có quả màu ${a[0]}, nhưng cũng có thể cả 2 quả đều là màu khác.`, bag(r, [[a[1], mine], [b[1], other]]));
  }
  return luck(`Bé nhắm mắt lấy 1 quả bóng. Lấy được quả màu ${a[0]} là chắc chắn, có thể hay không thể?`, i, i === 0 ? `Tất cả các quả đều màu ${a[0]} nên chắc chắn lấy được.` : i === 1 ? `Có quả màu ${a[0]} và có cả màu khác, nên chỉ là có thể.` : `Không có quả nào màu ${a[0]} nên không thể lấy được.`, bag(r, i === 0 ? [[a[1], n]] : i === 1 ? [[a[1], k], [b[1], n - k]] : t === 1 ? [[b[1], n]] : [[b[1], k], [c[1], n - k]]));
};
const whichBag: Gen = (r, t) => {
  const [a, b, c] = r.mix(BALL); const n = t === 1 ? 3 : 4; const k = r.int(1, n - 1); const all = bag(r, [[a[1], n]]); const some = bag(r, [[a[1], k], [b[1], n - k]]); const none = bag(r, [[b[1], k], [c[1], n - k]]);
  const box = (id: string, pic: Pic) => ({ id, pic }); const want = t === 1 ? 0 : t === 2 ? 2 : 1; const list = [box('all', all), box('some', some), box('none', none)];
  return choosePic(want === 0 ? `Hộp nào chắc chắn lấy được bóng màu ${a[0]}?` : want === 2 ? `Hộp nào không thể lấy được bóng màu ${a[0]}?` : `Hộp nào có thể lấy được bóng màu ${a[0]}, nhưng không chắc chắn?`, list[want], list.filter((_, i) => i !== want), want === 0 ? `Hộp chỉ có bóng màu ${a[0]} thì lấy quả nào cũng đúng.` : want === 2 ? `Hộp không có quả nào màu ${a[0]} thì không thể lấy được.` : `Hộp vừa có màu ${a[0]} vừa có màu khác thì có thể được, có thể không.`);
};
const LIFE: [string, 0 | 1 | 2, string, 1 | 2][] = [
  ['Sau Thứ Hai là Thứ Ba.', 0, 'Các ngày trong tuần luôn theo thứ tự đó.', 1], ['Con cá đọc sách.', 2, 'Cá không biết đọc.', 1], ['Ngày mai trời mưa.', 1, 'Trời có thể mưa, có thể không.', 1], ['Mặt trời mọc vào buổi sáng.', 0, 'Sáng nào mặt trời cũng mọc.', 1],
  ['Hòn đá biết bay lên trời.', 2, 'Hòn đá không tự bay được.', 1], ['Chiều nay bé gặp một con mèo.', 1, 'Bé có thể gặp, có thể không gặp.', 1], ['Một tuần có 8 ngày.', 2, 'Một tuần chỉ có 7 ngày.', 1], ['Bé thắng khi chơi oẳn tù tì.', 1, 'Chơi oẳn tù tì có lúc thắng, có lúc thua.', 1],
  ['Gieo một viên xúc xắc được 3 chấm.', 1, 'Xúc xắc có mặt 3 chấm, nhưng cũng có thể ra mặt khác.', 2], ['Gieo một viên xúc xắc được 7 chấm.', 2, 'Xúc xắc chỉ có từ 1 đến 6 chấm.', 2], ['Gieo một viên xúc xắc được ít hơn 7 chấm.', 0, 'Mặt nhiều nhất của xúc xắc là 6 chấm.', 2], ['Tung đồng xu được mặt ngửa.', 1, 'Đồng xu có thể ngửa, có thể sấp.', 2],
  ['Lấy 5 chia cho 5 thì được 1.', 0, 'Phép chia này luôn có kết quả là 1.', 2], ['Hai số có một chữ số cộng lại được 20.', 2, 'Lớn nhất cũng chỉ là 9 + 9 = 18.', 2],
];
const life: Gen = (r, t) => { const [s, i, why] = r.pick(LIFE.filter((x) => (t === 1 ? x[3] === 1 : t === 2 || x[3] === 2))); return luck(`${s} Điều này chắc chắn, có thể hay không thể xảy ra?`, i, why); };

const big = (r: Rand, n: number): P2 => until(() => [r.int(112, 789), r.int(104, 689)] as P2, ([a, b]) => a + b < 1000 && carries(a, b) === n && b % 100 > 9);
const addBig: Gen = (r, t) => {
  const [a, b] = big(r, t === 1 ? 0 : 1); const s = a + b;
  if (t < 3) return num(r, `${a} + ${b} = ?`, s, addWhy(a, b), { pic: { k: 'column', a, b, op: '+' }, slips: t === 1 ? [s + 10, s - 100] : [s - 10, s - 100], min: 1 });
  return num(r, `? − ${b} = ${a}`, s, `Cộng ngược lại: ${a} + ${b} = ${s}.`, { slips: [s - 10, s - 100, Math.abs(a - b)], min: 1 });
};
const subBig: Gen = (r, t) => {
  const [a, b] = until(() => [r.int(251, 989), r.int(112, 789)] as P2, ([x, y]) => x - y > 20 && borrows(x, y) === (t === 1 ? 0 : 1)); const s = a - b;
  if (t < 3) return num(r, `${a} − ${b} = ?`, s, subWhy(a, b), { pic: { k: 'column', a, b, op: '−' }, slips: t === 1 ? [s + 10, s + 100] : [s + 10, s + 100], min: 1 });
  return num(r, `${b} + ? = ${a}`, s, `Tìm số còn thiếu bằng phép trừ: ${a} − ${b} = ${s}.`, { slips: [s + 10, s + 100], min: 1 });
};
const roundBig: Gen = (r, t) => {
  const [a, b] = until(() => [r.int(1, 9), r.int(1, 9)] as P2, ([x, y]) => x + y < 11); const s = a + b;
  if (t === 1) return r.yes() ? num(r, `${a * 100} + ${b * 100} = ?`, s * 100, `${a} trăm thêm ${b} trăm là ${s} trăm, viết là ${f(s * 100)}.`, { slips: [s * 10, s], min: 1 }) : num(r, `${f(s * 100)} − ${a * 100} = ?`, b * 100, `${s} trăm bớt ${a} trăm còn ${b} trăm, viết là ${b * 100}.`, { slips: [b * 10, b], min: 1 });
  if (t === 2) { const [c, d] = [r.int(1, 9) * 10, r.int(1, 9)]; return r.yes() ? num(r, `${a * 100} + ${c} + ${d} = ?`, a * 100 + c + d, `Ghép trăm, chục, đơn vị: ${a * 100} + ${c} + ${d} = ${a * 100 + c + d}.`, { slips: [a * 100 + d * 10 + c / 10, a * 10 + c + d], min: 1 }) : num(r, `${a * 100 + c + d} − ${c} = ?`, a * 100 + d, `Bớt đi cả ${c / 10} chục nên hàng chục còn 0: ${a * 100 + d}.`, { slips: [a * 100 + c, a * 10 + d], min: 1 }); }
  return num(r, `${a * 100} + ? = ${f(s * 100)}`, b * 100, `${s} trăm bớt ${a} trăm còn ${b} trăm. Số cần tìm là ${b * 100}.`, { slips: [(s + a) * 100, b * 10].filter((x) => x <= 1000), min: 1 });
};
const lineBig: Gen = (r, t) => { if (t === 1) { const [a, b] = until(() => [r.int(1, 8), r.int(1, 6)] as P2, ([x, y]) => x + y < 11); return jump(r, { from: 0, step: 100, n: 10, a: a * 100, by: b * 100 }); } const from = r.int(1, 7) * 100; const a = r.int(1, 8) * 10; const b = until(() => r.int(2, 9) * 10, (x) => a + x >= 100); const back = r.yes(); return jump(r, { from, step: 10, n: 20, a: from + (back ? a + b : a), by: b, back, reverse: t === 3 }); };

// ---- 5. Tricks and challenges
const near = (r: Rand, t: number): [number, number, number] => { const k = t === 1 ? 9 : t === 2 ? r.pick([8, 9]) : r.pick([18, 19, 28, 29]); const up = Math.ceil(k / 10) * 10; return [k, up, up - k]; };
const plusNear: Gen = (r, t) => { const [k, up, d] = near(r, t); const a = until(() => r.int(t === 1 ? 3 : 14, t === 1 ? 49 : 98 - up), (x) => (x % 10) + (k % 10) > 9); return num(r, `${a} + ${k} = ?`, a + k, `${k} kém ${up} là ${d} đơn vị. Tính ${a} + ${up} = ${a + up}, rồi bớt phần cộng thừa: ${a + up} − ${d} = ${a + k}.`, { slips: [a + up, a + up + d, a + k - 10], min: 1 }); };
const minusNear: Gen = (r, t) => { const [k, up, d] = near(r, t); const a = until(() => r.int(up + 1, t === 1 ? 50 : 98), (x) => x % 10 < k % 10); return num(r, `${a} − ${k} = ?`, a - k, `${k} kém ${up} là ${d} đơn vị. Tính ${a} − ${up} = ${a - up}, rồi trả lại phần trừ thừa: ${a - up} + ${d} = ${a - k}.`, { slips: [a - up, a - up - d, a - k + 10], min: 0 }); };
const wayTo: Gen = (r, t) => { const [k, up, d] = near(r, t); const plus = t === 1 || r.yes(); const a = r.int(up + 12, 65); const [s, o] = plus ? ['+', '−'] : ['−', '+']; return choose(`Muốn tính nhanh ${a} ${s} ${k}, bé chọn cách nào?`, `${a} ${s} ${up} ${o} ${d}`, [`${a} ${s} ${up} ${s} ${d}`, `${a} ${s} ${up}`, `${a} ${o} ${up} ${s} ${d}`], plus ? `${k} kém ${up} đúng ${d} đơn vị. Cộng ${up} là cộng thừa ${d}, nên phải bớt ${d}.` : `${k} kém ${up} đúng ${d} đơn vị. Trừ ${up} là trừ thừa ${d}, nên phải thêm lại ${d}.`); };
const groupTen: Gen = (r, t) => {
  const x = r.int(1, 9); const y = until(() => r.int(1, 9), (v) => v !== 10 - x && v !== x); const k = t === 1 ? 0 : r.int(1, t === 2 ? 5 : 3) * 10; const z = 10 - x;
  if (t < 3) return num(r, `${k + x} + ${y} + ${z} = ?`, k + 10 + y, `Ghép ${k + x} với ${z} trước: ${k + x} + ${z} = ${k + 10}, rồi ${k + 10} + ${y} = ${k + 10 + y}.`, { slips: [k + y, k + 10 + y - 1], min: 1 });
  const j = r.int(1, 3) * 10; const w = 10 - y; return num(r, `${k + x} + ${j + y} + ${z} + ${w} = ?`, k + j + 20, `${k + x} + ${z} = ${k + 10} và ${j + y} + ${w} = ${j + 10}. Rồi ${k + 10} + ${j + 10} = ${k + j + 20}.`, { slips: [k + j + 10, k + j + 30], min: 1 });
};
const lineNear: Gen = (r, t) => { const from = r.int(1, 7) * 10; const back = t === 2 || (t === 3 && r.yes()); const d = t === 1 ? 1 : r.int(1, 2); const k = 10 - d; const a = back ? from + 10 + r.int(1, k - 1) : from + r.int(d + 1, 9); const end = back ? a - k : a + k; const [p, q] = back ? ['−', '+'] : ['+', '−']; const mid = back ? a - 10 : a + 10;
  return { ask: t === 3 ? `Cún đứng ở số ${a}. Bé giúp cún ${back ? 'bớt' : 'thêm'} ${k} đơn vị: nhảy 10 đơn vị rồi sửa lại cho đúng nhé!` : `Cún đứng ở số ${a}, nhảy ${back ? 'lùi' : 'lên'} 10 đơn vị rồi nhảy ${back ? 'lên' : 'lùi'} ${d} đơn vị. Cún đến số nào?`, answer: String(end), why: `${a} ${p} 10 = ${mid}, rồi ${mid} ${q} ${d} = ${end}. Vì ${k} kém 10 là ${d} đơn vị.`, make: { k: 'line', from, to: from + 20, step: 1, at: end, start: a } }; };

const rowOf = (list: number[], hole: number): Pic => ({ k: 'row', items: list.map((n, i): Cell => (i === hole ? '?' : { text: String(n) })) });
const steady: Gen = (r, t) => {
  const d = t === 1 ? r.pick([2, 5, 10]) : t === 2 ? r.pick([3, 4, 100, 5]) : r.pick([-3, -4, -5, -10, -100]); const len = 5; const a = d === 100 ? r.int(1, 5) * 100 + r.int(0, 9) * 10 : d === -100 ? r.int(5, 9) * 100 + r.int(0, 9) * 10 : d > 0 ? r.int(1, 40) : r.int(-d * 5, 95); const list = range(0, len - 1).map((i) => a + i * d); const hole = t === 1 ? 4 : r.int(1, 4);
  return num(r, 'Số nào điền vào ô trống?', list[hole], `Mỗi số ${d > 0 ? 'hơn' : 'kém'} số trước ${Math.abs(d)} đơn vị: ${list[hole - 1]} ${d > 0 ? '+' : '−'} ${Math.abs(d)} = ${list[hole]}.`, { pic: rowOf(list, hole), slips: [list[hole] + 1, list[hole - 1] + (d > 0 ? 1 : -1)], min: 0 });
};
const special: Gen = (r, t) => {
  if (t === 1) { const a = r.int(1, 15); const list = [a, a + 1, a + 3, a + 6, a + 10]; return num(r, 'Khoảng cách giữa các số tăng dần. Số cuối là số nào?', list[4], `Lần lượt cộng 1, cộng 2, cộng 3, rồi cộng 4: ${list[3]} + 4 = ${list[4]}.`, { pic: rowOf(list, 4), slips: [list[3] + 3, list[3] + 1], min: 1 }); }
  if (t === 2) { const a = r.int(1, 9); const d = r.pick([1, 2]); const b = r.int(2, 5) * 10; const s = r.pick([5, 10]); const list = [a, b, a + d, b + s, a + 2 * d, b + 2 * s]; const hole = r.int(4, 5); return num(r, 'Hai dãy số đan xen nhau. Số nào điền vào ô trống?', list[hole], `Cách một số lại nhìn một số: ${hole === 4 ? `${a}, ${a + d}` : `${b}, ${b + s}`}. Mỗi lần thêm ${hole === 4 ? d : s}, nên số cần tìm là ${list[hole]}.`, { pic: rowOf(list, hole), slips: [list[hole - 1] + 1, list[hole] + 1, list[9 - hole]], min: 1 }); }
  const a = r.int(1, 6); const b = r.int(1, 6); const list = [a, b, a + b, a + 2 * b, 2 * a + 3 * b]; return num(r, 'Từ số thứ ba, mỗi số bằng tổng hai số đứng ngay trước. Số cuối là số nào?', list[4], `Cộng hai số đứng ngay trước: ${list[2]} + ${list[3]} = ${list[4]}.`, { pic: rowOf(list, 4), slips: [list[3] + b, list[3] + 1], min: 1 });
};
const pattern: Gen = (r, t) => {
  const cols = r.mix(BALL); const base = r.pick(t === 1 ? [[0, 1], [0, 0, 1]] : [[0, 1, 2], [0, 0, 1], [0, 1, 1]]); const show = t === 1 ? 6 : 7; const n = t === 1 ? show + 1 : t === 2 ? show + r.int(2, 3) : show + r.int(4, 8); const c = cols[base[(n - 1) % base.length]];
  const items = range(0, show - 1).map((i): Cell => ({ shape: 'circle', color: cols[base[i % base.length]][1] })); const left = n % base.length;
  return choose(`Các quả bóng xếp theo quy luật. Quả thứ ${n} có màu gì?`, c[0], cols.filter((x) => x !== c && (t > 1 || cols.indexOf(x) < 3)).map((x) => x[0]), `Cứ ${base.length} quả thì lặp lại. Quả thứ ${n} giống quả ${['đầu tiên', 'thứ hai', 'thứ ba'][(left || base.length) - 1]}: màu ${c[0]}.`, { k: 'row', items });
};
const buildRow: Gen = (r, t) => { const d = t === 1 ? r.pick([2, 5, 10]) : r.pick([3, 4, 5, 20]); const a = r.int(1, 20); const n = t === 1 ? 4 : 5; const list = range(0, n - 1).map((i) => a + i * d); const down = t === 3; if (down) list.reverse(); return { ask: `Bé xếp thành dãy số, mỗi số ${down ? 'kém' : 'hơn'} số trước ${d} đơn vị nhé!`, answer: list.join(' '), why: `Bắt đầu từ ${list[0]}, mỗi lần ${down ? 'bớt' : 'thêm'} ${d} đơn vị.`, make: { k: 'order', items: list.map(String), answer: list.map(String) } }; };

const system = (n: number, one: string) => `${n} hình gồm 1 phần${range(2, n).map((i) => `, ${n - i + 1} hình gồm ${i} phần`).join('')}: ${range(1, n).reverse().join(' + ')} = ${(n * (n + 1)) / 2} ${one}.`;
/** Cuts at uneven places, so that the drawings differ while the counting stays the same. */
const cuts = (r: Rand, n: number) => { const w = range(1, n).map(() => r.int(45, 75)); return range(0, n).map((i) => w.slice(0, i).reduce((a, b) => a + b, 0)); };
const segments: Gen = (r, t) => {
  const n = t === 1 ? r.int(2, 3) : t === 2 ? r.int(3, 4) : 5; const x = cuts(r, n); const s = (n * (n + 1)) / 2; const y = (v: number) => v * r0; const r0 = r.pick([0, 0.15, -0.15]);
  const lines: Fig['lines'] = [{ a: [0, 0], b: [x[n], y(x[n])] }, ...x.map((v, i) => ({ a: [v, y(v) - 7] as P2, b: [v, y(v) + 7] as P2, text: 'ABCDEG'[i], at: [v, y(v) + 22] as P2 }))];
  return num(r, 'Có tất cả bao nhiêu đoạn thẳng?', s, `${n} đoạn ngắn${range(2, n).map((i) => `, ${n - i + 1} đoạn gồm ${i} đoạn ngắn`).join('')}: ${range(1, n).reverse().join(' + ')} = ${s} đoạn.`, { pic: { k: 'fig', fig: { pts: [], lines } }, slips: [n, n + 1, s - 1], min: 1 });
};
const triangles: Gen = (r, t) => {
  const n = t === 1 ? r.int(2, 3) : t === 2 ? r.int(3, 4) : r.int(2, 3); const x = cuts(r, n); const w = x[n]; const top: P2 = [w * r.pick([0.35, 0.5, 0.65]), 0]; const h = 125; const s = (n * (n + 1)) / 2;
  const lines: Fig['lines'] = x.slice(1, -1).map((v) => ({ a: top, b: [v, h] })); const fig: Fig = { pts: [top, [w, h], [0, h]], lines };
  if (t < 3) return num(r, 'Có tất cả bao nhiêu hình tam giác?', s, system(n, 'hình tam giác'), { pic: { k: 'fig', fig }, slips: [n, n + 1, s - 1], min: 1 });
  const m = 0.55; lines.push({ a: [top[0] * (1 - m), h * m], b: [top[0] + (w - top[0]) * m, h * m] });
  return num(r, 'Có tất cả bao nhiêu hình tam giác?', 2 * s, `Đếm hình có đáy ở vạch dưới: ${s} hình. Đếm hình có đáy ở vạch giữa: ${s} hình. ${s} + ${s} = ${2 * s}.`, { pic: { k: 'fig', fig }, slips: [s, 2 * n, 2 * s - 1], min: 1 });
};
const rectangles: Gen = (r, t) => {
  if (t === 3) { const x = cuts(r, r.int(2, 3)); const y = cuts(r, 2); const n = x.length - 1; const s = (n * (n + 1)) / 2; const [w, h] = [x[n], y[2]]; return num(r, 'Có tất cả bao nhiêu hình chữ nhật, kể cả hình vuông?', 3 * s, `Hàng trên có ${s} hình, hàng dưới có ${s} hình, ghép cả hai hàng có ${s} hình: ${s} + ${s} + ${s} = ${3 * s}.`, { pic: { k: 'fig', fig: { pts: [[0, 0], [w, 0], [w, h], [0, h]], lines: [...x.slice(1, -1).map((v) => ({ a: [v, 0] as P2, b: [v, h] as P2 })), { a: [0, y[1]], b: [w, y[1]] }] } }, slips: [2 * n, 2 * s, 3 * s - 1], min: 1 }); }
  const n = t === 1 ? r.int(2, 3) : r.int(3, 4); const x = cuts(r, n); const w = x[n]; const s = (n * (n + 1)) / 2; const tall = r.yes(0.4); const p = (a: number, b: number): P2 => (tall ? [b, a] : [a, b]); const h = r.int(60, 85); const lean = r.yes() ? 0 : 22;
  const pts: P2[] = lean ? [p(-lean, 0), p(w + lean, 0), p(w, h), p(0, h)] : [p(0, 0), p(w, 0), p(w, h), p(0, h)];
  return num(r, lean ? 'Có tất cả bao nhiêu hình tứ giác?' : 'Có tất cả bao nhiêu hình chữ nhật, kể cả hình vuông?', s, system(n, lean ? 'hình tứ giác' : 'hình chữ nhật'), { pic: { k: 'fig', fig: { pts, lines: x.slice(1, -1).map((v) => ({ a: p(v, 0), b: p(v, h) })) } }, slips: [n, n + 1, s - 1], min: 1 });
};
const squares: Gen = (r, t) => {
  const [c, w] = t === 1 ? [2, 2] : t === 2 ? r.pick<P2>([[3, 2], [2, 3], [4, 2], [2, 4]]) : r.pick<P2>([[3, 3], [4, 3], [3, 4]]); if (t === 1) return rectangles(r, 1);
  const sizes = range(1, Math.min(c, w)).map((k) => (c - k + 1) * (w - k + 1)); const s = sizes.reduce((a, b) => a + b, 0);
  return num(r, 'Có tất cả bao nhiêu hình vuông?', s, `Đếm theo cỡ: ${sizes.map((n, i) => `${n} hình cạnh ${i + 1} ô`).join(', ')}. ${sizes.join(' + ')} = ${s}.`, { pic: { k: 'grid', cols: c, rows: w }, slips: [c * w, c * w + 1, s - 1], min: 1 });
};

const secret: Gen = (r, t) => {
  if (t === 1) { const [a, b] = pair20(r); return r.yes() ? num(r, `Cún nghĩ một số. Số đó cộng ${b} thì được ${a + b}. Cún nghĩ số nào?`, a, `Làm ngược lại: ${a + b} − ${b} = ${a}.`, { slips: [a + 2 * b, a + 1], min: 1 }) : num(r, `Cún nghĩ một số. Số đó trừ ${b} thì được ${a}. Cún nghĩ số nào?`, a + b, `Làm ngược lại: ${a} + ${b} = ${a + b}.`, { slips: [Math.abs(a - b), a + b - 1], min: 1 }); }
  if (t === 2) { const [a, b] = pair20(r); const c = r.int(2, 9); const e = a + b - c; return num(r, `Cún nghĩ một số. Số đó cộng ${b}, rồi trừ ${c} thì được ${e}. Cún nghĩ số nào?`, a, `Làm ngược lại từ cuối: ${e} + ${c} = ${a + b}, rồi ${a + b} − ${b} = ${a}.`, { slips: [e, a + 1, e + b], min: 1 }); }
  const d = r.pick([2, 5]); const q = r.int(2, 9); const c = until(() => r.int(1, 9), (x) => carries(d * q, x) < 2); return num(r, `Cún nghĩ một số. Lấy ${d} nhân với số đó, rồi cộng ${c} thì được ${d * q + c}. Cún nghĩ số nào?`, q, `Làm ngược lại từ cuối: ${d * q + c} − ${c} = ${d * q}, rồi ${d * q} : ${d} = ${q}.`, { slips: [d * q, q + 1, q - 1], min: 1 });
};
const digits: Gen = (r, t) => {
  const [a, b] = [r.int(1, 9), r.int(0, 9)]; const n = a * 10 + b;
  if (t === 1) return num(r, `Số có hai chữ số, hàng chục là ${a}, hàng đơn vị là ${b}. Đó là số nào?`, n, `${a} chục và ${b} đơn vị là ${n}.`, { slips: [b * 10 + a, a + b], min: 1 });
  if (t === 2) return num(r, `Số có hai chữ số, chữ số hàng chục là ${a}. Tổng hai chữ số là ${a + b}. Đó là số nào?`, n, `Chữ số hàng đơn vị là ${a + b} − ${a} = ${b}. Số đó là ${n}.`, { slips: [b * 10 + a, a * 10 + Math.min(9, a + b)].filter((x) => x > 9), min: 1 });
  const [x, y] = until(() => [r.int(2, 12), r.int(1, 7)] as P2, ([p, q]) => p + q < 19 && p !== q); return choose(`Hai số có tổng là ${2 * x + y}, số lớn hơn số bé ${y} đơn vị. Đó là hai số nào?`, `${x + y} và ${x}`, [`${x + y + 1} và ${x - 1}`, `${x + y} và ${y}`, `${x + y + 1} và ${x + 1}`].filter((w) => w !== `${x + y} và ${x}`), `Thử lại cả hai điều: ${x + y} + ${x} = ${2 * x + y} và ${x + y} − ${x} = ${y}.`);
};
const makeNumber: Gen = (r, t) => {
  const ds = until(() => r.mix(range(t === 3 ? 0 : 1, 9)).slice(0, 3), (x) => t < 3 || x.includes(0)).sort((a, b) => a - b); const most = t === 1; const list = most ? [...ds].reverse() : ds[0] === 0 ? [ds[1], 0, ds[2]] : ds;
  return { ask: `Bé xếp ba chữ số thành số có ba chữ số ${most ? 'lớn' : 'bé'} nhất nhé!`, answer: list.join(' '), why: ds[0] === 0 && !most ? `Số 0 không đứng đầu được. Đặt ${list[0]} ở hàng trăm, rồi đến 0. Số đó là ${list.join('')}.` : `Đặt chữ số ${most ? 'lớn' : 'bé'} nhất ở hàng trăm, rồi đến hàng chục. Số đó là ${list.join('')}.`, make: { k: 'order', items: list.map(String), answer: list.map(String) } };
};
const FRUIT = [['Quả táo', 'red-apple'], ['Quả chuối', 'banana'], ['Quả dâu', 'strawberry'], ['Quả lê', 'pear']] as const;
const eq = (a: string, b: string, s: number): Pic => ({ k: 'row', items: [{ icon: a }, { text: '+' }, { icon: b }, { text: `= ${s}` }] });
const balance: Gen = (r, t) => {
  const [[, x], [name, y]] = r.mix(FRUIT); const a = r.int(2, 9); const b = until(() => r.int(2, 9), (v) => v !== a);
  if (t === 1) { const c = r.int(2, 9); return num(r, 'Cân thăng bằng. Số nào thay cho dấu hỏi?', a, `Hai bên bằng nhau nên lấy ${a + c} − ${c} = ${a}.`, { pic: { k: 'scale', left: `? + ${c}`, right: String(a + c), tilt: 0 }, slips: [a + c, a + 1], min: 1 }); }
  const pic: Pic = { k: 'two', stack: true, a: eq(x, x, 2 * a), b: eq(x, y, a + b) }; const why = `Hai quả giống nhau là ${2 * a}, vậy mỗi quả là ${2 * a} : 2 = ${a}. Quả kia là ${a + b} − ${a} = ${b}.`;
  if (t === 2) return num(r, `Mỗi loại quả là một số. ${name} là số nào?`, b, why, { pic, slips: [a, a + b, b + 1], min: 1 });
  return num(r, `Mỗi loại quả là một số. Hai ${name.toLowerCase()} cộng lại được bao nhiêu?`, 2 * b, `${why} ${b} + ${b} = ${2 * b}.`, { pic, slips: [b, 2 * a, a + b], min: 1 });
};

export const GRADE2: MathCourse = { id: 3, name: 'Có nhớ, nhân và chia', age: 'Lớp 2', icon: 'multiply', scene: 2, chapters: [
  { name: 'Có nhớ', stations: [
    { id: 'm3-add20', title: 'Cộng qua 10', sub: '8 + 5 = ?', icon: 'plus', story: 'Tia chất vòi nước lên xe, mỗi khoang chỉ chứa 10 vòi. Bé giúp Tia cộng qua 10 nhé!', rescued: 'Xe đủ vòi nước, đám cháy đã tắt!', gens: [add20, line20, hole20, pick20], pairs: (r) => r.mix(range(11, 18)).map((s): [string, string] => { const a = r.int(s - 9, 9); return [`${a} + ${s - a}`, `${s}`]; }), cards: [
      { title: 'Làm cho tròn 10', body: 'Tính 8 + 5: số 8 cần thêm 2 để tròn 10. Tách 5 thành 2 và 3. Ta có 8 + 2 = 10, rồi 10 + 3 = 13.', pic: { k: 'frame', n: 8, more: 5 } },
      { title: 'Nhảy qua số 10', body: 'Trên tia số, từ 9 nhảy 1 bước là đến 10, rồi nhảy 3 bước nữa là đến 13. Vậy 9 + 4 = 13.', pic: { k: 'line', from: 5, to: 15, step: 1, hops: [[9, 10], [10, 13]] }, gen: 1 },
      { title: 'Tách số bé', body: 'Tính 4 + 9: đổi thành 9 + 4. Số 9 chỉ cần thêm 1 là tròn 10, còn lại 3. Vậy 4 + 9 = 13.', trick: true, because: { body: 'Đếm 4 chấm trước hay 9 chấm trước thì vẫn là ngần ấy chấm. Khung có 9 chấm chỉ còn 1 ô trống, nên lấy 1 chấm từ số 4 là khung đầy.', pic: { k: 'frame', n: 9, more: 4 } }, pic: { k: 'big', text: '4 + 9 = 9 + 4' }, gen: 0 }] },
    { id: 'm3-sub20', title: 'Trừ qua 10', sub: '13 − 5 = ?', icon: 'minus', story: 'Trực thăng của Mơ chở quà, mỗi chuyến phát đi vài hộp. Bé tính giúp Mơ còn mấy hộp nhé!', rescued: 'Quà đã đến tay các bạn nhỏ!', gens: [sub20, lineSub20, holeSub20, pickSub20], pairs: (r) => r.mix(range(2, 9)).map((d): [string, string] => { const b = r.int(11 - d, 9); return [`${d + b} − ${b}`, `${d}`]; }), cards: [
      { title: 'Trừ về 10 trước', body: 'Tính 13 − 5: tách 5 thành 3 và 2. Ta có 13 − 3 = 10, rồi 10 − 2 = 8.', pic: { k: 'line', from: 5, to: 15, step: 1, hops: [[13, 10], [10, 8]] } },
      { title: 'Nghĩ đến phép cộng', body: 'Tính 12 − 9: từ 9 thêm mấy để được 12? Thêm 3. Vậy 12 − 9 = 3.', trick: true, because: { body: 'Số 12 gồm hai phần: phần 9 và phần còn lại. Lấy phần 9 đi thì còn phần kia, mà phần kia chính là số phải thêm vào 9 để đủ 12.', pic: { k: 'frame', n: 9, more: 3 } }, pic: { k: 'model', rows: [{ name: '', parts: 1, part: '9', extra: '?', text: '12' }] }, gen: 2 }] },
    { id: 'm3-add100', title: 'Cộng có nhớ', sub: '37 + 25 = ?', icon: 'brick', story: 'Đậu gom gạch từ hai xe về xây cầu. Bé cộng giúp Đậu, đừng quên số nhớ nhé!', rescued: 'Đủ gạch rồi, cây cầu đã xây xong!', gens: [add100, round100, line100, order100], pairs: facts((r, t) => { const [a, b] = pair100(r, t === 1); return [`${a} + ${b}`, a + b]; }), cards: [
      { title: 'Đủ 10 thì nhớ 1', body: 'Đơn vị: 7 + 5 = 12, viết 2 nhớ 1. Chục: 3 + 2 = 5, thêm 1 là 6. Vậy 37 + 25 = 62.', pic: { k: 'column', a: 37, b: 25, op: '+', result: '62' } },
      { title: 'Vì sao phải nhớ?', body: '10 đơn vị rời đổi được 1 chục. Chục mới này sang đứng cùng các chục khác, nên hàng chục thêm 1.', pic: { k: 'two', a: { k: 'frame', n: 10 }, b: { k: 'blocks', n: 10 }, la: '10 đơn vị', lb: '1 chục' }, gen: 1 },
      { title: 'Đoán trước để kiểm tra', body: 'Tính 28 + 35: 2 chục và 3 chục là 50, còn 8 + 5 lớn hơn 10. Tổng phải lớn hơn 60. Nếu ra 53 là bé đã quên nhớ.', trick: true, because: { body: '2 thanh và 3 thanh là 5 thanh. Các ô lẻ gộp lại còn đủ thêm 1 thanh nữa, nên phải có ít nhất 6 chục.', pic: { k: 'two', a: { k: 'blocks', n: 28 }, b: { k: 'blocks', n: 35 }, la: '28', lb: '35' } }, pic: { k: 'column', a: 28, b: 35, op: '+', result: '63' }, gen: 0 }] },
    { id: 'm3-sub100', title: 'Trừ có nhớ', sub: '52 − 27 = ?', icon: 'scissors', story: 'Cam cắt dây phao cho vừa thuyền cứu hộ. Bé tính xem dây còn lại dài bao nhiêu nhé!', rescued: 'Dây phao vừa khít, chú mèo con đã lên bờ!', gens: [sub100, roundSub, lineSub100, orderSub100], pairs: facts((r, t) => { const [a, b] = from100(r, t === 1); return [`${a} − ${b}`, a - b]; }), cards: [
      { title: 'Mượn 1 chục', body: '2 không trừ được 7, ta lấy 12 − 7 = 5, viết 5 nhớ 1. Chục: 2 thêm 1 là 3, rồi 5 − 3 = 2. Vậy 52 − 27 = 25.', pic: { k: 'column', a: 52, b: 27, op: '−', result: '25' } },
      { title: 'Cộng để thử lại', body: 'Tính 52 − 27 = 25. Thử lại: 25 + 27 = 52. Ra đúng số ban đầu là bé đã tính đúng.', trick: true, because: { body: 'Cả thanh dài 52, cắt đi 27 thì còn 25. Nối hai đoạn 25 và 27 lại thì phải dài đúng 52 như lúc đầu.', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '25', extra: '27', text: '52' }] } }, pic: { k: 'column', a: 25, b: 27, op: '+', result: '52' }, gen: 0 }] }] },
  { name: 'Nhân và chia', stations: [
    { id: 'm3-times', title: 'Phép nhân', sub: '3 + 3 + 3 = 3 × 3', icon: 'multiply', story: 'Bơ xếp quả vào các đĩa cho thú rừng, đĩa nào cũng nhiều như nhau. Bé tìm cách đếm nhanh nhé!', rescued: 'Thú rừng no bụng, cảm ơn bé!', gens: [groupTimes, sumTimes, paintTimes, nextTimes], pairs: (r, t) => r.mix(range(2, 5).flatMap((e) => range(2, t === 1 ? 3 : 4).map((g): [string, string] => [again(e, g), `${e} × ${g}`]))), cards: [
      { title: 'Các nhóm bằng nhau', body: 'Có 4 đĩa, mỗi đĩa 3 quả táo. Ta có 3 + 3 + 3 + 3 = 12. Số 3 được lấy 4 lần, viết gọn là 3 × 4 = 12.', pic: { k: 'groups', icon: 'red-apple', groups: 4, each: 3 } },
      { title: 'Đọc phép nhân', body: 'Trong 5 × 2, số 5 là số ở mỗi nhóm, số 2 là số nhóm. 5 × 2 = 5 + 5 = 10.', pic: { k: 'groups', icon: 'cookie', groups: 2, each: 5 }, gen: 1 },
      { title: 'Thêm một nhóm nữa', body: 'Biết 4 × 3 = 12 thì tính nhanh được 4 × 4: lấy 12 + 4 = 16.', trick: true, because: { body: '4 × 3 là 3 hàng, mỗi hàng 4 ô, đã tô màu 12 ô. 4 × 4 chỉ có thêm đúng 1 hàng 4 ô nữa, nên chỉ cần cộng thêm 4.', pic: { k: 'grid', cols: 4, rows: 4, on: range(0, 11).map((i): P2 => [i % 4, Math.floor(i / 4)]) } }, pic: { k: 'groups', icon: 'candy', groups: 4, each: 4 }, gen: 3 }] },
    { id: 'm3-table25', title: 'Bảng nhân 2 và 5', sub: '5 × 6 = ?', icon: 'high-voltage', story: 'Tên lửa cứu hộ chỉ bay khi có đủ năng lượng. Bé đọc bảng nhân để nạp năng lượng nhé!', rescued: 'Tên lửa đã bay đến nơi cần giúp!', gens: [table, skip, inTable, timesWord], pairs: facts((r) => { const e = r.pick([2, 5]); const g = r.int(1, 10); return [`${e} × ${g}`, e * g]; }), cards: [
      { title: 'Bảng nhân 2', body: 'Đếm thêm 2: 2, 4, 6, 8, 10. Lấy 2 nhân với một số là cộng số đó hai lần: 2 × 7 = 7 + 7 = 14.', pic: { k: 'line', from: 0, to: 20, step: 2, hops: [[0, 2], [2, 4], [4, 6], [6, 8], [8, 10]] } },
      { title: 'Bảng nhân 5', body: 'Đếm thêm 5: 5, 10, 15, 20, 25. Kết quả luôn có tận cùng là 0 hoặc 5.', pic: { k: 'line', from: 0, to: 50, step: 5, hops: [[0, 5], [5, 10], [10, 15], [15, 20], [20, 25]] }, gen: 1 },
      { title: 'Hai lần 5 là 10', body: 'Tính 5 × 8: 8 lần 5 ghép được 4 đôi, mỗi đôi là 10. Vậy 5 × 8 = 40.', trick: true, because: { body: 'Hai nhóm 5 dồn lại thành một nhóm 10. 8 nhóm 5 thành 4 nhóm 10, số bánh không đổi, mà 4 chục là 40.', pic: { k: 'groups', icon: 'cookie', groups: 4, each: 10 } }, pic: { k: 'groups', icon: 'cookie', groups: 8, each: 5 }, gen: 0 }] },
    { id: 'm3-divide', title: 'Chia cho 2 và 5', sub: '10 : 2 = ?', icon: 'divide', story: 'Bim có một túi kẹo và muốn chia đều cho các bạn. Bé giúp Bim chia thật công bằng nhé!', rescued: 'Bạn nào cũng có phần bằng nhau!', gens: [share, shareHand, divide, family], pairs: facts((r) => { const d = r.pick([2, 5]); const q = r.int(1, 10); return [`${d * q} : ${d}`, q]; }), cards: [
      { title: 'Chia đều', body: 'Có 10 cái kẹo, chia đều cho 2 bạn. Mỗi bạn được 5 cái. Ta viết 10 : 2 = 5.', pic: { k: 'groups', icon: 'candy', groups: 2, each: 5 } },
      { title: 'Chia theo nhóm', body: 'Có 15 quả táo, xếp mỗi đĩa 5 quả thì được 3 đĩa. Ta cũng viết 15 : 5 = 3.', pic: { k: 'groups', icon: 'red-apple', groups: 3, each: 5 }, gen: 0 },
      { title: 'Nhớ bảng nhân để chia', body: 'Tính 35 : 5: hỏi 5 nhân mấy bằng 35? Ta có 5 × 7 = 35 nên 35 : 5 = 7.', trick: true, because: { body: '35 ô xếp thành các hàng 5 ô thì được 7 hàng. Đếm theo hàng là 5 × 7 = 35, chia ra từng hàng là 35 : 5 = 7. Vẫn là một hình.', pic: { k: 'grid', cols: 5, rows: 7, w: '5', h: '7' } }, pic: { k: 'big', text: '5 × ? = 35' }, gen: 2 }] },
    { id: 'm3-n1000', title: 'Các số đến 1000', sub: 'Trăm, chục, đơn vị', icon: 'input-numbers', story: 'Kho đồ cứu hộ có hàng trăm chiếc hộp đánh số. Bé tìm đúng số hộp giúp Đậu nhé!', rescued: 'Tìm thấy hộp dụng cụ rồi! Đậu sửa xe được ngay!', gens: [read1000, digit1000, cmp1000, find1000, sort1000], cards: [
      { title: 'Trăm, chục, đơn vị', body: '10 chục là 1 trăm. Hình có 2 trăm, 4 chục và 3 đơn vị, là số 243.', pic: { k: 'blocks', n: 243 } },
      { title: 'Số 0 giữ chỗ', body: '3 trăm và 5 đơn vị viết là 305. Không có chục nào thì viết 0 ở hàng chục, nếu quên sẽ thành số 35.', pic: { k: 'blocks', n: 305 }, gen: 0 },
      { title: 'So từ hàng trăm', body: 'So sánh 412 và 398: nhìn hàng trăm trước, 4 lớn hơn 3 nên 412 > 398.', trick: true, because: { body: '398 chưa đủ 4 trăm. 9 chục và 8 đơn vị gộp lại vẫn chưa được 1 trăm, nên không bù được 1 trăm bị thiếu.', pic: { k: 'two', a: { k: 'blocks', n: 412 }, b: { k: 'blocks', n: 398 }, la: '412', lb: '398' } }, pic: { k: 'big', text: '412 > 398' }, gen: 2 }] }] },
  { name: 'Đo lường và hình', stations: [
    { id: 'm3-length', title: 'Từ xăng-ti-mét đến ki-lô-mét', sub: 'cm, dm, m, km', icon: 'straight-ruler', story: 'Đường đến ngôi làng gặp nạn dài lắm. Bé giúp đội đo đường để đến kịp nhé!', rescued: 'Cả đội đến nơi thật đúng lúc!', gens: [conv, guess, lenCalc, lenOrder, roadWord], cards: [
      { title: 'Đề-xi-mét và mét', body: '1 dm = 10 cm. 1 m = 10 dm = 100 cm. Một bước chân dài của người lớn khoảng 1 m.', pic: { k: 'model', rows: [{ name: '1 m', parts: 10, text: '10 dm' }] } },
      { title: 'Ki-lô-mét', body: `Đường dài thì đo bằng ki-lô-mét. 1 km = ${f(1000)} m.`, pic: { k: 'road', from: 'Trạm', to: 'Làng', label: '1 km', icon: 'fire-engine' }, gen: 1 },
      { title: 'Đổi rồi mới tính', body: 'Tính 3 dm + 4 cm: đổi 3 dm = 30 cm rồi cộng, được 34 cm.', trick: true, because: { body: '1 dm dài bằng 10 cm, nên không thể đếm 1 dm và 1 cm như nhau. Lấy 3 + 4 = 7 thì 7 không phải dm, cũng không phải cm.', pic: { k: 'model', rows: [{ name: '1 dm', parts: 10, text: '10 cm' }, { name: '1 cm', parts: 1 }] } }, pic: { k: 'big', text: '3 dm + 4 cm' }, gen: 2 }] },
    { id: 'm3-weight', title: 'Ki-lô-gam và lít', sub: 'Nặng mấy kg?', icon: 'balance-scale', story: 'Thuyền của Cam không chở được đồ quá nặng. Bé cân đồ và đong nước giúp Cam nhé!', rescued: 'Thuyền chở vừa đủ, ra khơi an toàn!', gens: [weigh, heavier, litre, kgCalc], cards: [
      { title: 'Cân thăng bằng', body: 'Hai bên ngang nhau thì nặng bằng nhau. Quả dưa hấu nặng bằng 3 kg và 2 kg, vậy dưa nặng 5 kg.', pic: { k: 'scale', left: '', li: 'watermelon', right: '3 + 2 kg', tilt: 0 } },
      { title: 'Đong bằng lít', body: 'Nước, sữa, dầu được đong bằng lít. Can 5 l đổ thêm 3 l thì được 5 l + 3 l = 8 l.', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '5 l', extra: '3 l', text: '8 l' }] }, gen: 2 },
      { title: 'Bớt đều hai bên', body: 'Dưa và 2 kg nặng bằng 7 kg. Bớt 2 kg ở cả hai bên thì dưa nặng 7 − 2 = 5 kg.', trick: true, because: { body: 'Hai bên đang nặng bằng nhau. Mỗi bên cùng nhẹ đi 2 kg thì vẫn bằng nhau, cân không nghiêng. Lúc đó bên trái chỉ còn quả dưa.', pic: { k: 'scale', left: '', li: 'watermelon', right: '5 kg', tilt: 0 } }, pic: { k: 'scale', left: '+ 2 kg', li: 'watermelon', right: '7 kg', tilt: 0 }, gen: 0 }] },
    { id: 'm3-clock', title: 'Giờ và phút', sub: '3 giờ 15 phút, 3 giờ rưỡi', icon: 'alarm-clock', story: 'Mơ phải cất cánh thật đúng giờ. Bé xem đồng hồ giúp Mơ nhé!', rescued: 'Mơ cất cánh đúng từng phút!', gens: [readClock, setClock, day24], cards: [
      { title: '15 phút', body: 'Kim dài đi từ số 12 đến số 3 là 15 phút. Kim ngắn vừa qua số 3. Đồng hồ chỉ 3 giờ 15 phút.', pic: { k: 'clock', h: 3, m: 15 } },
      { title: 'Giờ rưỡi', body: 'Kim dài chỉ số 6 là 30 phút, tức là nửa giờ. Kim ngắn ở giữa số 3 và số 4. Đồng hồ chỉ 3 giờ rưỡi.', pic: { k: 'clock', h: 3, m: 30 }, gen: 1 },
      { title: 'Giờ buổi chiều', body: '14 giờ là mấy giờ chiều? Lấy 14 − 12 = 2, vậy là 2 giờ chiều.', trick: true, because: { body: 'Một ngày có 24 giờ mà mặt đồng hồ chỉ có 12 số. Đến 12 giờ trưa, kim ngắn đi hết một vòng rồi đếm lại từ số 1, nên phải bớt đi 12.', pic: { k: 'line', from: 0, to: 24, step: 1, hops: [[0, 12], [12, 14]] } }, pic: { k: 'clock', h: 2, m: 0 }, gen: 2 }] },
    { id: 'm3-shapes', title: 'Đường gấp khúc, hình và khối', sub: 'Tứ giác, khối trụ, khối cầu', icon: 'triangular-ruler', story: 'Bơ vẽ bản đồ rừng với những con đường gấp khúc. Bé đo đường giúp Bơ nhé!', rescued: 'Bản đồ xong rồi, không ai bị lạc nữa!', gens: [brokenLen, pointsOn, findShape, solid], cards: [
      { title: 'Đường gấp khúc', body: 'Các đoạn thẳng nối tiếp nhau tạo thành đường gấp khúc. Độ dài của nó là tổng các đoạn: 4 + 6 = 10 cm.', pic: broken([4, 6], 'ABC', (n) => `${n} cm`) },
      { title: 'Ba điểm thẳng hàng', body: 'Ba điểm A, B, C cùng nằm trên một đường thẳng thì ta nói chúng thẳng hàng.', pic: { k: 'fig', fig: { pts: [], lines: [{ a: [0, 0], b: [240, 0] }, ...cross([30, 0], 'A'), ...cross([110, 0], 'B'), ...cross([210, 0], 'C')] } }, gen: 1 },
      { title: 'Hình tứ giác', body: 'Hình có 4 cạnh và 4 góc là hình tứ giác. Hình vuông và hình chữ nhật cũng là hình tứ giác.', pic: { k: 'row', items: [{ shape: 'quad', color: HUE[0] }, { shape: 'trapezoid', color: HUE[1] }, { shape: 'square', color: HUE[2] }, { shape: 'rect', color: HUE[4] }] }, gen: 2 },
      { title: 'Khối trụ và khối cầu', body: 'Khối trụ giống lon nước, có hai đầu là hình tròn. Khối cầu tròn đều như quả bóng.', pic: { k: 'two', a: { k: 'shape', shape: 'cylinder', color: HUE[2] }, b: { k: 'shape', shape: 'sphere', color: HUE[1] }, la: 'khối trụ', lb: 'khối cầu' }, gen: 3 }] }] },
  { name: 'Giải toán và dữ liệu', stations: [
    { id: 'm3-words', title: 'Nhiều hơn, ít hơn', sub: 'Hơn bao nhiêu? Kém bao nhiêu?', icon: 'open-book', story: 'Các bạn cún so xem ai có nhiều đồ hơn. Bé đọc kỹ rồi tính giúp nhé!', rescued: 'Ai cũng vui vì bé tính rất đúng!', gens: [moreThan, lessThan, howMany, pickWord], cards: [
      { title: 'Nhiều hơn', body: 'Bim có 8 quả táo, Mơ có nhiều hơn Bim 3 quả. Mơ có bằng Bim rồi thêm 3 nữa: 8 + 3 = 11 quả.', pic: { k: 'model', rows: [{ name: 'Bim', parts: 1, part: '8' }, { name: 'Mơ', parts: 1, part: '8', extra: '3', text: '11' }] } },
      { title: 'Ít hơn', body: 'Tia có 12 cái kẹo, Đậu có ít hơn Tia 4 cái. Bớt đi phần ít hơn: 12 − 4 = 8 cái.', pic: { k: 'model', rows: [{ name: 'Tia', parts: 1, extra: '4', text: '12' }, { name: 'Đậu', parts: 1, part: '8' }] }, gen: 1 },
      { title: 'Hỏi xem ai nhiều hơn', body: 'Bim có nhiều hơn Mơ nghĩa là Mơ có ít hơn Bim. Nghĩ xem người được hỏi có nhiều hay ít hơn rồi mới chọn cộng hay trừ.', pic: { k: 'model', rows: [{ name: 'Bim', parts: 1, extra: '3', text: '11' }, { name: 'Mơ', parts: 1, part: '?' }] }, gen: 3 }] },
    { id: 'm3-charts', title: 'Biểu đồ tranh', sub: 'Đếm, so sánh', icon: 'bar-chart', story: 'Bim ghi lại đồ mỗi bạn tìm được bằng hình vẽ. Bé đọc biểu đồ giúp Bim nhé!', rescued: 'Bim đã trao thưởng đúng người!', gens: [chartRead, chartMost, chartDiff, chartPaint], cards: [
      { title: 'Đọc theo hàng', body: 'Mỗi hàng là của một bạn. Hàng của Mơ có 5 quả táo, vậy Mơ hái được 5 quả.', pic: { k: 'chart', type: 'icons', icon: 'red-apple', items: [{ name: 'Bim', v: 3 }, { name: 'Mơ', v: 5 }, { name: 'Đậu', v: 2 }] } },
      { title: 'Mỗi hình là mấy?', body: 'Khi một hình thay cho 2 khúc xương, 4 hình là 2 × 4 = 8 khúc xương. Nhìn dòng dưới biểu đồ để biết.', pic: { k: 'chart', type: 'icons', icon: 'bone', unit: 2, items: [{ name: 'Tia', v: 8 }, { name: 'Bim', v: 4 }] }, gen: 0 },
      { title: 'So bằng mắt', body: 'Hàng nào dài hơn thì nhiều hơn. Muốn biết hơn bao nhiêu, chỉ cần đếm phần thừa ra: Mơ hơn Cam 2 ngôi sao.', trick: true, because: { body: 'Các hình to bằng nhau nên 4 sao của Cam ghép đôi vừa đủ với 4 sao của Mơ. 2 sao không có đôi chính là phần nhiều hơn.', pic: { k: 'model', rows: [{ name: 'Mơ', parts: 1, part: '4', extra: '2' }, { name: 'Cam', parts: 1, part: '4' }] } }, pic: { k: 'chart', type: 'icons', icon: 'star', items: [{ name: 'Mơ', v: 6 }, { name: 'Cam', v: 4 }] }, gen: 2 }] },
    { id: 'm3-chance', title: 'Chắc chắn hay có thể?', sub: 'Lấy bóng trong hộp', icon: 'game-die', story: 'Ông gấu có những hộp bóng nhiều màu và đố cả đội. Bé đoán giúp các bạn nhé!', rescued: 'Ông gấu tặng cả đội một hộp bóng!', gens: [balls, whichBag, life], games: ['bubbles', 'runner'], cards: [
      { title: 'Chắc chắn', body: 'Hộp chỉ có bóng đỏ. Nhắm mắt lấy 1 quả thì chắc chắn được quả màu đỏ.', pic: { k: 'row', items: range(1, 4).map(() => ({ shape: 'circle' as const, color: BALL[0][1] })) } },
      { title: 'Có thể', body: 'Hộp có cả bóng đỏ và bóng xanh. Lấy 1 quả thì có thể được quả màu đỏ, cũng có thể được quả màu xanh.', pic: { k: 'row', items: [0, 1, 1, 0].map((i) => ({ shape: 'circle' as const, color: BALL[i][1] })) }, gen: 1 },
      { title: 'Không thể', body: 'Hộp không có quả màu đỏ nào. Lấy 1 quả thì không thể được quả màu đỏ.', pic: { k: 'row', items: [1, 2, 2, 1].map((i) => ({ shape: 'circle' as const, color: BALL[i][1] })) }, gen: 0 }] },
    { id: 'm3-calc1000', title: 'Cộng trừ đến 1000', sub: '247 + 135 = ?', icon: 'abacus', story: 'Hai kho lương thực cứu trợ có hàng trăm gói. Bé tính số gói giúp cả đội nhé!', rescued: 'Lương thực đã đến đủ mọi nhà!', gens: [addBig, subBig, roundBig, lineBig], pairs: facts((r, t) => { const [a, b] = big(r, t === 1 ? 0 : 1); return r.yes() ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a]; }), cards: [
      { title: 'Cộng ba cột', body: 'Đơn vị: 7 + 5 = 12, viết 2 nhớ 1. Chục: 4 + 3 = 7, thêm 1 là 8. Trăm: 2 + 1 = 3. Vậy 247 + 135 = 382.', pic: { k: 'column', a: 247, b: 135, op: '+', result: '382' } },
      { title: 'Trừ ba cột', body: 'Đơn vị: 12 − 5 = 7, nhớ 1. Chục: 3 thêm 1 là 4, rồi 8 − 4 = 4. Trăm: 3 − 1 = 2. Vậy 382 − 135 = 247.', pic: { k: 'column', a: 382, b: 135, op: '−', result: '247' }, gen: 1 },
      { title: 'Tính theo trăm', body: 'Tính 300 + 500: 3 trăm và 5 trăm là 8 trăm, được 800.', trick: true, because: { body: 'Mỗi tấm vàng là 1 trăm ô. 3 tấm gộp với 5 tấm được 8 tấm, không có chục hay đơn vị lẻ nào, nên là 800.', pic: { k: 'two', a: { k: 'blocks', n: 300 }, b: { k: 'blocks', n: 500 }, la: '300', lb: '500' } }, pic: { k: 'blocks', n: 800 }, gen: 2 }] }] },
  { name: 'Mẹo và thử thách', stations: [
    { id: 'm3-fast', title: 'Mẹo cộng trừ 9 và 8', sub: '36 + 9 = ?', icon: 'light-bulb', story: 'Còi báo động reo, đội phải tính thật nhanh. Bé học mẹo để xuất phát kịp nhé!', rescued: 'Tính nhanh như chớp! Cả đội đến kịp rồi!', gens: [plusNear, minusNear, wayTo, groupTen, lineNear], pairs: facts((r, t) => { const [k] = near(r, t); const a = until(() => r.int(k + 2, 60), (x) => (x % 10) + (k % 10) > 9 && x % 10 < k % 10); return r.yes() ? [`${a} + ${k}`, a + k] : [`${a} − ${k}`, a - k]; }), cards: [
      { title: 'Cộng 9: thêm 10 bớt 1', body: 'Tính 36 + 9: lấy 36 + 10 = 46, rồi bớt 1 còn 45.', trick: true, because: { body: '9 kém 10 đúng 1 đơn vị. Cộng 10 là đã cộng thừa 1, nên phải bớt 1 đi mới đúng là cộng 9.', pic: { k: 'model', rows: [{ name: '10', parts: 10 }, { name: '9', parts: 9 }], diff: 'thừa 1' } }, pic: { k: 'line', from: 30, to: 50, step: 1, hops: [[36, 46], [46, 45]] } },
      { title: 'Trừ 9: bớt 10 thêm 1', body: 'Tính 45 − 9: lấy 45 − 10 = 35, rồi thêm lại 1 là 36.', trick: true, because: { body: 'Chỉ cần lấy đi 9 cái kẹo mà bé lại lấy đi 10 cái, vậy là lấy thừa 1 cái. Trả lại 1 cái thì mới đúng là bớt 9.', pic: { k: 'things', sets: [{ icon: 'candy', n: 10 }], gone: 9 } }, pic: { k: 'line', from: 30, to: 50, step: 1, hops: [[45, 35], [35, 36]] }, gen: 1 },
      { title: 'Ghép cho tròn chục', body: 'Tính 17 + 6 + 3: ghép 17 + 3 = 20 trước, rồi 20 + 6 = 26.', trick: true, because: { body: 'Gộp ba nhóm theo thứ tự nào thì số đồ vật vẫn vậy. 17 còn thiếu đúng 3 là đủ 2 chục, và cộng với số tròn chục thì dễ nhất.', pic: { k: 'frame', n: 17, more: 3 } }, pic: { k: 'big', text: '17 + 3 + 6' }, gen: 3 }] },
    { id: 'm3-sequence', title: 'Dãy số và quy luật', sub: '5, 10, 15, ?', icon: 'locked', story: 'Cánh cửa hang bị khóa bằng mật mã dãy số. Bé tìm quy luật để mở cửa nhé!', rescued: 'Cửa hang mở ra, chú dơi nhỏ được cứu!', gens: [steady, special, pattern, buildRow], cards: [
      { title: 'Tìm bước nhảy', body: 'Dãy 4, 7, 10, 13: mỗi số hơn số trước 3 đơn vị. Số tiếp theo là 13 + 3 = 16.', pic: { k: 'line', from: 4, to: 16, step: 1, hops: [[4, 7], [7, 10], [10, 13], [13, 16]] } },
      { title: 'Quy luật màu', body: 'Đỏ, xanh, vàng rồi lại đỏ, xanh, vàng. Cứ 3 quả thì lặp lại, nên quả thứ 7 giống quả đầu tiên.', pic: { k: 'row', items: [0, 1, 2, 0, 1, 2].map((i) => ({ shape: 'circle' as const, color: BALL[i][1] })) }, gen: 2 },
      { title: 'Lấy hai số cạnh nhau', body: 'Dãy 1, 2, 4, 7: lấy số sau trừ số trước được 1, 2, 3. Lần tới sẽ thêm 4, nên số tiếp theo là 7 + 4 = 11.', trick: true, because: { body: 'Số sau trừ số trước cho biết cún nhảy bước dài mấy đơn vị. Nhìn các bước nhảy 1, 2, 3 là thấy ngay bước sau dài 4.', pic: { k: 'line', from: 0, to: 12, step: 1, hops: [[1, 2], [2, 4], [4, 7], [7, 11]] } }, pic: { k: 'row', items: [{ text: '1' }, { text: '2' }, { text: '4' }, { text: '7' }, '?'] }, gen: 1 }] },
    { id: 'm3-hidden', title: 'Đếm hình ẩn', sub: 'Có tất cả bao nhiêu hình?', icon: 'magnifying-glass-tilted-left', story: 'Tấm bản đồ kho báu giấu nhiều hình trong một hình. Bé đếm cho đủ để tìm kho báu nhé!', rescued: 'Tìm thấy kho báu: một rương đầy bánh quy!', gens: [segments, triangles, rectangles, squares], cards: [
      { title: 'Đếm theo cỡ', body: 'Đếm hình nhỏ trước: 3 hình. Rồi hình ghép 2 phần: 2 hình. Cuối cùng hình to nhất: 1 hình. Ta có 3 + 2 + 1 = 6 hình.', pic: { k: 'fig', fig: { pts: [[90, 0], [180, 110], [0, 110]], lines: [{ a: [90, 0], b: [60, 110] }, { a: [90, 0], b: [120, 110] }] } }, gen: 1 },
      { title: 'Đếm đoạn thẳng', body: 'Có 2 đoạn ngắn AB, BC và 1 đoạn dài AC. Tất cả là 3 đoạn thẳng.', pic: { k: 'fig', fig: { pts: [], lines: [{ a: [0, 0], b: [220, 0] }, ...([[0, 'A'], [90, 'B'], [220, 'C']] as const).map(([x, text]) => ({ a: [x, -7] as P2, b: [x, 7] as P2, text, at: [x, 22] as P2 }))] } }, gen: 0 },
      { title: 'Từ cỡ nhỏ đến cỡ lớn', body: 'Đếm hình vuông: 4 hình cạnh 1 ô, rồi 1 hình lớn cạnh 2 ô. Tất cả là 4 + 1 = 5 hình.', trick: true, because: { body: 'Mỗi hình chỉ có một cỡ. Đếm xong hết một cỡ rồi mới sang cỡ khác thì không hình nào bị bỏ sót, cũng không hình nào bị đếm hai lần.', pic: { k: 'two', a: { k: 'grid', cols: 2, rows: 2, on: [[0, 0]] }, b: { k: 'grid', cols: 2, rows: 2, on: [[0, 0], [1, 0], [0, 1], [1, 1]] }, la: 'cạnh 1 ô', lb: 'cạnh 2 ô' } }, pic: { k: 'grid', cols: 2, rows: 2 }, gen: 3 }] },
    { id: 'm3-mystery', title: 'Số bí ẩn', sub: '? + 8 = 15', icon: 'magic-wand', story: 'Phù thủy mèo giấu những con số sau câu đố. Bé giải hết để cứu chú thỏ nhé!', rescued: 'Câu đố giải xong, chú thỏ được thả ra!', gens: [secret, digits, makeNumber, balance], cards: [
      { title: 'Đi ngược từ cuối', body: 'Một số cộng 8 được 15. Làm ngược lại: 15 − 8 = 7. Số đó là 7.', trick: true, because: { body: 'Cún nhảy lên 8 đơn vị thì đến 15. Muốn về chỗ cũ, cún phải nhảy lùi đúng 8 đơn vị, và chỗ cũ là số 7.', pic: { k: 'line', from: 5, to: 17, step: 1, hops: [[15, 7]] } }, pic: { k: 'big', text: '? + 8 = 15' } },
      { title: 'Quả nào là số mấy?', body: 'Hai quả táo là 10 nên mỗi quả là 5. Táo và chuối là 8 nên chuối là 8 − 5 = 3.', pic: { k: 'two', stack: true, a: eq('red-apple', 'red-apple', 10), b: eq('red-apple', 'banana', 8) }, gen: 3 },
      { title: 'Số lớn nhất', body: 'Có ba chữ số 2, 7, 4. Muốn được số lớn nhất thì đặt chữ số lớn nhất ở hàng trăm: 742.', trick: true, because: { body: 'Chữ số 7 ở hàng trăm là 700, ở hàng chục chỉ là 70, ở hàng đơn vị chỉ là 7. Chữ số lớn nhất phải đứng ở chỗ có giá trị lớn nhất.', pic: { k: 'two', a: { k: 'blocks', n: 700 }, b: { k: 'blocks', n: 70 }, la: '700', lb: '70' } }, pic: { k: 'row', items: [{ text: '7' }, { text: '4' }, { text: '2' }] }, gen: 2 }] }] },
] };
