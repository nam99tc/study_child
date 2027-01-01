import { arrow, rect, svg, text } from '../fig/base';
import { box, fa, fr, gcd, lcm, n, nums, opts, q, yesNo } from '../kit';
import type { Chapter, Rand } from '../types';

/** Two numbers without a common factor, both at least 2. */
const pair = (r: Rand, max = 9): [number, number] => { for (;;) { const [a, b] = [r.int(2, max), r.int(2, max)]; if (a !== b && gcd(a, b) === 1) return [a, b]; } };
const cross = svg(230, 130, 'Nhân chéo: tích hai số ở hai đầu mỗi đường chéo bằng nhau', text([40, 44], 'a', { size: 26 }), text([40, 100], 'b', { size: 26 }), text([190, 44], 'c', { size: 26 }), text([190, 100], 'd', { size: 26 }), rect(18, 60, 44, 1.5, 'f1'), rect(168, 60, 44, 1.5, 'f1'), text([115, 26], '=', { size: 22 }), arrow([60, 42], [168, 88], 'l2'), arrow([168, 42], [60, 88], 'l3'), text([115, 116], 'ad = bc', { cls: 't2', size: 18 }));
const parts = (names: string[], counts: number[], total: string) => { const w = 26; const W = Math.max(...counts) * w + 120; return svg(W, counts.length * 40 + 34, `Sơ đồ chia ${total} thành các phần bằng nhau`, ...counts.map((c, i) => text([10, 28 + i * 40], names[i], { at: 'start' }) + Array.from({ length: c }, (_, k) => rect(60 + k * w, 10 + i * 40, w, 26, `l1 p${2 + (i % 3)}`)).join('')), text([60, counts.length * 40 + 26], `Tổng: ${total}`, { at: 'start', cls: 't2' })); };

