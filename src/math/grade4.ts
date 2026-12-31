import { CAST, choose, choosePic, f, frac, gcd, num, range } from './kit';
import type { Cell, Gen, MathCourse, MathStation, Pic, Problem, Rand, Shape } from './types';

type F = [number, number];
type P = [number, number];
const val = ([n, d]: F) => n / d;
const raw = ([n, d]: F) => (n % d ? `${n}/${d}` : f(n / d));
const same = (a: F, b: F) => a[0] * b[1] === b[0] * a[1];
/** "6/8 = 3/4", or just "3/8" when nothing can be simplified. */
const low = (n: number, d: number) => (gcd(n, d) > 1 ? `${n}/${d} = ${frac(n, d)}` : `${n}/${d}`);
/** A fraction answer; slips with the same value as another option are left out. */
function pickF(ask: string, right: F, slips: F[], why: string, pic?: Pic, asIs = false): Problem {
  const [n, d] = right;
  const used = [right];
  for (const w of [...slips, [n + 1, d], [n, d + 1], [n + 2, d], [n + 1, d + 2]] as F[]) if (used.length < 4 && w[0] > 0 && w[1] > 1 && !used.some((u) => same(u, w))) used.push(w);
  return choose(ask, asIs ? raw(right) : frac(n, d), used.slice(1).map(raw), why, pic);
}
/** A proper fraction in lowest terms. */
const proper = (r: Rand, from: number, to: number): F => { const d = r.int(from, to); return [r.pick(range(1, d - 1).filter((n) => gcd(n, d) === 1)), d]; };
const sumPairs = (make: (r: Rand, t: number) => [string, string]) => (r: Rand, t: number): [string, string][] => { const seen = new Set<string>(); return range(1, 40).map(() => make(r, t)).filter(([, b]) => !seen.has(b) && seen.add(b)); };
const orderTask = (ask: string, items: string[], why = `Thứ tự đúng là: ${items.join(', ')}.`): Problem => ({ ask, answer: items.join(' '), why, make: { k: 'order', items, answer: items } });
const dir = (up: boolean) => (up ? 'từ bé đến lớn' : 'từ lớn đến bé');

/* ---------- Numbers to millions ---------- */
const PLACE = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu', 'trăm triệu'];
const CLASS = ['đơn vị', 'nghìn', 'triệu'];
const digits = (r: Rand, len: number) => { const a = r.mix(range(0, 9)); if (!a[0]) a.push(a.shift()!); return a.slice(0, len); };
const join = (a: number[]) => Number(a.join(''));
const buildBig: Gen = (r, t) => {
  const at = t === 1 ? [6, 5] : t === 2 ? r.pick([[6, 4, 2], [6, 5, 3], [6, 3, 2]]) : r.pick([[7, 5, 3, 0], [7, 6, 4, 1], [8, 6, 3, 2]]);
  const part = at.map((p) => [r.int(1, 9), p]);
  const n = part.reduce((s, [d, p]) => s + d * 10 ** p, 0);
  const words = part.map(([d, p]) => `${d} ${PLACE[p]}`);
  const short = Number(part.map(([d]) => d).join('')) * 10 ** at[at.length - 1];
  return num(r, `Số gồm ${words.slice(0, -1).join(', ')} và ${words[words.length - 1]} là số nào?`, n, `Viết mỗi chữ số vào đúng hàng, hàng nào không có thì viết 0. Ta được ${f(n)}.`, { slips: [short, n / 10, n * 10, n + 9 * 10 ** at[at.length - 1]].filter(Number.isInteger) });
};
const digitValue: Gen = (r, t) => {
  if (t === 3) {
    const [q, gap] = [r.int(0, 3), r.int(1, 4)]; const a = digits(r, 8); const d = a[7 - q - gap] || 5;
    const rest = r.mix(range(1, 9).filter((x) => x !== d)); const b = a.map((_, i) => (i === 7 - q || i === 7 - q - gap ? d : rest[i])); const n = join(b);
    return num(r, `Trong số ${f(n)}, giá trị của chữ số ${d} đứng trước gấp bao nhiêu lần giá trị của chữ số ${d} đứng sau?`, 10 ** gap, `Hai chữ số ${d} có giá trị là ${f(d * 10 ** (q + gap))} và ${f(d * 10 ** q)}. Ta có ${f(d * 10 ** (q + gap))} : ${f(d * 10 ** q)} = ${f(10 ** gap)}.`, { slips: r.mix([1, 10, 100, 1000, 10000, 100000].filter((x) => x !== 10 ** gap && x > 1)) });
  }
  const len = t === 1 ? 6 : r.int(7, 9); const a = digits(r, len); const i = r.pick(range(0, len - 2).filter((k) => a[k])); const p = len - 1 - i; const v = a[i] * 10 ** p;
  return num(r, `Trong số ${f(join(a))}, chữ số ${a[i]} có giá trị là bao nhiêu?`, v, `Chữ số ${a[i]} đứng ở hàng ${PLACE[p]} nên có giá trị là ${f(v)}.`, { slips: [v * 10, v / 10, a[i]] });
};
const placeName: Gen = (r, t) => {
  const len = t === 1 ? 6 : r.int(7, 9); const a = digits(r, len); const i = r.pick(range(0, len - 1).filter((k) => a[k])); const p = len - 1 - i;
  const name = (q: number) => (t === 3 ? `Hàng ${PLACE[q]}, lớp ${CLASS[Math.floor(q / 3)]}` : `Hàng ${PLACE[q]}`);
  const wrong = [p + 1, p - 1, p + 3, p - 3, p + 2, p - 2].filter((q) => q >= 0 && q < len).map(name);
  return choose(`Trong số ${f(join(a))}, chữ số ${a[i]} thuộc ${t === 3 ? 'hàng nào, lớp nào' : 'hàng nào'}?`, name(p), t === 3 ? [`Hàng ${PLACE[p]}, lớp ${CLASS[(Math.floor(p / 3) + 1) % 3]}`, ...wrong] : wrong, `Đếm từ phải sang trái, chữ số ${a[i]} đứng thứ ${p + 1}, là hàng ${PLACE[p]}, lớp ${CLASS[Math.floor(p / 3)]}.`);
};
const sortBig: Gen = (r, t) => {
  const base = digits(r, t === 1 ? 5 : 7); const list = new Set<number>();
  while (list.size < (t === 1 ? 3 : t === 2 ? 4 : 5)) list.add(t === 1 ? r.int(1, 9) * 10 ** r.int(4, 6) + r.int(100, 999) : t === 2 ? base[0] * 1e6 + r.int(100, 999) * 1000 + r.int(0, 9) * 100 : join([...base.slice(0, 3), ...r.mix(base.slice(3))]));
  const up = t < 3 || r.yes(); const s = [...list].sort((a, b) => (up ? a - b : b - a)).map(f);
  return orderTask(`Chạm các số theo thứ tự ${dir(up)}.`, s, `Số nhiều chữ số hơn thì lớn hơn. Cùng số chữ số thì so sánh từng hàng từ trái sang phải. ${up ? 'Số bé nhất' : 'Số lớn nhất'} là ${s[0]}.`);
};

const ROUND: Record<number, [string, string]> = { 10: ['chục', 'đơn vị'], 100: ['trăm', 'chục'], 1000: ['nghìn', 'trăm'], 10000: ['chục nghìn', 'nghìn'], 100000: ['trăm nghìn', 'chục nghìn'] };
const roundTo = (n: number, u: number) => Math.floor(n / u + 0.5) * u;
const roundWhy = (n: number, u: number) => { const d = Math.floor(n / (u / 10)) % 10; return `Chữ số hàng ${ROUND[u][1]} là ${d}, ${d >= 5 ? 'từ 5 trở lên nên làm tròn lên' : 'bé hơn 5 nên làm tròn xuống'}. Ta được ${f(roundTo(n, u))}.`; };
const evenOdd: Gen = (r, t) => {
  if (t === 1) { const even = r.yes(); const make = (e: boolean) => f(r.int(100, 9999) * 20 + r.pick(e ? [0, 2, 4, 6, 8] : [1, 3, 5, 7, 9])); const right = make(even); const wrong = range(1, 3).map(() => make(!even)); return choose(`Trong các số ${listed(r.mix([right, ...wrong]))}, số nào là số ${even ? 'chẵn' : 'lẻ'}?`, right, wrong, `Số ${even ? 'chẵn có chữ số tận cùng là 0, 2, 4, 6, 8' : 'lẻ có chữ số tận cùng là 1, 3, 5, 7, 9'}. Chỉ có số ${right} thỏa mãn.`); }
  if (t === 2) { const a = r.int(120, 4800); const odd = r.yes(); const make = (e: number) => f(r.int(60, 2400) * 2 + e); const need = (a + (odd ? 1 : 0)) % 2; return choose(`Cộng ${f(a)} với số nào thì được tổng là số ${odd ? 'lẻ' : 'chẵn'}?`, make(need), range(1, 5).map(() => make(1 - need)), `${f(a)} là số ${a % 2 ? 'lẻ' : 'chẵn'}. ${odd ? 'Muốn tổng là số lẻ thì phải cộng một số chẵn với một số lẻ.' : 'Muốn tổng là số chẵn thì hai số phải cùng chẵn hoặc cùng lẻ.'}`); }
  const odd = r.int(0, 1); const a = r.int(5, 60) * 2 + odd; const n = r.int(8, 45); const b = a + 2 * (n - 1);
  return num(r, `Từ ${a} đến ${b} có bao nhiêu số ${odd ? 'lẻ' : 'chẵn'}?`, n, `Hai số ${odd ? 'lẻ' : 'chẵn'} liên tiếp hơn kém nhau 2 đơn vị, nên có (${b} − ${a}) : 2 + 1 = ${n} số.`, { slips: [n - 1, b - a, n + 1] });
};
const rounding: Gen = (r, t) => {
  if (t === 3) { const u = r.pick([10, 100, 1000]); const m = r.int(12, 98) * u; const big = r.yes(); const [lo, hi] = [m - u / 2, m + u / 2 - 1]; const a = big ? hi : lo; return num(r, `Số tự nhiên ${big ? 'lớn nhất' : 'bé nhất'} làm tròn đến hàng ${ROUND[u][0]} được ${f(m)} là số nào?`, a, `Các số từ ${f(lo)} đến ${f(hi)} làm tròn đến hàng ${ROUND[u][0]} đều được ${f(m)}.`, { slips: big ? [hi + 1, m - 1, m + u - 1] : [lo - 1, lo + 1, m + 1] }); }
  const u = t === 1 ? r.pick([1000, 10000]) : 100000; const m = r.int(12, t === 1 ? 98 : 89); const d = r.int(1, 9); const n = m * u + d * (u / 10) + r.int(0, 9) * (u / 100); const a = roundTo(n, u);
  return num(r, `Làm tròn số ${f(n)} đến hàng ${ROUND[u][0]} thì được số nào?`, a, roundWhy(n, u), { slips: [d >= 5 ? a - u : a + u, roundTo(n, u / 10) === a ? a + u / 10 : roundTo(n, u / 10), roundTo(n, u * 10) === a ? a - 2 * u : roundTo(n, u * 10)] });
};
const roundLine: Gen = (r, t) => {
  const u = t === 1 ? 1000 : t === 2 ? 10000 : 100000; const from = r.int(1, 8) * u * 10; const n = from + r.int(1, 8) * u + r.int(1, 9) * (u / 10) + (t === 1 ? 0 : r.int(0, 9) * (u / 100)); const a = roundTo(n, u);
  return { ask: `Làm tròn số ${f(n)} đến hàng ${ROUND[u][0]}. Chạm vào kết quả trên tia số.`, answer: f(a), why: roundWhy(n, u), make: { k: 'line', from, to: from + 10 * u, step: u, at: a } };
};
const evenRow: Gen = (r, t) => {
  if (t === 3) { const even = r.yes(); const a = r.int(10, 90) * 2 + (even ? 0 : 1); return num(r, `Hai số ${even ? 'chẵn' : 'lẻ'} liên tiếp có tổng là ${2 * a + 2}. Số bé là số nào?`, a, `Hai số đó hơn kém nhau 2 đơn vị. Số bé là (${2 * a + 2} − 2) : 2 = ${a}.`, { slips: [a + 1, a + 2, a - 2] }); }
  const down = t === 2 && r.yes(); const a = r.int(60, t === 1 ? 480 : 4800); const s = down ? -2 : 2; const list = range(0, 4).map((i) => a + i * s); const h = t === 1 ? 4 : r.int(1, 3);
  return num(r, `Đây là các số ${a % 2 ? 'lẻ' : 'chẵn'} liên tiếp. Số nào còn thiếu?`, list[h], `Hai số ${a % 2 ? 'lẻ' : 'chẵn'} liên tiếp hơn kém nhau 2 đơn vị. Số còn thiếu là ${f(list[h])}.`, { slips: [list[h] + 1, list[h] - 1, list[h] + s * 2], pic: { k: 'row', items: list.map((n, i): Cell => (i === h ? '?' : { text: f(n) })) } });
};

/* ---------- Multiply and divide by two digits ---------- */
const mulWhy = (a: number, b: number) => { const [t, u] = [Math.floor(b / 10) * 10, b % 10]; return `${f(a)} × ${t} = ${f(a * t)} và ${f(a)} × ${u} = ${f(a * u)}. Cộng lại được ${f(a * t)} + ${f(a * u)} = ${f(a * b)}.`; };
const twoDigit = (r: Rand, from: number, to: number) => r.int(from, to) * 10 + r.int(2, 9);
const mul2: Gen = (r, t) => {
  const [a, b] = t === 1 ? [r.int(12, 39), twoDigit(r, 1, 2)] : t === 2 ? [r.int(36, 98), twoDigit(r, 2, 8)] : [r.int(112, 480), twoDigit(r, 1, 6)];
  return num(r, `${a} × ${b} = ?`, a * b, mulWhy(a, b), { pic: { k: 'column', a, b, op: '×' }, slips: [a * Math.floor(b / 10) + a * (b % 10), a * b - 10, a * b + 100] });
};
const mulTens: Gen = (r, t) => {
  const b = r.int(2, 9); const a = t === 1 ? r.int(12, 45) : r.int(112, 430);
  if (t === 3) { const x = r.int(13, 98); return num(r, r.yes() ? `? × ${b * 10} = ${f(x * b * 10)}` : `${b * 10} × ? = ${f(x * b * 10)}`, x, `Lấy tích chia cho thừa số đã biết: ${f(x * b * 10)} : ${b * 10} = ${x}.`, { slips: [x * 10, x + 10, x - 1] }); }
  return num(r, `${a} × ${b * 10} = ?`, a * b * 10, `Tính ${a} × ${b} = ${f(a * b)}, rồi viết thêm một chữ số 0 vào bên phải: ${f(a * b * 10)}.`, { slips: [a * b, a * b * 100, a * b * 10 + 100] });
};
const mulSplit: Gen = (r, t) => {
  const a = t === 2 ? r.int(112, 320) : r.int(14, 76); const b = twoDigit(r, 1, t === 1 ? 2 : 7); const [q, u] = [Math.floor(b / 10) * 10, b % 10];
  if (t === 3) return num(r, `${a} × ${b} = ${a} × ${q} + ?`, a * u, `${b} gồm ${q} và ${u}, nên còn phải cộng thêm ${a} × ${u} = ${a * u}.`, { slips: [u, a, a * u + 10] });
  return num(r, `${a} × ${b} = ${a} × ${q} + ${a} × ?`, u, `Tách ${b} thành ${q} + ${u}, rồi nhân ${a} với từng số. Số còn thiếu là ${u}.`, { slips: [b, a, q] });
};
const LOAD = [['Mỗi thùng có', 'chai nước', 'thùng như thế'], ['Mỗi khay có', 'cây giống', 'khay như thế'], ['Mỗi chồng có', 'viên gạch', 'chồng như thế']] as const;
const mulWord: Gen = (r, t) => {
  const [each, thing, box] = r.pick(LOAD); const a = r.int(12, 36); const b = t === 1 ? r.int(11, 15) : r.int(16, 45);
  if (t === 1) return num(r, `${each} ${a} ${thing}. Có tất cả bao nhiêu ${thing} trong ${b} ${box}?`, a * b, mulWhy(a, b), { pic: { k: 'model', rows: [{ name: '', parts: b, part: String(a), text: '?' }] }, slips: [a + b, a * Math.floor(b / 10) + a * (b % 10), a * b - 10] });
  if (t === 2) { const c = r.int(3, 9) * 10 + r.int(1, 9); return num(r, `${each} ${a} ${thing}. Có ${b} ${box}, đội đã dùng ${c} ${thing}. Còn lại bao nhiêu ${thing}?`, a * b - c, `Lúc đầu có ${a} × ${b} = ${f(a * b)}. Còn lại ${f(a * b)} − ${c} = ${f(a * b - c)}.`, { slips: [a * b, a * b + c, a * b - c + 10] }); }
  const [c, d] = [r.int(12, 36), r.int(12, 30)];
  return num(r, `Kho có ${b} thùng, mỗi thùng ${a} chai nước, và ${d} túi, mỗi túi ${c} chai nước. Kho có tất cả bao nhiêu chai nước?`, a * b + c * d, `Trong thùng: ${a} × ${b} = ${f(a * b)}. Trong túi: ${c} × ${d} = ${f(c * d)}. Tất cả là ${f(a * b)} + ${f(c * d)} = ${f(a * b + c * d)}.`, { slips: [(a + c) * (b + d), a * b, a * b + c * d + 100] });
};

const divide = (r: Rand, t: number): [number, number] => (t === 1 ? [r.int(12, 45), r.int(3, 9)] : t === 2 ? [r.int(12, 35), r.int(1, 2) * 10 + r.int(1, 9)] : [r.int(38, 92), r.int(2, 8) * 10 + r.int(1, 9)]);
const divWhy = (b: number, q: number) => { const a = b * q; if (q < 10) return `Thử nhân: ${b} × ${q} = ${a}, vừa đúng. Vậy ${a} : ${b} = ${q}.`; const [t, u] = [Math.floor(q / 10) * 10, q % 10]; return `${b} × ${t} = ${f(b * t)}, còn lại ${f(b * u)}. Ta có ${b} × ${u} = ${f(b * u)}, nên thương là ${t} + ${u} = ${q}.`; };
const div2: Gen = (r, t) => { const [b, q] = divide(r, t); return num(r, `${f(b * q)} : ${b} = ?`, q, divWhy(b, q), { slips: q < 10 ? [q + 1, q - 1, q + 2] : [q + 10, q - 10, q * 10, q + 1] }); };
const remainder: Gen = (r, t) => {
  const [b, q] = divide(r, t); const m = r.int(1, b - 1); const a = b * q + m;
  if (t === 3) return num(r, `Số nào chia cho ${b} thì được thương là ${q} và số dư là ${m}?`, a, `Lấy thương nhân số chia rồi cộng số dư: ${q} × ${b} = ${f(b * q)}, ${f(b * q)} + ${m} = ${f(a)}.`, { slips: [b * q, b * q - m, (q + m) * b] });
  return num(r, `Phép chia ${f(a)} : ${b} có số dư là bao nhiêu?`, m, `Thương là ${q}, vì ${q} × ${b} = ${f(b * q)}. Số dư là ${f(a)} − ${f(b * q)} = ${m}, bé hơn số chia ${b}.`, { slips: [m + b, q, b - m] });
};
const divHole: Gen = (r, t) => {
  const [b, q] = divide(r, t); const a = b * q;
  return r.pick([
    () => num(r, `? : ${b} = ${q}`, a, `Số bị chia bằng thương nhân số chia: ${q} × ${b} = ${f(a)}.`, { slips: [b + q, a + b, a - 10] }),
    () => num(r, `${f(a)} : ? = ${q}`, b, `Số chia bằng số bị chia chia cho thương: ${f(a)} : ${q} = ${b}.`, { slips: [b + 1, b + 10, b - 1] }),
    () => num(r, `${b} × ? = ${f(a)}`, q, `Lấy tích chia cho thừa số đã biết: ${f(a)} : ${b} = ${q}.`, { slips: [q + 1, q + 10, q - 1] }),
  ])();
};
const SHARE: [string, string, string, string][] = [['Đậu xếp', 'viên gạch thành', 'hàng bằng nhau', 'Mỗi hàng có bao nhiêu viên gạch?'], ['Bơ trồng', 'cây thành', 'luống bằng nhau', 'Mỗi luống có bao nhiêu cây?'], ['Cam chia đều', 'chai nước cho', 'thuyền cứu hộ', 'Mỗi thuyền có bao nhiêu chai nước?']];
const divWord: Gen = (r, t) => {
  if (t === 1) { const [a, b, c, d] = r.pick(SHARE); const [n, q] = [r.int(11, 15), r.int(6, 20)]; return num(r, `${a} ${n * q} ${b} ${n} ${c}. ${d}`, q, `Chia đều thì làm phép chia: ${n * q} : ${n} = ${q}.`, { pic: { k: 'model', rows: [{ name: '', parts: n, part: '?', text: String(n * q) }] }, slips: [q + 1, q - 1, n] }); }
  if (t === 2) { const b = r.pick([16, 24, 29, 35, 45]); const q = r.int(4, 14); const m = r.int(1, b - 1); const a = b * q + m; return num(r, `Mỗi xe chở được ${b} người. Cần ít nhất bao nhiêu xe để chở hết ${a} người?`, q + 1, `${q} xe chở được ${q} × ${b} = ${f(b * q)} người, còn dư ${m} người nên cần thêm 1 xe nữa là ${q + 1} xe.`, { slips: [q, q + 2, q - 1] }); }
  const n = r.int(12, 28); const q = r.int(21, 48); const x = r.int(8, q - 8) * n + r.int(1, n - 1); const y = n * q - x;
  return num(r, `Buổi sáng trạm nhận ${f(x)} hộp quà, buổi chiều nhận ${f(y)} hộp quà. Tất cả được xếp đều lên ${n} xe. Mỗi xe chở bao nhiêu hộp quà?`, q, `Cả ngày nhận ${f(x)} + ${f(y)} = ${f(n * q)} hộp. Mỗi xe chở ${f(n * q)} : ${n} = ${q} hộp.`, { slips: [Math.floor(x / n), q + 10, q - 1] });
};

