import { CAST, choose, choosePic, f, num, range } from './kit';
import type { Cell, Fig, Gen, MathCourse, Opt, Pic, Problem, Rand } from './types';
import { sayWhole } from './voice';

type P2 = [number, number];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Tries again until the numbers fit the grade. */
const until = <T,>(make: () => T, ok: (x: T) => boolean): T => { for (let i = 0; i < 3000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no fitting numbers'); };
/** "số kẹo", not "số cái kẹo". */
const bare = (name: string) => name.replace(/^cái /, '');
const total = (a: number[]) => a.reduce((x, y) => x + y, 0);
const digits = (n: number) => String(n).split('').map(Number);
const places = (n: number) => digits(n).map((d, i, a) => d * 10 ** (a.length - 1 - i)).filter((x) => x > 0);
const column = (a: number, b: number, one: (x: number, y: number, k: number) => number) => range(0, 4).reduce((s, k) => s + one(Math.floor(a / 10 ** k) % 10, Math.floor(b / 10 ** k) % 10, k) * 10 ** k, 0);
/** What comes out when the carried or borrowed ones are forgotten. */
const noCarry = (a: number, b: number) => column(a, b, (x, y) => (x + y) % 10);
const noBorrow = (a: number, b: number) => column(a, b, (x, y) => Math.abs(x - y));
const carries = (a: number, b: number) => { let [c, n] = [0, 0]; for (let k = 1; k <= 1e5; k *= 10) { c = (Math.floor(a / k) % 10) + (Math.floor(b / k) % 10) + c > 9 ? 1 : 0; n += c; } return n; };
const carriesMul = (a: number, k: number) => { let [c, n] = [0, 0]; for (const d of digits(a).reverse()) { c = Math.floor((d * k + c) / 10); if (c) n++; } return n - (c ? 1 : 0); };
const mulNoCarry = (a: number, k: number) => column(a, 0, (x) => (x * k) % 10);
/** Neighbours of a round number that are round as well. */
const around = (r: Rand, n: number, u: number) => r.mix([n + u, n - u, n + 2 * u, n - 2 * u].filter((x) => x > 0));
const sorted = (ask: (way: string) => string, items: { t: string; v: number }[], up: boolean): Problem => { const s = [...items].sort((a, b) => (up ? a.v - b.v : b.v - a.v)).map((x) => x.t); return { ask: ask(up ? 'bé đến lớn' : 'lớn đến bé'), answer: s.join(' '), why: `Thứ tự đúng là: ${s.join('; ')}.`, make: { k: 'order', items: s, answer: s } }; };
const signs = (a: string, b: string, x: number, y: number, why: string): Problem => ({ ask: 'Dấu nào điền vào ô trống?', pic: { k: 'big', text: `${a} ? ${b}` }, answer: x > y ? '>' : x < y ? '<' : '=', why, options: ['>', '<', '='].map((s): Opt => ({ id: s, text: s })) });
const valuePairs = (make: (r: Rand) => [string, number]) => (r: Rand): [string, string][] => Array.from({ length: 60 }, () => { const [t, n] = make(r); return [t, f(n)] as [string, string]; });

/* ---------- 1. Tables ---------- */
const PACK = [{ box: 'đĩa', name: 'quả táo', icon: 'red-apple' }, { box: 'hộp', name: 'cái bút chì', icon: 'pencil' }, { box: 'túi', name: 'cái kẹo', icon: 'candy' }, { box: 'lọ', name: 'bông hoa', icon: 'tulip' }];
const times = (ns: number[]): Gen => (r, t) => {
  const n = r.pick(ns);
  if (t === 1) { const k = r.int(2, 5); return num(r, `${n} × ${k} = ?`, n * k, `${n} được lấy ${k} lần: ${Array(k).fill(n).join(' + ')} = ${n * k}.`, { pic: { k: 'groups', icon: r.pick(PACK).icon, groups: k, each: n }, slips: [n + k, n * (k - 1), n * (k + 1)] }); }
  const k = r.int(t === 2 ? 3 : 4, t === 2 ? 10 : 9);
  if (t === 2) return r.yes() ? num(r, `${n} × ${k} = ?`, n * k, `Từ ${n} × ${k - 1} = ${n * (k - 1)}, thêm ${n} nữa: ${n * (k - 1)} + ${n} = ${n * k}.`, { slips: [n * (k - 1), n * (k + 1), n + k] }) : num(r, `${k} × ${n} = ?`, n * k, `Đổi chỗ hai thừa số thì tích không đổi: ${n} × ${k} = ${n * k}.`, { slips: [n * (k - 1), n * (k + 1), n + k] });
  return num(r, r.yes() ? `${n} × ? = ${n * k}` : `? × ${n} = ${n * k}`, k, `Lấy tích chia cho thừa số đã biết: ${n * k} : ${n} = ${k}.`, { slips: [k + 1, k - 1], min: 1 });
};
const share = (ns: number[]): Gen => (r, t) => {
  const n = r.pick(ns); const q = t === 1 ? r.int(2, 5) : r.int(3, 10); const p = n * q;
  if (t === 1) return num(r, `${p} : ${n} = ?`, q, `Chia ${p} thành các nhóm ${n}, được ${q} nhóm, vì ${n} × ${q} = ${p}.`, { pic: { k: 'groups', icon: r.pick(PACK).icon, groups: q, each: n }, slips: [q + 1, q - 1], min: 1 });
  if (t === 2) return num(r, `${p} : ${n} = ?`, q, `Nhớ bảng nhân ${n}: ${n} × ${q} = ${p}, nên ${p} : ${n} = ${q}.`, { slips: [q + 1, q - 1], min: 1 });
  return r.yes() ? num(r, `? : ${n} = ${q}`, p, `Muốn tìm số bị chia, lấy thương nhân với số chia: ${q} × ${n} = ${p}.`, { slips: [q + n, p + n, p - n] }) : num(r, `${p} : ? = ${q}`, n, `Muốn tìm số chia, lấy số bị chia chia cho thương: ${p} : ${q} = ${n}.`, { slips: [n + 1, n - 1], min: 1 });
};
const tableWord = (ns: number[]): Gen => (r, t) => {
  const { box, name } = r.pick(PACK); const n = r.pick(ns); const k = t === 1 ? r.int(2, 6) : r.int(4, 9); const p = n * k;
  if (t === 1) return num(r, `Mỗi ${box} có ${n} ${name}. Hỏi ${k} ${box} như thế có bao nhiêu ${name}?`, p, `${n} được lấy ${k} lần: ${n} × ${k} = ${p}.`, { pic: { k: 'model', rows: [{ name: '', parts: k, part: `${n}` }], total: '?' }, slips: [n + k, p - n, p + n] });
  if (t === 2) return num(r, `Có ${p} ${name}, xếp đều vào các ${box}, mỗi ${box} ${n} ${name}. Hỏi xếp được mấy ${box}?`, k, `Đếm xem ${p} có mấy nhóm ${n}: ${p} : ${n} = ${k}.`, { slips: [k + 1, k - 1], min: 1 });
  const more = r.int(2, 9); return num(r, `Có ${k} ${box}, mỗi ${box} ${n} ${name}, và ${more} ${name} để ở ngoài. Hỏi có tất cả bao nhiêu ${name}?`, p + more, `Trong các ${box}: ${n} × ${k} = ${p}. Thêm số ở ngoài: ${p} + ${more} = ${p + more}.`, { slips: [p, n + k + more, p - more] });
};
const jumps: Gen = (r, t) => {
  const n = r.pick([3, 4]); const k = r.int(3, 9);
  if (t < 3) { const at = t === 1 ? r.int(3, 6) : r.int(5, 10); return { ask: `Cún xuất phát từ số 0, mỗi bước nhảy thêm ${n}. Sau ${at} bước, cún đến số nào?`, answer: String(n * at), why: `Mỗi bước là ${n}, nhảy ${at} bước: ${n} × ${at} = ${n * at}.`, make: { k: 'line', from: 0, to: n * 10, step: n, at: n * at, start: 0 } }; }
  const back = r.int(2, k); return { ask: `Cún đứng ở số ${n * k}, mỗi bước nhảy lùi ${n}. Sau ${back} bước, cún đến số nào?`, answer: String(n * (k - back)), why: `Cún lùi ${n} × ${back} = ${n * back}. Số cún đến là ${n * k} − ${n * back} = ${n * (k - back)}.`, make: { k: 'line', from: 0, to: n * 10, step: n, at: n * (k - back), start: n * k } };
};
const paintTable: Gen = (r, t) => {
  const n = r.pick([6, 7]);
  if (t < 3) { const k = t === 1 ? r.int(2, 3) : r.int(4, 6); return { ask: `Bé tô số ô bằng kết quả của ${r.pick([`${n} × ${k}`, `${k} × ${n}`])} nhé!`, answer: String(n * k), why: `Tô ${k} hàng, mỗi hàng ${n} ô: ${n} × ${k} = ${n * k}.`, make: { k: 'paint', cols: n, rows: k + 1, need: n * k } }; }
  const [k, more] = [r.int(3, 5), r.int(1, 5)]; return { ask: `Bé tô số ô bằng kết quả của ${n} × ${k} + ${more} nhé!`, answer: String(n * k + more), why: `Tô ${k} hàng ${n} ô rồi thêm ${more} ô: ${n * k} + ${more} = ${n * k + more}.`, make: { k: 'paint', cols: n, rows: k + 2, need: n * k + more } };
};
const orderTable: Gen = (r, t) => {
  const make = () => { const n = r.pick([8, 9]); const k = r.int(2, 9); return t === 3 && r.yes() ? { t: `${n * k} : ${n}`, v: k } : { t: r.yes() || t === 1 ? `${n} × ${k}` : `${k} × ${n}`, v: n * k }; };
  const items = until(() => range(1, t === 1 ? 3 : 4).map(make), (a) => new Set(a.map((x) => x.v)).size === a.length);
  return { ...sorted((way) => `Bé tính nhẩm rồi chạm các phép tính theo kết quả từ ${way}.`, items, t < 3 || r.yes()), why: `Các kết quả là: ${items.map((x) => `${x.t} = ${x.v}`).join('; ')}.` };
};
const tablePairs = (ns: number[]) => valuePairs((r) => { const [n, k] = [r.pick(ns), r.int(2, 9)]; return r.yes(0.65) ? [`${n} × ${k}`, n * k] : [`${n * k} : ${n}`, k]; });

const left = (r: Rand, t: number) => { const d = t === 1 ? r.int(3, 6) : r.int(4, 9); const q = t === 1 ? r.int(2, 4) : r.int(4, 9); const s = r.int(1, d - 1); return { d, q, s, n: d * q + s }; };
const qr = (q: number, s: number) => `${q} (dư ${s})`;
const remDiv: Gen = (r, t) => {
  const { d, q, s, n } = left(r, t);
  if (t === 3) return num(r, `Số nào chia cho ${d} thì được ${q} và dư ${s}?`, n, `Lấy thương nhân số chia rồi cộng số dư: ${q} × ${d} = ${q * d}, ${q * d} + ${s} = ${n}.`, { slips: [q * d, q * d - s, q + d + s] });
  return choose(`${n} : ${d} = ?`, qr(q, s), r.mix([qr(q - 1, s + d), qr(q, s === 1 ? 2 : s - 1), qr(q + 1, s)]), `${d} × ${q} = ${d * q}, còn thừa ${n} − ${d * q} = ${s}. Số dư ${s} bé hơn ${d} là đúng.`, t === 1 ? { k: 'things', sets: [{ icon: r.pick(PACK).icon, n }], perRow: d } : undefined);
};
const remOnly: Gen = (r, t) => {
  const { d, q, s, n } = left(r, Math.min(t, 2));
  if (t === 1) return num(r, `${n} chia cho ${d} dư mấy?`, s, `${n} có ${q} nhóm ${d} là ${q * d}. Còn thừa ${n} − ${q * d} = ${s}.`, { slips: [q, d], min: 0 });
  if (t === 2) {
    const [e, m] = [r.int(3, 9), r.int(3, 9)]; const rest = r.yes(0.4) ? 0 : r.int(1, e - 1); const right = e * m + rest; const wrongs = r.mix(range(Math.max(e, right - 9), right + 9).filter((x) => x % e !== rest)).slice(0, 3);
    return choose(rest ? `Số nào chia cho ${e} thì dư ${rest}?` : `Số nào chia hết cho ${e}?`, `${right}`, wrongs.map(String), rest ? `${e} × ${m} = ${e * m}, thêm ${rest} là ${right}. Vậy ${right} chia cho ${e} được ${m} và dư ${rest}.` : `${e} × ${m} = ${right} nên ${right} : ${e} = ${m}, không thừa gì.`);
  }
  return r.yes() ? num(r, `Một số chia cho ${d}. Số dư lớn nhất có thể là mấy?`, d - 1, `Số dư luôn bé hơn số chia ${d}, nên lớn nhất là ${d - 1}.`, { slips: [d, d + 1], min: 0 }) : num(r, `${n} bớt đi ít nhất mấy đơn vị thì chia hết cho ${d}?`, s, `${n} chia cho ${d} được ${q} và dư ${s}. Bớt đúng số dư ${s} là chia hết.`, { slips: [d - s, d], min: 1 });
};
const remWord: Gen = (r, t) => {
  if (t === 3) { const { d: seat, q, s } = left(r, 1); const k = q + 2; const all = seat * (k - 1) + s; return num(r, `Mỗi xe chở được ${seat} chú cún. Có ${all} chú cún thì cần ít nhất mấy xe?`, k, `${all} chia cho ${seat} được ${k - 1} và dư ${s}. Phần dư cũng cần một xe: ${k - 1} + 1 = ${k}.`, { slips: [k - 1, k + 1], min: 1 }); }
  const { d, q, s, n } = left(r, t); const { box, name } = r.pick(PACK);
  return num(r, `Có ${n} ${name}, xếp vào các ${box}, mỗi ${box} ${d} ${name}. ${t === 1 ? `Hỏi xếp được nhiều nhất mấy ${box} đầy` : `Hỏi còn thừa mấy ${name}`}?`, t === 1 ? q : s, `${n} chia cho ${d} được ${q} và dư ${s}. Vậy được ${q} ${box} đầy và thừa ${s} ${name}.`, { slips: t === 1 ? [q + 1, s] : [q, d - s], min: 0 });
};
const remTake: Gen = (r, t) => {
  const d = t === 1 ? r.int(3, 4) : r.int(5, 9); const s = r.int(1, d - 1); const q = t === 1 ? r.int(2, 5) : r.int(3, 8); const n = d * q + s; const pieces = range(1, 10).map(() => ({ v: 1, icon: 'candy' }));
  if (t < 3) return { ask: `Có ${n} cái kẹo, chia vào các túi, mỗi túi ${d} cái. Bé chọn đúng số kẹo còn thừa nhé!`, answer: String(s), why: `${n} chia cho ${d} được ${q} và dư ${s}. Còn thừa ${s} cái kẹo.`, make: { k: 'collect', target: s, pieces, unit: 'things' } };
  return { ask: `Có ${n} cái kẹo, mỗi túi cần ${d} cái. Bé lấy thêm ít nhất bao nhiêu cái để không còn kẹo lẻ?`, answer: String(d - s), why: `${n} chia cho ${d} được ${q} và dư ${s}. Cần thêm ${d} − ${s} = ${d - s} cái cho đủ một túi nữa.`, make: { k: 'collect', target: d - s, pieces, unit: 'things' } };
};

/* ---------- 2. Big numbers ---------- */
const RANK = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn'];
const made = (n: number) => { const d = digits(n); const p = d.map((x, i) => (x ? `${x} ${RANK[d.length - 1 - i]}` : '')).filter(Boolean); return `${p.slice(0, -1).join(', ')} và ${p[p.length - 1]}`; };
const words = (n: number) => cap(sayWhole(n).join(' '));
const swapDigits = (n: number, i: number, j: number) => { const d = digits(n); [d[i], d[j]] = [d[j], d[i]]; return Number(d.join('')); };
const readBig: Gen = (r, t) => {
  if (t === 1) { const n = r.int(1, 3) * 1000 + r.int(1, 5) * 100 + r.int(0, 6) * 10 + r.int(1, 9); const d = digits(n); return num(r, 'Các khối trong hình chỉ số nào?', n, `Có ${d[0]} nghìn, ${d[1]} trăm, ${d[2]} chục và ${d[3]} đơn vị, là số ${f(n)}.`, { pic: { k: 'blocks', n }, slips: [swapDigits(n, 0, 1), swapDigits(n, 2, 3), n + 100].filter((x) => x > 999) }); }
  const n = until(() => r.int(10001, 99999), (x) => { const z = digits(x).filter((d) => d === 0).length; return t === 2 ? z === 0 : z === 2; });
  if (r.yes()) return num(r, `Số gồm ${made(n)} là số nào?`, n, t === 2 ? `Viết lần lượt các hàng từ trái sang phải: ${f(n)}.` : `Hàng nào không có thì viết chữ số 0 vào hàng đó: ${f(n)}.`, { slips: t === 2 ? [swapDigits(n, 1, 2), swapDigits(n, 3, 4), n + 1000] : [Number(String(n).replace('0', '')), swapDigits(n, 2, 3), swapDigits(n, 1, 2)] });
  const wrong = [swapDigits(n, 1, 2), swapDigits(n, 3, 4), swapDigits(n, 0, 1), n + (n > 90000 ? -10000 : 10000), n + (n % 100 > 89 ? -10 : 10)].filter((x) => x !== n && x > 9999);
  return choose(`Số ${f(n)} đọc là gì?`, words(n), r.mix([...new Set(wrong)]).map(words), 'Đọc phần nghìn trước, rồi đọc ba chữ số cuối: trăm, chục, đơn vị.');
};
const digitValue: Gen = (r, t) => {
  if (t === 3) { const n = until(() => r.int(12000, 98999), (x) => digits(x).every((d) => d > 0)); const p = places(n); const i = r.int(0, 4); return num(r, `${p.map((x, j) => (j === i ? '?' : f(x))).join(' + ')} = ${f(n)}`, p[i], `Chữ số hàng ${RANK[4 - i]} của ${f(n)} là ${digits(n)[i]}, nên có giá trị ${f(p[i])}.`, { slips: [p[i] * 10, p[i] / 10, digits(n)[i], p[i] * 100].filter((x) => Number.isInteger(x) && x < 100000), min: 1 }); }
  const n = until(() => (t === 1 ? r.int(1023, 9876) : r.int(10234, 98765)), (x) => new Set(digits(x)).size === digits(x).length);
  const d = digits(n); const i = until(() => r.int(0, d.length - 2), (x) => d[x] > 0); const v = d[i] * 10 ** (d.length - 1 - i);
  return num(r, `Trong số ${f(n)}, chữ số ${d[i]} có giá trị là bao nhiêu?`, v, `Chữ số ${d[i]} đứng ở hàng ${RANK[d.length - 1 - i]}, nên có giá trị ${f(v)}.`, { slips: [d[i], v * 10, v / 10, v * 100].filter((x) => x <= 100000), min: 1 });
};
const rounding: Gen = (r, t) => {
  const k = t === 1 ? 1 : t === 2 ? r.int(2, 3) : r.int(3, 4); const u = 10 ** k; const name = ['', 'chục', 'trăm', 'nghìn', 'chục nghìn'][k];
  const n = until(() => (t === 1 ? r.int(101, 989) : t === 2 ? r.int(1001, 9899) : r.int(10001, 94999)), (x) => x % u > 0 && (t === 1 || x % 10 > 0)); const low = Math.floor(n / u) * u; const x = Math.floor((n % u) / (u / 10)); const up = x >= 5; const a = up ? low + u : low;
  return num(r, `Làm tròn số ${f(n)} đến hàng ${name} thì được số nào?`, a, `Nhìn chữ số hàng ${RANK[k - 1]}: ${x} ${up ? 'từ 5 trở lên nên làm tròn lên' : 'bé hơn 5 nên làm tròn xuống'}, được ${f(a)}.`, { pic: t === 1 ? { k: 'line', from: low, to: low + u, step: 1, mark: n } : undefined, slips: [up ? low : low + u, up ? low + 2 * u : low - u, low + u / 10 * x].filter((v) => v > 0 && v !== a) });
};
const orderBig: Gen = (r, t) => {
  const base = until(() => (t === 1 ? r.int(1000, 9999) : r.int(10000, 99999)), (x) => new Set(digits(x)).size > 3 && digits(x).every((d) => d > 0));
  const list = until(() => { const s = new Set<number>([base]); for (let i = 0; i < 60 && s.size < (t === 1 ? 3 : 4); i++) s.add(t === 1 ? r.int(1000, 9999) : t === 2 ? base - (base % 10000) + r.int(1000, 9999) : Number(r.mix(digits(base)).join(''))); return [...s]; }, (a) => a.length === (t === 1 ? 3 : 4));
  const up = t < 3 || r.yes(); return { ...sorted((way) => `Bé chạm các số theo thứ tự từ ${way}.`, list.map((v) => ({ t: f(v), v })), up), why: t === 1 ? 'So sánh chữ số hàng nghìn trước. Nếu bằng nhau thì so sánh tiếp hàng trăm.' : 'So sánh lần lượt từ hàng chục nghìn. Hàng nào bằng nhau thì so sánh tiếp hàng bên phải.' };
};

const sumBig = (r: Rand, t: number) => until(() => { const a = t === 1 ? r.int(1100, 6900) : r.int(12000, 69000); return [a, t === 1 ? r.int(1100, 9900 - a) : r.int(3000, 99000 - a)] as P2; }, ([a, b]) => { const c = carries(a, b); return c >= 1 && c <= 2 && a % 10 > 0 && b % 10 > 0; });
const addBig: Gen = (r, t) => {
  const [a, b] = sumBig(r, t); const s = a + b;
  if (t === 3) return num(r, r.yes() ? `${f(a)} + ? = ${f(s)}` : `? + ${f(a)} = ${f(s)}`, b, `Muốn tìm số hạng chưa biết, lấy tổng trừ số hạng kia: ${f(s)} − ${f(a)} = ${f(b)}.`, { slips: [noBorrow(s, a), b + 1000, b - 100] });
  return num(r, `${f(a)} + ${f(b)} = ?`, s, `Cộng từ phải sang trái, hàng nào đủ 10 thì nhớ 1 sang hàng bên trái. Được ${f(s)}.`, { pic: t === 1 ? { k: 'column', a, b, op: '+' } : undefined, slips: [noCarry(a, b), s + 1000, s - 100] });
};
const subBig: Gen = (r, t) => {
  const [a, b] = sumBig(r, t); const s = a + b;
  if (t === 3) return r.yes() ? num(r, `? − ${f(b)} = ${f(a)}`, s, `Muốn tìm số bị trừ, lấy hiệu cộng số trừ: ${f(a)} + ${f(b)} = ${f(s)}.`, { slips: [Math.abs(a - b), noCarry(a, b), s - 1000] }) : num(r, `${f(s)} − ? = ${f(a)}`, b, `Muốn tìm số trừ, lấy số bị trừ trừ đi hiệu: ${f(s)} − ${f(a)} = ${f(b)}.`, { slips: [noBorrow(s, a), b + 1000, b - 100] });
  return num(r, `${f(s)} − ${f(b)} = ?`, a, `Trừ từ phải sang trái, hàng nào không đủ thì mượn 1 ở hàng bên trái. Thử lại: ${f(a)} + ${f(b)} = ${f(s)}.`, { pic: t === 1 ? { k: 'column', a: s, b, op: '−' } : undefined, slips: [noBorrow(s, b), a + 1000, a - 100] });
};
const mental: Gen = (r, t) => {
  const u = t === 1 ? 1000 : t === 2 ? 100 : 10000; const s = t === 1 ? r.int(5, 18) : t === 2 ? r.int(31, 99) : 10; const a = t === 2 ? r.int(12, s - 12) : r.int(2, s - 2); const b = s - a; const [x, y, z] = [a * u, b * u, s * u]; const n = t === 2 ? 'trăm' : 'nghìn'; 
  if (t === 3) { const c = r.int(1, 9); const v = until(() => r.int(11, 89), (q) => q % 10 > 0) * 1000; return r.yes() ? num(r, `100\u00a0000 − ${f(v)} = ?`, 100000 - v, `100 nghìn − ${v / 1000} nghìn = ${100 - v / 1000} nghìn. Vậy được ${f(100000 - v)}.`, { slips: [110000 - v, 90000 - v, 100000 - v + 1000].filter((q) => q > 0) }) : num(r, `${f(c * 10000)} + ? = 100\u00a0000`, 100000 - c * 10000, `${c} chục nghìn thêm ${10 - c} chục nghìn được 10 chục nghìn, là 100\u00a0000.`, { slips: around(r, 100000 - c * 10000, 10000) }); }
  return r.yes() ? num(r, `${f(x)} + ${f(y)} = ?`, z, `${a } ${n} + ${b } ${n} = ${s } ${n}. Vậy được ${f(z)}.`, { slips: [z / 10, ...around(r, z, u * (t === 2 ? 10 : 1))] }) : num(r, `${f(z)} − ${f(x)} = ?`, y, `${s } ${n} − ${a } ${n} = ${b } ${n}. Vậy được ${f(y)}.`, { slips: [y / 10, ...around(r, y, u * (t === 2 ? 10 : 1))] });
};
const bigWord: Gen = (r, t) => {
  if (t === 1) { const [a, d] = until(() => [r.int(120, 480), r.int(25, 160)] as P2, ([x, y]) => y * 3 < x * 2 && carries(x, y) > 0 && y % 10 > 0); const more = r.yes(); return num(r, `Buổi sáng trạm phát ${f(more ? a : a + d)} khẩu phần ăn, buổi chiều phát ${more ? 'nhiều' : 'ít'} hơn buổi sáng ${d} khẩu phần. Buổi chiều trạm phát bao nhiêu khẩu phần?`, more ? a + d : a, more ? `Nhiều hơn thì cộng: ${a} + ${d} = ${a + d}.` : `Ít hơn thì trừ: ${a + d} − ${d} = ${a}.`, { pic: { k: 'model', rows: more ? [{ name: 'Sáng', parts: 1, part: `${a}` }, { name: 'Chiều', parts: 1, extra: `${d}`, text: '?' }] : [{ name: 'Sáng', parts: 1, extra: `${d}`, text: `${a + d}` }, { name: 'Chiều', parts: 1, part: '?' }] }, slips: [more ? Math.abs(a - d) : a + 2 * d, more ? noCarry(a, d) : noBorrow(a + d, d)] }); }
  const [a, b] = until(() => [r.int(21, 49) * 100, r.int(12, 45) * 100] as P2, ([x, y]) => x !== y); const s = a + b;
  if (t === 2) return num(r, `Trạm có ${f(s)} viên gạch, đã dùng ${f(a)} viên. Trạm còn lại bao nhiêu viên gạch?`, b, `Dùng bớt đi thì trừ: ${f(s)} − ${f(a)} = ${f(b)}.`, { slips: [s + a, noBorrow(s, a), b + 1000] });
  const c = r.int(3, 11) * 100; return num(r, `Trạm có ${f(s)} viên gạch, buổi sáng dùng ${f(a)} viên, buổi chiều dùng ${f(c)} viên. Trạm còn lại bao nhiêu viên gạch?`, s - a - c, `Đã dùng ${f(a)} + ${f(c)} = ${f(a + c)} viên. Còn lại ${f(s)} − ${f(a + c)} = ${f(s - a - c)} viên.`, { slips: [s - a, s - a + c, s + a + c] });
};

const mulBig: Gen = (r, t) => {
  const [a, k] = until(() => [t === 1 ? r.int(12, 49) : t === 2 ? r.int(112, 2450) : r.int(112, 980), r.int(2, t === 1 ? 6 : 8)] as P2, ([x, y]) => x % 10 > 1 && x * y < 10000 && carriesMul(x, y) >= 1 && carriesMul(x, y) <= 2); const p = a * k;
  if (t === 3) return num(r, r.yes() ? `? × ${k} = ${f(p)}` : `${k} × ? = ${f(p)}`, a, `Lấy tích chia cho thừa số đã biết: ${f(p)} : ${k} = ${f(a)}.`, { slips: [a + 10, a - 10, a + 1] });
  return num(r, `${f(a)} × ${k} = ?`, p, t === 1 ? `Tách ${a} thành ${places(a).join(' và ')}: ${places(a).map((x) => `${x} × ${k} = ${x * k}`).join(', ')}, cộng lại được ${p}.` : `Nhân từng hàng với ${k} rồi cộng lại: ${places(a).map((x) => f(x * k)).join(' + ')} = ${f(p)}.`, { pic: t === 1 ? { k: 'column', a, b: k, op: '×' } : undefined, slips: [mulNoCarry(a, k), p + 10, p - k], min: 1 });
};
const divBig: Gen = (r, t) => {
  const d = r.int(2, t === 1 ? 5 : 9);
  if (t === 1) { const [x, y] = [r.int(1, 3), r.int(2, 9)]; const n = (x * 10 + y) * d; return num(r, `${n} : ${d} = ?`, x * 10 + y, `Tách ${n} thành ${x * 10 * d} và ${y * d}: ${x * 10 * d} : ${d} = ${x * 10}, ${y * d} : ${d} = ${y}. Được ${x * 10 + y}.`, { slips: [x * 10 + y + 1, x * 10 + y - 10, x * 10 + y + 10], min: 1 }); }
  const q = until(() => r.int(112, 1890), (x) => x * d >= 1000 && x * d < 10000 && x % 10 > 0); const n = q * d;
  if (t === 2) return num(r, `${f(n)} : ${d} = ?`, q, `Chia lần lượt từ trái sang phải. Thử lại bằng phép nhân: ${f(q)} × ${d} = ${f(n)}.`, { slips: [q + 10, q - 100, q + 1], min: 1 });
  if (r.yes(0.4)) return num(r, `? : ${d} = ${f(q)}`, n, `Muốn tìm số bị chia, lấy thương nhân với số chia: ${f(q)} × ${d} = ${f(n)}.`, { slips: [mulNoCarry(q, d), n + d, n - 100], min: 1 });
  const s = r.int(1, d - 1); return choose(`${f(n + s)} : ${d} = ?`, `${f(q)} (dư ${s})`, r.mix([`${f(q + 1)} (dư ${s})`, `${f(q - 1)} (dư ${s + d})`, `${f(q)} (dư ${s === 1 ? 2 : s - 1})`]), d > 1 ? `Thử lại: ${f(q)} × ${d} = ${f(n)}, cộng số dư ${s} được ${f(n + s)}. Số dư bé hơn số chia ${d}.` : '');
};
const UNIT = [['cm', 'mm', 10], ['km', 'm', 1000], ['kg', 'g', 1000], ['l', 'ml', 1000]] as const;
const convert: Gen = (r, t) => {
  const [a, b, k] = t === 1 ? r.pick(UNIT) : r.pick(UNIT.slice(1)); const n = r.int(2, 9); const v = n * k;
  if (t === 1) return num(r, `${n} ${a} = ? ${b}`, v, `1 ${a} bằng ${f(k)} ${b}, nên ${n} ${a} bằng ${n} × ${f(k)} = ${f(v)} ${b}.`, { unit: b, slips: [v / 10, v * 10, v + k].filter((x) => x <= 100000) });
  const x = r.int(2, 18) * 50;
  if (t === 2) return num(r, `${n} ${a} ${x} ${b} = ? ${b}`, v + x, `${n} ${a} bằng ${f(v)} ${b}. Thêm ${x} ${b} nữa: ${f(v)} + ${x} = ${f(v + x)}.`, { unit: b, slips: [n + x, n * 100 + x, n * 10000 + x] });
  const [m, w] = [r.int(1, 3), r.pick([2, 4, 5, 8])]; return num(r, `${m} ${a} chia đều thành ${w} phần thì mỗi phần được bao nhiêu ${b}?`, (m * k) / w, `Đổi ${m} ${a} bằng ${f(m * k)} ${b}. Rồi chia: ${f(m * k)} : ${w} = ${f((m * k) / w)}.`, { unit: b, slips: [(m * k) / w / 5, (m * k) / w + 100, (m * k) / w + 50] });
};
const mulWord: Gen = (r, t) => {
  const k = r.int(3, 6);
  if (t === 1) { const a = r.int(12, 28); return num(r, `Mỗi chuyến máy bay chở ${a} thùng hàng. Hỏi ${k} chuyến như thế chở bao nhiêu thùng hàng?`, a * k, `Mỗi chuyến ${a} thùng, có ${k} chuyến: ${a} × ${k} = ${a * k}.`, { pic: { k: 'model', rows: [{ name: '', parts: k, part: `${a}` }], total: '?' }, slips: [a + k, a * k - a, mulNoCarry(a, k)], min: 1 }); }
  const a = r.int(105, 240); const all = a * k;
  if (t === 2) return num(r, `Trạm chia đều ${f(all)} kg gạo cho ${k} làng. Mỗi làng nhận bao nhiêu ki-lô-gam gạo?`, a, `Chia đều thì làm phép chia: ${f(all)} : ${k} = ${a}.`, { unit: 'kg', slips: [all - k, a + 10, a - 10] });
  const more = r.int(2, 9) * 50; return num(r, `Trạm chia cho ${k} làng, mỗi làng ${a} kg gạo thì còn thừa ${more} kg. Lúc đầu trạm có bao nhiêu ki-lô-gam gạo?`, all + more, `Đã chia ${a} × ${k} = ${f(all)} kg. Lúc đầu có ${f(all)} + ${more} = ${f(all + more)} kg.`, { unit: 'kg', slips: [all, all - more, a + more] });
};

const chain: Gen = (r, t) => {
  if (t === 1) { if (r.yes()) { const [a, b, c] = [r.int(30, 60), r.int(5, 20), r.int(3, 15)]; const s = a - b + c; return num(r, `${a} − ${b} + ${c} = ?`, s, `Chỉ có cộng trừ thì tính từ trái sang phải: ${a} − ${b} = ${a - b}, ${a - b} + ${c} = ${s}.`, { slips: [a - b - c, s + 10] }); } const [d, q, c] = [r.int(3, 9), r.int(2, 8), r.int(2, 5)]; return num(r, `${d * q} : ${d} × ${c} = ?`, q * c, `Chỉ có nhân chia thì tính từ trái sang phải: ${d * q} : ${d} = ${q}, ${q} × ${c} = ${q * c}.`, { slips: [q, q + c, q * c + c], min: 1 }); }
  const [b, c] = [r.int(3, 9), r.int(3, 9)]; const div = r.yes(); const [m, v] = div ? [`${b * c} : ${b}`, c] : [`${b} × ${c}`, b * c]; const plus = r.yes(); const a = plus ? r.int(12, t === 2 ? 40 : 160) : v + r.int(11, t === 2 ? 40 : 160);
  const s = plus ? a + v : a - v; const op = plus ? '+' : '−'; const wrong = div ? [a + b * c, Math.abs(a - b * c), s + 10] : [(plus ? a + b : a - b) * c, s + 10, s - 1];
  if (t === 2) return num(r, `${a} ${op} ${m} = ?`, s, `${div ? 'Chia' : 'Nhân'} trước, ${plus ? 'cộng' : 'trừ'} sau: ${m} = ${v}, rồi ${a} ${op} ${v} = ${s}.`, { slips: wrong });
  return num(r, plus ? `? + ${m} = ${s}` : `? − ${m} = ${s}`, a, plus ? `Tính ${m} = ${v} trước. Số cần tìm là ${s} − ${v} = ${a}.` : `Tính ${m} = ${v} trước. Số cần tìm là ${s} + ${v} = ${a}.`, { slips: [plus ? s + v : Math.abs(s - v), s, a + 10] });
};
const brackets: Gen = (r, t) => {
  const c = r.int(3, 9); const [x, y] = [r.int(3, 9), r.int(2, 9)];
  if (t === 3) return r.yes() ? num(r, `(? + ${x}) × ${c} = ${(x + y) * c}`, y, `Trong ngoặc phải bằng ${(x + y) * c} : ${c} = ${x + y}. Vậy số cần tìm là ${x + y} − ${x} = ${y}.`, { slips: [x + y, y + 1, y + 2], min: 1 }) : num(r, `(${x + y} − ?) × ${c} = ${x * c}`, y, `Trong ngoặc phải bằng ${x * c} : ${c} = ${x}. Vậy số cần tìm là ${x + y} − ${x} = ${y}.`, { slips: [x, y + 1, y + 2], min: 1 });
  if (t === 1) return r.yes() ? num(r, `(${x} + ${y}) × ${c} = ?`, (x + y) * c, `Tính trong ngoặc trước: ${x} + ${y} = ${x + y}, rồi ${x + y} × ${c} = ${(x + y) * c}.`, { slips: [x + y * c, x * c + y] }) : num(r, `${c} × (${x + y} − ${y}) = ?`, c * x, `Tính trong ngoặc trước: ${x + y} − ${y} = ${x}, rồi ${c} × ${x} = ${c * x}.`, { slips: [Math.abs(c * (x + y) - y), c * y] });
  const [q, e] = [r.int(3, 9), r.int(11, 60)]; const [v, w] = [r.int(2, 5), r.int(1, 4)];
  return r.yes() ? num(r, `(${c * q + e} − ${e}) : ${c} = ?`, q, `Tính trong ngoặc trước: ${c * q + e} − ${e} = ${c * q}, rồi ${c * q} : ${c} = ${q}.`, { slips: [q + 1, q - 1, c * q], min: 1 }) : num(r, `${(v + w) * q} : (${v} + ${w}) = ?`, q, `Tính trong ngoặc trước: ${v} + ${w} = ${v + w}, rồi ${(v + w) * q} : ${v + w} = ${q}.`, { slips: [q + 1, q - 1, q + 2], min: 1 });
};
const firstStep: Gen = (r, t) => {
  const [a, b, c] = until(() => [r.int(3, 9), r.int(2, 9), r.int(2, 6)], ([x, y]) => x !== y);
  if (t === 1) { const inside = r.yes(); const e = inside ? `(${a} + ${b}) × ${c}` : `${a} + ${b} × ${c}`; return choose('Phép tính nào phải làm trước?', inside ? `${a} + ${b}` : `${b} × ${c}`, [inside ? `${b} × ${c}` : `${a} + ${b}`, `${a} × ${c}`], inside ? `Có ngoặc thì tính trong ngoặc trước, nên tính ${a} + ${b} trước.` : `Không có ngoặc thì nhân trước, cộng sau, nên tính ${b} × ${c} trước.`, { k: 'big', text: e }); }
  if (t === 2) { const [x, y] = [(a + b) * c, a + b * c]; return r.yes(0.7) ? (r.yes() ? signs(`(${a} + ${b}) × ${c}`, `${a} + ${b} × ${c}`, x, y, `Bên trái: ${a + b} × ${c} = ${x}. Bên phải: ${a} + ${b * c} = ${y}.`) : signs(`${a} + ${b} × ${c}`, `(${a} + ${b}) × ${c}`, y, x, `Bên trái: ${a} + ${b * c} = ${y}. Bên phải: ${a + b} × ${c} = ${x}.`)) : signs(`(${a} + ${b}) + ${c}`, `${a} + (${b} + ${c})`, 1, 1, `Chỉ có phép cộng thì đặt ngoặc ở đâu tổng cũng không đổi, đều bằng ${a + b + c}.`); }
  const v = (a + b) * c; return choose(`Biểu thức nào có giá trị bằng ${v}?`, `(${a} + ${b}) × ${c}`, [`${a} + ${b} × ${c}`, `${a} × ${c} + ${b}`, a > b ? `(${a} − ${b}) × ${c}` : `(${b} − ${a}) × ${c}`], `(${a} + ${b}) × ${c} = ${a + b} × ${c} = ${v}.`);
};
const wordExpr: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(CAST); const [k, n, m] = until(() => [r.int(3, 6), r.int(4, 9), r.int(2, 9)], ([p, q, s]) => new Set([p, q, s]).size === 3);
  if (t === 1) return choose(`${x} có ${m} ${name} để ở ngoài và ${k} hộp, mỗi hộp ${n} ${name}. Biểu thức nào tính tất cả số ${bare(name)}?`, `${m} + ${n} × ${k}`, [`(${m} + ${n}) × ${k}`, `${m} + ${n} + ${k}`, `${m} × ${n} + ${k}`], `Trong hộp có ${n} × ${k}, cộng thêm ${m} ở ngoài. Phép nhân được làm trước nên không cần ngoặc.`);
  if (t === 2) { const w = m + n; const g = k; const q = r.int(3, 8); const [u, v] = [q * g - w > 0 ? w : 2, q * g - (q * g - w > 0 ? w : 2)]; return choose(`${x} có ${u} ${name}, ${y} có ${v} ${name}. Hai bạn gộp lại rồi chia đều vào ${g} hộp. Biểu thức nào tính số ${bare(name)} trong mỗi hộp?`, `(${u} + ${v}) : ${g}`, [`${u} + ${v} : ${g}`, `${u} : ${g} + ${v}`, `(${u} + ${v}) × ${g}`], `Phải gộp tất cả trước rồi mới chia, nên đặt phép cộng trong ngoặc.`); }
  const all = n * k + m; return num(r, `${x} có ${all} ${name}, để riêng ${m} ${name}, còn lại xếp đều vào ${k} hộp. Mỗi hộp có bao nhiêu ${name}?`, n, `(${all} − ${m}) : ${k} = ${n * k} : ${k} = ${n}.`, { slips: [n + 1, n - 1, n + 2], min: 1 });
};

/* ---------- 3. Geometry ---------- */
const round1 = (p: P2): P2 => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
/** Side lengths written clear of the drawing; one that would run off the left edge goes inside. */
const measured = (pts: P2[], texts: string[]): Pick<Fig, 'lines' | 'wide'> => {
  const [cx, cy] = [total(pts.map((p) => p[0])) / pts.length, total(pts.map((p) => p[1])) / pts.length]; const [minX, maxX] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))]; let end = maxX;
  const lines = texts.flatMap((text, i) => {
    if (!text) return []; const [a, b] = [pts[i], pts[(i + 1) % pts.length]]; const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let [nx, ny] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]; if ((mx - cx) * nx + (my - cy) * ny < 0) [nx, ny] = [-nx, -ny];
    const half = text.length * 4.6; const by = 7 + Math.abs(nx) * half + Math.abs(ny) * 9; const inside = mx + nx * by - half < minX - 28; const k = inside ? -by : by; if (!inside) end = Math.max(end, mx + nx * by + half);
    return [{ a, b, text, at: round1([mx + nx * k, my + ny * k]) }];
  });
  return { lines, wide: Math.max(0, end - minX - 28) };
};
/** A rectangle in true proportion; measures stand on the right and below, where there is room. */
const rect = (w: number, h: number, sw = '', sh = ''): Pic => { const u = 200 / Math.max(w, h, 5); const pts: P2[] = [[0, 0], [w * u, 0], [w * u, h * u], [0, h * u]]; return { k: 'fig', fig: { pts, right: [0, 1, 2, 3], ...measured(pts, ['', sh, sw, '']) } }; };
const meet = (p: P2, a: number, q: P2, b: number, side: 1 | -1): P2 | null => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); const x = (a * a - b * b + d * d) / (2 * d); const y2 = a * a - x * x; if (y2 <= 0) return null; const y = Math.sqrt(y2) * side; const [ux, uy] = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; return [p[0] + ux * x - uy * y, p[1] + uy * x + ux * y]; };
const cornerDeg = (a: P2, o: P2, b: P2) => { const [x, y] = [[a[0] - o[0], a[1] - o[1]], [b[0] - o[0], b[1] - o[1]]]; return (Math.acos((x[0] * y[0] + x[1] * y[1]) / (Math.hypot(x[0], x[1]) * Math.hypot(y[0], y[1]))) * 180) / Math.PI; };
const scaled = (pts: P2[]) => { const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]); const u = 190 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); return pts.map((p) => round1([p[0] * u, p[1] * u])); };
/** All small triangles and quadrilaterals with whole sides that are neither flat nor pointed. */
interface Flat { s: number[]; pts: P2[] }
const good = (pts: P2[], lo: number, hi: number) => pts.every((p, i) => { const a = cornerDeg(pts[(i + pts.length - 1) % pts.length], p, pts[(i + 1) % pts.length]); return a > lo && a < hi; });
const TRIANGLES: Flat[] = range(4, 9).flatMap((a) => range(3, 9).flatMap((b) => range(3, 9).flatMap((c) => { const top = meet([0, 0], c, [a, 0], b, -1); return top && good([top, [a, 0], [0, 0]], 38, 100) ? [{ s: [b, a, c], pts: scaled([top, [a, 0], [0, 0]]) }] : []; })));
const QUADS: Flat[] = range(5, 9).flatMap((a) => range(3, 7).flatMap((b) => range(3, 7).flatMap((d) => [70, 82, 104].flatMap((deg) => range(3, 8).flatMap((c) => {
  const tl: P2 = [d * Math.cos((deg * Math.PI) / 180), -d * Math.sin((deg * Math.PI) / 180)]; const tr = meet(tl, c, [a, 0], b, -1); if (!tr) return []; const pts: P2[] = [tl, tr, [a, 0], [0, 0]];
  const turn = pts.map((p, i) => { const [q, s] = [pts[(i + 1) % 4], pts[(i + 2) % 4]]; return (q[0] - p[0]) * (s[1] - q[1]) - (q[1] - p[1]) * (s[0] - q[0]); });
  return turn.every((x) => x > 0.5) && good(pts, 60, 125) && new Set([a, b, c, d]).size > 2 ? [{ s: [c, b, a, d], pts: scaled(pts) }] : [];
})))));
const flatPic = (g: Flat, k: number, hide = -1): Pic => ({ k: 'fig', fig: { pts: g.pts, ...measured(g.pts, g.s.map((x, i) => (i === hide ? '?' : `${x * k} cm`))) } });
const around4: Gen = (r, t) => {
  if (t === 3) { if (r.yes()) { const a = r.int(6, 45); return num(r, `Hình vuông có chu vi ${4 * a} cm. Cạnh hình vuông dài bao nhiêu xăng-ti-mét?`, a, `Chu vi gồm 4 cạnh bằng nhau: ${4 * a} : 4 = ${a}.`, { unit: 'cm', slips: [4 * a - 4, 2 * a, a + 1] }); } const [b, a] = [r.int(4, 20), r.int(3, 15)]; const l = b + a; return num(r, `Hình chữ nhật có chu vi ${2 * (l + b)} cm, chiều dài ${l} cm. Chiều rộng là bao nhiêu xăng-ti-mét?`, b, `Nửa chu vi là ${2 * (l + b)} : 2 = ${l + b}. Chiều rộng là ${l + b} − ${l} = ${b}.`, { unit: 'cm', slips: [2 * (l + b) - l, 2 * b, b + 1] }); }
  const k = t === 1 ? 1 : r.int(3, 7);
  if (r.yes()) { const a = r.int(3, 9) * k; return num(r, t === 1 ? 'Chu vi hình vuông này là bao nhiêu?' : `Hình vuông có cạnh ${a} cm. Chu vi hình vuông là bao nhiêu?`, 4 * a, `Hình vuông có 4 cạnh bằng nhau: ${a} × 4 = ${4 * a}.`, { pic: t === 1 ? rect(a, a, `${a} cm`) : undefined, unit: 'cm', slips: [2 * a, a < 10 ? a * a : 3 * a, a + 4] }); }
  const [w, h] = until(() => [r.int(5, 9), r.int(2, 6)] as P2, ([x, y]) => x > y); const [a, b] = [w * k + (t > 1 ? r.int(0, 3) : 0), h * k];
  return num(r, t === 1 ? 'Chu vi hình chữ nhật này là bao nhiêu?' : `Hình chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm. Chu vi hình chữ nhật là bao nhiêu?`, 2 * (a + b), `Lấy dài cộng rộng rồi nhân 2: (${a} + ${b}) × 2 = ${2 * (a + b)}.`, { pic: t === 1 ? rect(a, b, `${a} cm`, `${b} cm`) : undefined, unit: 'cm', slips: [a + b, a * b, a + b * 2] });
};
const sumSides: Gen = (r, t) => {
  const four = t === 2 || (t === 3 && r.yes()); const g = r.pick(four ? QUADS : TRIANGLES); const k = t === 1 ? 1 : r.int(2, 5); const s = g.s.map((x) => x * k); const p = total(s); const name = four ? 'tứ giác' : 'tam giác';
  if (t < 3) return num(r, `Chu vi hình ${name} này là bao nhiêu?`, p, `Cộng độ dài tất cả các cạnh: ${s.join(' + ')} = ${p}.`, { pic: flatPic(g, k), unit: 'cm', slips: [p - s[s.length - 1], p - s[0], p + s[1]] });
  const i = r.int(0, s.length - 1); const rest = p - s[i]; return num(r, `Hình ${name} có chu vi ${p} cm. Cạnh còn lại dài bao nhiêu xăng-ti-mét?`, s[i], `Tổng các cạnh đã biết: ${s.filter((_, j) => j !== i).join(' + ')} = ${rest}. Cạnh còn lại: ${p} − ${rest} = ${s[i]}.`, { pic: flatPic(g, k, i), unit: 'cm', slips: [rest, s[i] + 1, s[i] + 2] });
};
const PLACE = ['Vườn hoa', 'Sân tập', 'Bãi cỏ'];
const fence: Gen = (r, t) => {
  const where = r.pick(PLACE);
  if (t === 1) { const a = r.int(5, 30); return num(r, `${where} hình vuông cạnh ${a} m. Bim chạy một vòng quanh đó thì được bao nhiêu mét?`, 4 * a, `Chạy một vòng là đi hết chu vi: ${a} × 4 = ${4 * a}.`, { unit: 'm', slips: [2 * a, 3 * a, a + 4] }); }
  const b = r.int(6, 20); const a = b + r.int(3, 15); const p = 2 * (a + b);
  if (t === 2) return num(r, `${where} hình chữ nhật dài ${a} m, rộng ${b} m. Đậu cần bao nhiêu mét hàng rào để rào kín xung quanh?`, p, `Hàng rào dài bằng chu vi: (${a} + ${b}) × 2 = ${p}.`, { unit: 'm', slips: [a + b, a + b * 2, p + 4] });
  const g = r.int(2, 4); return r.yes() ? num(r, `${where} hình chữ nhật dài ${a} m, rộng ${b} m. Đậu rào xung quanh, chừa cổng rộng ${g} m. Hàng rào dài bao nhiêu mét?`, p - g, `Chu vi là (${a} + ${b}) × 2 = ${p} m. Bớt cổng: ${p} − ${g} = ${p - g} m.`, { unit: 'm', slips: [p, p + g, a + b - g] }) : num(r, `${where} hình chữ nhật dài ${a} m, rộng ${b} m. Bim chạy ${g} vòng quanh đó thì được bao nhiêu mét?`, p * g, `Một vòng là (${a} + ${b}) × 2 = ${p} m. Chạy ${g} vòng: ${p} × ${g} = ${p * g} m.`, { unit: 'm', slips: [p, (a + b) * g, p + g] });
};
const formula: Gen = (r, t) => {
  const b = r.int(3, 8); const a = b + r.int(1, 6);
  if (t < 3) return r.yes() ? choose('Phép tính nào cho chu vi của hình này?', `(${a} + ${b}) × 2`, [`${a} × ${b}`, `${a} + ${b} × 2`, `${a} + ${b}`].filter((x) => a * b !== 2 * (a + b) || !x.includes(`${a} ×`)), `Hình có 2 cạnh dài và 2 cạnh ngắn, nên lấy tổng ${a} + ${b} nhân 2.`, rect(a, b, `${a} cm`, `${b} cm`)) : choose('Phép tính nào cho chu vi của hình này?', `${a} × 4`, [`${a} × 2`, `${a} + 4`, `${a} × ${a}`].filter((x) => a !== 4 || !x.endsWith('× 4')), `Hình vuông có 4 cạnh bằng nhau, đều dài ${a} cm.`, rect(a, a, `${a} cm`));
  const c = r.int(3, 15); return num(r, `Hai hình vuông cạnh ${c} cm ghép sát nhau thành một hình chữ nhật. Chu vi hình chữ nhật là bao nhiêu?`, 6 * c, `Hình chữ nhật dài ${2 * c} cm, rộng ${c} cm. Chu vi: (${2 * c} + ${c}) × 2 = ${6 * c}.`, { unit: 'cm', slips: [8 * c, 7 * c, 3 * c] });
};

