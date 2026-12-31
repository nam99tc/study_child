import type { CourseId } from '../content/types';
import { f, num, range } from './kit';
import type { Pic, Problem, Rand } from './types';

/** One line of the quick way, always with its reason, both about the numbers of this very problem. */
export interface Step { do: string; because: string }
export interface Task { ask: string; answer: number; pic?: Pic; /** The usual way, one small action per line. */ slow: string[]; fast: Step[]; slips?: number[] }
export interface Secret {
  id: string; course: CourseId; title: string; sub: string; icon: string;
  /** The whole trick in one breath. */
  rule: string;
  /** When it may be used, for tricks that fail on other numbers. */
  when?: string;
  /** Why it always works, shown with a picture. */
  why: { body: string; pic?: Pic };
  /** Shown in the race: numbers where the short cut is easy to see. */
  example: Task;
  make: (r: Rand) => Task;
}

const until = <T>(draw: () => T, ok: (x: T) => boolean): T => { let x = draw(); while (!ok(x)) x = draw(); return x; };
const digits = (n: number) => [...String(n)].reverse().map(Number);
const got = (n: number) => `Được ${f(n)}`;
const step = (what: string, because: string): Step => ({ do: what, because });

/* ---------- The usual way, written out the way it is done on paper ---------- */
const counted = (from: number, to: number) => (from <= to ? range(from, to) : range(to, from).reverse()).map(String);
function colAdd(a: number, b: number): string[] {
  const [x, y] = [digits(a), digits(b)]; const out: string[] = []; let keep = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const s = (x[i] ?? 0) + (y[i] ?? 0); const all = s + keep;
    out.push(`${x[i] ?? 0} + ${y[i] ?? 0} = ${s}${keep ? `; thêm ${keep} là ${all}` : ''}${all > 9 ? '; nhớ 1' : ''}`);
    keep = all > 9 ? 1 : 0;
  }
  return out;
}
function colSub(a: number, b: number): string[] {
  const [x, y] = [digits(a), digits(b)]; const out: string[] = []; let keep = 0;
  for (let i = 0; i < x.length; i++) {
    const take = (y[i] ?? 0) + keep; const from = x[i] < take ? x[i] + 10 : x[i];
    out.push(`${keep ? `${y[i] ?? 0} thêm 1 là ${take}; ` : ''}${from} − ${take} = ${from - take}${from > 9 ? '; nhớ 1' : ''}`);
    keep = from > 9 ? 1 : 0;
  }
  return out;
}
function colMul(a: number, b: number): string[] {
  const out: string[] = []; const parts: number[] = [];
  digits(b).forEach((q, place) => {
    if (!q) return;
    let keep = 0;
    for (const p of digits(a)) { const all = p * q + keep; out.push(`${p} × ${q} = ${p * q}${keep ? `; thêm ${keep} là ${all}` : ''}`); keep = Math.floor(all / 10); }
    parts.push(a * q * 10 ** place);
  });
  if (parts.length > 1) out.push(`${parts.map(f).join(' + ')} = ${f(a * b)}`);
  return out;
}
function longDiv(a: number, d: number): string[] {
  const out: string[] = []; let left = 0; let started = false;
  for (const c of String(a)) { left = left * 10 + Number(c); if (!started && left < d) continue; started = true; out.push(`${f(left)} : ${d} được ${Math.floor(left / d)}, dư ${left % d}`); left %= d; }
  return out;
}
const paper = (lines: string[], end: number) => ['Đặt tính thẳng cột', ...lines, got(end)];

/* ---------- Pictures ---------- */
type P = [number, number];
const fan = (n: number): Pic => { const [w, h] = [Math.max(170, n * 44), 130]; const top: P = [w / 2, 0]; return { k: 'fig', fig: { pts: [top, [w, h], [0, h]], lines: range(1, n - 1).map((i) => ({ a: top, b: [Math.round((i * w) / n), h] as P })) } }; };
const dotted = (n: number): Pic => ({ k: 'fig', fig: { size: 22, pts: range(0, n - 1).map((i): P => [i * 70, 0]).filter((_, i) => i === 0 || i === n - 1), lines: range(0, n - 1).flatMap((i) => [{ a: [i * 70, -9] as P, b: [i * 70, 9] as P }, { a: [i * 70, -26] as P, b: [i * 70, -26] as P, text: 'ABCDEFGH'[i], at: [i * 70, -26] as P }]) } });
const square = (w: number, h: number, cut: { a: P; b: P; dash?: boolean }[], sides: string[]): Pic => ({ k: 'fig', fig: { size: 27, pts: [[0, 0], [w, 0], [w, h], [0, h]], sides, lines: cut } });
const cells = (cols: number, rows: number, on: (x: number, y: number) => boolean = () => false): Pic => ({ k: 'grid', cols, rows, on: range(0, cols - 1).flatMap((x) => range(0, rows - 1).filter((y) => on(x, y)).map((y): [number, number] => [x, y])) });
const big = (text: string): Pic => ({ k: 'big', text });

/* ---------- One maker for each trick ---------- */
const see = (n: number): Task => ({ ask: 'Có mấy chấm tròn?', answer: n, pic: { k: 'frame', n }, slow: counted(1, n),
  fast: [step('Hàng trên là 5', 'hàng trên đầy thì luôn có 5 chấm, không cần đếm'), step(`5 + ${n - 5} = ${n}`, `hàng dưới có thêm ${n - 5} chấm`)] });
const empty = (n: number): Task => ({ ask: 'Có mấy chấm tròn?', answer: n, pic: { k: 'frame', n }, slow: counted(1, n),
  fast: [step(`Đếm ô trống: có ${10 - n} ô`, 'ô trống ít hơn chấm tròn nên đếm nhanh hơn'), step(`10 − ${10 - n} = ${n}`, 'khung đầy thì có 10 chấm')] });

const big1st = (a: number, b: number): Task => ({ ask: `${a} + ${b} = ?`, answer: a + b, slow: [`Có ${a}`, ...counted(a + 1, a + b)],
  fast: [step(`Đổi thành ${b} + ${a}`, 'đổi chỗ hai số thì kết quả vẫn như cũ'), step(`Đếm thêm từ ${b}: ${counted(b + 1, a + b).join(', ')}`, `chỉ cần đếm thêm ${a} số, không phải ${b} số`)] });
const twin = (n: number, flip = false): Task => ({ ask: flip ? `${n + 1} + ${n} = ?` : `${n} + ${n + 1} = ?`, answer: 2 * n + 1, slow: [`Có ${flip ? n + 1 : n}`, ...counted((flip ? n + 1 : n) + 1, 2 * n + 1)],
  fast: [step(`${n} + ${n} = ${2 * n}`, `${n + 1} là ${n} thêm 1, nên cộng hai số ${n} trước`), step(`${2 * n} + 1 = ${2 * n + 1}`, 'còn 1 chưa cộng thì cộng nốt')] });
const nine = (b: number): Task => ({ ask: `9 + ${b} = ?`, answer: 9 + b, slow: ['Có 9', ...counted(10, 9 + b)],
  fast: [step('9 + 1 = 10', `9 chỉ thiếu 1 là đủ 10, nên lấy 1 của ${b}`), step(`10 + ${b - 1} = ${9 + b}`, `${b} cho đi 1 nên còn ${b - 1}`)] });