/* ---------- Fractions ---------- */
const readFrac: Gen = (r, t) => {
  if (t === 3) {
    const [n, d] = proper(r, 2, 5); const k = d > 3 ? 2 : r.int(2, 3); const right: F = [n * k, d * k];
    const wrong = ([[n, d * k], [n * k + 1, d * k], [n * k - 1, d * k], [n * k + 2, d * k], [d * k - n * k, d * k]] as F[]).filter((w) => w[0] > 0 && w[0] < w[1] && !same(w, right));
    const pic = ([a, b]: F) => ({ id: `${a}/${b}`, pic: { k: 'frac', n: a, d: b } as Pic });
    return choosePic(`Hình nào đã tô màu ${n}/${d} số phần?`, pic(right), wrong.map(pic), `Hình đúng có ${d * k} phần, tô ${n * k} phần. Chia cả hai số cho ${k}: ${n * k}/${d * k} = ${n}/${d}.`);
  }
  const d = t === 1 ? r.int(3, 8) : r.int(5, 12); const n = r.int(1, d - 1);
  if (t === 1) return pickF('Đã tô màu mấy phần của hình?', [n, d], [[d - n, d], [n, d - n], [n, d + 1]], `Hình chia thành ${d} phần bằng nhau, đã tô ${n} phần, viết là ${n}/${d}.`, { k: 'frac', n, d }, true);
  return pickF('Mấy phần của hình chưa được tô màu?', [d - n, d], [[n, d], [d - n, n], [n, d - n]], `Hình chia thành ${d} phần bằng nhau, còn ${d - n} phần màu trắng, viết là ${d - n}/${d}.`, { k: 'frac', n, d, style: 'bar' }, true);
};
const GRIDS: P[] = [[4, 2], [4, 3], [5, 2], [6, 2], [5, 3], [6, 3], [5, 4], [6, 4], [8, 3], [6, 5]];
const paintFrac: Gen = (r, t) => {
  const [cols, rows] = t === 1 ? r.pick(GRIDS.slice(0, 4)) : t === 2 ? r.pick(GRIDS.slice(1, 7)) : r.pick(GRIDS.slice(5)); const all = cols * rows;
  const d = t === 1 ? cols : r.pick([2, 3, 4, 5, 6, 8, 10, 12].filter((x) => all % x === 0 && (t === 2 ? x < 7 : x > 3))); const n = r.pick(range(1, d - 1).filter((x) => gcd(x, d) === 1)); const one = all / d;
  return { ask: `Tô màu ${n}/${d} số ô của lưới.`, answer: String(n * one), why: `Lưới có ${all} ô. Mỗi phần có ${all} : ${d} = ${one} ô, nên ${n} phần là ${one} × ${n} = ${n * one} ô.`, make: { k: 'paint', cols, rows, need: n * one } };
};
const equalFrac: Gen = (r, t) => {
  const [n, d] = proper(r, 2, 7); const k = r.int(2, t === 1 ? 4 : 9);
  if (t === 1) return pickF(`${n}/${d} bằng phân số nào?`, [n * k, d * k], [[n + k, d + k], [n * k, d], [n, d * k], [n * k + 1, d * k]], `Nhân cả tử số và mẫu số với ${k}: ${n} × ${k} = ${n * k} và ${d} × ${k} = ${d * k}. Ta được ${n * k}/${d * k}.`, { k: 'bars', fracs: [[n, d]] }, true);
  if (t === 2) return num(r, `Viết ${n}/${d} thành phân số có mẫu số là ${d * k}. Tử số mới là bao nhiêu?`, n * k, `Mẫu số đã nhân với ${k}, vì ${d} × ${k} = ${d * k}. Tử số cũng nhân với ${k}: ${n} × ${k} = ${n * k}.`, { slips: [n + d * k - d, n, n * k + 1] });
  const g = r.int(2, 6); const h = r.pick(range(2, 7).filter((x) => x !== g));
  return num(r, `Một phân số bằng ${n * g}/${d * g} và có tử số là ${n * h}. Mẫu số của phân số đó là bao nhiêu?`, d * h, `Rút gọn được ${n * g}/${d * g} = ${n}/${d}. Nhân cả tử số và mẫu số với ${h}, mẫu số là ${d} × ${h} = ${d * h}.`, { slips: [d * g, d * g + Math.abs(n * h - n * g), d * h + 1] });
};
const simplify: Gen = (r, t) => {
  if (t === 3) { const [n, d] = proper(r, 7, 25); const wrong: F[] = []; while (wrong.length < 3) { const w = ((): F => { const [a, b] = proper(r, 2, 7); const g = r.pick([2, 3, 5]); return [a * g, b * g]; })(); if (![[n, d] as F, ...wrong].some((x) => same(x, w))) wrong.push(w); } return pickF(`Trong các phân số ${listed(r.mix([[n, d] as F, ...wrong]).map(raw))}, phân số nào là phân số tối giản?`, [n, d], wrong, `${n} và ${d} không cùng chia hết cho số nào lớn hơn 1. Các phân số còn lại đều rút gọn được.`); }
  const [n, d] = proper(r, 2, t === 1 ? 7 : 9); const g = t === 1 ? r.pick([2, 3, 5]) : r.pick([4, 6, 8, 9, 10, 12]); const [a, b] = [n * g, d * g];
  return pickF(`Rút gọn ${a}/${b} thành phân số tối giản.`, [n, d], [[n, d + 1], [a, d], [n, b], [n + 1, d]], `Chia cả tử số và mẫu số cho ${g}: ${a} : ${g} = ${n} và ${b} : ${g} = ${d}. Ta được ${n}/${d}.`, t === 1 && b <= 15 ? { k: 'frac', n: a, d: b, style: 'bar' } : undefined);
};

/** Denominators where each one divides the next, so only simple conversions are needed. */
const CHAINS = [[2, 4, 8], [3, 6, 12], [2, 6, 12], [2, 4, 12], [5, 10, 20], [3, 6, 18]];
const mixed = (r: Rand, count: number): { list: F[]; d: number } => { const c = r.pick(CHAINS); const all = c.flatMap((d) => range(1, d - 1).filter((n) => gcd(n, d) === 1).map((n): F => [n, d])); const first = r.mix(c).map((d) => r.pick(all.filter((x) => x[1] === d))); const rest = r.mix(all.filter((x) => !first.includes(x))); return { list: [...first, ...rest].slice(0, count), d: c[2] }; };
const over = ([n, d]: F, to: number) => `${(n * to) / d}/${to}`;
const signOf = (a: F, b: F) => (same(a, b) ? '=' : val(a) > val(b) ? '>' : '<');
const dividing = (r: Rand): [F, F, number] => { const [n, d] = proper(r, 2, 6); const k = r.int(2, d > 4 ? 3 : 4); return [[n, d], [r.int(1, d * k - 1), d * k], k]; };
const cmpFrac: Gen = (r, t) => {
  let [a, b]: F[] = [[1, 2], [1, 2]]; let why: string; let d = r.int(5, 12);
  if (t === 1) { const [x, y] = r.mix(range(1, d - 1)); [a, b] = [[x, d], [y, d]]; why = `Hai phân số có cùng mẫu số thì so sánh tử số. Vì ${x} ${signOf(a, b)} ${y} nên ${raw(a)} ${signOf(a, b)} ${raw(b)}.`; }
  else if (t === 2 && r.yes(0.4)) { const n = r.int(1, 5); const [x, y] = r.mix(range(n + 1, 12)); [a, b] = [[n, x], [n, y]]; why = `Hai phân số có cùng tử số thì mẫu số bé hơn, mỗi phần to hơn. Vậy ${raw(a)} ${signOf(a, b)} ${raw(b)}.`; }
  else if (t === 3 && r.yes()) { const [x, y] = [r.int(5, 15), r.int(6, 15)]; [a, b] = [[x + r.int(1, 2), x], [y - r.int(1, 2), y]]; why = `${raw(a)} có tử số lớn hơn mẫu số nên lớn hơn 1. ${raw(b)} có tử số bé hơn mẫu số nên bé hơn 1.`; if (r.yes()) [a, b] = [b, a]; }
  else { const [x, y0, k] = dividing(r); d = x[1] * k; const m = x[0] * k; const y: F = t === 3 ? [Math.max(1, m + r.pick([-1, 0, 1])), d] : y0; why = `Quy đồng: ${raw(x)} = ${m}/${d}. ${m === y[0] ? 'Hai phân số bằng nhau.' : `So sánh tử số ${m} với ${y[0]}, phân số lớn hơn là ${m > y[0] ? raw(x) : raw(y)}.`}`; [a, b] = r.yes() ? [x, y] : [y, x]; }
  return { ask: `So sánh ${raw(a)} với ${raw(b)}. Dấu nào đúng?`, pic: t === 1 ? { k: 'bars', fracs: [a, b] } : { k: 'big', text: `${raw(a)} ? ${raw(b)}` }, answer: signOf(a, b), why, options: ['>', '<', '='].map((s) => ({ id: s, text: s })) };
};
const fracSet = (r: Rand, t: number): { list: F[]; why: string } => {
  const count = t === 1 ? 3 : 4;
  if (t === 1) { const d = r.int(6, 15); return { list: r.mix(range(1, d - 1)).slice(0, count).map((n): F => [n, d]), why: 'Cùng mẫu số thì tử số lớn hơn là phân số lớn hơn.' }; }
  if (t === 2) { const n = r.int(1, 5); return { list: r.mix(range(n + 1, 12)).slice(0, count).map((d): F => [n, d]), why: 'Cùng tử số thì mẫu số càng lớn, phân số càng bé.' }; }
  const m = mixed(r, count); return { list: m.list, why: `Quy đồng về mẫu số ${m.d}, lần lượt được ${m.list.map((x) => over(x, m.d)).join(', ')}.` };
};
const topFrac: Gen = (r, t) => { const { list, why } = fracSet(r, t); const big = r.yes(); const s = [...list].sort((a, b) => (big ? val(b) - val(a) : val(a) - val(b))); return choose(`Trong các phân số ${listed(list.map(raw))}, phân số nào ${big ? 'lớn nhất' : 'bé nhất'}?`, raw(s[0]), r.mix(s.slice(1)).map(raw), `${why} Vậy ${raw(s[0])} ${big ? 'lớn nhất' : 'bé nhất'}.`); };
const sortFrac: Gen = (r, t) => { const { list, why } = fracSet(r, t); const up = t === 1 || r.yes(); const s = [...list].sort((a, b) => (up ? val(a) - val(b) : val(b) - val(a))).map(raw); return orderTask(`Chạm các phân số theo thứ tự ${dir(up)}.`, s, `${why} Thứ tự đúng là ${s.join(', ')}.`); };
const cmpWord: Gen = (r, t) => {
  const { a: x, b: y } = r.pick(CAST); let [a, b, k]: [F, F, number] = dividing(r);
  if (t === 1) { const d = r.int(5, 10); const [p, q] = r.mix(range(1, d - 1)); [a, b, k] = [[p, d], [q, d], 1]; } else while (same(a, b)) [a, b, k] = dividing(r);
  const more = t < 3 || r.yes(); const aWins = more === val(a) > val(b); const flip = r.yes(); const [n1, n2] = flip ? [y, x] : [x, y];
  return choose(`Hai bạn có hai chai nước như nhau. ${n1} uống ${raw(a)} chai, ${n2} uống ${raw(b)} chai. Bạn nào uống ${more ? 'nhiều' : 'ít'} hơn?`, aWins ? n1 : n2, [aWins ? n2 : n1, 'Bằng nhau'], k === 1 ? `Cùng mẫu số nên chỉ cần so sánh tử số: ${a[0]} và ${b[0]}. ${raw(val(a) > val(b) ? a : b)} lớn hơn.` : `Quy đồng: ${raw(a)} = ${over(a, b[1])}. Vì ${over(a, b[1])} ${signOf(a, b)} ${raw(b)} nên ${raw(val(a) > val(b) ? a : b)} lớn hơn.`, t === 1 ? { k: 'bars', fracs: [a, b] } : undefined);
};

const addFrac: Gen = (r, t) => {
  if (t === 1) { const d = r.int(4, 12); const s = r.int(2, d); const a = r.int(1, s - 1); const b = s - a; return pickF(`${a}/${d} + ${b}/${d} = ?`, [s, d], [[s, 2 * d], [s + 1, d], [s, d + 1]], `Giữ nguyên mẫu số ${d}, cộng tử số: ${a} + ${b} = ${s}. Ta được ${low(s, d)}.`, { k: 'bars', fracs: [[a, d], [b, d]] }); }
  const [x, y, k] = dividing(r); const d = y[1]; const m = x[0] * k;
  if (t === 2) { const s = m + y[0]; const [p, q] = r.mix([x, y]); return pickF(`${p.join('/')} + ${q.join('/')} = ?`, [s, d], [[x[0] + y[0], x[1] + d], [x[0] + y[0], d], [s + 1, d]], `Quy đồng: ${x.join('/')} = ${m}/${d}. Cộng tử số: ${m} + ${y[0]} = ${s}. Ta được ${low(s, d)}.`); }
  const c = r.int(1, d - 1); const s = m + y[0] + c;
  return pickF(`${x.join('/')} + ${y.join('/')} + ${c}/${d} = ?`, [s, d], [[x[0] + y[0] + c, d], [x[0] + y[0] + c, x[1] + 2 * d], [s + 1, d]], `Quy đồng: ${x.join('/')} = ${m}/${d}. Cộng tử số: ${m} + ${y[0]} + ${c} = ${s}. Ta được ${low(s, d)}.`);
};
const subFrac: Gen = (r, t) => {
  if (t === 1) { const d = r.int(5, 12); const a = r.int(3, d - 1); const b = r.int(1, a - 1); return pickF(`${a}/${d} − ${b}/${d} = ?`, [a - b, d], [[a + b, d], [a - b, 2 * d], [a - b + 1, d]], `Giữ nguyên mẫu số ${d}, trừ tử số: ${a} − ${b} = ${a - b}. Ta được ${low(a - b, d)}.`, { k: 'frac', n: a, d, style: 'bar' }); }
  if (t === 3) { const [n, d] = proper(r, 3, 9); const w = r.int(1, 4); return pickF(`${w} − ${n}/${d} = ?`, [w * d - n, d], [[w * d + n, d], [Math.abs(w - n), d], [w * d - n + 1, d]], `Viết ${w} = ${w * d}/${d}. Trừ tử số: ${w * d} − ${n} = ${w * d - n}. Ta được ${low(w * d - n, d)}.`); }
  let [x, y, k] = dividing(r); while (x[0] * k === y[0]) [x, y, k] = dividing(r); const d = y[1]; const m = x[0] * k; const s = Math.abs(m - y[0]); const [p, q] = m > y[0] ? [x, y] : [y, x];
  return pickF(`${p.join('/')} − ${q.join('/')} = ?`, [s, d], [[Math.abs(x[0] - y[0]), d - x[1]], [Math.abs(x[0] - y[0]), d], [m + y[0], d], [s + 1, d]], `Quy đồng: ${x.join('/')} = ${m}/${d}. Trừ tử số: ${Math.max(m, y[0])} − ${Math.min(m, y[0])} = ${s}. Ta được ${low(s, d)}.`);
};
const holeFrac: Gen = (r, t) => {
  let [x, y, k] = dividing(r); while (x[0] * k <= y[0]) [x, y, k] = dividing(r); const d = y[1]; const m = x[0] * k; const s = m - y[0];
  if (t === 1) { const e = r.int(5, 12); const c = r.int(3, e - 1); const a = r.int(1, c - 1); return pickF(`? + ${a}/${e} = ${c}/${e}`, [c - a, e], [[c + a, e], [c - a, 2 * e], [c - a + 1, e]], `Lấy tổng trừ số hạng đã biết: ${c} − ${a} = ${c - a}, mẫu số là ${e}. Ta được ${low(c - a, e)}.`); }
  if (t === 2) return pickF(r.yes() ? `? + ${y.join('/')} = ${x.join('/')}` : `${x.join('/')} − ? = ${y.join('/')}`, [s, d], [[m + y[0], d], [Math.abs(x[0] - y[0]), d], [s + 1, d]], `Lấy ${x.join('/')} trừ ${y.join('/')}. Quy đồng ${x.join('/')} = ${m}/${d}, rồi ${m} − ${y[0]} = ${s}. Ta được ${low(s, d)}.`);
  return pickF(`? − ${y.join('/')} = ${x.join('/')}`, [m + y[0], d], [[s, d], [x[0] + y[0], d], [x[0] + y[0], x[1] + d]], `Số bị trừ bằng hiệu cộng số trừ. Quy đồng ${x.join('/')} = ${m}/${d}, rồi ${m} + ${y[0]} = ${m + y[0]}. Ta được ${low(m + y[0], d)}.`);
};
const JOBS = [['Đậu lát gạch sân', 'sân', 'lát'], ['Bơ dọn đường rừng', 'con đường', 'dọn'], ['Cam sơn thuyền cứu hộ', 'thuyền', 'sơn']] as const;
const partsWord: Gen = (r, t) => {
  const [job, whole, verb] = r.pick(JOBS); let [x, y, k] = dividing(r); while (x[0] * k + y[0] >= y[1]) [x, y, k] = dividing(r); const d = y[1]; const m = x[0] * k; const s = m + y[0];
  if (t === 1) { const e = r.int(5, 10); const c = r.int(2, e - 1); const a = r.int(1, c - 1); return pickF(`${job}. Buổi sáng ${verb} ${a}/${e} ${whole}, buổi chiều ${verb} ${c - a}/${e} ${whole}. Cả ngày ${verb} được mấy phần ${whole}?`, [c, e], [[c, 2 * e], [c + 1, e], [e - c, e]], `Cộng hai buổi, giữ nguyên mẫu số ${e}: ${a} + ${c - a} = ${c}. Ta được ${low(c, e)}.`, { k: 'bars', fracs: [[a, e], [c - a, e]] }); }
  if (t === 2) return pickF(`${job}. Buổi sáng ${verb} ${x.join('/')} ${whole}, buổi chiều ${verb} ${y.join('/')} ${whole}. Cả ngày ${verb} được mấy phần ${whole}?`, [s, d], [[x[0] + y[0], x[1] + d], [x[0] + y[0], d], [d - s, d]], `Quy đồng: ${x.join('/')} = ${m}/${d}. Cộng tử số: ${m} + ${y[0]} = ${s}. Ta được ${low(s, d)}.`);
  return pickF(`${job}. Buổi sáng ${verb} ${x.join('/')} ${whole}, buổi chiều ${verb} ${y.join('/')} ${whole}. Còn lại mấy phần chưa ${verb}?`, [d - s, d], [[s, d], [d - s + 1, d], [x[0] + y[0], x[1] + d]], `Cả ngày làm được ${m}/${d} + ${y[0]}/${d} = ${s}/${d}. Cả công việc là ${d}/${d}, nên còn ${low(d - s, d)}.`);
};
const paintSum: Gen = (r, t) => {
  const [cols, rows] = r.pick(GRIDS.slice(t === 1 ? 0 : 1, t === 1 ? 5 : 9)); const all = cols * rows; const ds = [2, 3, 4, 5, 6, 8, 10, 12].filter((x) => all % x === 0 && x <= all);
  const pairs = ds.flatMap((a) => ds.filter((b) => (t === 1 ? a === b && b > 3 : b > a && b % a === 0)).map((b): P => [a, b])); if (!pairs.length) return paintSum(r, t); const [a, b] = r.pick(pairs); const top = r.pick(range(1, a - 1).filter((n) => n / a < (t === 1 ? 0.7 : 1))); const left = all - (all / a) * top; const n = r.int(1, Math.max(1, Math.ceil(left / (all / b)) - 1));
  const [p, q] = [(all / a) * top, (all / b) * n]; const need = t === 3 ? all - p - q : p + q; if (need < 1) return paintSum(r, t);
  const sums = `${top}/${a} của ${all} ô là ${p} ô, ${n}/${b} của ${all} ô là ${q} ô.`;
  return { ask: t === 3 ? `Tô màu lưới sao cho phần không tô bằng ${top}/${a} + ${n}/${b} của lưới.` : `Tô màu ${top}/${a} + ${n}/${b} của lưới.`, answer: String(need), why: t === 3 ? `${sums} Phải tô ${all} − ${p} − ${q} = ${need} ô.` : `${sums} Tất cả là ${p} + ${q} = ${need} ô.`, make: { k: 'paint', cols, rows, need } };
};

