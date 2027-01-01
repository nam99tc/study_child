import { arrow, circ, dot, path, poly, rect, seg, svg, text } from '../fig/base';
import { opts, q, tf, wordKinds } from '../kit';
import type { Chapter, Ex, Level, Rand, Rich, Word } from '../types';

type Q = Ex & { lv: Level };
const GAP = '………';
/** "She is" = "She's", "She isn't" = "She's not"; the marker already knows the other short forms. */
const short = (list: string[]): string[] => [...new Set(list.flatMap((s) => { const long = s.replace(/\bisn't\b/g, 'is not'); return [s, long.replace(/\b(he|she|it|what|where|who|there|that) is\b/i, "$1's"), long.replace(/^is /, "'s ").replace(/^am /, "'m ").replace(/^are /, "'re ")]; }))].slice(1);
/** One typed answer; `accept` holds the other right wordings. */
const typed = (lv: Level, ask: Rich, answer: string, accept: string[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'blanks', items: [{ answer, type: 'text', accept: short([answer, ...accept]) }] }, steps });
/** Several gaps: [label, answer, other right spellings]. */
const gaps = (lv: Level, ask: Rich, items: [Rich, string, string[]?][], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'blanks', items: items.map(([label, answer, accept]) => ({ label, answer, type: 'text', accept: short([answer, ...(accept ?? [])]) })) }, steps });
const order = (lv: Level, ask: Rich, items: string[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'order', items }, steps });
const own = (lv: Level, ask: Rich, points: Rich[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'self', points }, steps });
const slip = (e: Q, slips: Record<string, Rich>): Q => ({ ...e, slips });
const heard = (listen: string[], list: Q[]): Q[] => list.map((e) => ({ ...e, listen }));
const read = (passage: Rich, list: Q[]): Q[] => list.map((e) => ({ ...e, passage }));

// Pictures: people ----------------------------------------------------------
interface Look { curly: boolean; long: boolean; tall: boolean; glasses: boolean }
const person = (x: number, ground: number, k: Look, shirt: string, size = 1) => {
  const s = size * (k.tall ? 1 : 0.76); const X = (v: number) => x + v * s; const Y = (v: number) => ground - v * s; const P = (a: number, b: number): [number, number] => [X(a), Y(b)]; const at = (a: number, b: number) => P(a, b).map((v) => Math.round(v * 10) / 10).join(' ');
  const curls = (from: number, to: number, r: number, n: number) => Array.from({ length: n }, (_, i) => { const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180; return circ(P(r * Math.cos(a), 140 + r * Math.sin(a)), 6 * s, 'f1'); }).join('');
  const back = !k.long ? '' : k.curly ? [-1, 1].flatMap((d) => [0, 1, 2, 3].map((i) => circ(P(d * (19 + (i % 2) * 3), 138 - i * 9), 6.5 * s, 'f1'))).join('') : poly([P(-21, 146), P(21, 146), P(23, 106), P(-23, 106)], 'f1');
  const front = !k.long ? '' : k.curly ? [-1, 1].flatMap((d) => [0, 1, 2].map((i) => circ(P(d * (18 + (i % 2) * 3), 118 - i * 8), 6.5 * s, 'f1'))).join('') : [-1, 1].map((d) => poly([P(d * 14, 142), P(d * 22, 142), P(d * 23, 94), P(d * 13, 94)], 'f1')).join('');
  const ends = [-1, 1].map((d) => circ(P(d * 24, 69), 4 * s, 'l1 f0') + poly([P(d * 2, 5), P(d * 13, 5), P(d * 20, 0), P(d * 2, 0)], 'f1')).join('');
  return back + poly([P(-13, 64), P(13, 64), P(13, 4), P(3, 4), P(0, 52), P(-3, 4), P(-13, 4)], 'l1 p2') + poly([P(-19, 116), P(-32, 92), P(-24, 70)], 'l1 thick', false) + poly([P(19, 116), P(32, 92), P(24, 70)], 'l1 thick', false) + rect(X(-5), Y(126), 10 * s, 12 * s, 'l1 f0')
    + poly([P(-20, 118), P(20, 118), P(15, 60), P(-15, 60)], `l1 ${shirt}`) + ends + front + circ(P(0, 140), 17 * s, 'l1 f0') + (k.curly ? curls(168, 12, 16, 8) : path(`M${at(-18, 136)}Q${at(-21, 163)} ${at(0, 162)}Q${at(21, 163)} ${at(18, 136)}Q${at(12, 150)} ${at(-2, 150)}Q${at(-13, 149)} ${at(-18, 136)}Z`, 'f1'))
    + circ(P(-6, 139), 1.7, 'f1') + circ(P(6, 139), 1.7, 'f1') + path(`M${at(-6, 131)}Q${at(0, 126)} ${at(6, 131)}`) + (k.glasses ? circ(P(-6.5, 139), 5.2 * s, 'l3') + circ(P(6.5, 139), 5.2 * s, 'l3') + seg(P(-1.5, 139), P(1.5, 139), 'l3') : '');
};
const SHIRT = ['p3', 'p4', 'p5', 'p6'];
const people = (list: [string, Look][]) => svg(list.length * 110 + 10, 200, `Tranh các bạn: ${list.map(([n, k]) => `${n} ${k.tall ? 'cao' : 'thấp'}, tóc ${k.long ? 'dài' : 'ngắn'} ${k.curly ? 'xoăn' : 'thẳng'}${k.glasses ? ', đeo kính' : ''}`).join('; ')}`, seg([4, 176], [list.length * 110 + 6, 176], 'soft'), ...list.map(([n, k], i) => person(60 + i * 110, 176, k, SHIRT[i]) + text([60 + i * 110, 195], n, { size: 15 })));
const PARTS: [string, string, [number, number]][] = [['cheek', 'má', [9, 134]], ['shoulder', 'vai', [18, 116]], ['elbow', 'khuỷu tay', [32, 92]], ['hand', 'bàn tay', [27, 69]], ['knee', 'đầu gối', [9, 34]], ['foot', 'bàn chân', [17, 2]]];
const body = svg(230, 240, 'Hình một người, các số từ 1 đến 6 chỉ má, vai, khuỷu tay, bàn tay, đầu gối, bàn chân', person(84, 230, { curly: false, long: false, tall: true, glasses: false }, 'p5', 1.36), ...PARTS.map(([, , [x, y]], i) => { const a: [number, number] = [84 + x * 1.36, 230 - y * 1.36]; return seg([a[0] + 3, a[1]], [178, a[1]], 'l3') + dot(a, 'f3', 3) + circ([190, a[1]], 11, 'l3 f0') + text([190, a[1] + 5], String(i + 1), { size: 14, cls: 't3' }); }));
const two = people([['Kim', { curly: true, long: true, tall: true, glasses: false }], ['Bo', { curly: false, long: false, tall: false, glasses: true }]]);
const NAMES = ['Kim', 'An', 'Bo', 'Ha', 'Vy', 'Tom', 'Lan', 'Ben', 'Sue', 'Max'];
const HAIR = [[true, true], [true, false], [false, true], [false, false]] as const;
const hair = (k: Look) => `${k.long ? 'long' : 'short'} ${k.curly ? 'curly' : 'straight'} hair`;
const hairVi = (k: Look) => `tóc ${k.long ? 'dài' : 'ngắn'} và ${k.curly ? 'xoăn' : 'thẳng'}`;
const three = (r: Rand): [string, Look][] => { const names = r.mix(NAMES).slice(0, 3); const h = r.mix([...HAIR]); return names.map((n, i): [string, Look] => [n, { curly: h[i][0], long: h[i][1], tall: r.yes(), glasses: r.yes(0.4) }]); };

// Pictures: actions ---------------------------------------------------------
const head = (x: number, y: number) => circ([x, y], 9, 'l1 p5'); const limb = (...p: [number, number][]) => poly(p, 'l1 thick', false);
const note = (x: number, y: number) => circ([x, y], 3.5, 'f2') + seg([x + 3, y], [x + 3, y - 13], 'l2') + seg([x + 3, y - 13], [x + 9, y - 10], 'l2');
interface Action { ing: string; rest: string; vi: string; draw: string }
const ACTION: Action[] = [
  { ing: 'reading', rest: 'a book', vi: 'đọc sách', draw: rect(28, 60, 28, 26, 'l1 fs', 2) + limb([44, 30], [44, 60], [66, 60], [66, 86]) + limb([44, 38], [62, 48]) + path('M58 40l10 4 11-6v12l-11 6-10-4zM68 44v12', 'l2 p2') + head(44, 20) },
  { ing: 'running', rest: 'in the playground', vi: 'chạy ở sân chơi', draw: limb([56, 26], [48, 52], [64, 62], [58, 84]) + limb([48, 52], [36, 66], [18, 62]) + limb([54, 34], [68, 42], [76, 32]) + limb([54, 34], [40, 36], [36, 50]) + head(59, 17) + seg([6, 30], [22, 30], 'l2') + seg([2, 40], [18, 40], 'l2') + seg([6, 50], [20, 50], 'l2') },
  { ing: 'playing', rest: 'football', vi: 'chơi bóng đá', draw: limb([38, 26], [40, 52], [35, 68], [34, 86]) + limb([40, 52], [56, 60], [68, 74]) + limb([26, 46], [38, 34], [54, 42]) + head(38, 17) + circ([84, 76], 9, 'l1 f0') + poly([[84, 71], [89, 75], [87, 81], [81, 81], [79, 75]], 'f1') },
  { ing: 'skipping', rest: 'with a rope', vi: 'nhảy dây', draw: path('M24 44C4 98 96 98 76 44', 'l3') + limb([50, 28], [50, 50], [43, 60], [46, 74]) + limb([50, 50], [57, 60], [54, 74]) + limb([24, 44], [36, 46], [50, 34], [64, 46], [76, 44]) + head(50, 19) },
  { ing: 'writing', rest: 'in a notebook', vi: 'viết vào vở', draw: rect(50, 54, 46, 5, 'l1 p5') + seg([90, 59], [90, 86], 'l1 thick') + limb([20, 34], [20, 86]) + limb([20, 62], [38, 62], [38, 86]) + limb([32, 30], [30, 62], [54, 66], [54, 86]) + limb([32, 38], [48, 50], [66, 48]) + poly([[60, 54], [66, 49], [86, 49], [82, 54]], 'l1 f0') + seg([66, 50], [73, 37], 'l3 thick') + head(34, 20) },
  { ing: 'singing', rest: 'a song', vi: 'hát một bài', draw: limb([46, 30], [46, 58], [38, 86]) + limb([46, 58], [55, 86]) + limb([46, 38], [62, 42], [60, 28]) + limb([46, 38], [30, 48], [24, 36]) + head(46, 20) + circ([59, 24], 4, 'f1') + note(74, 30) + note(86, 18) + note(80, 48) },
  { ing: 'riding', rest: 'a bike', vi: 'đi xe đạp', draw: circ([24, 70], 15, 'l2') + circ([78, 70], 15, 'l2') + poly([[24, 70], [40, 50], [68, 50], [50, 70], [24, 70]], 'l2', false) + seg([50, 70], [40, 46], 'l2') + seg([78, 70], [66, 42], 'l2') + seg([60, 42], [70, 42], 'l2 thick') + seg([34, 46], [46, 46], 'l1 thick') + limb([50, 24], [40, 45], [56, 54], [50, 71]) + limb([49, 30], [64, 41]) + head(54, 15) },
  { ing: 'sleeping', rest: 'in bed', vi: 'ngủ trên giường', draw: rect(8, 66, 86, 9, 'l1 p5') + seg([10, 50], [10, 86], 'l1 thick') + seg([92, 60], [92, 86], 'l1 thick') + rect(12, 56, 24, 10, 'l1 f0', 4) + head(26, 50) + path('M36 66V54q10-8 24-3t32 6v9z', 'l2 p2') + text([44, 36], 'z', { size: 14, cls: 't2' }) + text([55, 26], 'z', { size: 17, cls: 't2' }) + text([69, 17], 'z', { size: 20, cls: 't2' }) },
  { ing: 'swimming', rest: 'in the pool', vi: 'bơi ở bể bơi', draw: limb([47, 52], [28, 58], [10, 56]) + limb([44, 52], [52, 26], [74, 34]) + head(60, 48) + path('M4 60q8-8 16 0t16 0t16 0t16 0t16 0t12-2V84H4z', 'l2 p2') + path('M10 74q8-6 16 0t16 0t16 0t16 0t14 0', 'l2') },
  { ing: 'flying', rest: 'a kite', vi: 'thả diều', draw: limb([30, 38], [30, 62], [23, 86]) + limb([30, 62], [38, 86]) + limb([30, 44], [44, 40], [48, 28]) + limb([30, 44], [18, 56]) + head(29, 28) + path('M48 28Q66 34 78 22', 'soft') + poly([[78, 2], [92, 12], [78, 28], [66, 12]], 'l3 p3') + seg([78, 2], [78, 28], 'l3') + seg([66, 12], [92, 12], 'l3') + path('M78 28q-6 8 2 12t0 12', 'l3') },
];
const act = (a: Action) => `${a.ing} ${a.rest}`;
type Doing = [string, Action];
const yard = (list: Doing[]) => svg(440, 132, `Bốn bạn: ${list.map(([n, a]) => `${n} đang ${a.vi}`).join('; ')}`, ...list.map(([n, a], i) => `<g transform="translate(${5 + i * 110} 8)">${a.draw}</g>` + seg([5 + i * 110, 96], [105 + i * 110, 96], 'soft') + text([55 + i * 110, 120], n, { size: 16 })));
const scene = (r: Rand): Doing[] => { const n = r.mix(NAMES); return r.mix(ACTION).slice(0, 4).map((a, i): Doing => [n[i], a]); };
const demo = yard([['Nam', ACTION[2]], ['Mai', ACTION[0]], ['Tom', ACTION[1]], ['Lan', ACTION[5]]]);

const lips = (x: number, y: number) => path(`M${x - 44} ${y}Q${x - 18} ${y - 26} ${x} ${y - 14}Q${x + 18} ${y - 26} ${x + 44} ${y}Q${x} ${y + 34} ${x - 44} ${y}Z`, 'l3 p3') + path(`M${x - 44} ${y}Q${x} ${y + 8} ${x + 44} ${y}`, 'l1 thick');
const puff = svg(400, 160, 'Hai môi khép lại rồi bật ra. Âm p có luồng hơi mạnh làm tờ giấy bay, họng không rung. Âm b hơi nhẹ, họng rung', lips(56, 50), arrow([108, 40], [142, 34], 'l2'), arrow([108, 50], [146, 50], 'l2'), arrow([108, 60], [142, 66], 'l2'), path('M156 14q2 36 26 58', 'l1 thick'), text([98, 104], '/p/: hơi bật mạnh', { size: 15, cls: 't2' }), text([98, 126], 'họng không rung', { size: 14 }), text([98, 148], 'pen, happy, cap', { size: 14 }),
  seg([200, 10], [200, 152], 'soft dash'), lips(262, 50), path('M330 20q6 7 0 14t0 14t0 14t0 14', 'l5 thick'), path('M344 20q6 7 0 14t0 14t0 14t0 14', 'l5 thick'), text([300, 104], '/b/: hơi nhẹ', { size: 15, cls: 't5' }), text([300, 126], 'họng rung', { size: 14 }), text([300, 148], 'big, hobby, cab', { size: 14 }));
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const axis = svg(430, 212, 'Trục thời gian hai tầng. Tầng trên: thói quen lặp lại nhiều ngày, dùng hiện tại đơn. Tầng dưới: việc đang diễn ra quanh lúc nói, dùng hiện tại tiếp diễn',
  text([8, 18], 'Hiện tại đơn: việc lặp lại', { size: 14, at: 'start', cls: 't2' }), arrow([10, 46], [420, 46]), ...DAYS.map((d, i) => circ([40 + i * 55, 46], 7, 'f2') + text([40 + i * 55, 68], d, { size: 13, cls: 'ts' })), text([8, 92], 'She walks in the park every day.', { size: 14, at: 'start' }),
  text([8, 130], 'Hiện tại tiếp diễn: việc đang diễn ra', { size: 14, at: 'start', cls: 't3' }), arrow([10, 160], [420, 160]), rect(272, 153, 74, 14, 'f3', 7), seg([309, 142], [309, 178], 'l1 thick'), text([309, 196], 'now', { size: 14 }), text([8, 200], 'She is cycling now.', { size: 14, at: 'start' }));