const friends = (a: number, c: number): Task => ({ ask: `${a} + ${c} + ${10 - a} = ?`, answer: 10 + c, slow: [`Có ${a}`, ...counted(a + 1, a + c), ...counted(a + c + 1, 10 + c)],
  fast: [step(`${a} + ${10 - a} = 10`, `${a} và ${10 - a} là đôi bạn đủ 10, cộng số nào trước cũng được`), step(`10 + ${c} = ${10 + c}`, 'cộng với 10 thì chỉ cần ghép số vào')] });
const close = (a: number, d: number): Task => ({ ask: `${a} − ${a - d} = ?`, answer: d, slow: [`Có ${a}`, ...counted(a - 1, d)],
  fast: [step(`Đếm từ ${a - d} lên ${a}: ${counted(a - d + 1, a).join(', ')}`, 'phép trừ cũng là tìm khoảng cách giữa hai số'), step(`Đếm ${d} số nên kết quả là ${d}`, 'mỗi lần đếm là tiến thêm 1 đơn vị')] });

const give = (a: number, b: number): Task => { const k = 10 - (b % 10); return { ask: `${a} + ${b} = ?`, answer: a + b, slow: paper(colAdd(a, b), a + b), slips: [a + b - 10, a + b + k],
  fast: [step(`${a} − ${k} = ${a - k}`, `lấy ${k} của ${a} cho ${b} để thành ${b + k}`), step(`${a - k} + ${b + k} = ${a + b}`, `bên này bớt ${k}, bên kia thêm ${k} nên tổng không đổi`)] }; };
const shift = (a: number, b: number): Task => { const k = 10 - (b % 10); return { ask: `${a} − ${b} = ?`, answer: a - b, slow: paper(colSub(a, b), a - b), slips: [a - b + 10, a - b - k],
  fast: [step(`${a} + ${k} = ${a + k}; ${b} + ${k} = ${b + k}`, `cả hai số cùng thêm ${k} thì hiệu không đổi`), step(`${a + k} − ${b + k} = ${a - b}`, 'trừ số tròn chục thì không phải nhớ')] }; };
const from100 = (n: number): Task => { const [t, u] = [Math.floor(n / 10), n % 10]; return { ask: `100 − ${n} = ?`, answer: 100 - n, slow: paper(colSub(100, n), 100 - n), slips: [110 - n, 90 - n],
  fast: [step(`Hàng chục: 9 − ${t} = ${9 - t}`, '100 là 9 chục và 10 đơn vị, nên hàng chục lấy 9 mà trừ'), step(`Hàng đơn vị: 10 − ${u} = ${10 - u}. Được ${100 - n}`, 'hàng đơn vị có đủ 10 nên không phải nhớ')] }; };
const fives = (n: number): Task => ({ ask: `5 × ${n} = ?`, answer: 5 * n, slow: range(1, n).map((i) => String(5 * i)), slips: [5 * n + 5, 5 * n - 5],
  fast: [step(`${n} : 2 = ${n / 2}`, `hai số 5 ghép lại là 10, nên ${n} số 5 ghép được ${n / 2} đôi`), step(`${n / 2} chục là ${5 * n}`, 'mỗi đôi là 1 chục')] });
const segments = (n: number): Task => { const s = (n * (n - 1)) / 2; return { ask: 'Hình vẽ có tất cả bao nhiêu đoạn thẳng?', answer: s, pic: dotted(n), slow: range(0, n - 2).flatMap((i) => range(i + 1, n - 1).map((j) => `Đoạn ${'ABCDEFGH'[i]}${'ABCDEFGH'[j]}`)), slips: [n - 1, n, s - 1],
  fast: [step(`Có ${n} điểm, bớt 1 còn ${n - 1}`, `từ điểm A nối được tới ${n - 1} điểm kia`), step(`${range(1, n - 1).reverse().join(' + ')} = ${s}`, 'điểm sau nối thêm được ít hơn điểm trước 1 đoạn, đoạn cũ đã đếm rồi')] }; };

const nines = (n: number): Task => ({ ask: `9 × ${n} = ?`, answer: 9 * n, slow: range(1, n).map((i) => String(9 * i)), slips: [9 * n + 9, 9 * n - 9, 9 * n + 1],
  fast: [step(`Số chục: ${n} − 1 = ${n - 1}`, `10 lần ${n} là ${n} chục, bớt đi ${n} thì còn ${n - 1} chục và lẻ một ít`), step(`Số đơn vị: 10 − ${n} = ${10 - n}. Được ${9 * n}`, `lấy ${n} từ 1 chục ra thì chục đó còn ${10 - n}`)] });
const eleven = (n: number): Task => { const [t, u] = [Math.floor(n / 10), n % 10]; return { ask: `${n} × 11 = ?`, answer: n * 11, slow: [`${n} × 10 = ${n * 10}`, 'Đặt tính thẳng cột', ...colAdd(n * 10, n), got(n * 11)], slips: [n * 10, n * 11 + 10, n * 11 - 10],
  fast: [step(`${t} + ${u} = ${t + u}`, `${n} × 11 là ${n * 10} cộng ${n}, nên hàng chục là ${u} + ${t}`), step(`Viết ${t + u} vào giữa ${t} và ${u}: ${f(n * 11)}`, `hàng trăm vẫn là ${t}, hàng đơn vị vẫn là ${u}`)] }; };
const times5 = (n: number): Task => ({ ask: `${n} × 5 = ?`, answer: n * 5, slow: paper(colMul(n, 5), n * 5), slips: [n * 10, n * 5 + 10, n * 5 - 10],
  fast: [step(`${n} : 2 = ${n / 2}`, `5 là một nửa của 10, nên lấy một nửa của ${n}`), step(`${n / 2} × 10 = ${f(n * 5)}`, 'nhân với 10 thì chỉ viết thêm một chữ số 0')] });
const over5 = (n: number): Task => ({ ask: `${n} : 5 = ?`, answer: n / 5, slow: paper(longDiv(n, 5), n / 5), slips: [n / 5 + 10, n / 5 - 1, n / 5 + 1],
  fast: [step(`${n} × 2 = ${n * 2}`, '5 gấp đôi là 10, số bị chia cũng gấp đôi thì thương không đổi'), step(`${n * 2} : 10 = ${n / 5}`, 'chia cho 10 thì chỉ bỏ đi một chữ số 0 ở cuối')] });
const mirror = (t: number, u: number): Task => { const [a, b] = [t * 10 + u, u * 10 + t]; return { ask: `${a} − ${b} = ?`, answer: a - b, slow: paper(colSub(a, b), a - b), slips: [a - b + 10, a - b - 1, (t - u) * 10],
  fast: [step(`${t} − ${u} = ${t - u}`, `số bé phải chuyển ${t - u} đơn vị lên hàng chục thì mới thành số lớn`), step(`${t - u} × 9 = ${a - b}`, 'mỗi đơn vị chuyển lên hàng chục thì thêm 10 và bớt 1, tức là hơn 9')] }; };