const mulFrac: Gen = (r, t) => {
  const [a, b] = [proper(r, 2, t === 1 ? 5 : 9), proper(r, 2, t === 1 ? 5 : 7)];
  if (t === 2) { const k = r.int(2, 9); const s = a[0] * k; return pickF(r.yes() ? `${a.join('/')} × ${k} = ?` : `${k} × ${a.join('/')} = ?`, [s, a[1]], [[s, a[1] * k], [a[0] + k, a[1]], [a[0], a[1] * k]], `Nhân số tự nhiên với tử số, giữ nguyên mẫu số: ${a[0]} × ${k} = ${s}. Ta được ${low(s, a[1])}.`); }
  if (t === 1) { const [n, d] = [a[0] * b[0], a[1] * b[1]]; return pickF(`${a.join('/')} × ${b.join('/')} = ?`, [n, d], [[a[0] + b[0], a[1] + b[1]], [n, Math.max(a[1], b[1])], [a[0] * b[1], a[1] * b[0]]], `Tử số nhân tử số: ${a[0]} × ${b[0]} = ${n}. Mẫu số nhân mẫu số: ${a[1]} × ${b[1]} = ${d}. Ta được ${low(n, d)}.`); }
  const [x, d] = [r.int(2, 9), r.int(3, 11)]; let n = r.int(1, 9); while (n === d || n === x) n = r.int(1, 9); const m = r.pick(range(2, 11).filter((v) => v !== x && v !== d && v !== n));
  return pickF(`${n}/${m} × ${m}/${d} = ?`, [n, d], [[n + m, m + d], [n * d, m * m], [n * m, d], [n + 1, d]], `Số ${m} có ở cả tử số và mẫu số nên rút gọn ngay được, còn lại ${low(n, d)}.`);
};
const divFrac: Gen = (r, t) => {
  const [a, b] = [proper(r, 2, t === 1 ? 6 : 8), proper(r, 2, 6)];
  if (t === 1) { const [n, d] = [a[0] * b[1], a[1] * b[0]]; return pickF(`${a.join('/')} : ${b.join('/')} = ?`, [n, d], [[a[0] * b[0], a[1] * b[1]], [d, n], [n + 1, d]], `Nhân với phân số đảo ngược của số chia: ${a.join('/')} × ${b[1]}/${b[0]} = ${n}/${d}.${gcd(n, d) > 1 ? ` Rút gọn được ${frac(n, d)}.` : ''}`); }
  const k = r.int(2, 9);
  if (t === 2) return pickF(`${a.join('/')} : ${k} = ?`, [a[0], a[1] * k], [[a[0] * k, a[1]], [a[0], a[1] + k], [a[0] * k, a[1] * k + 1]], `Chia cho ${k} là nhân với 1/${k}: ${a.join('/')} × 1/${k} = ${a[0]}/${a[1] * k}.${gcd(a[0], a[1] * k) > 1 ? ` Rút gọn được ${frac(a[0], a[1] * k)}.` : ''}`);
  if (r.yes()) return pickF(`${k} : ${b.join('/')} = ?`, [k * b[1], b[0]], [[k * b[0], b[1]], [b[0], k * b[1]], [k * b[1] + 1, b[0]]], `Nhân ${k} với phân số đảo ngược: ${k} × ${b[1]}/${b[0]} = ${k * b[1]}/${b[0]}.${gcd(k * b[1], b[0]) > 1 ? ` Rút gọn được ${frac(k * b[1], b[0])}.` : ''}`.replace(/(\d+)\/1(?!\d)/g, '$1'));
  const [n, d] = [a[0] * b[0], a[1] * b[1]];
  return pickF(`? : ${a.join('/')} = ${b.join('/')}`, [n, d], [[b[0] * a[1], b[1] * a[0]], [b[1] * a[0], b[0] * a[1]], [n + 1, d]], `Số bị chia bằng thương nhân số chia: ${b.join('/')} × ${a.join('/')} = ${n}/${d}.${gcd(n, d) > 1 ? ` Rút gọn được ${frac(n, d)}.` : ''}`);
};
const mulWordF: Gen = (r, t) => {
  if (t === 1) { const [a, b] = [proper(r, 2, 6), proper(r, 2, 6)]; const [x, y] = val(a) >= val(b) ? [a, b] : [b, a]; if (same(x, y)) return mulWordF(r, t); const [n, d] = [x[0] * y[0], x[1] * y[1]]; const s = 150; return pickF(`Tấm gỗ hình chữ nhật có chiều dài ${x.join('/')} m, chiều rộng ${y.join('/')} m. Diện tích tấm gỗ là bao nhiêu mét vuông?`, [n, d], [[x[0] + y[0], x[1] + y[1]], [n, x[1] + y[1]], [n + 1, d]], `Diện tích bằng chiều dài nhân chiều rộng: ${x.join('/')} × ${y.join('/')} = ${n}/${d}.${gcd(n, d) > 1 ? ` Rút gọn được ${frac(n, d)}.` : ''}`, rectFig(1, val(y) / val(x), [`${x.join('/')} m`, `${y.join('/')} m`], s)); }
  const [n, d] = proper(r, 2, 5); const k = r.int(2, 6);
  if (t === 2) { const c = r.int(3, 12); return pickF(`Mỗi chai chứa ${n}/${d} l nước. Hỏi ${c} chai chứa tất cả bao nhiêu lít nước?`, [n * c, d], [[n * c, d * c], [n + c, d], [n * c + 1, d]], `Lấy lượng nước mỗi chai nhân với số chai: ${n}/${d} × ${c} = ${n * c}/${d}.${gcd(n * c, d) > 1 ? ` Rút gọn được ${frac(n * c, d)}.` : ''}`); }
  return num(r, `Có ${n * k} l nước, rót đều vào các ca, mỗi ca ${n}/${d} l. Rót được bao nhiêu ca nước?`, d * k, `Lấy ${n * k} : ${n}/${d}, tức là ${n * k} × ${d} : ${n} = ${d * k}. Được ${d * k} ca.`, { slips: [n * k, d * k + d, n * k + d] });
};
const paintMul: Gen = (r, t) => {
  if (t === 3) { const d = r.int(3, 7); const k = r.int(2, 5); const n = r.pick(range(2, d - 1)); return { ask: `Tô màu phần bằng ${n}/${d} : ${k} của lưới.`, answer: String(n), why: `Tính ${n}/${d} : ${k}, được ${n}/${d * k}. Lưới có ${d * k} ô nên tô ${n} ô.`, make: { k: 'paint', cols: d, rows: k, need: n } }; }
  const [a, b] = [proper(r, 2, t === 1 ? 3 : 5), proper(r, 3, t === 1 ? 5 : 8)]; const [n, d] = [a[0] * b[0], a[1] * b[1]];
  return { ask: `Tô màu phần bằng ${a.join('/')} × ${b.join('/')} của lưới.`, answer: String(n), why: `${a.join('/')} × ${b.join('/')} = ${n}/${d}. Lưới có ${d} ô nên tô ${n} ô.`, make: { k: 'paint', cols: b[1], rows: a[1], need: n } };
};

/* ---------- Geometry ---------- */
const KIND = ['Góc nhọn', 'Góc vuông', 'Góc tù', 'Góc bẹt'];
const kindOf = (d: number) => (d < 90 ? 0 : d === 90 ? 1 : d < 180 ? 2 : 3);
const kindWhy = (d: number) => [`${d}° bé hơn 90° nên là góc nhọn.`, 'Góc vuông có số đo đúng bằng 90°.', `${d}° lớn hơn 90° và bé hơn 180° nên là góc tù.`, 'Góc bẹt có số đo 180°, hai cạnh nằm trên một đường thẳng.'][kindOf(d)];
const degOf = (r: Rand, k: number) => (k === 0 ? r.int(4, 14) * 5 : k === 1 ? 90 : k === 2 ? r.int(22, 32) * 5 : 180);
const angleKind: Gen = (r, t) => {
  if (t === 3) { const h = r.int(1, 11); const d = Math.min(h, 12 - h) * 30; return r.yes() ? choose(`Lúc ${h} giờ, hai kim đồng hồ tạo thành góc gì?`, KIND[kindOf(d)], KIND, `Hai số liền nhau trên mặt đồng hồ cách nhau 30°. Góc này là ${d / 30} × 30 = ${d} độ.`, { k: 'clock', h, m: 0 }) : num(r, `Lúc ${h} giờ, góc giữa hai kim đồng hồ là bao nhiêu độ?`, d, `Hai số liền nhau trên mặt đồng hồ cách nhau 30°. Góc này là ${d / 30} × 30 = ${d} độ.`, { pic: { k: 'clock', h, m: 0 }, unit: 'độ', slips: [d / 30 * 10, d + 30, d - 30].filter((x) => x > 0) }); }
  const d = t === 1 ? degOf(r, r.int(0, 3)) : r.pick([90, 180, 89, 91, 179, r.int(12, 88), r.int(92, 178), r.int(92, 178)]);
  return t === 1 ? choose('Đây là góc gì?', KIND[kindOf(d)], KIND, kindWhy(d), { k: 'angle', deg: d }) : choose(`Góc có số đo ${d}° là góc gì?`, KIND[kindOf(d)], KIND, kindWhy(d));
};
const findAngle: Gen = (r, t) => {
  const k = t === 1 ? r.int(0, 3) : r.int(0, 2); const pic = (d: number) => ({ id: `${d}°`, pic: { k: 'angle', deg: d } as Pic }); const d = degOf(r, k);
  if (t === 1) return choosePic(`Đâu là ${KIND[k].toLowerCase()}?`, pic(d), r.mix([0, 1, 2, 3].filter((x) => x !== k)).map((x) => pic(degOf(r, x))), kindWhy(d));
  const list = r.mix([30, 60, 90, 120, 150, 180]).slice(0, t === 2 ? 3 : 4); const big = r.yes(); const best = big ? Math.max(...list) : Math.min(...list);
  if (t === 2) return choosePic(`Góc nào ${big ? 'lớn nhất' : 'bé nhất'}?`, pic(best), list.filter((x) => x !== best).map(pic), `Góc mở càng rộng thì càng lớn, không phụ thuộc cạnh dài hay ngắn. Góc cần tìm khoảng ${best}°.`);
  return choosePic(`Góc nào có số đo khoảng ${list[0]}°?`, pic(list[0]), list.slice(1).map(pic), `Góc vuông là 90°, góc bẹt là 180°. So với hai góc đó, ta nhận ra góc khoảng ${list[0]}°.`);
};
const ray = (deg: number, len: number): P => { const a = (deg * Math.PI) / 180; return [Math.round(len * Math.cos(a)), -Math.round(len * Math.sin(a))]; };
const splitAngle: Gen = (r, t) => {
  const all = t === 1 ? 90 : 180; const parts = t === 3 ? [r.int(7, 13) * 5, r.int(7, 13) * 5] : [r.int(6, all / 5 - 6) * 5]; const last = all - parts.reduce((a, b) => a + b, 0); let at = 0; const O: P = [0, 0];
  const lines = [...parts.map(String), ''].map((_, i) => { const w = i < parts.length ? parts[i] : last; const mid = at + w / 2; at += w; return { a: O, b: ray(at, 115), text: i < parts.length ? `${w}°` : '?', at: ray(mid, 68) }; });
  return num(r, `${all === 90 ? 'Góc vuông' : 'Góc bẹt'} trong hình được chia thành ${parts.length + 1} góc. Góc có dấu hỏi là bao nhiêu độ?`, last, `Cả ${all === 90 ? 'góc vuông' : 'góc bẹt'} là ${all}°. Góc còn lại là ${[all, ...parts].join(' − ')} = ${last} độ.`, { unit: 'độ', pic: { k: 'fig', fig: { pts: [O, [115, 0]], lines } }, slips: [all === 90 ? 180 - parts[0] : t === 3 ? 180 - parts[0] : Math.abs(90 - parts[0]) || 90, last + 10, last - 10] });
};
const sortAngle: Gen = (r, t) => { const list = t === 1 ? [degOf(r, 0), 90, degOf(r, 2)] : r.mix(range(3, 35).map((x) => x * 5)).filter((x) => x !== 90).slice(0, t === 2 ? 4 : 3); const all = (t === 3 ? [...list, 90, 180] : list).sort((a, b) => a - b); const up = t < 3 || r.yes(); const s = (up ? all : [...all].reverse()).map((d) => (t === 3 && d === 90 ? 'góc vuông' : t === 3 && d === 180 ? 'góc bẹt' : `${d}°`)); return orderTask(`Chạm các góc theo thứ tự ${dir(up)}.`, s, t === 3 ? `Góc vuông là 90°, góc bẹt là 180°. ${up ? 'Góc bé nhất' : 'Góc lớn nhất'} đứng đầu.` : `So sánh số đo: ${s.join(', ')}.`); };

const REL = ['Song song', 'Vuông góc', 'Cắt nhau, không vuông góc'];
const twoLines = (kind: number, turn: number): Pic => { const p = (d: number, len: number): P => ray(d, len); const [a, u] = [p(turn, 85), p(turn + 90, 28)]; if (kind === 0) return { k: 'fig', fig: { pts: [], lines: [1, -1].map((s) => ({ a: [a[0] + s * u[0], a[1] + s * u[1]] as P, b: [-a[0] + s * u[0], -a[1] + s * u[1]] as P })) } }; const b = p(turn + (kind === 1 ? 90 : 52), 70); return { k: 'fig', fig: { pts: [], lines: [{ a, b: [-a[0], -a[1]] }, { a: b, b: [-b[0], -b[1]] }] } }; };
const RECT = ['A', 'B', 'C', 'D']; const QUAD: Record<'rect' | 'para', P[]> = { rect: [[0, 0], [170, 0], [170, 95], [0, 95]], para: [[45, 0], [190, 0], [145, 90], [0, 90]] };
const NAMES4 = [RECT, ['M', 'N', 'P', 'Q']];
const linesRel: Gen = (r, t) => {
  if (t < 3) { const k = r.int(0, 2); return choose('Hai đường thẳng trong hình như thế nào với nhau?', REL[k], REL, ['Hai đường thẳng luôn cách đều nhau, kéo dài mãi cũng không cắt nhau nên song song.', 'Hai đường thẳng cắt nhau và tạo thành góc vuông nên vuông góc với nhau.', 'Hai đường thẳng cắt nhau nhưng góc tạo thành không phải góc vuông.'][k], twoLines(k, t === 1 ? r.pick([0, 90]) : r.int(2, 16) * 10 + 5)); }
  const n = r.pick(NAMES4); const i = r.int(0, 3); const s = (k: number) => n[k % 4] + n[(k + 1) % 4]; const across = [n[0] + n[2], n[1] + n[3]]; const pic: Pic = { k: 'fig', fig: { pts: QUAD.rect, names: n, lines: [{ a: QUAD.rect[0], b: QUAD.rect[2] }, { a: QUAD.rect[1], b: QUAD.rect[3] }] } };
  if (r.yes()) return choose(`${n.join('')} là hình chữ nhật. Đoạn thẳng nào song song với cạnh ${s(i)}?`, s(i + 2), [s(i + 1), ...across], `Trong hình chữ nhật, hai cạnh đối diện song song với nhau. Đối diện cạnh ${s(i)} là cạnh ${s(i + 2)}.`, pic);
  const next = r.pick([1, 3]); return choose(`${n.join('')} là hình chữ nhật. Đoạn thẳng nào vuông góc với cạnh ${s(i)}?`, s(i + next), [s(i + 2), ...across], `Bốn góc của hình chữ nhật đều là góc vuông, nên cạnh ${s(i + next)} vuông góc với cạnh ${s(i)}.`, pic);
};
const QUADS: [Shape, string][] = [['parallelogram', 'hình bình hành'], ['rhombus', 'hình thoi'], ['rect', 'hình chữ nhật'], ['trapezoid', 'hình thang'], ['triangle', 'hình tam giác']];
const FACTS: [string, string, string[]][] = [
  ['Hình thoi có đặc điểm nào?', 'Bốn cạnh bằng nhau', ['Bốn góc vuông', 'Chỉ có một cặp cạnh song song', 'Ba cạnh']], ['Hình bình hành có đặc điểm nào?', 'Hai cặp cạnh đối diện song song', ['Luôn có bốn góc vuông', 'Bốn cạnh luôn bằng nhau', 'Chỉ có một cặp cạnh song song']],
  ['Hình nào luôn có bốn cạnh bằng nhau?', 'Hình thoi', ['Hình chữ nhật', 'Hình bình hành', 'Hình tam giác']], ['Hình nào luôn có bốn góc vuông?', 'Hình chữ nhật', ['Hình thoi', 'Hình bình hành', 'Hình tam giác']],
];
const quadName: Gen = (r, t) => {
  if (t === 1) { const i = r.int(0, 1); const c = r.mix(['#ff8a1f', '#2f7df6', '#35b64a', '#ff7fc0']); const pic = ([s]: [Shape, string], k: number) => ({ id: s, pic: { k: 'shape', shape: s, color: c[k] } as Pic }); return choosePic(`Đâu là ${QUADS[i][1]}?`, pic(QUADS[i], 0), r.mix(i ? QUADS.filter((_, k) => k !== i && k !== 3) : [...QUADS.slice(3), ['pentagon', 'hình ngũ giác'] as [Shape, string]]).map((q, k) => pic(q, k + 1)), i ? 'Hình thoi có hai cặp cạnh đối diện song song và bốn cạnh bằng nhau.' : 'Hình bình hành có hai cặp cạnh đối diện song song và bằng nhau.'); }
  if (t === 2) { const [ask, a, w] = r.pick(FACTS); return choose(ask, a, w, a === 'Hình chữ nhật' ? 'Hình chữ nhật có bốn góc vuông, các hình kia thì không phải lúc nào cũng có.' : /thoi/i.test(ask + a) ? 'Hình thoi có hai cặp cạnh đối diện song song và bốn cạnh bằng nhau.' : 'Hình bình hành có hai cặp cạnh đối diện song song và bằng nhau.'); }
  const n = r.int(4, 25); return num(r, `Hình thoi có chu vi ${n * 4} cm. Mỗi cạnh dài bao nhiêu xăng-ti-mét?`, n, `Hình thoi có 4 cạnh bằng nhau, nên mỗi cạnh dài ${n * 4} : 4 = ${n} cm.`, { unit: 'cm', slips: [n * 2, n * 4 - 4, n + 1], pic: { k: 'shape', shape: 'rhombus', color: '#ff8a1f' } });
};
const quadSide: Gen = (r, t) => {
  const n = r.pick(NAMES4); const w = r.int(6, 15); const k = r.int(3, w - 1); const name = (i: number) => n[i % 4] + n[(i + 1) % 4]; const rh = r.yes(0.4);
  const s = 150 / w; const h = Math.max(45, k * s * 0.9); const lean = Math.sqrt(Math.max(0, (k * s) ** 2 - h ** 2)) || 20; const base: P[] = [[lean, 0], [lean + 150, 0], [150, h], [0, h]].map(([x, y]): P => [Math.round(x), Math.round(y)]); const rhomb: P[] = [[95, 0], [190, 60], [95, 120], [0, 60]];
  const what = rh ? 'hình thoi' : 'hình bình hành';
  if (t === 1) { const i = rh ? r.int(1, 3) : r.int(2, 3); return num(r, `${n.join('')} là ${what}. Cạnh ${name(i)} dài bao nhiêu xăng-ti-mét?`, rh || i === 2 ? w : k, rh ? `Hình thoi có bốn cạnh bằng nhau, nên cạnh ${name(i)} cũng dài ${w} cm.` : `Hai cạnh đối diện của hình bình hành bằng nhau. Cạnh ${name(i)} dài bằng cạnh ${name(i - 2)}, là ${i === 2 ? w : k} cm.`, { unit: 'cm', slips: rh ? [w * 2, w * 4, w - 1] : [i === 2 ? k : w, w + k, w - k], pic: { k: 'fig', fig: { pts: rh ? rhomb : base, names: n, sides: [`${w} cm`], lines: rh ? [] : [beside(base[1], base[2], `${k} cm`)], wide: 215 } } }); }
  if (t === 2) { const p = rh ? w * 4 : (w + k) * 2; return num(r, `${n.join('')} là ${what}. Tính chu vi của hình.`, p, rh ? `Hình thoi có 4 cạnh bằng nhau: chu vi là ${w} × 4 = ${p} cm.` : `Các cạnh đối diện bằng nhau, nên chu vi là (${w} + ${k}) × 2 = ${p} cm.`, { unit: 'cm', slips: rh ? [w * 2, w * w, w * 4 + 2] : [w + k, w * k, p + 2], pic: { k: 'fig', fig: { pts: rh ? rhomb : base, names: n, sides: [`${w} cm`], lines: rh ? [] : [beside(base[1], base[2], `${k} cm`)], wide: 215 } } }); }
  const p = (w + k) * 2; return num(r, `Hình bình hành ${n.join('')} có chu vi ${p} cm, cạnh ${name(0)} dài ${w} cm. Cạnh ${name(1)} dài bao nhiêu xăng-ti-mét?`, k, `Nửa chu vi là ${p} : 2 = ${w + k} cm. Cạnh ${name(1)} dài ${w + k} − ${w} = ${k} cm.`, { unit: 'cm', slips: [p - w, w, p - 2 * w] });
};
const around: Gen = (r, t) => {
  const a = r.int(5, 30); const b = r.pick(range(3, 25).filter((x) => x !== a));
  if (t === 1) return num(r, `Hình thoi có cạnh dài ${a} cm. Chu vi hình thoi là bao nhiêu xăng-ti-mét?`, a * 4, `Hình thoi có 4 cạnh bằng nhau: chu vi là ${a} × 4 = ${a * 4} cm.`, { unit: 'cm', slips: [a * 2, a + 4, a * 4 + 4] });
  if (t === 2) return num(r, `Hình bình hành có hai cạnh kề nhau dài ${a} cm và ${b} cm. Chu vi là bao nhiêu xăng-ti-mét?`, (a + b) * 2, `Mỗi cạnh có một cạnh đối diện bằng nó, nên chu vi là (${a} + ${b}) × 2 = ${(a + b) * 2} cm.`, { unit: 'cm', slips: [a + b, a * 2 + b, (a + b) * 2 + 2] });
  const c = a + b; return num(r, `Một hình thoi và một hình bình hành có chu vi bằng nhau. Hình bình hành có hai cạnh kề nhau dài ${a * 2} cm và ${b * 2} cm. Cạnh hình thoi dài bao nhiêu xăng-ti-mét?`, c, `Chu vi là (${a * 2} + ${b * 2}) × 2 = ${c * 4} cm. Hình thoi có 4 cạnh bằng nhau nên mỗi cạnh dài ${c * 4} : 4 = ${c} cm.`, { unit: 'cm', slips: [c * 2, c * 4, c + 2] });
};