const block = (x: number, y: number, w: number, h: number): P2[] => range(0, w * h - 1).map((i) => [x + (i % w), y + Math.floor(i / w)]);
const countArea: Gen = (r, t) => {
  if (t === 1) { const [w, h] = [r.int(2, 6), r.int(2, 4)]; const cut = r.int(0, w - 1); const on = block(1, 1, w, h).slice(0, w * h - cut); return num(r, 'Mỗi ô vuông có diện tích 1 cm². Phần tô màu có diện tích bao nhiêu?', on.length, `Đếm số ô được tô: có ${on.length} ô, mỗi ô 1 cm², nên diện tích là ${on.length} cm².`, { pic: { k: 'grid', cols: w + 2, rows: h + 2, on }, unit: 'cm²', slips: [2 * (w + h), (w + 2) * (h + 2), on.length + 1] }); }
  const b = r.int(3, t === 2 ? 7 : 9); const a = b + r.int(1, t === 2 ? 5 : 8); const s = a * b;
  if (t === 2) return num(r, 'Diện tích hình chữ nhật này là bao nhiêu?', s, `Lấy chiều dài nhân chiều rộng: ${a} × ${b} = ${s}.`, { pic: rect(a, b, `${a} cm`, `${b} cm`), unit: 'cm²', slips: [2 * (a + b), a + b, s + b] });
  return r.yes() ? num(r, `Hình chữ nhật có diện tích ${s} cm², chiều rộng ${b} cm. Chiều dài là bao nhiêu xăng-ti-mét?`, a, `Diện tích là dài nhân rộng, nên chiều dài là ${s} : ${b} = ${a}.`, { unit: 'cm', slips: [s - b, a + 1, a - 1] }) : num(r, `Hình chữ nhật có chiều rộng ${b} cm, chiều dài gấp 3 lần chiều rộng. Diện tích là bao nhiêu?`, 3 * b * b, `Chiều dài là ${b} × 3 = ${3 * b} cm. Diện tích là ${3 * b} × ${b} = ${3 * b * b} cm².`, { unit: 'cm²', slips: [8 * b, 3 * b, b * b] });
};
const squareArea: Gen = (r, t) => {
  const a = r.int(t === 1 ? 2 : 3, 9);
  if (t === 1) return num(r, 'Diện tích hình vuông này là bao nhiêu?', a * a, `Lấy cạnh nhân cạnh: ${a} × ${a} = ${a * a}.`, { pic: rect(a, a, `${a} cm`), unit: 'cm²', slips: [4 * a, 2 * a, a * a + a] });
  if (t === 2) { const b = r.int(2, 9); const s = r.yes(); return s ? num(r, `Hình vuông có cạnh ${a} cm. Diện tích hình vuông là bao nhiêu?`, a * a, `Lấy cạnh nhân cạnh: ${a} × ${a} = ${a * a}.`, { unit: 'cm²', slips: [4 * a, 2 * a, a * a + a] }) : num(r, `Hình chữ nhật dài ${a + b} cm, rộng ${b} cm. Diện tích hình chữ nhật là bao nhiêu?`, (a + b) * b, `Lấy chiều dài nhân chiều rộng: ${a + b} × ${b} = ${(a + b) * b}.`, { unit: 'cm²', slips: [2 * (a + 2 * b), a + 2 * b, a * b] }); }
  return r.yes() ? num(r, `Hình vuông có chu vi ${4 * a} cm. Diện tích hình vuông là bao nhiêu?`, a * a, `Cạnh hình vuông là ${4 * a} : 4 = ${a} cm. Diện tích là ${a} × ${a} = ${a * a} cm².`, { unit: 'cm²', slips: [4 * a, 2 * a, a * a + a] }) : num(r, `Hình vuông có diện tích ${a * a} cm². Cạnh hình vuông dài bao nhiêu xăng-ti-mét?`, a, `Tìm số nhân với chính nó được ${a * a}: ${a} × ${a} = ${a * a}.`, { unit: 'cm', slips: [a + 1, a - 1, a + 2] });
};
const paintArea: Gen = (r, t) => {
  if (t === 1) { const n = r.int(5, 18); return { ask: `Mỗi ô là 1 cm². Bé tô một hình có diện tích ${n} cm² nhé!`, answer: String(n), why: `Diện tích ${n} cm² là đúng ${n} ô vuông.`, make: { k: 'paint', cols: 6, rows: 4, need: n } }; }
  const b = r.int(2, 4); const a = b + r.int(1, 4);
  if (t === 2) return { ask: `Mỗi ô là 1 cm². Bé tô hình chữ nhật dài ${a} cm, rộng ${b} cm nhé!`, answer: String(a * b), why: `Tô ${b} hàng, mỗi hàng ${a} ô. Diện tích là ${a} × ${b} = ${a * b} cm².`, make: { k: 'paint', cols: 9, rows: 5, need: a * b, box: [a, b] } };
  const c = r.int(2, 6); return r.yes(0.35) ? { ask: `Mỗi ô là 1 cm². Bé tô hình vuông có chu vi ${4 * c} cm nhé!`, answer: String(c * c), why: `Cạnh hình vuông là ${4 * c} : 4 = ${c} cm, nên cần tô ${c} × ${c} = ${c * c} ô.`, make: { k: 'paint', cols: 8, rows: 6, need: c * c, box: [c, c] } } : { ask: `Mỗi ô là 1 cm². Bé tô hình chữ nhật có chu vi ${2 * (a + b)} cm, chiều dài ${a} cm nhé!`, answer: String(a * b), why: `Chiều rộng là ${2 * (a + b)} : 2 − ${a} = ${b} cm, nên cần tô ${a} × ${b} = ${a * b} ô.`, make: { k: 'paint', cols: 8, rows: 6, need: a * b, box: [a, b] } };
};
/** An L made of two rectangles: a low one on the left, a tall one on the right. */
const twoBlocks: Gen = (r, t) => {
  if (t === 1) { const [w, h] = [r.int(3, 7), r.int(2, 4)]; const d = r.int(1, w - 1); const [x, y] = [w * h, w * h - d]; const swap = r.yes(); const a: Pic = { k: 'grid', cols: w, rows: h, on: block(0, 0, w, h).slice(0, x) }; const b: Pic = { k: 'grid', cols: w, rows: h, on: block(0, 0, w, h).slice(0, y) }; return num(r, `Phần tô màu của hai hình hơn kém nhau bao nhiêu xăng-ti-mét vuông, nếu mỗi ô là 1 cm²?`, d, `Hai hình có ${x} ô và ${y} ô: ${x} − ${y} = ${d}, tức là ${d} cm².`, { pic: { k: 'two', a: swap ? b : a, b: swap ? a : b, la: 'Hình A', lb: 'Hình B' }, unit: 'cm²', slips: [y, d + 1, d + 2], min: 1 }); }
  const [w1, h1, w2, h2] = until(() => [r.int(3, 6), r.int(2, 4), r.int(2, 5), r.int(5, 8)], ([a, b, c, d]) => d - b > 1 && a + c > 5 && a * b !== c * d); const u = 200 / Math.max(w1 + w2, h2); const [W, X, H, Y] = [(w1 + w2) * u, w1 * u, h2 * u, (h2 - h1) * u];
  const fig: Fig = { pts: [[0, Y], [X, Y], [X, 0], [W, 0], [W, H], [0, H]], lines: [{ a: [X, Y], b: [X, H], dash: true, text: `${h1} cm`, at: [X - 28, Y + (H - Y) / 2] }, { a: [X, H], b: [W, H], text: `${w2} cm`, at: [(X + W) / 2, H + 17] }, { a: [0, H], b: [X, H], text: `${w1} cm`, at: [X / 2, H + 17] }, { a: [W, 0], b: [W, H], text: `${h2} cm`, at: [W + 28, H / 2] }], wide: W + 24 };
  const [s1, s2] = [w1 * h1, w2 * h2];
  if (t === 2) return num(r, 'Hình gồm hai hình chữ nhật ghép lại. Diện tích cả hình là bao nhiêu?', s1 + s2, `Tính từng hình: ${w1} × ${h1} = ${s1}, ${w2} × ${h2} = ${s2}. Cộng lại: ${s1} + ${s2} = ${s1 + s2}.`, { pic: { k: 'fig', fig }, unit: 'cm²', slips: [(w1 + w2) * h2, s2, w1 + h1 + w2 + h2] });
  const [a, b] = [r.int(6, 9), r.int(2, 4)]; const c = r.int(b + 1, 5); return num(r, `Tờ giấy hình vuông cạnh ${a} cm, cắt đi một hình chữ nhật dài ${c} cm, rộng ${b} cm. Phần giấy còn lại có diện tích bao nhiêu?`, a * a - c * b, `Tờ giấy: ${a} × ${a} = ${a * a}. Phần cắt: ${c} × ${b} = ${c * b}. Còn lại: ${a * a} − ${c * b} = ${a * a - c * b}.`, { unit: 'cm²', slips: [a * a, 4 * a - c * b, a * a + c * b].filter((x) => x > 0) });
};