const from1000 = (n: number): Task => { const [u, t, h] = digits(n); return { ask: `${f(1000)} − ${n} = ?`, answer: 1000 - n, slow: paper(colSub(1000, n), 1000 - n), slips: [1100 - n, 1010 - n, 990 - n],
  fast: [step(`9 − ${h} = ${9 - h}; 9 − ${t} = ${9 - t}`, `${f(1000)} là 9 trăm, 9 chục và 10 đơn vị`), step(`10 − ${u} = ${10 - u}. Được ${1000 - n}`, 'hàng đơn vị lấy 10 mà trừ nên không phải nhớ')] }; };
const middle = (m: number, d: number): Task => { const list = range(-2, 2).map((i) => m + i * d); return { ask: `${list.join(' + ')} = ?`, answer: 5 * m, slow: [...list.slice(1).map((x, i) => { const s = list.slice(0, i + 1).reduce((a, b) => a + b, 0); return `${s} + ${x} = ${s + x}`; }), got(5 * m)], slips: [5 * m + 5, 5 * m - 5, 4 * m],
  fast: [step(`Số ở giữa là ${m}`, `${list[0]} và ${list[4]} bù cho nhau, ${list[1]} và ${list[3]} cũng bù cho nhau`), step(`${m} × 5 = ${5 * m}`, `bù xong thì cả 5 số đều bằng ${m}`)] }; };
const triangles = (n: number): Task => { const s = (n * (n + 1)) / 2; return { ask: 'Hình vẽ có tất cả bao nhiêu hình tam giác?', answer: s, pic: fan(n), slow: range(1, s).map((i) => `Hình thứ ${i}`), slips: [n, n + 1, s - 1],
  fast: [step(`Đáy chia ${n} phần: ${n} × ${n + 1} = ${n * (n + 1)}`, `có ${n + 1} vạch đi xuống từ đỉnh, mỗi vạch ghép được với ${n} vạch kia`), step(`${n * (n + 1)} : 2 = ${s}`, 'mỗi hình có 2 vạch nên bị đếm 2 lần')] }; };

const times25 = (n: number): Task => ({ ask: `${n} × 25 = ?`, answer: n * 25, slow: paper(colMul(n, 25), n * 25), slips: [n * 25 + 100, n * 25 - 100, n * 20],
  fast: [step(`${n} : 4 = ${n / 4}`, `4 lần 25 là 100, nên ${n} lần 25 ghép được ${n / 4} nhóm`), step(`${n / 4} × 100 = ${f(n * 25)}`, 'mỗi nhóm là 1 trăm')] });
const times99 = (n: number): Task => ({ ask: `${n} × 99 = ?`, answer: n * 99, slow: paper(colMul(n, 99), n * 99), slips: [n * 100, n * 99 + 10, n * 99 - 100],
  fast: [step(`${n} − 1 = ${n - 1}`, `${n} × 99 là ${n} trăm bớt ${n}, phải lấy ra 1 trăm nên còn ${n - 1} trăm`), step(`100 − ${n} = ${100 - n}. Viết liền: ${f(n * 99)}`, `1 trăm lấy ra bớt ${n} thì còn ${100 - n}`)] });
const shared = (k: number, x: number): Task => ({ ask: `${k} × ${x} + ${k} × ${100 - x} = ?`, answer: k * 100, slow: ['Đặt tính hai lần', ...colMul(k, x), ...colMul(k, 100 - x), `${f(k * x)} + ${f(k * (100 - x))} = ${f(k * 100)}`], slips: [k * 10, k * 100 + 100, k * 100 - 100],
  fast: [step(`${x} + ${100 - x} = 100`, `cả hai tích đều có ${k}, nên gom số lần lại`), step(`${k} × 100 = ${f(k * 100)}`, `${x} lần ${k} thêm ${100 - x} lần ${k} là 100 lần ${k}`)] });
const upTo = (n: number): Task => { const s = (n * (n + 1)) / 2; return { ask: `Tính tổng các số từ 1 đến ${n}.`, answer: s, slow: range(2, n).map((i) => `${((i - 1) * i) / 2} + ${i} = ${(i * (i + 1)) / 2}`), slips: [s + n, s - n, s + 1],
  fast: [step(`1 + ${n} = ${n + 1}; ${n} × ${n + 1} = ${n * (n + 1)}`, `viết dãy số thêm một lần theo chiều ngược lại, được ${n} cặp, cặp nào cũng là ${n + 1}`), step(`${n * (n + 1)} : 2 = ${s}`, 'đã cộng dãy số 2 lần nên phải chia 2')] }; };
const odds = (n: number): Task => { const list = range(1, n).map((i) => 2 * i - 1); return { ask: `${list.join(' + ')} = ?`, answer: n * n, slow: list.slice(1).map((x, i) => `${(i + 1) ** 2} + ${x} = ${(i + 2) ** 2}`), slips: [n * n + n, n * n - 1, n * n + 2],
  fast: [step(`Đếm được ${n} số lẻ`, 'mỗi số lẻ là một viền của hình vuông, nên chỉ cần biết có mấy viền'), step(`${n} × ${n} = ${n * n}`, `mỗi số lẻ là một viền, ${n} viền ghép thành hình vuông cạnh ${n}`)] }; };
const sum = (n: number) => (n * (n + 1)) / 2;
const boxes = (c: number, r: number): Task => { const s = sum(c) * sum(r); return { ask: 'Có bao nhiêu hình chữ nhật, tính cả hình vuông?', answer: s, pic: cells(c, r), slow: range(1, s).map((i) => `Hình thứ ${i}`), slips: [c * r, c * r + 1, sum(c) + sum(r)],
  fast: [step(`Ngang: ${range(1, c).join(' + ')} = ${sum(c)}`, `có ${c} đoạn dài 1 ô, dài thêm 1 ô thì bớt đi 1 chỗ đặt`), step(`Dọc: ${range(1, r).join(' + ')} = ${sum(r)}`, `có ${r} đoạn cao 1 ô, cao thêm 1 ô thì cũng bớt đi 1 chỗ đặt`), step(`${sum(c)} × ${sum(r)} = ${s}`, 'mỗi đoạn ngang ghép với mỗi đoạn dọc được một hình')] }; };
const hands = (n: number): Task => { const s = (n * (n - 1)) / 2; return { ask: `${n} bạn gặp nhau, hai bạn bất kì đều bắt tay nhau một lần. Có tất cả bao nhiêu cái bắt tay?`, answer: s, slow: range(1, s).map((i) => `Cái thứ ${i}`), slips: [n * (n - 1), n, s + n],
  fast: [step(`${n} × ${n - 1} = ${n * (n - 1)}`, `${n} bạn, mỗi bạn bắt tay ${n - 1} bạn kia`), step(`${n * (n - 1)} : 2 = ${s}`, 'một cái bắt tay có 2 bạn nên bị đếm 2 lần')] }; };
const square5 = (t: number): Task => { const n = t * 10 + 5; return { ask: `${n} × ${n} = ?`, answer: n * n, slow: paper(colMul(n, n), n * n), slips: [t * t * 100 + 25, n * n + 100, n * n - 100],
  fast: [step(`${t} × ${t + 1} = ${t * (t + 1)}`, `cắt dải rộng 5 ghép sang cạnh kia thì được hình ${t * 10} × ${t * 10 + 10}, tức là ${t * (t + 1)} trăm ô`), step(`Viết 25 vào sau ${t * (t + 1)}: ${f(n * n)}`, 'còn thừa một góc là 5 × 5 = 25')] }; };