const AREA = ['m²', 'dm²', 'cm²', 'mm²'];
const areaUnit: Gen = (r, t) => {
  const i = r.int(0, 2); const [big, small] = [AREA[i], AREA[i + 1]]; const a = r.int(2, t === 1 ? 9 : 25);
  if (t === 1) return num(r, `${a} ${big} bằng bao nhiêu ${small}?`, a * 100, `Vì 1 ${big} = 100 ${small} nên ${a} ${big} = ${a} × 100 = ${f(a * 100)} ${small}.`, { unit: small, slips: [a * 10, a * 1000, a + 100] });
  if (t === 2) { const b = r.int(1, 99); return num(r, `${a} ${big} ${b} ${small} bằng bao nhiêu ${small}?`, a * 100 + b, `${a} ${big} = ${f(a * 100)} ${small}. Thêm ${b} ${small} nữa, được ${f(a * 100)} + ${b} = ${f(a * 100 + b)}.`, { unit: small, slips: [a * 10 + b, a + b, a * 1000 + b] }); }
  if (r.yes()) return num(r, `${f(a * 100)} ${small} bằng bao nhiêu ${big}?`, a, `Cứ 100 ${small} là 1 ${big}, nên lấy ${f(a * 100)} : 100 = ${a}.`, { unit: big, slips: [a * 10, a * 100 * 100, a * 1000] });
  const j = r.int(0, 1); const c = r.int(2, 9); return num(r, `${c} ${AREA[j]} bằng bao nhiêu ${AREA[j + 2]}?`, c * 10000, `1 ${AREA[j]} = 100 ${AREA[j + 1]} = ${f(10000)} ${AREA[j + 2]}. Vậy ${c} × ${f(10000)} = ${f(c * 10000)}.`, { unit: AREA[j + 2], slips: [c * 100, c * 1000, c * 100000] });
};
/** The text beside a side on the right stands clear of it, and the drawing leaves room for it. */
const beside = (a: P, b: P, text: string) => ({ a, b, text, at: [Math.round((a[0] + b[0]) / 2 + 12 + text.length * 4.5), Math.round((a[1] + b[1]) / 2)] as P });
const rectFig = (a: number, b: number, [top, side]: string[], u = 170 / a): Pic => { const [w, h] = [Math.round(a * u), Math.round(b * u)]; return { k: 'fig', fig: { pts: [[0, 0], [w, 0], [w, h], [0, h]], sides: [top], right: h < 45 ? [] : [0, 1, 2, 3], lines: side ? [beside([w, 0], [w, h], side)] : [], wide: w + (side ? 35 : 0) } }; };
const rectArea: Gen = (r, t) => {
  const u = r.pick(['cm', 'dm', 'm']);
  if (t === 1) { const [a, b] = [r.int(8, 20), r.int(3, 7)]; const sq = r.yes(0.3); const w = sq ? a : b; const h = Math.min(a, 12); return sq ? num(r, `Hình vuông có cạnh ${h} ${u}. Diện tích là bao nhiêu ${u}²?`, h * h, `Diện tích hình vuông bằng cạnh nhân cạnh: ${h} × ${h} = ${h * h}.`, { unit: `${u}²`, slips: [h * 4, h * 2, h * h + 10], pic: rectFig(h, h, [`${h} ${u}`], 110 / h) }) : num(r, `Hình chữ nhật dài ${a} ${u}, rộng ${w} ${u}. Diện tích là bao nhiêu ${u}²?`, a * w, `Diện tích bằng chiều dài nhân chiều rộng: ${a} × ${w} = ${a * w}.`, { unit: `${u}²`, slips: [(a + w) * 2, a + w, a * w + 10], pic: rectFig(a, w, [`${a} ${u}`, `${w} ${u}`]) }); }
  if (t === 2) { const b = r.int(5, 18); const a = b + r.int(2, 15); return r.yes() ? num(r, `Khu vườn hình chữ nhật có chu vi ${2 * (a + b)} m, chiều rộng ${b} m. Diện tích khu vườn là bao nhiêu mét vuông?`, a * b, `Chiều dài là ${2 * (a + b)} : 2 − ${b} = ${a} m. Diện tích là ${a} × ${b} = ${a * b} m².`, { unit: 'm²', slips: [(2 * (a + b) - b) * b, 2 * (a + b) * b, a * b + 10] }) : num(r, `Khu vườn hình chữ nhật có diện tích ${a * b} m², chiều rộng ${b} m. Chiều dài là bao nhiêu mét?`, a, `Lấy diện tích chia cho chiều rộng: ${a * b} : ${b} = ${a} m.`, { unit: 'm', slips: [a * b - b, a + 1, a + 10] }); }
  const [W, H] = [r.int(9, 13), r.int(7, 10)]; const a = r.int(4, W - 4); const h = r.int(3, H - 3); const s = 200 / W; const pts = [[0, 0], [a, 0], [a, H - h], [W, H - h], [W, H], [0, H]].map(([x, y]): P => [Math.round(x * s), Math.round(y * s)]); const area = a * H + (W - a) * h;
  return num(r, 'Tính diện tích của hình có dạng chữ L này.', area, `Cắt dọc thành hai hình chữ nhật: ${a} × ${H} = ${a * H} và (${W} − ${a}) × ${h} = ${(W - a) * h}. Tổng là ${a * H} + ${(W - a) * h} = ${area}.`, { unit: 'cm²', slips: [W * H, a * H + W * h, 2 * (W + H)], pic: { k: 'fig', fig: { pts, sides: [`${a} cm`, '', '', '', `${W} cm`], wide: 235, lines: [beside(pts[3], pts[4], `${h} cm`), { a: pts[5], b: pts[0], text: `${H} cm`, at: [32, Math.round(pts[5][1] / 2)] }] } } });
};
const paintArea: Gen = (r, t) => { const [cols, rows] = r.pick<P>([[6, 4], [8, 5], [7, 4], [6, 5]]); const one = t === 1 ? 1 : t === 2 ? 100 : r.pick([4, 5, 25]); const need = r.int(5, cols * rows - 4); const u = 'cm²'; if (t === 1) return { ask: `Mỗi ô có diện tích 1 ${u}. Tô màu một hình có diện tích ${need} ${u}.`, answer: String(need), why: `Mỗi ô là 1 ${u} nên cần tô ${need} ô.`, make: { k: 'paint', cols, rows, need } };
  if (t === 2) return { ask: `Mỗi ô có diện tích 1 dm². Tô màu một hình có diện tích ${f(need * 100)} ${u}.`, answer: String(need), why: `Vì 1 dm² = 100 ${u} nên cần tô ${f(need * 100)} : 100 = ${need} ô.`, make: { k: 'paint', cols, rows, need } };
  return { ask: `Mỗi ô có diện tích ${one} ${u}. Tô màu một hình có diện tích ${need * one} ${u}.`, answer: String(need), why: `Mỗi ô là ${one} ${u} nên cần tô ${need * one} : ${one} = ${need} ô.`, make: { k: 'paint', cols, rows, need } }; };
const GUESS: [string, number, number][] = [['con tem', 6, 2], ['mặt bàn học', 60, 1], ['phòng ngủ', 15, 0], ['màn hình điện thoại', 90, 2], ['sân bóng rổ', 420, 0], ['bìa quyển vở', 4, 1], ['hạt đậu xanh', 12, 3], ['tấm thẻ ngân hàng', 46, 2], ['lớp học', 50, 0]];
const tiles: Gen = (r, t) => {
  if (t === 1) { const [n, v, i] = r.pick(GUESS); return choose(`Diện tích của ${n} khoảng bao nhiêu?`, `${v} ${AREA[i]}`, AREA.map((u) => `${v} ${u}`), `Hình dung hình vuông có cạnh 1 ${AREA[i].slice(0, -1)}. Diện tích khoảng ${v} ${AREA[i]} là hợp lí.`); }
  const s = t === 2 ? r.pick([2, 3, 4, 5]) : r.pick([20, 50]); const [a, b] = t === 2 ? [r.int(5, 12) * s, r.int(3, 8) * s] : [r.int(4, 8), r.int(2, 4)]; const [L, W] = a > b ? [a, b] : [b, a]; const [x, y] = t === 2 ? [L / s, W / s] : [(L * 100) / s, (W * 100) / s];
  if (t === 2) return num(r, `Mảng tường hình chữ nhật dài ${L} dm, cao ${W} dm được ốp gạch vuông cạnh ${s} dm. Cần bao nhiêu viên gạch?`, x * y, `Mỗi hàng có ${L} : ${s} = ${x} viên, có ${W} : ${s} = ${y} hàng. Cần ${x} × ${y} = ${x * y} viên.`, { slips: [(L * W) / s, x + y, x * y + 10].filter(Number.isInteger) });
  return num(r, `Nền phòng hình chữ nhật dài ${L} m, rộng ${W} m được lát gạch vuông cạnh ${s} cm. Cần bao nhiêu viên gạch?`, x * y, `Đổi ra xăng-ti-mét: mỗi hàng có ${L * 100} : ${s} = ${x} viên, có ${W * 100} : ${s} = ${y} hàng. Cần ${x} × ${y} = ${x * y} viên.`, { slips: [L * W, (L * W * 100) / s, x + y] });
};

const MASS: [string, number][] = [['yến', 10], ['tạ', 100], ['tấn', 1000]];
const massUnit: Gen = (r, t) => {
  const [u, k] = r.pick(MASS); const a = r.int(2, 9);
  if (t === 1) return num(r, `${a} ${u} bằng bao nhiêu kg?`, a * k, `Vì 1 ${u} = ${f(k)} kg nên ${a} ${u} = ${a} × ${f(k)} = ${f(a * k)} kg.`, { unit: 'kg', slips: [a * k * 10, (a * k) / 10, a + k] });
  if (t === 2) { const [[p, m], [q, n]] = r.pick([[MASS[1], MASS[0]], [MASS[2], MASS[1]], [MASS[2], MASS[0]]]); const b = r.int(1, 9); return num(r, `${a} ${p} ${b} ${q} bằng bao nhiêu kg?`, a * m + b * n, `${a} ${p} = ${f(a * m)} kg và ${b} ${q} = ${f(b * n)} kg. Tất cả là ${f(a * m)} + ${f(b * n)} = ${f(a * m + b * n)} kg.`, { unit: 'kg', slips: [a * m + b, (a * 10 + b) * (m === 1000 && n === 10 ? 100 : n / 10), a * n + b * m] }); }
  const [[p, m], [q, n]] = r.pick([[MASS[1], MASS[0]], [MASS[2], MASS[1]], [MASS[2], MASS[0]]]); const b = r.int(12, 95);
  return r.yes() ? num(r, `${a} ${p} bằng bao nhiêu ${q}?`, (a * m) / n, `1 ${p} = ${m / n} ${q}, nên ${a} × ${m / n} = ${(a * m) / n}.`, { unit: q, slips: [a * m, (a * m) / n * 10, a * 10 === (a * m) / n ? a : a * 10] }) : num(r, `${f(b * n)} kg bằng bao nhiêu ${q}?`, b, `Cứ ${n} kg là 1 ${q}, nên lấy ${f(b * n)} : ${n} = ${b}.`, { unit: q, slips: [b * 10, b * n, b + 10] });
};
const seconds: Gen = (r, t) => {
  const a = r.int(2, 9); const s = r.int(1, 11) * 5;
  if (t === 1) return r.yes(0.7) ? num(r, `${a} phút bằng bao nhiêu giây?`, a * 60, `Vì 1 phút = 60 giây nên ${a} × 60 = ${a * 60} giây.`, { unit: 'giây', slips: [a * 100, a * 10, a + 60] }) : num(r, `${a} thế kỉ bằng bao nhiêu năm?`, a * 100, `Vì 1 thế kỉ = 100 năm nên ${a} × 100 = ${a * 100} năm.`, { unit: 'năm', slips: [a * 10, a * 1000, a + 100] });
  if (t === 2) return num(r, `${a} phút ${s} giây bằng bao nhiêu giây?`, a * 60 + s, `${a} phút = ${a * 60} giây. Thêm ${s} giây, được ${a * 60} + ${s} = ${a * 60 + s} giây.`, { unit: 'giây', slips: [a * 100 + s, a + s, a * 60 + s + 10] });
  const x = 60 + r.int(1, 11) * 5; const y = r.int(13, 23) * 5; const total = x + y;
  return r.yes() ? choose(`${a * 60 + s} giây bằng bao nhiêu phút, bao nhiêu giây?`, `${a} phút ${s} giây`, [`${a + 1} phút ${s} giây`, `${a - 1} phút ${s} giây`, `${a} phút ${s === 30 ? 20 : 60 - s} giây`], `${a} phút = ${a * 60} giây. Còn lại ${a * 60 + s} − ${a * 60} = ${s} giây.`) : num(r, `Mơ bay vòng thứ nhất hết 1 phút ${x - 60} giây, vòng thứ hai hết ${y} giây. Cả hai vòng hết bao nhiêu giây?`, total, `Đổi vòng thứ nhất ra giây: 60 + ${x - 60} = ${x}. Cả hai vòng: ${x} + ${y} = ${total} giây.`, { unit: 'giây', slips: [100 + x - 60 + y, x - 60 + y, total + 10] });
};
const century: Gen = (r, t) => {
  const c = r.int(11, 21); const end = c * 100; const y = t === 1 ? end - 100 + r.int(2, c === 21 ? 26 : 99) : r.pick([end - 99, end - 99, end, end, end - 100 + r.int(2, 99)]);
  if (t < 3) { const real = Math.ceil(y / 100); return num(r, `Năm ${y} thuộc thế kỉ thứ mấy?`, real, `Thế kỉ ${real} kéo dài từ năm ${real * 100 - 99} đến hết năm ${real * 100}, nên có năm ${y}.`, { slips: [real - 1, real + 1, real + 2] }); }
  const first = r.yes(); const right = first ? end - 99 : end; return choose(`Thế kỉ ${c} ${first ? 'bắt đầu từ' : 'kết thúc vào'} năm nào?`, String(right), first ? [String(end - 100), String(end + 1), String(end - 98)] : [String(end - 1), String(end - 100), String(end + 100)], `Thế kỉ thứ nhất là từ năm 1 đến năm 100. Vậy thế kỉ ${c} từ năm ${end - 99} đến năm ${end}.`);
};
const sortMass: Gen = (r, t) => { const seen = new Map<number, string>(); while (seen.size < (t === 1 ? 3 : 4)) { const [u, k] = r.pick(MASS); const a = r.int(2, t === 1 ? 9 : 30); const kg = t === 3 && k > 10 && r.yes() ? a * k + 10 * r.int(1, 9) : a * k; if (kg > 9000 || seen.has(kg) || (t > 1 && (kg < 100 || kg > 3500))) continue; seen.set(kg, kg !== a * k ? `${a} ${u} ${(kg - a * k) / 10} yến` : r.yes(0.3) ? `${f(kg)} kg` : `${a} ${u}`); } const up = t < 3 || r.yes(); const all = [...seen].sort((a, b) => (up ? a[0] - b[0] : b[0] - a[0])); return orderTask(`Chạm các khối lượng theo thứ tự ${dir(up)}.`, all.map((x) => x[1]), `Đổi tất cả ra ki-lô-gam, thứ tự đúng là: ${all.map((x) => f(x[0])).join(', ')}.`); };