const at = (o: P2, len: number, deg: number): P2 => round1([o[0] + len * Math.cos((deg * Math.PI) / 180), o[1] - len * Math.sin((deg * Math.PI) / 180)]);
const corner = (deg: number, from: number): Pic => ({ k: 'fig', fig: { pts: [], lines: [{ a: [0, 0], b: at([0, 0], 100, from) }, { a: [0, 0], b: at([0, 0], 100, from + deg) }] } });
const spin = (pts: P2[], deg: number) => pts.map(([x, y]) => at([0, 0], Math.hypot(x, y), (Math.atan2(-y, x) * 180) / Math.PI + deg));
const SHAPES: { pts: P2[]; n: number; why: string }[] = [
  { pts: [[0, 0], [170, 0], [170, 100], [0, 100]], n: 4, why: 'Hình chữ nhật có 4 góc vuông.' }, { pts: [[0, 0], [120, 0], [120, 120], [0, 120]], n: 4, why: 'Hình vuông có 4 góc vuông.' }, { pts: [[0, 0], [150, 100], [0, 100]], n: 1, why: 'Chỉ có 1 góc vuông, hai góc còn lại nhọn hơn góc của ê-ke.' },
  { pts: [[0, 0], [100, 0], [170, 100], [0, 100]], n: 2, why: 'Hai góc ở cùng một bên là góc vuông, hai góc còn lại không vuông.' }, { pts: [[45, 0], [180, 0], [135, 90], [0, 90]], n: 0, why: 'Đặt ê-ke vào từng góc, không góc nào vuông.' }, { pts: [[80, 0], [160, 139], [0, 139]], n: 0, why: 'Ba góc đều nhọn hơn góc của ê-ke, không góc nào vuông.' }];