// Vocabulary ----------------------------------------------------------------
const words: Word[] = [
  { en: 'appearance', ipa: '/əˈpɪərəns/', pos: 'n', vi: 'ngoại hình, vẻ ngoài', ex: 'She cares about her appearance: she always combs her hair and wears nice clothes.', exVi: 'Cô ấy chú ý đến ngoại hình: lúc nào cô ấy cũng chải tóc gọn và mặc quần áo đẹp.' },
  { en: 'personality', ipa: '/ˌpɜːsəˈnæləti/', pos: 'n', vi: 'tính cách', ex: 'Nam has a lovely personality: he is kind, cheerful and polite.', exVi: 'Nam có tính cách rất dễ mến: anh ấy tốt bụng, vui vẻ và lễ phép.' },
  { en: 'cheek', ipa: '/tʃiːk/', pos: 'n', vi: 'má', ex: 'She has a small red spot on her left cheek, just under her eye.', exVi: 'Cô ấy có một nốt đỏ nhỏ trên má trái, ngay dưới mắt.' },
  { en: 'shoulder', ipa: '/ˈʃəʊldə/', pos: 'n', vi: 'vai', ex: 'His parrot likes sitting on his shoulder, next to his ear.', exVi: 'Con vẹt của anh ấy thích đậu trên vai anh ấy, cạnh tai.' },
  { en: 'elbow', ipa: '/ˈelbəʊ/', pos: 'n', vi: 'khuỷu tay', ex: 'Your elbow is in the middle of your arm.', exVi: 'Khuỷu tay nằm ở giữa cánh tay.' },
  { en: 'curly', ipa: '/ˈkɜːli/', pos: 'adj', vi: 'xoăn', ex: "My hair is straight, but my sister's hair is curly.", exVi: 'Tóc tôi thẳng, còn tóc chị tôi xoăn.' },
  { en: 'straight', ipa: '/streɪt/', pos: 'adj', vi: 'thẳng', ex: 'Her hair is long and straight, not curly at all.', exVi: 'Tóc cô ấy dài và thẳng, không xoăn chút nào.' },
  { en: 'slim', ipa: '/slɪm/', pos: 'adj', vi: 'mảnh mai, thon thả', ex: 'He is tall and slim, so these narrow trousers fit him well.', exVi: 'Anh ấy cao và mảnh mai nên chiếc quần ống hẹp này rất vừa.' },
  { en: 'active', ipa: '/ˈæktɪv/', pos: 'adj', vi: 'năng động', ex: 'My brother is very active: he plays sports every day and never sits still.', exVi: 'Em trai tôi rất năng động: ngày nào em ấy cũng chơi thể thao và không bao giờ ngồi yên.' },
  { en: 'careful', ipa: '/ˈkeəfl/', pos: 'adj', vi: 'cẩn thận', ex: 'Be careful with that glass. It breaks easily.', exVi: 'Hãy cẩn thận với cái cốc đó. Nó dễ vỡ lắm.' },
  { en: 'caring', ipa: '/ˈkeərɪŋ/', pos: 'adj', vi: 'chu đáo, biết quan tâm', ex: 'Mai is a caring girl: she always looks after us when we are ill.', exVi: 'Mai là một cô gái chu đáo: cô ấy luôn chăm sóc chúng tôi khi chúng tôi ốm.' },
  { en: 'confident', ipa: '/ˈkɒnfɪdənt/', pos: 'adj', vi: 'tự tin', ex: "He is confident, so he isn't afraid to speak in front of the whole school.", exVi: 'Anh ấy tự tin nên không ngại nói trước toàn trường.' },
  { en: 'friendly', ipa: '/ˈfrendli/', pos: 'adj', vi: 'thân thiện', ex: 'Our new neighbours are friendly: they smile and say hello to everyone.', exVi: 'Những người hàng xóm mới rất thân thiện: họ mỉm cười và chào mọi người.' },
  { en: 'funny', ipa: '/ˈfʌni/', pos: 'adj', vi: 'hài hước, buồn cười', ex: 'Tom is so funny that we laugh at all his stories.', exVi: 'Tom hài hước đến mức chuyện nào của anh ấy cũng làm chúng tôi cười.' },
  { en: 'hard-working', ipa: '/ˌhɑːd ˈwɜːkɪŋ/', pos: 'adj', vi: 'chăm chỉ', ex: 'She is a hard-working student who spends two hours on her homework every evening.', exVi: 'Cô ấy là một học sinh chăm chỉ, tối nào cũng dành hai giờ làm bài tập.' },
  { en: 'patient', ipa: '/ˈpeɪʃnt/', pos: 'adj', vi: 'kiên nhẫn', ex: 'Our teacher is patient: she explains a difficult lesson again and again.', exVi: 'Cô giáo chúng tôi rất kiên nhẫn: cô giảng đi giảng lại một bài khó.' },
  { en: 'shy', ipa: '/ʃaɪ/', pos: 'adj', vi: 'nhút nhát, hay ngượng', ex: "The new boy is shy, so he doesn't talk much to other people.", exVi: 'Cậu học sinh mới nhút nhát nên không nói chuyện nhiều với người khác.' },
  { en: 'clever', ipa: '/ˈklevə/', pos: 'adj', vi: 'thông minh, lanh lợi', ex: 'My cousin is clever: he learns new things very quickly.', exVi: 'Em họ tôi thông minh: em ấy học cái mới rất nhanh.' },
  { en: 'best friend', ipa: '/ˌbest ˈfrend/', pos: 'n', vi: 'bạn thân nhất', ex: 'Linh is my best friend: we tell each other everything.', exVi: 'Linh là bạn thân nhất của tôi: chuyện gì chúng tôi cũng kể cho nhau.' },
  { en: 'summer camp', ipa: '/ˈsʌmə kæmp/', pos: 'n', vi: 'trại hè', ex: 'We sleep in tents and play games at the summer camp in July.', exVi: 'Chúng tôi ngủ lều và chơi trò chơi ở trại hè vào tháng Bảy.' },
];
const CLOSE = [['careful', 'caring', 'patient'], ['caring', 'friendly', 'patient'], ['friendly', 'confident'], ['friendly', 'funny'], ['clever', 'hard-working', 'patient'], ['clever', 'confident'], ['clever', 'careful'], ['clever', 'active'], ['active', 'hard-working'], ['active', 'slim'], ['active', 'confident'], ['careful', 'hard-working']];
/** Other right words with the same meaning and first letter. */
const ALSO: Record<string, string[]> = { 'hard-working': ['hardworking', 'hard working'], slim: ['slender'], caring: ['considerate'], careful: ['cautious'] };
const wordLesson = wordKinds('A6.3.01', words, CLOSE).map((k, i) => (i !== 1 ? k : { ...k, gen: (r: Rand, lv: Level): Ex => { const e = k.gen!(r, lv); if (e.field.k === 'blanks') e.field.items[0].accept = ALSO[e.field.items[0].answer]; return e; } }));
/** Frame, right word, wrong words, meaning, the reason. */
const PHRASES: [string, string, string[], string, string][] = [
  [`Lan is very good ${GAP} drawing.`, 'at', ['on', 'to', 'of'], 'Lan vẽ rất giỏi.', 'Giỏi việc gì là **be good at**. Tiếng Việt không có giới từ ở đây nên hay chọn nhầm.'],
  [`He always makes ${GAP} with new students.`, 'friends', ['friend', 'friendly', 'a friend'], 'Anh ấy luôn kết bạn với học sinh mới.', 'Cụm cố định là **make friends with**. friends luôn ở số nhiều vì cần ít nhất hai người.'],
  [`My sister works ${GAP} before every test.`, 'hard', ['hardly', 'hard-working', 'careful'], 'Chị tôi học chăm trước mỗi bài kiểm tra.', 'Sau động từ works cần trạng từ **hard** (chăm chỉ). hard-working là tính từ, đứng trước danh từ hoặc sau be; hardly nghĩa là "hầu như không".'],
  [`The summer camp is a lot of ${GAP}.`, 'fun', ['funny', 'friendly', 'happy'], 'Trại hè rất vui.', 'Sau a lot of cần danh từ **fun** (niềm vui). funny là tính từ, nghĩa là buồn cười.'],
  [`Mai is always kind ${GAP} animals.`, 'to', ['at', 'on', 'of'], 'Mai luôn đối xử tốt với động vật.', 'Tốt với ai là **be kind to**.'],
  [`Be ${GAP}! The floor is wet.`, 'careful', ['caring', 'clever', 'confident'], 'Cẩn thận! Sàn nhà ướt đấy.', '**Be careful!** dùng để nhắc người khác cẩn thận. caring là biết quan tâm đến người khác.'],
  [`He wears ${GAP} when he reads.`, 'glasses', ['glass', 'a glass', 'a glasses'], 'Anh ấy đeo kính khi đọc sách.', 'Kính đeo mắt là **glasses**, luôn ở số nhiều, không có a. a glass là một cái cốc thủy tinh.'],
  [`She often helps me ${GAP} my homework.`, 'with', ['at', 'of', 'to'], 'Cô ấy hay giúp tôi làm bài tập.', 'Giúp ai việc gì là **help somebody with something**.'],
  [`I'm ${GAP} the same class as Minh.`, 'in', ['on', 'of', 'to'], 'Tôi học cùng lớp với Minh.', 'Ở trong một lớp là **in** a class: in class 6A, in the same class.'],
  [`He takes ${GAP} of his little sister after school.`, 'care', ['caring', 'careful', 'look'], 'Anh ấy chăm sóc em gái sau giờ học.', 'Chăm sóc ai là **take care of** = look after. Sau takes cần danh từ care.'],
  [`Tell me ${GAP} your best friend.`, 'about', ['at', 'with', 'for'], 'Kể cho tôi nghe về bạn thân của bạn đi.', 'Kể cho ai nghe về điều gì là **tell somebody about** something.'],
  [`She has long ${GAP} hair.`, 'curly', ['slim', 'active', 'shy'], 'Cô ấy có mái tóc dài và xoăn.', '**curly** tả tóc. slim tả vóc người, active và shy tả tính cách.'],
];
const odd = (list: string[], out: string, why: Rich): Q => q(2, 'Từ nào khác nhóm với ba từ còn lại?', out, list, why);
const lookAt = (r: Rand): Ex => {
  if (r.yes(0.4)) { const i = r.int(0, PARTS.length - 1); const [en, vi] = PARTS[i]; return { ask: `Số ${i + 1} chỉ bộ phận nào của cơ thể?`, fig: body, field: opts(en, ...r.mix(PARTS.filter((x) => x[0] !== en).map((x) => x[0]))), steps: [`Số ${i + 1} chỉ ${vi}: **${en}**.`, `Các bộ phận trong hình từ trên xuống: ${PARTS.map((x) => `${x[0]} (${x[1]})`).join(', ')}.`] }; }
  const list = three(r); const [name, k] = r.pick(list);
  return { ask: `Nhìn tranh và trả lời.\nWho has ${hair(k)}?`, fig: people(list), field: opts(name, ...list.map((x) => x[0]).filter((x) => x !== name)), steps: [`${hair(k)} là ${hairVi(k)}. long là dài, short là ngắn; curly là xoăn, straight là thẳng.`, `Trong tranh, ${list.map(([n, x]) => `${n} có ${hairVi(x)}`).join('; ')}. Vậy chọn **${name}**.`] };
};

// Sounds --------------------------------------------------------------------
type Sound = [marked: string, ipa: string];
const show = (list: Sound[]) => list.map(([w, i]) => `${w} ${i}`).join('; ');
const PP: Sound[] = [['__p__en', '/pen/'], ['ha__pp__y', '/ˈhæpi/'], ['__p__eople', '/ˈpiːpl/'], ['s__p__ort', '/spɔːt/'], ['hel__p__', '/help/'], ['com__p__uter', '/kəmˈpjuːtə/'], ['__p__atient', '/ˈpeɪʃnt/'], ['cam__p__', '/kæmp/'], ['a__pp__le', '/ˈæpl/'], ['s__p__eak', '/spiːk/'], ['slee__p__', '/sliːp/'], ['__p__ersonality', '/ˌpɜːsəˈnæləti/']];
const BB: Sound[] = [['__b__ig', '/bɪɡ/'], ['__b__rown', '/braʊn/'], ['el__b__ow', '/ˈelbəʊ/'], ['ho__bb__y', '/ˈhɒbi/'], ['clu__b__', '/klʌb/'], ['num__b__er', '/ˈnʌmbə/'], ['__b__est', '/best/'], ['jo__b__', '/dʒɒb/'], ['ra__bb__it', '/ˈræbɪt/'], ['ta__b__le', '/ˈteɪbl/'], ['neigh__b__our', '/ˈneɪbə/'], ['__b__eautiful', '/ˈbjuːtɪfl/']];
const NOB: Sound[] = [['clim__b__', '/klaɪm/'], ['com__b__', '/kəʊm/'], ['lam__b__', '/læm/'], ['thum__b__', '/θʌm/'], ['dou__b__t', '/daʊt/'], ['de__b__t', '/det/']];
const NOP: Sound[] = [['cu__p__board', '/ˈkʌbəd/'], ['ras__p__berry', '/ˈrɑːzbəri/'], ['recei__p__t', '/rɪˈsiːt/']];
const PH: Sound[] = [['__ph__one', '/fəʊn/'], ['__ph__oto', '/ˈfəʊtəʊ/'], ['ele__ph__ant', '/ˈelɪfənt/'], ['al__ph__abet', '/ˈælfəbet/'], ['dol__ph__in', '/ˈdɒlfɪn/'], ['geogra__ph__y', '/dʒiˈɒɡrəfi/']];
const bare = (w: string) => w.replace(/__/g, '');
const PAIRS: [string, string, string][][] = [
  [['pack', '/pæk/', 'gói, xếp đồ'], ['back', '/bæk/', 'cái lưng']], [['pear', '/peə/', 'quả lê'], ['bear', '/beə/', 'con gấu']], [['pig', '/pɪɡ/', 'con lợn'], ['big', '/bɪɡ/', 'to']], [['park', '/pɑːk/', 'công viên'], ['bark', '/bɑːk/', 'sủa']],
  [['pin', '/pɪn/', 'cái ghim'], ['bin', '/bɪn/', 'thùng rác']], [['pea', '/piː/', 'hạt đậu'], ['bee', '/biː/', 'con ong']], [['path', '/pɑːθ/', 'lối đi'], ['bath', '/bɑːθ/', 'bồn tắm']], [['peach', '/piːtʃ/', 'quả đào'], ['beach', '/biːtʃ/', 'bãi biển']],
  [['pet', '/pet/', 'thú cưng'], ['bet', '/bet/', 'cá cược']], [['cap', '/kæp/', 'mũ lưỡi trai'], ['cab', '/kæb/', 'xe taxi']], [['cup', '/kʌp/', 'cái tách'], ['cub', '/kʌb/', 'thú con']], [['rope', '/rəʊp/', 'sợi dây'], ['robe', '/rəʊb/', 'áo choàng']], [['tap', '/tæp/', 'vòi nước'], ['tab', '/tæb/', 'thẻ, nhãn nhỏ']],
];
const full = (w: [string, string, string]) => `**${w[0]}** ${w[1]} (${w[2]})`;
const inLine = (listen: string, sound: string, right: string[], wrong: string[], why: Rich): Q => ({ lv: 3, ask: `Nghe câu rồi chọn tất cả các từ có âm ${sound}.`, listen: [listen], field: { k: 'multi', right, wrong }, steps: [why] });