/* ---------- Word problems ---------- */
const listed = (a: (number | string)[]) => `${a.slice(0, -1).join(', ')} và ${a[a.length - 1]}`;
/** Different numbers whose average is whole. */
const spread = (r: Rand, n: number, lo: number, hi: number, step = 1): number[] => { for (;;) { const a = r.mix(range(lo, hi)).slice(0, n); if (a.reduce((s, x) => s + x, 0) % n === 0) return a.map((x) => x * step); } };
const total = (a: number[]) => a.reduce((s, x) => s + x, 0);
const average: Gen = (r, t) => {
  const n = t === 1 ? r.int(2, 3) : t === 2 ? r.int(3, 4) : r.int(3, 4); const a = spread(r, n, t === 1 ? 6 : 20, t === 1 ? 30 : 90); const s = total(a); const m = s / n;
  if (t === 3) { const known = a.slice(1); return num(r, `Trung bình cộng của ${n} số là ${m}. Biết ${n - 1} số là ${listed(known)}. Số còn lại là số nào?`, a[0], `Tổng ${n} số là ${m} × ${n} = ${s}. Số còn lại là ${s} − ${known.join(' − ')} = ${a[0]}.`, { slips: [m, a[0] + 10, a[0] - 1] }); }
  return num(r, `Trung bình cộng của ${listed(a)} là bao nhiêu?`, m, `Tổng là ${a.join(' + ')} = ${s}. Có ${n} số nên chia cho ${n}: ${s} : ${n} = ${m}.`, { slips: [s, n === 2 ? m + 2 : Math.round(s / 2), m + 1, m - 1] });
};
const PUPS = ['Bim', 'Mơ', 'Tia', 'Đậu'];
const bars = (v: number[], who = PUPS): Pic => ({ k: 'chart', type: 'columns', items: v.map((x, i) => ({ name: who[i], v: x })) });
/** Tops of columns that sit exactly on a drawn line. */
const heights = (r: Rand, n: number, whole = true): number[] => { for (;;) { const ten = r.yes() ? 10 : 5; const a = range(1, n).map(() => r.int(1, 6) * ten); if (Math.max(...a) >= 4 * ten && new Set(a).size === n && (!whole || total(a) % n === 0)) return a; } };
const chartMean: Gen = (r, t) => {
  if (t === 3) { const a = heights(r, 3); const m = total(a) / 3 + r.int(1, 5); const x = 4 * m - total(a); return num(r, `Biểu đồ cho biết số cây ba bạn đã trồng. Đậu phải trồng bao nhiêu cây để trung bình cả bốn bạn trồng ${m} cây?`, x, `Bốn bạn cần ${m} × 4 = ${m * 4} cây. Ba bạn đã trồng ${total(a)} cây, nên Đậu trồng ${m * 4} − ${total(a)} = ${x} cây.`, { pic: bars(a), slips: [m, x + 10, m * 4] }); }
  const a = heights(r, t === 1 ? 3 : 4); const m = total(a) / a.length;
  return num(r, 'Biểu đồ cho biết số cây mỗi bạn trồng. Trung bình mỗi bạn trồng bao nhiêu cây?', m, `Tổng là ${a.join(' + ')} = ${total(a)} cây. Có ${a.length} bạn nên ${total(a)} : ${a.length} = ${m} cây.`, { pic: bars(a), slips: [total(a), Math.max(...a), m + 5] });
};
const evenMean: Gen = (r, t) => {
  if (t === 3) { const a = r.int(1, 20); const b = a + 2 * r.int(10, 40); return num(r, `Trung bình cộng của tất cả các số tự nhiên từ ${a} đến ${b} là bao nhiêu?`, (a + b) / 2, `Dãy số cách đều nên lấy số đầu cộng số cuối rồi chia 2: (${a} + ${b}) : 2 = ${(a + b) / 2}.`, { slips: [a + b, b - a, (b - a) / 2] }); }
  const n = t === 1 ? 3 : 5; const d = r.int(1, t === 1 ? 5 : 9); const a = r.int(5, 60); const list = range(0, n - 1).map((i) => a + i * d); const m = list[(n - 1) / 2];
  return num(r, `Trung bình cộng của ${listed(list)} là bao nhiêu?`, m, `Các số cách đều nhau ${d} đơn vị và có ${n} số, nên trung bình cộng là số đứng chính giữa: ${m}.`, { slips: [total(list), m + d, m + 1] });
};
const meanLine: Gen = (r, t) => { const from = r.int(0, 6) * 10; const n = t === 1 ? 2 : t === 2 ? 3 : 4; const a = spread(r, n, 1, 19).map((x) => x + from); const m = total(a) / n; return { ask: `Chạm vào trung bình cộng của ${listed(a)} trên tia số.`, answer: String(m), why: `Tổng là ${a.join(' + ')} = ${total(a)}. Chia cho ${n} được ${total(a)} : ${n} = ${m}.`, make: { k: 'line', from, to: from + 20, step: 1, at: m } }; };

const sdWhy = (s: number, d: number, small = 'Số bé là', big = 'số lớn là') => `${small} (${s} − ${d}) : 2 = ${(s - d) / 2}, ${big} ${(s - d) / 2} + ${d} = ${(s + d) / 2}.`;
const sumDiff = (r: Rand, t: number): [number, number] => { const b = r.int(t === 1 ? 5 : 20, t === 1 ? 25 : 160); const d = r.int(2, t === 1 ? 12 : 60); return [2 * b + d, d]; };
const sdModel = (s: string, d: string, a = 'Số lớn', b = 'Số bé'): Pic => ({ k: 'model', rows: [{ name: b, parts: 1 }, { name: a, parts: 1, extra: d }], total: s });
const sdNumbers: Gen = (r, t) => {
  const big = r.yes(); const which = big ? 'Số lớn' : 'Số bé';
  if (t === 3) { const m = r.int(20, 90); const d = r.int(2, 18) * 2; const [s, a] = [m * 2, big ? m + d / 2 : m - d / 2]; return num(r, `Trung bình cộng của hai số là ${m}, hiệu của chúng là ${d}. ${which} là số nào?`, a, `Tổng là ${m} × 2 = ${s}. ${sdWhy(s, d)}`, { slips: [big ? m + d : Math.max(1, m - d), big ? m - d / 2 : m + d / 2, a + 1] }); }
  const [s, d] = sumDiff(r, t); const a = big ? (s + d) / 2 : (s - d) / 2;
  return num(r, `Tổng của hai số là ${s}, hiệu của chúng là ${d}. ${which} là số nào?`, a, sdWhy(s, d), { slips: [s - d, big ? (s - d) / 2 : (s + d) / 2, a + 1], pic: t === 1 ? sdModel(String(s), String(d)) : undefined });
};
const sdWord: Gen = (r, t) => {
  const c = r.pick(CAST); const big = r.yes(); const who = big ? c.a : c.b;
  if (t === 3) { const k = r.int(2, 9); const b = r.int(12, 40); const s = 2 * b + 2 * k; const a = big ? b + 2 * k : b; return num(r, `${c.a} và ${c.b} có tất cả ${s} ${c.name}. Nếu ${c.a} cho ${c.b} ${k} ${c.name} thì hai bạn có phần bằng nhau. Lúc đầu ${who} có bao nhiêu ${c.name}?`, a, `Khi bằng nhau, mỗi bạn có ${s} : 2 = ${s / 2}. Lúc đầu ${who} có ${s / 2} ${big ? '+' : '−'} ${k} = ${a}.`, { slips: [s / 2, big ? s / 2 - k : s / 2 + k, a + 1] }); }
  const [s, d] = t === 1 ? sumDiff(r, 1) : ((b: number, e: number): P => [2 * b + e, e])(r.int(15, 60), r.int(5, 30)); const a = big ? (s + d) / 2 : (s - d) / 2;
  return num(r, `${c.a} và ${c.b} có tất cả ${s} ${c.name}. ${c.a} có nhiều hơn ${c.b} ${d} ${c.name}. ${who} có bao nhiêu ${c.name}?`, a, sdWhy(s, d, `${c.b} có`, `${c.a} có`), { slips: [s - d, big ? (s - d) / 2 : (s + d) / 2, s / 2 === Math.floor(s / 2) ? s / 2 : a + 2], pic: t === 1 ? sdModel(String(s), String(d), c.a, c.b) : undefined });
};
const sdRect: Gen = (r, t) => {
  const b = r.int(t === 1 ? 5 : 12, t === 1 ? 14 : 45); const d = r.int(2, t === 1 ? 9 : 25); const a = b + d; const half = a + b;
  if (t === 1) { const long = r.yes(); return num(r, `Hình chữ nhật có nửa chu vi là ${half} m, chiều dài hơn chiều rộng ${d} m. ${long ? 'Chiều dài' : 'Chiều rộng'} là bao nhiêu mét?`, long ? a : b, `Chiều rộng là (${half} − ${d}) : 2 = ${b} m, chiều dài là ${b} + ${d} = ${a} m.`, { unit: 'm', slips: [long ? b : a, half - d, a + 1], pic: sdModel(`${half} m`, `${d} m`, 'Chiều dài', 'Chiều rộng') }); }
  if (t === 2) return num(r, `Hình chữ nhật có chu vi là ${half * 2} m, chiều dài hơn chiều rộng ${d} m. Chiều dài là bao nhiêu mét?`, a, `Nửa chu vi là ${half * 2} : 2 = ${half} m. Chiều dài là (${half} + ${d}) : 2 = ${a} m.`, { unit: 'm', slips: [half + d / 2, b, half].filter(Number.isInteger) });
  return num(r, `Hình chữ nhật có chu vi là ${half * 2} m, chiều dài hơn chiều rộng ${d} m. Diện tích là bao nhiêu mét vuông?`, a * b, `Nửa chu vi là ${half} m. Chiều rộng là (${half} − ${d}) : 2 = ${b} m, chiều dài là ${a} m. Diện tích là ${a} × ${b} = ${f(a * b)} m².`, { unit: 'm²', slips: [half * 2 * d, half * d, a * b + 10] });
};
const NOTES = [50000, 20000, 20000, 10000, 10000, 5000, 5000, 2000, 2000, 1000];
const pay = (ask: string, target: number, why: string): Problem => ({ ask, answer: f(target), why, make: { k: 'collect', target, pieces: NOTES.map((v) => ({ v })), unit: 'money' } });
const sdMoney: Gen = (r, t) => { const c = r.pick(CAST); const k = t === 1 ? 10000 : t === 2 ? 5000 : 1000; const b = r.int(t === 3 ? 12 : 1, t === 1 ? 4 : t === 2 ? 9 : 40) * k; const d = r.int(1, t === 1 ? 4 : t === 2 ? 6 : 25) * k; const big = r.yes(); const s = 2 * b + d; const who = big ? c.a : c.b; return pay(`${c.a} và ${c.b} có tất cả ${f(s)} đồng. ${c.a} có nhiều hơn ${c.b} ${f(d)} đồng. Lấy đúng số tiền của ${who}.`, big ? b + d : b, `${c.b} có (${f(s)} − ${f(d)}) : 2 = ${f(b)} đồng. ${c.a} có ${f(b)} + ${f(d)} = ${f(b + d)} đồng.`); };

const PACK: [string, string][] = [['hộp', 'cái bút chì'], ['giỏ', 'quả táo'], ['túi', 'cái kẹo'], ['bó', 'bông hoa']];
const perUnit: Gen = (r, t) => {
  const [box, thing] = r.pick(PACK); const each = t === 1 ? r.int(4, 10) : r.int(8, 24); const n = r.int(2, t === 1 ? 4 : 9); let m = r.int(2, t === 1 ? 7 : 15); while (m === n) m = r.int(2, t === 1 ? 7 : 15);
  if (t === 3) return num(r, `Có ${each * n} ${thing} chia đều thành ${n} ${box}. Hỏi ${each * m} ${thing} thì chia được thành bao nhiêu ${box} như thế?`, m, `Mỗi ${box} có ${each * n} : ${n} = ${each}. Số ${box} cần là ${each * m} : ${each} = ${m}.`, { slips: [each, m + 1, m + n] });
  return num(r, `${n} ${box} có ${each * n} ${thing}. Hỏi ${m} ${box} như thế có bao nhiêu ${thing}?`, each * m, `Mỗi ${box} có ${each * n} : ${n} = ${each}. Vậy ${m} ${box} có ${each} × ${m} = ${each * m}.`, { slips: [each * n * m, each * n + Math.abs(m - n), each], pic: t === 1 ? { k: 'model', rows: [{ name: `${n} ${box}`, parts: n, text: String(each * n) }, { name: `${m} ${box}`, parts: m, text: '?' }] } : undefined });
};
const GOODS: [string, number, number][] = [['quyển vở', 7, 12], ['cái bút', 4, 9], ['hộp sữa', 6, 12], ['gói xương', 8, 15]];
const price: Gen = (r, t) => { const [g, lo, hi] = r.pick(GOODS); const p = r.int(lo, t === 1 ? lo + 3 : hi) * 1000; const n = r.int(2, t === 1 ? 3 : 6); let m = r.int(2, t === 1 ? 5 : 8); while (m === n || p * m > 110000) m = r.int(2, t === 1 ? 5 : 8);
  if (t === 3) { const bill = Math.ceil((p * m + 1000) / 50000) * 50000; const back = bill - p * m; return pay(`Mua ${n} ${g} hết ${f(p * n)} đồng. Bim mua ${m} ${g} như thế và đưa ${f(bill)} đồng. Lấy đúng số tiền trả lại cho Bim.`, back, `Giá 1 ${g} là ${f(p * n)} : ${n} = ${f(p)} đồng. Mua ${m} ${g} hết ${f(p * m)} đồng, trả lại ${f(bill)} − ${f(p * m)} = ${f(back)} đồng.`); }
  return pay(`Mua ${n} ${g} hết ${f(p * n)} đồng. Lấy đúng số tiền để mua ${m} ${g} như thế.`, p * m, `Giá 1 ${g} là ${f(p * n)} : ${n} = ${f(p)} đồng. Mua ${m} ${g} hết ${f(p)} × ${m} = ${f(p * m)} đồng.`); };
const speedUp: Gen = (r, t) => {
  const n = r.int(2, t === 1 ? 5 : 9); const each = t === 1 ? r.int(6, 12) : r.int(15, 45);
  if (t === 1) return num(r, `Máy bơm của Tia bơm ${each * n} l nước trong ${n} phút. Mỗi phút máy bơm được bao nhiêu lít nước?`, each, `Chia đều cho số phút: ${each * n} : ${n} = ${each} l.`, { unit: 'l', slips: [each * n - n, each + 1, each + 10], pic: { k: 'model', rows: [{ name: '', parts: n, part: '?', text: `${each * n} l` }] } });
  const m = r.int(10, 30);
  if (t === 2) return num(r, `Máy bơm của Tia bơm ${each * n} l nước trong ${n} phút. Trong ${m} phút, máy bơm được bao nhiêu lít nước?`, each * m, `Mỗi phút bơm ${each * n} : ${n} = ${each} l. Trong ${m} phút bơm ${each} × ${m} = ${f(each * m)} l.`, { unit: 'l', slips: [each * n * m, each * n + m, each * m + 10] });
  const k = r.int(2, 9); return num(r, `Máy bơm của Tia bơm ${each * n} l nước trong ${n} phút. Bể còn thiếu ${each * (n + k)} l nước. Máy bơm bao nhiêu phút thì đầy bể?`, n + k, `Mỗi phút bơm ${each * n} : ${n} = ${each} l. Thời gian cần là ${each * (n + k)} : ${each} = ${n + k} phút.`, { unit: 'phút', slips: [k, n + k + 1, each] });
};

const fracOf: Gen = (r, t) => {
  const [n, d] = proper(r, t === 1 ? 2 : 3, t === 1 ? 6 : 9); const one = r.int(3, t === 1 ? 7 : 15); const all = one * d; const c = r.pick(CAST);
  if (t === 1) return num(r, `${n}/${d} của ${all} là bao nhiêu?`, one * n, `Chia ${all} thành ${d} phần, mỗi phần ${all} : ${d} = ${one}. Lấy ${n} phần được ${one} × ${n} = ${one * n}.`, { slips: [one, all - n, one * n + 1], pic: { k: 'model', rows: [{ name: '', parts: d, text: String(all) }] } });
  if (t === 2) return num(r, `${c.a} có ${all} ${c.name}, ${c.a} cho ${c.b} ${n}/${d} số đó. ${c.b} được cho bao nhiêu ${c.name}?`, one * n, `Lấy ${all} : ${d} = ${one}, rồi ${one} × ${n} = ${one * n}.`, { slips: [all - one * n, one, one * n + 1] });
  return num(r, `${c.a} có ${all} ${c.name}, ${c.a} cho ${c.b} ${n}/${d} số đó. ${c.a} còn lại bao nhiêu ${c.name}?`, all - one * n, `Số đã cho là ${all} : ${d} × ${n} = ${one * n}. Còn lại ${all} − ${one * n} = ${all - one * n}.`, { slips: [one * n, all - n, all - one] });
};
const chartRead: Gen = (r, t) => {
  const v = heights(r, 4, false); const i = r.int(0, 2); const [a, b] = v[i] > v[i + 1] ? [i, i + 1] : [i + 1, i];
  if (t === 1) return num(r, `Biểu đồ cho biết số cây mỗi bạn trồng. ${PUPS[i + 1]} trồng được bao nhiêu cây?`, v[i + 1], `Từ đỉnh cột của ${PUPS[i + 1]}, nhìn ngang sang trái ta đọc được số ${v[i + 1]}.`, { pic: bars(v), slips: [v[i], ...v.filter((x) => x !== v[i + 1])] });
  if (t === 2) return num(r, `Biểu đồ cho biết số cây mỗi bạn trồng. ${PUPS[a]} trồng nhiều hơn ${PUPS[b]} bao nhiêu cây?`, v[a] - v[b], `Cột của ${PUPS[a]} chỉ ${v[a]}, cột của ${PUPS[b]} chỉ ${v[b]}. Ta có ${v[a]} − ${v[b]} = ${v[a] - v[b]} cây.`, { pic: bars(v), slips: [v[a] + v[b], v[a], v[a] - v[b] + 5] });
  const s = total(v); return pickF(`Biểu đồ cho biết số cây mỗi bạn trồng. Số cây của ${PUPS[i + 1]} bằng mấy phần số cây của cả đội?`, [v[i + 1], s], [[v[i + 1], s - v[i + 1]], [1, 4], [v[i], s], [s - v[i + 1], s]], `Cả đội trồng ${v.join(' + ')} = ${s} cây. ${PUPS[i + 1]} trồng ${v[i + 1]} cây, nên là ${low(v[i + 1], s)}.`, bars(v));
};
const chartThink: Gen = (r, t) => {
  const v = heights(r, 4, false);
  if (t === 1) { const big = r.yes(); const x = big ? Math.max(...v) : Math.min(...v); const w = PUPS[v.indexOf(x)]; return choose(`Biểu đồ cho biết số cây mỗi bạn trồng. Bạn nào trồng ${big ? 'nhiều' : 'ít'} cây nhất?`, w, PUPS, `Cột của ${w} ${big ? 'cao' : 'thấp'} nhất, chỉ ${x} cây.`, bars(v)); }
  if (t === 2) { const s = total(v); return num(r, 'Biểu đồ cho biết số cây mỗi bạn trồng. Cả đội trồng được tất cả bao nhiêu cây?', s, `Cộng số cây của bốn bạn: ${v.join(' + ')} = ${s} cây.`, { pic: bars(v), slips: [s - 5, s + 10, Math.max(...v)] }); }
  const [n, d] = r.pick<F>([[1, 2], [2, 5], [3, 5], [4, 5], [1, 5]]); const i = r.int(0, 3); const x = (v[i] / d) * n; if (!Number.isInteger(x)) return chartThink(r, t);
  return num(r, `Biểu đồ cho biết số cây mỗi bạn trồng. Trong đó ${n}/${d} số cây của ${PUPS[i]} là cây ăn quả. ${PUPS[i]} trồng bao nhiêu cây ăn quả?`, x, `Cột của ${PUPS[i]} chỉ ${v[i]} cây. Ta có ${v[i]} : ${d} × ${n} = ${x} cây.`, { pic: bars(v), slips: [v[i], v[i] - x, v[i] / d === x ? x + 5 : v[i] / d] });
};
const paintOf: Gen = (r, t) => { const [cols, rows] = r.pick(GRIDS.slice(t === 1 ? 0 : 3, t === 1 ? 5 : 10)); const all = cols * rows; const d = r.pick([2, 3, 4, 5, 6, 8, 10, 12].filter((x) => all % x === 0 && x < all && (t === 1 || x > 2))); const n = r.pick(range(1, d - 1).filter((x) => gcd(x, d) === 1)); const one = all / d; const need = t === 3 ? all - n * one : n * one;
  return { ask: t === 3 ? `Sân có ${all} ô, Đậu đã lát gạch ${n}/${d} số ô. Tô màu số ô chưa lát.` : `Sân có ${all} ô, Đậu đã lát gạch ${n}/${d} số ô. Tô màu số ô đã lát.`, answer: String(need), why: `Số ô đã lát là ${all} : ${d} × ${n} = ${n * one} ô.${t === 3 ? ` Chưa lát ${all} − ${n * one} = ${need} ô.` : ''}`, make: { k: 'paint', cols, rows, need } }; };