const isRight: Gen = (r, t) => {
  if (t === 1) { const yes = r.yes(); const other = () => corner(r.pick([35, 45, 55, 125, 135, 145]), r.pick([0, 20, 200, 160, 340])); const wrong = r.mix([35, 50, 60, 120, 135, 150]).slice(0, 3); if (r.yes()) return choosePic('Đâu là góc vuông?', { id: 'g90', pic: corner(90, r.pick([0, 30, 180, 200, 315])) }, wrong.map((d) => ({ id: `g${d}`, pic: corner(d, r.pick([0, 20, 180, 200])) })), 'Góc vuông khớp đúng với góc của ê-ke, giống góc quyển vở.'); return choose('Góc này là góc gì?', yes ? 'Góc vuông' : 'Góc không vuông', [yes ? 'Góc không vuông' : 'Góc vuông'], yes ? 'Đặt ê-ke vào thì hai cạnh của góc khớp đúng, nên là góc vuông.' : 'Đặt ê-ke vào thì hai cạnh của góc không khớp, nên là góc không vuông.', yes ? corner(90, r.pick([0, 30, 180, 200, 315, 45])) : other()); }
  if (t === 2) { const s = r.pick(SHAPES); return num(r, 'Hình này có mấy góc vuông?', s.n, s.why, { pic: { k: 'fig', fig: { pts: spin(s.pts, r.pick([0, 15, 30, 90, 180, 200])) } }, slips: [4, 2, 1, 3], min: 0 }); }
  const n = r.int(1, 3); const w = r.pick([60, 70, 80]); const W = w * (n + 1); const h = r.pick([90, 110]); const c = 4 * (n + 1); return num(r, 'Các hình chữ nhật nhỏ trong hình có tất cả bao nhiêu góc vuông?', c, `Có ${n + 1} hình chữ nhật nhỏ, mỗi hình 4 góc vuông: 4 × ${n + 1} = ${c}.`, { pic: { k: 'fig', fig: { pts: [[0, 0], [W, 0], [W, h], [0, h]], lines: range(1, n).map((i) => ({ a: [i * w, 0], b: [i * w, h] })) } }, slips: [4, c - 4, c + 4] });
};
const LETTERS = ['ABC', 'MNP', 'DEG', 'HIK'].map((s) => s.split(''));
const named: Gen = (r, t) => {
  if (t === 1) { const [name, n, i] = r.pick<[string, number, number]>([['tam giác', 3, 5], ['tam giác', 3, 2], ['tứ giác', 4, 4], ['tứ giác', 4, 3], ['chữ nhật', 4, 0], ['vuông', 4, 1]]); const what = r.pick(['đỉnh', 'cạnh', 'góc']); return num(r, `Hình ${name} có mấy ${what}?`, n, `Hình ${name} có ${n} đỉnh, ${n} cạnh và ${n} góc.`, { pic: r.yes() ? { k: 'fig', fig: { pts: SHAPES[i].pts } } : undefined, slips: [3, 4, 5, 6], min: 1 }); }
  const [a, b, c] = r.mix(r.pick(LETTERS)); const fig: Fig = { pts: spin([[0, 0], [150, 100], [0, 100]], r.pick([0, 20, 90, 180, 270])), names: [b, c, a], right: [2] }; const pair = (x: string, y: string) => [x, y].join('');
  return t === 2 ? choose('Góc vuông của hình tam giác này có đỉnh là điểm nào?', a, [b, c], 'Đỉnh của góc là điểm hai cạnh gặp nhau. Góc có dấu vuông màu đỏ là góc vuông.', { k: 'fig', fig }) : choose('Hai cạnh nào của hình tam giác này tạo thành góc vuông?', `${pair(a, b)} và ${pair(a, c)}`, r.mix([`${pair(b, a)} và ${pair(b, c)}`, `${pair(c, a)} và ${pair(c, b)}`]), 'Hai cạnh của góc vuông cùng đi ra từ đỉnh có dấu vuông màu đỏ.', { k: 'fig', fig });
};
const SOLIDS = [{ name: 'Khối lập phương', pic: { k: 'box', a: 3, b: 3, c: 3 } as Pic }, { name: 'Khối hộp chữ nhật', pic: { k: 'box', a: 5, b: 3, c: 2 } as Pic }];
const solids: Gen = (r, t) => {
  const s = r.pick(SOLIDS); const [what, n] = r.pick<[string, number]>([['mặt', 6], ['cạnh', 12], ['đỉnh', 8]]); const slips = [6, 8, 12, 4];
  if (t === 1) return num(r, `${s.name} có bao nhiêu ${what}?`, n, 'Cả khối lập phương và khối hộp chữ nhật đều có 6 mặt, 12 cạnh và 8 đỉnh.', { pic: s.pic, slips, min: 1 });
  if (t === 2) { const k = r.int(2, 5); return num(r, `Hỏi ${k} ${s.name.toLowerCase()} có tất cả bao nhiêu ${what}?`, n * k, `Mỗi khối có ${n} ${what}: ${n} × ${k} = ${n * k}.`, { slips: slips.map((x) => x * k) }); }
  const [a, e] = [r.int(5, 12), r.int(3, 9)]; return r.yes() ? num(r, `Đậu làm khung một khối lập phương bằng que, mỗi cạnh dài ${a} cm. Cần tất cả bao nhiêu xăng-ti-mét que?`, 12 * a, `Khối lập phương có 12 cạnh dài bằng nhau: ${a} × 12 = ${12 * a}, tức là ${10 * a} + ${2 * a}.`, { unit: 'cm', slips: [6 * a, 8 * a, 4 * a] }) : num(r, `Một khối lập phương có cạnh ${e} cm. Diện tích một mặt của khối là bao nhiêu?`, e * e, `Mỗi mặt là một hình vuông: ${e} × ${e} = ${e * e}.`, { pic: SOLIDS[0].pic, unit: 'cm²', slips: [4 * e, 6 * e, 2 * e] });
};

const radius: Gen = (r, t) => {
  const a = r.int(2, t === 1 ? 12 : 45);
  if (t === 1) return num(r, 'Bán kính được ghi trong hình. Đường kính dài bao nhiêu?', 2 * a, `Đường kính gấp 2 lần bán kính: ${a} × 2 = ${2 * a}.`, { pic: { k: 'circle', r: `${a} cm`, o: true }, unit: 'cm', slips: [a, a + 2, 4 * a] });
  if (t === 2) return num(r, 'Đường kính được ghi trong hình. Bán kính dài bao nhiêu?', a, `Bán kính bằng một nửa đường kính: ${2 * a} : 2 = ${a}.`, { pic: { k: 'circle', d: `${2 * a} cm` }, unit: 'cm', slips: [2 * a, 4 * a, a + 1] });
  const [n, x] = [r.int(3, 6), r.int(2, 9)]; return r.yes() ? num(r, `Xếp ${n} hình tròn bằng nhau sát nhau thành một hàng dài ${2 * x * n} cm. Bán kính mỗi hình tròn là bao nhiêu?`, x, `Đường kính mỗi hình là ${2 * x * n} : ${n} = ${2 * x} cm. Bán kính là ${2 * x} : 2 = ${x} cm.`, { unit: 'cm', slips: [2 * x, x + 1, x * n] }) : num(r, `Hình tròn nằm vừa khít trong một hình vuông có chu vi ${8 * x} cm. Bán kính hình tròn là bao nhiêu?`, x, `Cạnh hình vuông là ${8 * x} : 4 = ${2 * x} cm, cũng là đường kính. Bán kính là ${2 * x} : 2 = ${x} cm.`, { unit: 'cm', slips: [2 * x, 4 * x, x + 1] });
};
const seg = (where: number, l = '', rr = '', all = ''): Pic => { const x = 260 * where; return { k: 'fig', fig: { pts: [[0, 0], [260, 0]], names: ['A', 'B'], lines: [{ a: [x, -8], b: [x, 8], text: 'M', at: [x, -21] }, { a: [x - 0.1, 0], b: [x, 0], text: l, at: [x / 2, -18] }, { a: [x - 0.1, 0], b: [x, 0], text: rr, at: [(260 + x) / 2, -18] }, { a: [130, 0], b: [130.1, 0], text: all, at: [130, 24] }] } }; };
const middleOf: Gen = (r, t) => {
  const a = r.int(3, t === 1 ? 15 : 40);
  if (t === 1) return num(r, 'M là trung điểm của đoạn thẳng AB. Đoạn thẳng AM dài bao nhiêu?', a, `Trung điểm chia AB thành hai phần bằng nhau: ${2 * a} : 2 = ${a}.`, { pic: seg(0.5, '', '', `${2 * a} cm`), unit: 'cm', slips: [2 * a, a + 1, a + 2] });
  if (t === 2) return num(r, `M là trung điểm của đoạn thẳng AB, đoạn AM dài ${a} cm. Đoạn thẳng AB dài bao nhiêu?`, 2 * a, `Hai phần AM và MB bằng nhau: ${a} × 2 = ${2 * a}.`, { pic: seg(0.5, `${a} cm`), unit: 'cm', slips: [a, 4 * a, 2 * a + 2] });
  const b = r.int(2, 11); return num(r, `M là trung điểm của AB, N là trung điểm của AM. Đoạn AN dài ${b} cm. Đoạn AB dài bao nhiêu?`, 4 * b, `AM dài ${b} × 2 = ${2 * b} cm, nên AB dài ${2 * b} × 2 = ${4 * b} cm.`, { unit: 'cm', slips: [2 * b, 3 * b, b] });
};
const parts: Gen = (r, t) => {
  if (t === 1) { const yes = r.yes(); const a = r.int(3, 9); const b = yes ? a : until(() => r.int(2, 10), (x) => Math.abs(x - a) > 1); return choose('M có phải là trung điểm của đoạn thẳng AB không?', yes ? 'Có' : 'Không', [yes ? 'Không' : 'Có'], yes ? `M nằm giữa A và B, hai phần đều dài ${a} cm, nên M là trung điểm.` : `Hai phần dài ${a} cm và ${b} cm, không bằng nhau, nên M không phải là trung điểm.`, seg(a / (a + b), `${a} cm`, `${b} cm`)); }
  const x = r.int(3, 25);
  if (t === 2) return r.yes(0.3) ? choose('Trong hình tròn, đoạn thẳng đi qua tâm và nối hai điểm trên đường tròn gọi là gì?', 'Đường kính', ['Bán kính', 'Tâm'], 'Đường kính đi qua tâm và dài gấp đôi bán kính.') : num(r, `Hình tròn tâm O, hai điểm A và B nằm trên đường tròn. Đoạn OA dài ${x} cm. Đoạn OB dài bao nhiêu?`, x, 'OA và OB đều là bán kính. Mọi bán kính của một hình tròn dài bằng nhau.', { unit: 'cm', slips: [2 * x, x + 1, x + 2] });
  const y = r.int(3, 15); return num(r, `Hình tròn tâm O bán kính ${x} cm, hai điểm A và B nằm trên đường tròn. Đoạn AB dài ${y > 2 * x - 2 ? x : y} cm. Chu vi hình tam giác OAB là bao nhiêu?`, 2 * x + (y > 2 * x - 2 ? x : y), `OA và OB là bán kính, đều dài ${x} cm. Chu vi: ${x} + ${x} + ${y > 2 * x - 2 ? x : y} = ${2 * x + (y > 2 * x - 2 ? x : y)}.`, { unit: 'cm', slips: [x + (y > 2 * x - 2 ? x : y), 2 * x, 3 * x + 1] });
};
const middleLine: Gen = (r, t) => {
  const u = t === 1 ? 1 : t === 2 ? 5 : r.pick([100, 1000]); const n = t === 1 ? 10 : 20; const d = r.int(t === 1 ? 1 : 3, t === 1 ? 4 : 8); const m = r.int(d, n - d);
  return { ask: `Bé chạm vào số ở chính giữa ${f((m - d) * u)} và ${f((m + d) * u)} nhé!`, answer: String(m * u), why: `Từ ${f(m * u)} đến hai số đều là ${f(d * u)} đơn vị, nên ${f(m * u)} ở chính giữa.`, make: { k: 'line', from: 0, to: n * u, step: u, at: m * u } };
};

/* ---------- 4. Measures and word problems ---------- */
const naming: Gen = (r, t) => {
  if (t === 1) { const d = r.int(2, 6); return choose('Đã tô màu một phần mấy của hình?', `1/${d}`, r.mix(range(2, 7).filter((x) => x !== d)).map((x) => `1/${x}`), `Hình chia thành ${d} phần bằng nhau, tô màu 1 phần, là 1/${d}.`, { k: 'frac', n: 1, d, style: r.pick(['pie', 'bar']) }); }
  const d = r.int(t === 2 ? 2 : 3, t === 2 ? 6 : 9);
  if (t === 2) { const w = r.int(2, 5); return choose('Đã tô màu một phần mấy số ô vuông?', `1/${d}`, [`1/${w}`, `1/${w * d}`, `1/${d + 1}`, `1/${d - 1}`].filter((x) => x !== '1/1' && x !== `1/${d}`), `Có ${d} hàng bằng nhau, tô màu 1 hàng, là 1/${d} số ô.`, { k: 'grid', cols: w, rows: d, on: block(0, r.int(0, d - 1), w, 1) }); }
  const pic = (x: number): Pic => ({ k: 'frac', n: 1, d: x, style: 'pie' }); return choosePic(`Hình nào đã tô màu 1/${d} hình tròn?`, { id: `d${d}`, pic: pic(d) }, r.mix([d - 1, d + 1, d - 2, d + 2].filter((x) => x > 1 && x < 11)).map((x) => ({ id: `d${x}`, pic: pic(x) })), `Tìm hình chia thành ${d} phần bằng nhau và tô màu 1 phần.`);
};
const partOf: Gen = (r, t) => {
  const d = r.int(2, t === 1 ? 5 : 9); const q = r.int(2, t === 1 ? 5 : 10); const n = d * q; const { name, icon } = r.pick(PACK);
  if (t === 1) return num(r, `1/${d} của ${n} ${name} là bao nhiêu?`, q, `Chia ${n} thành ${d} phần bằng nhau, lấy 1 phần: ${n} : ${d} = ${q}.`, { pic: { k: 'things', sets: [{ icon, n }], perRow: q }, slips: [d === q ? q + 1 : d, n - d, q + 1], min: 1 });
  if (t === 2) { const [u, big] = r.pick([['cm', 1], ['kg', 1], ['m', 10]] as const); return num(r, `1/${d} của ${n * big} ${u} là bao nhiêu?`, q * big, `Muốn tìm 1/${d} của một số, lấy số đó chia cho ${d}: ${n * big} : ${d} = ${q * big}.`, { unit: u, slips: [n * big - d, (q + 1) * big, (q - 1) * big], min: 1 }); }
  return num(r, `1/${d} số ${bare(name)} trong giỏ là ${q} ${name}. Trong giỏ có tất cả bao nhiêu ${name}?`, n, `Mỗi phần là ${q}, cả giỏ có ${d} phần: ${q} × ${d} = ${n}.`, { slips: [q + d, n - q, n + q] });
};
const paintPart: Gen = (r, t) => {
  const [cols, rows] = r.pick<P2>(t === 1 ? [[4, 2], [4, 3], [3, 2], [5, 2], [3, 3]] : [[6, 4], [6, 3], [8, 3], [6, 5], [5, 4], [7, 4], [8, 5], [9, 4]]); const n = cols * rows; const d = r.pick(range(2, 9).filter((x) => n % x === 0 && n / x > 1)); const q = n / d;
  if (t < 3) return { ask: `Bé tô màu 1/${d} số ô vuông nhé!`, answer: String(q), why: `Có ${n} ô. Lấy ${n} : ${d} = ${q}, nên tô ${q} ô.`, make: { k: 'paint', cols, rows, need: q } };
  return { ask: `Bé tô màu sao cho còn lại đúng 1/${d} số ô chưa tô nhé!`, answer: String(n - q), why: `Có ${n} ô. Để lại ${n} : ${d} = ${q} ô, nên tô ${n} − ${q} = ${n - q} ô.`, make: { k: 'paint', cols, rows, need: n - q } };
};
const partWord: Gen = (r, t) => {
  const d = r.int(2, t === 1 ? 6 : 8);
  if (t === 2) { const [h, m] = r.pick<P2>([[2, 30], [3, 20], [4, 15], [5, 12], [6, 10]]); const [who, what] = r.pick([['Bim', 'đọc sách'], ['Mơ', 'tập bay'], ['Cam', 'tập bơi']]); return num(r, `${who} ${what} trong 1/${h} giờ. Đó là bao nhiêu phút?`, m, `1 giờ có 60 phút. Lấy 60 : ${h} = ${m} phút.`, { unit: 'phút', slips: [60 - m, h * 10, m + 5] }); }
  const q = r.int(3, t === 1 ? 8 : 12); const n = d * q;
  if (t === 1) return num(r, `Sợi dây dài ${n} m, Cam cắt 1/${d} sợi dây. Cam cắt bao nhiêu mét?`, q, `Chia ${n} m thành ${d} phần bằng nhau: ${n} : ${d} = ${q}.`, { pic: { k: 'model', rows: [{ name: '', parts: d, text: `${n} m` }] }, unit: 'm', slips: [n - d, d === q ? q + 2 : d, q + 1] });
  return num(r, `Sợi dây dài ${n} m, Cam cắt 1/${d} sợi dây. Sợi dây còn lại dài bao nhiêu mét?`, n - q, `Cam cắt ${n} : ${d} = ${q} m. Còn lại ${n} − ${q} = ${n - q} m.`, { unit: 'm', slips: [q, n - d, n - q - 1] });
};