// Present continuous --------------------------------------------------------
type Verb = [base: string, s: string, ing: string, rest: string];
const VERBS: Verb[] = [
  ['talk', 'talks', 'talking', 'to the teacher'], ['write', 'writes', 'writing', 'in a notebook'], ['run', 'runs', 'running', 'in the playground'], ['swim', 'swims', 'swimming', 'in the pool'], ['make', 'makes', 'making', 'a birthday card'], ['play', 'plays', 'playing', 'badminton'],
  ['read', 'reads', 'reading', 'comics'], ['sit', 'sits', 'sitting', 'under the big tree'], ['dance', 'dances', 'dancing', 'in the hall'], ['clean', 'cleans', 'cleaning', 'the board'], ['listen', 'listens', 'listening', 'to music'], ['draw', 'draws', 'drawing', 'pictures'],
  ['ride', 'rides', 'riding', 'to the lake'], ['take', 'takes', 'taking', 'photos'], ['study', 'studies', 'studying', 'for a test'], ['wait', 'waits', 'waiting', 'for the bus'], ['put', 'puts', 'putting', 'books on the shelf'], ['use', 'uses', 'using', 'the computer'],
];
/** Nobody makes a birthday card every day. */
const DAILY = VERBS.filter((v) => !['make', 'study'].includes(v[0]));
const ING: [string, string][] = [...VERBS.map((v): [string, string] => [v[0], v[2]]), ['have', 'having'], ['come', 'coming'], ['shop', 'shopping'], ['get', 'getting'], ['stop', 'stopping'], ['begin', 'beginning'], ['open', 'opening'], ['visit', 'visiting'], ['eat', 'eating'], ['carry', 'carrying'], ['see', 'seeing'], ['lie', 'lying'], ['fix', 'fixing'], ['cut', 'cutting'], ['smile', 'smiling'], ['help', 'helping']];
const rule = (b: string, i: string): Rich => i === 'lying' ? '**lie** tận cùng ie: đổi ie thành y rồi thêm ing: **lying**.' : i === `${b}ing` ? (/ee$/.test(b) ? `**${b}** tận cùng ee nên giữ nguyên hai chữ e: **${i}**.` : /y$/.test(b) ? `Thêm -ing thì giữ nguyên y: **${i}**. Chỉ khi thêm -es mới có lúc đổi y thành i.` : /[wx]$/.test(b) ? `Chữ ${b.slice(-1)} cuối từ không bao giờ gấp đôi: **${i}**.` : ['listen', 'open', 'visit'].includes(b) ? `**${b}** nhấn âm tiết đầu nên không gấp đôi phụ âm cuối: **${i}**.` : /[aeiou]{2}[^aeiou]$/.test(b) ? `Trước phụ âm cuối có **hai** nguyên âm nên không gấp đôi: **${i}**.` : `**${b}** tận cùng bằng hai phụ âm nên chỉ thêm ing: **${i}**.`)
  : i === `${b.slice(0, -1)}ing` ? `**${b}** tận cùng là e câm nên bỏ e rồi thêm ing: **${i}**.` : `**${b}** kết thúc bằng một nguyên âm + một phụ âm${b === 'begin' ? ', trọng âm ở âm tiết cuối' : ''} nên gấp đôi phụ âm cuối: **${i}**.`;
/** The spelling mistake students make with this verb. */
const badIng = (b: string, i: string) => (i === 'lying' ? 'lieing' : b === 'see' ? 'seing' : i === `${b}ing` ? (/y$/.test(b) ? `${b.slice(0, -1)}ing` : `${b}${b.slice(-1)}ing`) : `${b}ing`);
const ONE = ['He', 'She', 'My sister', 'My brother', 'Lan', 'My cousin', 'The new girl']; const MANY = ['They', 'We', 'My friends', 'Nam and Minh', 'The students', 'The boys'];
const low = (s: string) => s.replace(/^(We|They|My|He|She|The)\b/, (x) => x.toLowerCase());
const NOW = ['now', 'right now', 'at the moment'];
const subject = (r: Rand): [string, string] => { const k = r.int(0, 9); return k === 0 ? ['I', 'am'] : k < 6 ? [r.pick(ONE), 'is'] : [r.pick(MANY), 'are']; };
const beWhy = (s: string, be: string): Rich => (be === 'am' ? '**I** đi với **am**.' : be === 'is' ? `**${s}** là một người nên đi với **is**.` : `**${s}** chỉ nhiều người nên đi với **are**.`);
const conjugate = (r: Rand, lv: Level): Ex => {
  if (lv === 1) { const [b, i] = r.pick(ING); return { ask: `Viết dạng V-ing của động từ **${b}**.`, field: { k: 'blanks', items: [{ label: `${b} →`, answer: i, type: 'text' }] }, steps: [rule(b, i)], slips: { [badIng(b, i)]: 'Nhìn lại mấy chữ cuối của động từ: bỏ e, gấp đôi phụ âm hay giữ nguyên?' } }; }
  const [s, be] = subject(r); const [b, , i, rest] = r.pick(VERBS); const t = r.pick(NOW); const mode = r.int(0, 2);
  if (mode === 0) return { ask: `Chia động từ trong ngoặc ở thì hiện tại tiếp diễn.\n${s} ${GAP} (**${b}**) ${rest} ${t}.`, field: { k: 'blanks', items: [{ answer: `${be} ${i}`, type: 'text', accept: short([`${be} ${i}`]) }] }, steps: [beWhy(s, be), rule(b, i), `Câu đủ: ${s} ${be} ${i} ${rest} ${t}.`], slips: { [i]: 'Thiếu động từ be (am, is, are) trước V-ing.', [`${be} ${b}`]: 'Sau be, động từ phải có đuôi -ing.' } };
  if (mode === 1) return { ask: `Chia động từ trong ngoặc ở thì hiện tại tiếp diễn, dạng phủ định.\n${s} ${GAP} (**not / ${b}**) ${rest} ${t}.`, field: { k: 'blanks', items: [{ answer: `${be} not ${i}`, type: 'text', accept: short([`${be} not ${i}`]) }] }, steps: [beWhy(s, be), `Phủ định: thêm **not** ngay sau be. ${rule(b, i)}`, `Câu đủ: ${s} ${be} not ${i} ${rest} ${t}.${be === 'am' ? '' : ` Viết gọn: ${be === 'is' ? "isn't" : "aren't"} ${i}.`}`], slips: { [`${be === 'is' ? "doesn't" : "don't"} ${i}`]: "Có V-ing thì phủ định bằng be + not, không dùng don't, doesn't.", [`not ${i}`]: 'Thiếu động từ be trước not.' } };
  const [s2, be2] = s === 'I' ? ['They', 'are'] : [s, be]; const Be = be2 === 'is' ? 'Is' : 'Are';
  return { ask: `Điền be và dạng đúng của động từ để được câu hỏi ở thì hiện tại tiếp diễn.\n(1) ${GAP} ${low(s2)} (2) ${GAP} (**${b}**) ${rest} ${t}?`, field: { k: 'blanks', items: [{ label: '(1)', answer: Be, type: 'text' }, { label: '(2)', answer: i, type: 'text' }] }, steps: [beWhy(s2, be2), `Câu hỏi đưa **${Be}** lên trước chủ ngữ, V-ing đứng sau chủ ngữ. ${rule(b, i)}`, `Câu đủ: ${Be} ${low(s2)} ${i} ${rest} ${t}?`] };
};
const watch = (r: Rand, lv: Level): Ex => {
  const list = scene(r);
  if (lv === 1) { const [n, a] = r.pick(list); return { ask: `Nhìn tranh và trả lời.\nWhat is ${n} doing?`, fig: yard(list), field: opts(`${n} is ${act(a)}.`, ...r.mix(list.filter((x) => x[0] !== n)).map((x) => `${n} is ${act(x[1])}.`)), steps: [`Trong tranh, ${n} đang ${a.vi}.`, `Việc đang xảy ra: is + V-ing. Câu đúng: ${n} is **${act(a)}**.`] }; }
  const items = list.map(([n, a], i): [string, boolean, string] => { const right = r.yes(); const other = list[(i + r.int(1, 3)) % 4][1]; const not = r.yes(0.3); return [not ? `${n} isn't ${act(right ? other : a)}.` : `${n} is ${act(right ? a : other)}.`, right, `${n} đang ${a.vi}: ${n} is ${act(a)}.`]; });
  return { ask: 'Nhìn tranh. Các câu sau đúng hay sai?', fig: yard(list), field: { k: 'tf', items }, steps: ['Tìm tên từng bạn trong tranh, xem bạn đó đang làm gì rồi mới so với câu.', "Câu có **isn't** nói bạn đó KHÔNG làm việc ấy, nên câu đúng khi tranh vẽ việc khác."] };
};
const mend = (r: Rand): Ex => {
  const kind = r.int(0, 4); const one = r.yes(0.6); const s = r.pick(one ? ONE : MANY); const be = one ? 'is' : 'are'; const [b, , i, rest] = r.pick(kind === 3 ? VERBS.filter((v) => v[2] !== `${v[0]}ing` || v[0] === 'study') : VERBS); const t = r.pick(NOW); const good = `${s} ${be} ${i} ${rest} ${t}.`;
  if (kind === 0) return { ask: `Câu sau thiếu một từ. Viết lại cả câu cho đúng.\n**${s} ${i} ${rest} ${t}.**`, field: { k: 'blanks', items: [{ answer: good, type: 'text', accept: [...short([good]), good.replace(/ is /, "'s ")] }] }, steps: [`Có V-ing (${i}) mà chưa có **be**. Tiếng Việt nói "đang" bằng một từ, tiếng Anh cần cả be và -ing.`, `${beWhy(s, be)} Câu đúng: ${good}`] };
  const [bad, wrong, right, why]: [string, string, string, Rich] = kind === 1 ? [`${s} ${one ? 'are' : 'is'} ${i} ${rest} ${t}.`, one ? 'are' : 'is', be, beWhy(s, be)] : kind === 2 ? [`${s} ${be} ${b} ${rest} ${t}.`, b, i, `Sau be, việc đang xảy ra phải dùng V-ing. ${rule(b, i)}`] : kind === 3 ? [`${s} ${be} ${badIng(b, i)} ${rest} ${t}.`, badIng(b, i), i, rule(b, i)] : [`${s} ${one ? "doesn't" : "don't"} ${i} ${rest} ${t}.`, one ? "doesn't" : "don't", one ? "isn't" : "aren't", `Động từ có đuôi -ing thì phủ định bằng be + not: **${one ? "isn't" : "aren't"}**. don't, doesn't chỉ đi với động từ nguyên mẫu.`];
  return { ask: `Câu sau có một lỗi ở phần động từ. Tìm từ sai và sửa lại.\n**${bad}**`, field: { k: 'blanks', items: [{ label: 'Từ sai:', answer: wrong, type: 'text' }, { label: 'Sửa thành:', answer: right, type: 'text' }] }, steps: [why, `Câu đúng: ${kind === 4 ? `${s} ${right} ${i} ${rest} ${t}.` : good}`] };
};

// Simple or continuous ------------------------------------------------------
/** Habit: V, V-s, rest; now: base, V-ing, rest, time words. */
const SHIFT: [string, string, string, string, string, string, string][] = [
  ['walk', 'walks', 'to school', 'cycle', 'cycling', '', 'today'], ['have', 'has', 'lunch at home', 'have', 'having', 'lunch at school', 'today'], ['wear', 'wears', 'a uniform', 'wear', 'wearing', 'jeans', 'today'], ['read', 'reads', 'in the evening', 'watch', 'watching', 'a film', 'tonight'],
  ['drink', 'drinks', 'milk for breakfast', 'drink', 'drinking', 'orange juice', 'this morning'], ['play', 'plays', 'football after school', 'play', 'playing', 'chess', 'today'], ['go', 'goes', 'to school by bus', 'walk', 'walking', 'with a friend', 'this morning'], ['sit', 'sits', 'at the back of the class', 'sit', 'sitting', 'at the front', 'this week'],
  ['study', 'studies', 'in the library', 'study', 'studying', 'in the garden', 'today'], ['run', 'runs', 'in the park', 'swim', 'swimming', 'in the pool', 'this morning'], ['speak', 'speaks', 'Vietnamese at home', 'speak', 'speaking', 'English with a guest', 'at the moment'], ['do', 'does', 'homework alone', 'work', 'working', 'with a classmate', 'today'],
];
/** State verbs: base, V-s, rest, meaning. */
const STATE: [string, string, string, string][] = [['want', 'wants', 'a cold drink now', 'muốn'], ['know', 'knows', 'the answer now', 'biết'], ['need', 'needs', 'some help at the moment', 'cần'], ['like', 'likes', 'this song', 'thích'], ['understand', 'understands', 'the lesson now', 'hiểu'], ['want', 'wants', 'to go home now', 'muốn'], ['need', 'needs', 'a new school bag', 'cần'], ['know', 'knows', "my best friend's name", 'biết'], ['remember', 'remembers', 'your phone number', 'nhớ'], ['like', 'likes', 'the new teacher', 'thích']];
const stateIng = (b: string) => `${b === 'like' ? 'lik' : b}ing`;
const who = (r: Rand): [string, boolean] => (r.yes(0.6) ? [r.pick(ONE), true] : [r.pick(MANY), false]);
const pron = (s: string) => (s === 'He' || /brother/.test(s) ? 'he' : s === 'She' || /sister|Lan|girl/.test(s) ? 'she' : s === 'We' ? 'we' : 'they');
const HABIT = ['every day', 'every afternoon', 'every morning'];
const WHEN: Record<string, string> = { today: 'hôm nay', tonight: 'tối nay', 'this morning': 'sáng nay', 'this week': 'tuần này', 'at the moment': 'lúc này' };
const choose = (r: Rand, lv: Level): Ex => {
  const head = 'Chia động từ trong ngoặc: hiện tại đơn hay hiện tại tiếp diễn?';
  if (lv === 2) {
    const [s, one] = who(r); const k = r.int(0, 2);
    if (k === 2) { const [b, f, rest, vi] = r.pick(STATE); const v = one ? f : b; return { ask: `${head}\n${s} ${GAP} (**${b}**) ${rest}.`, field: { k: 'blanks', items: [{ answer: v, type: 'text' }] }, steps: [`**${b}** (${vi}) chỉ trạng thái, không phải một hành động đang làm dở, nên không dùng tiếp diễn dù nói về lúc này.`, `Dùng hiện tại đơn: ${s} **${v}** ${rest}.`], slips: { [`${one ? 'is' : 'are'} ${stateIng(b)}`]: `${b} là động từ chỉ trạng thái, không dùng ở thì tiếp diễn.` } }; }
    const habit = k === 0; const [b, f, i, rest] = r.pick(habit ? DAILY : VERBS); const t = habit ? r.pick(HABIT) : r.pick(NOW.slice(1)); const v = habit ? (one ? f : b) : `${one ? 'is' : 'are'} ${i}`;
    return { ask: `${head}\n${s} ${GAP} (**${b}**) ${rest} ${t}.`, field: { k: 'blanks', items: [{ answer: v, type: 'text', accept: short([v]) }] }, steps: [habit ? `**${t}** cho biết việc lặp đi lặp lại nên dùng hiện tại đơn.` : `**${t}** cho biết việc đang diễn ra lúc nói nên dùng hiện tại tiếp diễn.`, habit ? (one ? `${s} là ngôi thứ ba số ít: **${f}**.` : `${s} không phải ngôi thứ ba số ít nên giữ nguyên **${b}**.`) : `${one ? 'is' : 'are'} + V-ing: **${v}**.`, `Câu đủ: ${s} ${v} ${rest} ${t}.`], slips: { [habit ? `${one ? 'is' : 'are'} ${i}` : one ? f : b]: habit ? `${t} là dấu hiệu của thói quen.` : `${t} là lúc nói, việc đang diễn ra.` } };
  }
  const one = r.yes(0.65); const s = r.pick(one ? ONE.filter((x) => x !== 'My cousin') : MANY); const [b, f, rest, b2, i2, rest2, t] = r.pick(SHIFT); const p = pron(s); const v1 = one ? f : b; const v2 = `${one ? 'is' : 'are'} ${i2}`; const usual = r.pick(['usually', 'often', 'normally']); const tail = rest2 ? ` ${rest2}` : ''; const time = t[0].toUpperCase() + t.slice(1); const flip = r.yes(0.35);
  const say = (x: string, y: string) => (flip ? `${time}, ${low(s)} ${y}${tail}, but ${p} ${usual} ${x} ${rest}.` : `${s} ${usual} ${x} ${rest}, but ${t} ${p} ${y}${tail}.`);
  const [n1, n2] = flip ? ['(2)', '(1)'] : ['(1)', '(2)']; const items = [{ label: n1, answer: v1, type: 'text' as const }, { label: n2, answer: v2, type: 'text' as const, accept: short([v2]) }];
  return { ask: `${head}\n${say(`${n1} ${GAP} (**${b}**)`, `${n2} ${GAP} (**${b2}**)`)}`, field: { k: 'blanks', items: flip ? items.reverse() : items }, steps: [`Chỗ ${n1}: **${usual}** nói về thói quen nên dùng hiện tại đơn: **${v1}**.`, `Chỗ ${n2}: **but** cho thấy ${WHEN[t]} (${t}) khác thường lệ, việc chỉ tạm thời nên dùng tiếp diễn: **${v2}**.`, `Câu đủ: ${say(v1, v2)}`] };
};
const tenseError = (r: Rand): Ex => {
  const [s, one] = who(r); const k = r.int(0, 2); const be = one ? 'is' : 'are'; let [bad, wrong, right, why, good]: string[] = [];
  if (k === 0) { const [b, f, rest, vi] = r.pick(STATE); wrong = `${be} ${stateIng(b)}`; right = one ? f : b; bad = `${s} ${wrong} ${rest}.`; good = `${s} ${right} ${rest}.`; why = `**${b}** (${vi}) là động từ chỉ trạng thái nên không dùng tiếp diễn, kể cả khi nói về lúc này.`; }
  else if (k === 1) { const [b, f, i, rest] = r.pick(DAILY); const t = r.pick(HABIT); wrong = `${be} ${i}`; right = one ? f : b; bad = `${s} ${wrong} ${rest} ${t}.`; good = `${s} ${right} ${rest} ${t}.`; why = `**${t}** nói về việc lặp lại nên dùng hiện tại đơn.`; }
  else { const [b, f, i, rest] = r.pick(VERBS); const seen = s === 'We' ? 'They' : s; wrong = one ? f : b; right = `${be} ${i}`; bad = `Look! ${seen} ${wrong} ${rest}.`; good = `Look! ${seen} ${right} ${rest}.`; why = '**Look!** bảo người nghe nhìn việc đang diễn ra ngay lúc này nên dùng hiện tại tiếp diễn.'; }
  return { ask: `Câu sau dùng sai thì. Chép lại phần động từ sai (đủ cả am, is, are nếu có) rồi sửa.\n**${bad}**`, field: { k: 'blanks', items: [{ label: 'Động từ sai:', answer: wrong, type: 'text', accept: [wrong.split(' ').pop()!] }, { label: 'Sửa thành:', answer: right, type: 'text', accept: short([right]) }] }, steps: [why, `Câu đúng: ${good}`] };
};

