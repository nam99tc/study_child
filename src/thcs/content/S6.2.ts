import { circ, path, rect, seg, svg, text } from '../fig/base';
import { called, group, many, more, naming, oval, pairUp, sort, tube, up, type Part } from '../fig/life6';
import { opts, q, tf, yesNo } from '../kit';
import type { Chapter, Ex } from '../types';

/* ---------- one-celled bodies ---------- */
const EUGLENA: Part[] = [
  { name: 'roi', at: [22, 47], side: 'l', y: 24, note: 'Roi là sợi dài ở đầu trước, xoáy vào nước giúp trùng roi bơi.' },
  { name: 'điểm mắt', at: [84, 46], side: 'l', y: 100, note: 'Điểm mắt màu đỏ ở gần gốc roi, giúp trùng roi nhận biết ánh sáng.' },
  { name: 'nhân', at: [168, 60], side: 'r', y: 100, note: 'Nhân có màng bao bọc nên trùng roi là sinh vật nhân thực.' },
  { name: 'lục lạp', at: [196, 48], side: 'r', y: 24, note: 'Lục lạp màu xanh, giúp trùng roi quang hợp khi có ánh sáng.' },
  { name: 'màng tế bào', at: [237, 61], side: 'r', y: 61, note: 'Màng tế bào bao quanh cơ thể, trao đổi chất với nước xung quanh.' },
];
const euglenaDraw = path('M64 56C78 24 150 18 204 40C222 48 232 54 240 62C226 78 150 104 92 88C74 82 66 72 64 56Z', 'l5 p5') + path('M66 54C52 34 40 66 26 48C18 38 12 50 4 42', 'l1') + circ([84, 46], 5, 'l3 f3') + circ([88, 66], 8, 'l7 p7') + circ([168, 60], 15, 'l6 p6') + circ([168, 60], 4, 'l6') + [[112, 40, -10], [142, 36, 0], [196, 48, 20], [116, 62, 0], [136, 80, 6], [112, 82, 10], [168, 86, -6], [204, 66, -15], [140, 58, 20]].map(([x, y, t]) => oval([x, y], 10, 5, 'l4 p4', t)).join('');
const euglena = (parts: Part[], named = false) => called(248, 120, 'Trùng roi xanh', euglenaDraw, parts, named);

const LITTLE: Record<string, string> = {
  bacteria: rect(20, 34, 72, 34, 'l1 p5', 17) + path('M42 52C44 42 56 42 54 52C54 60 66 60 68 50', 'l6') + path('M92 51C98 40 104 62 112 50', 'l1'),
  euglena: group('translate(2 22) scale(.46)', euglenaDraw),
  paramecium: Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 2 * Math.PI; return seg([58 + 44 * Math.cos(a), 50 + 21 * Math.sin(a)], [58 + 51 * Math.cos(a), 50 + 27 * Math.sin(a)], 'soft'); }).join('') + path('M14 50C14 30 42 27 64 29C90 31 104 40 103 52C102 66 80 73 56 72C32 71 14 66 14 50Z', 'l5 p5') + path('M46 71C48 58 56 54 66 54', 'l1') + oval([74, 45], 12, 7, 'l6 p6', 10) + circ([32, 48], 6, 'l7 p7') + circ([90, 56], 5, 'l7 p7'),
  amoeba: path('M12 40C24 26 34 38 44 24C54 10 66 18 66 30C78 28 92 14 102 26C110 38 88 42 90 54C94 68 108 74 98 84C86 92 76 74 62 80C46 88 40 92 32 82C26 72 40 66 30 58C20 54 4 52 12 40Z', 'l5 p5') + circ([60, 50], 10, 'l6 p6') + circ([42, 48], 5, 'l7 p7') + circ([76, 60], 6, 'l1 p3'),
  chlorella: circ([58, 50], 32, 'l1 p5') + path('M40 30C24 44 28 74 54 76C80 78 88 56 80 44C74 62 48 64 46 46C46 40 44 32 40 30Z', 'l4 p4') + circ([62, 40], 8, 'l6 p6'),
  yeast: oval([50, 54], 28, 22, 'l1 p5') + oval([82, 34], 14, 11, 'l1 p5', -30) + circ([44, 50], 7, 'l6 p6') + circ([60, 60], 8, 'l7 p7'),
};
const row = (items: [string, string][], alt: string) => svg(items.length * 124 + 4, 126, alt, ...items.map(([k, name], i) => group(`translate(${i * 124 + 4} 0)`, LITTLE[k]) + text([i * 124 + 62, 118], name, { size: 14 })));

/* ---------- levels ---------- */
const muscle = (x: number, y: number, s = 1) => group(`translate(${x} ${y}) scale(${s})`, path('M0 0H62L74 -10H82V2L70 12V26H10L0 34H-8V22L-2 14Z', 'l3 p3'), seg([14, 0], [14, 26], 'soft'), seg([24, 0], [24, 26], 'soft'), seg([48, 0], [48, 26], 'soft'), seg([58, 0], [58, 26], 'soft'), oval([36, 13], 8, 5, 'l6 p6'));
const heart = (x: number, y: number, s: number) => group(`translate(${x} ${y}) scale(${s})`, path('M-14 -30V-46M4 -34V-52C4 -60 20 -58 22 -48', 'l3 thick'), path('M-4 -30C-22 -44 -44 -26 -36 0C-28 24 -4 36 12 44C28 26 40 4 34 -16C28 -34 8 -40 -4 -30Z', 'l3 p3'), path('M-2 -28C4 -8 6 14 12 40', 'l3'));
const person = circ([59, 18], 12, 'l1 p5') + path('M46 34C54 31 64 31 72 34C80 36 82 42 84 50L90 74L84 76L74 52V76L78 110H66L60 80L54 110H42L46 76V52L36 76L30 74L36 50C38 42 40 36 46 34Z', 'l1 p5');
const vessels = circ([59, 18], 12, 'soft') + path('M46 34C54 31 64 31 72 34C80 36 82 42 84 50L90 74L84 76L74 52V76L78 110H66L60 80L54 110H42L46 76V52L36 76L30 74L36 50C38 42 40 36 46 34Z', 'soft') + path('M60 44V24M60 50V74L70 106M60 40C72 38 78 44 86 72', 'l3') + path('M57 44V24M57 50V74L48 106M57 40C46 38 42 44 34 72', 'l2') + group('translate(60 46) scale(.17)', path('M-4 -30C-22 -44 -44 -26 -36 0C-28 24 -4 36 12 44C28 26 40 4 34 -16C28 -34 8 -40 -4 -30Z', 'l3 f3'));
const cellBox = (x: number, y: number, w: number, h: number) => rect(x, y, w, h, 'l1 p5', 3) + rect(x + w * 0.36, y + h * 0.36, w * 0.4, h * 0.36, 'l7 p7', w * 0.12) + circ([x + w * 0.26, y + h * 0.2], Math.min(w, h) * 0.14, 'l6 p6') + [[0.68, 0.18, 0], [0.88, 0.52, 90], [0.6, 0.86, 0], [0.18, 0.64, 90]].map(([a, b, t]) => oval([x + w * a, y + h * b], w * 0.12, w * 0.07, 'l4 p4', t)).join('');
const blade = (x: number, y: number, s: number, turn: number) => group(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, path('M0 0C10 -22 44 -26 72 0C44 26 10 22 0 0Z', 'l4 p4'), path('M-14 0H64M16 0L26 -12M16 0L26 12M32 0L44 -13M32 0L44 13', 'l4'));
const shoot = (y: number) => seg([58, y], [58, 18], 'l4 thick') + blade(60, y - 14, 0.5, -28) + blade(56, y - 24, 0.5, 208) + blade(60, y - 42, 0.42, -34) + blade(56, y - 50, 0.4, 214) + blade(58, 22, 0.3, -90);
const STEPS_OF: Record<'heart' | 'tree', { draw: string; name: string }[]> = {
  heart: [{ draw: muscle(21, 42), name: 'tế bào cơ tim' }, { draw: [0, 1, 2].map((k) => [0, 1].map((i) => muscle(10 + i * 49, 16 + k * 32, 0.62)).join('')).join(''), name: 'mô cơ tim' }, { draw: heart(58, 66, 0.9), name: 'tim' }, { draw: vessels, name: 'hệ tuần hoàn' }, { draw: person, name: 'cơ thể người' }],
  tree: [{ draw: cellBox(34, 20, 48, 76), name: 'tế bào thịt lá' }, { draw: [0, 1, 2, 3].map((i) => cellBox(12 + i * 23, 10, 23, 46) + cellBox(12 + i * 23, 56, 23, 46)).join(''), name: 'mô thịt lá' }, { draw: blade(26, 58, 1, 0), name: 'lá' }, { draw: shoot(104), name: 'hệ chồi' }, { draw: shoot(74) + seg([10, 74], [108, 74], 'soft') + path('M58 74V110M58 82C48 86 40 92 34 102M58 84C68 88 76 94 82 104M58 94C52 98 50 102 48 108', 'l5'), name: 'cây đậu' }],
};
const ladder = (k: 'heart' | 'tree', order: number[], names: string[]) => svg(order.length * 126 + 4, 146, k === 'heart' ? 'Năm hình về cơ thể người ở các cấp độ khác nhau' : 'Năm hình về cây đậu ở các cấp độ khác nhau', ...order.map((s, i) => group(`translate(${i * 126 + 4} 0)`, rect(1, 1, 116, 118, 'soft', 8), STEPS_OF[k][s].draw) + text([i * 126 + 63, 138], names[i], { size: 14 })));