/* ---------- Tricks ---------- */
const spreadOut: Gen = (r, t) => {
  const a = r.int(12, t === 1 ? 48 : 98); const all = t === 1 ? 10 : 100; const b = r.int(t === 1 ? 2 : 12, all - (t === 1 ? 2 : 12)); const c = all - b;
  if (t < 3) return num(r, `${a} × ${b} + ${a} × ${c} = ?`, a * all, `Cả hai tích đều có ${a}. Gộp lại: ${a} × (${b} + ${c}) = ${a} × ${all} = ${f(a * all)}.`, { slips: [a * all * 10, a * all + a, a * (all / 10) === a ? a : a * (all / 10)] });
  const d = r.int(3, 45); return r.yes() ? num(r, `${a} × ${100 + d} − ${a} × ${d} = ?`, a * 100, `Cả hai tích đều có ${a}. Ta tính ${a} × (${100 + d} − ${d}) = ${a} × 100 = ${f(a * 100)}.`, { slips: [a * 10, a * 1000, a * 100 + a] }) : num(r, `${a} × 99 + ${a} = ?`, a * 100, `${a} chính là ${a} × 1, nên được ${a} × (99 + 1) = ${a} × 100 = ${f(a * 100)}.`, { slips: [a * 99, a * 100 + a, a * 1000] });
};
const groupUp: Gen = (r, t) => {
  if (t === 1) { const a = r.int(12, 88); const c = r.int(11, 95); return num(r, `${a} + ${c} + ${100 - a} = ?`, 100 + c, `Gộp hai số cho tròn trăm trước: ${a} + ${100 - a} = 100, rồi 100 + ${c} = ${100 + c}.`, { slips: [90 + c, 110 + c, 99 + c] }); }
  if (t === 2) { const [a, b] = [r.int(12, 88), r.int(12, 88)]; return num(r, `${a} + ${b} + ${100 - a} + ${100 - b} = ?`, 200, `${a} + ${100 - a} = 100 và ${b} + ${100 - b} = 100. Hai cặp được 100 + 100 = 200.`, { slips: [190, 210, 100] }); }
  const [a, c, d] = [r.int(112, 888), r.int(12, 88), r.int(112, 400)]; const e = r.yes(); return e ? num(r, `${a} + ${c} + ${1000 - a} + ${100 - c} = ?`, 1100, `${a} + ${1000 - a} = ${f(1000)} và ${c} + ${100 - c} = 100. Tổng là ${f(1100)}.`, { slips: [1000, 1200, 1090] }) : num(r, `${f(d + a)} − ${c} − ${100 - c} = ?`, d + a - 100, `Trừ liên tiếp hai số là trừ tổng của chúng: ${c} + ${100 - c} = 100, rồi ${f(d + a)} − 100 = ${f(d + a - 100)}.`, { slips: [d + a - 90, d + a - 110, d + a - 2 * c > 0 ? d + a - 100 + 2 * (100 - c) : d + a] });
};
const times25: Gen = (r, t) => { const k = r.int(t === 1 ? 2 : 6, t === 1 ? 9 : 24); if (t === 3) { const a = r.int(3, 24); return num(r, `${a * 8} × 125 = ?`, a * 1000, `Vì 8 × 125 = ${f(1000)} nên lấy ${a * 8} : 8 = ${a}, rồi ${a} × ${f(1000)} = ${f(a * 1000)}.`, { slips: [a * 100, a * 1000 + 1000, a * 8000] }); } return num(r, `${k * 4} × 25 = ?`, k * 100, `Vì 4 × 25 = 100 nên lấy ${k * 4} : 4 = ${k}, rồi ${k} × 100 = ${f(k * 100)}.`, { slips: [k * 400, k * 10, k * 100 + 50] }); };
const times99: Gen = (r, t) => { const a = r.int(12, t === 1 ? 39 : 98); const m = t === 1 ? 9 : t === 2 ? 99 : r.pick([98, 101, 102]); const up = m > 100; const all = t === 1 ? 10 : 100; const gap = Math.abs(all - m); return num(r, `${a} × ${m} = ?`, a * m, `Tính ${a} × ${all} = ${f(a * all)}, rồi ${up ? 'cộng thêm' : 'bớt đi'} ${a} × ${gap} = ${a * gap}. Ta được ${f(a * all)} ${up ? '+' : '−'} ${a * gap} = ${f(a * m)}.`, { slips: [a * all - gap, up ? a * all - a * gap : a * all + a * gap, a * all] }); };

const seriesPic = (a: number, d: number, n: number): Pic => ({ k: 'row', items: [a, a + d, a + 2 * d, '...', a + (n - 1) * d].map((x): Cell => ({ text: String(x) })) });
const pairWhy = (a: number, b: number, n: number) => { const s = ((a + b) * n) / 2; return n % 2 ? `Viết dãy xuôi rồi viết ngược, cộng từng cặp đều được ${a} + ${b} = ${a + b}. Có ${n} cặp, gấp đôi tổng nên chia 2: ${a + b} × ${n} : 2 = ${f(s)}.` : `Ghép số đầu với số cuối: mỗi cặp là ${a} + ${b} = ${a + b}. Có ${n / 2} cặp nên tổng là ${a + b} × ${n / 2} = ${f(s)}.`; };
const oneToN: Gen = (r, t) => { const n = t === 1 ? r.int(5, 14) * 2 : t === 2 ? r.int(15, 50) : r.int(51, 100); const s = (n * (n + 1)) / 2; return num(r, `Tính tổng tất cả các số tự nhiên từ 1 đến ${n}.`, s, pairWhy(1, n, n), { pic: seriesPic(1, 1, n), slips: [n * (n + 1), n % 2 ? s + n : (n * n) / 2, s - n] }); };
const countTerms: Gen = (r, t) => { const d = t === 1 ? 1 : t === 2 ? r.int(2, 5) : r.int(3, 9); const n = r.int(t === 3 ? 15 : 8, t === 3 ? 40 : 25); const a = r.int(2, 20); const b = a + (n - 1) * d; return num(r, 'Dãy số cách đều này có tất cả bao nhiêu số hạng?', n, d === 1 ? `Từ số đầu đến số cuối có ${b} − ${a} = ${n - 1} khoảng cách, nên có ${n - 1} + 1 = ${n} số.` : `Có (${b} − ${a}) : ${d} = ${n - 1} khoảng cách. Số số hạng nhiều hơn số khoảng cách 1 đơn vị, nên có ${n - 1} + 1 = ${n} số.`, { pic: seriesPic(a, d, n), slips: [n - 1, b - a, n + 1] }); };
const evenSum: Gen = (r, t) => { const d = t === 1 ? r.int(1, 2) : t === 2 ? 2 : r.int(3, 6); const n = t === 1 ? r.int(3, 5) * 2 : t === 2 ? r.int(5, 15) * 2 : r.int(6, 14) * 2; const a = t === 2 ? r.int(1, 8) : r.int(2, 12); const b = a + (n - 1) * d; const s = ((a + b) * n) / 2;
  return num(r, `Dãy số cách đều này có ${n} số hạng. Tính tổng của dãy.`, s, pairWhy(a, b, n), { pic: t === 1 ? { k: 'row', items: range(0, n - 1).map((i): Cell => ({ text: String(a + i * d) })) } : seriesPic(a, d, n), slips: [s * 2, s - (a + b), s + 10] }); };
const nthTerm: Gen = (r, t) => { const d = t === 1 ? r.int(2, 4) : r.int(3, 9); const a = r.int(1, 12); const n = t === 1 ? r.int(6, 12) : r.int(15, t === 2 ? 30 : 60); const x = a + (n - 1) * d;
  if (t === 3) return num(r, `Trong dãy số cách đều này, số ${x} là số hạng thứ mấy?`, n, `Từ ${a} đến ${x} có (${x} − ${a}) : ${d} = ${n - 1} khoảng cách, nên ${x} là số hạng thứ ${n}.`, { pic: { k: 'row', items: [a, a + d, a + 2 * d, a + 3 * d, '...'].map((v): Cell => ({ text: String(v) })) }, slips: [n - 1, n + 1, n + 2] });
  return num(r, `Số hạng thứ ${n} của dãy số cách đều này là số nào?`, x, `Từ số thứ nhất đến số thứ ${n} có ${n - 1} khoảng cách, mỗi khoảng ${d} đơn vị: ${a} + ${n - 1} × ${d} = ${x}.`, { pic: { k: 'row', items: [a, a + d, a + 2 * d, a + 3 * d, '...'].map((v): Cell => ({ text: String(v) })) }, slips: [a + n * d, n * d, x - d] }); };

const tri = (n: number) => (n * (n + 1)) / 2;
const fan = (n: number, cut = false): Pic => { const [w, h] = [Math.max(150, n * 42), 130]; const top: P = [w / 2, 0]; return { k: 'fig', fig: { pts: [top, [w, h], [0, h]], lines: [...range(1, n - 1).map((i) => ({ a: top, b: [Math.round((i * w) / n), h] as P })), ...(cut ? [{ a: [w / 4, h / 2] as P, b: [(w * 3) / 4, h / 2] as P }] : [])] } }; };
const board = (c: number, l: number, w = 38, h = 38): Pic => ({ k: 'fig', fig: { pts: [[0, 0], [c * w, 0], [c * w, l * h], [0, l * h]], lines: [...range(1, c - 1).map((i) => ({ a: [i * w, 0] as P, b: [i * w, l * h] as P })), ...range(1, l - 1).map((i) => ({ a: [0, i * h] as P, b: [c * w, i * h] as P }))] } });
const countTri: Gen = (r, t) => { const n = t === 1 ? r.int(3, 4) : t === 2 ? r.int(5, 7) : r.int(3, 6); const s = tri(n) * (t === 3 ? 2 : 1); return num(r, 'Có tất cả bao nhiêu hình tam giác?', s, t === 3 ? `Tam giác có đáy ở dưới cùng: ${n} × ${n + 1} : 2 = ${tri(n)}. Đáy là đường ngang ở giữa cũng có ${tri(n)} hình, nên ${tri(n)} × 2 = ${s}.` : `Đáy chia ${n} phần: ${n} × ${n + 1} : 2 = ${s}. Có ${n + 1} vạch từ đỉnh, mỗi hình có 2 vạch nên bị đếm 2 lần.`, { pic: fan(n, t === 3), slips: t === 3 ? [tri(n), 2 * n, s + 1] : [n, n + 1, s - 1] }); };
const countRect: Gen = (r, t) => { const [c, l] = t === 1 ? [r.int(3, 5), 1] : t === 2 ? [r.int(2, 4), 2] : [r.int(3, 4), 3]; const s = tri(c) * tri(l); return num(r, 'Có tất cả bao nhiêu hình chữ nhật?', s, l === 1 ? `Có ${c} ô liền nhau: ${c} × ${c + 1} : 2 = ${s}.` : `Có ${tri(c)} cách chọn đoạn theo chiều ngang, ${tri(l)} cách theo chiều dọc: ${tri(c)} × ${tri(l)} = ${s}.`, { pic: board(c, l, 56, 34), slips: [c * l, c * l + 1, s - 1] }); };
const countSquare: Gen = (r, t) => { const [c, l] = t === 1 ? [r.int(2, 5), 2] : t === 2 ? [r.int(3, 5), 3] : [r.int(4, 6), 4]; const parts = range(1, l).map((k) => (c - k + 1) * (l - k + 1)).filter((x) => x > 0); const s = total(parts); return num(r, 'Có tất cả bao nhiêu hình vuông?', s, `Mỗi lần bớt cả hai số đi 1 rồi nhân: ${range(1, l).filter((k) => c >= k).map((k) => `${c - k + 1} × ${l - k + 1}`).join(' + ')} = ${s}.`, { pic: board(c, l), slips: [c * l, c * l + 1, s - 1] }); };
const shakes: Gen = (r, t) => { const n = t === 1 ? r.int(4, 7) : r.int(6, 12); if (t === 3) { const s = tri(n - 1); return num(r, `Trong một buổi gặp mặt, hai bạn bất kì đều bắt tay nhau một lần, có tất cả ${s} cái bắt tay. Có bao nhiêu bạn?`, n, `Có ${n} bạn thì mỗi bạn bắt tay ${n - 1} lần, và ${n} × ${n - 1} : 2 = ${s}, đúng với đề bài.`, { slips: [n - 1, n + 1, n + 2] }); } return num(r, `Có ${n} bạn, hai bạn bất kì đều bắt tay nhau một lần. Có tất cả bao nhiêu cái bắt tay?`, tri(n - 1), `Mỗi bạn bắt tay ${n - 1} bạn khác, nhưng mỗi cái bắt tay bị đếm hai lần: ${n} × ${n - 1} : 2 = ${tri(n - 1)}.`, { slips: [n * (n - 1), n, tri(n)] }); };
const makeNumbers: Gen = (r, t) => { const zero = t === 3; const n = t === 1 ? r.int(3, 5) : r.int(3, 4); const d = r.mix(range(1, 9)).slice(0, zero ? n - 1 : n).sort((a, b) => a - b); const all = zero ? [0, ...d] : d; const three = t > 1; const first = zero ? n - 1 : n; const s = first * (n - 1) * (three ? n - 2 : 1); return num(r, `Từ các chữ số ${listed(all)}, viết được bao nhiêu số có ${three ? 3 : 2} chữ số khác nhau?`, s, `Chữ số đầu có ${first} cách chọn${zero ? ' vì không thể là 0' : ''}, chữ số tiếp theo có ${n - 1} cách${three ? `, chữ số cuối có ${n - 2} cách` : ''}: ${first} × ${n - 1}${three ? ` × ${n - 2}` : ''} = ${s}.`, { slips: [three ? n ** 3 : n * n, n, zero ? n * (n - 1) * (n - 2) : s + 2] }); };

/** Two kinds with different "legs": the suppose-all method. */
const suppose = (n: number, lo: number, hi: number, high: number, low: string, short: string, tall: string, unit: string) => { const sum = high * hi + (n - high) * lo; return { sum, why: `Giả sử tất cả là ${low} thì có ${n} × ${lo} = ${n * lo} ${unit}, thiếu ${sum - n * lo}. Mỗi ${tall} nhiều hơn mỗi ${short} ${hi - lo} ${unit}, nên số ${tall} là ${sum - n * lo} : ${hi - lo} = ${high}.` }; };
const heads = (t: number): P => (t === 1 ? [5, 10] : t === 2 ? [12, 25] : [26, 45]);
const animals: Gen = (r, t) => { const n = r.int(...heads(t)); const dog = r.int(2, n - 2); const { sum, why } = suppose(n, 2, 4, dog, 'gà', 'con gà', 'con chó', 'chân'); const want = t === 1 || r.yes(); return num(r, `Vừa gà vừa chó có ${n} con và ${sum} chân. Có bao nhiêu con ${want ? 'chó' : 'gà'}?`, want ? dog : n - dog, want ? why : `${why} Số gà là ${n} − ${dog} = ${n - dog}.`, { slips: [want ? n - dog : dog, sum - 2 * n, (want ? dog : n - dog) + 1] }); };
const firstStep: Gen = (r, t) => { const n = r.int(...heads(t)); const dog = r.int(2, n - 2); const sum = 2 * n + 2 * dog; if (t === 3) return num(r, `Vừa gà vừa chó có ${n} con và ${sum} chân. Giả sử tất cả là chó thì thừa bao nhiêu chân?`, 4 * n - sum, `Nếu tất cả là chó thì có ${n} × 4 = ${4 * n} chân. Thừa ${4 * n} − ${sum} = ${4 * n - sum} chân.`, { slips: [sum - 2 * n, 4 * n, n - dog] }); return num(r, `Vừa gà vừa chó có ${n} con và ${sum} chân. Giả sử tất cả là gà thì thiếu bao nhiêu chân?`, sum - 2 * n, `Nếu tất cả là gà thì có ${n} × 2 = ${2 * n} chân. Thiếu ${sum} − ${2 * n} = ${sum - 2 * n} chân.`, { slips: [2 * n, dog, sum - n], pic: t === 1 ? { k: 'things', sets: [{ icon: 'chicken', n }] } : undefined }); };
const wheels: Gen = (r, t) => { const n = r.int(...heads(t)); const x = r.int(2, n - 2); const three = t === 1 || r.yes(); const [hi, tall] = three ? [3, 'xe ba bánh'] : [4, 'ô tô']; const { sum, why } = suppose(n, 2, hi, x, 'xe đạp', 'xe đạp', tall, 'bánh'); return num(r, `Bãi xe có ${n} chiếc, gồm xe đạp và ${tall}, tất cả có ${sum} bánh xe. Có bao nhiêu ${tall}?`, x, why, { slips: [n - x, x + 1, x + 2] }); };
const notes: Gen = (r, t) => { const n = r.int(...heads(t === 3 ? 2 : 1)); const x = r.int(2, n - 2); const [lo, hi] = t === 1 ? [1, 2] : t === 2 ? [2, 5] : r.pick<P>([[2, 5], [5, 10], [10, 20]]); const sum = (n - x) * lo + x * hi; return num(r, `Heo đất có ${n} tờ tiền, gồm loại ${f(lo * 1000)} đồng và loại ${f(hi * 1000)} đồng, tất cả là ${f(sum * 1000)} đồng. Có bao nhiêu tờ ${f(hi * 1000)} đồng?`, x, `Nếu tất cả là tờ ${f(lo * 1000)} đồng thì được ${f(n * lo * 1000)} đồng, thiếu ${f((sum - n * lo) * 1000)} đồng. Số tờ cần tìm là ${f((sum - n * lo) * 1000)} : ${f((hi - lo) * 1000)} = ${x}.`, { slips: [n - x, x + 1, x - 1] }); };

const fracPairs = (r: Rand, make: (r: Rand) => [string, F]): [string, string][] => { const used: F[] = []; return range(1, 60).flatMap(() => { const [a, v] = make(r); if (used.some((u) => same(u, v))) return []; used.push(v); return [[a, frac(...v)] as [string, string]]; }); };

/** One rectangle cut in two: the picture behind a × b + a × c. */
const split = (w1: number, w2: number, t1: string, t2: string, side: string): Pic => { const u = 220 / (w1 + w2); const [x, w, h] = [Math.round(w1 * u), 220, 85]; const cut = (text: string, at: P) => ({ a: [x, 0] as P, b: [x, h] as P, text, at }); return { k: 'fig', fig: { pts: [[0, 0], [w, 0], [w, h], [0, h]], wide: 265, lines: [cut(t1, [x / 2, -14]), cut(t2, [(x + w) / 2, -14]), beside([w, 0], [w, h], side)] } }; };
/** Rows of squares, the first `on[i]` of each row coloured. */
const stairs = (on: number[], cols: number): Pic => ({ k: 'grid', cols, rows: on.length, on: on.flatMap((n, y) => range(0, n - 1).map((x): P => [x, y])) });
const handshakes = (): Pic => { const p: P[] = [[0, 0], [120, 0], [120, 90], [0, 90]]; return { k: 'fig', fig: { pts: p, names: PUPS, lines: [{ a: p[0], b: p[2] }, { a: p[1], b: p[3] }] } }; };