const hm = (h: number, m: number) => `${h} giờ${m ? ` ${m} phút` : ''}`;
const later = (h: number, m: number, by: number): P2 => { const x = h * 60 + m + by; return [Math.floor(x / 60), x % 60]; };
const wrap = (h: number) => ((h + 11) % 12) + 1;
const readClock: Gen = (r, t) => {
  const h = r.int(1, 12);
  if (t === 3) { const by = r.pick([5, 10, 15, 20, 25]); const [n, m] = [wrap(h + 1), 60 - by]; return choose(`Đồng hồ chỉ ${hm(h, m)}. Cách nói nào cũng đúng?`, `${n} giờ kém ${by} phút`, [`${h} giờ kém ${by} phút`, `${n} giờ ${by} phút`, `${n} giờ kém ${by === 5 ? 10 : by - 5} phút`], `Còn ${60 - m} phút nữa là đến ${n} giờ, nên nói là ${n} giờ kém ${by} phút.`, { k: 'clock', h, m }); }
  const m = t === 1 ? r.int(1, 11) * 5 : until(() => r.int(6, 58), (x) => x % 5 > 0); const five = Math.floor(m / 5) * 5; const [a, b] = [wrap(Math.floor(m / 5) || 12), wrap(h + 1)];
  return choose('Đồng hồ chỉ mấy giờ?', hm(h, m), [hm(b, m), hm(h, t === 1 ? m / 5 : m + 1), hm(h, m > 30 ? m - 10 : m + 10)], t === 1 ? `Kim ngắn đã qua số ${h}. Kim dài chỉ số ${a}, là ${a} × 5 = ${m} phút.` : `Kim ngắn đã qua số ${h}. Kim dài qua vạch ${five} phút thêm ${m - five} vạch nhỏ: ${m} phút.`, { k: 'clock', h, m });
};
const turnClock: Gen = (r, t) => {
  if (t < 3) { const [h, m] = [r.int(1, 12), t === 1 ? r.pick([15, 30, 45]) : r.int(1, 11) * 5]; return { ask: `Bé quay kim để đồng hồ chỉ ${hm(h, m)} nhé!`, answer: `${h}:${m}`, why: `Kim dài chỉ số ${m / 5}, vì ${m / 5} × 5 = ${m}. Kim ngắn đã qua số ${h}.`, make: { k: 'clock', h, m, step: t === 1 ? 15 : 5 } }; }
  const [h, m, by] = [r.int(6, 10), r.int(5, 11) * 5, r.int(3, 9) * 5]; const [h2, m2] = later(h, m, by); if (h2 === h) return turnClock(r, t);
  return { ask: `Bây giờ là ${hm(h, m)}. Bé quay kim đến ${by} phút sau nhé!`, answer: `${h2}:${m2}`, why: `Sau ${60 - m} phút là ${h + 1} giờ${by - 60 + m ? `, thêm ${by - 60 + m} phút nữa` : ''}. Đồng hồ chỉ ${hm(h2, m2)}.`, make: { k: 'clock', h: h2, m: m2, step: 5 } };
};
const ACT = ['Đội tập luyện', 'Chuyến bay', 'Buổi học bơi'];
const passed: Gen = (r, t) => {
  const who = r.pick(ACT); const h = r.int(7, 10);
  if (t === 1) { const [m, by] = [r.int(0, 5) * 5, r.int(2, 6) * 5]; return num(r, `${who} bắt đầu lúc ${hm(h, m)}, kết thúc lúc ${hm(h, m + by)}. Hỏi kéo dài bao nhiêu phút?`, by, m ? `Cùng ở ${h} giờ nên lấy số phút trừ nhau: ${m + by} − ${m} = ${by}.` : `Từ ${h} giờ đúng, kim dài đi được ${by} phút.`, { unit: 'phút', slips: [m + by === by ? by + 5 : m + by, by - 5, by + 10], min: 1 }); }
  const [m, by] = until(() => [r.int(6, 11) * 5, r.int(6, 11) * 5] as P2, ([x, y]) => x + y > 60); const [h2, m2] = later(h, m, by); const over = by - (60 - m);
  if (t === 2 || r.yes()) { const more = t === 3 ? 60 : 0; return num(r, `${who} bắt đầu lúc ${hm(h, m)}, kết thúc lúc ${hm(h2 + (more ? 1 : 0), m2)}. Hỏi kéo dài bao nhiêu phút?`, by + more, more ? `Đến ${h + 1} giờ là ${60 - m} phút, thêm 60 phút đến ${h + 2} giờ, rồi ${m2} phút: tất cả ${by + 60} phút.` : `Từ ${hm(h, m)} đến ${h + 1} giờ là ${60 - m} phút, thêm ${over} phút nữa: ${60 - m} + ${over} = ${by}.`, { unit: 'phút', slips: [Math.abs(m2 - m) || by + 15, by + more + 10, by + more - 10], min: 1 }); }
  return choose(`${who} kéo dài ${by} phút và kết thúc lúc ${hm(h2, m2)}. Hỏi bắt đầu lúc mấy giờ?`, hm(h, m), [hm(...later(h2, m2, by)), hm(h2, m), hm(h, m === 55 ? 50 : m + 5)], `Đi ngược lại ${by} phút từ ${hm(h2, m2)} thì được ${hm(h, m)}.`);
};
const MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const DAYS = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
const months: Gen = (r, t) => {
  const m = until(() => r.int(1, 12), (x) => x !== 2);
  if (t === 1) return num(r, `Tháng ${m} có bao nhiêu ngày?`, MONTH[m - 1], MONTH[m - 1] === 31 ? `Tháng ${m} có 31 ngày. Chỉ các tháng 4, 6, 9, 11 có 30 ngày, còn tháng 2 có 28 hoặc 29 ngày.` : 'Các tháng 4, 6, 9 và 11 có 30 ngày.', { unit: 'ngày', slips: [30, 31, 28, 29], min: 1 });
  const days = MONTH[m - 1];
  if (t === 2) { const [a, by] = [r.int(24, days - 1), r.int(3, 9)]; const over = a + by - days; if (over < 1 || m === 12) return months(r, t); return num(r, `Hôm nay là ngày ${a} tháng ${m}. Sau ${by} ngày nữa là ngày bao nhiêu của tháng ${m + 1}?`, over, `Tháng ${m} có ${days} ngày, còn ${days - a} ngày nữa là hết tháng. ${by} − ${days - a} = ${over}, là ngày ${over}.`, { slips: [over + 1, over === 1 ? 3 : over - 1, over + 2], min: 1 }); }
  const [a, i, w] = [r.int(1, 9), r.int(0, 6), r.int(1, 2)]; const more = r.int(0, 2); const right = DAYS[(i + more) % 7]; const day = a + 7 * w + more; return choose(`Ngày ${a} là ${DAYS[i]}. Hỏi ngày ${day} cùng tháng là thứ mấy?`, right, r.mix(DAYS.filter((x) => x !== right)), `Cứ 7 ngày lại lặp lại thứ cũ. Ngày ${a + 7 * w} là ${DAYS[i]}${more ? `, thêm ${more} ngày nữa là ${right}` : ''}.`);
};

const COINS = [1000, 2000, 5000, 10000, 20000, 50000];
const some = (r: Rand, pool: number[], n: number, max: number, min = 0) => until(() => r.mix(pool).slice(0, n), (a) => total(a) <= max && total(a) >= min);
const pay: Gen = (r, t) => {
  const pool = t === 1 ? [1000, 1000, 2000, 2000, 5000, 5000, 10000, 10000] : t === 2 ? [1000, 2000, 2000, 5000, 10000, 10000, 20000, 20000, 50000] : [2000, 2000, 5000, 5000, 10000, 20000, 20000, 50000];
  const pieces = r.mix(pool).map((v) => ({ v })); const target = total(some(r, pool, t === 1 ? r.int(2, 3) : r.int(3, 4), t === 1 ? 28000 : 80000, t === 1 ? 3000 : 20000));
  if (t < 3) return { ask: `Bé chọn tiền để trả đúng ${f(target)} đồng nhé!`, answer: String(target), why: 'Chọn tờ lớn nhất không vượt quá số tiền, rồi thêm các tờ nhỏ hơn cho đủ.', make: { k: 'collect', target, pieces, unit: 'money' } };
  const paid = r.pick([10000, 20000]); return { ask: `Phải trả ${f(target + paid)} đồng, bé đã đưa ${f(paid)} đồng. Bé đưa thêm cho đủ nhé!`, answer: String(target), why: `Số tiền còn thiếu là ${f(target + paid)} − ${f(paid)} = ${f(target)} đồng.`, make: { k: 'collect', target, pieces, unit: 'money' } };
};
const countNotes: Gen = (r, t) => {
  const notes = some(r, [...COINS, ...COINS.slice(0, 5)], t === 1 ? r.int(2, 3) : r.int(4, 5), t === 1 ? 80000 : 97000).sort((a, b) => b - a); const s = total(notes);
  if (t === 3) return num(r, 'Cần thêm bao nhiêu tiền nữa để có đủ 100\u00a0000 đồng?', 100000 - s, `Đang có ${f(s)} đồng. Còn thiếu 100\u00a0000 − ${f(s)} = ${f(100000 - s)} đồng.`, { pic: { k: 'money', notes }, unit: 'đồng', slips: [s, 110000 - s, 100000 - s + 1000, 100000 - s + 2000].filter((x) => x > 0) });
  return num(r, 'Trong hình có tất cả bao nhiêu tiền?', s, `Cộng từ tờ lớn đến tờ nhỏ: ${notes.map(f).join(' + ')} = ${f(s)}.`, { pic: { k: 'money', notes }, unit: 'đồng', slips: [s - notes[notes.length - 1], s + 1000, s + 10000, s - 1000].filter((x) => x > 0) });
};
const GOODS = [{ name: 'quyển vở', lo: 6, hi: 14 }, { name: 'hộp sữa', lo: 6, hi: 12 }, { name: 'quyển truyện', lo: 18, hi: 45 }, { name: 'quả bóng', lo: 32, hi: 60 }];
const change: Gen = (r, t) => {
  const g = r.pick(t === 1 ? GOODS.slice(0, 2) : GOODS.slice(2)); const p = until(() => r.int(g.lo, g.hi), (x) => x % 10 > 0) * 1000; const give = t === 1 ? (p < 10000 ? 10000 : 20000) : p < 50000 ? r.pick([50000, 100000]) : 100000;
  if (t < 3) return num(r, `Mua một ${g.name} giá ${f(p)} đồng, bé đưa ${f(give)} đồng. Cô bán hàng trả lại bao nhiêu tiền?`, give - p, `Lấy số tiền đưa trừ giá tiền: ${f(give)} − ${f(p)} = ${f(give - p)}.`, { unit: 'đồng', slips: [p > 10000 ? give - p + 10000 : give - p + 2000, give - p + 1000, give - p > 1000 ? give - p - 1000 : give - p + 3000] });
  const h = r.pick(GOODS.slice(0, 2)); const q = r.int(h.lo, h.hi) * 1000; return num(r, `Mua một ${g.name} giá ${f(p)} đồng và một ${h.name} giá ${f(q)} đồng, bé đưa 100\u00a0000 đồng. Cô bán hàng trả lại bao nhiêu tiền?`, 100000 - p - q, `Hai món hết ${f(p)} + ${f(q)} = ${f(p + q)} đồng. Trả lại 100\u00a0000 − ${f(p + q)} = ${f(100000 - p - q)} đồng.`, { unit: 'đồng', slips: [100000 - p, 100000 - p - q + 10000, 100000 - p - q + 1000] });
};
const price: Gen = (r, t) => {
  if (t === 1) { const [a, b] = r.pick<P2>([[2000, 1000], [5000, 1000], [10000, 1000], [10000, 2000], [10000, 5000], [20000, 2000], [20000, 5000], [20000, 10000], [50000, 5000], [50000, 10000], [100000, 20000], [100000, 50000], [100000, 10000]]); return num(r, `Đổi một tờ ${f(a)} đồng được mấy tờ ${f(b)} đồng?`, a / b, `${a / 1000} nghìn chia thành các tờ ${b / 1000} nghìn: ${a / 1000} : ${b / 1000} = ${a / b} tờ.`, { slips: [a / b + 1, a / b + 3, a / b === 2 ? 4 : a / b - 1], min: 1 }); }
  const g = r.pick(GOODS.slice(0, 2)); const [p, k] = [r.int(g.lo, g.hi), r.int(3, 6)];
  if (t === 2) return num(r, `Mỗi ${g.name} giá ${f(p * 1000)} đồng. Mua ${k} ${g.name} hết bao nhiêu tiền?`, p * k * 1000, `${p} nghìn × ${k} = ${p * k} nghìn. Vậy hết ${f(p * k * 1000)} đồng.`, { unit: 'đồng', slips: [(p + k) * 1000, (p * k - p) * 1000, (p * k + 1) * 1000] });
  return num(r, `Mua ${k} ${g.name} giống nhau hết ${f(p * k * 1000)} đồng. Mỗi ${g.name} giá bao nhiêu tiền?`, p * 1000, `Chia đều số tiền cho ${k}: ${p * k} nghìn : ${k} = ${p} nghìn. Mỗi ${g.name} giá ${f(p * 1000)} đồng.`, { unit: 'đồng', slips: [(p + 1) * 1000, (p - 1) * 1000, (p * k - k) * 1000] });
};

const twoSteps: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(CAST);
  if (t === 1) { const [a, d] = [r.int(8, 25), r.int(3, 7)]; const more = r.yes(); const b = more ? a + d : a - d; return num(r, `${x} có ${a} ${name}, ${y} có ${more ? 'nhiều' : 'ít'} hơn ${x} ${d} ${name}. Cả hai bạn có bao nhiêu ${name}?`, a + b, `${y} có ${a} ${more ? '+' : '−'} ${d} = ${b}. Cả hai bạn có ${a} + ${b} = ${a + b}.`, { pic: { k: 'model', rows: more ? [{ name: x, parts: 1, part: `${a}` }, { name: y, parts: 1, extra: `${d}` }] : [{ name: x, parts: 1, extra: `${d}`, text: `${a}` }, { name: y, parts: 1 }], total: '?' }, slips: [b, a + d, more ? 2 * a - d : 2 * a + d] }); }
  const [a, k] = [r.int(4, 12), r.int(2, 5)];
  if (t === 2) return num(r, `${x} có ${a} ${name}, ${y} có số ${bare(name)} gấp ${k} lần ${x}. Cả hai bạn có bao nhiêu ${name}?`, a * k + a, `${y} có ${a} × ${k} = ${a * k}. Cả hai bạn có ${a} + ${a * k} = ${a * k + a}.`, { slips: [a * k, 2 * a + k, a + k] });
  const m = r.int(5, 9); const rest = r.int(4, 9); const all = m * k + rest * 2; return num(r, `${x} có ${all} ${name}, đã cho ${k} bạn, mỗi bạn ${m} ${name}. Số còn lại ${x} chia đều vào 2 hộp. Mỗi hộp có bao nhiêu ${name}?`, rest, `Đã cho ${m} × ${k} = ${m * k}, còn ${all} − ${m * k} = ${2 * rest}. Mỗi hộp có ${2 * rest} : 2 = ${rest}.`, { slips: [2 * rest, rest + 1, rest - 1], min: 1 });
};
const scaleBy: Gen = (r, t) => {
  const [a, k] = [r.int(3, t === 1 ? 9 : 25), r.int(2, t === 1 ? 5 : 8)]; const p = a * k;
  if (t === 1) return num(r, `Gấp ${a} lên ${k} lần thì được bao nhiêu?`, p, `Gấp lên mấy lần thì nhân với mấy: ${a} × ${k} = ${p}.`, { pic: r.yes() ? { k: 'model', rows: [{ name: '', parts: 1, part: `${a}` }, { name: '', parts: k, text: '?' }] } : undefined, slips: [a + k, p + a, p - a] });
  if (t === 2) return num(r, `Giảm ${p} đi ${k} lần thì được bao nhiêu?`, a, `Giảm đi mấy lần thì chia cho mấy: ${p} : ${k} = ${a}.`, { slips: [p - k, a + 1, a + 2] });
  const c = r.int(3, 20); return r.yes() ? num(r, `Gấp ${a} lên ${k} lần rồi thêm ${c} đơn vị thì được bao nhiêu?`, p + c, `Gấp lên ${k} lần: ${a} × ${k} = ${p}. Thêm ${c}: ${p} + ${c} = ${p + c}.`, { slips: [a + k + c, (a + c) * k, p - c] }) : num(r, `Giảm một số đi ${k} lần thì được ${a}. Số đó là bao nhiêu?`, p, `Làm ngược lại: ${a} × ${k} = ${p}.`, { slips: [a + k, p + a, p - a] });
};
const howMany: Gen = (r, t) => {
  const { a: x, b: y, name } = r.pick(CAST); const [a, k] = [r.int(3, 9), r.int(2, t === 1 ? 5 : 8)]; const p = a * k;
  if (t === 1) return num(r, `${x} có ${a} ${name}, ${y} có ${p} ${name}. Số ${bare(name)} của ${y} gấp mấy lần số ${bare(name)} của ${x}?`, k, `Lấy số lớn chia cho số bé: ${p} : ${a} = ${k}.`, { pic: { k: 'model', rows: [{ name: x, parts: 1, part: `${a}` }, { name: y, parts: k, text: `${p}` }] }, slips: [p - a, k + 1, k + 2], min: 1 });
  if (t === 2) return r.yes() ? num(r, `${p} gấp mấy lần ${a}?`, k, `Muốn biết gấp mấy lần thì làm phép chia: ${p} : ${a} = ${k}.`, { slips: [p - a, k + 1, k - 1], min: 1 }) : num(r, `${p} hơn ${a} bao nhiêu đơn vị?`, p - a, `Hỏi hơn bao nhiêu đơn vị thì làm phép trừ: ${p} − ${a} = ${p - a}.`, { slips: [k, p + a, p - a + 1], min: 1 });
  return num(r, `${x} có ${a} ${name}, ${y} có nhiều hơn ${x} ${p - a} ${name}. Số ${bare(name)} của ${y} gấp mấy lần số ${bare(name)} của ${x}?`, k, `${y} có ${a} + ${p - a} = ${p}. Vậy gấp ${p} : ${a} = ${k} lần.`, { slips: [k - 1 || 3, k + 1, k + 2], min: 1 });
};