/* ---------- plant and human body ---------- */
const TREE: (Part & { job: string; sys: 'hệ chồi' | 'hệ rễ' })[] = [
  { name: 'hoa', at: [112, 36], side: 'r', y: 26, note: 'Hoa là cơ quan sinh sản, thuộc hệ chồi.', job: 'Sinh sản, tạo ra quả và hạt', sys: 'hệ chồi' },
  { name: 'quả', at: [58, 118], side: 'l', y: 96, note: 'Quả do hoa phát triển thành, chứa và bảo vệ hạt, thuộc hệ chồi.', job: 'Chứa và bảo vệ hạt', sys: 'hệ chồi' },
  { name: 'lá', at: [170, 122], side: 'r', y: 100, note: 'Lá là nơi quang hợp chủ yếu của cây, thuộc hệ chồi.', job: 'Quang hợp, tạo chất hữu cơ', sys: 'hệ chồi' },
  { name: 'thân', at: [110, 206], side: 'r', y: 190, note: 'Thân nâng đỡ lá, hoa, quả và vận chuyển các chất, thuộc hệ chồi.', job: 'Nâng đỡ và vận chuyển các chất', sys: 'hệ chồi' },
  { name: 'rễ', at: [110, 282], side: 'l', y: 280, note: 'Rễ nằm dưới đất, hút nước và chất khoáng, giữ cây đứng vững. Rễ thuộc hệ rễ.', job: 'Hút nước, chất khoáng và giữ cây', sys: 'hệ rễ' },
];
const treeDraw = (() => {
  const big = (x: number, y: number, s: number, t: number) => blade(x, y, s, t);
  return [path('M4 236C60 230 160 240 216 234', 'soft'), rect(4, 237, 212, 83, 'fs', 0), tube('M110 238V60', 9, 4), big(116, 134, 1.05, -14), big(104, 170, 1.05, 194), big(116, 190, 0.8, -8), big(114, 88, 0.72, -26),
    path('M110 98C92 92 72 92 60 104', 'l4'), circ([58, 118], 17, 'l3 p3'), path('M58 101L50 96M58 101L58 94M58 101L67 97', 'l4'),
    ...[0, 72, 144, 216, 288].map((a) => oval([110 + 15 * Math.sin((a * Math.PI) / 180), 36 - 15 * Math.cos((a * Math.PI) / 180)], 9, 11, 'l5 p5', a)), circ([110, 36], 8, 'l5 f5'), path('M110 62V52', 'l4 thick'),
    path('M106 238C106 268 108 292 110 314C112 292 114 268 114 238Z', 'l5 p5'), path('M107 250C92 254 74 262 62 280M108 266C94 272 84 284 78 300M113 254C130 258 146 266 158 284M112 272C126 278 136 290 142 304M80 266C70 266 60 268 50 274M138 264C150 264 160 268 170 274', 'l5')].join('');
})();
const tree = (parts: Part[], named = false) => called(220, 322, 'Cây có rễ, thân, lá, hoa, quả', treeDraw, parts, named);

const BODY: (Part & { sys: string })[] = [
  { name: 'não', at: [92, 36], side: 'r', y: 28, note: 'Não nằm trong hộp sọ, thuộc **hệ thần kinh**.', sys: 'hệ thần kinh' },
  { name: 'phổi', at: [42, 184], side: 'l', y: 150, note: 'Hai lá phổi nằm hai bên khoang ngực, thuộc **hệ hô hấp**.', sys: 'hệ hô hấp' },
  { name: 'tim', at: [100, 208], side: 'r', y: 176, note: 'Tim nằm giữa hai lá phổi, hơi lệch về bên trái cơ thể, thuộc **hệ tuần hoàn**.', sys: 'hệ tuần hoàn' },
  { name: 'gan', at: [50, 254], side: 'l', y: 216, note: 'Gan nằm bên phải cơ thể, dưới phổi. Gan tiết dịch mật giúp tiêu hóa nên được xếp vào **hệ tiêu hóa**.', sys: 'hệ tiêu hóa' },
  { name: 'dạ dày', at: [132, 262], side: 'r', y: 240, note: 'Dạ dày là túi chứa thức ăn, nằm bên trái cơ thể, thuộc **hệ tiêu hóa**.', sys: 'hệ tiêu hóa' },
  { name: 'thận', at: [32, 302], side: 'l', y: 282, note: 'Hai quả thận nằm phía sau khoang bụng (vẽ nét đứt), lọc máu tạo nước tiểu, thuộc **hệ bài tiết**.', sys: 'hệ bài tiết' },
  { name: 'ruột', at: [106, 338], side: 'r', y: 316, note: 'Ruột cuộn khúc trong bụng, thuộc **hệ tiêu hóa**.', sys: 'hệ tiêu hóa' },
  { name: 'bóng đái', at: [74, 388], side: 'l', y: 366, note: 'Bóng đái nằm thấp nhất, chứa nước tiểu, thuộc **hệ bài tiết**.', sys: 'hệ bài tiết' },
];
const kidney = (x: number, s: number) => path(`M${x} 284C${x + 13 * s} 282 ${x + 16 * s} 318 ${x} 320C${x - 8 * s} 320 ${x - 3 * s} 308 ${x - 3 * s} 302C${x - 3 * s} 296 ${x - 8 * s} 284 ${x} 284Z`, 'l7 p7 dash');
const bodyDraw = [
  circ([80, 52], 36, 'soft'), path('M66 85V104C52 116 14 112 2 130C-6 146 0 190 8 230C14 262 8 300 2 340L6 414M94 85V104C108 116 146 112 158 130C166 146 160 190 152 230C146 262 152 300 158 340L154 414', 'soft'),
  path('M52 50C48 28 66 20 80 21C94 20 112 28 108 50C100 58 60 58 52 50Z', 'l6 p6'), path('M80 21V54M64 34C70 30 72 40 66 44M96 34C90 30 88 40 94 44', 'l6'),
  tube('M80 104V140M80 138L62 158M80 138L98 158', 8, 7),
  path('M70 146C50 130 26 160 20 204C18 226 34 228 50 222C64 216 72 208 72 196Z', 'l2 p2'), path('M90 146C110 130 134 160 140 204C142 226 128 228 116 224C116 206 104 192 90 190Z', 'l2 p2'),
  path('M82 194C88 184 98 186 102 194C113 199 112 214 99 228C86 222 74 208 82 194Z', 'l3 p3'), path('M10 246C40 226 120 226 150 246', 'soft'),
  kidney(36, -1), kidney(124, 1),
  path('M22 250C40 234 76 234 104 240C96 254 76 256 60 270C46 280 26 280 20 270Z', 'l3 p5'), path('M106 240C124 234 142 246 138 266C134 286 108 292 88 284L92 274C106 272 110 256 106 240Z', 'l4 p4'),
  tube('M52 366V300H110V366C110 384 105 392 105 410', 10, 5), tube('M64 316H94A6 6 0 0 1 94 328H68A6 6 0 0 0 68 340H94A6 6 0 0 1 94 352H64', 8, 3),
  path('M80 378C94 378 96 402 80 402C64 402 66 378 80 378Z', 'l7 p7'),
].join('');
const body = (parts: Part[], named = false) => called(160, 418, 'Một số cơ quan ở đầu và thân người', bodyDraw, parts, named);