const tens = (t: number, u: number): Task => { const [a, b, v] = [t * 10 + u, t * 10 + 10 - u, u * (10 - u)]; return { ask: `${a} × ${b} = ?`, answer: a * b, slow: paper(colMul(a, b), a * b), slips: [t * t * 100 + v, a * b + 100, a * b - 10],
  fast: [step(`${t} × ${t + 1} = ${t * (t + 1)}`, `cắt dải rộng ${u} ghép sang cạnh kia thì được hình ${t * 10} × ${t * 10 + 10}, tức là ${t * (t + 1)} trăm ô`), step(`${u} × ${10 - u} = ${v}. Viết ${v < 10 ? `0${v}` : v} vào sau ${t * (t + 1)}: ${f(a * b)}`, `còn thừa một góc là ${u} × ${10 - u}`)] }; };
const percent15 = (n: number): Task => ({ ask: `15% của ${f(n)} là bao nhiêu?`, answer: (n * 15) / 100, slow: ['Đặt tính thẳng cột', ...colMul(n, 15), `${f(n * 15)} : 100 = ${f((n * 15) / 100)}`], slips: [n / 10, n / 5, (n * 15) / 100 + 10],
  fast: [step(`10% là ${f(n / 10)}`, 'tìm 10% thì chỉ việc chia cho 10'), step(`5% là ${f(n / 20)}`, '5% là một nửa của 10%'), step(`${f(n / 10)} + ${f(n / 20)} = ${f((n * 15) / 100)}`, '15% gồm 10% và 5%')] });
const quarter = (n: number, over: boolean): Task => (over
  ? { ask: `${n} : 0,25 = ?`, answer: n * 4, slow: [`Đổi thành ${f(n * 100)} : 25`, ...longDiv(n * 100, 25), got(n * 4)], slips: [n / 4, n * 2, n * 4 + 4], fast: [step(`${n} × 4 = ${n * 4}`, 'mỗi đơn vị có 4 phần 0,25, giống như 1 cái bánh cắt làm 4')] }
  : { ask: `${n} × 0,25 = ?`, answer: n / 4, slow: [...paper(colMul(n, 25), n * 25), `Dời dấu phẩy 2 chữ số: ${f(n / 4)}`], slips: [n * 4, n / 2, n / 4 + 1], fast: [step(`${n} : 4 = ${n / 4}`, '0,25 là một phần tư, mà lấy một phần tư thì chia cho 4')] });
const rest9 = (n: number): Task => {
  const fast: Step[] = []; let left = n;
  while (left > 9) { const d = digits(left).reverse(); const s = d.reduce((a, b) => a + b, 0); fast.push(step(`${d.join(' + ')} = ${s}`, fast.length ? `${left} và ${f(n)} chia cho 9 có cùng số dư, nên lại cộng tiếp các chữ số` : '10, 100, 1\u00a0000 chia cho 9 đều dư 1, nên cộng các chữ số là cộng các phần dư')); left = s; }
  fast.push(left === 9 ? step('Được 9 nên dư 0', '9 chia hết cho 9') : step(`${left} bé hơn 9 nên dư ${left}`, 'số dư luôn bé hơn số chia'));
  return { ask: `${f(n)} chia cho 9 dư mấy?`, answer: n % 9, slow: ['Đặt tính chia', ...longDiv(n, 9), `Dư ${n % 9}`], slips: [(n + 1) % 9, (n + 3) % 9, (n + 7) % 9], fast };
};
const near100 = (a: number, b: number): Task => { const [x, y] = [100 - a, 100 - b]; const v = x * y; return { ask: `${a} × ${b} = ?`, answer: a * b, slow: paper(colMul(a, b), a * b), slips: [(a - y) * 100, a * b + 100, a * b - 10],
  fast: [step(`${a} − ${y} = ${a - y}`, `${b} kém 100 đúng ${y} đơn vị, nên ${a} trăm phải bớt ${y} lần ${a}, gần bằng ${y} trăm`), step(`${x} × ${y} = ${v}. Viết ${v < 10 ? `0${v}` : v} vào sau ${a - y}: ${f(a * b)}`, `${a} kém 100 đúng ${x} đơn vị, nên đã bớt thừa ${y} lần ${x}, phải bù lại`)] }; };
const two = (v: number) => (v < 10 ? `0${v}` : String(v));
const teens = (x: number, y: number): Task => { const [a, b, v] = [10 + x, 10 + y, x * y]; return { ask: `${a} × ${b} = ?`, answer: a * b, slow: paper(colMul(a, b), a * b), slips: [100 + v, (a + y) * 10, a * b + 10],
  fast: [step(`${a} + ${y} = ${a + y}, tức là ${a + y} chục`, `10 lần ${a} là ${a} chục, thêm ${y} lần 10 là ${y} chục nữa`), step(`${x} × ${y} = ${v}; ${(a + y) * 10} + ${v} = ${a * b}`, `${y} lần ${a} là ${y} lần 10 và ${y} lần ${x}, phần ${y} lần ${x} chưa tính`)] }; };
const twice = (n: number): Task => ({ ask: `${n} × 101 = ?`, answer: n * 101, slow: paper(colMul(n, 101), n * 101), slips: [n * 11, n * 110, n * 101 + 100],
  fast: [step(`Viết ${n} hai lần liền nhau: ${f(n * 101)}`, `100 lần ${n} là ${n} trăm, thêm 1 lần ${n} thì lấp vừa hai chữ số cuối`)] });
const around = (m: number, d: number): Task => { const [a, b] = [m - d, m + d]; return { ask: `${a} × ${b} = ?`, answer: a * b, slow: paper(colMul(a, b), a * b), slips: [m * m, m * m + d * d, a * b - 10],
  fast: [step(`${m} × ${m} = ${f(m * m)}`, `cắt dải rộng ${d} ghép sang cạnh kia thì gần được hình vuông cạnh ${m}`), step(`${f(m * m)} − ${d} × ${d} = ${f(a * b)}`, `hình vuông còn khuyết một góc là ${d} × ${d}`)] }; };
const swap = (p: number, n: 20 | 25 | 50): Task => { const k = 100 / n; return { ask: `${p}% của ${n} là bao nhiêu?`, answer: p / k, slow: ['Đặt tính thẳng cột', ...colMul(p, n), `${f(p * n)} : 100 = ${f(p / k)}`], slips: [p / k + 1, p / k + 10, p],
  fast: [step(`Đổi thành ${n}% của ${p}`, `cả hai đều bằng ${p} × ${n} : 100`), step(`${p} : ${k} = ${p / k}`, `${n}% là một phần ${k === 2 ? 'hai' : k === 4 ? 'tư' : 'năm'}`)] }; };
const over100 = (a: number, b: number): Task => { const [x, y] = [a - 100, b - 100]; const v = x * y; return { ask: `${a} × ${b} = ?`, answer: a * b, slow: paper(colMul(a, b), a * b), slips: [(a + y) * 100, a * b + 100, a * b + 10],
  fast: [step(`${a} + ${y} = ${a + y}`, `${b} lần ${a} là ${a} trăm, thêm ${y} lần ${a}, tức là thêm ${y} trăm và một ít`), step(`${x} × ${y} = ${v}. Viết ${two(v)} vào sau ${a + y}: ${f(a * b)}`, `một ít đó là ${y} lần ${x}`)] }; };