const numbers: MathStation[] = [
  { id: 'm5-millions', title: 'Số đến lớp triệu', sub: '4 305 216', icon: 'milky-way', story: 'Mơ cần đọc đúng độ cao và quãng đường rất dài trên bảng điều khiển. Em giúp Mơ đọc các số lớn nhé!', rescued: 'Mơ đã bay đúng đường và đón được chú cún lạc!', gens: [digitValue, buildBig, sortBig, placeName], pairs: sumPairs((r, t) => { const a = r.int(2, 9); return r.pick<[string, string]>([[`${a} triệu`, f(a * 1e6)], [`${a} trăm nghìn`, f(a * 1e5)], t === 3 ? [`${a * 10 + 5} trăm nghìn`, f((a * 10 + 5) * 1e5)] : [`${a} chục nghìn`, f(a * 1e4)], t > 1 ? [`${a} chục triệu`, f(a * 1e7)] : [`${a} nghìn`, f(a * 1000)]]); }), cards: [
    { title: 'Tách thành từng lớp', body: `Tách số từ phải sang trái, mỗi lớp 3 chữ số: ${f(4305216)} có 4 triệu, 305 nghìn và 216 đơn vị.`, pic: { k: 'big', text: f(4305216) }, gen: 3 },
    { title: 'Giá trị của chữ số', body: `Trong số ${f(4305216)}, chữ số 3 đứng ở hàng trăm nghìn nên có giá trị là ${f(300000)}. Đứng ở hàng khác thì giá trị khác.`, pic: { k: 'row', items: [{ text: '4' }, { text: '3' }, { text: '0' }, { text: '5' }, { text: '2' }, { text: '1' }, { text: '6' }] }, gen: 0 },
    { title: 'So sánh số lớn', body: `Số nhiều chữ số hơn thì lớn hơn. Nếu bằng nhau, so từng hàng từ trái sang: ${f(4350000)} > ${f(4305000)} vì 5 chục nghìn hơn 0 chục nghìn.`, pic: { k: 'big', text: `${f(4350000)} > ${f(4305000)}` }, gen: 2 }] },
  { id: 'm5-rounding', title: 'Chẵn, lẻ và làm tròn', sub: 'Khoảng bao nhiêu?', icon: 'bullseye', story: 'Bơ báo cáo số cây trong rừng, chỉ cần nói khoảng bao nhiêu. Em giúp Bơ làm tròn số nhé!', rescued: 'Báo cáo gọn gàng, cả đội hiểu ngay!', gens: [evenOdd, rounding, roundLine, evenRow], cards: [
    { title: 'Nhìn chữ số tận cùng', body: 'Số tận cùng là 0, 2, 4, 6, 8 là số chẵn. Số tận cùng là 1, 3, 5, 7, 9 là số lẻ. Số 754 là số chẵn.', pic: { k: 'big', text: '754' }, gen: 0 },
    { title: 'Làm tròn', body: `Làm tròn ${f(47000)} đến hàng chục nghìn: chữ số hàng nghìn là 7, từ 5 trở lên nên làm tròn lên thành ${f(50000)}.`, pic: { k: 'line', from: 40000, to: 50000, step: 1000, mark: 47000 }, gen: 1 },
    { title: 'Tổng chẵn hay lẻ?', body: 'Số lẻ cộng số lẻ được số chẵn: 3 + 5 = 8. Số chẵn cộng số lẻ được số lẻ: 4 + 5 = 9. Không cần tính cũng biết trước.', pic: { k: 'big', text: 'lẻ + lẻ = chẵn' }, trick: true, because: { body: 'Ghép từng đôi thì 3 khúc xương thừa 1, 5 khúc xương cũng thừa 1. Hai khúc thừa ghép được thêm một đôi, nên tổng không thừa khúc nào.', pic: { k: 'things', sets: [{ icon: 'bone', n: 3 }, { icon: 'bone', n: 5 }], perRow: 2 } }, gen: 0 }] },
  { id: 'm5-mul2', title: 'Nhân với số có hai chữ số', sub: '34 × 25 = ?', icon: 'multiply', story: 'Đậu chở gạch bằng nhiều xe, mỗi xe chở như nhau. Em tính giúp Đậu có bao nhiêu viên gạch nhé!', rescued: 'Đủ gạch rồi! Nhà mới của các chú cún đã xây xong!', gens: [mul2, mulTens, mulSplit, mulWord], pairs: sumPairs((r, t) => { const [a, b] = t === 1 ? [r.int(12, 30), r.int(11, 19)] : [r.int(21, 60), r.int(12, 45)]; return [`${a} × ${b}`, f(a * b)]; }), cards: [
    { title: 'Tách số nhân', body: 'Tách 25 thành 20 và 5. Tính 34 × 20 = 680 và 34 × 5 = 170, rồi cộng 680 + 170 = 850.', pic: split(20, 5, '20', '5', '34'), gen: 2 },
    { title: 'Đặt tính', body: 'Lần thứ hai ta nhân với 2 chục, nên kết quả là 68 chục. Vì vậy phải viết lùi sang trái một cột.', pic: { k: 'column', a: 34, b: 25, op: '×', result: '850' }, gen: 0 },
    { title: 'Nhân với số tròn chục', body: 'Tính 36 × 20: lấy 36 × 2 = 72, rồi viết thêm một chữ số 0 vào bên phải, được 720.', pic: { k: 'big', text: '36 × 20 = 720' }, trick: true, because: { body: '36 × 10 là 36 chục. Số 20 gấp đôi số 10 nên phải lấy 36 chục hai lần, được 72 chục. Mà 72 chục chính là 720.', pic: { k: 'model', rows: [{ name: '', parts: 2, part: '36 chục', text: '72 chục' }] } }, gen: 1 }] },
  { id: 'm5-div2', title: 'Chia cho số có hai chữ số', sub: '768 : 24 = ?', icon: 'divide', story: 'Cam chia đồ cứu trợ đều cho các thuyền. Em tính giúp để thuyền nào cũng có phần bằng nhau nhé!', rescued: 'Các thuyền đều đủ đồ và đã đến nơi an toàn!', gens: [div2, remainder, divHole, divWord], pairs: sumPairs((r, t) => { const [b, q] = divide(r, t === 1 ? 2 : t); return [`${f(b * q)} : ${b}`, String(q)]; }), cards: [
    { title: 'Chia từng phần', body: 'Tính 768 : 24. Ta có 24 × 30 = 720, còn 48. Ta có 24 × 2 = 48. Vậy thương là 30 + 2 = 32.', pic: { k: 'big', text: '768 : 24 = 32' }, gen: 0 },
    { title: 'Ước lượng thương', body: 'Tính 156 : 39: làm tròn thành 160 : 40 = 4. Thử lại 39 × 4 = 156, đúng rồi! Thương là 4.', pic: { k: 'big', text: '156 : 39 = 4' }, because: { body: '4 nhóm 40 là 160. Mỗi nhóm bớt 1 thì bớt tất cả 4, còn 160 − 4 = 156. Làm tròn chỉ lệch một chút nên đoán rất gần.', pic: { k: 'model', rows: [{ name: '', parts: 4, part: '40', text: '160' }, { name: '', parts: 4, part: '39', text: '156' }] } }, gen: 0 },
    { title: 'Số dư', body: 'Phép chia 100 : 24 được 4, dư 4, vì 24 × 4 = 96 và 100 − 96 = 4. Số dư luôn bé hơn số chia.', pic: { k: 'big', text: '24 × 4 + 4 = 100' }, gen: 1 }] },
];

const fractions: MathStation[] = [
  { id: 'm5-fractions', title: 'Phân số bằng nhau', sub: '1/2 = 2/4', icon: 'pizza', story: 'Bim chia bánh cho cả đội sao cho công bằng. Em giúp Bim chia đúng phần nhé!', rescued: 'Ai cũng có phần bánh bằng nhau, cả đội vui quá!', gens: [readFrac, paintFrac, equalFrac, simplify], pairs: (r, t) => fracPairs(r, (q) => { const [n, d] = proper(q, 2, t === 1 ? 6 : 9); const k = q.int(2, t === 1 ? 4 : 8); return [`${n * k}/${d * k}`, [n, d]]; }), cards: [
    { title: 'Tử số và mẫu số', body: 'Hình tròn chia thành 4 phần bằng nhau, tô màu 3 phần. Ta viết 3/4: mẫu số 4 ở dưới, tử số 3 ở trên.', pic: { k: 'frac', n: 3, d: 4 }, gen: 0 },
    { title: 'Phân số bằng nhau', body: 'Tô 1/2 hay 2/4 thì phần tô màu vẫn như nhau. Nhân cả tử số và mẫu số với cùng một số khác 0 thì được phân số bằng nó.', pic: { k: 'bars', fracs: [[1, 2], [2, 4]] }, gen: 2 },
    { title: 'Rút gọn', body: '12 và 18 cùng chia hết cho 6, nên 12/18 = 2/3. Không rút gọn được nữa thì gọi là phân số tối giản.', pic: { k: 'bars', fracs: [[12, 18], [2, 3]] }, gen: 3 }] },
  { id: 'm5-compare-fractions', title: 'So sánh phân số', sub: '3/4 ? 5/8', icon: 'balance-scale', story: 'Tia có hai bình nước chữa cháy và cần chọn bình nhiều nước hơn. Em so sánh giúp Tia nhé!', rescued: 'Tia chọn đúng bình, ngọn lửa đã tắt!', gens: [cmpFrac, topFrac, sortFrac, cmpWord], cards: [
    { title: 'Cùng mẫu số', body: 'Các phần to bằng nhau, nên ai lấy nhiều phần hơn thì lớn hơn: 5/8 > 3/8.', pic: { k: 'bars', fracs: [[5, 8], [3, 8]] }, gen: 0 },
    { title: 'Khác mẫu số', body: 'So sánh 3/4 với 5/8: đổi 3/4 = 6/8. Vì 6/8 > 5/8 nên 3/4 > 5/8.', pic: { k: 'bars', fracs: [[3, 4], [6, 8], [5, 8]] }, gen: 3 },
    { title: 'So sánh với 1', body: '7/6 có tử số lớn hơn mẫu số nên lớn hơn 1. 8/9 có tử số bé hơn mẫu số nên bé hơn 1. Vậy 7/6 > 8/9 mà không cần quy đồng.', pic: { k: 'big', text: '7/6 > 1 > 8/9' }, because: { body: 'Cái bánh chia thành 6 phần thì 6 phần là đủ 1 cái. Có 7 phần là hơn 1 cái. Còn chia thành 9 phần mà chỉ có 8 thì chưa đủ 1 cái.', pic: { k: 'model', rows: [{ name: '7 phần', parts: 7, part: '1/6' }, { name: '1 cái', parts: 6, part: '1/6' }] } }, gen: 0 }] },
  { id: 'm5-add-fractions', title: 'Cộng, trừ phân số', sub: '1/4 + 3/8 = ?', icon: 'plus', story: 'Đậu sơn cầu, mỗi buổi sơn được một phần. Em tính xem Đậu đã sơn được bao nhiêu nhé!', rescued: 'Cây cầu sơn xong, đẹp như mới!', gens: [addFrac, subFrac, holeFrac, partsWord, paintSum], pairs: (r, t) => fracPairs(r, (q) => { if (t === 1) { const d = q.int(4, 12); const s = q.int(2, d - 1); const a = q.int(1, s - 1); return [`${a}/${d} + ${s - a}/${d}`, [s, d]]; } const [x, y, k] = dividing(q); return [`${x.join('/')} + ${y.join('/')}`, [x[0] * k + y[0], y[1]]]; }), cards: [
    { title: 'Cùng mẫu số', body: 'Cộng tử số, giữ nguyên mẫu số: 2/7 + 3/7 = 5/7. Mẫu số chỉ cho biết phần to hay nhỏ nên không cộng.', pic: { k: 'bars', fracs: [[2, 7], [3, 7], [5, 7]] }, gen: 0 },
    { title: 'Khác mẫu số', body: 'Tính 1/4 + 3/8: đổi 1/4 = 2/8 để các phần to bằng nhau, rồi cộng 2/8 + 3/8 = 5/8.', pic: { k: 'bars', fracs: [[1, 4], [2, 8], [3, 8]] }, gen: 0 },
    { title: 'Lấy 1 trừ phân số', body: 'Tính 1 − 3/5: viết 1 thành 5/5, rồi trừ 5/5 − 3/5 = 2/5.', pic: { k: 'big', text: '1 = 5/5' }, because: { body: 'Cả cái bánh chia thành 5 phần là 5/5, tức là 1 cái. Lấy đi 3 phần màu cam thì còn 2 phần màu trắng, là 2/5.', pic: { k: 'frac', n: 3, d: 5 } }, gen: 1 }] },
  { id: 'm5-mul-fractions', title: 'Nhân, chia phân số', sub: '2/3 × 4/5 = ?', icon: 'shortcake', story: 'Cam pha nước cho các chú cún theo công thức có phân số. Em tính giúp Cam nhé!', rescued: 'Nước pha vừa ngon, các chú cún khỏe lại rồi!', gens: [mulFrac, divFrac, mulWordF, paintMul], pairs: (r, t) => fracPairs(r, (q) => { const [a, b] = [proper(q, 2, t === 1 ? 5 : 8), proper(q, 2, 5)]; return t === 3 && q.yes() ? [`${a.join('/')} : ${b.join('/')}`, [a[0] * b[1], a[1] * b[0]]] : [`${a.join('/')} × ${b.join('/')}`, [a[0] * b[0], a[1] * b[1]]]; }), cards: [
    { title: 'Nhân phân số', body: 'Tử số nhân tử số, mẫu số nhân mẫu số: 2/3 × 4/5 = 8/15. Trong hình, 8 ô được tô trong 15 ô.', pic: { k: 'grid', cols: 5, rows: 3, on: range(0, 7).map((i): P => [i % 4, Math.floor(i / 4)]), w: '4/5', h: '2/3' }, gen: 0 },
    { title: 'Chia phân số', body: 'Chia cho một phân số là nhân với phân số đảo ngược: 1/2 : 3/4 = 1/2 × 4/3 = 4/6. Rút gọn được 2/3.', pic: { k: 'big', text: '1/2 : 3/4 = 1/2 × 4/3' }, because: { body: 'Cái bánh có 4 phần 1/4, nên chia cho 1/4 là nhân với 4: 1/2 : 1/4 = 2. Chia cho 3/4 thì mỗi phần to gấp 3, số phần giảm 3 lần, nên phải chia thêm cho 3.', pic: { k: 'bars', fracs: [[1, 2], [1, 4], [3, 4]] } }, gen: 1 },
    { title: 'Rút gọn trước', body: 'Tính 3/7 × 7/8: số 7 có ở cả tử số và mẫu số. Gạch bỏ cả hai số 7, còn lại 3/8.', pic: { k: 'big', text: '3/7 × 7/8 = 3/8' }, trick: true, because: { body: '7/8 là 7 phần, mỗi phần 1/8. Lấy 3/7 của 7 phần đó thì được đúng 3 phần, tức là 3/8.', pic: { k: 'bars', fracs: [[7, 8], [3, 8]] } }, gen: 0 }] },
];

const geometry: MathStation[] = [
  { id: 'm5-angles', title: 'Các loại góc', sub: 'Nhọn, vuông, tù, bẹt', icon: 'triangular-ruler', story: 'Đậu dựng thang cứu hộ, góc nghiêng phải thật chuẩn. Em giúp Đậu nhận ra các góc nhé!', rescued: 'Thang dựng vững chắc, mèo con đã xuống an toàn!', gens: [angleKind, findAngle, splitAngle, sortAngle], cards: [
    { title: 'Góc nhọn và góc tù', body: 'Góc vuông có số đo 90°. Góc nhọn bé hơn góc vuông, góc tù lớn hơn góc vuông.', pic: { k: 'two', a: { k: 'angle', deg: 50, label: '50°' }, b: { k: 'angle', deg: 130, label: '130°' }, la: 'góc nhọn', lb: 'góc tù' }, gen: 1 },
    { title: 'Góc bẹt', body: 'Góc bẹt có hai cạnh nằm trên một đường thẳng. Góc bẹt bằng hai góc vuông: 90 + 90 = 180 độ.', pic: { k: 'angle', deg: 180, label: '180°' }, gen: 0 },
    { title: 'Góc trên đồng hồ', body: 'Hai số liền nhau trên mặt đồng hồ cách nhau 30°. Lúc 2 giờ, hai kim cách nhau 2 khoảng, tạo thành góc 2 × 30 = 60 độ.', pic: { k: 'clock', h: 2, m: 0 }, because: { body: 'Lúc 3 giờ, hai kim tạo thành góc vuông 90°. Từ số 12 đến số 3 có 3 khoảng bằng nhau, nên mỗi khoảng là 90 : 3 = 30 độ.', pic: { k: 'clock', h: 3, m: 0 } }, gen: 0 }] },
  { id: 'm5-lines', title: 'Song song và vuông góc', sub: 'Hình bình hành, hình thoi', icon: 'railway-track', story: 'Đường ray phải song song thì tàu cứu hộ mới chạy được. Em kiểm tra giúp Bim nhé!', rescued: 'Đường ray thẳng tắp, tàu cứu hộ đã lên đường!', gens: [linesRel, quadName, quadSide, around], cards: [
    { title: 'Hai đường thẳng', body: 'Hai đường thẳng song song không bao giờ cắt nhau. Hai đường thẳng vuông góc cắt nhau tạo thành góc vuông.', pic: { k: 'two', a: twoLines(0, 0), b: twoLines(1, 0), la: 'song song', lb: 'vuông góc' }, gen: 0 },
    { title: 'Hình bình hành', body: 'Hình bình hành có hai cặp cạnh đối diện song song và bằng nhau. Cạnh AB bằng cạnh CD, cạnh BC bằng cạnh DA.', pic: { k: 'fig', fig: { pts: QUAD.para, names: RECT } }, gen: 2 },
    { title: 'Hình thoi', body: 'Hình thoi có hai cặp cạnh đối diện song song và bốn cạnh bằng nhau. Biết một cạnh là biết cả bốn cạnh.', pic: { k: 'shape', shape: 'rhombus', color: '#ff8a1f' }, gen: 1 }] },
  { id: 'm5-area', title: 'Đơn vị đo diện tích', sub: 'm², dm², cm², mm²', icon: 'world-map', story: 'Bơ làm vườn cho các chú thỏ và cần đo diện tích thật đúng. Em tính giúp Bơ nhé!', rescued: 'Khu vườn vừa vặn, các chú thỏ có nhà mới!', gens: [areaUnit, rectArea, paintArea, tiles], pairs: sumPairs((r, t) => { const i = r.int(0, 2); const a = r.int(2, t === 1 ? 9 : 40); return [`${a} ${AREA[i]}`, `${f(a * 100)} ${AREA[i + 1]}`]; }), cards: [
    { title: 'Vì sao gấp 100 lần?', body: 'Hình vuông cạnh 1 dm có 10 hàng, mỗi hàng 10 ô vuông 1 cm². Vậy 1 dm² = 100 cm².', pic: { k: 'grid', cols: 10, rows: 10, w: '10 cm', h: '10 cm' }, gen: 0 },
    { title: 'Từ lớn đến nhỏ', body: '1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm². Mỗi bước gấp nhau 100 lần, không phải 10 lần như độ dài.', pic: { k: 'row', items: [{ text: 'm²' }, { text: 'dm²' }, { text: 'cm²' }, { text: 'mm²' }] }, gen: 0 },
    { title: 'Cắt hình ra', body: 'Cắt hình chữ L thành hai hình chữ nhật: 4 × 8 = 32 và 6 × 4 = 24. Diện tích cả hình là 32 + 24 = 56 cm².', pic: { k: 'fig', fig: { pts: [[0, 0], [80, 0], [80, 80], [200, 80], [200, 160], [0, 160]], wide: 235, sides: ['4 cm', '', '', '', '10 cm'], lines: [{ a: [80, 80], b: [80, 160], dash: true }, beside([200, 80], [200, 160], '4 cm'), { a: [0, 160], b: [0, 0], text: '8 cm', at: [32, 80] }] } }, because: { body: 'Mỗi ô là 1 cm². Phần bên trái có 32 ô, phần bên phải có 24 ô. Cắt ra không mất ô nào, nên cộng lại là đủ cả hình.', pic: stairs([4, 4, 4, 4, 10, 10, 10, 10], 10) }, gen: 1 }] },
  { id: 'm5-units', title: 'Yến, tạ, tấn, giây, thế kỉ', sub: '3 tạ = ? kg', icon: 'delivery-truck', story: 'Xe tải của Đậu chỉ chở được một khối lượng nhất định. Em đổi đơn vị giúp để xe không bị quá tải nhé!', rescued: 'Xe chở vừa đủ và đến nơi đúng giờ!', gens: [massUnit, seconds, century, sortMass], pairs: sumPairs((r, t) => { const [u, k] = r.pick(MASS); const a = r.int(2, t === 1 ? 9 : 30); return [`${a} ${u}`, `${f(a * k)} kg`]; }), cards: [
    { title: 'Yến, tạ, tấn', body: `1 yến = 10 kg, 1 tạ = 100 kg, 1 tấn = ${f(1000)} kg. Đơn vị sau gấp 10 lần đơn vị trước.`, pic: { k: 'row', items: [{ text: 'kg' }, { text: 'yến' }, { text: 'tạ' }, { text: 'tấn' }] }, gen: 0 },
    { title: 'Phút và giây', body: '1 phút = 60 giây. Vậy 2 phút 15 giây là 120 + 15 = 135 giây.', pic: { k: 'icon', name: 'stopwatch' }, gen: 1 },
    { title: 'Tìm thế kỉ', body: 'Năm 1954: bỏ hai chữ số cuối còn 19, cộng 1 được thế kỉ 20. Riêng năm tận cùng là 00, như năm 1900, thì không cộng: thế kỉ 19.', pic: { k: 'big', text: '19 + 1 = 20' }, because: { body: 'Thế kỉ thứ nhất là từ năm 1 đến năm 100, nên hết năm 1900 là vừa đủ 19 thế kỉ. Năm 1954 ở sau năm 1900 nên đã sang thế kỉ 20.', pic: { k: 'line', from: 1800, to: 2100, step: 100, mark: 1954, hops: [[1900, 2000]] } }, gen: 2 }] },
];