/* ---------- data ---------- */
interface Being { name: string; one: boolean; pro?: boolean; why: string }
const BEINGS: Being[] = [
  { name: 'vi khuẩn E. coli', one: true, pro: true, why: 'Vi khuẩn E. coli chỉ là một tế bào, chưa có màng nhân.' }, { name: 'vi khuẩn sữa chua', one: true, pro: true, why: 'Mỗi vi khuẩn sữa chua là một tế bào nhân sơ; nhiều con có thể dính thành chuỗi nhưng mỗi con sống riêng.' }, { name: 'vi khuẩn lao', one: true, pro: true, why: 'Vi khuẩn lao là cơ thể một tế bào, chưa có màng nhân.' },
  { name: 'trùng roi xanh', one: true, why: 'Trùng roi xanh chỉ có một tế bào, có nhân được màng bao bọc.' }, { name: 'trùng đế giày', one: true, why: 'Trùng đế giày dài khoảng 0,2-0,3 mm nhưng chỉ là một tế bào, có nhân được màng bao bọc.' }, { name: 'trùng biến hình', one: true, why: 'Trùng biến hình là một tế bào mềm, luôn đổi hình dạng, có nhân được màng bao bọc.' }, { name: 'tảo lục đơn bào', one: true, why: 'Tên đã nói rõ: cơ thể chỉ có một tế bào. Tế bào này có nhân hoàn chỉnh và lục lạp.' }, { name: 'nấm men', one: true, why: 'Nấm men là loại nấm chỉ có một tế bào, có nhân được màng bao bọc.' }, { name: 'trùng sốt rét', one: true, why: 'Trùng sốt rét là cơ thể một tế bào sống nhờ trong máu người, có nhân được màng bao bọc.' },
  { name: 'cây lúa', one: false, why: 'Lúa có nhiều tế bào, chia thành rễ, thân, lá, bông.' }, { name: 'cây rêu', one: false, why: 'Rêu tuy rất nhỏ nhưng có nhiều tế bào, có thân và lá.' }, { name: 'nấm rơm', one: false, why: 'Cây nấm rơm gồm rất nhiều tế bào xếp thành sợi.' }, { name: 'con kiến', one: false, why: 'Kiến nhỏ nhưng có nhiều tế bào, có chân, mắt, râu, ruột.' }, { name: 'giun đất', one: false, why: 'Giun đất có nhiều tế bào, có da, cơ, ruột.' }, { name: 'cá chép', one: false, why: 'Cá chép có nhiều tế bào và nhiều cơ quan.' }, { name: 'con người', one: false, why: 'Cơ thể người có hàng chục nghìn tỉ tế bào.' }, { name: 'con muỗi', one: false, why: 'Muỗi nhỏ nhưng có nhiều tế bào, có cánh, chân, vòi.' }, { name: 'cây bèo tấm', one: false, why: 'Bèo tấm chỉ vài milimét nhưng có nhiều tế bào, có rễ.' },
];
const LV = ['Tế bào', 'Mô', 'Cơ quan', 'Hệ cơ quan', 'Cơ thể'];
const THINGS: [name: string, level: number, why: string][] = [
  ['hồng cầu', 0, 'Hồng cầu là một tế bào trong máu.'], ['tế bào thần kinh', 0, 'Đây là một tế bào riêng lẻ, nhiều tế bào như vậy mới tạo thành mô.'], ['lông hút ở rễ cây', 0, 'Mỗi lông hút là phần kéo dài của một tế bào biểu bì rễ.'],
  ['máu', 1, 'Máu gồm nhiều tế bào máu trong chất lỏng, cùng làm việc vận chuyển, bảo vệ. Máu là **mô**, không phải cơ quan.'], ['lớp biểu bì bóc từ vảy hành', 1, 'Nhiều tế bào giống nhau xếp thành lớp, cùng che chở nên là mô.'], ['lớp mỡ dưới da', 1, 'Nhiều tế bào mỡ giống nhau cùng dự trữ chất béo tạo thành mô mỡ.'], ['sụn ở vành tai', 1, 'Sụn gồm các tế bào sụn cùng làm nhiệm vụ nâng đỡ, đó là mô sụn.'], ['lớp cơ ở thành dạ dày', 1, 'Nhiều tế bào cơ cùng co bóp tạo thành mô cơ, là một phần của dạ dày.'],
  ['tim', 2, 'Tim gồm mô cơ, mô liên kết, mô thần kinh... cùng làm việc bơm máu nên là cơ quan.'], ['dạ dày', 2, 'Dạ dày gồm nhiều mô cùng làm việc chứa và nghiền thức ăn.'], ['lá cây', 2, 'Lá gồm mô biểu bì, mô thịt lá, mô dẫn nên là cơ quan.'], ['bông hoa', 2, 'Hoa gồm nhiều mô, cùng làm nhiệm vụ sinh sản.'], ['phổi', 2, 'Phổi gồm nhiều mô, cùng làm nhiệm vụ trao đổi khí.'], ['quả thận', 2, 'Thận gồm nhiều mô, cùng lọc máu tạo nước tiểu.'],
  ['tim cùng toàn bộ mạch máu', 3, 'Tim và mạch máu là nhiều cơ quan cùng vận chuyển máu: hệ tuần hoàn.'], ['toàn bộ thân, lá, hoa, quả của cây', 3, 'Nhiều cơ quan trên mặt đất hợp thành hệ chồi.'], ['mũi, khí quản, phế quản và phổi', 3, 'Các cơ quan này cùng làm nhiệm vụ hô hấp: hệ hô hấp.'], ['thận, ống dẫn nước tiểu, bóng đái, ống đái', 3, 'Các cơ quan này cùng tạo và thải nước tiểu: hệ bài tiết.'],
  ['một con ếch', 4, 'Con ếch là một cơ thể hoàn chỉnh, sống độc lập.'], ['một cây ngô', 4, 'Cây ngô có đủ hệ rễ và hệ chồi, là một cơ thể.'], ['một em bé', 4, 'Em bé là một cơ thể gồm đủ các hệ cơ quan.'],
];
const CHAINS: { sys: string; s: string[] }[] = [
  ['tế bào cơ tim', 'mô cơ tim', 'tim', 'hệ tuần hoàn', 'cơ thể người'], ['tế bào thần kinh', 'mô thần kinh', 'não', 'hệ thần kinh', 'cơ thể người'], ['tế bào biểu bì ruột', 'mô biểu bì ruột', 'ruột non', 'hệ tiêu hóa', 'cơ thể người'], ['tế bào cơ dạ dày', 'mô cơ dạ dày', 'dạ dày', 'hệ tiêu hóa', 'cơ thể thỏ'], ['tế bào xương', 'mô xương', 'xương đùi', 'hệ vận động', 'cơ thể ếch'], ['tế bào biểu bì phế nang', 'mô biểu bì phế nang', 'phổi', 'hệ hô hấp', 'cơ thể người'], ['tế bào biểu bì ống thận', 'mô biểu bì ống thận', 'thận', 'hệ bài tiết', 'cơ thể mèo'],
  ['tế bào thịt lá', 'mô thịt lá', 'lá', 'hệ chồi', 'cây đậu'], ['tế bào lông hút', 'mô biểu bì rễ', 'rễ cọc', 'hệ rễ', 'cây cải'], ['tế bào mạch gỗ ở thân', 'mô dẫn ở thân', 'thân cây', 'hệ chồi', 'cây cà chua'],
].map((s) => ({ sys: s[3], s }));
const line = (s: string[]) => s.join(' → ');
/** Organs of one system only, so that a question has one answer. */
const SYSTEMS: { name: string; parts: string[]; job: string }[] = [
  { name: 'hệ vận động', parts: ['xương đùi', 'cơ bắp tay', 'xương sườn'], job: 'giúp cơ thể di chuyển và có hình dạng ổn định' }, { name: 'hệ tuần hoàn', parts: ['tim', 'động mạch', 'tĩnh mạch'], job: 'vận chuyển máu đi khắp cơ thể' }, { name: 'hệ hô hấp', parts: ['khí quản', 'phế quản', 'phổi'], job: 'lấy oxygen và thải carbon dioxide' }, { name: 'hệ tiêu hóa', parts: ['dạ dày', 'ruột non', 'thực quản', 'gan'], job: 'biến đổi thức ăn và hấp thụ chất dinh dưỡng' },
  { name: 'hệ bài tiết', parts: ['thận', 'bóng đái', 'ống dẫn nước tiểu'], job: 'lọc máu và thải nước tiểu' }, { name: 'hệ thần kinh', parts: ['não', 'tủy sống', 'dây thần kinh'], job: 'nhận thông tin và điều khiển cơ thể' }, { name: 'hệ nội tiết', parts: ['tuyến yên', 'tuyến giáp'], job: 'tiết hormone điều hòa hoạt động của cơ thể' }, { name: 'hệ sinh dục', parts: ['tử cung', 'ống dẫn trứng', 'ống dẫn tinh'], job: 'giúp duy trì nòi giống' },
];
const PARTS = ['Rễ', 'Thân', 'Lá', 'Hoa', 'Quả', 'Hạt'];
const FOOD: [name: string, part: number, why: string][] = [
  ['củ cà rốt', 0, 'Củ cà rốt là rễ cái phình to, chứa chất dự trữ, quanh củ có các rễ con.'], ['củ cải trắng', 0, 'Phần ăn được của củ cải trắng chủ yếu là rễ cái phình to.'], ['củ khoai lang', 0, 'Củ khoai lang do rễ phình to, chứa tinh bột.'], ['củ sắn (khoai mì)', 0, 'Củ sắn là rễ phình to, chứa nhiều tinh bột.'], ['củ đậu', 0, 'Củ đậu là rễ phình to, chứa nhiều nước và đường.'],
  ['củ khoai tây', 1, 'Củ khoai tây là thân phình to nằm dưới đất. Trên củ có "mắt", mỗi mắt có chồi mọc ra được cành mới.'], ['củ gừng', 1, 'Củ gừng là thân nằm trong đất, có đốt, có vảy lá và chồi.'], ['củ su hào', 1, 'Củ su hào là thân phình to nằm trên mặt đất, trên củ có lá mọc ra.'], ['mía', 1, 'Phần ăn được là thân mía, chia đốt, chứa nhiều đường.'], ['măng tre', 1, 'Măng là thân non của cây tre, có bẹ lá bọc ngoài.'], ['củ nghệ', 1, 'Củ nghệ là thân nằm trong đất, có đốt và chồi giống củ gừng.'],
  ['bắp cải', 2, 'Bắp cải gồm nhiều lá to cuộn chặt vào nhau.'], ['rau xà lách', 2, 'Phần ăn được là các phiến lá mỏng xếp quanh gốc.'], ['củ hành tây', 2, 'Các lớp dày xếp trong củ hành tây là bẹ lá mọng nước. Thân thật chỉ là phần đĩa mỏng ở đáy củ.'], ['tía tô', 2, 'Phần ăn được là những chiếc lá màu tím.'],
  ['súp lơ', 3, 'Súp lơ là cụm hoa non cùng cuống hoa.'], ['bắp chuối', 3, 'Bắp chuối là cụm hoa của cây chuối, bên trong có nhiều hoa nhỏ.'], ['búp atisô hầm canh', 3, 'Búp atisô là cụm hoa chưa nở, bên ngoài có nhiều lá bắc dày xếp như vảy.'],
  ['quả cà chua', 4, 'Cà chua do hoa phát triển thành, bên trong có hạt nên là quả.'], ['dưa chuột', 4, 'Dưa chuột có hạt bên trong, do hoa phát triển thành nên là quả.'], ['quả bí đỏ', 4, 'Bí đỏ có hạt ở giữa nên là quả.'], ['quả ớt', 4, 'Ớt có hạt bên trong nên là quả.'], ['đậu cô ve', 4, 'Đậu cô ve ăn cả vỏ, bên trong có hạt non: đó là quả non.'],
  ['lạc (đậu phộng) đã bóc vỏ', 5, 'Vỏ cứng bên ngoài là vỏ quả, phần ta ăn bên trong là hạt.'], ['đậu xanh', 5, 'Đậu xanh là hạt lấy ra từ quả đậu.'], ['vừng (mè)', 5, 'Vừng là hạt nhỏ nằm trong quả vừng.'],
];
const plainName = (s: string) => s.replace(/^(quả) /, '');