/* ---------- 5. Tricks ---------- */
const nine: Gen = (r, t) => {
  if (t === 3) { const k = r.int(2, 9); return num(r, `99 × ${k} = ?`, 99 * k, `99 kém 100 đúng 1 đơn vị: 100 × ${k} − ${k} = ${100 * k} − ${k} = ${99 * k}.`, { slips: [100 * k, 100 * k - 1, 90 * k] }); }
  const k = t === 1 ? r.int(2, 9) : r.int(12, 45); return num(r, `9 × ${k} = ?`, 9 * k, `9 lần là 10 lần bớt đi 1 lần: ${10 * k} − ${k} = ${9 * k}.`, { slips: [10 * k, 10 * k - 9, 9 * k + 10] });
};
const eleven: Gen = (r, t) => {
  const k = t === 1 ? r.int(2, 9) : until(() => r.int(12, 89), (x) => { const [a, b] = digits(x); return b > 0 && (t === 2 ? a + b < 10 : a + b > 9); });
  return num(r, `${k} × 11 = ?`, 11 * k, `11 lần là 10 lần thêm 1 lần: ${10 * k} + ${k} = ${11 * k}.`, { slips: t === 1 ? [10 * k + 1, 10 * k, k + 11] : [10 * k, 10 * k + 1, t === 2 ? 11 * k + 10 : 11 * k - 100] });
};
const five: Gen = (r, t) => {
  const k = t === 1 ? r.int(1, 10) * 2 : t === 2 ? r.int(6, 24) * 2 : r.int(6, 24) * 2 + 1;
  return num(r, `${k} × 5 = ?`, 5 * k, t < 3 ? `5 lần là một nửa của 10 lần: ${10 * k} : 2 = ${5 * k}.` : `${k - 1} × 5 = ${5 * (k - 1)}, thêm một lần 5: ${5 * (k - 1)} + 5 = ${5 * k}.`, { slips: [10 * k, 5 * k + 5, 5 * k - 5] });
};
const together: Gen = (r, t) => {
  if (t === 1) { const k = r.int(3, 9); const v = r.pick([`2 × ${k} × 5`, `5 × ${k} × 2`]); return num(r, `${v} = ?`, 10 * k, `Nhân 2 với 5 trước được 10, rồi 10 × ${k} = ${10 * k}.`, { slips: [7 * k, 5 * k, 10 + k] }); }
  if (t === 2) { const [a, k] = [r.int(1, 9), r.int(3, 9)]; return num(r, `${a} × ${k} + ${10 - a} × ${k} = ?`, 10 * k, `${k} được lấy ${a} lần rồi thêm ${10 - a} lần nữa, là 10 lần: ${k} × 10 = ${10 * k}.`, { slips: [a * k + 10 - a, 10 + k, 9 * k, 11 * k] }); }
  const k = r.int(3, 19); return r.yes() ? num(r, `4 × ${k} × 25 = ?`, 100 * k, `Nhân 4 với 25 trước được 100, rồi 100 × ${k} = ${f(100 * k)}.`, { slips: [10 * k, 29 * k, 100 + k] }) : num(r, `${k} × 7 + ${k} × 3 = ?`, 10 * k, `${k} được lấy 7 lần rồi 3 lần, là 10 lần: ${k} × 10 = ${10 * k}.`, { slips: [21 * k, 10 + k, 11 * k] });
};

const findAdd: Gen = (r, t) => {
  const [a, b] = t === 1 ? [r.int(5, 30), r.int(4, 30)] : [r.int(110, 480), r.int(105, 460)]; const s = a + b; const kind = r.int(0, 2);
  if (t === 3) { const [x, c] = [r.int(4, 60), r.int(12, 90)]; const v = a; return kind ? num(r, `? + ${c} + ${x} = ${v + c + x}`, v, `Đã biết ${c} + ${x} = ${c + x}. Số cần tìm là ${v + c + x} − ${c + x} = ${v}.`, { slips: [v + x, v + c, v + 10] }) : num(r, `? − ${c} = ${v} + ${x}`, v + x + c, `Bên phải bằng ${v + x}. Số bị trừ là ${v + x} + ${c} = ${v + x + c}.`, { slips: [v + c, v + x, Math.abs(v + x - c)] }); }
  if (kind === 0) return num(r, `? + ${b} = ${s}`, a, `Lấy tổng trừ số hạng đã biết: ${s} − ${b} = ${a}.`, { pic: t === 1 ? { k: 'scale', left: `? + ${b}`, right: `${s}`, tilt: 0 } : undefined, slips: [s + b, noBorrow(s, b), a + 10] });
  if (kind === 1) return num(r, `? − ${b} = ${a}`, s, `Lấy hiệu cộng số trừ: ${a} + ${b} = ${s}.`, { slips: [Math.abs(a - b), noCarry(a, b), s + 10] });
  return num(r, `${s} − ? = ${a}`, b, `Lấy số bị trừ trừ đi hiệu: ${s} − ${a} = ${b}.`, { slips: [s + a, noBorrow(s, a), b + 10] });
};
const findMul: Gen = (r, t) => {
  const [a, b] = t === 1 ? [r.int(3, 9), r.int(3, 9)] : [r.int(12, 95), r.int(3, 8)]; const p = a * b; const kind = r.int(0, 2);
  if (t === 3) { const [x, c] = [r.int(3, 9), r.int(4, 30)]; return r.yes() ? num(r, `? × ${b} + ${c} = ${x * b + c}`, x, `Bỏ phần cộng: ${x * b + c} − ${c} = ${x * b}. Rồi ${x * b} : ${b} = ${x}.`, { slips: [x * b, x + 1, x + 2], min: 1 }) : num(r, `? : ${b} − ${c} = ${x}`, (x + c) * b, `Trước khi trừ là ${x} + ${c} = ${x + c}. Rồi ${x + c} × ${b} = ${(x + c) * b}.`, { slips: [x + c, x * b + c, (x + c) * b + b] }); }
  if (kind === 0) return num(r, `? × ${b} = ${p}`, a, `Lấy tích chia cho thừa số đã biết: ${p} : ${b} = ${a}.`, { slips: [p - b, a + 1, a - 1], min: 1 });
  if (kind === 1) return num(r, `? : ${b} = ${a}`, p, `Lấy thương nhân với số chia: ${a} × ${b} = ${p}.`, { slips: [a + b, p + b, p - b] });
  return num(r, `${p} : ? = ${b}`, a, `Lấy số bị chia chia cho thương: ${p} : ${b} = ${a}.`, { slips: [p - b, a + 1, a - 1], min: 1 });
};
const secret: Gen = (r, t) => {
  const [a, k, c] = [r.int(3, 12), r.int(2, 6), r.int(3, 15)];
  if (t === 1) return r.yes() ? num(r, `Cún nghĩ một số. Gấp số đó lên ${k} lần thì được ${a * k}. Cún nghĩ số nào?`, a, `Làm ngược lại: ${a * k} : ${k} = ${a}.`, { slips: [a * k - k, a * k * k, a + 1], min: 1 }) : num(r, `Cún nghĩ một số. Bớt số đó đi ${c} thì được ${a}. Cún nghĩ số nào?`, a + c, `Làm ngược lại: ${a} + ${c} = ${a + c}.`, { slips: [Math.abs(a - c), a + c + 1, a + c - 1] });
  if (t === 2) return num(r, `Cún nghĩ một số. Gấp số đó lên ${k} lần, rồi thêm ${c} thì được ${a * k + c}. Cún nghĩ số nào?`, a, `Làm ngược từ cuối: ${a * k + c} − ${c} = ${a * k}, rồi ${a * k} : ${k} = ${a}.`, { slips: [a * k, a + 1, a + c], min: 1 });
  return num(r, `Cún nghĩ một số. Giảm số đó đi ${k} lần, rồi bớt ${c} thì được ${a}. Cún nghĩ số nào?`, (a + c) * k, `Làm ngược từ cuối: ${a} + ${c} = ${a + c}, rồi ${a + c} × ${k} = ${(a + c) * k}.`, { slips: [a + c, a * k + c, (a + c) * k - k] });
};

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const boxes = (list: number[], hole: number): Pic => ({ k: 'row', items: list.map((n, i): Cell => (i === hole ? '?' : { text: f(n) })) });
const nextOne: Gen = (r, t) => {
  if (t === 1) { const [d, a] = [r.pick([3, 4, 5, 6, 10]), r.int(1, 40)]; const l = range(0, 4).map((i) => a + i * d); return num(r, 'Số nào điền vào ô trống?', l[4], `Mỗi số hơn số trước ${d} đơn vị: ${l[3]} + ${d} = ${l[4]}.`, { pic: boxes(l, 4), slips: [l[4] + 1, l[4] - 1, l[4] + d] }); }
  if (t === 2) { if (r.yes(0.4)) { const [a, k] = r.pick<P2>([[1, 2], [2, 2], [3, 2], [5, 2], [1, 3], [2, 3], [4, 2], [6, 2], [7, 2]]); const l = range(0, 4).map((i) => a * k ** i); return num(r, 'Số nào điền vào ô trống?', l[4], `Mỗi số gấp ${k} lần số trước: ${l[3]} × ${k} = ${l[4]}.`, { pic: boxes(l, 4), slips: [2 * l[3] - l[2], l[3] + k, l[4] + 2] }); } const [d, a] = [r.pick([6, 7, 8, 9, 50, 100]), r.int(60, 95)]; const l = range(0, 4).map((i) => (d >= 50 ? a * 10 : a) - i * d); const h = r.int(2, 4); return num(r, 'Số nào điền vào ô trống?', l[h], `Mỗi số kém số trước ${d} đơn vị: ${l[h - 1]} − ${d} = ${l[h]}.`, { pic: boxes(l, h), slips: [l[h] + 1, l[h] - 1, l[h] + 10] }); }
  if (r.yes()) { const [a, d] = [r.int(1, 9), r.int(1, 4)]; const l = range(0, 4).map((i) => a + (d * i * (i + 1)) / 2); return num(r, 'Khoảng cách giữa các số tăng dần. Số nào điền vào ô trống?', l[4], `Lần lượt cộng ${d}, ${2 * d}, ${3 * d}, rồi cộng ${4 * d}: ${l[3]} + ${4 * d} = ${l[4]}.`, { pic: boxes(l, 4), slips: [l[3] + 3 * d, l[4] + 1, l[4] + d] }); }
  const [a, k, c] = [r.int(2, 5), 2, r.int(1, 3)]; const l = [a]; while (l.length < 5) l.push(l[l.length - 1] * k + c); return num(r, `Mỗi số bằng số trước nhân ${k} rồi cộng ${c}. Số nào điền vào ô trống?`, l[4], `Lấy ${l[3]} × ${k} = ${l[3] * k}, rồi ${l[3] * k} + ${c} = ${l[4]}.`, { pic: boxes(l, 4), slips: [l[3] * k, l[4] - 2 * c, l[4] + 10] });
};
const romanWhy = (n: number) => { const ten = Math.floor(n / 10); const u = n % 10; const p = [...Array<number>(ten).fill(10), ...(u === 4 || u === 9 ? [] : u >= 5 ? [5, ...Array<number>(u - 5).fill(1)] : Array<number>(u).fill(1))]; if (u === 4 || u === 9) return `Chữ có giá trị bé đứng trước chữ có giá trị lớn thì trừ: ${u + 1} − 1 = ${u}${ten ? `, thêm 10 được ${n}` : ''}.`; return p.length > 1 ? `Cộng giá trị các chữ: ${p.join(' + ')} = ${n}.` : `Chữ này có giá trị là ${n}.`; };
const readRoman: Gen = (r, t) => {
  if (t < 3) { const n = t === 1 ? r.int(1, 12) : r.int(11, 20); return num(r, 'Số La Mã này là số nào?', n, romanWhy(n), { pic: { k: 'big', text: ROMAN[n] }, slips: [n % 5 === 4 ? n + 2 : n % 5 === 1 && n > 1 ? n - 2 : n + 5, n + 1, n - 1], min: 1 }); }
  const plus = r.yes(); const s = r.int(8, 20); const a = r.int(2, s - 2); const [x, y, z] = plus ? [a, s - a, s] : [s, a, s - a]; return num(r, 'Kết quả phép tính với số La Mã này là bao nhiêu?', z, `Đổi ra số thường: ${x} ${plus ? '+' : '−'} ${y} = ${z}.`, { pic: { k: 'big', text: `${ROMAN[x]} ${plus ? '+' : '−'} ${ROMAN[y]}` }, slips: [z + 2, z - 2, z + 1], min: 1 });
};
const writeRoman: Gen = (r, t) => {
  const n = t === 1 ? r.int(2, 12) : t === 2 ? r.int(9, 20) : r.int(4, 19); const bad = { 4: 'IIII', 9: 'VIIII', 14: 'XIIII', 19: 'XVIIII' }[n]; const other = r.mix([n - 1, n + 1, n - 2, n + 2].filter((x) => x > 0 && x < 21)).map((x) => ROMAN[x]);
  if (t === 3) { const by = r.pick([-1, 1]); return choose(`Số liền ${by > 0 ? 'sau' : 'trước'} của số La Mã này là số nào?`, ROMAN[n + by], [ROMAN[n - by], ...other], `Số này là ${n}. Số liền ${by > 0 ? 'sau' : 'trước'} là ${n + by}. ${romanWhy(n + by)}`, { k: 'big', text: ROMAN[n] }); }
  return choose(`Số ${n} viết bằng chữ số La Mã là gì?`, ROMAN[n], [...(bad ? [bad] : []), ...other], romanWhy(n));
};
const orderRoman: Gen = (r, t) => { const l = r.mix(range(1, t === 1 ? 12 : 20)).slice(0, t === 1 ? 3 : t === 2 ? 4 : 5); const s = [...l].sort((a, b) => a - b); const up = t === 1 || r.yes(); return { ...sorted((way) => `Bé chạm các số La Mã theo thứ tự từ ${way}.`, l.map((v) => ({ t: ROMAN[v], v })), up), why: `Đổi ra số thường rồi xếp: ${(up ? s : [...s].reverse()).join(', ')}.` }; };

/** A beam sawn into n pieces. */
const wood = (n: number): Pic => ({ k: 'fig', fig: { pts: [[0, 0], [240, 0], [240, 34], [0, 34]], fill: '#e8b57a', lines: range(1, n - 1).map((i) => ({ a: [(i * 240) / n, -8], b: [(i * 240) / n, 42], dash: true })) } });
const ROAD = ['con đường', 'lối đi'];
const trees: Gen = (r, t) => {
  const d = t === 1 ? r.int(2, 6) : r.int(3, 9); const n = t === 1 ? r.int(3, 6) : r.int(5, 12); const l = d * n; const way = r.pick(ROAD);
  if (t === 1) return num(r, `${cap(way)} dài ${l} m, cứ ${d} m trồng một cây, trồng cả hai đầu. Cần mấy cây?`, n + 1, `Có ${l} : ${d} = ${n} khoảng. Hai đầu đều có cây nên số cây là ${n} + 1 = ${n + 1}.`, { pic: { k: 'line', from: 0, to: l, step: d, hops: range(0, n - 1).map((i) => [i * d, (i + 1) * d]) }, slips: [n, n - 1, n + 2], min: 1 });
  if (t === 2) return r.yes() ? num(r, `${cap(way)} dài ${l} m nối hai ngôi nhà, cứ ${d} m trồng một cây, sát hai nhà không trồng. Cần mấy cây?`, n - 1, `Có ${l} : ${d} = ${n} khoảng. Hai đầu không trồng nên số cây là ${n} − 1 = ${n - 1}.`, { slips: [n, n + 1, n + 2], min: 1 }) : num(r, `Quanh hồ có lối đi dài ${l} m, cứ ${d} m trồng một cây. Cần mấy cây?`, n, `Đi vòng tròn thì cây cuối gặp lại cây đầu, nên số cây bằng số khoảng: ${l} : ${d} = ${n}.`, { slips: [n + 1, n - 1, n + 2], min: 1 });
  return num(r, `Dọc ${way} có ${n + 1} cây, trồng cả hai đầu, hai cây liền nhau cách nhau ${d} m. ${cap(way)} dài bao nhiêu mét?`, l, `${n + 1} cây có ${n + 1} − 1 = ${n} khoảng. Độ dài là ${d} × ${n} = ${l}.`, { unit: 'm', slips: [d * (n + 1), l - d, l + 1] });
};
const cuts: Gen = (r, t) => {
  const n = r.int(3, t === 1 ? 8 : 9); const m = r.int(2, 6);
  if (t === 1) return r.yes() ? num(r, `Đậu cưa một thanh gỗ thành ${n} khúc. Đậu phải cưa mấy lần?`, n - 1, `Mỗi lần cưa thêm được một khúc, nên số lần cưa kém số khúc 1 đơn vị: ${n} − 1 = ${n - 1}.`, { pic: wood(n), slips: [n, n + 1, n - 2], min: 1 }) : num(r, `Đậu cưa một thanh gỗ ${n - 1} lần. Được mấy khúc gỗ?`, n, `Lần đầu cưa đã được 2 khúc, nên số khúc hơn số lần cưa 1 đơn vị: ${n - 1} + 1 = ${n}.`, { slips: [n - 1, n + 1, n - 2], min: 1 });
  if (t === 2) return num(r, `Đậu cưa một thanh gỗ thành ${n} khúc, mỗi lần cưa mất ${m} phút. Cưa xong mất bao nhiêu phút?`, (n - 1) * m, `Cần cưa ${n} − 1 = ${n - 1} lần. Thời gian là ${m} × ${n - 1} = ${(n - 1) * m} phút.`, { unit: 'phút', slips: [n * m, (n + 1) * m, (n - 1) * m + 1] });
  return num(r, `Mỗi lần cưa mất ${m} phút. Đậu cưa một thanh gỗ hết ${(n - 1) * m} phút, không nghỉ. Được mấy khúc gỗ?`, n, `Đậu đã cưa ${(n - 1) * m} : ${m} = ${n - 1} lần. Số khúc là ${n - 1} + 1 = ${n}.`, { slips: [n - 1, n - 2, n + 1], min: 1 });
};
const stairs: Gen = (r, t) => {
  const s = r.int(t === 1 ? 10 : 16, 24); const n = r.int(3, t === 1 ? 4 : 7);
  if (t === 1) return num(r, `Hai tầng liền nhau cách nhau ${s} bậc thang. Mơ đi từ tầng 1 lên tầng ${n} thì leo bao nhiêu bậc?`, s * (n - 1), `Từ tầng 1 lên tầng ${n} chỉ leo ${n} − 1 = ${n - 1} lần: ${s} × ${n - 1} = ${s * (n - 1)}.`, { slips: [s * n, s, s + n] });
  if (t === 2) { const a = r.int(2, 4); const b = a + r.int(2, 4); return num(r, `Hai tầng liền nhau cách nhau ${s} bậc thang. Mơ đi từ tầng ${a} lên tầng ${b} thì leo bao nhiêu bậc?`, s * (b - a), `Từ tầng ${a} lên tầng ${b} leo ${b} − ${a} = ${b - a} lần: ${s} × ${b - a} = ${s * (b - a)}.`, { slips: [s * b, s * (b - a + 1), s * (b - a - 1)] }); }
  const m = r.int(2, 4); return num(r, `Mơ đi từ tầng 1 lên tầng 3 hết ${2 * m} phút. Đi đều như thế từ tầng 1 lên tầng ${n + 2} hết bao nhiêu phút?`, m * (n + 1), `Lên tầng 3 là leo 2 lần, mỗi lần ${2 * m} : 2 = ${m} phút. Lên tầng ${n + 2} leo ${n + 1} lần: ${m} × ${n + 1} = ${m * (n + 1)} phút.`, { unit: 'phút', slips: [m * (n + 2), m * n, 2 * m * n] });
};