const chapter: Chapter = {
  id: 'T7.6', name: 'Tỉ lệ thức và đại lượng tỉ lệ', lessons: [
    {
      id: 'T7.6.01', title: 'Tỉ lệ thức', use: 'Tìm một số chưa biết khi hai tỉ số bằng nhau: tỉ lệ bản đồ, pha chế, phóng to ảnh.', need: ['T7.1.04'],
      formulas: [{ name: 'Tính chất cơ bản của tỉ lệ thức', tex: '\\frac{a}{b} = \\frac{c}{d} \\iff ad = bc', when: 'Khi $b \\ne 0$ và $d \\ne 0$.', keys: ['nhân chéo', 'tích chéo'] }],
      core: ['**Tỉ lệ thức** là đẳng thức của hai tỉ số: $\\frac{a}{b} = \\frac{c}{d}$, còn viết $a : b = c : d$.', { fig: cross }, 'Từ $ad = bc$ (bốn số đều khác 0) lập được bốn tỉ lệ thức:\n$\\frac{a}{b} = \\frac{c}{d}$;  $\\frac{a}{c} = \\frac{b}{d}$;  $\\frac{d}{b} = \\frac{c}{a}$;  $\\frac{d}{c} = \\frac{b}{a}$.', 'Tìm số chưa biết: lấy **tích hai số trên đường chéo đã đủ** chia cho số còn lại.'],
      why: ['Nhân cả hai vế của $\\frac{a}{b} = \\frac{c}{d}$ với $bd$: vế trái còn $ad$, vế phải còn $bc$. Vậy $ad = bc$.', 'Ngược lại, chia cả hai vế của $ad = bc$ cho $bd$ thì trở về tỉ lệ thức ban đầu. Đổi số chia sẽ được ba tỉ lệ thức kia.'],
      example: { ask: 'Tìm $x$ biết $\\frac{x}{6} = \\frac{-5}{4}$.', steps: ['Nhân chéo: $4x = 6 \\cdot (-5) = -30$.', 'Chia hai vế cho 4: $x = \\frac{-30}{4} = -7,5$.', 'Thử lại: $\\frac{-7,5}{6} = -1,25$ và $\\frac{-5}{4} = -1,25$. Đúng.'] },
      mistakes: ['Nhân hai số cùng hàng thay vì hai số chéo nhau.', 'Bỏ quên dấu âm khi nhân chéo.', 'Đổi chỗ các số tùy ý: từ $\\frac{a}{b} = \\frac{c}{d}$ không suy ra được $\\frac{a}{d} = \\frac{c}{b}$.'],
      kinds: [
        { id: 'T7.6.01a', name: 'Hai tỉ số có lập thành tỉ lệ thức không', lv: [1], gen: (r) => {
          const [a, b] = pair(r); const [k, m] = [r.int(2, 6), r.int(2, 6)]; const good = r.yes(); const [c, d] = good ? [a * m, b * m] : [a * m + r.pick([-1, 1]), b * m]; const [p, s] = [a * k, b * k];
          return { ask: `Hai tỉ số $${p} : ${s}$ và $${c} : ${d}$ có lập thành một tỉ lệ thức không?`, field: yesNo(good), steps: [`So sánh hai tích chéo: $${p} \\cdot ${d} = ${n(p * d)}$ và $${s} \\cdot ${c} = ${n(s * c)}$.`, p * d === s * c ? 'Hai tích bằng nhau nên lập được tỉ lệ thức.' : 'Hai tích khác nhau nên không lập được tỉ lệ thức.'] };
        } },
        { id: 'T7.6.01b', name: 'Tìm số chưa biết', lv: [2, 3], gen: (r, lv) => {
          if (lv === 2) {
            const [a, b] = pair(r); const k = r.int(2, 9) * r.pick([1, 1, -1]); const [c, d] = [a * k, b * k]; const spot = r.int(0, 3); const v = [a, b, c, d]; const s = v.map((x, i) => (i === spot ? 'x' : n(x)));
            const [p, w, o] = [[1, 2, 3], [0, 3, 2], [0, 3, 1], [1, 2, 0]][spot].map((i) => v[i]);
            return { ask: `Tìm $x$ biết $\\frac{${s[0]}}{${s[1]}} = \\frac{${s[2]}}{${s[3]}}$.`, field: box(v[spot], { label: '$x =$' }), steps: [`Nhân chéo: $${n(o)} \\cdot x = ${n(p)} \\cdot ${w < 0 ? `(${n(w)})` : n(w)} = ${n(p * w)}$.`, `Suy ra $x = ${n(p * w)} : ${o < 0 ? `(${n(o)})` : n(o)} = ${n(v[spot])}$.`], slips: { [`${-v[spot]}`]: 'Xem lại dấu của tích chéo.' } };
          }
          // (x + m)/a = c/d
          const [a, d] = pair(r); const [t, m] = [r.int(1, 6) * r.pick([1, -1]), r.int(1, 9) * r.pick([1, -1])]; const c = t * d; const x = a * t - m;
          return { ask: `Tìm $x$ biết $\\frac{x ${m < 0 ? '-' : '+'} ${Math.abs(m)}}{${a}} = \\frac{${c}}{${d}}$.`, field: box(x, { label: '$x =$' }), steps: [`Nhân chéo: $${d}(x ${m < 0 ? '-' : '+'} ${Math.abs(m)}) = ${a} \\cdot ${c < 0 ? `(${c})` : c} = ${a * c}$.`, `Chia cho ${d}: $x ${m < 0 ? '-' : '+'} ${Math.abs(m)} = ${a * t}$.`, `Vậy $x = ${a * t} ${m < 0 ? '+' : '-'} ${Math.abs(m)} = ${x}$.`], slips: { [`${a * t}`]: `Đây mới là $x ${m < 0 ? '-' : '+'} ${Math.abs(m)}$, chưa phải $x$.` } };
        } },
        { id: 'T7.6.01c', name: 'Lập tỉ lệ thức từ đẳng thức tích', lv: [2], gen: (r) => {
          const [a, d] = pair(r, 9); let [b, c] = pair(r, 9); while (a * d === b * c || new Set([a, b, c, d]).size < 4) [b, c] = pair(r, 9);
          const f = (x: string, y: string, z: string, t: string) => `$\\frac{${x}}{${y}} = \\frac{${z}}{${t}}$`;
          return { ask: `Biết $${a}x = ${b}y$ với $x, y \\ne 0$. Tỉ lệ thức nào đúng?`, field: opts(f('x', String(b), 'y', String(a)), f('x', String(a), 'y', String(b)), f('x', 'y', String(a), String(b)), f('x', String(b), String(a), 'y')), steps: [`Muốn $${a}x = ${b}y$ thì $x$ phải nằm chéo với ${a}, còn $y$ nằm chéo với ${b}.`, `Vậy $\\frac{x}{${b}} = \\frac{y}{${a}}$. Kiểm tra: nhân chéo được đúng $${a}x = ${b}y$.`] };
        } },
      ],
    },
    {
      id: 'T7.6.02', title: 'Dãy tỉ số bằng nhau', use: 'Chia một số tiền, một khối lượng theo tỉ lệ cho trước.', need: ['T7.6.01'],
      formulas: [{ name: 'Tính chất của dãy tỉ số bằng nhau', tex: '\\frac{a}{b} = \\frac{c}{d} = \\frac{a + c}{b + d} = \\frac{a - c}{b - d}', when: 'Khi các mẫu khác 0.', keys: ['dãy tỉ số', 'chia tỉ lệ'] }, { name: 'Dãy ba tỉ số', tex: '\\frac{x}{a} = \\frac{y}{b} = \\frac{z}{c} = \\frac{x + y + z}{a + b + c}', when: 'Khi các mẫu và tổng các mẫu khác 0.' }],
      core: ['Nói $x, y, z$ **tỉ lệ với** $a, b, c$ nghĩa là $\\frac{x}{a} = \\frac{y}{b} = \\frac{z}{c}$.', { fig: parts(['x', 'y', 'z'], [2, 3, 5], '10 phần') }, 'Đề cho **tổng** thì cộng các tử và cộng các mẫu; đề cho **hiệu** thì trừ theo cùng thứ tự.', 'Đề cho **tích** $xy$ thì không cộng hay trừ được. Đặt $\\frac{x}{a} = \\frac{y}{b} = k$, viết $x = ka$, $y = kb$, rồi thay vào tích để tìm $k$.'],
      why: ['Gọi giá trị chung là $k$: $a = kb$, $c = kd$. Khi đó $a + c = kb + kd = k(b + d)$, nên $\\frac{a + c}{b + d} = k$, đúng bằng hai tỉ số ban đầu. Phép trừ làm tương tự.'],
      example: { ask: 'Chia 200 quyển vở cho ba lớp theo tỉ lệ $2 : 3 : 5$. Mỗi lớp được bao nhiêu quyển?', fig: parts(['7A', '7B', '7C'], [2, 3, 5], '200 quyển'), steps: ['Gọi số vở của ba lớp là $x, y, z$: $\\frac{x}{2} = \\frac{y}{3} = \\frac{z}{5}$ và $x + y + z = 200$.', 'Dãy tỉ số bằng nhau: mỗi tỉ số bằng $\\frac{200}{2 + 3 + 5} = 20$.', '$x = 2 \\cdot 20 = 40$; $y = 3 \\cdot 20 = 60$; $z = 5 \\cdot 20 = 100$.', 'Thử lại: $40 + 60 + 100 = 200$.'] },
      mistakes: ['Dùng tính chất này cho tích: $\\frac{x}{2} = \\frac{y}{3}$ **không** suy ra được $\\frac{xy}{6}$ bằng các tỉ số đó.', 'Lấy tổng chia cho số lớp thay vì chia cho tổng số phần.', 'Trừ tử theo thứ tự này nhưng trừ mẫu theo thứ tự ngược lại.'],
      kinds: [
        { id: 'T7.6.02a', name: 'Tìm hai số biết tổng hoặc hiệu', lv: [2], gen: (r) => {
          const [a, b] = pair(r); const k = r.int(2, 12) * r.pick([1, 1, 1, -1]); const sum = r.yes() || a < b; const s = sum ? (a + b) * k : (a - b) * k; const sign = sum ? '+' : '-';
          return { ask: `Tìm $x, y$ biết $\\frac{x}{${a}} = \\frac{y}{${b}}$ và $x ${sign} y = ${s}$.`, field: { k: 'blanks', items: [{ label: '$x =$', answer: a * k }, { label: '$y =$', answer: b * k }] }, steps: [`Theo tính chất dãy tỉ số bằng nhau: $\\frac{x}{${a}} = \\frac{y}{${b}} = \\frac{x ${sign} y}{${a} ${sign} ${b}} = ${!sum && a - b === 1 ? '' : `\\frac{${s}}{${sum ? a + b : a - b}} = `}${k}$.`, `$x = ${a} \\cdot ${k < 0 ? `(${k})` : k} = ${a * k}$ và $y = ${b} \\cdot ${k < 0 ? `(${k})` : k} = ${b * k}$.`] };
        } },
        { id: 'T7.6.02b', name: 'Chia theo tỉ lệ', lv: [3], gen: (r) => {
          const [a, b, c] = r.mix([2, 3, 4, 5, 6, 7]).slice(0, 3); const [what, unit, k] = r.pick([['tiền thưởng', 'nghìn đồng', r.int(3, 20) * 10], ['giống', 'cây', r.int(4, 15)], ['gạo', 'kg', r.int(3, 25)]] as const); const t = (a + b + c) * k;
          return { ask: `Ba đội chia nhau $${n(t)}$ ${unit} ${what} theo tỉ lệ $${a} : ${b} : ${c}$. Mỗi đội được bao nhiêu ${unit}?`, field: { k: 'blanks', items: [a, b, c].map((x, i) => ({ label: `Đội ${i + 1}:`, answer: x * k, unit })) }, steps: [`Gọi phần của ba đội là $x, y, z$: $\\frac{x}{${a}} = \\frac{y}{${b}} = \\frac{z}{${c}} = \\frac{${n(t)}}{${a} + ${b} + ${c}} = \\frac{${n(t)}}{${a + b + c}} = ${k}$.`, `$x = ${a} \\cdot ${k} = ${n(a * k)}$; $y = ${b} \\cdot ${k} = ${n(b * k)}$; $z = ${c} \\cdot ${k} = ${n(c * k)}$.`] };
        } },
        { id: 'T7.6.02c', name: 'Biết tích của hai số', lv: [4], gen: (r) => {
          const [a, b] = pair(r, 7); const k = r.int(2, 6);
          return { ask: `Tìm hai số **dương** $x, y$ biết $\\frac{x}{${a}} = \\frac{y}{${b}}$ và $xy = ${a * b * k * k}$.`, field: { k: 'blanks', items: [{ label: '$x =$', answer: a * k }, { label: '$y =$', answer: b * k }] }, steps: [`Đề cho tích nên không cộng tử, cộng mẫu được. Đặt $\\frac{x}{${a}} = \\frac{y}{${b}} = k$ thì $x = ${a}k$, $y = ${b}k$.`, `$xy = ${a * b}k^2 = ${a * b * k * k}$ nên $k^2 = ${k * k}$. Vì $x, y$ dương nên $k = ${k}$.`, `$x = ${a * k}$, $y = ${b * k}$.`] };
        } },
        { id: 'T7.6.02d', name: 'Chứng minh từ một tỉ lệ thức', lv: [4], bank: [
          { lv: 4, ask: 'Cho $\\frac{a}{b} = \\frac{c}{d}$ (các mẫu đều khác 0). Sắp xếp các bước chứng minh $\\frac{a + b}{b} = \\frac{c + d}{d}$.', field: { k: 'order', items: ['Đặt $\\frac{a}{b} = \\frac{c}{d} = k$, suy ra $a = kb$ và $c = kd$.', 'Vế trái: $\\frac{a + b}{b} = \\frac{kb + b}{b} = k + 1$.', 'Vế phải: $\\frac{c + d}{d} = \\frac{kd + d}{d} = k + 1$.', 'Hai vế cùng bằng $k + 1$ nên bằng nhau.'], deps: [[], [0], [0], [1, 2]] }, steps: ['Đặt $k$ để đưa bốn chữ về ba chữ, rồi tính từng vế. Hai vế có thể tính theo thứ tự nào cũng được.', 'Cách khác: cộng 1 vào hai vế của $\\frac{a}{b} = \\frac{c}{d}$.'] },
          { lv: 4, ask: 'Cho $\\frac{a}{b} = \\frac{c}{d}$ (các mẫu đều khác 0). Sắp xếp các bước chứng minh $\\frac{a}{a - b} = \\frac{c}{c - d}$.', field: { k: 'order', items: ['Đặt $\\frac{a}{b} = \\frac{c}{d} = k$, suy ra $a = kb$ và $c = kd$.', '$\\frac{a}{a - b} = \\frac{kb}{kb - b} = \\frac{k}{k - 1}$.', '$\\frac{c}{c - d} = \\frac{kd}{kd - d} = \\frac{k}{k - 1}$.', 'Vậy $\\frac{a}{a - b} = \\frac{c}{c - d}$.'], deps: [[], [0], [0], [1, 2]] }, steps: ['Vì $a - b \\ne 0$ nên $k \\ne 1$, phép rút gọn hợp lệ.'] },
          q(4, 'Cho $\\frac{a}{b} = \\frac{c}{d}$ với $a, b, c, d$ dương. Khẳng định nào đúng?', '$\\frac{a^2 + c^2}{b^2 + d^2} = \\frac{ac}{bd}$', ['$\\frac{a^2 + c^2}{b^2 + d^2} = \\frac{a}{b}$', '$\\frac{a + c}{b + d} = \\frac{ac}{bd}$', '$\\frac{a + 1}{b + 1} = \\frac{c + 1}{d + 1}$'], 'Đặt $a = kb$, $c = kd$. Khi đó $\\frac{a^2 + c^2}{b^2 + d^2} = k^2$ và $\\frac{ac}{bd} = k^2$, nên hai biểu thức bằng nhau.', 'Ba khẳng định kia sai: hai vế lần lượt là $k^2$ và $k$; $k$ và $k^2$; còn cộng 1 vào cả tử và mẫu thì tỉ số không giữ nguyên.'),
          q(4, 'Cho $\\frac{a}{b} = \\frac{c}{d}$ với $a, b, c, d$ dương. Khẳng định nào luôn đúng?', '$\\frac{2a + 3c}{2b + 3d} = \\frac{a}{b}$', ['$\\frac{2a + 3c}{2b + 3d} = \\frac{2a}{3b}$', '$\\frac{a + d}{b + c} = \\frac{a}{b}$', '$\\frac{ac}{bd} = \\frac{a}{b}$'], 'Đặt $a = kb$, $c = kd$. Khi đó $2a + 3c = 2kb + 3kd = k(2b + 3d)$, nên $\\frac{2a + 3c}{2b + 3d} = k = \\frac{a}{b}$.', 'Các khẳng định kia sai: $\\frac{2a}{3b} = \\frac{2}{3}k$; $\\frac{ac}{bd} = k^2$; còn $\\frac{a + d}{b + c}$ thì cộng tử của tỉ số này với mẫu của tỉ số kia. Thử $\\frac{1}{2} = \\frac{3}{6}$: $\\frac{1 + 6}{2 + 3} = \\frac{7}{5}$, khác $\\frac{1}{2}$.'),
        ] },
      ],
    },
    {
      id: 'T7.6.03', title: 'Đại lượng tỉ lệ thuận', use: 'Mua gấp đôi trả gấp đôi: tính tiền, quãng đường, khối lượng.', need: ['T7.6.02'],
      formulas: [{ name: 'Tỉ lệ thuận', tex: 'y = kx \\quad (k \\ne 0)', when: '$k$ là hệ số tỉ lệ của $y$ đối với $x$.', keys: ['hệ số tỉ lệ'] }, { name: 'Hai cặp giá trị tương ứng', tex: '\\frac{y_1}{x_1} = \\frac{y_2}{x_2} = k \\quad ; \\quad \\frac{x_1}{x_2} = \\frac{y_1}{y_2}', when: 'Khi $y$ tỉ lệ thuận với $x$ và các giá trị khác 0.' }],
      core: ['$x$ gấp lên bao nhiêu lần thì $y$ cũng gấp lên bấy nhiêu lần. **Thương** $\\frac{y}{x}$ không đổi.', { table: [['$x$', '2', '4', '10'], ['$y = 1,5x$', '3', '6', '15'], ['$y : x$', '1,5', '1,5', '1,5']], head: false }, 'Nếu $y$ tỉ lệ thuận với $x$ theo hệ số $k$ thì $x$ tỉ lệ thuận với $y$ theo hệ số $\\frac{1}{k}$.'],
      why: ['Từ $y = kx$ chia hai vế cho $x$ được $\\frac{y}{x} = k$ với mọi cặp giá trị. Vì thương nào cũng bằng $k$ nên các thương bằng nhau.'],
      example: { ask: '3 cuốn sổ giá 42 nghìn đồng. Mua 7 cuốn cùng loại hết bao nhiêu tiền?', steps: ['Cùng một loại sổ nên số tiền tỉ lệ thuận với số cuốn.', 'Gọi số tiền là $y$ nghìn đồng: $\\frac{42}{3} = \\frac{y}{7}$.', '$y = \\frac{42 \\cdot 7}{3} = 98$. Vậy hết 98 nghìn đồng.'] },
      mistakes: ['Lẫn hệ số của $y$ đối với $x$ (là $k$) với hệ số của $x$ đối với $y$ (là $\\frac{1}{k}$).', 'Thấy cả hai cùng tăng đã vội kết luận tỉ lệ thuận: chiều cao và tuổi cùng tăng nhưng thương không giữ nguyên.'],
      kinds: [
        { id: 'T7.6.03a', name: 'Tìm hệ số tỉ lệ', lv: [1, 2], gen: (r, lv) => {
          const [p, s] = pair(r); const x = s * r.int(1, 4) * r.pick([1, -1]); const y = (x / s) * p; const back = lv === 2; const [a, b] = back ? [x, y] : [y, x];
          return { ask: `Hai đại lượng $x$ và $y$ tỉ lệ thuận. Khi $x = ${x}$ thì $y = ${y}$. Tìm hệ số tỉ lệ của ${back ? '$x$ đối với $y$' : '$y$ đối với $x$'}.`, field: box(fa(a, b), { type: 'num', form: 'lowest' }), steps: [`Hệ số tỉ lệ của ${back ? '$x$ đối với $y$ là $\\frac{x}{y}$' : '$y$ đối với $x$ là $\\frac{y}{x}$'}.`, `$\\frac{${a}}{${b}} = ${fr(a, b)}$.`], slips: { [fa(b, a)]: 'Em đã chia ngược: đây là hệ số của đại lượng kia.' } };
        } },
        { id: 'T7.6.03b', name: 'Điền bảng giá trị', lv: [1], gen: (r) => {
          const k = r.pick([2, 3, -2, 4, 0.5, 1.5, -3, 2.5]); const [a, b, c] = r.mix([2, 4, 6, 8, 10, -2, -4]).slice(0, 3);
          return { ask: `$y$ tỉ lệ thuận với $x$. Khi $x = ${a}$ thì $y = ${n(k * a)}$. Tìm $y$ khi $x = ${b}$ và khi $x = ${c}$.`, field: { k: 'blanks', items: [{ label: `$x = ${b}$: $y =$`, answer: k * b }, { label: `$x = ${c}$: $y =$`, answer: k * c }] }, steps: [`Hệ số tỉ lệ: $k = \\frac{${n(k * a)}}{${a}} = ${n(k)}$, nên $y = ${n(k)}x$.`, `$x = ${b}$ thì $y = ${n(k * b)}$; $x = ${c}$ thì $y = ${n(k * c)}$.`] };
        } },
        { id: 'T7.6.03c', name: 'Nhận biết đại lượng tỉ lệ thuận', lv: [2], bank: [
          q(2, 'Cặp đại lượng nào tỉ lệ thuận?', 'Chu vi và cạnh của hình vuông', ['Diện tích và cạnh của hình vuông', 'Tuổi và chiều cao của một người', 'Tốc độ và thời gian đi hết cùng một quãng đường'], 'Chu vi $C = 4a$ có dạng $y = kx$ với $k = 4$.', 'Diện tích $S = a^2$: thương $\\frac{S}{a} = a$ thay đổi. Tốc độ và thời gian thì tỉ lệ nghịch.'),
          q(2, 'Bảng nào cho thấy $y$ tỉ lệ thuận với $x$?', '$x$: 1; 2; 5 và $y$: 4; 8; 20', ['$x$: 1; 2; 5 và $y$: 4; 5; 8', '$x$: 1; 2; 5 và $y$: 20; 10; 4', '$x$: 1; 2; 5 và $y$: 1; 4; 25'], 'Bảng đúng có $\\frac{4}{1} = \\frac{8}{2} = \\frac{20}{5} = 4$.', 'Các bảng kia có thương $y : x$ thay đổi.'),
          q(2, 'Quãng đường $s$ của một xe chạy đều với tốc độ 50 km/h tỉ lệ thuận với thời gian $t$ (giờ). Công thức nào đúng?', '$s = 50t$', ['$s = \\frac{50}{t}$', '$t = 50s$', '$s = t + 50$'], 'Mỗi giờ đi 50 km, sau $t$ giờ đi được $50 \\cdot t$ km.'),
          q(2, 'Biết $y$ tỉ lệ thuận với $x$ theo hệ số 3 và $x$ tỉ lệ thuận với $z$ theo hệ số 2. Khi đó $y$ và $z$ quan hệ thế nào?', '$y$ tỉ lệ thuận với $z$ theo hệ số 6', ['$y$ tỉ lệ thuận với $z$ theo hệ số 5', '$y$ tỉ lệ thuận với $z$ theo hệ số $\\frac{3}{2}$', '$y$ tỉ lệ nghịch với $z$ theo hệ số 6'], '$y = 3x$ và $x = 2z$ nên $y = 3 \\cdot 2z = 6z$.'),
        ] },
        { id: 'T7.6.03d', name: 'Bài toán thực tế', lv: [3], gen: (r) => {
          const [a, b] = pair(r, 12); const [f, u, lo, hi] = r.pick([[(x: number) => `${x} mét dây đồng cùng loại`, 'gam', 12, 45], [(x: number) => `${x} lít xăng cùng loại`, 'nghìn đồng', 18, 26], [(x: number) => `${x} m³ cát cùng loại`, 'tạ', 14, 16]] as const); const k = r.int(lo, hi); const [kn, w] = u === 'gam' ? ['nặng', 'nặng'] : u === 'tạ' ? ['nặng', 'nặng'] : ['giá', 'giá'];
          return { ask: `${f(a)} ${kn} $${n(a * k)}$ ${u}. Hỏi ${f(b)} ${w} bao nhiêu ${u}?`, field: box(b * k, { unit: u }), steps: [`Hai đại lượng tỉ lệ thuận: $\\frac{${n(a * k)}}{${a}} = \\frac{y}{${b}}$.`, `$y = \\frac{${n(a * k)} \\cdot ${b}}{${a}} = ${n(b * k)}$ (${u}).`] };
        } },
      ],
    },
    {
      id: 'T7.6.04', title: 'Đại lượng tỉ lệ nghịch', use: 'Thêm người thì xong sớm hơn: bài toán năng suất, tốc độ và thời gian.', need: ['T7.6.03'],
      formulas: [{ name: 'Tỉ lệ nghịch', tex: 'y = \\frac{a}{x} \\quad \\text{hay} \\quad xy = a \\quad (a \\ne 0)', when: '$a$ là hệ số tỉ lệ; $x \\ne 0$.' }, { name: 'Hai cặp giá trị tương ứng', tex: 'x_1y_1 = x_2y_2 = a \\quad ; \\quad \\frac{x_1}{x_2} = \\frac{y_2}{y_1}', when: 'Khi $y$ tỉ lệ nghịch với $x$.' }],
      core: ['$x$ gấp lên bao nhiêu lần thì $y$ **giảm đi** bấy nhiêu lần. **Tích** $xy$ không đổi.', { table: [['', 'Tỉ lệ thuận', 'Tỉ lệ nghịch'], ['Không đổi', 'thương $\\frac{y}{x}$', 'tích $xy$'], ['Công thức', '$y = kx$', '$y = \\frac{a}{x}$'], ['Ví dụ', 'số vở và số tiền', 'số người và số ngày']] }],
      why: ['Từ $y = \\frac{a}{x}$ nhân hai vế với $x$ được $xy = a$ với mọi cặp giá trị, nên $x_1y_1 = x_2y_2$. Chia hai vế cho $x_2y_1$ được $\\frac{x_1}{x_2} = \\frac{y_2}{y_1}$: hai tỉ số bị đảo ngược.'],
      example: { ask: '12 công nhân làm xong một đoạn đường trong 10 ngày. Nếu có 15 công nhân (sức làm như nhau) thì mất mấy ngày?', steps: ['Cùng một công việc nên số người và số ngày tỉ lệ nghịch.', 'Tích không đổi: $12 \\cdot 10 = 15 \\cdot y$.', '$y = \\frac{120}{15} = 8$ (ngày). Nhiều người hơn, ít ngày hơn: hợp lí.'] },
      mistakes: ['Làm như tỉ lệ thuận, ra kết quả càng nhiều người càng lâu xong. Luôn ước lượng: tăng hay giảm?', 'Chia một số theo tỉ lệ nghịch với 2; 3; 4 mà lại chia theo $2 : 3 : 4$. Phải chia theo $\\frac{1}{2} : \\frac{1}{3} : \\frac{1}{4}$.'],
      kinds: [
        { id: 'T7.6.04a', name: 'Tìm hệ số, điền bảng', lv: [1], gen: (r) => {
          const a = r.pick([12, 24, 36, 48, 60, -24, -36]); const d = r.mix([2, 3, 4, 6, 12, -2, -3]).filter((x) => a % x === 0).slice(0, 2);
          return { ask: `$y$ tỉ lệ nghịch với $x$. Khi $x = ${d[0]}$ thì $y = ${a / d[0]}$. Tìm hệ số tỉ lệ $a$ và giá trị của $y$ khi $x = ${d[1]}$.`, field: { k: 'blanks', items: [{ label: '$a =$', answer: a }, { label: '$y =$', answer: a / d[1] }] }, steps: [`$a = xy = ${d[0]} \\cdot ${a / d[0] < 0 ? `(${a / d[0]})` : a / d[0]} = ${a}$.`, `$y = \\frac{${a}}{${d[1]}} = ${a / d[1]}$.`] };
        } },
        { id: 'T7.6.04b', name: 'Thuận hay nghịch', lv: [2], bank: [
          { lv: 2, ask: 'Ghép mỗi cặp đại lượng với quan hệ của chúng.', field: { k: 'match', pairs: [['Số trang đọc được và thời gian đọc (tốc độ đọc không đổi)', 'Tỉ lệ thuận'], ['Tốc độ và thời gian đi cùng một quãng đường', 'Tỉ lệ nghịch'], ['Cạnh và diện tích của hình vuông', 'Không thuận, không nghịch'], ['Số máy bơm giống nhau và thời gian bơm đầy một bể', 'Tỉ lệ nghịch']] }, steps: ['Tỉ lệ thuận: thương không đổi. Tỉ lệ nghịch: tích không đổi.', 'Diện tích hình vuông $S = a^2$: cả $\\frac{S}{a}$ lẫn $S \\cdot a$ đều thay đổi.'] },
          q(2, 'Hình chữ nhật có diện tích $36 \\text{ cm}^2$. Chiều dài $y$ và chiều rộng $x$ (cm) liên hệ thế nào?', '$y = \\frac{36}{x}$, tỉ lệ nghịch', ['$y = 36x$, tỉ lệ thuận', '$y = 36 - x$, tỉ lệ nghịch', '$y = \\frac{x}{36}$, tỉ lệ thuận'], '$xy = 36$ không đổi nên $x$ và $y$ tỉ lệ nghịch với hệ số 36.'),
          q(2, 'Bảng nào cho thấy $y$ tỉ lệ nghịch với $x$?', '$x$: 2; 3; 6 và $y$: 9; 6; 3', ['$x$: 2; 3; 6 và $y$: 6; 9; 18', '$x$: 2; 3; 6 và $y$: 9; 8; 5', '$x$: 2; 3; 6 và $y$: 9; 6; 2'], '$2 \\cdot 9 = 3 \\cdot 6 = 6 \\cdot 3 = 18$: tích không đổi.', 'Bảng có $y$ là 6; 9; 18 là tỉ lệ thuận vì thương $y : x$ luôn bằng 3. Hai bảng còn lại tuy $x$ tăng, $y$ giảm nhưng tích $xy$ thay đổi.'),
          q(2, 'Biết $y$ tỉ lệ nghịch với $x$. Khi $x$ tăng gấp 3 lần thì $y$ thay đổi thế nào?', '$y$ giảm đi 3 lần', ['$y$ tăng gấp 3 lần', '$y$ giảm đi 3 đơn vị', '$y$ giảm đi 9 lần'], 'Tích $xy$ không đổi, nên $x$ nhân với 3 thì $y$ phải chia cho 3.', 'Chẳng hạn $xy = 12$: $x = 2$ thì $y = 6$; $x = 6$ thì $y = 2$, bằng $6 : 3$. Tăng gấp 3 lần là quan hệ tỉ lệ thuận.'),
        ] },
        { id: 'T7.6.04c', name: 'Số người và số ngày', lv: [3], gen: (r) => {
          const [a, b] = pair(r, 8); const [k, m] = [r.int(2, 4), r.int(1, 3)]; const less = r.yes(0.4); const [u, v] = less && a > b ? [b, a] : [a, b]; const [p1, d1, p2, d2] = [u * k, v * m, v * k, u * m];
          if (less) return { ask: `Một đội ${p1} người dự định làm xong công việc trong ${d1} ngày. Nay cần xong sớm, chỉ trong ${d2} ngày. Hỏi đội phải có tất cả bao nhiêu người? (Sức làm của mỗi người như nhau.)`, field: box(p2, { unit: 'người' }), steps: ['Công việc không đổi nên số người và số ngày tỉ lệ nghịch.', `$${p1} \\cdot ${d1} = x \\cdot ${d2}$, suy ra $x = \\frac{${p1 * d1}}{${d2}} = ${p2}$ (người).`] };
          return { ask: `${p1} người làm xong một công việc trong ${d1} ngày. Hỏi ${p2} người làm xong công việc đó trong bao nhiêu ngày? (Sức làm của mỗi người như nhau.)`, field: box(d2, { unit: 'ngày' }), steps: ['Công việc không đổi nên số người và số ngày tỉ lệ nghịch.', `$${p1} \\cdot ${d1} = ${p2} \\cdot y$, suy ra $y = \\frac{${p1 * d1}}{${p2}} = ${d2}$ (ngày).`], slips: { [fa(d1 * p2, p1)]: 'Em đang làm như tỉ lệ thuận. Đổi số người thì số ngày thay đổi theo chiều ngược lại.' } };
        } },
        { id: 'T7.6.04d', name: 'Chia tỉ lệ nghịch', lv: [3], gen: (r) => {
          const [a, b, c] = r.pick([[2, 3, 4], [2, 3, 6], [3, 4, 6], [2, 4, 5], [3, 5, 6], [4, 5, 10]]); const L = lcm(lcm(a, b), c); const w = [L / a, L / b, L / c]; const s = w[0] + w[1] + w[2]; const k = r.int(2, 8);
          return { ask: `Chia số ${s * k} thành ba phần tỉ lệ nghịch với ${a}; ${b}; ${c}. Tìm ba phần đó theo thứ tự.`, field: { k: 'blanks', items: w.map((x, i) => ({ label: `Phần ${i + 1}:`, answer: x * k })) }, steps: [`Tỉ lệ nghịch với ${a}; ${b}; ${c} nghĩa là $${a}x = ${b}y = ${c}z$, tức là tỉ lệ thuận với $\\frac{1}{${a}}; \\frac{1}{${b}}; \\frac{1}{${c}}$.`, `Nhân với ${L}: tỉ lệ thuận với ${w.join('; ')}.`, `$\\frac{x}{${w[0]}} = \\frac{y}{${w[1]}} = \\frac{z}{${w[2]}} = \\frac{${s * k}}{${s}} = ${k}$, nên ba phần là ${w.map((x) => x * k).join('; ')}.`] };
        } },
      ],
    },
    {
      id: 'T7.6.05', title: 'Nối dãy tỉ số, nhiều đại lượng', extra: true, use: 'Các bài trong đề học sinh giỏi: hai dãy tỉ số rời nhau, ba đại lượng cùng đổi.', need: ['T7.6.02', 'T7.6.04'],
      core: ['**Nối hai dãy:** $\\frac{x}{2} = \\frac{y}{3}$ và $\\frac{y}{4} = \\frac{z}{5}$. Hai mẫu của $y$ là 3 và 4, đưa về BCNN là 12: $\\frac{x}{8} = \\frac{y}{12} = \\frac{z}{15}$.', '**Nhiều đại lượng:** cố định các đại lượng khác, đổi từng đại lượng một. Đại lượng cùng chiều thì nhân, ngược chiều thì chia.'],
      why: ['Chia cả hai vế của $\\frac{x}{2} = \\frac{y}{3}$ cho 4 thì được $\\frac{x}{8} = \\frac{y}{12}$, vẫn đúng. Tương tự, chia dãy sau cho 3. Khi đó hai dãy có chung $\\frac{y}{12}$ nên nối được.'],
      example: { ask: '5 máy cày trong 4 ngày được 40 ha. Hỏi 7 máy cày trong 6 ngày được bao nhiêu ha?', steps: ['1 máy trong 1 ngày cày được $40 : (5 \\cdot 4) = 2$ (ha).', '7 máy trong 6 ngày cày được $2 \\cdot 7 \\cdot 6 = 84$ (ha).'] },
      trick: [{ name: 'Rút về một máy, một ngày', body: 'Tính sức làm của **một** máy trong **một** ngày trước, rồi nhân lên. Hai phép tính là xong, không cần lập từng tỉ lệ thức.', because: 'Khối lượng việc tỉ lệ thuận với cả số máy lẫn số ngày, nên bằng (sức một máy một ngày) × số máy × số ngày.', when: 'Các máy làm việc như nhau và đề hỏi khối lượng việc, số máy hoặc số ngày.' }],
      mistakes: ['Ghép thẳng $\\frac{x}{2} = \\frac{y}{3} = \\frac{z}{5}$ dù hai mẫu của $y$ khác nhau.'],
      kinds: [
        { id: 'T7.6.05a', name: 'Nối hai dãy tỉ số', lv: [3, 4], gen: (r, lv) => {
          const [a, b] = pair(r, 5); let [c, d] = pair(r, 5); while (c === b) [c, d] = pair(r, 5); const L = lcm(b, c); let w = [(a * L) / b, L, (d * L) / c]; const g = gcd(gcd(w[0], w[1]), w[2]); w = w.map((x) => x / g); const k = r.int(2, 6);
          // Level 4 gives a combination instead of the plain sum.
          const [p, s, t] = lv === 3 ? [1, 1, 1] : r.pick([[2, 1, 1], [1, 2, 1], [2, 1, 3]]); const sum = p * w[0] + s * w[1] + t * w[2]; const c1 = (m: number, v: string) => (m === 1 ? v : `${m}${v}`); const left = `${c1(p, 'x')} + ${c1(s, 'y')} + ${c1(t, 'z')}`;
          return { ask: `Tìm $x, y, z$ biết $\\frac{x}{${a}} = \\frac{y}{${b}}$; $\\frac{y}{${c}} = \\frac{z}{${d}}$ và $${left} = ${sum * k}$.`, field: { k: 'blanks', items: ['x', 'y', 'z'].map((v, i) => ({ label: `$${v} =$`, answer: w[i] * k })) }, steps: [`Đưa hai mẫu của $y$ về bội chung ${w[1] * g === L ? L : w[1]}: $\\frac{x}{${w[0]}} = \\frac{y}{${w[1]}} = \\frac{z}{${w[2]}}$.`, ...(lv === 4 ? [`Hệ thức đề cho là $${left}$, nên nhân cả tử và mẫu của mỗi tỉ số với hệ số tương ứng (giá trị không đổi): $\\frac{${c1(p, 'x')}}{${p * w[0]}} = \\frac{${c1(s, 'y')}}{${s * w[1]}} = \\frac{${c1(t, 'z')}}{${t * w[2]}}$.`] : []), `Mỗi tỉ số bằng $\\frac{${left}}{${[p * w[0], s * w[1], t * w[2]].join(' + ')}} = \\frac{${sum * k}}{${sum}} = ${k}$.`, `$x = ${w[0] * k}$; $y = ${w[1] * k}$; $z = ${w[2] * k}$.`] };
        } },
        { id: 'T7.6.05b', name: 'Ba đại lượng', lv: [4], gen: (r) => {
          const [m1, d1, u, m2, d2] = [r.int(2, 6), r.int(2, 6), r.int(2, 5), r.int(3, 9), r.int(3, 9)]; const ask = r.int(0, 1); const [w1, w2] = [m1 * d1 * u, m2 * d2 * u];
          return { ask: ask ? `${m1} máy in trong ${d1} giờ in được ${w1} nghìn trang. Cần bao nhiêu máy như thế để in ${w2} nghìn trang trong ${d2} giờ?` : `${m1} máy in trong ${d1} giờ in được ${w1} nghìn trang. Hỏi ${m2} máy như thế trong ${d2} giờ in được bao nhiêu nghìn trang?`, field: ask ? box(m2, { unit: 'máy' }) : box(w2, { unit: 'nghìn trang' }), steps: [`Một máy trong một giờ in được $${w1} : (${m1} \\cdot ${d1}) = ${u}$ (nghìn trang).`, ask ? `Một máy trong ${d2} giờ in được $${u} \\cdot ${d2} = ${u * d2}$ (nghìn trang), nên cần $${w2} : ${u * d2} = ${m2}$ (máy).` : `${m2} máy trong ${d2} giờ in được $${u} \\cdot ${m2} \\cdot ${d2} = ${w2}$ (nghìn trang).`] };
        } },
        { id: 'T7.6.05c', name: 'Chọn hướng làm', lv: [3], bank: [
          q(3, 'Biết $\\frac{x}{3} = \\frac{y}{4}$ và $\\frac{y}{6} = \\frac{z}{5}$. Dãy nào đúng?', '$\\frac{x}{9} = \\frac{y}{12} = \\frac{z}{10}$', ['$\\frac{x}{3} = \\frac{y}{10} = \\frac{z}{5}$', '$\\frac{x}{18} = \\frac{y}{24} = \\frac{z}{5}$', '$\\frac{x}{12} = \\frac{y}{9} = \\frac{z}{10}$'], 'BCNN của 4 và 6 là 12.', '$\\frac{x}{3} = \\frac{y}{4}$ chia hai vế cho 3 được $\\frac{x}{9} = \\frac{y}{12}$; $\\frac{y}{6} = \\frac{z}{5}$ chia hai vế cho 2 được $\\frac{y}{12} = \\frac{z}{10}$.'),
          { lv: 3, ask: 'Biết $2x = 3y = 4z$ và $x + y + z = 65$. Giá trị của $x$ là bao nhiêu?', field: nums(30, [20, 15, 10]), steps: ['BCNN của 2; 3; 4 là 12. Chia cả dãy cho 12: $\\frac{x}{6} = \\frac{y}{4} = \\frac{z}{3}$.', 'Mỗi tỉ số bằng $\\frac{65}{13} = 5$, nên $x = 30$, $y = 20$, $z = 15$.'] },
          q(3, '5 máy như nhau làm trong 8 giờ được 120 sản phẩm. Phép tính nào cho số sản phẩm một máy làm được trong một giờ?', '$120 : (5 \\cdot 8)$', ['$120 : 5 \\cdot 8$', '$120 : 8 \\cdot 5$', '$(5 \\cdot 8) : 120$'], 'Một máy làm trong 8 giờ được $120 : 5 = 24$ sản phẩm, nên trong một giờ được $24 : 8 = 3$ sản phẩm. Gộp lại là $120 : (5 \\cdot 8)$.', '$120 : 5 \\cdot 8$ thiếu ngoặc: tính từ trái sang phải thì thành nhân với 8 chứ không phải chia cho 8.'),
          q(3, 'Một lượng công việc không đổi. Nếu số máy tăng gấp 2 lần và số giờ làm mỗi ngày tăng gấp 3 lần thì số ngày cần để làm xong thay đổi thế nào?', 'Giảm đi 6 lần', ['Giảm đi 5 lần', 'Tăng gấp 6 lần', 'Giảm đi 1,5 lần'], 'Số máy gấp 2 thì số ngày giảm 2 lần. Sau đó số giờ mỗi ngày gấp 3 thì số ngày giảm tiếp 3 lần. Tất cả giảm $2 \\cdot 3 = 6$ lần.', 'Hai lần giảm liên tiếp thì nhân $2 \\cdot 3$, không cộng $2 + 3$.'),
        ] },
      ],
    },
  ],
};
export default chapter;