// Describing people ---------------------------------------------------------
const describe = (r: Rand): Ex => {
  const list = three(r).slice(0, 2); const tall = r.yes(); list[0][1].tall = tall; list[1][1].tall = !tall; const [n, k] = r.pick(list);
  const say = (x: Look) => `${n} is ${x.tall ? 'tall' : 'short'} and has ${hair(x)}.`;
  return { ask: `Nhìn tranh và chọn câu trả lời đúng.\nWhat does ${n} look like?`, fig: people(list), field: opts(say(k), ...r.mix([say({ ...k, tall: !k.tall }), say({ ...k, curly: !k.curly }), say({ ...k, long: !k.long }), say({ ...k, tall: !k.tall, long: !k.long })])), steps: ['**What does... look like?** hỏi ngoại hình, nên nhìn chiều cao và mái tóc.', `So với bạn bên cạnh, ${n} ${k.tall ? 'cao' : 'thấp'} hơn, và có ${hairVi(k)}. Vậy: ${say(k)}`, 'tall, short khi tả người đi với **is**; mái tóc đi với **has**. Tính từ đứng trước hair.'] };
};

// Listening -----------------------------------------------------------------
const kate = ["Hi, Phong. My cousin Kate is coming to the chess club today, but I'm at the dentist's. Can you meet her?", 'Sure, Mai. What does she look like?', "She's tall and slim. She has short curly hair, and she wears glasses.", 'And what is she like?', "She's a bit shy, but she's very clever. She often wins at chess!", 'What time does she usually get there?', 'At half past three.', "No problem. I'm at the school gate now. Oh, I can see a tall girl. She's carrying a yellow bag.", "Yes, that's her! Thank you, Phong."];
const quan = ['My best friend is Quan. We live on the same street, and we go to school together every day.', "Quan isn't very tall, but he is strong because he swims three times a week. He has short straight hair.", "He is patient, too. When I don't understand a maths lesson, he explains it again and again.", 'This summer, we are staying at a camp near Da Lat.', "At the moment, Quan is making a fire with our teacher, and I'm writing to my parents.", 'We are having a great time here!'];

// Reading -------------------------------------------------------------------
const camp = '**GREEN LAKE SUMMER CAMP**\nAre you between ten and fifteen years old? Do you want to make new friends this summer? Come to Green Lake!\nOur camp is in the mountains, two hours by bus from the city. It is open from 10 June to 25 July, and each group stays for one week. You sleep in a tent with three other campers. In the morning, you learn to swim, cook and read a map. In the afternoon, you play team games. Every evening, we sit around the fire, sing and tell funny stories. Our teachers are active, patient and caring, and everyone speaks English here.\nBring warm clothes and a torch. Leave your phone at home!';
const nga = "**Mai's diary**\nSunday, 12 July\nIt is nine o'clock in the evening, and I am sitting in my room. It is raining outside. I want to write about my best friend, Nga.\nNga is not very tall. She has a round face, long black hair and a lovely smile. She is a bit shy, so she doesn't talk much in class. But with me, she is really funny! She is also hard-working. She gets up at five every day and helps her mother at the market before school. She never says she is tired.\nThis week Nga is staying with her grandparents in Hue, and I miss her a lot. I am making a card for her now.";