const chapter: Chapter = {
  id: 'S6.2', name: 'Từ tế bào đến cơ thể', lessons: [
    {
      id: 'S6.2.01', title: 'Cơ thể đơn bào và đa bào', use: 'Phân biệt sinh vật chỉ có một tế bào với sinh vật có rất nhiều tế bào.', need: ['S6.1.04'],
      core: [
        '**Cơ thể đơn bào** chỉ có **một tế bào**. Tế bào đó làm mọi việc: di chuyển, lấy thức ăn, trao đổi chất, sinh sản, cảm ứng.\n**Cơ thể đa bào** có **nhiều tế bào**. Các tế bào chia nhau công việc, mỗi loại làm một số việc nhất định.',
        { fig: row([['bacteria', 'vi khuẩn'], ['euglena', 'trùng roi xanh'], ['paramecium', 'trùng đế giày'], ['yeast', 'nấm men'], ['chlorella', 'tảo lục đơn bào']], 'Năm cơ thể đơn bào: vi khuẩn, trùng roi xanh, trùng đế giày, nấm men, tảo lục đơn bào'), cap: 'Các cơ thể đơn bào, không vẽ cùng tỉ lệ: vi khuẩn nhỏ hơn trùng đế giày khoảng một trăm lần.' },
        { table: [['', 'Đơn bào', 'Đa bào'], ['Số tế bào', 'một', 'nhiều'], ['Kích thước', 'thường phải dùng kính hiển vi', 'phần lớn mắt thường thấy được'], ['Phân công', 'một tế bào làm mọi việc', 'nhiều loại tế bào, mỗi loại một việc'], ['Ví dụ', 'vi khuẩn, trùng roi, nấm men', 'cây lúa, nấm rơm, con kiến, người']] },
        'Đừng lẫn **đơn bào** (đếm số tế bào) với **nhân sơ** (xem có màng nhân không). Trùng roi là đơn bào nhưng **nhân thực**.',
      ],
      why: ['Vì sao một tế bào cũng là cơ thể sống? Vì nó tự lấy chất dinh dưỡng, tự thải chất thừa, lớn lên, sinh sản và phản ứng với môi trường, đủ mọi dấu hiệu của sự sống.', 'Vì sao cơ thể đa bào cần chia việc? Tế bào nằm sâu bên trong không tự lấy được oxygen hay thức ăn từ môi trường, nên phải có tế bào chuyên lấy vào, chuyên vận chuyển, chuyên bảo vệ.'],
      example: { ask: 'Trong giọt nước ao có một sinh vật dài 0,05 mm, bơi bằng một sợi dài, chỉ thấy một nhân, có hạt màu xanh. Nó là cơ thể đơn bào hay đa bào?', fig: euglena(EUGLENA, true), steps: ['Chỉ có một nhân và một màng bao quanh, nên cả cơ thể là **một tế bào**.', 'Một tế bào đó vẫn bơi được (roi), quang hợp được (lục lạp), nhận biết ánh sáng (điểm mắt).', 'Kết luận: đây là cơ thể **đơn bào**, đó là trùng roi xanh.'] },
      mistakes: ['Cho rằng cứ đơn bào là nhân sơ. Trùng roi, nấm men đơn bào nhưng nhân thực.', 'Cho rằng cứ nhỏ là đơn bào. Con kiến, cây bèo tấm nhỏ mà vẫn đa bào.', 'Coi đám vi khuẩn dính nhau là cơ thể đa bào. Mỗi con vẫn sống riêng được.'],
      kinds: [
        { id: 'S6.2.01a', name: 'Đơn bào hay đa bào', lv: [1], gen: (r) => {
          const t = r.int(0, 2); const [ones, lots] = [BEINGS.filter((b) => b.one), BEINGS.filter((b) => !b.one)];
          if (t === 0) { const b = r.pick(BEINGS); return { ask: `**${up(b.name)}** là cơ thể đơn bào hay đa bào?`, field: yesNo(b.one, 'Đơn bào', 'Đa bào'), steps: ['Hỏi: cả cơ thể gồm một tế bào hay nhiều tế bào?', b.why] }; }
          if (t === 1) { const one = r.yes(); const b = r.pick(one ? ones : lots); const rest = r.mix(one ? lots : ones).slice(0, 3); return { ask: `Sinh vật nào là cơ thể **${one ? 'đơn bào' : 'đa bào'}**?`, field: opts(up(b.name), ...rest.map((x) => up(x.name))), steps: [b.why, ...rest.map((x) => x.why)] }; }
          const k = r.int(2, 3); const one = r.yes(); const right = r.mix(one ? ones : lots).slice(0, k); const wrong = r.mix(one ? lots : ones).slice(0, 5 - k);
          return { ask: `Chọn tất cả sinh vật là cơ thể **${one ? 'đơn bào' : 'đa bào'}**.`, field: { k: 'multi', right: right.map((x) => up(x.name)), wrong: wrong.map((x) => up(x.name)) }, steps: [...right, ...wrong].map((x) => x.why) };
        }, bank: [
          more(q(1, 'Các sinh vật trong hình có điểm chung nào?', 'Cơ thể chỉ gồm một tế bào', ['Cơ thể đều có lục lạp', 'Cơ thể gồm nhiều tế bào', 'Cơ thể đều có roi dài'], 'Mỗi sinh vật chỉ có một màng tế bào bao quanh một khối tế bào chất, tức là một tế bào.', 'Chỉ tảo lục đơn bào có lục lạp; cả ba đều không có roi.'), { fig: row([['paramecium', 'trùng đế giày'], ['amoeba', 'trùng biến hình'], ['chlorella', 'tảo lục đơn bào']], 'Ba sinh vật đơn bào: trùng đế giày, trùng biến hình, tảo lục đơn bào') }),
          q(1, 'Cơ thể đa bào là cơ thể như thế nào?', 'Gồm nhiều tế bào, mỗi loại làm việc riêng', ['Gồm một tế bào làm được nhiều việc khác nhau', 'Gồm nhiều cơ thể nhỏ sống tách rời nhau', 'Gồm một tế bào rất to, nhìn được bằng mắt'], '"Đa" là nhiều: cơ thể đa bào có nhiều tế bào phân công, phối hợp với nhau.', 'Một tế bào, dù to hay làm được nhiều việc, vẫn là đơn bào.'),
        ] },
        { id: 'S6.2.01b', name: 'So sánh đơn bào và đa bào', lv: [2], bank: [
          many(2, 'Trùng roi và con ếch giống nhau ở những điểm nào?', ['Đều cấu tạo từ tế bào', 'Đều trao đổi chất với môi trường', 'Đều có khả năng sinh sản'], ['Đều có nhiều loại tế bào', 'Đều có tim và phổi'], 'Cả hai đều là cơ thể sống nên đều cấu tạo từ tế bào và có đủ các hoạt động sống.', 'Trùng roi chỉ có một tế bào nên không có nhiều loại tế bào, càng không có tim hay phổi.'),
          q(2, 'Điểm khác nhau cơ bản giữa cơ thể đơn bào và cơ thể đa bào là gì?', 'Số lượng tế bào của cơ thể', ['Khả năng lớn lên của cơ thể', 'Môi trường sống của cơ thể', 'Khả năng sinh sản của cơ thể'], 'Đơn bào có một tế bào, đa bào có nhiều tế bào. Các khác biệt khác đều bắt đầu từ đây.', 'Cả hai loại đều lớn lên và sinh sản được, cũng có thể cùng sống trong một ao nước.'),
          tf(2, 'So sánh trùng đế giày với con cá chép.', [['Cơ thể trùng đế giày chỉ gồm một tế bào.', true, 'Trùng đế giày là cơ thể đơn bào.'], ['Tế bào da và tế bào cơ của cá làm cùng một việc.', false, 'Cơ thể đa bào có sự phân công: tế bào da che chở, tế bào cơ co dãn.'], ['Một tế bào cơ của cá tách ra vẫn bơi và kiếm ăn được như cá.', false, 'Tế bào của cơ thể đa bào chỉ làm một số việc, không tự sống độc lập ngoài tự nhiên được.'], ['Cả hai đều lấy thức ăn từ môi trường.', true, 'Cả hai đều là cơ thể sống, cần trao đổi chất với môi trường.']], 'Tế bào của trùng đế giày phải làm tất cả, còn tế bào của cá chia nhau công việc.'),
          pairUp(2, 'Ở trùng đế giày, mỗi phần của tế bào làm một việc. Ở người, việc đó do cơ quan làm. Ghép cho đúng.', [['Lông bơi giúp di chuyển', 'Chân, cơ'], ['Không bào tiêu hóa biến đổi thức ăn', 'Dạ dày, ruột'], ['Màng tế bào nhận oxygen vào', 'Phổi'], ['Không bào co bóp thải nước thừa', 'Thận']], 'Một tế bào của trùng đế giày có đủ các phần để làm mọi việc sống.', 'Cơ thể người đa bào nên mỗi việc được giao cho những cơ quan gồm rất nhiều tế bào.'),
          q(2, 'Vì sao cơ thể đa bào có thể to lớn, còn cơ thể đơn bào thì hầu hết rất nhỏ?', 'Đa bào thêm được nhiều tế bào, đơn bào chỉ có một', ['Mỗi tế bào của đa bào to gấp nhiều lần đơn bào', 'Đa bào ăn thức ăn, còn đơn bào không cần thức ăn', 'Đa bào sống trên cạn, còn đơn bào sống trong nước'], 'Một tế bào không thể to mãi vì chất dinh dưỡng vào không kịp. Muốn cơ thể lớn thì phải có nhiều tế bào.', 'Đơn bào cũng cần chất dinh dưỡng. Có loài đa bào rất lớn sống dưới nước, ví dụ cá voi.'),
          q(2, 'Vi khuẩn sữa chua thường dính nhau thành chuỗi dài. Vì sao chúng vẫn được gọi là đơn bào?', 'Mỗi tế bào trong chuỗi tự sống được một mình', ['Cả chuỗi chỉ có chung một nhân nằm ở giữa', 'Chuỗi vi khuẩn quá nhỏ nên không đếm được', 'Các tế bào trong chuỗi chia nhau công việc'], 'Tách ra khỏi chuỗi, mỗi vi khuẩn vẫn trao đổi chất, lớn lên, phân chia. Vậy mỗi tế bào là một cơ thể.', 'Nếu các tế bào chia việc và phụ thuộc vào nhau thì mới giống cơ thể đa bào.'),
        ] },
        { id: 'S6.2.01c', name: 'Đơn bào có phải là nhân sơ không?', lv: [2], gen: (r) => {
          const b = r.pick(BEINGS); const t = r.int(0, 1); const all = ['Đơn bào, nhân sơ', 'Đơn bào, nhân thực', 'Đa bào, nhân thực']; const kind = (x: Being) => (x.pro ? 0 : x.one ? 1 : 2);
          const two = ['Hỏi hai câu riêng: có mấy tế bào (đơn bào hay đa bào), và tế bào có màng nhân không (nhân sơ hay nhân thực).'];
          if (t === 0) return { ask: `**${up(b.name)}** thuộc nhóm nào?`, field: { k: 'choice', options: [all[kind(b)], ...all.filter((_, i) => i !== kind(b))], show: all }, steps: [...two, b.why, `Vậy ${b.name}: ${all[kind(b)].toLowerCase()}.`], slips: kind(b) === 1 ? { [all[0]]: 'Có một tế bào chưa đủ để nói là nhân sơ. Hãy xem tế bào có màng nhân không.' } : undefined };
          const want = r.pick([0, 1]); const good = r.pick(BEINGS.filter((x) => kind(x) === want)); const other = r.mix(BEINGS.filter((x) => kind(x) === 1 - want)).slice(0, 2); const big = r.pick(BEINGS.filter((x) => kind(x) === 2));
          return { ask: `Sinh vật nào là cơ thể **${all[want].toLowerCase()}**?`, field: opts(up(good.name), ...other.map((x) => up(x.name)), up(big.name)), steps: [...two, good.why, ...[...other, big].map((x) => `${up(x.name)}: ${all[kind(x)].toLowerCase()}.`)] };
        }, bank: [
          tf(2, 'Xét mối liên hệ giữa số tế bào và loại tế bào.', [['Mọi vi khuẩn đều có tế bào nhân sơ.', true, 'Vi khuẩn không có màng nhân.'], ['Mọi cơ thể đơn bào đều là nhân sơ.', false, 'Trùng roi, trùng đế giày, nấm men đơn bào nhưng nhân thực.'], ['Con kiến có tế bào nhân thực.', true, 'Kiến là động vật, tế bào có màng nhân.'], ['Nấm men là cơ thể đơn bào, nhân thực.', true, 'Nấm men chỉ có một tế bào, tế bào có màng nhân.']], '"Đơn bào" trả lời câu hỏi có mấy tế bào. "Nhân sơ" trả lời câu hỏi có màng nhân không.'),
          q(2, 'Bạn Hải viết: "Trùng roi có một tế bào nên là sinh vật nhân sơ". Câu này sai ở đâu?', 'Lấy số tế bào để kết luận về màng nhân', ['Đếm sai, trùng roi có rất nhiều tế bào', 'Trùng roi không phải là một sinh vật', 'Trùng roi không có vật chất di truyền'], 'Nhân sơ hay nhân thực phụ thuộc vào màng nhân. Trùng roi có màng nhân nên là nhân thực.', 'Trùng roi đúng là có một tế bào, là sinh vật và có vật chất di truyền trong nhân.'),
        ] },
        { id: 'S6.2.01d', name: 'Vì sao trùng roi vẫn là cơ thể sống', lv: [1, 3], gen: (r, lv) => {
          if (lv === 1) return naming(r, EUGLENA, euglena, 'hình trùng roi xanh');
          const [part, act, sign, wrong] = r.pick<[string, string, string, string[]]>([['roi', 'xoáy vào nước để bơi', 'Vận động', ['Sinh sản', 'Lớn lên', 'Thải chất bã']], ['lục lạp', 'quang hợp tạo chất hữu cơ', 'Dinh dưỡng', ['Sinh sản', 'Vận động', 'Cảm ứng']], ['điểm mắt', 'giúp bơi về phía có ánh sáng', 'Cảm ứng', ['Sinh sản', 'Dinh dưỡng', 'Lớn lên']], ['không bào co bóp', 'gom nước thừa rồi đẩy ra ngoài', 'Bài tiết', ['Sinh sản', 'Vận động', 'Dinh dưỡng']], ['nhân', 'chia đôi trước khi một tế bào tách thành hai', 'Sinh sản', ['Dinh dưỡng', 'Vận động', 'Bài tiết']]]);
          const t = r.int(0, 2);
          if (t === 0) return { ask: `Ở trùng roi xanh, **${part}** ${act}. Đó là biểu hiện của hoạt động sống nào?`, field: opts(sign, ...wrong), steps: [`${up(part)} ${act}, đó là ${sign.toLowerCase()}.`, 'Dù chỉ có một tế bào, trùng roi vẫn có đủ các hoạt động sống như cơ thể lớn.'] };
          const jobs: [string, string][] = [['roi', 'Không bơi đi được'], ['lục lạp', 'Không quang hợp được'], ['điểm mắt', 'Khó nhận biết hướng ánh sáng'], ['không bào co bóp', 'Nước thừa tích lại, tế bào phồng lên'], ['nhân', 'Không phân chia được nữa']]; const j = jobs.find((x) => x[0] === part)!;
          return t === 1 ? { ask: `Nếu trùng roi xanh bị mất **${part}** thì hậu quả trực tiếp là gì?`, field: opts(j[1], ...r.mix(jobs.filter((x) => x !== j)).map((x) => x[1])), steps: [`${up(part)} ${act}. Mất nó thì việc này không làm được.`, 'Ba hậu quả còn lại do hỏng những phần khác của tế bào.'] }
            : { ask: `Khi quan sát trùng roi xanh, hiện tượng "${j[1].toLowerCase()}" cho thấy phần nào bị hỏng?`, field: opts(up(part), ...r.mix(jobs.filter((x) => x !== j)).map((x) => up(x[0]))), steps: [`Phần ${act} là ${part}.`, `Vì vậy khi ${part} hỏng thì có hiện tượng này.`] };
        }, bank: [
          q(3, 'Vì sao nói một tế bào trùng roi là một cơ thể hoàn chỉnh, còn một tế bào da người thì không?', 'Trùng roi tự làm được mọi hoạt động sống, tế bào da thì không', ['Trùng roi có nhân và màng, còn tế bào da thì không có hai phần đó', 'Trùng roi có kích thước lớn hơn tế bào da nên tự sống được', 'Trùng roi có màu xanh, còn tế bào da người thì không có màu'], 'Trùng roi tự lấy thức ăn, bơi, sinh sản trong nước ao. Tế bào da cần máu mang chất tới, tách ra khỏi cơ thể thì sớm chết.', 'Cả hai đều có màng, tế bào chất và nhân. Kích thước và màu không quyết định điều này.'),
          sort(3, 'Sắp xếp các ý thành lập luận: trùng roi là một cơ thể sống.', ['Cơ thể sống phải có trao đổi chất, lớn lên, sinh sản, cảm ứng', 'Trùng roi lấy và thải chất, lớn lên, phân đôi, bơi về phía sáng', 'Tất cả các việc đó do một tế bào của nó làm', 'Vậy trùng roi là một cơ thể sống, tuy chỉ có một tế bào'], [[], [], [1], [0, 2]], 'Thường nêu tiêu chuẩn trước, rồi đưa bằng chứng, cuối cùng kết luận. Đưa bằng chứng trước rồi mới nêu tiêu chuẩn cũng được, miễn là cả hai đứng trước kết luận.', '"Tất cả các việc đó" nhắc lại những việc vừa kể nên phải đứng sau ý kể việc trùng roi làm.'),
          tf(3, 'Đặt bình nước có trùng roi xanh trong hộp kín, khoét một lỗ cho ánh sáng lọt vào một bên. Vài giờ sau, phía có lỗ nước xanh đậm hơn.', [['Trùng roi đã bơi về phía có ánh sáng.', true, 'Trùng roi tập trung ở đó nên nước xanh đậm hơn.'], ['Thí nghiệm này cho thấy trùng roi có cảm ứng.', true, 'Nhận biết ánh sáng và phản ứng lại chính là cảm ứng.'], ['Phía tối nước nhạt màu hơn vì trùng roi ở đó đã phân chia rất nhanh.', false, 'Phân chia nhanh thì phải có nhiều trùng roi hơn và nước đậm màu hơn.'], ['Tới chỗ sáng có lợi vì trùng roi quang hợp được.', true, 'Trùng roi có lục lạp nên cần ánh sáng để tạo chất hữu cơ.']], 'Một tế bào cũng có thể nhận kích thích và trả lời kích thích.'),
        ] },
      ],
    },
    {
      id: 'S6.2.02', title: 'Các cấp độ tổ chức trong cơ thể đa bào', use: 'Hiểu cơ thể được "lắp" từ tế bào lên như thế nào.', need: ['S6.2.01'],
      core: [
        '**Tế bào → mô → cơ quan → hệ cơ quan → cơ thể**',
        { fig: ladder('heart', [0, 1, 2, 3, 4], STEPS_OF.heart.map((x) => x.name)) },
        { fig: ladder('tree', [0, 1, 2, 3, 4], STEPS_OF.tree.map((x) => x.name)) },
        { table: [['Cấp độ', 'Là gì', 'Ví dụ'], ['Mô', 'nhóm tế bào **giống nhau** cùng làm một chức năng', 'mô cơ, **máu**, mô biểu bì lá'], ['Cơ quan', '**nhiều mô** cùng làm một chức năng', 'tim, dạ dày, lá, rễ'], ['Hệ cơ quan', '**nhiều cơ quan** cùng làm một chức năng', 'hệ tuần hoàn, hệ rễ'], ['Cơ thể', 'các hệ cơ quan phối hợp với nhau', 'con ếch, cây ngô']] },
      ],
      why: ['Vì sao máu là mô chứ không phải cơ quan? Máu gồm các tế bào máu nằm trong chất lỏng. Các tế bào này không giống hệt nhau nhưng có cùng nguồn gốc và cùng lo việc vận chuyển, bảo vệ. Máu không được ghép từ nhiều loại mô khác nhau như tim.', 'Vì sao tim không phải là hệ cơ quan? Tim chỉ là một cơ quan. Muốn đưa máu đi khắp nơi còn cần mạch máu; tim cùng mạch máu mới thành hệ tuần hoàn.'],
      example: { ask: 'Lá bàng thuộc cấp độ tổ chức nào? Viết chuỗi từ tế bào tới cơ thể có chứa lá.', steps: ['Lá có lớp biểu bì che chở, phần thịt lá quang hợp, gân lá dẫn chất: **nhiều loại mô** nên lá là **cơ quan**.', 'Dưới lá là mô, dưới nữa là tế bào: tế bào thịt lá → mô thịt lá → lá.', 'Trên lá là hệ chồi (thân, lá, hoa, quả), rồi tới cả cây.', 'Chuỗi: tế bào thịt lá → mô thịt lá → lá → hệ chồi → cây bàng.'] },
      mistakes: ['Xếp máu là cơ quan. Máu là mô.', 'Gọi tim, dạ dày là hệ cơ quan. Mỗi cái chỉ là một cơ quan.', 'Đảo mô với cơ quan. Mô tạo nên cơ quan, không phải ngược lại.'],
      trick: [{ name: 'Đếm loại để biết cấp độ', body: 'Hỏi "nó gồm những gì?". Nhiều tế bào giống nhau: **mô**. Nhiều mô: **cơ quan**. Nhiều cơ quan: **hệ cơ quan**.', because: 'Mỗi cấp được định nghĩa bằng cái cấp ngay dưới nó ghép lại, nên chỉ cần nhìn thành phần là biết cấp.', when: 'Khi đề đưa một ví dụ và hỏi nó thuộc cấp độ nào. Không dùng cho cơ thể đơn bào vì không có mô, cơ quan.' }],
      kinds: [
        { id: 'S6.2.02a', name: 'Sắp thứ tự các cấp độ', lv: [1], gen: (r) => {
          if (r.yes()) { const c = r.pick(CHAINS); const down = r.yes(0.35); const s = down ? [...c.s].reverse() : c.s; return { ask: `Sắp xếp theo cấp độ tổ chức **${down ? 'từ lớn đến nhỏ' : 'từ nhỏ đến lớn'}**.`, field: { k: 'order', items: s.map(up) }, steps: ['Từ nhỏ đến lớn: tế bào → mô → cơ quan → hệ cơ quan → cơ thể.', `Áp dụng${down ? ' theo chiều ngược lại' : ''}: ${line(s)}.`] }; }
          const k = r.pick<'heart' | 'tree'>(['heart', 'tree']); const L = 'ABCDE'; let show = r.mix([0, 1, 2, 3, 4]); while (show.join('') === '01234') show = r.mix(show); const code = (o: number[]) => o.map((s) => L[show.indexOf(s)]).join(' → ');
          return { ask: 'Năm hình vẽ năm cấp độ tổ chức nhưng bị xếp lộn xộn. Thứ tự **từ nhỏ đến lớn** là gì?', fig: ladder(k, show, [...L]), field: opts(code([0, 1, 2, 3, 4]), ...r.mix([[1, 0, 2, 3, 4], [0, 2, 1, 3, 4], [0, 1, 3, 2, 4], [4, 3, 2, 1, 0]]).map(code)), steps: [`${[0, 1, 2, 3, 4].map((s) => `${L[show.indexOf(s)]}: ${STEPS_OF[k][s].name}`).join('; ')}.`, `Tế bào → mô → cơ quan → hệ cơ quan → cơ thể, tức là ${code([0, 1, 2, 3, 4])}.`] };
        }, bank: [
          sort(1, 'Sắp xếp các cấp độ tổ chức của cơ thể đa bào **từ thấp đến cao**.', LV, undefined, 'Tế bào ghép thành mô, mô ghép thành cơ quan, cơ quan hợp thành hệ, các hệ tạo nên cơ thể.', 'Mỗi cấp gồm nhiều thành phần của cấp ngay dưới nó.'),
          q(1, 'Nhóm tế bào giống nhau, cùng thực hiện một chức năng gọi là gì?', 'Mô', ['Cơ quan', 'Hệ cơ quan', 'Cơ thể'], 'Đó là định nghĩa của mô, ví dụ mô cơ gồm nhiều tế bào cơ.', 'Cơ quan gồm nhiều mô khác nhau, không chỉ một nhóm tế bào giống nhau.'),
          q(1, 'Cấp độ nào nằm ngay **dưới** cơ quan?', 'Mô', ['Hệ cơ quan', 'Cơ thể', 'Tế bào'], 'Thứ tự: tế bào, **mô**, cơ quan, hệ cơ quan, cơ thể.', 'Hệ cơ quan nằm ngay trên cơ quan. Tế bào nằm dưới mô, cách cơ quan một cấp.'),
          pairUp(1, 'Ghép mỗi cấp độ với định nghĩa.', [['Mô', 'Nhiều tế bào giống nhau cùng chức năng'], ['Cơ quan', 'Nhiều mô cùng làm một chức năng'], ['Hệ cơ quan', 'Nhiều cơ quan cùng làm một chức năng'], ['Cơ thể đa bào', 'Các hệ cơ quan phối hợp với nhau']], 'Định nghĩa của mỗi cấp đều nhắc tới cấp ngay dưới nó.', 'Vì vậy chỉ cần nhớ thứ tự là viết lại được cả bốn định nghĩa.'),
        ] },
        { id: 'S6.2.02b', name: 'Ví dụ này thuộc cấp độ nào', lv: [2], gen: (r): Ex => {
          if (r.yes()) { const [name, l, why] = r.pick(THINGS); return { ask: `**${up(name)}** thuộc cấp độ tổ chức nào?`, field: { k: 'choice', options: [LV[l], ...LV.filter((_, i) => i !== l)], show: LV }, steps: [why, `Vậy đây là cấp độ **${LV[l].toLowerCase()}**.`], slips: name === 'máu' ? { 'Cơ quan': 'Máu không được ghép từ nhiều loại mô. Nó gồm các tế bào máu trong chất lỏng nên là mô.' } : l === 2 ? { 'Hệ cơ quan': 'Đây mới là một cơ quan. Hệ cơ quan phải gồm nhiều cơ quan.' } : undefined }; }
          const l = r.int(1, 3); const a = r.pick(THINGS.filter((x) => x[1] === l)); const rest = r.mix(THINGS.filter((x) => x[1] !== l)).slice(0, 3);
          return { ask: `Ví dụ nào ở cấp độ **${LV[l].toLowerCase()}**?`, field: opts(up(a[0]), ...rest.map((x) => up(x[0]))), steps: [a[2], ...rest.map((x) => `${up(x[0])}: cấp độ ${LV[x[1]].toLowerCase()}.`)] };
        }, bank: [
          pairUp(2, 'Ghép mỗi ví dụ với cấp độ tổ chức.', [['Hồng cầu', 'Tế bào'], ['Máu', 'Mô'], ['Tim', 'Cơ quan'], ['Tim và mạch máu', 'Hệ cơ quan'], ['Con thỏ', 'Cơ thể']], 'Hồng cầu là một tế bào; rất nhiều tế bào máu trong chất lỏng tạo thành máu, là mô.', 'Tim là một cơ quan. Tim cùng mạch máu mới là hệ tuần hoàn.'),
          tf(2, 'Các phát biểu về lá cây.', [['Lá là một cơ quan của cây.', true, 'Lá gồm nhiều loại mô cùng làm nhiệm vụ quang hợp.'], ['Lớp biểu bì mặt trên của lá là một mô.', true, 'Đó là nhóm tế bào giống nhau cùng che chở.'], ['Lá cây là một hệ cơ quan vì có gân, có biểu bì, có thịt lá.', false, 'Các phần đó là mô, không phải cơ quan. Nhiều mô ghép lại thành cơ quan.'], ['Lá thuộc hệ chồi.', true, 'Hệ chồi gồm thân, lá, hoa, quả.']], 'Nhìn thành phần của lá: nhiều mô, nên lá là cơ quan.'),
          q(2, 'Da người có lớp tế bào che chở, có mô liên kết, có mạch máu và dây thần kinh. Da ở cấp độ nào?', 'Cơ quan, vì gồm nhiều loại mô cùng phối hợp', ['Mô, vì chỉ có một loại tế bào giống nhau', 'Tế bào, vì da là lớp rất mỏng ở bên ngoài', 'Cơ thể, vì da phủ kín toàn bộ con người'], 'Đề cho thấy da có nhiều loại mô, đó là dấu hiệu của cơ quan.', 'Mỏng hay phủ rộng không phải là căn cứ để xếp cấp độ.'),
        ] },
        { id: 'S6.2.02c', name: 'Điền cấp độ còn thiếu', lv: [2], gen: (r) => {
          const c = r.pick(CHAINS); const i = r.int(0, 4); const s = c.s.map((x, k) => (k === i ? '………' : x)); const far = CHAINS.filter((x) => x.sys !== c.sys && !(c.s[2] === 'phổi' && x.sys === 'hệ bài tiết')); const same = r.pick(far.filter((x) => x.s[i] !== c.s[i])).s[i]; const others = r.mix(far.flatMap((x) => x.s.filter((_, k) => k !== i && k < 4))).filter((x) => x !== same);
          const alt = i === 4 ? r.pick(CHAINS.filter((x) => /^cây/.test(x.s[4]) !== /^cây/.test(c.s[4]))).s[4] : same;
          return { ask: `Điền cấp độ còn thiếu vào chuỗi.\n${line(s)}`, field: opts(up(c.s[i]), up(alt), ...others.map(up)), steps: [`Chỗ trống ở vị trí thứ ${['nhất', 'hai', 'ba', 'tư', 'năm'][i]} của chuỗi nên phải là **${LV[i].toLowerCase()}**.`, `Xét các phần còn lại của chuỗi thì đó là **${c.s[i]}**.`, `Chuỗi đầy đủ: ${line(c.s)}.`], slips: { [up(alt)]: `Đúng cấp độ ${LV[i].toLowerCase()}, nhưng không khớp với các phần khác của chuỗi.` } };
        }, bank: [
          pairUp(2, 'Chuỗi: tế bào cơ dạ dày → (1) → (2) → (3) → (4). Ghép mỗi chỗ trống với phần phù hợp.', [['(1)', 'Mô cơ dạ dày'], ['(2)', 'Dạ dày'], ['(3)', 'Hệ tiêu hóa'], ['(4)', 'Cơ thể']], 'Sau tế bào là mô, rồi cơ quan, hệ cơ quan, cơ thể.', 'Dạ dày là cơ quan, còn hệ tiêu hóa gồm dạ dày cùng thực quản, ruột, gan...'),
          q(2, 'Một bạn viết: tế bào biểu bì rễ → rễ → hệ rễ → cây lúa. Chuỗi này thiếu cấp nào?', 'Mô', ['Cơ quan', 'Hệ cơ quan', 'Cơ thể'], 'Giữa tế bào và cơ quan (rễ) còn thiếu mô, ở đây là mô biểu bì rễ.', 'Rễ là cơ quan, hệ rễ là hệ cơ quan, cây lúa là cơ thể: ba cấp này đã có.'),
        ] },
        { id: 'S6.2.02d', name: 'Lập và sửa chuỗi cho một hệ', lv: [3], gen: (r) => {
          const c = r.pick(CHAINS); const i = r.int(0, 3); const bad = [...c.s]; [bad[i], bad[i + 1]] = [bad[i + 1], bad[i]]; const t = r.yes();
          if (t) return { ask: `Một bạn viết chuỗi cấp độ từ nhỏ đến lớn:\n${line(bad)}\nHai phần nào bị đổi chỗ cho nhau?`, field: opts(`${up(c.s[i])} và ${c.s[i + 1]}`, ...r.mix([[0, 1], [1, 2], [2, 3], [3, 4], [0, 2], [2, 4]]).filter(([a, b]) => !(a === i && b === i + 1)).map(([a, b]) => `${up(c.s[a])} và ${c.s[b]}`)), steps: ['Xác định cấp độ của từng phần rồi so với thứ tự chuẩn.', `${up(c.s[i])} là ${LV[i].toLowerCase()}, ${c.s[i + 1]} là ${LV[i + 1].toLowerCase()}, nên ${c.s[i]} phải đứng trước.`, `Chuỗi đúng: ${line(c.s)}.`] };
          const d = r.pick(CHAINS.filter((x) => x.sys !== c.sys && /^cây/.test(x.s[4]) === /^cây/.test(c.s[4]) && !(c.s[2] === 'phổi' && x.sys === 'hệ bài tiết') && !(x.s[2] === 'phổi' && c.sys === 'hệ bài tiết'))); const w = (k: number) => c.s.map((x, j) => (j === k ? d.s[k] : x)); const swap = c.s.map((_, j) => (j === 1 ? c.s[2] : j === 2 ? c.s[1] : c.s[j]));
          return { ask: `Chuỗi nào viết đúng các cấp độ, từ tế bào đến cơ thể, của **${c.sys}**?`, field: opts(up(line(c.s)), up(line(w(3))), up(line(w(2))), up(line(swap))), steps: ['Kiểm tra hai điều: đúng thứ tự cấp độ, và các phần cùng thuộc một hệ.', `Chuỗi đúng: ${line(c.s)}.`, `Ba chuỗi kia sai vì: ghi nhầm hệ (${d.s[3]}); ghi nhầm cơ quan (${d.s[2]}); đảo mô với cơ quan.`] };
        }, bank: [
          q(3, 'Khi dạ dày bị viêm loét, việc tiêu hóa kém đi và cả cơ thể mệt mỏi. Điều này cho thấy gì?', 'Cơ quan hỏng ảnh hưởng tới hệ cơ quan và cơ thể', ['Mỗi cơ quan làm việc riêng, không liên quan nhau', 'Dạ dày là hệ cơ quan duy nhất của cơ thể người', 'Cơ thể chỉ gồm một hệ cơ quan là hệ tiêu hóa'], 'Dạ dày thuộc hệ tiêu hóa. Hệ này làm việc kém thì cơ thể thiếu chất dinh dưỡng.', 'Các cấp độ liên hệ chặt chẽ: cấp dưới hỏng thì cấp trên bị ảnh hưởng.'),
          sort(3, 'Thuốc trị đau dạ dày bảo vệ lớp niêm mạc. Sắp xếp các tác động theo cấp độ từ thấp đến cao.', ['Các tế bào niêm mạc không bị acid làm hỏng', 'Lớp mô niêm mạc liền lại', 'Dạ dày làm việc bình thường', 'Hệ tiêu hóa cung cấp đủ chất dinh dưỡng', 'Cơ thể khỏe mạnh trở lại'], undefined, 'Tác động bắt đầu ở tế bào, rồi tới mô, cơ quan, hệ cơ quan, cơ thể.', 'Vì cấp trên được tạo nên từ cấp dưới nên sửa ở cấp dưới sẽ có ích cho cấp trên.'),
          many(3, 'Muốn viết chuỗi cấp độ cho **hệ hô hấp** của người, những phần nào dùng được?', ['Tế bào biểu bì phế nang', 'Phổi', 'Khí quản', 'Hệ hô hấp'], ['Hệ rễ', 'Tuyến giáp'], 'Phế nang là phần nhỏ của phổi; phổi và khí quản là cơ quan của hệ hô hấp.', 'Hệ rễ là của cây. Tuyến giáp thuộc hệ nội tiết.'),
          tf(3, 'Bác sĩ thay một quả thận hỏng bằng thận của người hiến tặng.', [['Bác sĩ đã ghép một cơ quan.', true, 'Thận gồm nhiều mô nên là cơ quan.'], ['Ca ghép giúp hệ bài tiết làm việc tốt trở lại.', true, 'Thận là cơ quan chính của hệ bài tiết.'], ['Truyền máu là ghép một hệ cơ quan.', false, 'Máu là mô, nên truyền máu là đưa một loại mô vào cơ thể.'], ['Quả thận mới gồm nhiều loại mô khác nhau.', true, 'Thận có mô biểu bì, mô liên kết... cùng lọc máu.']], 'Xác định đúng cấp độ của từng thứ được ghép: máu là mô, thận là cơ quan.'),
        ] },
      ],
    },
    {
      id: 'S6.2.03', title: 'Thực hành: cơ quan của cây xanh và cơ thể người', use: 'Chỉ đúng từng cơ quan trên cây thật, trên mô hình người và cả trên đĩa rau.', need: ['S6.2.02'],
      core: [
        { fig: tree(TREE, true), cap: '**Hệ rễ**: rễ. **Hệ chồi**: thân, lá, hoa, quả.' },
        { fig: body(BODY, true), cap: 'Nhìn từ phía trước nên bên phải của cơ thể nằm ở bên trái hình.' },
        { table: [['Hệ cơ quan ở người', 'Cơ quan', 'Vai trò'], ...SYSTEMS.map((s) => [up(s.name.replace('hệ ', '')), s.name === 'hệ sinh dục' ? 'buồng trứng, tử cung (nữ); tinh hoàn (nam)' : s.name === 'hệ nội tiết' ? 'tuyến yên, tuyến giáp...' : s.parts.join(', '), s.job])] },
        '**Củ** không phải là một loại cơ quan. Củ có thể là **rễ** (cà rốt, khoai lang) hoặc **thân** (khoai tây, gừng, su hào). Có **chồi, mắt, vảy lá** thì là thân.',
      ],
      why: ['Vì sao khoai tây là thân? Chỉ thân mới có chồi xếp ở các mắt. Để củ khoai tây ở chỗ ẩm, từ các mắt mọc ra cành có lá. Củ cà rốt không có mắt, chỉ mang rễ con.', 'Vì sao cây có hai hệ? Hệ rễ ở trong đất lấy nước và chất khoáng, hệ chồi ở trên cao lấy ánh sáng và carbon dioxide. Hai hệ trao đổi chất cho nhau qua thân và rễ.'],
      example: { ask: 'Trên bàn có củ cà rốt, củ khoai tây, bắp cải và quả cà chua. Mỗi thứ là cơ quan nào của cây?', steps: ['Cà rốt: phần phình to mang các rễ con, không có mắt chồi nên là **rễ**.', 'Khoai tây: có mắt chồi mọc ra cành nên là **thân**.', 'Bắp cải: nhiều phiến lá cuộn lại nên là **lá**.', 'Cà chua: bên trong có hạt nên là **quả**.'] },
      mistakes: ['Gọi củ khoai tây là rễ vì nó nằm dưới đất.', 'Gọi dưa chuột, cà chua là rau nên không coi là quả. Có hạt bên trong thì là quả.', 'Lẫn bên trái, bên phải của cơ thể khi nhìn hình vẽ từ phía trước.'],
      kinds: [
        { id: 'S6.2.03a', name: 'Các cơ quan trên cây', lv: [1], gen: (r) => {
          const t = r.int(0, 2); if (t === 0) return naming(r, TREE, tree, 'hình vẽ cây'); const parts = r.mix(TREE); const i = r.int(0, 4); const p = parts[i];
          if (t === 1) return { ask: `Cơ quan số ${i + 1} trong hình thuộc hệ rễ hay hệ chồi?`, fig: tree(parts), field: yesNo(p.sys === 'hệ rễ', 'Hệ rễ', 'Hệ chồi'), steps: [`Số ${i + 1} là **${p.name}**.`, 'Hệ rễ gồm các rễ dưới đất. Hệ chồi gồm thân, lá, hoa, quả.'] };
          return { ask: `Cơ quan số ${i + 1} trong hình có nhiệm vụ chính nào?`, fig: tree(parts), field: opts(p.job, ...r.mix(TREE.filter((x) => x !== p)).map((x) => x.job)), steps: [`Số ${i + 1} là **${p.name}**.`, p.note] };
        }, bank: [
          pairUp(1, 'Ghép mỗi cơ quan của cây với nhiệm vụ chính.', TREE.map((x) => [up(x.name), x.job]), 'Rễ hút nước và chất khoáng, thân vận chuyển, lá quang hợp.', 'Hoa, quả và hạt lo việc sinh sản, duy trì nòi giống.'),
          many(1, 'Hệ chồi của cây gồm những cơ quan nào?', ['Thân', 'Lá', 'Hoa', 'Quả'], ['Rễ cái', 'Rễ con'], 'Hệ chồi gồm các cơ quan mọc từ chồi, thường ở trên mặt đất.', 'Rễ cái và rễ con thuộc hệ rễ.'),
        ] },
        { id: 'S6.2.03b', name: 'Ghép cơ quan với hệ cơ quan', lv: [2], gen: (r) => {
          const t = r.int(0, 3); const clash = (part: string, sys: string) => (part === 'phổi' || part === 'gan') && sys === 'hệ bài tiết';
          if (t === 0) return naming(r, BODY, body, 'hình cơ thể người');
          if (t === 1) { const parts = r.mix(BODY); const i = r.int(0, 7); const p = parts[i]; return { ask: `Cơ quan số ${i + 1} trong hình thuộc hệ cơ quan nào?`, fig: body(parts), field: opts(up(p.sys), ...r.mix(SYSTEMS.filter((s) => s.name !== p.sys && !clash(p.name, s.name) && s.name !== 'hệ sinh dục')).map((s) => up(s.name))), steps: [`Số ${i + 1} là **${p.name}**.`, p.note] }; }
          const s = r.pick(SYSTEMS); const part = r.pick(s.parts);
          if (t === 2) return { ask: `**${up(part)}** thuộc hệ cơ quan nào?`, field: opts(up(s.name), ...r.mix(SYSTEMS.filter((x) => x !== s && !clash(part, x.name))).map((x) => up(x.name))), steps: [`${up(part)} thuộc **${s.name}**, hệ này ${s.job}.`, `Cùng hệ còn có: ${s.parts.filter((x) => x !== part).join(', ')}.`] };
          const o = r.mix(SYSTEMS.filter((x) => x !== s)); const three = o.map((x) => r.pick(x.parts)).filter((x) => !clash(x, s.name)).slice(0, 3);
          return { ask: `Hệ cơ quan nào ${s.job}, và cơ quan nào thuộc hệ đó?`, field: opts(`${up(s.name)}, ${part}`, `${up(s.name)}, ${three[0]}`, `${up(o[1].name)}, ${r.pick(o[1].parts)}`, `${up(o[2].name)}, ${part}`), steps: [`Hệ ${s.job} là **${s.name}**.`, `${up(part)} là một cơ quan của hệ này. ${up(three[0])} thuộc hệ khác.`] };
        }, bank: [
          pairUp(2, 'Ghép mỗi cơ quan với hệ cơ quan của nó.', [['Dạ dày', 'Hệ tiêu hóa'], ['Khí quản', 'Hệ hô hấp'], ['Bóng đái', 'Hệ bài tiết'], ['Tủy sống', 'Hệ thần kinh'], ['Tuyến yên', 'Hệ nội tiết']], 'Dạ dày chứa, nghiền thức ăn; khí quản dẫn khí; bóng đái chứa nước tiểu.', 'Tủy sống nằm trong cột sống, dẫn truyền tín hiệu thần kinh. Tuyến yên tiết hormone.'),
          q(2, 'Tháo mô hình cơ thể người, một bạn lấy ra tim, phổi, gan. Ba cơ quan này lần lượt thuộc hệ nào?', 'Tuần hoàn, hô hấp, tiêu hóa', ['Hô hấp, tuần hoàn, bài tiết', 'Tuần hoàn, tiêu hóa, hô hấp', 'Vận động, hô hấp, thần kinh'], 'Tim bơm máu: tuần hoàn. Phổi trao đổi khí: hô hấp. Gan tiết dịch mật: tiêu hóa.', 'Khi trả lời theo thứ tự, cần xét lần lượt từng cơ quan.'),
          tf(2, 'Xét vị trí các cơ quan trong cơ thể người.', [['Tim và phổi nằm trong lồng ngực.', true, 'Lồng ngực bảo vệ tim và hai lá phổi.'], ['Dạ dày nằm ở phần ngực, phía trên phổi.', false, 'Dạ dày nằm trong khoang bụng, phía dưới phổi.'], ['Não được hộp sọ bảo vệ.', true, 'Não nằm trong hộp sọ.'], ['Hai quả thận nằm ở phía sau khoang bụng.', true, 'Thận nằm hai bên cột sống, sát thành sau của bụng.']], 'Khi lắp mô hình, đặt các cơ quan phía sau (thận) trước, rồi mới tới các cơ quan phía trước.'),
        ] },
        { id: 'S6.2.03c', name: 'Phần ăn được là cơ quan nào', lv: [2], gen: (r) => {
          const t = r.int(0, 2);
          if (t === 0) { const [name, k, why] = r.pick(FOOD); return { ask: `Khi ăn **${plainName(name)}**, ta ăn cơ quan nào của cây?`, field: { k: 'choice', options: [PARTS[k], ...PARTS.filter((_, i) => i !== k)], show: PARTS }, steps: [why, `Vậy đó là **${PARTS[k].toLowerCase()}**.`], slips: k === 1 && /^củ/.test(name) ? { 'Rễ': 'Cứ thấy "củ" không có nghĩa là rễ. Củ này có chồi, có đốt hoặc mang lá nên là thân.' } : undefined }; }
          const k = r.int(0, 4); const good = r.mix(FOOD.filter((x) => x[1] === k)); const rest = r.mix(FOOD.filter((x) => x[1] !== k)); const lab = (x: [string, number, string]) => up(plainName(x[0])); const ask = PARTS[k].toLowerCase();
          if (t === 1) return { ask: `Món nào là **${ask}** của cây?`, field: opts(lab(good[0]), ...rest.slice(0, 3).map(lab)), steps: [good[0][2], ...rest.slice(0, 3).map((x) => `${lab(x)}: ${PARTS[x[1]].toLowerCase()}. ${x[2]}`)] };
          return { ask: `Chọn tất cả món là **${ask}** của cây.`, field: { k: 'multi', right: good.slice(0, 2).map(lab), wrong: rest.slice(0, 3).map(lab) }, steps: [...good.slice(0, 2), ...rest.slice(0, 3)].map((x) => `${lab(x)}: ${PARTS[x[1]].toLowerCase()}. ${x[2]}`) };
        }, bank: [
          pairUp(2, 'Ghép mỗi loại thực phẩm với cơ quan của cây.', [['Khoai lang', 'Rễ'], ['Khoai tây', 'Thân'], ['Bắp cải', 'Lá'], ['Súp lơ', 'Hoa'], ['Dưa chuột', 'Quả']], 'Hai loại "khoai" khác nhau: khoai lang do rễ phình to, khoai tây do thân phình to, có mắt chồi.', 'Bắp cải là lá cuộn, súp lơ là cụm hoa non, dưa chuột có hạt bên trong.'),
          q(2, 'Dấu hiệu nào giúp khẳng định củ khoai tây là thân chứ không phải rễ?', 'Có các mắt chồi, từ đó mọc ra cành lá', ['Có hình tròn, còn rễ thì luôn dài và nhọn', 'Có chứa tinh bột, còn rễ không chứa tinh bột', 'Có vỏ mỏng bọc ngoài, còn rễ thì không có vỏ'], 'Chồi xếp ở các mắt là đặc điểm của thân.', 'Rễ củ cũng có thể tròn, cũng có vỏ và cũng chứa nhiều tinh bột, ví dụ khoai lang, sắn.'),
        ] },
        { id: 'S6.2.03d', name: 'Suy luận từ mẫu vật thật', lv: [3], bank: [
          q(3, 'Một loại củ lạ có các đốt, mỗi đốt có vảy mỏng và một chồi nhỏ. Củ này là cơ quan nào?', 'Thân, vì có đốt mang chồi và vảy lá', ['Rễ, vì nó mọc ở dưới mặt đất', 'Quả, vì nó phình to và mọng nước', 'Lá, vì nó có các vảy mỏng bọc ngoài'], 'Đốt, chồi và vảy lá chỉ có ở thân. Củ gừng, củ nghệ cũng như vậy.', 'Vị trí dưới đất không quyết định: thân cũng có thể nằm dưới đất. Quả thì do hoa phát triển thành và thường chứa hạt, còn củ này không có hạt mà có chồi.'),
          q(3, 'Cắt ngang một loại "rau" thấy bên trong có nhiều hạt nhỏ xếp thành hàng. Phần này của cây là gì?', 'Quả, vì nó chứa hạt bên trong', ['Thân, vì nó mọng nước và dài', 'Rễ, vì nó dự trữ chất cho cây', 'Hoa, vì nó tạo ra được hạt'], 'Quả do hoa phát triển thành, chứa và bảo vệ hạt. Dưa chuột, đậu bắp, cà tím đều như vậy.', 'Hoa có trước, khi hạt đã hình thành và phần bao hạt lớn lên thì đó là quả.'),
          many(3, 'Khi em chạy nhanh, những hệ cơ quan nào phải tăng hoạt động rõ rệt?', ['Hệ vận động', 'Hệ tuần hoàn', 'Hệ hô hấp'], ['Hệ sinh dục', 'Hệ tiêu hóa'], 'Cơ và xương làm em di chuyển; tim đập nhanh để đưa máu tới cơ; thở nhanh để lấy thêm oxygen.', 'Lúc chạy, máu dồn nhiều về cơ nên hệ tiêu hóa hoạt động chậm lại.'),
          sort(3, 'Lắp mô hình thân người từ phía sau ra phía trước. Sắp xếp các việc cho hợp lí.', ['Đặt hai quả thận sát thành sau của bụng', 'Đặt ruột vào khoang bụng, phía trước thận', 'So lại vị trí các cơ quan với hình vẽ', 'Đậy phần thành ngực và bụng phía trước'], undefined, 'Cơ quan nằm sâu phía sau phải lắp trước, nếu không sẽ bị các cơ quan khác che mất chỗ.', 'Phải so với hình vẽ khi còn nhìn thấy các cơ quan bên trong, xong mới đậy phần phía trước.'),
          tf(3, 'Bứng một cây con, làm đứt gần hết rễ rồi trồng lại. Hôm sau lá bị héo.', [['Cơ quan bị hại trực tiếp thuộc hệ rễ.', true, 'Rễ bị đứt là phần của hệ rễ.'], ['Lá héo vì cây hút được quá ít nước.', true, 'Rễ hút nước. Mất rễ thì nước lên lá không đủ.'], ['Lá héo chứng tỏ lá bị bệnh, không liên quan tới rễ.', false, 'Các cơ quan của cây phụ thuộc vào nhau, rễ hỏng thì lá thiếu nước.'], ['Tỉa bớt lá khi trồng lại giúp cây đỡ mất nước.', true, 'Nước thoát ra chủ yếu qua lá nên bớt lá thì cây mất ít nước hơn.']], 'Hệ rễ và hệ chồi phối hợp với nhau: một hệ hỏng thì hệ kia bị ảnh hưởng.'),
          q(3, 'Bạn Mai cắm cành rau muống đã cắt hết rễ vào đất ẩm. Một tuần sau cành sống và lớn lên. Vì sao?', 'Cành mọc ra rễ mới để hút nước', ['Lá biến thành rễ rồi chui xuống đất', 'Cây không cần rễ vẫn sống lâu dài', 'Thân tự hút nước, không cần có rễ'], 'Các mấu trên thân rau muống mọc ra rễ mới, tạo thành hệ rễ, nhờ đó cành thành cây hoàn chỉnh.', 'Mấy ngày đầu cành còn nước dự trữ và hút được chút nước qua vết cắt, nhưng muốn sống lâu dài phải có rễ.'),
        ] },
      ],
    },
  ],
};
export default chapter;