export const GRADE3: MathCourse = { id: 4, name: 'Bảng nhân và hình học', age: 'Lớp 3', icon: 'multiply', scene: 2, chapters: [
  { name: 'Bảng nhân, bảng chia', stations: [
    { id: 'm4-table34', title: 'Bảng nhân 3 và 4', sub: '3 × 4 = ?', icon: 'four-leaf-clover', story: 'Bơ trồng hoa thành từng hàng đều nhau trong rừng. Bé nhân thật nhanh để Bơ biết cần bao nhiêu cây nhé!', rescued: 'Cả khu rừng nở hoa rực rỡ!', gens: [times([3, 4]), share([3, 4]), tableWord([3, 4]), jumps], pairs: tablePairs([3, 4]), cards: [
      { title: 'Nhân là lấy nhiều lần', body: '4 đĩa, mỗi đĩa có 3 quả táo. 3 được lấy 4 lần: 3 + 3 + 3 + 3 = 12. Ta viết 3 × 4 = 12.', pic: { k: 'groups', icon: 'red-apple', groups: 4, each: 3 } },
      { title: 'Từ nhân sang chia', body: '3 × 4 = 12 nên 12 : 3 = 4 và 12 : 4 = 3. Thuộc bảng nhân là biết luôn bảng chia.', pic: { k: 'groups', icon: 'candy', groups: 3, each: 4 }, gen: 1 },
      { title: 'Nhân 4 là gấp đôi hai lần', body: 'Tính 4 × 7: gấp đôi 7 được 14, gấp đôi 14 được 28. Vậy 4 × 7 = 28.', trick: true, because: { body: 'Hình có 4 hàng, mỗi hàng 7 ô. 2 hàng cam là 14 ô, 2 hàng trắng cũng là 14 ô. Gộp lại là hai lần 14, bằng 28.', pic: { k: 'grid', cols: 7, rows: 4, on: block(0, 0, 7, 2) } }, pic: { k: 'big', text: '7 → 14 → 28' }, gen: 0 }] },
    { id: 'm4-table67', title: 'Bảng nhân 6 và 7', sub: '6 × 7 = ?', icon: 'honeybee', story: 'Đàn ong bị lạc tổ. Tổ ong có nhiều hàng ô, bé tính số ô để ong về đúng nhà nhé!', rescued: 'Đàn ong về tổ và tặng cả đội mật ngọt!', gens: [times([6, 7]), share([6, 7]), tableWord([6, 7]), paintTable], pairs: tablePairs([6, 7]), cards: [
      { title: 'Thêm một lần nữa', body: 'Đã nhớ 6 × 5 = 30 thì 6 × 6 chỉ cần thêm một lần 6: 30 + 6 = 36.', pic: { k: 'grid', cols: 6, rows: 6, on: block(0, 0, 6, 5) } },
      { title: 'Tách 7 thành 5 và 2', body: 'Chưa nhớ 7 × 8 thì lấy 5 × 8 = 40 và 2 × 8 = 16, rồi cộng lại: 40 + 16 = 56.', trick: true, because: { body: 'Hình có 7 hàng, mỗi hàng 8 ô. 5 hàng cam là 40 ô, 2 hàng trắng là 16 ô. Cộng hai phần là đủ cả 7 hàng.', pic: { k: 'grid', cols: 8, rows: 7, on: block(0, 0, 8, 5) } }, pic: { k: 'model', rows: [{ name: '', parts: 1, part: '40', extra: '16' }], total: '56' } },
      { title: 'Chia thành từng nhóm', body: '42 quả bóng xếp vào các hộp, mỗi hộp 6 quả. 6 × 7 = 42 nên 42 : 6 = 7, được 7 hộp.', pic: { k: 'model', rows: [{ name: '', parts: 7, part: '6', text: '42' }] }, gen: 1 }] },
    { id: 'm4-table89', title: 'Bảng nhân 8 và 9', sub: '8 × 9 = ?', icon: 'octopus', story: 'Bạch tuộc 8 tay mắc vào lưới. Cam cần bé nhân nhanh để gỡ từng nút lưới!', rescued: 'Lưới gỡ xong, bạch tuộc vẫy đủ 8 tay chào bé!', gens: [times([8, 9]), share([8, 9]), tableWord([8, 9]), orderTable], pairs: tablePairs([8, 9]), cards: [
      { title: 'Đổi chỗ để dễ nhớ', body: 'Chưa nhớ 8 × 3 thì đổi chỗ thành 3 × 8 = 24. Vậy 8 × 3 cũng bằng 24.', trick: true, because: { body: 'Hai hình cam giống hệt nhau, chỉ xoay ngang hay dọc. 3 hàng 8 ô hay 8 hàng 3 ô thì vẫn là 24 ô ấy.', pic: { k: 'two', a: { k: 'grid', cols: 8, rows: 8, on: block(0, 0, 8, 3) }, b: { k: 'grid', cols: 8, rows: 8, on: block(0, 0, 3, 8) } } }, pic: { k: 'big', text: '8 × 3 = 3 × 8' } },
      { title: 'Kiểm tra bảng 9', body: 'Tính 9 × 4 = 36 xong, cộng hai chữ số: 3 + 6 = 9. Từ 9 × 2 đến 9 × 10, tích nào cũng như vậy, nên tổng khác 9 là đã tính sai.', trick: true, because: { body: 'Thêm 9 là thêm 1 chục rồi bớt 1 đơn vị. Từ 18 sang 27: số chục tăng 1, số đơn vị giảm 1, nên tổng hai chữ số vẫn là 9.', pic: { k: 'two', a: { k: 'blocks', n: 18 }, b: { k: 'blocks', n: 27 }, la: '18', lb: '27' } }, pic: { k: 'row', items: [{ text: '18' }, { text: '27' }, { text: '36' }, { text: '45' }, { text: '54' }] }, gen: 0 },
      { title: 'Chia cho 8', body: 'Muốn tính 56 : 8, bé hỏi: 8 nhân mấy bằng 56? 8 × 7 = 56 nên 56 : 8 = 7.', pic: { k: 'big', text: '8 × ? = 56' }, gen: 1 }] },
    { id: 'm4-remainder', title: 'Phép chia có dư', sub: '17 : 5 = 3 (dư 2)', icon: 'candy', story: 'Bim chia kẹo cho các chú cún nhỏ, nhưng có lúc còn thừa vài cái. Bé giúp Bim chia cho đều nhé!', rescued: 'Chú cún nào cũng có phần, kẹo thừa để dành cho bé!', gens: [remDiv, remOnly, remWord, remTake], pairs: (r) => Array.from({ length: 60 }, () => { const { d, q, s, n } = left(r, 2); return [`${n} : ${d}`, qr(q, s)] as [string, string]; }), cards: [
      { title: 'Chia rồi còn thừa', body: 'Có 14 cái kẹo, mỗi túi 4 cái. Được 3 túi đầy và thừa 2 cái. Ta viết 14 : 4 = 3 (dư 2).', pic: { k: 'things', sets: [{ icon: 'candy', n: 14 }], perRow: 4 } },
      { title: 'Số dư bé hơn số chia', body: 'Chia cho 4 mà còn dư thì chỉ có thể dư 1, 2 hoặc 3. Nếu thừa đến 4 cái thì đã đủ thêm một túi nữa rồi.', gen: 1, pic: { k: 'row', items: [{ icon: 'candy' }, { icon: 'candy' }, { icon: 'candy' }] } },
      { title: 'Thử lại phép chia', body: 'Muốn biết 17 : 5 = 3 (dư 2) đúng chưa, lấy 3 nhân 5 được 15, cộng 2 được 17. Ra đúng số bị chia, mà số dư 2 lại bé hơn 5, là phép chia đúng.', trick: true, because: { body: 'Chia là tách 17 cái thành 3 hàng 5 cái và 2 cái lẻ. Gộp 3 hàng và 2 cái lẻ lại thì phải đủ 17 cái như lúc đầu.', pic: { k: 'things', sets: [{ icon: 'candy', n: 17 }], perRow: 5 } }, pic: { k: 'model', rows: [{ name: '', parts: 3, part: '5', extra: '2' }], total: '17' }, gen: 0 }] }] },
  { name: 'Số lớn và tính toán', stations: [
    { id: 'm4-bignumbers', title: 'Số đến 100\u00a0000', sub: '45\u00a0321', icon: 'input-numbers', story: 'Mơ bay rất cao và phải đọc đúng độ cao trên màn hình. Bé đọc số lớn giúp Mơ nhé!', rescued: 'Mơ đã bay qua đám mây an toàn!', gens: [readBig, digitValue, rounding, orderBig], pairs: valuePairs((r) => { const [n, h] = [r.int(1, 9), r.int(1, 9)]; return r.yes() ? [`${f(n * 10000)} + ${f(h * 1000)}`, n * 10000 + h * 1000] : [`${f(n * 10000)} + ${h * 100}`, n * 10000 + h * 100]; }), cards: [
      { title: 'Năm hàng của một số', body: 'Số 45\u00a0321 gồm 4 chục nghìn, 5 nghìn, 3 trăm, 2 chục và 1 đơn vị. 10 chục nghìn là 100\u00a0000.', pic: { k: 'row', items: [{ text: '4' }, { text: '5' }, { text: '3' }, { text: '2' }, { text: '1' }] } },
      { title: 'So sánh từ bên trái', body: 'So sánh 52\u00a0900 và 53\u00a0100: chục nghìn đều là 5, đến hàng nghìn thì 2 bé hơn 3, nên 52\u00a0900 < 53\u00a0100.', pic: { k: 'big', text: '52\u00a0900 < 53\u00a0100' }, gen: 3 },
      { title: 'Làm tròn', body: 'Làm tròn 367 đến hàng chục: 367 gần 370 hơn 360 nên được 370. Chữ số bên phải từ 5 trở lên thì làm tròn lên.', pic: { k: 'line', from: 360, to: 370, step: 1, mark: 367 }, gen: 2 }] },
    { id: 'm4-addsub', title: 'Cộng trừ số lớn', sub: '4\u00a0285 + 1\u00a0372 = ?', icon: 'building-construction', story: 'Đậu xây cầu qua sông và cần tính số gạch thật chuẩn. Bé cộng trừ giúp Đậu nhé!', rescued: 'Cây cầu xây xong, cả làng qua sông!', gens: [addBig, subBig, mental, bigWord], pairs: valuePairs((r) => { const [a, b] = [r.int(2, 40), r.int(2, 40)]; return r.yes() ? [`${f(a * 1000)} + ${f(b * 1000)}`, (a + b) * 1000] : [`${f((a + b) * 1000)} − ${f(b * 1000)}`, a * 1000]; }), cards: [
      { title: 'Cộng có nhớ', body: 'Đặt thẳng hàng rồi cộng từ phải sang trái. Hàng chục: 8 + 7 = 15, viết 5, nhớ 1 sang hàng trăm.', pic: { k: 'column', a: 4285, b: 1372, op: '+', result: '5\u00a0657' } },
      { title: 'Trừ có nhớ', body: 'Hàng chục: 2 không trừ được 7, mượn 1 trăm thành 12 rồi lấy 12 − 7 = 5. Hàng trăm đã cho mượn nên bớt đi 1.', pic: { k: 'column', a: 6428, b: 2375, op: '−', result: '4\u00a0053' } },
      { title: 'Lấy cộng thử trừ', body: 'Tính 9\u00a0000 − 3\u00a0000 = 6\u00a0000. Thử lại: 6\u00a0000 + 3\u00a0000 = 9\u00a0000. Ra đúng số ban đầu là phép trừ đúng.', trick: true, because: { body: 'Từ 9\u00a0000 lùi 3\u00a0000 thì đến 6\u00a0000. Đứng ở 6\u00a0000 tiến lên đúng 3\u00a0000 thì phải về lại chỗ cũ là 9\u00a0000.', pic: { k: 'line', from: 0, to: 10000, step: 1000, hops: [[9000, 6000]] } }, pic: { k: 'model', rows: [{ name: '', parts: 1, part: '6\u00a0000', extra: '3\u00a0000' }], total: '9\u00a0000' }, gen: 2 }] },
    { id: 'm4-muldiv', title: 'Nhân chia số lớn', sub: '123 × 4 = ?', icon: 'package', story: 'Máy bay của Mơ chở hàng cứu trợ cho nhiều làng. Bé nhân và chia để làng nào cũng đủ quà!', rescued: 'Các làng đều nhận đủ hàng. Cảm ơn bé!', gens: [mulBig, divBig, convert, mulWord], pairs: valuePairs((r) => { const [a, k] = [r.int(11, 40), r.int(2, 5)]; return r.yes() ? [`${a} × ${k}`, a * k] : [`${a * k} : ${k}`, a]; }), cards: [
      { title: 'Nhân từng hàng', body: 'Tính 24 × 3: 4 × 3 = 12, viết 2 nhớ 1. 2 × 3 = 6, thêm 1 là 7. Vậy 24 × 3 = 72.', pic: { k: 'column', a: 24, b: 3, op: '×', result: '72' } },
      { title: 'Tách ra để chia', body: 'Tính 72 : 3: tách 72 thành 60 và 12. 60 : 3 = 20, 12 : 3 = 4. Cộng lại được 24.', trick: true, because: { body: 'Xếp 72 ô thành 3 hàng. 60 ô cam cho mỗi hàng 20 ô, 12 ô trắng cho mỗi hàng 4 ô nữa. Vậy mỗi hàng có 20 + 4 = 24 ô.', pic: { k: 'grid', cols: 24, rows: 3, on: block(0, 0, 20, 3) } }, pic: { k: 'model', rows: [{ name: '', parts: 1, part: '60', extra: '12' }], total: '72' } },
      { title: 'Đổi đơn vị', body: '1 cm bằng 10 mm. 1 km bằng 1\u00a0000 m, 1 kg bằng 1\u00a0000 g, 1 l bằng 1\u00a0000 ml. Đổi ra đơn vị nhỏ thì nhân.', pic: { k: 'scale', left: '1 kg', right: '1\u00a0000 g', tilt: 0 }, gen: 2 }] },
    { id: 'm4-expression', title: 'Biểu thức và dấu ngoặc', sub: '(5 + 3) × 4 = ?', icon: 'locked', story: 'Cánh cửa cứu hộ chỉ mở khi tính đúng thứ tự. Bé giúp Tia mở khóa nhé!', rescued: 'Cửa mở rồi, xe cứu hỏa lao đi!', gens: [chain, brackets, firstStep, wordExpr], pairs: valuePairs((r) => { const [a, b, c] = [r.int(2, 9), r.int(2, 9), r.int(2, 6)]; return r.yes() ? [`(${a} + ${b}) × ${c}`, (a + b) * c] : [`${a} + ${b} × ${c}`, a + b * c]; }), cards: [
      { title: 'Nhân chia trước', body: 'Không có ngoặc thì nhân chia trước, cộng trừ sau. 5 + 3 × 4: tính 3 × 4 = 12 trước, rồi 5 + 12 = 17.', pic: { k: 'big', text: '5 + 3 × 4' } },
      { title: 'Trong ngoặc trước', body: 'Có ngoặc thì tính trong ngoặc trước. (5 + 3) × 4: tính 5 + 3 = 8, rồi 8 × 4 = 32.', pic: { k: 'big', text: '(5 + 3) × 4' } },
      { title: 'Cùng loại thì từ trái sang', body: 'Chỉ có cộng trừ, hoặc chỉ có nhân chia, thì tính lần lượt từ trái sang phải: 20 − 8 + 5 = 12 + 5 = 17.', pic: { k: 'big', text: '20 − 8 + 5' }, gen: 0 }] }] },
  { name: 'Hình học', stations: [
    { id: 'm4-perimeter', title: 'Chu vi', sub: 'Đi một vòng quanh hình', icon: 'triangular-ruler', story: 'Đậu rào vườn cho cún con khỏi chạy lạc. Bé tính xem hàng rào dài bao nhiêu nhé!', rescued: 'Khu vườn an toàn, cún con chạy nhảy thoải mái!', gens: [around4, sumSides, fence, formula], cards: [
      { title: 'Chu vi là gì?', body: 'Chu vi là độ dài một vòng quanh hình. Tam giác có các cạnh 6 cm, 7 cm và 5 cm thì chu vi là 6 + 7 + 5 = 18 cm.', pic: flatPic(TRIANGLES.find((g) => g.s.join() === '5,7,6')!, 1), gen: 1 },
      { title: 'Hình chữ nhật', body: 'Có 2 cạnh dài và 2 cạnh ngắn, nên lấy dài cộng rộng rồi nhân 2: (6 + 4) × 2 = 20 cm.', pic: rect(6, 4, '6 cm', '4 cm'), gen: 0 },
      { title: 'Hình vuông', body: 'Có 4 cạnh dài bằng nhau, nên lấy một cạnh nhân 4: 5 × 4 = 20 cm.', pic: rect(5, 5, '5 cm'), gen: 0 }] },
    { id: 'm4-area', title: 'Diện tích', sub: 'Bao nhiêu cm²?', icon: 'artist-palette', story: 'Bức tường của trạm bị phai màu. Bé tính phần cần sơn để Tia pha đủ màu nhé!', rescued: 'Bức tường mới tinh, cả trạm sáng bừng!', gens: [countArea, squareArea, paintArea, twoBlocks], cards: [
      { title: 'Đếm ô vuông', body: 'Ô vuông cạnh 1 cm có diện tích 1 cm². Hình phủ kín 12 ô như thế thì có diện tích 12 cm².', pic: { k: 'grid', cols: 6, rows: 5, on: block(1, 1, 4, 3) } },
      { title: 'Hình chữ nhật', body: 'Có 3 hàng, mỗi hàng 5 ô, nên lấy dài nhân rộng: 5 × 3 = 15 cm².', pic: { k: 'grid', cols: 5, rows: 3, on: block(0, 0, 5, 3), w: '5 cm', h: '3 cm' }, gen: 0 },
      { title: 'Đừng nhầm với chu vi', body: 'Hình vuông cạnh 5 cm: đi quanh là chu vi: 5 × 4 = 20 cm. Phủ kín bên trong là diện tích: 5 × 5 = 25 cm².', pic: rect(5, 5, '5 cm'), gen: 1 }] },
    { id: 'm4-angles', title: 'Góc vuông và khối', sub: 'Đỉnh, cạnh, góc, mặt', icon: 'puzzle-piece', story: 'Mái nhà của cún bị lệch. Đậu cần bé tìm đúng góc vuông để dựng lại cho chắc!', rescued: 'Ngôi nhà đứng thẳng, không sợ gió nữa!', gens: [isRight, named, solids], cards: [
      { title: 'Góc vuông', body: 'Góc quyển vở là góc vuông. Đặt góc vuông của ê-ke vào: hai cạnh khớp đúng thì đó là góc vuông.', pic: { k: 'two', a: { k: 'angle', deg: 90 }, b: { k: 'angle', deg: 50 }, la: 'góc vuông', lb: 'góc không vuông' } },
      { title: 'Đỉnh và cạnh', body: 'Hình tam giác ABC có 3 đỉnh là A, B, C và 3 cạnh là AB, BC, CA. Hình tứ giác có 4 đỉnh, 4 cạnh.', pic: { k: 'fig', fig: { pts: [[70, 0], [170, 110], [0, 110]], names: ['A', 'B', 'C'] } } },
      { title: 'Khối 6 mặt', body: 'Khối lập phương và khối hộp chữ nhật đều có 6 mặt, 12 cạnh, 8 đỉnh. Mặt khối lập phương đều là hình vuông.', pic: { k: 'two', a: SOLIDS[0].pic, b: SOLIDS[1].pic, la: 'khối lập phương', lb: 'khối hộp chữ nhật' } }] },
    { id: 'm4-circle', title: 'Hình tròn, trung điểm', sub: 'Tâm, bán kính, đường kính', icon: 'bullseye', story: 'Cam ném phao tròn đúng vào giữa để cứu bạn rùa. Bé tìm tâm và điểm chính giữa giúp Cam nhé!', rescued: 'Phao rơi đúng chỗ, bạn rùa đã lên bờ!', gens: [radius, middleOf, parts, middleLine], cards: [
      { title: 'Tâm và bán kính', body: 'O là tâm hình tròn. Bán kính nối tâm với một điểm trên đường tròn. Mọi bán kính đều dài bằng nhau.', pic: { k: 'circle', r: '4 cm', o: true }, gen: 2 },
      { title: 'Đường kính', body: 'Đường kính đi qua tâm, gồm hai bán kính nối nhau, nên dài gấp đôi bán kính: 4 × 2 = 8 cm.', pic: { k: 'circle', d: '8 cm' }, gen: 0 },
      { title: 'Trung điểm', body: 'M nằm giữa A và B, hai phần AM và MB bằng nhau thì M là trung điểm của đoạn thẳng AB.', pic: seg(0.5, '5 cm', '5 cm'), gen: 1 }] }] },
  { name: 'Đo lường và giải toán', stations: [
    { id: 'm4-fraction', title: 'Một phần mấy', sub: '1/2, 1/3, 1/4', icon: 'pizza', story: 'Cả đội vừa về trạm và rất đói. Bé chia bánh thành các phần bằng nhau nhé!', rescued: 'Ai cũng có phần bằng nhau, vui quá!', gens: [naming, partOf, paintPart, partWord], pairs: (r) => Array.from({ length: 60 }, () => { const [d, q] = [r.int(2, 9), r.int(2, 9)]; return [`1/${d} của ${d * q}`, `${q}`] as [string, string]; }), cards: [
      { title: 'Một phần tư', body: 'Bánh chia thành 4 phần bằng nhau, lấy 1 phần. Ta viết 1/4 và đọc là một phần tư.', pic: { k: 'frac', n: 1, d: 4 } },
      { title: 'Phải chia bằng nhau', body: 'Thanh này có 3 phần bằng nhau, tô 1 phần là 1/3. Nếu các phần to nhỏ khác nhau thì không gọi là 1/3 được.', pic: { k: 'frac', n: 1, d: 3, style: 'bar' }, gen: 0 },
      { title: 'Tìm 1/3 của một số', body: 'Có 12 quả táo, 1/3 số táo là bao nhiêu? Chia đều thành 3 phần: 12 : 3 = 4 quả.', pic: { k: 'things', sets: [{ icon: 'red-apple', n: 12 }], perRow: 4 }, gen: 1 }] },
    { id: 'm4-time', title: 'Giờ, phút và tháng', sub: '8 giờ 25 phút', icon: 'alarm-clock', story: 'Chuyến tàu cứu hộ chạy đúng từng phút. Bé xem giờ để cả đội không lỡ tàu nhé!', rescued: 'Tàu chạy đúng giờ, cả đội lên đủ!', gens: [readClock, turnClock, passed, months], cards: [
      { title: 'Đọc số phút', body: 'Kim dài đi từ số này sang số kế tiếp là 5 phút. Kim dài chỉ số 5 là 5 × 5 = 25 phút. Đồng hồ chỉ 8 giờ 25 phút.', pic: { k: 'clock', h: 8, m: 25 } },
      { title: 'Dừng ở giờ tròn', body: 'Từ 7 giờ 45 phút đến 8 giờ 10 phút: đến 8 giờ là 15 phút, thêm 10 phút nữa. Tất cả 25 phút.', trick: true, because: { body: 'Đủ 60 phút là sang giờ mới, số phút đếm lại từ 0. Còn 60 − 45 = 15 phút mới hết giờ cũ, giờ mới đi được 10 phút: 15 + 10 = 25.', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '15 phút', extra: '10 phút' }], total: '25 phút' } }, pic: { k: 'two', a: { k: 'clock', h: 7, m: 45 }, b: { k: 'clock', h: 8, m: 10 }, la: '7 giờ 45 phút', lb: '8 giờ 10 phút' }, gen: 2 },
      { title: 'Tháng có bao nhiêu ngày', body: 'Các tháng 4, 6, 9, 11 có 30 ngày. Tháng 2 có 28 hoặc 29 ngày. Các tháng còn lại có 31 ngày.', pic: { k: 'icon', name: 'calendar' }, gen: 3 }] },
    { id: 'm4-money', title: 'Tiền Việt Nam', sub: 'Đến 100\u00a0000 đồng', icon: 'money-bag', story: 'Trạm mở cửa hàng gây quỹ mua thuốc cho cún ốm. Bé làm người bán hàng nhé!', rescued: 'Quỹ đã đủ, cún ốm được chữa khỏi!', gens: [pay, countNotes, change, price], cards: [
      { title: 'Đếm từ tờ lớn', body: '20\u00a0000 đồng, thêm 10\u00a0000 đồng là 30\u00a0000 đồng, thêm 5\u00a0000 đồng nữa là 35\u00a0000 đồng.', pic: { k: 'money', notes: [20000, 10000, 5000] }, gen: 1 },
      { title: 'Tiền trả lại', body: 'Món hàng giá 7\u00a0000 đồng, đưa 10\u00a0000 đồng. Tiền trả lại là 10\u00a0000 − 7\u00a0000 = 3\u00a0000 đồng.', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '7\u00a0000', extra: '?' }], total: '10\u00a0000' }, gen: 2 },
      { title: 'Tính theo nghìn', body: '4 quyển vở, mỗi quyển 8\u00a0000 đồng: tính 8 × 4 = 32 rồi viết thêm ba chữ số 0, được 32\u00a0000 đồng.', trick: true, because: { body: 'Mỗi ô là một tờ 1\u00a0000 đồng. Mỗi quyển vở là một hàng 8 tờ, 4 hàng có 32 tờ. 32 tờ một nghìn là 32\u00a0000 đồng.', pic: { k: 'grid', cols: 8, rows: 4, on: block(0, 0, 8, 4) } }, pic: { k: 'model', rows: [{ name: '', parts: 4, part: '8\u00a0000' }], total: '?' }, gen: 3 }] },
    { id: 'm4-words', title: 'Toán hai bước', sub: 'Gấp mấy lần?', icon: 'open-book', story: 'Bim nhận được những lá thư dài nhờ giúp đỡ. Bé đọc kỹ rồi giải từng bước cùng Bim nhé!', rescued: 'Mọi lá thư đều có lời giải!', gens: [twoSteps, scaleBy, howMany], cards: [
      { title: 'Làm từng bước', body: 'Bim có 8 quả táo, Mơ có nhiều hơn Bim 3 quả. Muốn biết cả hai, tìm số của Mơ trước: 8 + 3 = 11, rồi 8 + 11 = 19.', pic: { k: 'model', rows: [{ name: 'Bim', parts: 1, part: '8' }, { name: 'Mơ', parts: 1, extra: '3' }], total: '?' } },
      { title: 'Gấp lên, giảm đi', body: 'Gấp 5 lên 3 lần: 5 × 3 = 15. Giảm 15 đi 3 lần: 15 : 3 = 5. Gấp thì nhân, giảm thì chia.', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '5' }, { name: '', parts: 3, part: '5', text: '15' }] } },
      { title: 'Gấp mấy lần?', body: '12 gấp mấy lần 4? Lấy số lớn chia số bé: 12 : 4 = 3 lần. Hỏi hơn bao nhiêu đơn vị thì mới làm phép trừ.', pic: { k: 'model', rows: [{ name: '', parts: 1, part: '4' }, { name: '', parts: 3, part: '4', text: '12' }] } }] }] },
  { name: 'Mẹo và thử thách', stations: [
    { id: 'm4-tricks', title: 'Mẹo nhân nhanh', sub: '9 × 14 = ?', icon: 'light-bulb', story: 'Bão sắp đến, Mơ phải tính thật nhanh. Bé học mẹo để nhanh hơn cả máy tính nhé!', rescued: 'Tính xong trước cả cơn bão. Giỏi quá!', gens: [nine, eleven, five, together], pairs: valuePairs((r) => { const k = r.int(3, 30); return r.pick<[string, number]>([[`9 × ${k}`, 9 * k], [`${k} × 11`, 11 * k], [`${2 * k} × 5`, 10 * k]]); }), cards: [
      { title: 'Nhân 9: lấy 10 bớt 1', body: 'Muốn nhân một số với 9, nhân số đó với 10 rồi trừ đi chính nó: 9 × 14 = 140 − 14 = 126.', trick: true, because: { body: 'Hình có 10 hàng, mỗi hàng 14 ô, là 140 ô. 9 lần 14 là 9 hàng cam thôi, nên phải bớt hàng trắng 14 ô: 140 − 14 = 126.', pic: { k: 'grid', cols: 14, rows: 10, on: block(0, 0, 14, 9) } }, pic: { k: 'big', text: '9 × 14 = 140 − 14' } },
      { title: 'Mười ngón tay và bảng 9', body: 'Tính 9 × 4: xòe 10 ngón, gập ngón thứ 4. Bên trái còn 3 ngón là 3 chục, bên phải có 6 ngón là 6 đơn vị: 36.', trick: true, because: { body: '4 khung 10 chấm là 40. 9 × 4 bớt đi 4 chấm xanh, nên còn 3 khung đầy và 6 chấm đỏ. Gập ngón thứ 4 cũng chia tay thành 3 và 6.', pic: { k: 'frame', n: 36, more: 4 } }, pic: { k: 'row', items: [{ text: '1' }, { text: '2' }, { text: '3' }, { text: 'gập' }, { text: '5' }, { text: '6' }, { text: '7' }, { text: '8' }, { text: '9' }, { text: '10' }] }, gen: 0 },
      { title: 'Nhân 11: lấy 10 thêm 1', body: 'Muốn nhân một số với 11, nhân số đó với 10 rồi cộng thêm chính nó: 23 × 11 = 230 + 23 = 253.', trick: true, because: { body: '10 hàng cam, mỗi hàng 23 ô, là 230 ô. 11 lần 23 thì có thêm một hàng trắng 23 ô nữa: 230 + 23 = 253.', pic: { k: 'grid', cols: 23, rows: 11, on: block(0, 0, 23, 10) } }, pic: { k: 'big', text: '23 × 11 = 230 + 23' }, gen: 1 },
      { title: 'Nhân 5: lấy 10 chia đôi', body: 'Muốn nhân một số với 5, nhân số đó với 10 rồi chia đôi: 24 × 5 = 240 : 2 = 120.', trick: true, because: { body: '10 hàng, mỗi hàng 24 ô, là 240 ô. 5 hàng cam đúng bằng 5 hàng trắng, nên 5 hàng là một nửa của 240, bằng 120.', pic: { k: 'grid', cols: 24, rows: 10, on: block(0, 0, 24, 5) } }, pic: { k: 'big', text: '24 × 5 = 240 : 2' }, gen: 2 },
      { title: 'Gom cho đủ 10 lần', body: '6 × 7 + 4 × 7 là 10 lần 7, bằng 70. 2 × 7 × 5 thì nhân 2 × 5 = 10 trước, rồi 10 × 7 = 70.', trick: true, because: { body: 'Mỗi hàng 7 ô. 6 hàng cam và 4 hàng trắng đúng là 10 hàng. Còn khi chỉ có phép nhân, đổi chỗ các thừa số thì tích không đổi.', pic: { k: 'grid', cols: 7, rows: 10, on: block(0, 0, 7, 6) } }, pic: { k: 'big', text: '6 × 7 + 4 × 7 = 10 × 7' }, gen: 3 }] },
    { id: 'm4-findx', title: 'Tìm số bí ẩn', sub: '? × 3 + 5 = 26', icon: 'magnifying-glass-tilted-left', story: 'Kẻ trộm xương đã xóa mất vài con số. Bim cần bé làm thám tử tìm lại!', rescued: 'Thám tử nhí đã tìm ra mọi con số!', gens: [findAdd, findMul, secret], pairs: (r) => r.mix(range(3, 30)).slice(0, 12).map((x) => { const [k, c] = [r.int(2, 6), r.int(5, 40)]; return [r.pick([`? × ${k} = ${x * k}`, `? + ${c} = ${x + c}`, `${x + c} − ? = ${c}`]), `${x}`] as [string, string]; }), cards: [
      { title: 'Cộng và trừ', body: 'Tìm số hạng thì lấy tổng trừ số hạng kia: 20 − 8 = 12. Tìm số bị trừ thì lấy hiệu cộng số trừ. Tìm số trừ thì lấy số bị trừ trừ đi hiệu.', pic: { k: 'scale', left: '? + 8', right: '20', tilt: 0 } },
      { title: 'Nhân và chia', body: 'Tìm thừa số thì lấy tích chia cho thừa số kia: 28 : 4 = 7. Tìm số bị chia thì lấy thương nhân số chia. Tìm số chia thì lấy số bị chia chia cho thương.', pic: { k: 'model', rows: [{ name: '', parts: 4, part: '?', text: '28' }] } },
      { title: 'Đi ngược từ cuối', body: 'Một số nhân 3 rồi cộng 5 được 26. Đi ngược lại: 26 − 5 = 21, rồi 21 : 3 = 7. Số đó là 7.', trick: true, because: { body: 'Thanh dài 26 gồm 3 phần bằng nhau và 5 thêm vào sau cùng. Cất 5 đi thì còn đúng 3 phần là 21, nên mỗi phần là 7.', pic: { k: 'model', rows: [{ name: '', parts: 3, part: '?', extra: '5', text: '26' }] } }, pic: { k: 'big', text: '? × 3 + 5 = 26' }, gen: 2 }] },
    { id: 'm4-roman', title: 'Dãy số và số La Mã', sub: 'IX, X, XI, ?', icon: 'classical-building', story: 'Bơ tìm thấy một tòa tháp cổ khắc số La Mã và dãy số lạ. Bé giải mã giúp Bơ nhé!', rescued: 'Cửa tháp mở ra, kho báu là một núi xương!', gens: [nextOne, readRoman, writeRoman, orderRoman], pairs: (r) => r.mix(range(1, 20)).map((n) => [ROMAN[n], `${n}`]), cards: [
      { title: 'Ba chữ cái làm số', body: 'I là 1, V là 5, X là 10. Chữ có giá trị bé đứng sau thì cộng thêm: 5 + 1 = 6 và 10 + 1 + 1 = 12.', pic: { k: 'row', items: [{ text: 'VI' }, { text: 'XII' }] }, gen: 1 },
      { title: 'Chữ bé hơn đứng trước thì trừ', body: 'Số 4 viết chữ I trước chữ V: 5 − 1 = 4. Số 9 viết chữ I trước chữ X: 10 − 1 = 9.', trick: true, because: { body: 'Viết bốn chữ I liền nhau rất dễ đếm nhầm. Số 4 đứng ngay trước 5, số 9 đứng ngay trước 10, nên lấy 5 và 10 lùi 1 thì viết gọn hơn.', pic: { k: 'line', from: 0, to: 10, step: 1, hops: [[5, 4], [10, 9]] } }, pic: { k: 'row', items: [{ text: 'IV' }, { text: 'IX' }, { text: 'XIX' }] }, gen: 2 },
      { title: 'Tìm quy luật', body: '3, 6, 12, 24: mỗi số gấp đôi số trước, số tiếp theo là 24 × 2 = 48. Hãy thử xem hơn mấy đơn vị, rồi gấp mấy lần.', pic: { k: 'row', items: [{ text: '3' }, { text: '6' }, { text: '12' }, { text: '24' }, '?'] }, gen: 0 }] },
    { id: 'm4-intervals', title: 'Trồng cây, cưa gỗ', sub: 'Mấy khoảng, mấy điểm?', icon: 'deciduous-tree', story: 'Bơ trồng cây dọc đường, Đậu cưa gỗ làm nhà. Bé đếm khéo kẻo thiếu một cây nhé!', rescued: 'Hàng cây thẳng tắp, không thừa không thiếu!', gens: [trees, cuts, stairs], cards: [
      { title: 'Cây nhiều hơn khoảng', body: 'Đường dài 20 m, cứ 5 m một cây, trồng cả hai đầu: có 20 : 5 = 4 khoảng, nên cần 4 + 1 = 5 cây.', trick: true, because: { body: 'Đi từ trái sang phải, sau mỗi khoảng gặp một cây: 4 khoảng gặp 4 cây. Cây đầu tiên không có khoảng nào đứng trước nên phải đếm thêm 1.', pic: { k: 'row', items: range(0, 8).map((i): Cell => (i % 2 ? { text: '5 m' } : { icon: 'deciduous-tree' })) } }, pic: { k: 'line', from: 0, to: 20, step: 5, hops: [[0, 5], [5, 10], [10, 15], [15, 20]] } },
      { title: 'Cưa ít hơn khúc', body: 'Muốn có 4 khúc gỗ thì chỉ cần cưa 4 − 1 = 3 lần.', trick: true, because: { body: 'Chưa cưa thì đã có sẵn 1 khúc. Mỗi lần cưa chỉ thêm 1 khúc: cưa 1 lần được 2 khúc, 2 lần được 3 khúc, 3 lần được 4 khúc.', pic: { k: 'two', a: wood(1), b: wood(2), la: 'chưa cưa', lb: 'cưa 1 lần' } }, pic: wood(4) },
      { title: 'Leo cầu thang', body: 'Từ tầng 1 lên tầng 4 chỉ leo 4 − 1 = 3 lần cầu thang, không phải 4 lần.', trick: true, because: { body: 'Đứng ở tầng 1 là chưa leo lần nào. Leo 1 lần đến tầng 2, 2 lần đến tầng 3, 3 lần đến tầng 4.', pic: { k: 'line', from: 1, to: 4, step: 1, hops: [[1, 2], [2, 3], [3, 4]] } }, pic: { k: 'fig', fig: { pts: [[0, 0], [150, 0], [150, 160], [0, 160]], lines: range(1, 4).map((i) => ({ a: [0, 160 - (i - 1) * 40] as P2, b: [150, 160 - (i - 1) * 40] as P2, text: `tầng ${i}`, at: [75, 140 - (i - 1) * 40] as P2 })) } } }] }] },
] };