const chapter: Chapter = {
  id: 'A6.3', name: 'Bạn bè', lessons: [
    {
      id: 'A6.3.01', title: 'Từ vựng: bạn bè', use: 'Tả ngoại hình và tính cách của một người bạn.', need: ['A6.2.01'],
      core: [
        'Muốn tả một người, em cần hai nhóm từ:',
        { table: [['Nhóm', 'Từ'], ['Ngoại hình (appearance)', 'cheek, shoulder, elbow, curly, straight, slim'], ['Tính cách (personality)', 'active, careful, caring, confident, friendly, funny, hard-working, patient, shy, clever'], ['Người và nơi gặp gỡ', 'best friend, summer camp']] },
        { fig: two, cap: 'Kim is tall. She has long curly hair. Bo is short. He has short straight hair and wears glasses.' },
        { list: ['**be** + tính từ: She **is** slim. He **is** shy.', '**have/has** + tính từ + bộ phận cơ thể: She **has** curly hair.', '**wear** + đồ mang trên người: He **wears** glasses.'] },
      ],
      words,
      why: ['Tóc, mắt, má là thứ mỗi người "có" nên dùng **have**. Cao, thấp, vui tính là "như thế nào" nên dùng **be**.', '**careful** và **caring** cùng gốc care nhưng khác hướng: careful là để ý để không làm hỏng, làm sai; caring là để ý đến người khác.'],
      example: { ask: 'Chọn từ đúng: My sister is very (**hard-working / work hard**).', steps: ['Trước chỗ trống có **is very** nên cần một tính từ.', '**hard-working** là tính từ (chăm chỉ). work hard là động từ + trạng từ (làm việc chăm chỉ).', 'Câu đúng: My sister is very hard-working. Nói cách khác: My sister **works hard**.'] },
      mistakes: ['Lẫn **funny** (buồn cười, hài hước) với **fun** (vui, thú vị). Chuyến đi vui là The trip is **fun**; người hay làm bạn cười là a **funny** person.', 'Đặt tính từ sau danh từ theo tiếng Việt: hair curly. Đúng là **curly hair**.', 'Thấy đuôi -ly thì nghĩ là trạng từ. **friendly** và **curly** là tính từ.'],
      kinds: [
        ...wordLesson,
        { id: 'A6.3.01d', name: 'Nhìn tranh, ghép cụm, tìm từ khác nhóm', lv: [1, 2], gen: (r, lv) => {
          if (lv === 1) return lookAt(r);
          const [frame, right, wrong, meaning, why] = r.pick(PHRASES); return { ask: `Chọn từ ghép đúng với phần còn lại của câu.\n${frame}`, field: opts(right, ...wrong), steps: [why, `Câu đủ: ${frame.replace(GAP, right)} Nghĩa: ${meaning}`] };
        }, bank: [
          odd(['cheek', 'shoulder', 'elbow'], 'slim', 'cheek, shoulder, elbow là danh từ chỉ bộ phận cơ thể; **slim** là tính từ tả vóc người.'),
          odd(['shy', 'clever', 'funny'], 'curly', 'shy, clever, funny tả tính cách; **curly** tả mái tóc, tức là ngoại hình.'),
          odd(['friendly', 'patient', 'confident'], 'personality', 'friendly, patient, confident là tính từ; **personality** (tính cách) là danh từ. Đuôi -ity thường là đuôi danh từ.'),
          odd(['slowly', 'quickly', 'carefully'], 'friendly', 'slowly, quickly, carefully là trạng từ (tính từ + ly); **friendly** là tính từ vì friend là danh từ.'),
          odd(['long', 'curly', 'straight'], 'caring', 'long, curly, straight dùng để tả tóc; **caring** tả tính cách.'),
          odd(['classmate', 'best friend', 'neighbour'], 'summer camp', 'classmate, best friend, neighbour chỉ người; **summer camp** là một nơi.'),
          { lv: 2, ask: 'Ghép mỗi từ với từ trái nghĩa.', field: { k: 'match', pairs: [['curly', 'straight'], ['shy', 'confident'], ['hard-working', 'lazy'], ['tall', 'short']] }, steps: ['curly (xoăn) và straight (thẳng); shy (nhút nhát) và confident (tự tin); hard-working (chăm chỉ) và lazy (lười); tall (cao) và short (thấp).'] },
          { lv: 2, ask: 'Ghép tính cách với việc người đó hay làm.', field: { k: 'match', pairs: [['patient', 'can wait for a long time'], ['caring', 'looks after other people'], ['funny', 'makes people laugh'], ['active', 'loves moving and playing sports']] }, steps: ['Người **patient** (kiên nhẫn) đợi được lâu. Người **caring** (chu đáo) chăm sóc người khác.', 'Người **funny** (hài hước) làm mọi người cười. Người **active** (năng động) thích vận động, chơi thể thao.'] },
          { lv: 2, ask: 'Ghép bộ phận cơ thể với vị trí của nó.', field: { k: 'match', pairs: [['cheek', 'on the side of the face'], ['shoulder', 'between the neck and the arm'], ['elbow', 'in the middle of the arm'], ['knee', 'in the middle of the leg']] }, steps: ['cheek (má) ở bên mặt; shoulder (vai) giữa cổ và cánh tay; elbow (khuỷu tay) giữa cánh tay; knee (đầu gối) giữa chân.'] },
        ] },
        { id: 'A6.3.01e', name: 'Dạng đúng của từ', lv: [3], bank: [
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nShe is waiting ${GAP} for her friend at the gate. (**PATIENT**)`, 'patiently', [], 'Chỗ trống nói cô ấy đợi như thế nào, tức là bổ nghĩa cho động từ waiting, nên cần trạng từ.', 'patient thêm -ly thành **patiently** (một cách kiên nhẫn).'),
          slip(typed(3, `Viết dạng đúng của từ trong ngoặc.\nHe speaks English with great ${GAP}. (**CONFIDENT**)`, 'confidence', [], 'Sau with great cần danh từ.', 'confident (tự tin) đổi -ent thành -ence: **confidence** (sự tự tin).'), { confidently: 'Sau giới từ with và tính từ great cần danh từ, không phải trạng từ.' }),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nPlease be ${GAP} when you cross the road. (**CARE**)`, 'careful', [], 'Sau be cần tính từ. Khi qua đường phải cẩn thận.', 'care thêm -ful thành **careful** (cẩn thận). caring là chu đáo với người khác, không hợp nghĩa.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nMinh makes a lot of mistakes because he is ${GAP}. (**CARE**)`, 'careless', [], 'Sau is cần tính từ. Mắc nhiều lỗi (a lot of mistakes) vì bất cẩn.', 'care thêm -less (không có) thành **careless** (bất cẩn), trái nghĩa với careful.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nMy grandmother has a lovely ${GAP}: she is kind to everyone. (**PERSON**)`, 'personality', [], 'Sau a lovely cần danh từ. Phần sau dấu hai chấm nói về tính tình.', 'person (người) → personal (thuộc cá nhân) → **personality** (tính cách).'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nHe never worries about his ${GAP}. (**APPEAR**)`, 'appearance', [], 'Sau his cần danh từ.', 'appear (xuất hiện, trông có vẻ) thêm -ance thành **appearance** (ngoại hình).'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nTrue ${GAP} is hard to find, so be kind to your best friend. (**FRIEND**)`, 'friendship', [], 'Sau tính từ True cần danh từ làm chủ ngữ của is. Không có a đứng trước nên không dùng friend.', 'Cả câu nói về tình bạn: friend thêm -ship thành **friendship**.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nThe people in this town are very ${GAP}. (**FRIEND**)`, 'friendly', [], 'Sau are very cần tính từ.', 'friend thêm -ly thành **friendly** (thân thiện). Đây là tính từ dù có đuôi -ly.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nThere are many interesting ${GAP} at the summer camp. (**ACTIVE**)`, 'activities', [], 'Sau many interesting cần danh từ số nhiều.', 'active → activity (hoạt động) → số nhiều **activities**: đổi y thành ies.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nHe can't wait for anything. He is so ${GAP}! (**PATIENT**)`, 'impatient', [], 'Câu đầu nói anh ấy không đợi được, nên cần nghĩa trái với patient.', 'Thêm tiền tố im- trước p: **impatient** (thiếu kiên nhẫn).'),
        ] },
      ],
    },
    {
      id: 'A6.3.02', title: 'Ngữ âm: /b/ và /p/', use: 'Phân biệt pack với back, cap với cab.', need: ['A6.3.01'],
      core: [
        { fig: puff },
        'Cả hai âm đều **khép chặt hai môi rồi bật ra**. Khác nhau ở hơi và ở họng.',
        { table: [['Âm', 'Cách đọc', 'Ví dụ'], ['/p/ vô thanh', 'bật hơi mạnh khi đứng đầu từ, họng **không rung**', '**p**en, ha**pp**y, ca**p**'], ['/b/ hữu thanh', 'hơi nhẹ, họng **rung**', '**b**ig, ho**bb**y, ca**b**']] },
        '**Chữ không được đọc:** b trong climb, comb, lamb, thumb, doubt; p trong cupboard, receipt.',
        'Chữ **ph** thường đọc là /f/: phone, photo.',
      ],
      why: ['Đặt tay lên cổ họng khi đọc: /b/ thấy rung, /p/ thì không. Đặt tờ giấy mỏng trước miệng: đọc pen thì giấy bay, đọc Ben thì giấy gần như đứng yên.', 'Ở cuối từ, nguyên âm đứng trước /b/ đọc dài hơn nguyên âm đứng trước /p/. Nghe độ dài đó để phân biệt cab với cap.'],
      example: { ask: 'Từ nào có phần gạch chân đọc khác: clu__b__, clim__b__, jo__b__, ta__b__le?', steps: ['Đọc từng từ: club /klʌb/, climb /klaɪm/, job /dʒɒb/, table /ˈteɪbl/.', 'Chữ b trong **climb** không được đọc. Ba từ còn lại có âm /b/. Chọn climb.'] },
      mistakes: ['Đọc pen thành Ben. Tiếng Việt hầu như không có âm /p/ ở đầu từ nên phải tập bật hơi.', 'Bỏ âm cuối: cap và cab nghe đều thành "ca". Phải khép môi ở cuối từ.', 'Đọc cả chữ b câm: climb là /klaɪm/, không có /b/.'],
      kinds: [
        { id: 'A6.3.02a', name: 'Xếp từ theo âm', lv: [1], gen: (r) => {
          if (r.yes()) { const p = r.yes(); const [w, ipa] = r.pick(p ? PP : BB); return { ask: 'Nghe một từ. Trong từ đó có âm nào?', listen: [`${bare(w)}.`], field: { k: 'choice', options: p ? ['/p/', '/b/'] : ['/b/', '/p/'], show: ['/p/', '/b/'] }, steps: [`Từ nghe được là **${bare(w)}** ${ipa}.`, p ? 'Âm này không làm họng rung: /p/.' : 'Âm này làm họng rung, hơi nhẹ: /b/.'] }; }
          const list = r.mix<readonly [Sound, string]>([[r.pick(PP), '/p/'], [r.pick(BB), '/b/'], [r.pick(PH), '/f/'], [r.pick([...NOB, ...NOP]), 'không đọc']]); return { ask: 'Ghép mỗi từ với cách đọc phần gạch chân.', field: { k: 'match', pairs: list.map(([x, s]) => [x[0], s]) }, steps: [`Phiên âm: ${show(list.map((x) => x[0]))}.`, 'Tìm phần gạch chân trong phiên âm. Không thấy âm nào ứng với chữ đó thì chữ đó câm. ph đọc là /f/.'] };
        } },
        { id: 'A6.3.02b', name: 'Chọn từ phát âm khác', lv: [2, 3], gen: (r, lv) => {
          const p = r.yes(); const same = r.mix(p ? PP : BB).slice(0, 3); const out = r.pick(p ? (lv === 2 ? PH : [...NOP, ...PH]) : NOB); const why = !p ? 'Chữ b đứng sau m ở cuối từ, hoặc trước t, thường là chữ câm.' : PH.includes(out) ? 'Hai chữ ph ghép lại đọc là /f/.' : 'Chữ p trong từ này là chữ câm.';
          if (lv === 2) return { ask: 'Từ nào có phần gạch chân đọc khác ba từ còn lại?', field: opts(out[0], ...same.map((x) => x[0])), steps: [`Ba từ có âm ${p ? '/p/' : '/b/'}: ${show(same)}.`, `Từ khác: ${show([out])}. ${why}`] };
          return { ask: `Từ nào **không** có âm ${p ? '/p/' : '/b/'}?`, field: opts(bare(out[0]), ...same.map((x) => bare(x[0]))), steps: [`Từ nào cũng có chữ ${p ? 'p' : 'b'}, nhưng phải xét âm chứ không xét chữ.`, `Có âm ${p ? '/p/' : '/b/'}: ${same.map(([w, i]) => `${bare(w)} ${i}`).join('; ')}.`, `Không có: **${bare(out[0])}** ${out[1]}. ${why}`] };
        } },
        { id: 'A6.3.02c', name: 'Nghe chọn từ', lv: [2], gen: (r) => {
          const [a, b] = r.mix(PAIRS); const [x, y] = r.yes() ? [a[1], a[0]] : a; const tip = 'Âm /p/ họng không rung, đứng đầu từ thì bật hơi; âm /b/ hơi nhẹ, họng rung.';
          if (r.yes(0.4)) { const same = r.yes(); return { ask: 'Nghe hai từ. Hai từ đó giống nhau hay khác nhau?', listen: [`${x[0]}.`, `${same ? x[0] : y[0]}.`], field: { k: 'choice', options: same ? ['Giống nhau', 'Khác nhau'] : ['Khác nhau', 'Giống nhau'], show: ['Giống nhau', 'Khác nhau'] }, steps: [same ? `Cả hai lần đều là ${full(x)}.` : `Từ thứ nhất là ${full(x)}, từ thứ hai là ${full(y)}.`, tip] }; }
          return { ask: 'Nghe và chọn từ em nghe được.', listen: [`${x[0]}.`], field: opts(x[0], y[0], b[0][0], b[1][0]), steps: [`Từ nghe được là ${full(x)}.`, `Dễ nhầm nhất với ${full(y)}. ${tip}`] };
        } },
        { id: 'A6.3.02d', name: 'Nghe và tìm âm trong câu', lv: [3], bank: [
          inLine('My brother can climb that big tree.', '/b/', ['brother', 'big'], ['climb', 'tree'], 'brother /ˈbrʌðə/ và big /bɪɡ/ có /b/. climb đọc /klaɪm/, chữ b câm. tree không có /b/.'),
          inLine('Please put the paper on top.', '/p/', ['please', 'put', 'paper', 'top'], ['the', 'on'], 'please /pliːz/, put /pʊt/, paper /ˈpeɪpə/, top /tɒp/ đều có /p/. paper có tới hai âm /p/.'),
          inLine('Peter is taking photos of his pet rabbit.', '/p/', ['Peter', 'pet'], ['photos', 'rabbit'], 'Peter /ˈpiːtə/ và pet /pet/ có /p/. photos đọc /ˈfəʊtəʊz/ vì ph là /f/; rabbit /ˈræbɪt/ có /b/.'),
          inLine('Bob combs his black hair before breakfast.', '/b/', ['Bob', 'black', 'before', 'breakfast'], ['combs', 'hair'], 'Bob /bɒb/, black /blæk/, before /bɪˈfɔː/, breakfast /ˈbrekfəst/ có /b/. combs đọc /kəʊmz/, chữ b câm.'),
          inLine('The cups are in the cupboard behind the lamp.', '/p/', ['cups', 'lamp'], ['cupboard', 'behind'], 'cups /kʌps/ và lamp /læmp/ có /p/. cupboard đọc /ˈkʌbəd/: chữ p câm, chỉ nghe /b/. behind /bɪˈhaɪnd/ có /b/.'),
          inLine('A lamb is lying under the brown table.', '/b/', ['brown', 'table'], ['lamb', 'lying'], 'brown /braʊn/ và table /ˈteɪbl/ có /b/. lamb đọc /læm/, chữ b câm.'),
        ] },
      ],
    },
    {
      id: 'A6.3.03', title: 'Thì hiện tại tiếp diễn', use: 'Nói việc đang xảy ra ngay lúc này.', need: ['A6.3.01'],
      formulas: [
        { name: 'Khẳng định', tex: '\\text{S} + \\text{am / is / are} + \\text{V-ing}', when: 'I am; he, she, it is; you, we, they are.', keys: ['present continuous', 'hiện tại tiếp diễn', 'V-ing'] },
        { name: 'Phủ định', tex: '\\text{S} + \\text{am / is / are} + \\text{not} + \\text{V-ing}', when: "Viết gọn: isn't, aren't; I am not viết gọn là I'm not." },
        { name: 'Câu hỏi', tex: '\\text{Am / Is / Are} + \\text{S} + \\text{V-ing ?}', when: 'Có từ để hỏi thì đặt nó lên đầu câu: What are you doing?' },
      ],
      core: [
        { fig: demo, cap: 'Nam is playing football. Mai is reading. Tom is running. Lan is singing.' },
        { table: [['', 'I', 'he, she, it', 'you, we, they'], ['+', "I'**m** read**ing**.", "She'**s** read**ing**.", "They'**re** read**ing**."], ['–', "I'**m not** reading.", "She **isn't** reading.", "They **aren't** reading."], ['?', '**Am** I reading?', '**Is** she reading?', '**Are** they reading?']] },
        'Cách thêm **-ing**:',
        { list: ['Đa số chỉ thêm ing: talk → talking, study → studying.', 'Tận cùng **e câm**: bỏ e: write → writing, make → making.', '**Một nguyên âm + một phụ âm** (động từ một âm tiết): gấp đôi phụ âm: run → running, swim → swimming.', 'Không gấp đôi w, x, y: play → playing. Tận cùng ie: lie → lying.'] },
        'Dấu hiệu: now, right now, at the moment, Look!, Listen!',
      ],
      why: ['Gấp đôi phụ âm để người đọc biết nguyên âm vẫn ngắn: running /ˈrʌnɪŋ/, khác với writing /ˈraɪtɪŋ/ chỉ có một chữ t.', 'Tiếng Việt chỉ cần một từ "đang". Tiếng Anh cần **hai** dấu hiệu: be hợp với chủ ngữ, -ing cho biết việc chưa xong. Thiếu một trong hai là sai.'],
      example: { ask: 'Chia động từ: Look! The girls (**swim**) in the lake.', steps: ['**Look!** cho biết việc đang diễn ra: dùng hiện tại tiếp diễn.', 'The girls là số nhiều nên dùng **are**.', 'swim có một nguyên âm + một phụ âm ở cuối nên gấp đôi m: **swimming**.', 'Câu đúng: Look! The girls **are swimming** in the lake. (Nhìn kìa! Các bạn nữ đang bơi trong hồ.)'] },
      mistakes: ['Quên be: She talking to Nam. Đúng là She **is** talking to Nam.', 'Viết sai V-ing: runing, writeing. Đúng là **running**, **writing**.', "Phủ định bằng don't: They don't playing. Đúng là They **aren't** playing."],
      kinds: [
        { id: 'A6.3.03a', name: 'Chia động từ', lv: [1, 2], gen: conjugate },
        { id: 'A6.3.03b', name: 'Nhìn tranh nói việc đang làm', lv: [1, 2], gen: watch },
        { id: 'A6.3.03c', name: 'Chọn đáp án đúng', lv: [2], bank: [
          q(2, `Listen! Someone ${GAP} the piano.`, 'is playing', ['plays', 'are playing', 'playing'], '**Listen!** cho biết tiếng đàn đang vang lên lúc này nên dùng hiện tại tiếp diễn.', 'Someone (ai đó) được coi là số ít nên dùng **is playing**.'),
          q(2, `"Where's Mum?" - "She ${GAP} dinner in the kitchen."`, 'is cooking', ['cooks', 'cooking', 'is cook'], 'Hỏi mẹ đang ở đâu thì câu đáp nói việc mẹ đang làm lúc này.', 'Phải đủ is và -ing. cooks nói về thói quen; hai phương án còn lại thiếu một trong hai phần.'),
          q(2, `They ${GAP} TV now. They are playing outside.`, "aren't watching", ["don't watching", "isn't watching", 'not watching'], 'Câu sau nói họ đang chơi ngoài trời, vậy lúc này họ không xem TV.', "They đi với are: **aren't watching**. don't không đi với V-ing; not watching thiếu be."),
          q(2, `${GAP} your brother sleeping?`, 'Is', ['Does', 'Are', 'Do'], 'Động từ là sleeping (V-ing) nên câu hỏi phải có be, không dùng Do, Does.', 'your brother là một người: **Is**.'),
          q(2, `What ${GAP} at the moment?`, 'are you doing', ['you are doing', 'do you doing', 'are you do'], 'Sau từ để hỏi What, be đứng trước chủ ngữ: **are you**.', 'you are doing là trật tự câu kể; do you doing dùng sai trợ động từ; are you do thiếu -ing.'),
          q(2, `"Are you studying, Nam?" - "No, ${GAP}."`, "I'm not", ["I don't", "you aren't", "he isn't"], "Câu hỏi bắt đầu bằng Are you nên câu trả lời ngắn dùng I am: No, **I'm not**.", "I don't dùng để đáp câu hỏi Do you...? Hỏi you thì đáp I."),
          q(2, 'Từ nào viết đúng?', 'swimming', ['writting', 'runing', 'makeing'], 'swim có một nguyên âm + một phụ âm ở cuối nên gấp đôi m: **swimming**.', 'Viết đúng ba từ còn lại: writing (bỏ e, một chữ t), running (gấp đôi n), making (bỏ e).'),
          q(2, `Be quiet! The baby ${GAP}.`, 'is sleeping', ['sleeps', 'sleeping', 'are sleeping'], 'Phải giữ yên lặng vì em bé đang ngủ ngay lúc này.', 'The baby là số ít nên dùng **is sleeping**.'),
          q(2, `Nam and his dog ${GAP} in the park right now.`, 'are running', ['is running', 'are runing', 'running'], 'Nam and his dog là hai đối tượng nên dùng **are**. Đừng chỉ nhìn chữ dog đứng sát chỗ trống.', 'run gấp đôi n: running.'),
          q(2, 'Câu nào đúng?', 'She is lying on the sofa.', ['She is lieing on the sofa.', 'She lying on the sofa.', 'She is lie on the sofa.'], 'lie (nằm) tận cùng ie: đổi ie thành y rồi thêm ing: **lying**.', 'lieing sai chính tả; câu She lying thiếu be; câu She is lie thiếu -ing.'),
          q(2, `Why ${GAP}? What's so funny?`, 'are you laughing', ['you are laughing', 'do you laughing', 'are you laugh'], 'Câu sau hỏi có gì buồn cười, nghĩa là người kia đang cười.', 'Câu hỏi cần be trước chủ ngữ và V-ing sau chủ ngữ: Why **are you laughing**?'),
        ] },
        { id: 'A6.3.03d', name: 'Tìm và sửa lỗi', lv: [2], gen: mend },
        { id: 'A6.3.03e', name: 'Đặt câu hỏi và viết câu', lv: [3], bank: [
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nLan is reading **a comic**.', 'What is Lan reading?', ['What is she reading?'], 'a comic là sự vật nên hỏi bằng **What**.', 'Đưa is lên trước Lan, giữ reading: What is Lan reading?'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nThey are going **to the library**.', 'Where are they going?', ['Where are they going to?'], 'to the library là nơi đến nên hỏi bằng **Where**.', 'Đưa are lên trước they: Where are they going?'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\n**Minh** is singing.', 'Who is singing?', [], 'Minh là người và là chủ ngữ nên hỏi bằng **Who**.', 'Who thay ngay vào chỗ chủ ngữ, phần sau giữ nguyên: Who is singing?'),
          typed(3, "Đặt câu hỏi cho phần in đậm.\nThe little girl is crying **because she can't find her cat**.", 'Why is the little girl crying?', ['Why is she crying?', "Why's the little girl crying?", "Why's she crying?"], 'because... là lí do nên hỏi bằng **Why**.', 'Đưa is lên trước the little girl: Why is the little girl crying?'),
          typed(3, 'Đổi thành câu phủ định.\nMy father is watching TV.', "My father isn't watching TV.", ["My father's not watching TV.", "He isn't watching TV."], "Có be thì thêm **not** ngay sau be: is not = isn't.", "Câu mới: My father isn't watching TV. Không dùng doesn't."),
          typed(3, 'Đổi thành câu hỏi Yes/No.\nThe boys are swimming.', 'Are the boys swimming?', ['Are they swimming?'], 'Đưa **are** lên đầu câu, giữ nguyên swimming.', 'Câu mới: Are the boys swimming?'),
          typed(3, 'Viết câu ở thì hiện tại tiếp diễn từ các từ gợi ý.\nthe children / fly / kites / now', 'The children are flying kites now.', ['Now the children are flying kites.', 'Now, the children are flying kites.', 'The children are now flying kites.'], 'the children là số nhiều (của child) nên dùng **are**.', 'fly giữ nguyên y khi thêm ing: The children are flying kites now.'),
          typed(3, 'Viết câu ở thì hiện tại tiếp diễn từ các từ gợi ý.\nmy sister / not / do / her homework', "My sister isn't doing her homework.", ["My sister's not doing her homework."], "my sister đi với is, phủ định là **isn't**.", "Động từ chính là do, vẫn phải thêm ing: My sister isn't **doing** her homework."),
        ] },
      ],
    },
    {
      id: 'A6.3.04', title: 'Hiện tại đơn hay hiện tại tiếp diễn', use: 'Phân biệt việc thường làm với việc đang làm.', need: ['A6.1.03', 'A6.3.03'],
      core: [
        { fig: axis },
        { table: [['', 'Hiện tại đơn', 'Hiện tại tiếp diễn'], ['Dùng cho', 'thói quen, sự thật', 'việc đang xảy ra, việc tạm thời'], ['Dấu hiệu', 'every day, usually, often, on Mondays', 'now, right now, at the moment, Look!'], ['Ví dụ', 'He usually **walks**.', 'Today he **is cycling**.']] },
        '**Không dùng tiếp diễn** với động từ chỉ trạng thái: like, know, understand, want, need, remember.',
        '**have** nghĩa là "có" thì dùng đơn (She **has** two brothers); nghĩa là "ăn, uống" thì dùng được tiếp diễn (She **is having** lunch).',
        'Các từ today, this week chưa đủ để chọn thì. Hãy xem việc đó có **khác thường lệ** không.',
      ],
      why: ['Tiếp diễn dành cho hành động có lúc bắt đầu, có lúc đang làm dở, có lúc kết thúc. Biết, thích, cần là trạng thái, không "làm dở" được, nên không có đuôi -ing.', 'Câu "He walks to school" không nói lúc này anh ấy đang làm gì. Có thể anh ấy đang ngủ. Câu đó chỉ nói thói quen.'],
      example: { ask: 'Chia động từ: He usually (**walk**) to school, but today he (**cycle**).', steps: ['**usually** nói về thói quen: hiện tại đơn, He là ngôi thứ ba số ít: **walks**.', '**but today** báo hôm nay khác thường lệ, việc tạm thời: hiện tại tiếp diễn: **is cycling**.', 'He usually **walks** to school, but today he **is cycling**. (Anh ấy thường đi bộ đến trường, nhưng hôm nay anh ấy đi xe đạp.)'] },
      mistakes: ['Dùng tiếp diễn với động từ trạng thái: I am knowing the answer. Đúng là I **know** the answer.', 'Thấy today là chọn tiếp diễn. Today is Monday, and we always **wear** uniforms on Mondays: vẫn là thói quen.', 'Trộn hai thì: He is walk, She is goes. Hoặc walks, hoặc is walking.'],
      kinds: [
        { id: 'A6.3.04a', name: 'Chia động từ đúng thì', lv: [2, 3], gen: choose },
        { id: 'A6.3.04b', name: 'Chọn thì theo ngữ cảnh', lv: [2, 3], bank: [
          q(2, `Look! It ${GAP}. Take your umbrella.`, 'is raining', ['rains', 'raining', 'rain'], '**Look!** và lời nhắc mang ô cho biết trời đang mưa.', 'It rains chỉ nói chung là trời hay mưa.'),
          q(2, `I ${GAP} the answer now. It's fifteen.`, 'know', ['am knowing', 'knowing', 'knows'], 'know là động từ trạng thái nên không dùng tiếp diễn dù có now.', 'Chủ ngữ I: giữ nguyên **know**.'),
          q(2, `The sun always ${GAP} in the east.`, 'rises', ['is rising', 'rise', 'rising'], 'Mặt trời mọc ở phía đông là sự thật luôn đúng nên dùng hiện tại đơn.', 'The sun là số ít: **rises**.'),
          q(2, `How often ${GAP} your grandparents?`, 'do you visit', ['are you visiting', 'you visit', 'does you visit'], '**How often** hỏi mức độ thường xuyên, tức là thói quen: hiện tại đơn.', 'you đi với do, và trợ động từ đứng trước chủ ngữ.'),
          q(2, `She ${GAP} two brothers and a sister.`, 'has', ['is having', 'have', 'having'], 'have ở đây nghĩa là "có" (trạng thái) nên không dùng tiếp diễn.', 'She đi với **has**.'),
          { lv: 2, ask: 'Mỗi dấu hiệu thường đi với thì nào?', field: { k: 'match', pairs: [['every morning', 'hiện tại đơn'], ['at the moment', 'hiện tại tiếp diễn'], ['on Fridays', 'hiện tại đơn'], ['Listen!', 'hiện tại tiếp diễn']] }, steps: ['every morning (mỗi sáng) và on Fridays (các thứ Sáu) nói việc lặp lại: hiện tại đơn.', 'at the moment (lúc này) và Listen! (nghe kìa) nói việc đang diễn ra: hiện tại tiếp diễn.'] },
          q(3, `"What does your mother do?" - "${GAP}"`, "She's a nurse.", ["She's cooking dinner.", "She's doing the housework.", "She's in the garden."], '**What does... do?** ở hiện tại đơn là câu hỏi nghề nghiệp.', 'Hai câu cooking dinner và doing the housework đáp cho What is she doing?'),
          q(3, `"What is your mother doing?" - "${GAP}"`, "She's watering the flowers.", ["She's a doctor.", 'She works in a big hospital.', 'She cooks very well.'], '**What is... doing?** hỏi việc đang làm lúc này nên đáp bằng hiện tại tiếp diễn.', "She's a doctor đáp cho câu hỏi nghề nghiệp What does she do?"),
          q(3, `Today is Monday. We always ${GAP} our uniforms on Mondays.`, 'wear', ['are wearing', 'wearing', 'wears'], 'Tuy có today, câu cần điền nói về thói quen: **always**, **on Mondays**. Dùng hiện tại đơn.', 'We giữ nguyên động từ: wear.'),
          q(3, `My uncle lives in Hue, but this week he ${GAP} in Da Nang.`, 'is working', ['works', 'work', 'working'], '**but this week** báo việc tạm thời, khác thường lệ, nên dùng hiện tại tiếp diễn.', 'Việc không cần diễn ra đúng lúc nói, chỉ cần diễn ra quanh thời gian này.'),
          q(3, `Don't call her now. She ${GAP} dinner.`, 'is having', ['has', 'have', 'having'], 'have dinner là ăn tối, một hành động, nên dùng được tiếp diễn.', 'Đừng gọi lúc này vì cô ấy đang ăn: **is having**.'),
          q(3, `Why ${GAP} a coat? It's very hot today!`, 'are you wearing', ['do you wear', 'you are wearing', 'are you wear'], 'Người nói thấy bạn mình đang mặc áo khoác lúc này nên dùng hiện tại tiếp diễn.', 'Câu hỏi đưa are lên trước you: Why **are you wearing** a coat?'),
          q(3, 'Câu nào đúng?', 'I want a glass of water, please.', ['I am wanting some water, please.', 'She is liking her new school.', 'We are needing a new football.'], 'want, like, need là động từ trạng thái, không dùng tiếp diễn.', 'Sửa: She **likes** her new school. We **need** a new football.'),
        ] },
        { id: 'A6.3.04c', name: 'Tìm và sửa lỗi dùng thì', lv: [3], gen: tenseError },
        { id: 'A6.3.04d', name: 'Chia động từ trong đoạn văn', lv: [3], bank: [
          gaps(3, `Chia động từ trong ngoặc: hiện tại đơn hay tiếp diễn?\nDear Mum,\nI (1) ${GAP} (**write**) this letter in my tent. It (2) ${GAP} (**rain**) outside, so we can't swim now. We usually (3) ${GAP} (**get**) up at six and run along the beach. My new friend Ben (4) ${GAP} (**sing**) at the moment. He (5) ${GAP} (**know**) a lot of funny songs!`, [['(1)', 'am writing'], ['(2)', 'is raining'], ['(3)', 'get'], ['(4)', 'is singing'], ['(5)', 'knows']], '(1) Người viết đang viết thư: **am writing**. (2) Không bơi được lúc này vì trời đang mưa: **is raining**.', '(3) usually là thói quen: **get**. (4) at the moment: **is singing**.', '(5) know là động từ trạng thái: **knows**.'),
          gaps(3, `Chia động từ trong ngoặc: hiện tại đơn hay tiếp diễn?\nIt is break time now. Look! Some boys (1) ${GAP} (**play**) football. Mai and Lan (2) ${GAP} (**sit**) under a tree. They often (3) ${GAP} (**read**) there, but today they (4) ${GAP} (**talk**) to a new student. Mr Hung (5) ${GAP} (**not / teach**) now. He (6) ${GAP} (**have**) a cup of tea.`, [['(1)', 'are playing'], ['(2)', 'are sitting'], ['(3)', 'read'], ['(4)', 'are talking'], ['(5)', "isn't teaching"], ['(6)', 'is having']], 'Đoạn văn tả cảnh giờ ra chơi đang diễn ra nên phần lớn dùng tiếp diễn: (1) **are playing**, (2) **are sitting** (gấp đôi t).', '(3) often là thói quen: **read**. (4) but today: khác thường lệ: **are talking**.', "(5) now: **isn't teaching**. (6) have a cup of tea là uống trà, một hành động: **is having**."),
          gaps(3, `Chia động từ trong ngoặc: hiện tại đơn hay tiếp diễn?\nMy cousin Huy is from Can Tho. He is very active. He (1) ${GAP} (**swim**) every morning before school. This month he (2) ${GAP} (**stay**) with us because his parents are away. Right now, he (3) ${GAP} (**help**) my dad in the garden. We all (4) ${GAP} (**like**) him because he always (5) ${GAP} (**make**) us laugh.`, [['(1)', 'swims'], ['(2)', 'is staying'], ['(3)', 'is helping'], ['(4)', 'like'], ['(5)', 'makes']], '(1) every morning là thói quen: **swims**. (2) This month, chỉ vì bố mẹ đi vắng: việc tạm thời: **is staying**.', '(3) Right now: **is helping**. (4) like là động từ trạng thái, We giữ nguyên: **like**.', '(5) always ở đây nói việc lặp lại: **makes**.'),
          gaps(3, `Chia động từ trong ngoặc: hiện tại đơn hay tiếp diễn?\nHoa: Hi, Nick. What (1) ${GAP} (**you / do**) now?\nNick: I (2) ${GAP} (**look**) for my glasses. I (3) ${GAP} (**need**) them to read.\nHoa: (4) ${GAP} (**you / wear**) them every day?\nNick: Yes, I do.\nHoa: Nick, you (5) ${GAP} (**wear**) them now!`, [['(1)', 'are you doing'], ['(2)', 'am looking'], ['(3)', 'need'], ['(4)', 'Do you wear'], ['(5)', 'are wearing']], '(1) Hoa hỏi việc Nick đang làm: What **are you doing**? (2) Nick đang tìm kính: **am looking**.', '(3) need là động từ trạng thái: **need**. (4) every day và câu đáp Yes, I do cho biết câu hỏi ở hiện tại đơn: **Do you wear**.', '(5) now: kính đang ở trên mắt Nick: **are wearing**.'),
          gaps(3, `Điền từ trong khung vào chỗ trống, mỗi từ dùng một lần.\n**is, does, usually, moment, wants, goes**\n\nLinh (1) ${GAP} her homework before dinner. After that, she (2) ${GAP} reads or plays the guitar, and then she (3) ${GAP} to bed at ten. But today is different. At the (4) ${GAP}, Linh (5) ${GAP} packing her bag for summer camp. She (6) ${GAP} to make new friends there.`, [['(1)', 'does'], ['(2)', 'usually'], ['(3)', 'goes'], ['(4)', 'moment'], ['(5)', 'is'], ['(6)', 'wants']], '(1) homework đi với do; Linh là ngôi thứ ba số ít: **does**. (2) Trước động từ reads là chỗ của trạng từ tần suất: **usually**.', '(3) đi ngủ là go to bed: **goes**. (4) **at the moment**: lúc này.', '(5) packing cần be đứng trước: **is**. (6) **wants** to make: want to + động từ.'),
        ] },
      ],
    },
    {
      id: 'A6.3.05', title: 'Giao tiếp và nghe: hỏi ngoại hình, tính cách', use: 'Hỏi và tả một người mà bạn em chưa gặp.', need: ['A6.3.03'],
      core: [
        { table: [['Câu hỏi', 'Hỏi gì', 'Trả lời'], ['**What does** she **look like**?', 'ngoại hình', "She's tall. She has curly hair."], ['**What is** she **like**?', 'chủ yếu là tính cách', "She's friendly and patient."], ['**What does** she **like**?', 'sở thích', 'She likes music.'], ['**How is** she?', 'sức khỏe', "She's very well, thanks."]] },
        "Chỉ một người trong nhóm: **She's the girl with** long hair. (Cô ấy là cô gái tóc dài.)",
        'Thứ tự khi tả tóc: dài ngắn, kiểu, màu: **long curly black** hair.',
      ],
      why: ['**look like** nghĩa là "trông giống, trông như thế nào" nên câu hỏi hướng vào vẻ ngoài.', 'Trong "What is she like?", **like** là giới từ nghĩa là "như thế nào", không phải động từ "thích". Dấu hiệu là câu có **is**. Khi like là động từ "thích" thì câu hỏi dùng **does**.'],
      example: { ask: 'Trả lời: What does your best friend look like? What is he like?', steps: ['Câu đầu có **look like**: tả ngoại hình. He is slim and has short black hair.', 'Câu sau có **is... like**: tả tính cách. He is funny and very caring.'] },
      mistakes: ['Lẫn What does she look like? với What is she like? Có chữ **look** là hỏi vẻ ngoài.', 'Hỏi tính cách bằng How is she? Câu này hỏi sức khỏe.', 'Đáp What is he like? bằng He likes football. Ở đây like không phải là thích.'],
      kinds: [
        { id: 'A6.3.05a', name: 'Hoàn thành hội thoại', lv: [1, 2], bank: [
          q(1, `"What does she look like?" - "${GAP}"`, "She's tall and slim.", ["She's kind and patient.", 'She likes pop music.', "She's fine, thanks."], 'Câu hỏi có **look like** nên tả ngoại hình.', 'kind and patient là tính cách; likes pop music là sở thích; fine là sức khỏe.'),
          q(1, `"What is your brother like?" - "${GAP}"`, "He's shy but very clever.", ['He likes playing football.', "He's fine, thank you.", "He's at school now."], '**What is... like?** hỏi tính cách nên đáp bằng tính từ chỉ tính cách.', 'He likes playing football đáp cho câu What does he like?'),
          q(1, `"How is your grandmother?" - "${GAP}"`, "She's very well, thank you.", ["She's caring and patient.", 'She has short grey hair.', "She's seventy years old."], '**How is...?** hỏi sức khỏe.', 'Hỏi tính cách phải dùng What is she like?, hỏi tuổi phải dùng How old.'),
          q(1, `"What does Mai like?" - "${GAP}"`, 'She likes drawing.', ["She's very friendly.", 'She has black eyes.', 'She looks happy.'], 'Câu có does và không có look nên like là động từ "thích".', "She's very friendly đáp cho What is Mai like?"),
          q(1, `"What colour is his hair?" - "${GAP}"`, "It's brown.", ["They're brown.", "It's very short.", "He's brown."], 'hair (mái tóc) là danh từ không đếm được nên thay bằng **it**.', "It's very short nói về độ dài, không phải màu."),
          q(2, `Lan: "${GAP}"\nNga: "She has a round face and short black hair."`, 'What does your teacher look like?', ['What does your new teacher like?', 'How is your teacher today?', 'How old is your new teacher?'], 'Nga tả khuôn mặt và mái tóc nên Lan đã hỏi về ngoại hình.', 'Thiếu chữ look, câu hỏi chuyển thành hỏi sở thích.'),
          q(2, `Tom: "Which one is your sister in this photo?"\nHoa: "She's the girl ${GAP} long curly hair."`, 'with', ['has', 'have', 'wears'], 'Sau the girl cần giới từ **with** (có, với) để nối với đặc điểm.', "Câu đã có động từ chính là 's (is) nên không thêm has. Tóc cũng không đi với wear."),
          q(2, `Nam: "Is your best friend tall?"\nMinh: "${GAP} He's quite short."`, "No, he isn't.", ["No, he doesn't.", 'Yes, he is.', 'No, he not.'], 'Câu hỏi bắt đầu bằng Is nên đáp bằng **is**. Câu sau nói anh ấy khá thấp nên là No.', "he doesn't đáp cho câu hỏi Does he...?"),
          q(2, `Phong: "What are you doing, Mai?"\nMai: "${GAP} We leave for the camp at two."`, "I'm packing my bag.", ['I pack my bag every day.', "I'm a student.", 'I like going camping.'], 'Phong hỏi việc đang làm nên Mai đáp bằng hiện tại tiếp diễn.', 'I pack my bag every day là thói quen, không cho biết lúc này Mai làm gì.'),
          q(2, `Vy: "Why do you like Hoa?"\nLan: "${GAP}"`, "Because she's caring.", ['Because of she is caring.', 'So she is caring.', 'Because her is caring.'], 'Hỏi Why thì đáp bằng **Because** + chủ ngữ + động từ.', 'because of đi với danh từ; so chỉ kết quả, không chỉ lí do; her không làm chủ ngữ được, phải dùng she.'),
        ] },
        { id: 'A6.3.05b', name: 'Nhìn tranh tả người, sắp xếp hội thoại', lv: [2], gen: describe, bank: [
          order(2, 'Sắp xếp thành hội thoại. Hai bạn nói về bạn cùng lớp mới.', ['Nam: Do you know the new girl in class 6B?', "Mai: No, I don't. What does she look like?", "Nam: She's slim, and she has long straight hair.", 'Mai: And what is she like?', "Nam: She's a bit shy, but she's very friendly."], 'Câu có the new girl mở đầu, vì she ở các câu sau thay cho cô bạn này.', '**look like** được đáp bằng ngoại hình (slim, long straight hair); **What is she like?** được đáp bằng tính cách (shy, friendly). And cho biết đây là câu hỏi thứ hai.'),
          order(2, 'Sắp xếp thành hội thoại khi xem ảnh.', ['Tom: Is this a photo of your family, Linh?', 'Linh: Yes, it is. Can you find my brother?', 'Tom: Is he the boy with curly hair?', "Linh: No, he isn't. That's my cousin. My brother is wearing a red cap.", 'Tom: Oh, I see him! He looks like you.'], 'Câu hỏi về tấm ảnh mở đầu. Linh đố Tom tìm anh trai thì Tom mới đoán.', "No, he isn't đáp cho Is he...?; chi tiết a red cap giúp Tom tìm ra nên câu I see him đứng cuối."),
          order(2, 'Sắp xếp thành hội thoại qua điện thoại.', ['Ben: Hello, Mai. This is Ben. What are you doing?', "Mai: Hi, Ben. I'm making a cake with my mum.", "Ben: That's nice. Is it your birthday?", "Mai: No, it's my best friend's birthday today.", 'Ben: Oh, really? Say happy birthday to her for me!'], 'Lời tự giới thiệu This is Ben mở đầu cuộc gọi.', 'Nghe nói làm bánh thì Ben mới hỏi về sinh nhật; her trong câu cuối là bạn thân của Mai.'),
          order(2, 'Sắp xếp thành hội thoại ở trại hè.', ['Kim: Hi. Are you in tent number three, too?', "An: Yes, I am. I'm An. Nice to meet you.", "Kim: Nice to meet you, too, An. I'm Kim. Who's that tall girl?", "An: That's Sue. She's from London, and she's very funny.", "Kim: Great! Let's go and talk to her."], 'Yes, I am đáp cho Are you...?. too trong Nice to meet you, too cho biết câu này đứng sau lời chào của An.', "That's Sue đáp cho Who's that tall girl?; her trong câu cuối là Sue."),
        ] },
        { id: 'A6.3.05c', name: 'Nghe chọn đáp án', lv: [2], bank: [
          ...heard(kate, [
            q(2, "Mai gọi điện cho Phong nói về người chị em họ tên là Kate. Nghe và trả lời: Why can't Mai meet Kate today?", "She is at the dentist's.", ['She is at the chess club.', 'She is at the school gate.', 'She is at home.'], "Mai nói: I'm **at the dentist's**. (Tôi đang ở phòng khám răng.)", 'chess club là nơi Kate sắp đến; người đứng ở cổng trường là Phong.'),
            q(2, 'Mai gọi điện cho Phong nói về người chị em họ tên là Kate. Nghe và trả lời: What does Kate look like?', 'tall, with short curly hair', ['tall, with long curly hair', 'short, with curly hair', 'tall, with short straight hair'], "Mai nói: She's **tall and slim**. She has **short curly hair**.", 'Chữ short ở đây tả tóc, không tả người.'),
            q(2, 'Mai gọi điện cho Phong nói về người chị em họ tên là Kate. Nghe và trả lời: What is Kate like?', 'shy and clever', ['shy and lazy', 'friendly and funny', 'confident and clever'], "Mai nói: She's **a bit shy**, but she's **very clever**.", 'shy trái nghĩa với confident nên không chọn confident and clever.'),
            q(2, 'Mai gọi điện cho Phong nói về người chị em họ tên là Kate. Nghe và trả lời: What time does Kate usually get there?', '3:30', ['2:30', '3:00', '4:30'], 'Mai nói: At **half past three**.', 'half past three là 3 giờ 30. Đừng chỉ nghe chữ three rồi chọn 3:00.'),
            q(2, 'Mai gọi điện cho Phong nói về người chị em họ tên là Kate. Nghe và trả lời: What is the girl at the gate carrying?', 'a yellow bag', ['a yellow umbrella', 'a chess set', 'a brown bag'], "Phong nói: She's **carrying a yellow bag**.", 'chess có trong bài, nhưng là môn Kate chơi giỏi, không phải thứ cô ấy đang cầm.'),
          ]),
          ...heard(quan, [
            q(2, 'Một bạn kể về người bạn thân tên là Quan. Nghe và trả lời: How often does Quan swim?', 'three times a week', ['twice a week', 'every day', 'at weekends'], 'Bài nói: he **swims three times a week**.', 'every day là việc hai người cùng đi học.'),
            q(2, 'Một bạn kể về người bạn thân tên là Quan. Nghe và trả lời: What does Quan look like?', "He isn't very tall, but he is strong.", ['He is tall and has short curly hair.', "He is tall, but he isn't very strong.", 'He is strong and has long straight hair.'], "Bài nói: Quan **isn't very tall, but he is strong**.", 'Tóc anh ấy là short straight hair: ngắn và thẳng.'),
            q(2, 'Một bạn kể về người bạn thân tên là Quan. Nghe và trả lời: How does Quan help his friend?', 'He explains maths lessons.', ['He gives swimming lessons.', 'He writes letters for him.', 'He makes lunch for him.'], "Bài nói: When I don't understand a **maths lesson**, he **explains** it again and again.", 'Quan biết bơi nhưng bài không nói anh ấy dạy bơi.'),
            q(2, 'Một bạn kể về người bạn thân tên là Quan. Nghe và trả lời: What is Quan doing at the moment?', 'He is making a fire.', ['He is writing to his parents.', 'He is having a swim.', 'He is studying maths.'], 'Bài nói: At the moment, Quan **is making a fire** with our teacher.', 'Người đang viết thư cho bố mẹ là người kể chuyện (I), không phải Quan.'),
          ]),
        ] },
        { id: 'A6.3.05d', name: 'Nghe điền từ', lv: [3], bank: [
          { ...gaps(3, 'Nghe thông báo tìm một em bé bị lạc ở công viên và điền vào phiếu. Mỗi chỗ một từ hoặc một số.', [['Age:', 'six', ['6']], ['Hair: short and', 'curly'], ['Colour of T-shirt:', 'blue'], ['Carrying:', 'ball', ['a ball']]], 'six years old: 6 tuổi; short **curly** hair: tóc ngắn, xoăn.', 'He is wearing a **blue** T-shirt; he is carrying a **ball**. Đây là những thứ em bé đang mặc, đang cầm nên người nói dùng tiếp diễn.'), listen: ['We are looking for a little boy. His name is Ben, and he is six years old.', 'He is slim, and he has short curly hair.', 'He is wearing a blue T-shirt, and he is carrying a ball.', 'Can you see him? Please come to the main gate.'] },
          { ...gaps(3, `Nghe hội thoại và điền từ còn thiếu, mỗi chỗ một từ.\nThe new teacher is (1) ${GAP} and slim.\nShe has long (2) ${GAP} hair.\nShe is very (3) ${GAP} with her students.`, [['(1)', 'tall'], ['(2)', 'black'], ['(3)', 'patient']], "She's **tall** and slim; long **black** hair; very **patient** with us.", 'patient with somebody: kiên nhẫn với ai.'), listen: ['What does your new English teacher look like, Vy?', "She's tall and slim, and she has long black hair.", 'And what is she like?', "She's very patient with us. She never gets angry."] },
          { ...gaps(3, 'Nghe một bạn gọi về nhà từ trại hè và điền vào ghi chú. Mỗi chỗ một từ hoặc một số.', [['People in the tent:', 'four', ['4']], ["New friend's name:", 'Jack'], ['Weather now:', 'sunny'], ['Lunch today:', 'fish']], 'four people in our tent; J, A, C, K là cách đánh vần tên **Jack**.', "It's **sunny** now; we're having **fish** for lunch. chicken là món ngày thường (usually)."), listen: ["Hi, Dad! I'm having a great time at the camp. There are four people in our tent.", "My new friend is Jack. That's J, A, C, K.", "It's sunny now, and the others are playing volleyball.", "We usually have chicken for lunch, but today we're having fish."] },
          { ...gaps(3, `Nghe và điền từ còn thiếu, mỗi chỗ một từ.\nLan and Chi are (1) ${GAP}, but they are very different.\nLan has (2) ${GAP} hair, but Chi's hair is long.\nLan loves (3) ${GAP}, and Chi likes painting.`, [['(1)', 'sisters'], ['(2)', 'short'], ['(3)', 'sports', ['sport']]], 'Lan and Chi are **sisters**: có hai người nên danh từ ở số nhiều.', 'Lan has **short** hair; she loves **sports**.'), listen: ['Lan and Chi are sisters, but they are very different.', "Lan has short hair, and Chi's hair is long.", 'Lan is active and loves sports. Chi is quiet and likes painting.', 'But they are both kind and clever!'] },
        ] },
        { id: 'A6.3.05e', name: 'Nói và đóng vai', lv: [3], bank: [
          own(3, 'Đóng vai hai người: bạn em chưa gặp anh, chị hoặc em họ của em. Bạn hỏi về ngoại hình rồi tính cách, em trả lời. Nói thành tiếng ít nhất sáu câu.', ['Có câu What does he/she look like? và phần tả ngoại hình.', 'Có câu What is he/she like? và phần tả tính cách.', 'Dùng is với tall, slim, friendly; dùng has với hair, eyes, face.', 'Dùng đúng he hoặc she từ đầu đến cuối.'], 'Mẫu: "Tell me about your cousin." - "Her name is My. She\'s eleven." - "What does she look like?" - "She\'s slim, and she has short curly hair." - "What is she like?" - "She\'s active and very funny. We always laugh when she\'s here."'),
          own(3, 'Trò chơi đoán người: tả một bạn trong lớp bằng bốn câu mà không nói tên, để người nghe đoán.', ['Có ít nhất hai câu tả ngoại hình.', 'Có ít nhất một câu tả tính cách.', 'Có một câu nói việc bạn ấy hay làm hoặc đang làm, đúng thì.', 'Không nói tên, kết thúc bằng câu Who is it?'], 'Mẫu: "This person is tall and has short straight hair. He wears glasses. He is very hard-working, and he often helps me with maths. Right now, he is sitting next to the window. Who is it?"'),
          own(3, 'Nhìn quanh em lúc này và nói năm câu về việc mọi người đang làm.', ['Mỗi câu có đủ be và V-ing.', 'Có ít nhất một câu phủ định.', 'Chủ ngữ số ít đi với is, số nhiều đi với are.', "Đọc rõ đuôi -ing và các dạng rút gọn: I'm, she's, they're."], "Mẫu: \"I'm sitting at my desk. My mum is cooking dinner. My little brother isn't doing his homework. He's playing with the cat. Two girls are talking in the street.\""),
          own(3, 'Em ở trại hè và gọi điện về nhà. Nói khoảng nửa phút: nơi em ở, việc thường làm mỗi ngày, việc đang làm lúc này, một người bạn mới.', ['Việc hằng ngày dùng hiện tại đơn.', 'Việc đang làm dùng hiện tại tiếp diễn.', 'Có tả bạn mới: một ý ngoại hình, một ý tính cách.', 'Có lời chào mở đầu và kết thúc.'], "Mẫu: \"Hi, Mum! I'm at the camp near the lake. We get up at six and swim every morning. At the moment, we're making a fire. My new friend is Sam. He's tall and has curly hair. He's a bit shy, but he's very kind. I'm happy here. Bye, Mum!\""),
        ] },
      ],
    },
    {
      id: 'A6.3.06', title: 'Đọc và viết: trại hè và bạn thân', use: 'Đọc quảng cáo trại hè và viết nhật kí về người bạn thân.', need: ['A6.3.01', 'A6.3.04'],
      core: [
        '**Đọc quảng cáo:** thông tin ngắn, nằm rải rác. Tìm theo loại: **ai** được tham gia, **ở đâu**, **khi nào**, **làm gì**, **cần mang gì**.',
        '**Viết nhật kí 40-60 từ về bạn thân** theo năm ý:',
        { list: ['Mở đầu: Dear Diary,', 'Bạn là ai: My best friend is... We are in the same class.', 'Ngoại hình: He/She is... and has...', 'Tính cách, kèm một ví dụ: She is caring. She often helps me with...', 'Lúc này bạn đang làm gì: Now she is...'] },
        'Tính từ đứng **trước** danh từ: long black hair, a round face.',
      ],
      why: ['Nêu tính cách rồi cho một ví dụ thì người đọc mới hình dung được. "He is patient" còn chung chung; "He explains maths to me again and again" cho thấy anh ấy kiên nhẫn thế nào.', 'Việc bạn thường làm viết ở hiện tại đơn, việc bạn đang làm lúc em viết nhật kí thì dùng tiếp diễn.'],
      example: { ask: 'Sửa lỗi trong câu: She is a round face and she has hair long black.', steps: ['Khuôn mặt tròn là thứ cô ấy có nên dùng **has**, không dùng is: She has a round face.', 'Tính từ phải đứng trước danh từ, độ dài trước màu: **long black hair**.', 'Câu đúng: She **has** a round face and **long black hair**. (Cô ấy có khuôn mặt tròn và mái tóc đen dài.)'] },
      mistakes: ['Viết She has hair long theo trật tự tiếng Việt. Đúng là She has **long hair**.', 'Dùng is thay cho has: She is black eyes. Đúng là She **has** black eyes.', 'Đổi he thành she giữa bài. Hãy đọc lại một lượt chỉ để soát he, she, his, her.'],
      kinds: [
        { id: 'A6.3.06a', name: 'Đọc và trả lời câu hỏi', lv: [1, 2], bank: [
          ...read(camp, [
            q(1, 'Where is the camp?', 'in the mountains', ['in the city', 'on a beach', 'near a bus station'], 'Bài viết: Our camp is **in the mountains**.', 'the city chỉ là nơi xe buýt xuất phát.'),
            q(1, 'How long does each group stay?', 'one week', ['two hours', 'three days', 'one month'], 'Bài viết: each group stays for **one week**.', 'two hours là thời gian đi xe buýt.'),
            q(2, 'How many campers are there in each tent?', 'four', ['two', 'three', 'five'], 'You sleep in a tent with **three other** campers: em và ba bạn khác, tổng cộng là bốn.', 'three là số bạn cùng lều, chưa tính em.'),
            q(2, 'What do the campers do in the afternoon?', 'They play team games.', ['They learn to cook.', 'They sing songs.', 'They read maps.'], 'Bài viết: In the afternoon, you **play team games**.', 'Nấu ăn và đọc bản đồ là buổi sáng; hát là buổi tối.'),
            q(2, 'Who can join the camp?', 'a thirteen-year-old girl', ['a seven-year-old boy', 'a sixteen-year-old boy', 'an eighteen-year-old girl'], 'Trại nhận các bạn **between ten and fifteen years old**: từ 10 đến 15 tuổi.', 'Chỉ 13 nằm trong khoảng này.'),
            q(2, 'Why do campers need a torch and warm clothes?', 'They sleep in tents in the mountains.', ['They learn to swim in the morning.', 'They get to the camp by bus.', 'They leave their phones at home.'], 'Trại ở trên núi, ban đêm ngủ lều nên cần áo ấm và đèn pin (torch). Bài không nói thẳng, em phải nối hai chi tiết.', 'Ba ý còn lại có trong bài nhưng không phải lí do.'),
          ]),
          ...read(nga, [
            q(1, 'What time is it now?', "nine o'clock in the evening", ["nine o'clock in the morning", "five o'clock in the morning", "five o'clock in the evening"], "Câu đầu: It is **nine o'clock in the evening**.", 'five là giờ Nga thức dậy hằng ngày.'),
            q(1, 'What does Nga look like?', 'She has a round face and long black hair.', ['She has a round face and short black hair.', 'She is very tall and has long black hair.', 'She has a long face and curly black hair.'], 'Bài viết: She has **a round face, long black hair** and a lovely smile.', 'Nga is not very tall nên câu có very tall là sai.'),
            q(1, 'What does Nga do before school?', 'She helps her mother.', ['She makes cards.', 'She writes in her diary.', 'She visits her grandparents.'], 'Bài viết: She gets up at five every day and **helps her mother at the market before school**.', 'Người làm thiệp và viết nhật kí là Mai.'),
            q(2, 'Where is Nga this week?', 'in Hue', ['at a summer camp', 'at the market', 'in her room'], 'Bài viết: This week Nga is staying with her grandparents **in Hue**.', 'in my room là chỗ Mai đang ngồi.'),
            q(2, "Why doesn't Nga talk much in class?", 'because she is shy', ['because she is tired', 'because she is funny', 'because she is ill'], "Bài viết: She is **a bit shy, so** she doesn't talk much in class.", 'Bài có chữ tired, nhưng là She never says she is tired.'),
            q(2, 'What is Mai making now?', 'something for Nga', ['something for her mother', 'something for her grandparents', 'something for her class'], 'Câu cuối: I **am making a card for her** now. her chính là Nga.', 'mother và grandparents trong bài là của Nga, không phải người nhận tấm thiệp.'),
          ]),
        ] },
        { id: 'A6.3.06b', name: 'Đọc đúng hay sai', lv: [2], bank: [
          ...read(camp, [
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['The camp is open in August.', false, 'Trại mở from 10 June to 25 July, tức là đến hết ngày 25 tháng Bảy.'], ['Campers learn to swim in the morning.', true, 'In the morning, you learn to swim, cook and read a map.'], ['Campers sit around the fire every evening.', true, 'Every evening, we sit around the fire.'], ['Campers need to bring a phone.', false, 'Leave your phone at home: hãy để điện thoại ở nhà.']], 'Tìm từ khóa của từng câu trong bài: August, swim, fire, phone rồi so chi tiết.'),
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['You can get to the camp by bus.', true, 'two hours by bus from the city: đi xe buýt hai giờ.'], ['The teachers at the camp are patient.', true, 'Our teachers are active, patient and caring.'], ['Campers speak only Vietnamese there.', false, 'everyone speaks English here.'], ['Each camper has a tent for himself or herself.', false, 'You sleep in a tent with three other campers: ngủ chung lều.']], 'Câu về lều sai vì mỗi lều có bốn người.'),
          ]),
          ...read(nga, [
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['The weather is nice this evening.', false, 'It is raining outside: trời đang mưa.'], ['Nga is hard-working.', true, 'She is also hard-working. Ngày nào Nga cũng dậy lúc năm giờ giúp mẹ.'], ['Nga often says she is tired.', false, 'She never says she is tired: never ngược với often.'], ['Nga makes Mai laugh.', true, 'with me, she is really funny: funny là làm người khác cười.']], 'Chú ý từ never, và cách nói khác đi: really funny = makes Mai laugh.'),
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['Mai is sitting in her room.', true, 'I am sitting in my room.'], ['Nga is very tall.', false, 'Nga is not very tall.'], ["Nga's grandparents live in Hue.", true, 'Nga is staying with her grandparents in Hue.'], ['Nga is with Mai now.', false, 'Nga đang ở Huế và Mai nhớ cô ấy (I miss her a lot).']], 'Câu cuối phải suy ra: đã nhớ nhau thì không ở cạnh nhau.'),
          ]),
        ] },
        { id: 'A6.3.06c', name: 'Điền từ vào đoạn văn', lv: [3], bank: [
          gaps(3, `Điền từ trong khung vào chỗ trống, mỗi từ dùng một lần.\n**patient, straight, with, has, playing, best**\n\nThis is a photo of my (1) ${GAP} friend, Duy. He is the boy (2) ${GAP} the red cap. He (3) ${GAP} big brown eyes and short (4) ${GAP} hair. In this photo, he is (5) ${GAP} the guitar. Duy is teaching me the guitar, too. I am not very good at it, but he is always (6) ${GAP} with me.`, [['(1)', 'best'], ['(2)', 'with'], ['(3)', 'has'], ['(4)', 'straight'], ['(5)', 'playing'], ['(6)', 'patient']], '(1) **best** friend: bạn thân nhất. (2) the boy **with** the red cap: cậu bé đội mũ đỏ.', '(3) Có đôi mắt to: **has**. (4) Trước hair cần tính từ tả tóc: **straight**.', '(5) is + V-ing: **playing** the guitar. (6) Em chơi chưa giỏi mà bạn vẫn dạy: **patient**.'),
          gaps(3, `Điền từ trong khung vào chỗ trống, mỗi từ dùng một lần.\n**camp, clothes, friends, get, tents, tell**\n\nEvery July, I go to a summer (1) ${GAP} near the sea. We sleep in big (2) ${GAP} on the beach. We (3) ${GAP} up early and swim before breakfast. In the evening, we sit together and (4) ${GAP} stories. It is a good place to make new (5) ${GAP}. Remember to bring warm (6) ${GAP} because it is cold at night.`, [['(1)', 'camp'], ['(2)', 'tents'], ['(3)', 'get'], ['(4)', 'tell'], ['(5)', 'friends'], ['(6)', 'clothes']], '(1) summer **camp**: trại hè. (2) sleep in **tents**: ngủ trong lều.', '(3) **get** up: thức dậy. (4) **tell** stories: kể chuyện, không dùng say.', '(5) make **friends**: kết bạn. (6) warm **clothes**: quần áo ấm.'),
          gaps(3, `Điền dạng đúng của động từ trong ngoặc, thì hiện tại đơn hoặc hiện tại tiếp diễn.\nMy friend An (1) ${GAP} (**like**) animals. He (2) ${GAP} (**have**) two dogs and a rabbit. Every afternoon, he (3) ${GAP} (**take**) the dogs to the park. But An is ill today, so at the moment I (4) ${GAP} (**walk**) his dogs for him. Look! They (5) ${GAP} (**run**) after a ball.`, [['(1)', 'likes'], ['(2)', 'has'], ['(3)', 'takes'], ['(4)', 'am walking'], ['(5)', 'are running']], '(1), (2) like và have (có) chỉ trạng thái: **likes**, **has**. (3) Every afternoon: **takes**.', '(4) at the moment: **am walking**. walk a dog là dắt chó đi dạo.', '(5) Look!: **are running**, gấp đôi n.'),
          gaps(3, `Điền vào mỗi chỗ một từ thích hợp, chữ cái đầu cho sẵn. Viết đủ cả từ.\nHi Lucy,\nThank you for your email. You want to know about my sister. Well, she is tall and she (1) h${GAP} long hair. She (2) w${GAP} glasses when she reads. She is good (3) a${GAP} drawing. She can be shy, (4) b${GAP} she is very funny at home. At the moment, she (5) i${GAP} drawing a picture of you!\nLove, Mai`, [['(1)', 'has'], ['(2)', 'wears'], ['(3)', 'at'], ['(4)', 'but'], ['(5)', 'is']], '(1) **has** long hair. (2) **wears** glasses: She là ngôi thứ ba số ít nên có s.', '(3) good **at** + V-ing. (4) shy và funny trái chiều nên nối bằng **but**.', '(5) At the moment và drawing: thiếu be: **is**.'),
        ] },
        { id: 'A6.3.06d', name: 'Ý chính, tiêu đề và thông báo', lv: [3], bank: [
          ...read(camp, [q(3, 'What is the purpose of the text?', 'to invite young people to a camp', ['to sell tents and warm clothes', 'to teach people how to swim', 'to tell a story about a camper'], 'Bài mở đầu bằng câu hỏi với người đọc và lời gọi **Come to Green Lake!**, rồi giới thiệu hoạt động: đây là quảng cáo mời tham gia trại.', 'Quần áo ấm, bơi lội chỉ là chi tiết trong bài.')]),
          ...read(nga, [q(3, 'What is the best title for this page of the diary?', 'My best friend, Nga', ['A rainy evening in Hue', 'A day at the market', 'How to make a card'], 'Hầu hết các câu nói về Nga: ngoại hình, tính cách, tuần này ở đâu.', 'Mưa, chợ và tấm thiệp mỗi thứ chỉ được nhắc một lần. Mai cũng không ở Huế.')]),
          ...read("A good friend is not always the person who makes you laugh. When you have a problem, a good friend listens to you. He or she tells you the truth, even when you don't want to hear it. Good friends don't talk about your secrets with other people, and they are happy when you do well.", [q(3, 'What is the text mainly about?', 'what good friends are like', ['how to tell funny stories', 'how to keep a secret', 'why people have problems'], 'Mỗi câu nêu một đặc điểm của người bạn tốt: biết lắng nghe, nói thật, giữ bí mật, mừng cho bạn.', 'Bí mật (secrets), rắc rối (a problem) chỉ là ví dụ trong từng câu.')]),
          ...read("**LOST CAT**\nHer name is Miu. She is small and white, with one black ear. She is shy with strangers, so please don't run after her. If you see her, tell Lan at house number 9.", [q(3, 'You see the cat in the street. What does the notice ask you to do?', 'tell Lan', ['run after the cat', 'take the cat home', 'give the cat some milk'], 'Câu cuối: If you see her, **tell Lan** at house number 9.', "Thông báo dặn please **don't** run after her.")]),
          ...read("**DRAMA CLUB**\nWe are looking for new members! Are you confident and funny? Do you like telling stories? Come to room 8 on Friday at 4 p.m. You don't need any experience.", [q(3, 'Which sentence is true about the club?', 'New members can be beginners.', ['New members must act very well.', 'The club meets on Friday morning.', 'The club is only for shy people.'], "**You don't need any experience**: không cần kinh nghiệm, tức là người mới bắt đầu cũng được.", '4 p.m. là buổi chiều; câu lạc bộ tìm người confident, ngược với shy.')]),
          ...read("Hi Phong, I'm at the bus stop with my cousin, but the bus is late. We can't get to the camp at nine. Please tell the teacher and keep two places for us. Thanks, Minh", [q(3, 'Why does Minh write this message?', 'to say that they will be late', ['to say that he is ill today', 'to ask Phong for a bus ticket', 'to invite Phong to the camp'], "Minh viết: the bus is late, **we can't get to the camp at nine**. Minh báo sẽ đến muộn và nhờ Phong nói lại với giáo viên.", 'two places là hai chỗ giữ trước, không phải vé xe.')]),
        ] },
        { id: 'A6.3.06e', name: 'Viết câu và viết đoạn', lv: [2, 3], bank: [
          q(2, 'Câu nào viết đúng?', 'She has long black hair.', ['She has hair long black.', 'She is long black hair.', 'She has black long hair.'], 'Mái tóc đi với **has**; tính từ đứng trước danh từ; độ dài đứng trước màu sắc.', 'black long hair sai thứ tự hai tính từ.'),
          q(2, 'Câu nào viết đúng?', 'He is tall and has brown eyes.', ['He has tall and brown eyes.', 'He is tall and brown eyes.', 'He is tall and has eyes brown.'], 'tall đi với **is**, eyes đi với **has**. Mỗi phần cần động từ riêng.', 'Câu He is tall and brown eyes thiếu has nên thành "anh ấy là đôi mắt nâu".'),
          q(2, 'Câu nào nối ý đúng?', 'Linh is shy, but she is very funny with me.', ['Linh is shy because she is very funny with me.', 'Linh is shy, so she is very funny with me.', 'Linh is shy, or she is very funny with me.'], 'Nhút nhát và hài hước là hai ý trái chiều nên nối bằng **but**.', 'because chỉ lí do, so chỉ kết quả, or chỉ sự lựa chọn.'),
          q(2, 'Câu nào hợp nhất để viết tiếp sau câu "My friend Bao is very caring."?', 'He often looks after his sister.', ['He has short straight hair.', "He gets up at six o'clock every day.", 'He is much taller than me.'], 'caring là biết quan tâm, nên câu tiếp theo cần một ví dụ về việc chăm sóc người khác.', 'Ba câu kia đúng ngữ pháp nhưng không giải thích cho ý caring.'),
          order(3, 'Sắp xếp các câu thành trang nhật kí về bạn thân.', ['Dear Diary, today I want to write about my best friend, Trang.', 'She is slim, and she has short curly hair.', 'She is also very caring.', 'For example, she always visits me when I am ill.', 'I am so lucky to have a friend like her.'], 'Lời mở đầu Dear Diary và tên bạn đứng đầu; she ở các câu sau thay cho Trang.', 'also cho biết câu về tính cách đứng sau câu ngoại hình; For example nêu ví dụ cho caring; câu cảm nghĩ kết bài.'),
          order(3, 'Sắp xếp các câu thành đoạn văn viết từ trại hè.', ['I am writing to you from my summer camp.', 'We are staying in tents next to a small river.', 'Every morning, we swim in it before breakfast.', 'But today it is raining, so we are making cards in the big tent.', 'This one is for you!'], 'Câu giới thiệu nơi viết đứng đầu. it trong swim in it thay cho a small river.', 'But today trái với Every morning nên đứng ngay sau. This one = this card, phải đứng sau khi nhắc tới cards.'),
          own(3, 'Viết trang nhật kí 40-60 từ về người bạn thân nhất. Gợi ý: bạn là ai, ngoại hình, tính cách kèm một ví dụ, lúc này bạn đang làm gì.', ['Có đủ bốn ý trong gợi ý, khoảng 40-60 từ.', 'Tính từ đứng trước danh từ: long hair, a round face.', 'Việc thường làm dùng hiện tại đơn, việc đang làm dùng tiếp diễn.', 'Dùng thống nhất he, his hoặc she, her.'], 'Bài mẫu (53 từ): Dear Diary, my best friend is Khanh. We sit next to each other in class. He is not very tall, and he has short black hair. Khanh is patient and hard-working. He often helps me with English. It is Sunday today, and he is visiting his uncle in the country. I miss him!', 'Muốn dài hơn, thêm một câu về việc hai bạn hay làm cùng nhau: We usually play badminton after school.'),
          own(3, 'Viết đoạn văn 40-60 từ tả một người trong gia đình em. Gợi ý: đó là ai, ngoại hình, tính cách, việc người đó hay làm cùng em.', ['Câu đầu cho biết người đó là ai.', 'Có ít nhất hai ý ngoại hình, dùng đúng is và has.', 'Có ít nhất hai tính từ chỉ tính cách, nối bằng and hoặc but.', 'Khoảng 40-60 từ; động từ có s/es khi chủ ngữ là he, she.'], 'Bài mẫu (50 từ): I love my grandfather very much. He is seventy years old. He is tall and slim, and he has grey hair. He is quiet but very funny. He often tells me stories about his school days. At weekends, we usually go fishing together. He is patient, but I am not!'),
        ] },
      ],
    },
  ],
};
export default chapter;