const twoSquares = (n: number): Task => ({ ask: `${n} × ${n} − ${n - 1} × ${n - 1} = ?`, answer: 2 * n - 1, slow: ['Đặt tính hai lần', ...colMul(n, n), ...colMul(n - 1, n - 1), `${f(n * n)} − ${f((n - 1) ** 2)} = ${2 * n - 1}`], slips: [1, 2 * n, 2 * n - 2],
  fast: [step(`${n} + ${n - 1} = ${2 * n - 1}`, `hình vuông cạnh ${n} chỉ hơn hình vuông cạnh ${n - 1} một viền, viền đó gồm ${n} ô và ${n - 1} ô`)] });

export const SECRETS: Secret[] = [
  { id: 'x1-see', course: 1, title: 'Nhìn là biết', sub: 'Hàng trên là 5', icon: 'eyes', rule: 'Hàng trên đầy là 5, bé chỉ nhìn hàng dưới.', why: { body: 'Hàng trên có 5 ô. Đầy hàng thì luôn là 5, lần nào cũng vậy, nên không cần đếm lại.', pic: { k: 'frame', n: 5 } }, example: see(7), make: (r) => see(r.int(6, 9)) },
  { id: 'x1-empty', course: 1, title: 'Đếm chỗ trống', sub: 'Khung đầy là 10', icon: 'magnifying-glass-tilted-left', rule: 'Gần đầy thì đếm ô trống, rồi lấy 10 bớt đi số ô trống.', why: { body: 'Khung đầy có 10 chấm. Trống 1 ô thì chỉ còn 9 chấm.', pic: { k: 'frame', n: 9 } }, example: empty(8), make: (r) => empty(r.int(6, 9)) },

  { id: 'x2-start', course: 2, title: 'Số lớn đứng trước', sub: '2 + 7', icon: 'person-running', rule: 'Đổi số lớn lên trước rồi chỉ đếm thêm số bé.', why: { body: 'Gộp 2 quả với 7 quả, hay 7 quả với 2 quả, thì vẫn là ngần ấy quả. Vì thế mình chọn cách đếm ít hơn.', pic: { k: 'two', a: { k: 'things', sets: [{ icon: 'red-apple', n: 2 }, { icon: 'red-apple', n: 7 }] }, b: { k: 'things', sets: [{ icon: 'red-apple', n: 7 }, { icon: 'red-apple', n: 2 }] }, la: '2 + 7', lb: '7 + 2' } }, example: big1st(2, 7), make: (r) => big1st(r.int(1, 3), r.int(5, 9)) },
  { id: 'x2-twin', course: 2, title: 'Cộng số sinh đôi', sub: '6 + 7', icon: 'baby', rule: 'Hai số liền nhau: lấy số bé cộng với chính nó rồi thêm 1.', why: { body: '7 là 6 thêm 1. Vậy 6 + 7 chính là 6 + 6 rồi thêm 1.', pic: { k: 'model', rows: [{ name: '6', parts: 6 }, { name: '7', parts: 7 }], diff: 'thêm 1' } }, example: twin(6), make: (r) => twin(r.int(3, 9), r.yes()) },
  { id: 'x2-nine', course: 2, title: 'Số 9 xin 1', sub: '9 + 6', icon: 'raised-hand', rule: 'Cộng với 9: số kia cho 9 một đơn vị để đủ 10.', why: { body: 'Khung có 9 chấm thì trống đúng 1 ô. Chuyển 1 chấm sang là đầy khung 10, số chấm tất cả không thay đổi.', pic: { k: 'frame', n: 9, more: 6 } }, example: nine(6), make: (r) => nine(r.int(3, 9)) },
  { id: 'x2-friends', course: 2, title: 'Đôi bạn đủ 10', sub: '7 + 5 + 3', icon: 'handshake', rule: 'Tìm hai số ghép lại được 10, cộng chúng trước.', why: { body: 'Cộng số nào trước thì kết quả vẫn vậy. Có 10 rồi thì cộng tiếp rất dễ.', pic: { k: 'frame', n: 7, more: 3 } }, example: friends(7, 5), make: (r) => friends(r.int(1, 9), r.int(2, 9)) },
  { id: 'x2-close', course: 2, title: 'Hai số ở gần nhau', sub: '13 − 11', icon: 'straight-ruler', rule: 'Hai số gần nhau thì đếm từ số bé lên số lớn.', why: { body: 'Từ 11 nhảy đến 13 chỉ mất 2 bước. Hai số cách nhau 2 bước thì trừ ra được 2.', pic: { k: 'line', from: 8, to: 16, step: 1, hops: [[11, 12], [12, 13]] } }, example: close(13, 2), make: (r) => close(r.int(11, 19), r.int(2, 4)) },

  { id: 'x3-give', course: 3, title: 'Cho để tròn chục', sub: '47 + 38', icon: 'wrapped-gift', rule: 'Số nào gần tròn chục thì lấy bớt ở số kia bù sang cho đủ.', why: { body: 'Chuyển 2 viên bi từ túi này sang túi kia thì số bi của cả hai túi vẫn như cũ. Vậy 47 + 38 bằng 45 + 40.', pic: big('47 + 38 = 45 + 40') }, example: give(47, 38), make: (r) => { const b = r.int(1, 5) * 10 + r.pick([8, 9]); return give(until(() => r.int(13, 59), (a) => (a % 10) + (b % 10) > 9), b); } },
  { id: 'x3-shift', course: 3, title: 'Cùng tiến một bước', sub: '72 − 38', icon: 'footprints', rule: 'Thêm vào hai số cùng một lượng, sao cho số trừ thành số tròn chục.', why: { body: 'Hai bạn cùng bước lên 2 bước thì vẫn đứng cách nhau như cũ. Vì thế 72 − 38 bằng 74 − 40.', pic: big('72 − 38 = 74 − 40') }, example: shift(72, 38), make: (r) => { const b = r.int(1, 5) * 10 + r.pick([8, 9]); return shift(until(() => r.int(31, 98), (a) => a % 10 < b % 10 && a > b + 10), b); } },
  { id: 'x3-hundred', course: 3, title: 'Lấy 100 mà trừ', sub: '100 − 37', icon: 'hundred-points', rule: 'Hàng chục lấy 9 trừ, hàng đơn vị lấy 10 trừ.', when: 'Số trừ có hai chữ số và chữ số cuối khác 0.', why: { body: 'Đổi 100 thành 9 chục và 10 đơn vị. Lúc này hàng nào cũng đủ để trừ, không phải nhớ nữa.', pic: big('100 = 90 + 10') }, example: from100(37), make: (r) => from100(until(() => r.int(12, 88), (n) => n % 10 > 0)) },
  { id: 'x3-five', course: 3, title: 'Nhân 5 bằng chia đôi', sub: '5 × 8', icon: 'hand-with-fingers-splayed', rule: 'Nhân với 5: lấy một nửa của số kia, rồi đổi ra chục.', when: 'Số kia có chữ số cuối là 0, 2, 4, 6 hoặc 8.', why: { body: 'Hai bàn tay là 10 ngón. 8 bàn tay ghép được 4 đôi, vậy là 4 chục ngón.', pic: { k: 'groups', icon: 'hand-with-fingers-splayed', groups: 4, each: 2 } }, example: fives(8), make: (r) => fives(2 * r.int(4, 10)) },
  { id: 'x3-segments', course: 3, title: 'Đếm đoạn thẳng siêu tốc', sub: '3 + 2 + 1', icon: 'pencil', rule: 'Lấy số điểm bớt 1, rồi cộng lùi dần về 1.', why: { body: 'Có 4 điểm. Từ A nối được 3 đoạn, từ B thêm 2 đoạn, từ C thêm 1 đoạn. Từ D thì hết vì đã đếm cả rồi. Vậy có 3 + 2 + 1 = 6 đoạn.', pic: dotted(4) }, example: segments(4), make: (r) => segments(r.int(3, 7)) },

  { id: 'x4-nine', course: 4, title: 'Bảng 9 trong nháy mắt', sub: '9 × 7', icon: 'magic-wand', rule: 'Số chục là số nhân với 9 bớt đi 1, số đơn vị là phần số đó còn thiếu để đủ 10.', when: 'Nhân 9 với các số từ 1 đến 10.', why: { body: '10 lần 7 là 7 chục, 9 lần thì phải bớt đi 7. Mở 1 chục ra để bớt: còn 6 chục, và 10 − 7 = 3 đơn vị. Vậy được 63.', pic: big('70 − 7 = 60 + 3') }, example: nines(7), make: (r) => nines(r.int(3, 9)) },
  { id: 'x4-eleven', course: 4, title: 'Nhân 11: cộng vào giữa', sub: '34 × 11', icon: 'sandwich', rule: 'Cộng hai chữ số rồi viết tổng vào giữa.', when: 'Tổng hai chữ số bé hơn 10.', why: { body: '34 × 11 là 340 + 34. Cộng thẳng cột: hàng trăm là 3, hàng chục là 4 + 3 = 7, hàng đơn vị là 4.', pic: { k: 'column', a: 340, b: 34, op: '+', result: '374' } }, example: eleven(34), make: (r) => { const t = r.int(1, 8); return eleven(t * 10 + r.int(1, 9 - t)); } },
  { id: 'x4-five', course: 4, title: 'Nhân số to với 5', sub: '48 × 5', icon: 'flexed-biceps', rule: 'Chia đôi rồi viết thêm một chữ số 0 vào bên phải.', when: 'Số kia có chữ số cuối là 0, 2, 4, 6 hoặc 8.', why: { body: '10 lần 48 là 480. 5 lần chỉ bằng một nửa, nên chia đôi trước rồi nhân 10 sau cũng được như nhau.', pic: { k: 'model', rows: [{ name: '10 lần', parts: 2, part: '240' }, { name: '5 lần', parts: 1, part: '240' }] } }, example: times5(48), make: (r) => times5(2 * r.int(12, 49)) },
  { id: 'x4-over5', course: 4, title: 'Chia 5: gấp đôi lên', sub: '130 : 5', icon: 'pizza', rule: 'Gấp đôi số bị chia rồi bỏ một chữ số 0 ở cuối.', when: 'Số bị chia có chữ số cuối là 0 hoặc 5.', why: { body: 'Số kẹo gấp đôi, số bạn cũng gấp đôi, thì mỗi bạn vẫn được phần như cũ. Vì thế 130 : 5 bằng 260 : 10.', pic: big('130 : 5 = 260 : 10') }, example: over5(130), make: (r) => over5(5 * r.int(13, 90)) },
  { id: 'x4-mirror', course: 4, title: 'Hai số soi gương', sub: '73 − 37', icon: 'mirror', rule: 'Lấy hai chữ số trừ nhau rồi nhân 9.', when: 'Hai số có cùng hai chữ số nhưng đổi chỗ cho nhau.', why: { body: '37 và 73 đổi chỗ hai chữ số cho nhau. Chuyển 1 đơn vị lên hàng chục thì thêm 10, bớt 1, tức là tăng 9. Chuyển 4 đơn vị thì tăng 4 × 9 = 36.', pic: big('73 − 37 = 4 × 9') }, example: mirror(7, 3), make: (r) => { const u = r.int(1, 7); return mirror(r.int(u + 1, 9), u); } },
  { id: 'x4-thousand', course: 4, title: 'Lấy 1 000 mà trừ', sub: '1 000 − 367', icon: 'money-bag', rule: 'Hàng trăm và hàng chục lấy 9 trừ, hàng đơn vị lấy 10 trừ.', when: 'Số trừ có ba chữ số và chữ số cuối khác 0.', why: { body: `Đổi ${f(1000)} thành 9 trăm, 9 chục và 10 đơn vị. Hàng nào cũng đủ để trừ nên không phải nhớ lần nào. Mẹo này rất tiện khi tính tiền trả lại.`, pic: big(`${f(1000)} = 990 + 10`) }, example: from1000(367), make: (r) => from1000(until(() => r.int(112, 888), (n) => n % 10 > 0)) },
  { id: 'x4-middle', course: 4, title: 'Số ở giữa làm hết', sub: '18 + 19 + 20 + 21 + 22', icon: 'balance-scale', rule: 'Năm số cách đều: lấy số ở giữa nhân 5.', when: 'Hai số đứng cạnh nhau luôn hơn kém nhau cùng một số đơn vị.', why: { body: 'So với 20, 18 thiếu 2 thì 22 thừa 2, 19 thiếu 1 thì 21 thừa 1. Bù cho nhau, cả năm số đều bằng 20.', pic: big('18 + 22 = 20 + 20') }, example: middle(20, 1), make: (r) => { const d = r.pick([1, 2, 5, 10]); return middle(r.int(2 * d + 5, 60), d); } },
  { id: 'x4-triangles', course: 4, title: 'Đếm tam giác siêu tốc', sub: '4 × 5 : 2', icon: 'triangular-ruler', rule: 'Lấy số phần ở đáy nhân với số liền sau, rồi chia 2.', when: 'Vạch nào cũng đi từ đỉnh xuống đáy, không có vạch cắt ngang.', why: { body: 'Đáy chia 3 phần thì có 4 vạch từ đỉnh xuống, kể cả hai cạnh bên. Mỗi vạch ghép với 3 vạch kia được 3 tam giác: 4 × 3 = 12. Mỗi hình đếm 2 lần nên có 12 : 2 = 6 hình.', pic: fan(3) }, example: triangles(4), make: (r) => triangles(r.int(3, 9)) },

  { id: 'x5-25', course: 5, title: 'Nhân 25 thành trăm', sub: '36 × 25', icon: 'coin', rule: 'Chia cho 4 rồi nhân 100.', when: 'Số kia chia hết cho 4.', why: { body: '4 túi 25 viên bi là 100 viên. Có 36 túi thì gom được 36 : 4 = 9 nhóm, mỗi nhóm 100 viên, tức là 900 viên.', pic: big('4 × 25 = 100') }, example: times25(36), make: (r) => times25(4 * r.int(3, 24)) },
  { id: 'x5-99', course: 5, title: 'Nhân 99 viết liền', sub: '47 × 99', icon: 'high-voltage', rule: 'Viết số đó bớt 1, rồi viết tiếp phần thiếu để đủ 100.', when: 'Số kia không quá 100. Phần thiếu luôn viết đủ hai chữ số.', why: { body: `47 × 99 là ${f(4700)} − 47. Lấy 1 trăm ra để bớt thì còn 46 trăm, và 100 − 47 = 53. Viết liền được ${f(4653)}.`, pic: big(`${f(4700)} − 47 = ${f(4600)} + 53`) }, example: times99(47), make: (r) => times99(r.int(12, 89)) },
  { id: 'x5-shared', course: 5, title: 'Gom số lần', sub: '37 × 64 + 37 × 36', icon: 'basket', rule: 'Hai tích có chung một thừa số: cộng hai thừa số kia trước.', why: { body: 'Có 64 túi kẹo, thêm 36 túi nữa, túi nào cũng 37 cái. Gom lại là 100 túi, nên chỉ cần tính 37 × 100.', pic: big('64 + 36 = 100') }, example: shared(37, 64), make: (r) => shared(r.int(12, 98), r.int(12, 88)) },
  { id: 'x5-upto', course: 5, title: 'Cộng từ 1 đến số bất kì', sub: '1 + 2 + 3 + … + 10', icon: 'ladder', rule: 'Số cuối nhân với số liền sau, rồi chia 2.', when: 'Dãy bắt đầu từ 1 và không bỏ sót số nào.', why: { body: 'Xếp 1, 2, 3, 4 ô thành bậc thang. Ghép thêm một bậc thang y hệt thì được hình chữ nhật 4 × 5 = 20 ô. Một bậc thang là một nửa: 10 ô.', pic: cells(5, 4, (x, y) => x <= y) }, example: upTo(10), make: (r) => upTo(r.int(6, 40)) },
  { id: 'x5-odd', course: 5, title: 'Cộng các số lẻ', sub: '1 + 3 + 5 + 7', icon: 'framed-picture', rule: 'Đếm xem có bao nhiêu số lẻ, rồi nhân số đó với chính nó.', when: 'Dãy bắt đầu từ 1 và không bỏ sót số lẻ nào.', why: { body: 'Bắt đầu từ 1 ô. Thêm viền 3 ô được hình vuông cạnh 2. Thêm viền 5 ô được cạnh 3, thêm 7 ô được cạnh 4. Vậy 1 + 3 + 5 + 7 = 4 × 4.', pic: cells(4, 4, (x, y) => Math.max(x, y) % 2 === 0) }, example: odds(6), make: (r) => odds(r.int(4, 10)) },
  { id: 'x5-teens', course: 5, title: 'Nhân hai số mười mấy', sub: '13 × 14', icon: 'rocket', rule: 'Lấy số này cộng chữ số hàng đơn vị của số kia, đổi ra chục, rồi cộng tích hai chữ số hàng đơn vị.', when: 'Hai số đều từ 11 đến 19.', why: { body: 'Hình 13 × 14 gồm 13 chục ô, thêm một dải 10 × 4 là 4 chục ô, rồi thêm góc nhỏ 3 × 4 = 12 ô. Vậy là 170 + 12 = 182.', pic: square(140, 130, [{ a: [100, 0], b: [100, 130], dash: true }, { a: [100, 100], b: [140, 100], dash: true }], ['14', '13']) }, example: teens(3, 4), make: (r) => teens(r.int(1, 9), r.int(1, 9)) },
  { id: 'x5-twice', course: 5, title: 'Nhân 101: viết hai lần', sub: '47 × 101', icon: 'mirror', rule: 'Viết số đó hai lần liền nhau là xong.', when: 'Số kia có đúng hai chữ số.', why: { body: `100 lần 47 là ${f(4700)}, hai chữ số cuối đang là 0. Thêm 1 lần 47 thì vừa khít vào hai chỗ đó: ${f(4747)}.`, pic: big(`${f(4700)} + 47 = ${f(4747)}`) }, example: twice(47), make: (r) => twice(r.int(12, 98)) },
  { id: 'x5-around', course: 5, title: 'Hai bên số tròn chục', sub: '38 × 42', icon: 'balance-scale', rule: 'Lấy số tròn chục ở giữa nhân với chính nó, rồi trừ đi tích của phần lệch với chính nó.', when: 'Hai số cách đều một số tròn chục ở giữa.', why: { body: `Hình 38 × 42: cắt dải rộng 2 ghép sang cạnh kia thì được hình vuông cạnh 40, nhưng khuyết một góc 2 × 2. Vậy là ${f(1600)} − 4 = ${f(1596)}.`, pic: { k: 'two', a: square(168, 152, [{ a: [160, 0], b: [160, 152], dash: true }], ['42', '38']), b: square(160, 160, [{ a: [0, 152], b: [152, 152], dash: true }, { a: [152, 152], b: [152, 160], dash: true }], ['40', '40']), la: '38 × 42', lb: 'khuyết 2 × 2' } }, example: around(40, 2), make: (r) => around(10 * r.int(2, 9), r.int(1, 5)) },
  { id: 'x5-boxes', course: 5, title: 'Đếm hình chữ nhật siêu tốc', sub: '6 × 3', icon: 'window', rule: 'Cộng từ 1 đến số cột, cộng từ 1 đến số hàng, rồi nhân hai tổng.', why: { body: 'Chiều ngang 3 ô: có 3 đoạn dài 1 ô, 2 đoạn dài 2 ô, 1 đoạn dài 3 ô, tất cả 6 đoạn. Chiều dọc 2 ô có 3 đoạn. Mỗi đoạn ngang ghép với một đoạn dọc thành một hình, như hình tô màu.', pic: cells(3, 2, (x, y) => x < 2 && y === 0) }, example: boxes(3, 2), make: (r) => boxes(r.int(2, 5), r.int(2, 4)) },
  { id: 'x5-hands', course: 5, title: 'Đếm cái bắt tay', sub: '6 × 5 : 2', icon: 'handshake', rule: 'Số bạn nhân với số bạn bớt 1, rồi chia 2.', why: { body: 'Bim bắt tay Mơ thì cũng là Mơ bắt tay Bim. Đếm theo từng bạn thì cái nào cũng bị đếm 2 lần, nên phải chia 2. Đếm số trận đấu vòng tròn một lượt cũng làm như vậy.', pic: { k: 'icon', name: 'handshake' } }, example: hands(6), make: (r) => hands(r.int(4, 12)) },
  { id: 'x5-square5', course: 5, title: 'Số đuôi 5 nhân với chính nó', sub: '35 × 35', icon: 'star', rule: 'Số chục nhân với số liền sau, rồi viết 25 vào cuối.', why: { body: `Hình vuông cạnh 35: cắt dải rộng 5 ở dưới ghép sang bên phải thì được hình 30 × 40, còn thừa ô nhỏ 5 × 5. Vậy là ${f(1200)} + 25 = ${f(1225)}.`, pic: { k: 'two', a: square(140, 140, [{ a: [0, 120], b: [140, 120], dash: true }, { a: [120, 120], b: [120, 140], dash: true }], ['35', '35']), b: square(160, 120, [{ a: [140, 0], b: [140, 120], dash: true }], ['40', '30']), la: '35 × 35', lb: 'thừa 5 × 5' } }, example: square5(3), make: (r) => square5(r.int(1, 9)) },

  { id: 'x6-tens', course: 6, title: 'Cùng chục, đuôi đủ 10', sub: '42 × 48', icon: 'puzzle-piece', rule: 'Số chục nhân với số liền sau, rồi viết tích hai chữ số cuối vào sau, luôn đủ hai chữ số.', when: 'Hai số cùng chữ số hàng chục, hai chữ số cuối cộng lại đúng bằng 10.', why: { body: `Hình 42 × 48: cắt dải rộng 2 ở dưới ghép sang bên phải thì được hình 40 × 50, còn thừa ô nhỏ 2 × 8. Vậy là ${f(2000)} + 16 = ${f(2016)}.`, pic: { k: 'two', a: square(168, 146, [{ a: [0, 128], b: [168, 128], dash: true }, { a: [128, 128], b: [128, 146], dash: true }], ['48', '42']), b: square(186, 128, [{ a: [168, 0], b: [168, 128], dash: true }], ['50', '40']), la: '42 × 48', lb: 'thừa 2 × 8' } }, example: tens(4, 2), make: (r) => tens(r.int(1, 9), r.pick([1, 2, 3, 4, 6, 7, 8, 9])) },
  { id: 'x6-near100', course: 6, title: 'Hai số sát 100', sub: '97 × 96', icon: 'rocket', rule: 'Lấy số này trừ phần thiếu của số kia, rồi viết tích hai phần thiếu vào sau, luôn đủ hai chữ số.', when: 'Tích hai phần thiếu bé hơn 100.', why: { body: `97 × 96 là 97 trăm bớt 4 lần 97. Bớt hẳn 4 trăm thì còn 93 trăm, nhưng như thế là đã bớt thừa 4 lần 3. Bù lại 12 thì được ${f(9312)}.`, pic: big(`${f(9300)} + 12 = ${f(9312)}`) }, example: near100(97, 96), make: (r) => near100(r.int(91, 98), r.int(91, 98)) },
  { id: 'x6-swap', course: 6, title: 'Đổi chỗ phần trăm', sub: '16% của 25', icon: 'magic-wand', rule: 'Đổi chỗ hai số cho dễ tính: 16% của 25 cũng là 25% của 16.', when: 'Lúc nào cũng đúng. Tiện nhất khi số kia là 20, 25 hay 50.', why: { body: 'Tính phần trăm là nhân hai số rồi chia cho 100. Mà nhân thì đổi chỗ hai số vẫn ra kết quả như cũ.', pic: big('16 × 25 = 25 × 16') }, example: swap(16, 25), make: (r) => { const n = r.pick([20, 25, 50] as const); const k = 100 / n; return swap(until(() => k * r.int(Math.ceil(12 / k), Math.floor(96 / k)), (p) => ![20, 25, 50].includes(p)), n); } },
  { id: 'x6-over100', course: 6, title: 'Hai số vừa qua 100', sub: '104 × 107', icon: 'high-voltage', rule: 'Lấy số này cộng phần thừa của số kia, rồi viết tích hai phần thừa vào sau, luôn đủ hai chữ số.', when: 'Hai số đều từ 101 đến 109.', why: { body: `107 lần 104 là 104 trăm, thêm 7 lần 104. Mà 7 lần 104 là 7 trăm và 7 × 4 = 28. Vậy có 111 trăm và 28, tức là ${f(11128)}.`, pic: big(`${f(11100)} + 28 = ${f(11128)}`) }, example: over100(104, 107), make: (r) => over100(r.int(101, 109), r.int(101, 109)) },
  { id: 'x6-percent', course: 6, title: 'Tính 15% trong đầu', sub: '15% của 240', icon: 'shopping-bags', rule: 'Lấy 10%, cộng thêm một nửa của nó.', why: { body: '15% là 10% cộng 5%. Mà 5% đúng bằng một nửa của 10%. Cửa hàng giảm giá 15% thì mình tính ngay được số tiền được giảm.', pic: { k: 'model', rows: [{ name: '10%', parts: 2, part: '5%' }, { name: '15%', parts: 3, part: '5%' }] } }, example: percent15(240), make: (r) => percent15(20 * r.int(2, 60)) },
  { id: 'x6-quarter', course: 6, title: 'Bí mật số 0,25', sub: '48 × 0,25', icon: 'chocolate-bar', rule: 'Nhân 0,25 là chia 4. Chia 0,25 là nhân 4.', why: { body: '0,25 là một phần tư. Lấy một phần tư của một số thì chia số đó cho 4. Còn chia cho 0,25 là tìm xem có bao nhiêu phần tư. Mỗi đơn vị có 4 phần tư, nên nhân 4.', pic: { k: 'frac', n: 1, d: 4 } }, example: quarter(48, false), make: (r) => (r.yes() ? quarter(4 * r.int(3, 30), false) : quarter(r.int(3, 30), true)) },
  { id: 'x6-nine', course: 6, title: 'Tìm số dư khi chia 9', sub: '5 738 : 9 dư mấy?', icon: 'detective', rule: 'Cộng các chữ số cho đến khi còn một chữ số, đó là số dư. Nếu còn 9 thì dư 0.', why: { body: `10 là 9 thêm 1, 100 là 99 thêm 1, nên chia cho 9 đều dư 1. Vì thế 700 chia cho 9 thì dư 7. Cộng các chữ số chính là cộng các phần dư.`, pic: big('100 = 99 + 1') }, example: rest9(5738), make: (r) => rest9(r.int(1001, 9998)) },
  { id: 'x6-squares', course: 6, title: 'Hai hình vuông hơn kém', sub: '36 × 36 − 35 × 35', icon: 'framed-picture', rule: 'Hai số liền nhau, mỗi số nhân với chính nó rồi trừ nhau: chỉ cần cộng hai số đó.', when: 'Hai số liền nhau, hơn kém nhau 1 đơn vị.', why: { body: 'Hình vuông cạnh 5 hơn hình vuông cạnh 4 đúng phần viền màu cam. Viền có một cạnh 5 ô và một cạnh 4 ô, vậy hơn 5 + 4 = 9 ô.', pic: cells(5, 5, (x, y) => x === 4 || y === 4) }, example: twoSquares(36), make: (r) => twoSquares(r.int(13, 99)) },
];
export const secretsOf = (course: number) => SECRETS.filter((s) => s.course === course);

/** The quick way in one line, for the hint under a problem. */
export const shortWay = (t: Task) => `${t.fast.map((s) => s.do).join('. ')}.`;
export const problemOf = (r: Rand, t: Task): Problem => ({ ...num(r, t.ask, t.answer, shortWay(t), { pic: t.pic, slips: t.slips }), typed: true });
/** Different problems for the three tries after the lesson. */
export function triesOf(s: Secret, r: Rand, n = 3): Problem[] {
  const seen = new Set([s.example.ask + s.example.answer]); const out: Problem[] = [];
  for (let i = 0; out.length < n && i < 60; i++) { const t = s.make(r); if (seen.has(t.ask + t.answer)) continue; seen.add(t.ask + t.answer); out.push(problemOf(r, t)); }
  return out;
}
/** Three stars, by class: right answers in one minute (or out of eight for the youngest, who have no clock). */
export const GOALS: Record<number, [number, number, number]> = { 1: [4, 6, 8], 2: [5, 9, 13], 3: [4, 7, 10], 4: [4, 7, 10], 5: [4, 6, 9], 6: [4, 6, 9] };
export const starsOf = (course: number, best: number) => GOALS[course].filter((g) => best >= g).length;
