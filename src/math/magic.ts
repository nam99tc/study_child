import type { CourseId } from '../content/types';
import { f, near, num, range } from './kit';
import type { Problem, Rand } from './types';

/** A show the child can do for the family: what to say, what the crowd says back, and the secret way to the answer. */
export interface Magic {
  id: string; course: CourseId; title: string; sub: string; icon: string;
  /** What to get ready. */
  need: string;
  /** What the magician says, one line at a time. */
  script: string[];
  /** The number the crowd gives; without one the answer is always the same. */
  hear?: { ask: string; ok: (n: number) => boolean; no: string } | 'cards';
  /** What the magician announces. */
  reveal: (n: number) => string;
  /** What to do in the head, and why it can not fail. */
  secret: string; why: string;
  /** A turn as the magician. */
  make: (r: Rand) => Problem;
}

/** Card by card the numbers from 1 to 15 that need a 1, a 2, a 4 or an 8. */
export const CARDS = [1, 2, 4, 8].map((b) => range(1, 15).filter((n) => Math.floor(n / b) % 2 === 1));
const whole = (n: number) => Number.isInteger(n);
/** Smallest day of a 3 by 3 block: it must not leave its rows or the month. */
const DAYS = 31;

export const MAGIC: Magic[] = [
  { id: 'ao-dice', course: 1, title: 'Nhìn xuyên xúc xắc', sub: 'Đoán số ở mặt úp', icon: 'game-die', need: 'Một viên xúc xắc.',
    script: ['Bố mẹ tung xúc xắc đi ạ!', 'Con sẽ nhìn xuyên qua nó, đọc số ở mặt nằm dưới!'],
    hear: { ask: 'Mặt trên có mấy chấm?', ok: (n) => whole(n) && n >= 1 && n <= 6, no: 'Xúc xắc chỉ có từ 1 đến 6 chấm.' },
    reveal: (n) => `Mặt dưới có ${7 - n} chấm!`,
    secret: 'Lấy 7 bớt đi số chấm ở mặt trên.', why: 'Trên xúc xắc, hai mặt đối nhau cộng lại luôn bằng 7. Biết một mặt là biết mặt kia.',
    make: (r) => { const t = r.int(1, 6); return num(r, `Mặt trên có ${t} chấm. Mặt dưới có mấy chấm?`, 7 - t, `Hai mặt đối nhau cộng lại bằng 7. Vậy 7 − ${t} = ${7 - t}.`, { min: 1 }); } },
  { id: 'ao-three', course: 3, title: 'Lúc nào cũng ra 3', sub: 'Số bí mật biến mất', icon: 'magic-wand', need: 'Không cần gì cả, chỉ cần tính nhẩm.',
    script: ['Bố mẹ nghĩ một số từ 0 đến 7, đừng nói cho con biết!', 'Cộng thêm 5.', 'Gấp đôi lên.', 'Bớt đi 4.', 'Lấy một nửa.', 'Bớt đi số đã nghĩ lúc đầu.'],
    reveal: () => 'Kết quả là 3!',
    secret: 'Lúc nào cũng là 3. Muốn ra số khác thì đổi số cộng thêm lúc đầu.', why: 'Cộng 5, gấp đôi rồi lấy một nửa thì vẫn là thêm 5. Bớt 4 rồi lấy một nửa là bớt 2. Số đã nghĩ bị lấy đi, chỉ còn 5 − 2 = 3.',
    make: (r) => { const a = r.int(4, 12); const b = r.int(1, Math.min(4, a - 1)); return num(r, `Nghĩ một số, cộng ${a}, gấp đôi, bớt ${2 * b}, lấy một nửa, rồi bớt số đã nghĩ. Kết quả là mấy?`, a - b, `Bớt ${2 * b} rồi lấy một nửa là bớt ${b}. Vậy còn ${a} − ${b} = ${a - b}.`, { slips: [a, 3] }); } },
  { id: 'ao-cards', course: 3, title: 'Thẻ đọc ý nghĩ', sub: 'Bốn thẻ, một số bí mật', icon: 'joker', need: 'Bốn tấm thẻ, chép các số như trên màn hình.',
    script: ['Bố mẹ nghĩ một số từ 1 đến 15.', 'Số đó có ở những thẻ nào ạ?'],
    hear: 'cards', reveal: (n) => `Số bố mẹ nghĩ là ${n}!`,
    secret: 'Cộng các số đầu tiên trên những thẻ có số cần đoán.', why: 'Mỗi số từ 1 đến 15 ghép được từ 1, 2, 4, 8 theo đúng một cách, mỗi số dùng nhiều nhất một lần. Ví dụ 13 = 8 + 4 + 1 nên số 13 chỉ nằm ở ba thẻ bắt đầu bằng 8, 4 và 1.',
    make: (r) => { const n = r.pick([3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]); const on = [1, 2, 4, 8].filter((b) => Math.floor(n / b) % 2); return num(r, `Số bí mật nằm ở các thẻ bắt đầu bằng ${on.join(' và ')}. Đó là số mấy?`, n, `Cộng các số đầu thẻ: ${on.join(' + ')} = ${n}.`, { min: 1 }); } },
  { id: 'ao-candy', course: 4, title: 'Kẹo ở tay nào?', sub: 'Chẵn hay lẻ', icon: 'candy', need: 'Vài cái kẹo: một tay cầm số chẵn (2, 4, 6...), tay kia cầm số lẻ (1, 3, 5...).',
    script: ['Bố mẹ giấu kẹo: một tay số chẵn, một tay số lẻ, tay nào cũng có kẹo.', 'Lấy số kẹo tay phải nhân 2.', 'Lấy số kẹo tay trái nhân 3.', 'Cộng hai kết quả lại rồi nói cho con biết.'],
    hear: { ask: 'Tổng là bao nhiêu?', ok: (n) => whole(n) && n >= 7 && n <= 60, no: 'Mình làm lại từng bước nhé!' },
    reveal: (n) => (n % 2 ? 'Tay trái cầm số kẹo lẻ!' : 'Tay phải cầm số kẹo lẻ!'),
    secret: 'Tổng có chữ số cuối là 1, 3, 5, 7, 9 thì tay trái lẻ. Nếu không thì tay phải lẻ.', why: 'Số nào nhân 2 cũng ra số chẵn, nên tổng chẵn hay lẻ chỉ do tay trái. Nhân 3 thì số lẻ vẫn lẻ, số chẵn vẫn chẵn.',
    make: (r) => { const left = r.int(1, 9); const right = r.pick(range(1, 9).filter((x) => (x + left) % 2)); const n = 2 * right + 3 * left; const odd = n % 2 ? 'Tay trái' : 'Tay phải'; const even = n % 2 ? 'Tay phải' : 'Tay trái';
      return { ask: `Tổng là ${n}. Tay nào cầm số kẹo lẻ?`, answer: odd, options: [{ id: odd, text: odd }, { id: even, text: even }], why: `${n} là số ${n % 2 ? 'lẻ, nên tay trái cầm số lẻ' : 'chẵn, nên tay trái cầm số chẵn, tay phải cầm số lẻ'}.` }; } },
  { id: 'ao-two', course: 4, title: 'Đọc hai lần tung', sub: 'Một số nói hết hai số', icon: 'crescent-moon', need: 'Một viên xúc xắc, tung hai lần.',
    script: ['Bố mẹ tung xúc xắc hai lần, nhớ cả hai số, đừng cho con xem!', 'Lấy số thứ nhất nhân 2.', 'Cộng thêm 5.', 'Nhân với 5.', 'Cộng số thứ hai vào.'],
    hear: { ask: 'Kết quả là bao nhiêu?', ok: (n) => { const v = n - 25; const [a, b] = [Math.floor(v / 10), v % 10]; return whole(n) && a >= 1 && a <= 6 && b >= 1 && b <= 6; }, no: 'Mình làm lại từng bước nhé!' },
    reveal: (n) => `Lần đầu là ${Math.floor((n - 25) / 10)}, lần sau là ${(n - 25) % 10}!`,
    secret: 'Bớt đi 25. Hàng chục là lần tung đầu, hàng đơn vị là lần tung sau.', why: 'Nhân 2 rồi nhân 5 là nhân 10, nên số đầu nhảy lên hàng chục. Còn 5 được nhân 5 thành 25, mình bớt đi là xong.',
    make: (r) => { const [a, b] = [r.int(1, 6), r.int(1, 6)]; const n = 10 * a + b + 25; const text = (x: number, y: number) => `${x} rồi ${y}`; const wrong = [[b, a], [a, b % 6 + 1], [a % 6 + 1, b], [b % 6 + 1, a % 6 + 1]].map(([x, y]) => text(x, y)).filter((t) => t !== text(a, b));
      return { ask: `Kết quả là ${n}. Hai lần tung được mấy?`, answer: text(a, b), options: [text(a, b), ...[...new Set(wrong)].slice(0, 3)].map((t) => ({ id: t, text: t })), why: `${n} − 25 = ${n - 25}. Hàng chục là ${a}, hàng đơn vị là ${b}.` }; } },
  { id: 'ao-calendar', course: 5, title: 'Cộng nhanh ô lịch', sub: '9 ngày trong chớp mắt', icon: 'calendar', need: 'Một tờ lịch tháng.',
    script: ['Bố mẹ khoanh một ô vuông 3 × 3 trên tờ lịch, đủ 9 ngày.', 'Con chỉ cần biết ngày bé nhất, rồi con cộng cả 9 ngày nhanh hơn máy tính!'],
    hear: { ask: 'Ngày bé nhất là ngày mấy?', ok: (n) => whole(n) && n >= 1 && n + 16 <= DAYS, no: 'Ô vuông phải đủ 9 ngày trong cùng một tháng.' },
    reveal: (n) => `Tổng 9 ngày là ${(n + 8) * 9}!`,
    secret: 'Cộng 8 vào ngày bé nhất, rồi nhân với 9.', why: 'Ngày ở giữa hơn ngày bé nhất đúng 8 ngày: xuống một hàng là 7, sang một ô là 1. Các ngày còn lại bù trừ cho nhau, nên tổng bằng 9 lần ngày ở giữa.',
    make: (r) => { const n = r.int(1, 14); return num(r, `Ngày bé nhất là ${n}. Tổng 9 ngày là bao nhiêu?`, (n + 8) * 9, `Ngày ở giữa là ${n} + 8 = ${n + 8}. Tổng là ${n + 8} × 9 = ${(n + 8) * 9}.`, { slips: [n * 9, (n + 7) * 9, (n + 9) * 9] }); } },
  { id: 'ao-1089', course: 5, title: 'Số 1089 kì lạ', sub: 'Viết trước đáp án vào giấy', icon: 'envelope', need: 'Giấy, bút. Viết sẵn số 1089 rồi gấp lại.',
    script: ['Con đã viết sẵn đáp án vào tờ giấy này!', 'Bố mẹ viết một số có ba chữ số. Chữ số đầu và chữ số cuối hơn kém nhau từ 2 trở lên.', 'Viết ngược số đó lại (310 thành 013, tức là 13), rồi lấy số lớn trừ số nhỏ.', 'Viết ngược hiệu vừa tìm được.', 'Cộng hiệu đó với số viết ngược của nó.'],
    reveal: () => `Đáp án là ${f(1089)}! Mở giấy ra xem nào!`,
    secret: 'Đáp án luôn là 1 089, miễn là chữ số đầu và chữ số cuối hơn kém nhau từ 2 trở lên.', why: 'Đổi chỗ chữ số đầu và cuối nên hiệu luôn là 99 nhân với phần hơn kém: 198, 297, …, 891. Các số này đều có 9 ở giữa, đầu cộng cuối cũng bằng 9. Vì thế hiệu cộng số viết ngược là 900 + 180 + 9 = 1 089.'.replace(/1 089/g, f(1089)),
    make: (r) => { const a = r.int(3, 9); const c = r.int(0, a - 2) || 1; const b = r.int(0, 9); const [x, y] = [100 * a + 10 * b + c, 100 * c + 10 * b + a]; const d = x - y; const k = d / 99; return num(r, `Khán giả viết ${x}, viết ngược lại là ${y}. Hiệu của hai số là bao nhiêu?`, d, `Hiệu là 99 × ${a - c} = ${d}. Chữ số giữa là 9, chữ số đầu và cuối là ${k - 1} và ${10 - k}, cộng lại bằng 9.`, { slips: [d + 9, d - 9, d + 99] }); } },
  { id: 'ao-birthday', course: 6, title: 'Đoán ngày sinh', sub: 'Ngày và tháng trong một số', icon: 'birthday-cake', need: 'Máy tính bỏ túi hoặc giấy nháp cho khán giả.',
    script: ['Bố mẹ lấy tháng sinh nhân với 20.', 'Cộng thêm 3.', 'Nhân với 5.', 'Cộng ngày sinh vào.'],
    hear: { ask: 'Kết quả là bao nhiêu?', ok: (n) => { const v = n - 15; const [m, d] = [Math.floor(v / 100), v % 100]; return whole(n) && m >= 1 && m <= 12 && d >= 1 && d <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }, no: 'Mình làm lại từng bước nhé!' },
    reveal: (n) => `Sinh nhật là ngày ${(n - 15) % 100} tháng ${Math.floor((n - 15) / 100)}!`,
    secret: 'Bớt đi 15. Hai chữ số cuối là ngày, phần còn lại là tháng.', why: 'Nhân 20 rồi nhân 5 là nhân 100, nên tháng đứng ở hàng trăm, nhường hai chỗ cuối cho ngày. Còn 3 × 5 = 15 thừa ra nên phải bớt.',
    make: (r) => { const [d, m] = [r.int(1, 28), r.int(1, 12)]; const n = 100 * m + d + 15; const text = (x: number, y: number) => `ngày ${x} tháng ${y}`; const right = text(d, m);
      const wrong = [text(d + 3 > 28 ? d - 3 : d + 3, m), text(d, m % 12 + 1), ...near(r, d, [], 1).filter((x) => x <= 28).map((x) => text(x, m))].filter((t) => t !== right);
      return { ask: `Kết quả là ${f(n)}. Khán giả sinh ngày nào?`, answer: right, options: [right, ...[...new Set(wrong)].slice(0, 3)].map((t) => ({ id: t, text: t })), why: `${f(n)} − 15 = ${f(n - 15)}. Hai chữ số cuối là ngày ${d}, phần còn lại là tháng ${m}.` }; } },
];
/** The lines are for the child to say to the grown-ups; when the pup performs, it is talking to the child. */
export const toChild = (t: string) => t.replace(/Bố mẹ/g, 'Bé').replace(/bố mẹ/g, 'bé').replace(/(^|\s)Con(?=\s)/g, '$1Cún').replace(/(^|\s)con(?=[\s,!.])/g, '$1cún').replace(/ ạ(?=[!?])/g, '');