const words: MathStation[] = [
  { id: 'm5-average', title: 'Trung bình cộng', sub: 'Chia cho đều', icon: 'bar-chart', story: 'Mỗi chú cún nhặt được số xương khác nhau. Em giúp Bim chia lại cho đều nhé!', rescued: 'Chú cún nào cũng có phần bằng nhau!', gens: [average, chartMean, evenMean, meanLine], cards: [
    { title: 'San cho bằng nhau', body: 'Có 3, 5 và 7 khúc xương. Gộp lại được 3 + 5 + 7 = 15, chia đều cho 3 bạn: mỗi bạn 5 khúc. Số 5 là trung bình cộng.', pic: { k: 'chart', type: 'columns', items: [{ name: 'Bim', v: 3 }, { name: 'Mơ', v: 5 }, { name: 'Tia', v: 7 }] }, gen: 0 },
    { title: 'Từ trung bình ra tổng', body: 'Trung bình cộng của 4 số là 20 thì tổng của chúng là 20 × 4 = 80. Biết tổng là tìm được số còn thiếu.', pic: { k: 'model', rows: [{ name: '', parts: 4, part: '20', text: '80' }] }, gen: 1 },
    { title: 'Lấy số chính giữa', body: 'Trung bình cộng của 11, 14, 17 là số đứng giữa: 14. Cách này chỉ dùng khi các số cách đều nhau.', pic: { k: 'row', items: [{ text: '11' }, { text: '14' }, { text: '17' }] }, trick: true, because: { body: 'So với 14, số 17 thừa 3 còn số 11 thiếu 3. Lấy 3 của số 17 bù cho số 11 thì cả ba số đều bằng 14.', pic: { k: 'line', from: 10, to: 18, step: 1, mark: 14, hops: [[17, 14], [11, 14]] } }, gen: 2 }] },
  { id: 'm5-sum-difference', title: 'Tổng và hiệu', sub: 'Tìm hai số', icon: 'magnifying-glass-tilted-left', story: 'Bim và Mơ quên mất mỗi bạn có bao nhiêu khúc xương. Em tìm lại giúp hai bạn nhé!', rescued: 'Đúng rồi! Hai bạn đã nhận lại đủ xương!', gens: [sdNumbers, sdWord, sdRect, sdMoney], cards: [
    { title: 'Bớt đi phần hơn', body: 'Tổng là 30, hiệu là 6. Bớt phần hơn: 30 − 6 = 24, còn lại hai lần số bé. Số bé là 24 : 2 = 12, số lớn là 12 + 6 = 18.', pic: sdModel('30', '6'), gen: 0 },
    { title: 'Tìm số lớn trước', body: 'Muốn tìm ngay số lớn, lấy tổng cộng với hiệu rồi chia 2. Tổng là 30, hiệu là 6 thì số lớn là (30 + 6) : 2 = 18.', pic: sdModel('30', '6'), because: { body: 'Thêm 6 vào số bé thì hai số bằng nhau. Tổng lúc này là 30 + 6 = 36, gồm hai lần số lớn, nên chia 2 được 18.', pic: { k: 'model', rows: [{ name: 'Số bé', parts: 1, extra: '+ 6' }, { name: 'Số lớn', parts: 1, extra: '6' }], total: '36' } }, gen: 1 },
    { title: 'Tổng bị giấu', body: 'Biết chu vi hình chữ nhật là 40 m thì tổng của chiều dài và chiều rộng là 40 : 2 = 20 m, vì chu vi gồm hai lần như vậy.', pic: rectFig(12, 8, ['12 m', '8 m']), gen: 2 }] },
  { id: 'm5-unit-rate', title: 'Rút về đơn vị', sub: '3 hộp có 24, 5 hộp có ?', icon: 'package', story: 'Tia đi mua đồ cho cả đội và phải tính đúng tiền. Em giúp Tia nhé!', rescued: 'Tia mua đủ đồ và trả đúng tiền!', gens: [perUnit, price, speedUp], cards: [
    { title: 'Tìm một phần trước', body: '3 hộp có 24 cái bút. Một hộp có 24 : 3 = 8 cái. Vậy 5 hộp có 8 × 5 = 40 cái.', pic: { k: 'model', rows: [{ name: '3 hộp', parts: 3, part: '8', text: '24' }, { name: '5 hộp', parts: 5, part: '8', text: '40' }] }, gen: 0 },
    { title: 'Hỏi ngược lại', body: '3 hộp có 24 cái bút, vậy 56 cái cần mấy hộp? Một hộp có 8 cái, nên cần 56 : 8 = 7 hộp.', pic: { k: 'model', rows: [{ name: '3 hộp', parts: 3, text: '24' }, { name: '? hộp', parts: 7, text: '56' }] }, gen: 2 },
    { title: 'Gấp mấy lần', body: '3 hộp có 24 cái bút, hỏi 6 hộp có bao nhiêu? 6 hộp gấp 2 lần 3 hộp nên có 24 × 2 = 48 cái, không cần tìm số bút của 1 hộp.', pic: { k: 'big', text: '24 × 2 = 48' }, trick: true, because: { body: 'Tách 6 hộp thành hai nhóm, mỗi nhóm 3 hộp. Nhóm nào cũng có 24 cái bút, nên tất cả là 24 + 24 = 48 cái.', pic: { k: 'model', rows: [{ name: '3 hộp', parts: 1, part: '24' }, { name: '6 hộp', parts: 2, part: '24', text: '48' }] } }, gen: 1 }] },
  { id: 'm5-fraction-of', title: 'Phân số của một số', sub: '3/4 của 20 và biểu đồ cột', icon: 'deciduous-tree', story: 'Đội cứu hộ trồng rừng và ghi kết quả lên biểu đồ. Em đọc biểu đồ và tính giúp Bơ nhé!', rescued: 'Khu rừng xanh trở lại, chim chóc bay về!', gens: [fracOf, chartRead, paintOf, chartThink], cards: [
    { title: 'Chia rồi nhân', body: 'Tìm 3/4 của 20: chia 20 thành 4 phần, mỗi phần 20 : 4 = 5. Lấy 3 phần được 5 × 3 = 15.', pic: { k: 'model', rows: [{ name: '', parts: 4, part: '5', text: '20' }] }, gen: 0 },
    { title: 'Đọc biểu đồ cột', body: 'Nhìn từ đỉnh cột ngang sang trái để đọc số. Cột của Mơ chỉ 20 cây, cột cao nhất là của Tia.', pic: { k: 'chart', type: 'columns', items: [{ name: 'Bim', v: 15 }, { name: 'Mơ', v: 20 }, { name: 'Tia', v: 30 }, { name: 'Đậu', v: 10 }] }, gen: 1 },
    { title: 'Tính phần còn lại', body: 'Có 40 quả táo, đã ăn 3/8 số đó. Phần còn lại là 5/8 của 40, tính luôn được 40 : 8 × 5 = 25 quả.', pic: { k: 'big', text: '8/8 − 3/8 = 5/8' }, trick: true, because: { body: 'Chia 40 thành 8 phần, mỗi phần có 40 : 8 = 5 quả. Đã ăn 3 phần màu cam nên còn 5 phần màu trắng, là 5 × 5 = 25 quả.', pic: { k: 'frac', n: 3, d: 8, style: 'bar' } }, gen: 0 }] },
];

const tricks: MathStation[] = [
  { id: 'm5-quick', title: 'Tính nhanh', sub: '36 × 25 = ?', icon: 'high-voltage', story: 'Mơ phải tính thật nhanh trước khi cơn bão tới. Em học mẹo cùng Mơ nhé!', rescued: 'Mơ hạ cánh kịp lúc, tính nhanh quá!', gens: [spreadOut, groupUp, times25, times99], pairs: sumPairs((r, t) => { const k = r.int(2, t === 1 ? 9 : 24); const a = r.int(12, 60); return r.yes() ? [`${k * 4} × 25`, `${k} × 100`] : t === 1 ? [`${a} × 9`, `${a * 10} − ${a}`] : [`${a} × 99`, `${f(a * 100)} − ${a}`]; }), cards: [
    { title: 'Gộp thừa số chung', body: `Tính 37 × 64 + 37 × 36: cả hai tích đều có 37, nên gộp 64 + 36 = 100, rồi 37 × 100 = ${f(3700)}.`, pic: { k: 'big', text: '37 × (64 + 36)' }, trick: true, because: { body: 'Hai hình chữ nhật cùng cao 37, một hình rộng 64, một hình rộng 36. Ghép lại được một hình cao 37, rộng 100. Diện tích không đổi.', pic: split(64, 36, '64', '36', '37') }, gen: 0 },
    { title: 'Gộp cho tròn trăm', body: 'Tính 37 + 48 + 63: gộp 37 + 63 = 100 trước, rồi 100 + 48 = 148.', pic: { k: 'big', text: '37 + 63 + 48' }, trick: true, because: { body: 'Ba đoạn nối nhau theo thứ tự nào thì cả dải vẫn dài như vậy. Đặt 37 cạnh 63 thì thấy ngay 100, cộng tiếp 48 rất dễ.', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '37 + 63', extra: '48' }], total: '148' } }, gen: 1 },
    { title: 'Nhân với 25', body: 'Tính 36 × 25: lấy 36 : 4 = 9, rồi 9 × 100 = 900.', pic: { k: 'big', text: '36 × 25 = 9 × 100' }, trick: true, because: { body: 'Cứ 4 lần 25 là được 100. Chia 36 lần thành từng nhóm 4 lần thì có 9 nhóm, nhóm nào cũng được 100, nên tất cả là 900.', pic: { k: 'model', rows: [{ name: '', parts: 9, part: '100', text: '36 × 25 = 900' }] } }, gen: 2 },
    { title: 'Nhân với 99', body: `Tính 47 × 99: lấy 47 × 100 = ${f(4700)}, rồi bớt đi 47, được ${f(4700)} − 47 = ${f(4653)}.`, pic: { k: 'big', text: `${f(4700)} − 47` }, trick: true, because: { body: 'Hình lớn rộng 100, cao 47. Hình rộng 99 chỉ thiếu một cột cao 47, nên lấy cả hình lớn rồi bớt đi đúng một lần 47.', pic: split(92, 8, '99', '1', '47') }, gen: 3 }] },
  { id: 'm5-gauss', title: 'Tính tổng dãy số', sub: '1 + 2 + 3 + ... + 100', icon: 'ladder', story: 'Bậc thang lên tháp cứu hộ có số viên gạch tăng dần. Em tính tổng số gạch giúp Đậu nhé!', rescued: 'Tháp đã xây xong, đèn cứu hộ sáng rực!', gens: [oneToN, countTerms, evenSum, nthTerm], pairs: sumPairs((r, t) => { const [a, d, k] = [r.int(1, 9), r.int(1, t === 1 ? 2 : 5), r.int(2, t === 1 ? 6 : 15)]; const b = a + (2 * k - 1) * d; return [`(${a} + ${b}) × ${k}`, f((a + b) * k)]; }), cards: [
    { title: 'Ghép đầu với cuối', body: 'Tính tổng các số từ 1 đến 10: ghép số đầu với số cuối được 1 + 10 = 11. Có 5 cặp như vậy nên tổng là 11 × 5 = 55.', pic: { k: 'line', from: 1, to: 10, step: 1, hops: [[1, 10], [2, 9], [3, 8], [4, 7], [5, 6]] }, trick: true, because: { body: 'Hàng đầu có 1 ô cam và 10 ô trắng, hàng sau có 2 và 9. Phần cam tăng 1 thì phần trắng giảm 1, nên cặp nào cũng được 11 ô.', pic: stairs([1, 2, 3, 4, 5], 11) }, gen: 0 },
    { title: 'Đếm số số hạng', body: 'Dãy 3, 7, 11, 15 cách đều 4 đơn vị. Có (15 − 3) : 4 = 3 khoảng cách, nên có 3 + 1 = 4 số.', pic: { k: 'row', items: [{ text: '3' }, { text: '7' }, { text: '11' }, { text: '15' }] }, because: { body: 'Giống như trồng cây: 4 cây đứng thành hàng chỉ có 3 khoảng trống ở giữa. Số cây luôn nhiều hơn số khoảng trống 1 đơn vị, nên phải cộng 1.', pic: { k: 'line', from: 3, to: 15, step: 4, hops: [[3, 7], [7, 11], [11, 15]] } }, gen: 1 },
    { title: 'Tổng dãy cách đều', body: 'Lấy số đầu cộng số cuối, nhân với số số hạng, rồi chia 2. Dãy 3, 7, 11, 15 có tổng là (3 + 15) × 4 : 2 = 36.', pic: { k: 'big', text: '(3 + 15) × 4 : 2' }, trick: true, because: { body: 'Phần cam là 3, 7, 11, 15 ô, phần trắng là dãy đó viết ngược. Hàng nào cũng 18 ô, 4 hàng có 18 × 4 = 72 ô. Cam bằng trắng nên chia 2.', pic: stairs([3, 7, 11, 15], 18) }, gen: 2 }] },
  { id: 'm5-counting', title: 'Đếm không sót', sub: 'Có bao nhiêu hình?', icon: 'puzzle-piece', story: 'Trên tường có mật mã làm từ các hình lồng nhau. Em đếm thật đủ để mở cửa nhé!', rescued: 'Cửa mở rồi, các chú cún chạy ùa ra!', gens: [countTri, countSquare, makeNumbers, countRect, shakes], cards: [
    { title: 'Đếm tam giác thật nhanh', body: 'Lấy số phần ở đáy nhân với số liền sau rồi chia 2. Đáy chia 4 phần: 4 × 5 : 2 = 10 tam giác. Không cần đếm từng hình.', pic: fan(4), trick: true, because: { body: 'Đáy chia 4 phần thì có 5 vạch từ đỉnh xuống. Mỗi vạch ghép với 4 vạch kia thành 4 tam giác: 5 × 4 = 20. Hình nào cũng có 2 vạch nên bị đếm 2 lần, vì vậy chia 2.', pic: fan(4) }, gen: 0 },
    { title: 'Hình vuông trong lưới', body: 'Lưới 3 × 3 thì tính 3 × 3 + 2 × 2 + 1 × 1 = 14 hình vuông. Mỗi lần bớt cả hai số đi 1 rồi nhân.', pic: board(3, 3), trick: true, because: { body: 'Hình vuông cạnh 2 ô đặt vào 3 cột chỉ có 2 chỗ, đặt vào 3 hàng cũng có 2 chỗ, nên có 2 × 2 = 4 hình. Hình to thêm 1 ô thì mỗi chiều bớt 1 chỗ.', pic: { k: 'grid', cols: 3, rows: 3, on: [[0, 0], [1, 0], [0, 1], [1, 1]] } }, gen: 1 },
    { title: 'Chọn từng chữ số', body: 'Từ 1, 2, 3 viết số có 2 chữ số khác nhau: chữ số đầu có 3 cách chọn, chữ số sau còn 2 cách, nên có 3 × 2 = 6 số.', pic: { k: 'big', text: '3 × 2 = 6' }, because: { body: 'Bắt đầu bằng 1 có 12, 13. Bắt đầu bằng 2 có 21, 23. Bắt đầu bằng 3 có 31, 32. Có 3 nhóm, mỗi nhóm 2 số, nên làm phép nhân.', pic: { k: 'row', items: ['12', '13', '21', '23', '31', '32'].map((text) => ({ text })) } }, gen: 2 },
    { title: 'Đếm cái bắt tay', body: 'Có 4 bạn, bạn nào cũng bắt tay 3 bạn còn lại. Số cái bắt tay là 4 × 3 : 2 = 6.', pic: { k: 'big', text: '4 × 3 : 2 = 6' }, trick: true, because: { body: 'Bim bắt tay Mơ thì cũng là Mơ bắt tay Bim. Tính 4 × 3 = 12 là đếm mỗi cái bắt tay hai lần, nên phải chia 2. Trong hình có đúng 6 đoạn thẳng.', pic: handshakes() }, gen: 4 }] },
  { id: 'm5-suppose', title: 'Vừa gà vừa chó', sub: 'Giả sử tất cả là gà', icon: 'rooster', story: 'Bơ chỉ kịp đếm số con vật và số chân trong sân. Em tìm giúp Bơ có bao nhiêu gà, bao nhiêu chó nhé!', rescued: 'Đếm đủ rồi! Gà về chuồng, chó về nhà!', gens: [animals, firstStep, wheels, notes], cards: [
    { title: 'Giả sử tất cả là gà', body: 'Có 5 con và 14 chân. Nếu cả 5 con là gà thì chỉ có 5 × 2 = 10 chân. Còn thiếu 14 − 10 = 4 chân.', pic: { k: 'things', sets: [{ icon: 'chicken', n: 5 }] }, gen: 1 },
    { title: 'Đổi gà thành chó', body: 'Có 5 con và 14 chân. Nếu tất cả là gà thì thiếu 4 chân, nên số chó là 4 : 2 = 2 con. Số gà là 5 − 2 = 3 con.', pic: { k: 'things', sets: [{ icon: 'chicken', n: 3 }, { icon: 'dog', n: 2 }] }, because: { body: 'Đổi 1 con gà thành 1 con chó thì số con không đổi, còn số chân thêm 4 − 2 = 2. Đang thiếu 4 chân nên phải đổi 2 con.', pic: { k: 'model', rows: [{ name: 'chân gà', parts: 2 }, { name: 'chân chó', parts: 4 }], diff: 'hơn 2 chân' } }, gen: 0 },
    { title: 'Thử lại', body: 'Có 3 con gà và 2 con chó: 3 × 2 = 6 chân gà và 2 × 4 = 8 chân chó, tất cả là 6 + 8 = 14 chân. Đúng rồi!', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '6', extra: '8' }], total: '14' }, gen: 2 }] },
];

export const GRADE4: MathCourse = { id: 5, name: 'Phân số và số lớn', age: 'Lớp 4', icon: 'rocket', scene: 3, chapters: [
  { name: 'Số tự nhiên', stations: numbers },
  { name: 'Phân số', stations: fractions },
  { name: 'Hình học và đo lường', stations: geometry },
  { name: 'Giải toán', stations: words },
  { name: 'Nâng cao và thử thách', stations: tricks },
] };
