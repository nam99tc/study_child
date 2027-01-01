import { circ, path, poly, rect, seg, svg, text } from '../fig/base';
import { opts, q, tf, wordKinds } from '../kit';
import type { Chapter, Ex, Kind, Level, Rand, Rich, Svg, Word } from '../types';

type Q = Ex & { lv: Level };
const GAP = '………';
/** One typed answer; `accept` holds the other right wordings. */
const typed = (lv: Level, ask: Rich, answer: string, accept: string[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'blanks', items: [{ answer, type: 'text', accept }] }, steps });
/** Several gaps: [label, answer, other right spellings]. */
const gaps = (lv: Level, ask: Rich, items: [Rich, string, string[]?][], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'blanks', items: items.map(([label, answer, accept]) => ({ label, answer, type: 'text', accept })) }, steps });
const order = (lv: Level, ask: Rich, items: string[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'order', items }, steps });
/** `deps[i]`: the items that must stand before item i. */
const loose = (e: Q, deps: number[][]): Q => (e.field.k === 'order' ? { ...e, field: { ...e.field, deps } } : e);
const own = (lv: Level, ask: Rich, points: Rich[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'self', points }, steps });
const slip = (e: Q, slips: Record<string, Rich>): Q => ({ ...e, slips });
const heard = (listen: string[], list: Q[]): Q[] => list.map((e) => ({ ...e, listen }));
const read = (passage: Rich, list: Q[]): Q[] => list.map((e) => ({ ...e, passage }));
/** Draws again while two words that both fit stand among the options; the gap is dotted because Rich reads __...__ as underlined. */
const apart = (k: Kind, pairs: [string, string][]): Kind => ({ ...k, gen: (r, lv) => { for (;;) { const e = k.gen!(r, lv); e.ask = e.ask.replace('______', GAP); const o = e.field.k === 'choice' ? e.field.options : []; if (!pairs.some(([a, b]) => (o[0] === a && o.includes(b)) || (o[0] === b && o.includes(a)))) return e; } } });

// Pictures ------------------------------------------------------------------
const room = (x: number, y: number, w: number, h: number, name: string, cls: string) => rect(x, y, w, h, `l1 ${cls}`, 4) + text([x + w / 2, y + h / 2 + 5], name, { size: 14 });
const tree = (x: number, y: number) => circ([x, y], 9, 'l4 p4') + seg([x, y + 9], [x, y + 18], 'l1');
const school = svg(400, 232, 'Sơ đồ một ngôi trường: lớp học, thư viện, phòng máy tính, nhà kính, sân chơi, cổng trường, cây bao quanh',
  room(44, 40, 96, 46, 'classrooms', 'p2'), room(150, 40, 96, 46, 'library', 'p5'), room(256, 40, 112, 46, 'computer room', 'p6'), room(44, 104, 202, 74, 'playground', 'fs'), room(256, 104, 112, 74, 'greenhouse', 'p4'),
  ...[60, 110, 160, 210, 260, 310, 360].map((x) => tree(x, 15)), ...[60, 110, 160, 260, 310, 360].map((x) => tree(x, 200)), ...[70, 120, 170].flatMap((y) => [tree(20, y), tree(388, y)]), text([210, 208], 'gate', { size: 14, cls: 't3' }), seg([186, 188], [234, 188], 'l3 thick'));
const THINGS: Record<string, Svg> = {
  compass: svg(130, 104, 'Dụng cụ có hai chân nối ở đầu, một chân nhọn, một chân gắn bút chì', circ([62, 16], 6, 'l1 p5'), seg([62, 8], [62, 2], 'l1 thick'), seg([59, 21], [38, 90], 'l1 thick'), seg([65, 21], [86, 80], 'l1 thick'), poly([[82, 72], [90, 70], [92, 88], [89, 94], [84, 89]], 'l5 p5'), path('M89 94A52 14 0 0 1 14 97', 'l2 dash')),
  calculator: svg(130, 104, 'Máy có màn hình và các phím số', rect(34, 4, 62, 96, 'l1 fs', 8), rect(42, 12, 46, 18, 'l1 p4', 2), text([84, 27], '128', { size: 14, at: 'end' }), ...[0, 1, 2, 3].flatMap((i) => [0, 1, 2].map((j) => rect(43 + j * 16, 38 + i * 14.5, 12, 10, j === 2 ? 'l5 p5' : 'l1 f0', 2)))),
  'pencil sharpener': svg(150, 104, 'Một chiếc bút chì đang được gọt trong một dụng cụ nhỏ có lưỡi dao', rect(6, 46, 72, 14, 'l5 p5'), seg([6, 53], [78, 53], 'l5'), poly([[74, 30], [132, 38], [132, 68], [74, 76]], 'l1 p2'), poly([[86, 40], [124, 45], [124, 53], [86, 53]], 'l1 f0'), circ([105, 48], 3, 'l1 fs'), path('M96 78q8 8 0 14M108 77q10 9 1 18M120 74q8 7 2 14', 'l5')),
  textbook: svg(130, 104, 'Quyển sách học tiếng Anh lớp 6', rect(30, 6, 74, 92, 'l2 p2', 4), rect(30, 6, 10, 92, 'l2 f2', 3), text([72, 40], 'English', { size: 15 }), text([72, 70], '6', { size: 26, cls: 't3' })),
  folder: svg(130, 104, 'Bìa có các tờ giấy bên trong', rect(26, 14, 70, 60, 'l1 f0'), seg([34, 24], [80, 24], 'soft'), path('M14 90V26h30l8 10h64v54z', 'l5 p5'), path('M14 90l12-42h96l-6 42z', 'l5 p5')),
  uniform: svg(130, 104, 'Áo sơ mi trắng, khăn quàng đỏ và quần xanh của học sinh', poly([[48, 8], [82, 8], [104, 24], [94, 40], [86, 34], [86, 60], [44, 60], [44, 34], [36, 40], [26, 24]], 'l1 f0'), poly([[48, 8], [65, 20], [82, 8], [70, 30], [74, 42], [65, 32], [56, 42], [60, 30]], 'l3 p3'), poly([[44, 60], [86, 60], [92, 100], [69, 100], [65, 74], [61, 100], [38, 100]], 'l2 p2')),
  greenhouse: svg(150, 104, 'Ngôi nhà bằng kính, bên trong trồng cây', poly([[14, 96], [14, 44], [75, 8], [136, 44], [136, 96]], 'l2 p2'), seg([14, 44], [136, 44], 'l2'), seg([44, 26], [44, 96], 'l2'), seg([106, 26], [106, 96], 'l2'), seg([75, 8], [75, 44], 'l2'), ...[30, 60, 90, 120].map((x) => seg([x, 96], [x, 72], 'l4 thick') + path(`M${x} 80q-10-2-10-12q10 0 10 12M${x} 76q10-2 10-12q-10 0-10 12`, 'l4 p4'))),
};
const lips = (x: number, w: number, h: number) => path(`M${x - w - 12} 62Q${x} ${62 - h * 2 - 16} ${x + w + 12} 62Q${x} ${62 + h * 2 + 16} ${x - w - 12} 62Z`, 'l3 p3') + path(`M${x - w} 62Q${x} ${62 - h * 2} ${x + w} 62Q${x} ${62 + h * 2} ${x - w} 62Z`, 'l1 f1') + path(`M${x - w * 0.6} ${62 + h * 0.62}Q${x} ${62 + h * 0.1} ${x + w * 0.6} ${62 + h * 0.62}Q${x} ${62 + h * 1.15} ${x - w * 0.6} ${62 + h * 0.62}Z`, 'l3 f3');
const mouths = svg(380, 156, 'Khi đọc âm a dài miệng mở rộng, khi đọc âm ngắn miệng chỉ mở vừa', lips(95, 34, 32), lips(285, 32, 15), text([95, 130], '/ɑː/: mở rộng, đọc dài', { size: 14, cls: 't3' }), text([285, 130], '/ʌ/: mở vừa, đọc ngắn', { size: 14, cls: 't2' }), text([95, 150], 'art, class', { size: 14 }), text([285, 150], 'lunch, come', { size: 14 }));
const SCALE: [string, number, string][] = [['always', 100, 'luôn luôn'], ['usually', 80, 'thường thường'], ['often', 60, 'thường, hay'], ['sometimes', 40, 'thỉnh thoảng'], ['rarely', 10, 'hiếm khi'], ['never', 0, 'không bao giờ']];
const scale = svg(360, 196, 'Thang mức độ thường xuyên từ always 100 phần trăm xuống never 0 phần trăm', ...SCALE.map(([w, p, vi], i) => text([84, 24 + i * 32], w, { size: 15, at: 'end' }) + rect(94, 10 + i * 32, 130, 18, 'grid fs', 3) + (p ? rect(94, 10 + i * 32, p * 1.3, 18, 'f2', 3) : '') + text([234, 24 + i * 32], vi, { size: 14, at: 'start', cls: 't2' })));

// Vocabulary ----------------------------------------------------------------
const words: Word[] = [
  { en: 'uniform', ipa: '/ˈjuːnɪfɔːm/', pos: 'n', vi: 'đồng phục', ex: 'We wear a white and blue uniform to school on Mondays.', exVi: 'Vào thứ Hai, chúng tôi mặc đồng phục trắng và xanh đến trường.' },
  { en: 'compass', ipa: '/ˈkʌmpəs/', pos: 'n', vi: 'com pa', ex: 'I use a compass to draw circles.', exVi: 'Tôi dùng com pa để vẽ đường tròn.' },
  { en: 'calculator', ipa: '/ˈkælkjuleɪtə/', pos: 'n', vi: 'máy tính cầm tay', ex: 'A calculator can multiply big numbers in a second.', exVi: 'Máy tính cầm tay nhân được các số lớn chỉ trong một giây.' },
  { en: 'pencil sharpener', ipa: '/ˈpensl ˌʃɑːpənə/', pos: 'n', vi: 'cái gọt bút chì', ex: 'The tip of my pencil is broken. Can I use your pencil sharpener?', exVi: 'Đầu bút chì của tớ bị gãy rồi. Tớ dùng cái gọt bút chì của cậu được không?' },
  { en: 'textbook', ipa: '/ˈtekstbʊk/', pos: 'n', vi: 'sách giáo khoa', ex: 'Please open your English textbook at page ten.', exVi: 'Các em hãy mở sách giáo khoa Tiếng Anh trang mười.' },
  { en: 'folder', ipa: '/ˈfəʊldə/', pos: 'n', vi: 'bìa đựng tài liệu', ex: 'She keeps all her test papers in a plastic folder.', exVi: 'Cô ấy cất tất cả bài kiểm tra trong một bìa nhựa đựng tài liệu.' },
  { en: 'boarding school', ipa: '/ˈbɔːdɪŋ skuːl/', pos: 'n', vi: 'trường nội trú', ex: 'He studies at a boarding school, so he only goes home at weekends.', exVi: 'Anh ấy học ở trường nội trú nên chỉ về nhà vào cuối tuần.' },
  { en: 'international', ipa: '/ˌɪntəˈnæʃnəl/', pos: 'adj', vi: 'quốc tế', ex: 'It is an international school with students from ten countries.', exVi: 'Đó là một trường quốc tế có học sinh đến từ mười nước.' },
  { en: 'knock', ipa: '/nɒk/', pos: 'v', vi: 'gõ (cửa)', ex: 'Please knock on the door before you come in.', exVi: 'Hãy gõ cửa trước khi vào.' },
  { en: 'share', ipa: '/ʃeə/', pos: 'v', vi: 'chia sẻ, dùng chung', ex: 'I share my snacks with my friends at break time.', exVi: 'Tôi chia đồ ăn vặt cho các bạn vào giờ ra chơi.' },
  { en: 'greenhouse', ipa: '/ˈɡriːnhaʊs/', pos: 'n', vi: 'nhà kính trồng cây', ex: 'Our class grows vegetables in the school greenhouse.', exVi: 'Lớp chúng tôi trồng rau trong nhà kính của trường.' },
  { en: 'equipment', ipa: '/ɪˈkwɪpmənt/', pos: 'n', vi: 'thiết bị, dụng cụ', ex: 'The new computer room has a lot of modern equipment.', exVi: 'Phòng máy tính mới có nhiều thiết bị hiện đại.' },
  { en: 'activity', ipa: '/ækˈtɪvəti/', pos: 'n', vi: 'hoạt động', ex: 'Drawing is my favourite activity after lessons.', exVi: 'Vẽ là hoạt động tôi thích nhất sau giờ học.' },
  { en: 'borrow', ipa: '/ˈbɒrəʊ/', pos: 'v', vi: 'mượn', ex: 'Students can borrow books from the school library for two weeks.', exVi: 'Học sinh có thể mượn sách của thư viện trường trong hai tuần.' },
  { en: 'remember', ipa: '/rɪˈmembə/', pos: 'v', vi: 'nhớ', ex: 'Please remember to bring your calculator tomorrow.', exVi: 'Ngày mai các em nhớ mang máy tính cầm tay nhé.' },
  { en: 'creative', ipa: '/kriˈeɪtɪv/', pos: 'adj', vi: 'sáng tạo', ex: 'Painting and writing stories are creative hobbies.', exVi: 'Vẽ tranh và viết truyện là những sở thích đòi hỏi sự sáng tạo.' },
  { en: 'smart', ipa: '/smɑːt/', pos: 'adj', vi: 'bảnh bao, chỉnh tề', ex: 'You look very smart in your new uniform.', exVi: 'Cậu mặc bộ đồng phục mới trông rất chỉnh tề.' },
  { en: 'surround', ipa: '/səˈraʊnd/', pos: 'v', vi: 'bao quanh', ex: 'Green hills surround our small school.', exVi: 'Những ngọn đồi xanh bao quanh ngôi trường nhỏ của chúng tôi.' },
  { en: 'interview', ipa: '/ˈɪntəvjuː/', pos: 'n', vi: 'cuộc phỏng vấn', ex: 'I often read an interview with a famous singer in this magazine.', exVi: 'Tôi hay đọc bài phỏng vấn một ca sĩ nổi tiếng trong tạp chí này.' },
  { en: 'pocket money', ipa: '/ˈpɒkɪt ˌmʌni/', pos: 'n', vi: 'tiền tiêu vặt', ex: 'My parents give me pocket money every week, and I save half of it.', exVi: 'Tuần nào bố mẹ cũng cho tôi tiền tiêu vặt, và tôi để dành một nửa.' },
];
const vi = (en: string) => words.find((w) => w.en === en)!.vi;
/** Frame, right verb, wrong verbs, meaning, the reason. */
const PHRASES: [string, string, string[], string, string][] = [
  [`I ${GAP} my homework after dinner.`, 'do', ['make', 'play', 'go'], 'Tôi làm bài tập về nhà sau bữa tối.', 'homework đi với **do**. Tiếng Việt nói "làm" nên nhiều em chọn nhầm make.'],
  [`They ${GAP} football in the playground.`, 'play', ['do', 'go', 'make'], 'Họ chơi bóng đá ở sân trường.', 'Môn có bóng hoặc có đội đi với **play**.'],
  [`We ${GAP} a maths lesson at eight o'clock.`, 'have', ['study', 'play', 'go'], 'Chúng tôi có tiết toán lúc tám giờ.', 'Có tiết học là **have a lesson**. study đi với tên môn: study maths.'],
  [`My sister and I ${GAP} judo on Sundays.`, 'do', ['play', 'go', 'make'], 'Chị tôi và tôi tập judo vào Chủ nhật.', 'Võ thuật và bài tập thể chất không có bóng đi với **do**.'],
  [`I want to ${GAP} physics at university.`, 'study', ['play', 'make', 'go'], 'Tôi muốn học vật lí ở đại học.', 'Học một môn là **study** + tên môn.'],
  [`We ${GAP} lunch at the school canteen.`, 'have', ['study', 'play', 'go'], 'Chúng tôi ăn trưa ở nhà ăn của trường.', 'Bữa ăn đi với **have**: have breakfast, have lunch, have dinner.'],
  [`Students ${GAP} exercise in the playground every morning.`, 'do', ['play', 'go', 'study'], 'Sáng nào học sinh cũng tập thể dục ở sân trường.', 'Tập thể dục là **do exercise**.'],
  [`I often ${GAP} chess with my father.`, 'play', ['do', 'go', 'make'], 'Tôi hay chơi cờ vua với bố.', 'Trò chơi đi với **play**.'],
  [`Remember to ${GAP} a uniform on Mondays.`, 'wear', ['carry', 'do', 'play'], 'Nhớ mặc đồng phục vào thứ Hai.', 'Mặc quần áo là **wear**; carry là mang, xách.'],
  [`She can ${GAP} the piano very well.`, 'play', ['do', 'go', 'make'], 'Cô ấy chơi đàn piano rất hay.', 'Nhạc cụ đi với **play the**.'],
  [`Please ${GAP} on the door first.`, 'knock', ['share', 'borrow', 'surround'], 'Trước hết hãy gõ cửa.', 'Gõ cửa là **knock on the door**, không bỏ on.'],
  [`You can ${GAP} a book from the library.`, 'borrow', ['knock', 'surround', 'remember'], 'Em có thể mượn một quyển sách của thư viện.', 'Mượn của ai, của đâu là **borrow** something **from**.'],
];
const wordLesson = wordKinds('A6.1.01', words).map((k) => apart(k, [['smart', 'creative'], ['equipment', 'textbook'], ['borrow', 'share']]));
const odd = (list: string[], out: string, why: Rich): Q => q(2, 'Từ nào khác nhóm với ba từ còn lại?', out, list, why);

// Sounds --------------------------------------------------------------------
type Sound = [marked: string, ipa: string];
const show = (list: Sound[]) => list.map(([w, i]) => `${w} ${i}`).join('; ');
const AA: Sound[] = [['sm__ar__t', '/smɑːt/'], ['__ar__t', '/ɑːt/'], ['cl__a__ss', '/klɑːs/'], ['g__ar__den', '/ˈɡɑːdn/'], ['p__ar__k', '/pɑːk/'], ['f__a__ther', '/ˈfɑːðə/'], ['__a__fternoon', '/ˌɑːftəˈnuːn/'], ['__au__nt', '/ɑːnt/'], ['h__ear__t', '/hɑːt/'], ['guit__ar__', '/ɡɪˈtɑː/'], ['b__a__throom', '/ˈbɑːθruːm/'], ['m__ar__ket', '/ˈmɑːkɪt/']];
const UH: Sound[] = [['l__u__nch', '/lʌntʃ/'], ['st__u__dy', '/ˈstʌdi/'], ['s__u__bject', '/ˈsʌbdʒɪkt/'], ['c__o__me', '/kʌm/'], ['br__o__ther', '/ˈbrʌðə/'], ['M__o__nday', '/ˈmʌndeɪ/'], ['m__o__ney', '/ˈmʌni/'], ['y__ou__ng', '/jʌŋ/'], ['c__ou__ntry', '/ˈkʌntri/'], ['l__o__ve', '/lʌv/'], ['bl__oo__d', '/blʌd/'], ['c__o__mpass', '/ˈkʌmpəs/']];
/** Same letters, other sound: [letters, words with the sound, traps]. */
const TRAPS: { letters: string; sound: string; same: Sound[]; out: Sound[] }[] = [
  { letters: 'o', sound: '/ʌ/', same: [['c__o__me', '/kʌm/'], ['br__o__ther', '/ˈbrʌðə/'], ['m__o__ther', '/ˈmʌðə/'], ['M__o__nday', '/ˈmʌndeɪ/'], ['m__o__ney', '/ˈmʌni/'], ['l__o__ve', '/lʌv/'], ['s__o__me', '/sʌm/'], ['n__o__thing', '/ˈnʌθɪŋ/']], out: [['sh__o__p', '/ʃɒp/'], ['cl__o__ck', '/klɒk/'], ['h__o__bby', '/ˈhɒbi/'], ['h__o__me', '/həʊm/'], ['ph__o__ne', '/fəʊn/'], ['d__o__ctor', '/ˈdɒktə/']] },
  { letters: 'u', sound: '/ʌ/', same: [['l__u__nch', '/lʌntʃ/'], ['st__u__dy', '/ˈstʌdi/'], ['s__u__bject', '/ˈsʌbdʒɪkt/'], ['s__u__n', '/sʌn/'], ['f__u__nny', '/ˈfʌni/'], ['n__u__mber', '/ˈnʌmbə/'], ['b__u__s', '/bʌs/']], out: [['p__u__t', '/pʊt/'], ['f__u__ll', '/fʊl/'], ['m__u__sic', '/ˈmjuːzɪk/'], ['__u__niform', '/ˈjuːnɪfɔːm/'], ['st__u__dent', '/ˈstjuːdnt/'], ['comp__u__ter', '/kəmˈpjuːtə/']] },
  { letters: 'a', sound: '/ɑː/', same: [['cl__a__ss', '/klɑːs/'], ['gl__a__ss', '/ɡlɑːs/'], ['__a__sk', '/ɑːsk/'], ['__a__nswer', '/ˈɑːnsə/'], ['f__a__ther', '/ˈfɑːðə/'], ['l__a__st', '/lɑːst/'], ['gr__a__ss', '/ɡrɑːs/'], ['b__a__throom', '/ˈbɑːθruːm/']], out: [['m__a__p', '/mæp/'], ['f__a__mily', '/ˈfæməli/'], ['h__a__ppy', '/ˈhæpi/'], ['n__a__me', '/neɪm/'], ['t__a__ble', '/ˈteɪbl/'], ['gr__a__de', '/ɡreɪd/']] },
  { letters: 'ar', sound: '/ɑː/', same: [['__ar__t', '/ɑːt/'], ['p__ar__k', '/pɑːk/'], ['g__ar__den', '/ˈɡɑːdn/'], ['f__ar__m', '/fɑːm/'], ['st__ar__t', '/stɑːt/'], ['m__ar__ket', '/ˈmɑːkɪt/'], ['p__ar__ty', '/ˈpɑːti/'], ['c__ar__d', '/kɑːd/']], out: [['w__ar__m', '/wɔːm/'], ['qu__ar__ter', '/ˈkwɔːtə/'], ['calend__ar__', '/ˈkælɪndə/'], ['doll__ar__', '/ˈdɒlə/']] },
  { letters: 'ou', sound: '/ʌ/', same: [['y__ou__ng', '/jʌŋ/'], ['c__ou__ntry', '/ˈkʌntri/'], ['c__ou__sin', '/ˈkʌzn/'], ['t__ou__ch', '/tʌtʃ/'], ['en__ou__gh', '/ɪˈnʌf/']], out: [['h__ou__se', '/haʊs/'], ['m__ou__th', '/maʊθ/'], ['gr__ou__p', '/ɡruːp/'], ['cl__ou__d', '/klaʊd/'], ['s__ou__p', '/suːp/']] },
];
/** Three words that differ only in the vowel: /ɑː/, /ʌ/, /æ/. */
const TRIOS: [string, string, string][][] = [
  [['cart', '/kɑːt/', 'xe đẩy'], ['cut', '/kʌt/', 'cắt'], ['cat', '/kæt/', 'con mèo']],
  [['heart', '/hɑːt/', 'trái tim'], ['hut', '/hʌt/', 'túp lều'], ['hat', '/hæt/', 'cái mũ']],
  [['March', '/mɑːtʃ/', 'tháng Ba'], ['much', '/mʌtʃ/', 'nhiều'], ['match', '/mætʃ/', 'trận đấu']],
  [['barn', '/bɑːn/', 'nhà kho ở trang trại'], ['bun', '/bʌn/', 'bánh mì tròn'], ['ban', '/bæn/', 'lệnh cấm']],
  [['harm', '/hɑːm/', 'gây hại'], ['hum', '/hʌm/', 'ngân nga'], ['ham', '/hæm/', 'giăm bông']],
  [['carp', '/kɑːp/', 'cá chép'], ['cup', '/kʌp/', 'cái tách'], ['cap', '/kæp/', 'mũ lưỡi trai']],
  [['bark', '/bɑːk/', 'sủa'], ['buck', '/bʌk/', 'con hươu đực'], ['back', '/bæk/', 'cái lưng']],
];
const inLine = (listen: string, sound: string, right: string[], wrong: string[], why: Rich): Q => ({ lv: 3, ask: `Nghe câu rồi chọn tất cả các từ có âm ${sound}.`, listen: [listen], field: { k: 'multi', right, wrong }, steps: [why] });

// Present simple ------------------------------------------------------------
const VERBS: [base: string, s: string, rest: string[], vi: string][] = [
  ['walk', 'walks', ['to school', 'in the morning'], 'đi bộ đến trường vào buổi sáng'], ['play', 'plays', ['football', 'after school'], 'chơi bóng đá sau giờ học'], ['study', 'studies', ['maths', 'in the evening'], 'học toán vào buổi tối'], ['watch', 'watches', ['cartoons', 'at weekends'], 'xem phim hoạt hình vào cuối tuần'],
  ['do', 'does', ['homework', 'after dinner'], 'làm bài tập sau bữa tối'], ['go', 'goes', ['to the library', 'on Fridays'], 'đến thư viện vào thứ Sáu'], ['have', 'has', ['lunch', 'at school'], 'ăn trưa ở trường'], ['wash', 'washes', ['the dishes', 'in the evening'], 'rửa bát vào buổi tối'],
  ['carry', 'carries', ['a big bag', 'to school'], 'mang một chiếc cặp to đến trường'], ['finish', 'finishes', ['school', 'at five o\'clock'], 'tan học lúc năm giờ'], ['wear', 'wears', ['a uniform', 'on Mondays'], 'mặc đồng phục vào thứ Hai'], ['borrow', 'borrows', ['books', 'from the library'], 'mượn sách của thư viện'],
  ['tidy', 'tidies', ['the classroom', 'on Saturdays'], 'dọn lớp học vào thứ Bảy'], ['read', 'reads', ['comics', 'at break time'], 'đọc truyện tranh vào giờ ra chơi'], ['practise', 'practises', ['the guitar', 'at weekends'], 'tập đàn ghi ta vào cuối tuần'], ['fly', 'flies', ['a kite', 'in summer'], 'thả diều vào mùa hè'],
];
const ALONE: [string, string][] = [...VERBS.map(([a, b]): [string, string] => [a, b]), ['teach', 'teaches'], ['fix', 'fixes'], ['miss', 'misses'], ['enjoy', 'enjoys'], ['stay', 'stays'], ['try', 'tries'], ['brush', 'brushes'], ['catch', 'catches'], ['say', 'says'], ['cry', 'cries']];
const MANY = ['I', 'You', 'We', 'They', 'My friends', 'Nam and Minh']; const ONE = ['He', 'She', 'My sister', 'My brother', 'Lan', 'My cousin'];
const low = (s: string) => s.replace(/^(You|We|They|My|He|She)\b/, (x) => x.toLowerCase());
const ending = (v: string): Rich => (v === 'have' ? '**have** là trường hợp riêng: đổi thành **has**.' : /[^aeiou]y$/.test(v) ? `**${v}** tận cùng là phụ âm + y nên đổi y thành i rồi thêm es: **${v.slice(0, -1)}ies**.` : /(o|s|x|sh|ch)$/.test(v) ? `**${v}** tận cùng là ${/(sh|ch)$/.exec(v)?.[0] ?? v.slice(-1)} nên thêm es: **${v}es**.` : /y$/.test(v) ? `**${v}** tận cùng là nguyên âm + y nên chỉ thêm s: **${v}s**.` : `**${v}** chỉ cần thêm s: **${v}s**.`);
const who = (s: string, one: boolean): Rich => one ? `Chủ ngữ **${s}** là ngôi thứ ba số ít (một người khác, không phải I hay you).` : `Chủ ngữ **${s}** không phải ngôi thứ ba số ít.`;
const verbForm = (r: Rand, lv: Level): Ex => {
  if (lv === 1) { const [b, s] = r.pick(ALONE); return { ask: `Viết dạng của động từ **${b}** khi đi với he, she, it trong câu khẳng định.`, field: { k: 'blanks', items: [{ label: `${b} →`, answer: s, type: 'text' }] }, steps: [ending(b)], slips: s === `${b}s` ? { [b]: 'He, she, it cần thêm đuôi vào động từ.' } : { [`${b}s`]: 'Không phải động từ nào cũng chỉ thêm s. Nhìn lại chữ cuối của từ.', [b]: 'He, she, it cần thêm đuôi vào động từ.' } }; }
  const one = r.yes(0.6); const s = r.pick(one ? ONE : MANY); const [b, f, rest] = r.pick(VERBS); const mode = r.int(0, 2); const tail = rest.join(' ');
  if (mode === 0) return { ask: `Chia động từ trong ngoặc ở thì hiện tại đơn.\n${s} ${GAP} (**${b}**) ${tail}.`, field: { k: 'blanks', items: [{ answer: one ? f : b, type: 'text' }] }, steps: [who(s, one), one ? ending(b) : `Vì vậy giữ nguyên động từ: **${b}**.`, `Câu đủ: ${s} ${one ? f : b} ${tail}.`], slips: { [one ? b : f]: one ? 'Chủ ngữ là ngôi thứ ba số ít nên động từ cần đuôi s/es.' : 'Chỉ he, she, it và một người, một vật mới cần đuôi s/es.' } };
  if (mode === 1) return { ask: `Chia động từ trong ngoặc ở thì hiện tại đơn, dạng phủ định.\n${s} ${GAP} (**not / ${b}**) ${tail}.`, field: { k: 'blanks', items: [{ answer: `${one ? "doesn't" : "don't"} ${b}`, type: 'text' }] }, steps: [who(s, one), `Phủ định dùng **${one ? "doesn't" : "don't"}** + động từ nguyên mẫu. ${one ? 'Đuôi s đã nằm trong does nên động từ sau đó không còn s.' : ''}`.trim(), `Câu đủ: ${s} ${one ? "doesn't" : "don't"} ${b} ${tail}.`], slips: { [`${one ? "doesn't" : "don't"} ${f}`]: "Sau don't, doesn't động từ luôn ở nguyên mẫu.", [`${one ? "don't" : "doesn't"} ${b}`]: 'Xem lại chủ ngữ để chọn don\'t hay doesn\'t.' } };
  return { ask: `Điền trợ động từ và động từ để được câu hỏi ở thì hiện tại đơn.\n(1) ${GAP} ${low(s)} (2) ${GAP} (**${b}**) ${tail}?`, field: { k: 'blanks', items: [{ label: '(1)', answer: one ? 'Does' : 'Do', type: 'text' }, { label: '(2)', answer: b, type: 'text' }] }, steps: [who(s, one), `Câu hỏi đưa **${one ? 'Does' : 'Do'}** lên trước chủ ngữ, động từ ở nguyên mẫu: **${b}**.`, `Câu đủ: ${one ? 'Does' : 'Do'} ${low(s)} ${b} ${tail}?`] };
};
const verbError = (r: Rand): Ex => {
  const kind = r.int(0, 6); const one = [0, 2, 3, 5, 6].includes(kind); const s = r.pick(one ? ONE : MANY); const [b, f, rest] = r.pick(VERBS); const tail = rest.join(' ');
  const [bad, good, wrong, right, why]: [string, string, string, string, Rich] = kind === 0 ? [`${s} ${b} ${tail}.`, `${s} ${f} ${tail}.`, b, f, `Câu khẳng định với ngôi thứ ba số ít phải có đuôi s/es. ${ending(b)}`]
    : kind === 1 ? [`${s} ${f} ${tail}.`, `${s} ${b} ${tail}.`, f, b, 'Chủ ngữ này đi với động từ nguyên mẫu, không thêm s/es.']
    : kind === 2 ? [`${s} doesn't ${f} ${tail}.`, `${s} doesn't ${b} ${tail}.`, f, b, "Sau doesn't động từ trở về nguyên mẫu, vì does đã mang đuôi s/es."]
    : kind === 3 ? [`${s} don't ${b} ${tail}.`, `${s} doesn't ${b} ${tail}.`, "don't", "doesn't", "Ngôi thứ ba số ít dùng doesn't."]
    : kind === 4 ? [`${s} doesn't ${b} ${tail}.`, `${s} don't ${b} ${tail}.`, "doesn't", "don't", "Chỉ ngôi thứ ba số ít mới dùng doesn't; ở đây dùng don't."]
    : kind === 5 ? [`Does ${low(s)} ${f} ${tail}?`, `Does ${low(s)} ${b} ${tail}?`, f, b, 'Câu hỏi đã có Does thì động từ ở nguyên mẫu.']
    : [`Do ${low(s)} ${b} ${tail}?`, `Does ${low(s)} ${b} ${tail}?`, 'Do', 'Does', 'Hỏi về ngôi thứ ba số ít dùng Does.'];
  return { ask: `Câu sau có một lỗi ở động từ hoặc trợ động từ. Tìm từ sai và sửa lại.\n**${bad}**`, field: { k: 'blanks', items: [{ label: 'Từ sai:', answer: wrong, type: 'text' }, { label: 'Sửa thành:', answer: right, type: 'text' }] }, steps: [who(s, one), why, `Câu đúng: ${good}`] };
};

// Adverbs of frequency ------------------------------------------------------
const BE: [string, string, string[], string][] = [['She', 'is', ['late', 'for school'], 'đi học muộn'], ['We', 'are', ['busy', 'on Mondays'], 'bận vào thứ Hai'], ['I', 'am', ['hungry', 'before lunch'], 'đói trước bữa trưa'], ['The library', 'is', ['quiet', 'in the afternoon'], 'yên tĩnh vào buổi chiều'], ['My brother', 'is', ['noisy', 'at home'], 'ồn ào khi ở nhà'], ['The boys', 'are', ['thirsty', 'after football'], 'khát nước sau khi đá bóng'], ['Lan', 'is', ['careful', 'with her books'], 'cẩn thận với sách vở'], ['They', 'are', ['at home', 'on Sundays'], 'ở nhà vào Chủ nhật']];
const ADV = SCALE.map((x) => x[0]);
interface Row { s: string; v: string; rest: string[]; be: boolean; base: string; one: boolean }
const row = (r: Rand): Row => { if (r.yes(0.45)) { const [s, v, rest] = r.pick(BE); return { s, v, rest, be: true, base: v, one: v === 'is' }; } const one = r.yes(0.6); const [b, f, rest] = r.pick(VERBS); return { s: r.pick(one ? ONE : MANY), v: one ? f : b, rest, be: false, base: b, one }; };
/** "She goes often to the library" is good English, so go and walk only take the adverbs that never stand there. */
const adverb = (r: Rand, x: Row) => r.pick(['go', 'walk'].includes(x.base) ? ['always', 'usually', 'never'] : ADV);
const say = (x: Row, a: string) => `${x.s} ${x.be ? `${x.v} ${a}` : `${a} ${x.v}`} ${x.rest.join(' ')}.`;
const place = (x: Row, a: string): Rich => x.be ? `Động từ của câu là **${x.v}** (be), nên **${a}** đứng **sau** ${x.v}.` : `Động từ của câu là **${x.v}** (động từ thường), nên **${a}** đứng **trước** ${x.v}.`;
const frequency = (r: Rand, lv: Level): Ex => {
  if (lv === 1) {
    const [n, right, wrong] = r.pick<[number, string, string[]]>([[5, 'always', ['sometimes', 'rarely', 'never']], [0, 'never', ['always', 'usually', 'sometimes']], [2, 'sometimes', ['always', 'usually', 'never']], [4, 'usually', ['always', 'rarely', 'never']]]); const s = r.pick(['Nam', 'Lan', 'My cousin', 'Mai']); const [v, vb] = r.pick([['walks to school', 'walk to school'], ['has lunch at school', 'have lunch at school'], ['goes to school by bus', 'go to school by bus'], ['plays badminton at break time', 'play badminton at break time'], ['reads in the library', 'read in the library']]);
    const fact = n === 0 ? `${s} doesn't ${vb} on any school day.` : n === 5 ? `${s} ${v} on all five school days.` : `${s} ${v} on ${n === 2 ? 'two' : 'four'} of the five school days.`;
    return { ask: `Chọn từ hợp với thông tin.\n${fact}\n${s} ${GAP} ${v}.`, field: opts(right, ...wrong), steps: [`${n} trên 5 ngày học: ${n === 5 ? 'ngày nào cũng có' : n === 0 ? 'không có ngày nào' : n === 4 ? 'gần như ngày nào cũng có, nhưng chưa phải tất cả' : 'lúc có lúc không, chưa tới một nửa'}, nên chọn **${right}** (${SCALE.find((x) => x[0] === right)![2]}).`, `Câu đủ: ${s} ${right} ${v}.`] };
  }
  const x = row(r); const a = adverb(r, x); const rest = x.rest.join(' '); const good = say(x, a);
  return { ask: `Thêm **${a}** vào câu "${x.s} ${x.v} ${rest}." Câu nào đúng?`, field: opts(good, x.be ? `${x.s} ${a} ${x.v} ${rest}.` : `${x.s} ${x.v} ${a} ${rest}.`, x.be ? `${x.s} ${a} ${rest}.` : `${x.s} ${x.one ? 'is' : x.s === 'I' ? 'am' : 'are'} ${a} ${x.v} ${rest}.`), steps: [place(x, a), `Vậy câu đúng là: ${good}`] };
};
const frequencyFix = (r: Rand): Ex => {
  const x = row(r); const rest = x.rest.join(' ');
  if (!x.be && r.yes(0.35)) { const bad = `${x.s} ${x.one ? "doesn't" : "don't"} never ${x.base} ${rest}.`; const good = `${x.s} never ${x.v} ${rest}.`; return { ask: `Câu sau dùng sai với từ **never**. Viết lại cả câu cho đúng, giữ từ never.\n**${bad}**`, field: { k: 'blanks', items: [{ answer: good, type: 'text' }] }, steps: [`never đã có nghĩa "không bao giờ" nên không dùng thêm ${x.one ? "doesn't" : "don't"}.`, `Bỏ trợ động từ thì động từ phải chia theo chủ ngữ **${x.s}**: **${x.v}**.`, `Câu đúng: ${good}`] }; }
  const a = adverb(r, x); const good = say(x, a); const bad = x.be ? `${x.s} ${a} ${x.v} ${rest}.` : `${x.s} ${x.v} ${a} ${rest}.`; const free = ['usually', 'often', 'sometimes'].includes(a);
  const front = `${a[0].toUpperCase()}${a.slice(1)} ${low(x.s).replace(/^The/, 'the')} ${x.v} ${rest}.`;
  return { ask: `Từ chỉ tần suất trong câu sau đứng sai chỗ. Viết lại cả câu cho đúng.\n**${bad}**`, field: { k: 'blanks', items: [{ answer: good, type: 'text', accept: free ? [front, front.replace(' ', ', '), `${x.s} ${x.v} ${rest} ${a}.`] : [] }] }, steps: [place(x, a), `Câu đúng: ${good}`] };
};
const frequencyOrder = (r: Rand): Ex => { const x = row(r); const a = adverb(r, x); const s = low(x.s).replace(/^The/, 'the'); return { ask: 'Sắp xếp thành câu đúng: bắt đầu bằng chủ ngữ, trạng từ chỉ tần suất đứng ngay cạnh động từ.', field: { k: 'order', items: x.be ? [s, x.v, a, ...x.rest] : [s, a, x.v, ...x.rest] }, steps: [place(x, a), `Câu đúng: ${say(x, a)}`] }; };

// Listening -----------------------------------------------------------------
const meetAnna = ["Hi, Phong. This is Anna, my new classmate.", "Nice to meet you, Anna. Where are you from?", "Nice to meet you, too. I'm from Canada, but I live in Da Nang now.", "Do you live near our school?", "Yes, I do. My house is on Hoa Binh Street. I usually walk to school with my brother.", "What's your favourite subject, Anna?", "I love science. I like art, but I can't draw well.", "We have a science club every Thursday. Would you like to join us?", "Yes, I'd love to! What time does it start?", "At four o'clock, in the greenhouse."];
const aboutMinh = ["I would like to introduce my best friend. His name is Minh, and he is twelve years old.", "We are in the same class, but he doesn't live near me. He lives in a village, so he goes to school by bus.", "Minh is very good at maths. I often ask him for help with my homework.", "In his free time, he plays the guitar. He practises for thirty minutes every evening.", "He is a bit quiet, but he is always kind to other people.", "At weekends, we often go fishing together. I'm happy to have a friend like him."];

// Reading -------------------------------------------------------------------
const three = "**Linh:** My school is a boarding school in the mountains. Green forests surround it. We live at school from Monday to Friday and go home at the weekend. After lessons, we play games together, so I never feel lonely.\n**David:** I study at an international school in the city. My classmates come from twelve countries. We speak English in class, and we also learn Vietnamese twice a week. I love our big library.\n**Hoa:** I go to an art school. In the morning, we study maths and English, like other students. In the afternoon, we have painting, music and dance lessons. My friends are very creative. Every May, we show our pictures to our parents.";
const saoMai = "My name is Minh, and I am in class 6B at Sao Mai School. It is a small school, but it has a beautiful garden and a greenhouse. Our lessons usually start at half past seven. On Mondays, we always wear our uniforms. At break time, I often play badminton with my friend Phong. He is faster than me, so I rarely win! On Wednesday afternoons, I go to the science club. We grow vegetables in the greenhouse and give them to the school kitchen. My favourite teacher is Ms Thu. She teaches history and tells us exciting stories. She is never angry with us. I really like my new school.";

const chapter: Chapter = {
  id: 'A6.1', name: 'Trường mới', lessons: [
    {
      id: 'A6.1.01', title: 'Từ vựng: trường mới', use: 'Kể về trường lớp, đồ dùng và việc em làm ở trường.',
      core: [
        'Hai mươi từ chia thành bốn nhóm để dễ nhớ:',
        { table: [['Nhóm', 'Từ'], ['Đồ dùng', 'uniform, compass, calculator, pencil sharpener, textbook, folder, equipment'], ['Trường và nơi chốn', 'boarding school, international, greenhouse, surround'], ['Việc làm, hoạt động', 'knock, share, borrow, remember, activity, interview'], ['Người và tiền', 'smart, creative, pocket money']] },
        { fig: school, cap: 'Cây xanh bao quanh trường: Trees surround the school.' },
        'Bốn động từ hay ghép với việc ở trường:',
        { list: ['**do**: do homework, do exercise, do judo', '**play**: play football, play chess, play the piano', '**have**: have lessons, have lunch', '**study**: study maths, study English'] },
      ],
      words,
      why: ['Nhiều danh từ tiếng Anh có động từ "quen đi cùng". Cả cụm do homework là một khối, không ghép từ "làm" với "bài tập" theo tiếng Việt. Vì vậy hãy học cả cụm.', '**equipment** không đếm được: không có an equipment hay equipments. Muốn nói một món thì dùng a piece of equipment.'],
      example: { ask: `Chọn từ đúng: We (**study / have**) a maths lesson on Monday morning.`, steps: ['Từ đứng sau chỗ trống là **a maths lesson** (một tiết toán), không phải tên môn.', 'Tiết học đi với **have**; study chỉ đi với tên môn: study maths.', 'Câu đúng: We have a maths lesson on Monday morning. (Chúng tôi có tiết toán vào sáng thứ Hai.)'] },
      mistakes: ['Nói study a lesson, learn a lesson khi muốn nói "có tiết học". Đúng là have a lesson.', 'Nói make homework vì dịch từ "làm". Đúng là do homework.', '**borrow** là mượn về cho mình, **lend** là cho người khác mượn. Hai từ này ngược chiều nhau.'],
      kinds: [
        ...wordLesson,
        { id: 'A6.1.01d', name: 'Nhìn tranh, ghép cụm, tìm từ khác nhóm', lv: [1, 2], gen: (r, lv) => {
          if (lv === 1) { const names = Object.keys(THINGS); const w = r.pick(names); return { ask: 'Tranh vẽ gì?', fig: THINGS[w], field: opts(w, ...r.mix(names.filter((x) => x !== w))), steps: [`Đây là **${w}**: ${vi(w)}.`] }; }
          const [frame, right, wrong, meaning, why] = r.pick(PHRASES); return { ask: `Chọn động từ ghép đúng với phần còn lại của câu.\n${frame}`, field: opts(right, ...wrong), steps: [why, `Nghĩa cả câu: ${meaning}`] };
        }, bank: [
          odd(['compass', 'calculator', 'textbook'], 'greenhouse', 'compass, calculator, textbook là đồ dùng học tập; **greenhouse** là một nơi trồng cây.'),
          odd(['borrow', 'share', 'knock'], 'creative', 'borrow, share, knock là động từ; **creative** là tính từ.'),
          odd(['library', 'playground', 'greenhouse'], 'folder', 'library, playground, greenhouse là nơi trong trường; **folder** là bìa đựng tài liệu.'),
          odd(['smart', 'creative', 'international'], 'activity', 'smart, creative, international là tính từ; **activity** là danh từ. Đuôi -ity thường là đuôi danh từ.'),
          odd(['maths', 'history', 'science'], 'textbook', 'maths, history, science là môn học; **textbook** là sách giáo khoa.'),
          odd(['football', 'chess', 'badminton'], 'homework', 'football, chess, badminton đi với play; **homework** đi với do.'),
          { lv: 2, ask: 'Ghép động từ với phần đi cùng.', field: { k: 'match', pairs: [['do', 'homework'], ['play', 'the piano'], ['have', 'lunch'], ['wear', 'a uniform']] }, steps: ['do homework: làm bài tập; play the piano: chơi piano; have lunch: ăn trưa; wear a uniform: mặc đồng phục.', 'have ghép được với nhiều danh từ nên để lại sau cùng: ghép chắc play the piano, do homework, wear a uniform trước, còn lại là have lunch.'] },
          { lv: 2, ask: 'Ghép nửa đầu với nửa sau để thành từ ghép về trường học.', field: { k: 'match', pairs: [['pencil', 'sharpener'], ['boarding', 'school'], ['pocket', 'money'], ['computer', 'room']] }, steps: ['pencil sharpener: cái gọt bút chì; boarding school: trường nội trú; pocket money: tiền tiêu vặt; computer room: phòng máy tính.'] },
          { lv: 2, ask: 'Ghép vật với việc dùng vật đó.', field: { k: 'match', pairs: [['compass', 'draw circles'], ['calculator', 'do sums quickly'], ['folder', 'keep papers'], ['greenhouse', 'grow plants']] }, steps: ['compass để vẽ đường tròn; calculator để tính nhanh; folder để cất giấy tờ; greenhouse để trồng cây.'] },
        ] },
        { id: 'A6.1.01e', name: 'Dạng đúng của từ', lv: [3], bank: [
          slip(typed(3, `Viết dạng đúng của từ trong ngoặc.\nThere are many interesting ${GAP} at our school. (**ACTIVITY**)`, 'activities', [], 'Trước chỗ trống có **many** nên cần danh từ số nhiều.', 'activity tận cùng là phụ âm + y: đổi y thành ies, được **activities**.'), { activitys: 'Phụ âm + y thì đổi y thành ies.', activity: 'Sau many cần danh từ số nhiều.' }),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nHer pictures are beautiful. She is a very ${GAP} girl. (**CREATE**)`, 'creative', [], 'Chỗ trống đứng sau very và trước danh từ girl nên cần tính từ.', 'create (tạo ra) thêm -ive thành tính từ **creative** (sáng tạo), bỏ e cuối trước khi thêm đuôi.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nStudents from many countries study at this ${GAP} school. (**NATION**)`, 'international', [], 'Trước danh từ school cần tính từ.', 'nation (quốc gia) thêm -al thành national (thuộc quốc gia). Câu nói về nhiều nước nên thêm inter- (giữa các): **international**.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nOur school has a lot of modern ${GAP}. (**EQUIP**)`, 'equipment', [], 'Sau tính từ modern cần danh từ.', 'equip (trang bị) thêm -ment thành danh từ **equipment**. Từ này không đếm được nên không thêm s.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nCan I borrow your pencil ${GAP}? (**SHARP**)`, 'sharpener', [], 'Cần tên một đồ vật ghép với pencil.', 'sharp (nhọn) → sharpen (làm cho nhọn) → **sharpener** (cái gọt). Đuôi -er chỉ người hoặc vật làm việc đó.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nI need a ${GAP} to do this sum. (**CALCULATE**)`, 'calculator', [], 'Sau a cần danh từ chỉ vật.', 'calculate (tính toán) bỏ e, thêm -or thành **calculator** (máy tính). Từ này viết -or, không viết -er.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nMs Hoa is a friendly and ${GAP} teacher. (**HELP**)`, 'helpful', [], 'Chỗ trống nối với friendly bằng and và đứng trước teacher nên cần tính từ.', 'help thêm -ful thành **helpful** (hay giúp đỡ).'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nHe always dresses ${GAP} for school. (**SMART**)`, 'smartly', [], 'Chỗ trống nói rõ cách ăn mặc (bổ nghĩa cho động từ dresses) nên cần trạng từ.', 'smart thêm -ly thành **smartly** (một cách chỉnh tề).'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nThe ${GAP} asks our teacher ten questions. (**INTERVIEW**)`, 'interviewer', [], 'Chủ ngữ của asks phải là người đặt câu hỏi.', 'interview thêm -er thành **interviewer** (người phỏng vấn).'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nShe never ${GAP} on the door before she comes in. (**KNOCK**)`, 'knocks', [], 'Câu nói về thói quen, chủ ngữ She là ngôi thứ ba số ít.', 'Động từ thêm s: **knocks**. Từ never không làm mất đuôi s.'),
        ] },
      ],
    },
    {
      id: 'A6.1.02', title: 'Ngữ âm: /ɑː/ và /ʌ/', use: 'Đọc đúng những từ như heart và hut, March và much.', need: ['A6.1.01'],
      core: [
        { fig: mouths },
        { table: [['Âm', 'Cách đọc', 'Chữ viết hay gặp'], ['/ɑː/', 'miệng mở rộng, lưỡi hạ thấp, đọc **dài**', '**ar**: smart, garden; **a**: class, father; **ear**: heart'], ['/ʌ/', 'miệng mở vừa, đọc **ngắn**, dứt khoát', '**u**: lunch, study; **o**: come, brother; **ou**: young, country']] },
        'Dấu **ː** trong phiên âm nghĩa là đọc kéo dài.',
        'Ứng dụng dùng giọng Anh. Ở giọng Mĩ, class và ask đọc với âm /æ/.',
      ],
      why: ['Độ dài và độ mở của miệng làm đổi nghĩa: heart /hɑːt/ là trái tim, hut /hʌt/ là túp lều.', 'Chữ viết tiếng Anh không luôn khớp với âm: chữ o trong come, love, money đọc là /ʌ/. Vì vậy phải nhớ theo phiên âm, không đoán theo chữ.'],
      example: { ask: 'Từ nào có phần gạch chân đọc khác: c__o__me, l__o__ve, sh__o__p, M__o__nday?', steps: ['Đọc từng từ: come /kʌm/, love /lʌv/, shop /ʃɒp/, Monday /ˈmʌndeɪ/.', 'Ba từ có âm /ʌ/, chỉ **shop** có âm /ɒ/. Chọn shop.'] },
      mistakes: ['Thấy chữ o là đọc /ɒ/. Các từ come, some, love, brother, mother, money, Monday đều đọc /ʌ/.', 'Đọc hai âm dài như nhau nên March nghe giống much.'],
      kinds: [
        { id: 'A6.1.02a', name: 'Xếp từ theo âm', lv: [1], gen: (r) => {
          if (r.yes()) { const long = r.yes(); const [w, ipa] = r.pick(long ? AA : UH); return { ask: `Phần gạch chân trong từ ${w} đọc là âm nào?`, field: { k: 'choice', options: long ? ['/ɑː/', '/ʌ/'] : ['/ʌ/', '/ɑː/'], show: ['/ɑː/', '/ʌ/'] }, steps: [`${w} đọc là ${ipa}. ${long ? 'Có dấu ː nên đây là âm dài /ɑː/, miệng mở rộng.' : 'Đây là âm ngắn /ʌ/, miệng mở vừa.'}`] }; }
          const list = r.mix([...r.mix(AA).slice(0, 2).map((x) => [x, '/ɑː/'] as const), ...r.mix(UH).slice(0, 2).map((x) => [x, '/ʌ/'] as const)]); return { ask: 'Ghép mỗi từ với âm của phần gạch chân. Một âm có thể dùng nhiều lần.', field: { k: 'match', pairs: list.map(([x, s]) => [x[0], s]) }, steps: [`Phiên âm: ${show(list.map((x) => x[0]))}.`, 'Từ nào có dấu ː ở âm này thì là /ɑː/, đọc dài; còn lại là /ʌ/, đọc ngắn.'] };
        } },
        { id: 'A6.1.02b', name: 'Chọn từ phát âm khác', lv: [2, 3], gen: (r, lv) => {
          if (lv === 2) { const long = r.yes(); const same = r.mix(long ? AA : UH).slice(0, 3); const out = r.pick(long ? UH : AA); return { ask: 'Từ nào có phần gạch chân đọc khác ba từ còn lại?', field: opts(out[0], ...same.map((x) => x[0])), steps: [`Ba từ có âm ${long ? '/ɑː/' : '/ʌ/'}: ${show(same)}.`, `Từ khác: ${show([out])}, có âm ${long ? '/ʌ/' : '/ɑː/'}.`] }; }
          const t = r.pick(TRAPS); const same = r.mix(t.same).slice(0, 3); const out = r.pick(t.out); return { ask: 'Từ nào có phần gạch chân đọc khác ba từ còn lại?', field: opts(out[0], ...same.map((x) => x[0])), steps: [`Cả bốn từ cùng viết chữ **${t.letters}** nên phải nhớ âm, không nhìn chữ.`, `Ba từ có âm ${t.sound}: ${show(same)}.`, `Từ khác: ${show([out])}.`] };
        } },
        { id: 'A6.1.02c', name: 'Nghe chọn từ', lv: [2], gen: (r) => { const t = r.pick(TRIOS); const w = r.pick(t); const twice = r.yes(); return { ask: twice ? 'Nghe một từ đọc hai lần. Đó là từ nào?' : 'Nghe và chọn từ em nghe được.', listen: twice ? [`${w[0]}.`, `${w[0]}.`] : [`${w[0]}.`], field: opts(w[0], ...t.filter((x) => x !== w).map((x) => x[0])), steps: [`Từ nghe được là **${w[0]}** ${w[1]}: ${w[2]}.`, `So sánh ba từ: ${t.map((x) => `${x[0]} ${x[1]} (${x[2]})`).join('; ')}. Âm /ɑː/ dài, /ʌ/ ngắn, /æ/ thì miệng bẹt sang hai bên.`] }; } },
        { id: 'A6.1.02d', name: 'Nghe và tìm âm trong câu', lv: [3], bank: [
          inLine('My brother has lunch at one.', '/ʌ/', ['brother', 'lunch', 'one'], ['my', 'has'], 'brother /ˈbrʌðə/, lunch /lʌntʃ/, one /wʌn/ có /ʌ/. my có /aɪ/, has có /æ/ hoặc âm yếu. Chữ o trong brother và one đều đọc là /ʌ/.'),
          inLine('My father parks his car near the garden.', '/ɑː/', ['father', 'parks', 'car', 'garden'], ['near', 'his'], 'father /ˈfɑːðə/, parks /pɑːks/, car /kɑː/, garden /ˈɡɑːdn/ có /ɑː/. near đọc /nɪə/, his đọc /hɪz/.'),
          inLine('She studies art on Monday afternoon.', '/ɑː/', ['art', 'afternoon'], ['studies', 'Monday'], 'art /ɑːt/ và afternoon /ˌɑːftəˈnuːn/ có /ɑː/. studies /ˈstʌdiz/ và Monday /ˈmʌndeɪ/ có âm ngắn /ʌ/.'),
          inLine('Come to the country in the summer.', '/ʌ/', ['come', 'country', 'summer'], ['the', 'in'], 'come /kʌm/, country /ˈkʌntri/, summer /ˈsʌmə/ có /ʌ/, dù viết bằng ba cách: o, ou, u.'),
          inLine('My aunt has a large glass of juice.', '/ɑː/', ['aunt', 'large', 'glass'], ['juice', 'my'], 'aunt /ɑːnt/, large /lɑːdʒ/, glass /ɡlɑːs/ có /ɑː/. juice đọc /dʒuːs/, my đọc /maɪ/.'),
          inLine('My cousin loves funny photos.', '/ʌ/', ['cousin', 'loves', 'funny'], ['photos', 'my'], 'cousin /ˈkʌzn/, loves /lʌvz/, funny /ˈfʌni/ có /ʌ/. photos đọc /ˈfəʊtəʊz/: cùng là chữ o nhưng đọc /əʊ/.'),
        ] },
      ],
    },
    {
      id: 'A6.1.03', title: 'Thì hiện tại đơn', use: 'Nói về thói quen, thời khóa biểu và những điều luôn đúng.', need: ['A6.1.01'],
      formulas: [
        { name: 'Khẳng định', tex: '\\text{S} + \\text{V(s/es)}', when: 'he, she, it, một người hoặc một vật: thêm s/es. I, you, we, they: giữ nguyên.', keys: ['present simple', 'hiện tại đơn'] },
        { name: 'Phủ định', tex: "\\text{S} + \\text{don't / doesn't} + \\text{V}", when: 'Sau don\'t, doesn\'t là động từ nguyên mẫu.' },
        { name: 'Câu hỏi', tex: '\\text{Do / Does} + \\text{S} + \\text{V ?}', when: 'Có từ để hỏi thì đặt nó lên đầu câu: Where does she live?' },
      ],
      core: [
        { table: [['', 'I, you, we, they', 'he, she, it'], ['+', 'I **walk** to school.', 'She **walks** to school.'], ['–', "They **don't walk**.", "He **doesn't walk**."], ['?', '**Do** you **walk**?', '**Does** she **walk**?']] },
        'Cách thêm đuôi cho he, she, it:',
        { list: ['Đa số thêm **s**: plays, wears.', 'Tận cùng **o, s, x, sh, ch** thêm **es**: goes, watches, washes.', '**Phụ âm + y** đổi thành **ies**: study → studies. Nguyên âm + y chỉ thêm s: play → plays.', 'Riêng have → **has**.'] },
        'Dấu hiệu: every day, on Mondays, at weekends, usually, often...',
      ],
      why: ['Trong câu phủ định và câu hỏi, đuôi s/es đã chuyển sang **do** thành **does**. Một câu chỉ cần một dấu hiệu ngôi thứ ba, nên động từ chính trở về nguyên mẫu: She doesn\'t walk.', 'Thêm es sau s, x, sh, ch vì hai âm xì đứng liền nhau không đọc rõ được, cần một nguyên âm chen vào: watches /ˈwɒtʃɪz/.'],
      example: { ask: 'Viết câu "He wears glasses." ở dạng phủ định và câu hỏi.', steps: ['He là ngôi thứ ba số ít nên dùng **does**.', "Phủ định: He **doesn't wear** glasses. (Anh ấy không đeo kính.)", 'Câu hỏi: **Does** he **wear** glasses? (Anh ấy có đeo kính không?)', 'Cả hai câu đều dùng wear, không còn s.'] },
      mistakes: ["Giữ s sau doesn't: She doesn't walks. Đúng là She doesn't **walk**.", 'Quên s ở ngôi thứ ba: My brother play. Đúng là My brother **plays**.', 'Coi hai người là số ít: Nam and Minh **play**, không phải plays, vì đó là they.'],
      kinds: [
        { id: 'A6.1.03a', name: 'Chia động từ', lv: [1, 2], gen: verbForm },
        { id: 'A6.1.03b', name: 'Chọn đáp án đúng', lv: [2], bank: [
          q(2, `My sister ${GAP} English and maths at university.`, 'studies', ['study', 'studys', 'is study'], 'My sister là một người, ngôi thứ ba số ít.', 'study tận cùng là phụ âm + y nên đổi thành **studies**. studys sai chính tả; is không đứng trước động từ nguyên mẫu.'),
          q(2, `${GAP} your parents work at weekends?`, 'Do', ['Does', 'Are', 'Is'], 'your parents là hai người (= they) nên dùng **Do**.', 'work là động từ thường, nên câu hỏi không dùng Are hay Is.'),
          q(2, `Water ${GAP} at 100 °C.`, 'boils', ['boil', 'is boil', 'boiling'], 'Đây là sự thật luôn đúng nên dùng hiện tại đơn.', 'Water không đếm được, coi như số ít (= it), nên động từ thêm s: **boils**.'),
          q(2, `"Does Lan live near here?" - "No, she ${GAP}."`, "doesn't", ["isn't", "don't", "doesn't live"], 'Câu hỏi bắt đầu bằng Does thì câu trả lời ngắn cũng dùng does: No, she **doesn\'t**.', "isn't dùng khi câu hỏi bắt đầu bằng Is; don't không đi với she; câu trả lời ngắn dừng ở doesn't, không nhắc lại live."),
          q(2, `Where ${GAP} your uncle work?`, 'does', ['do', 'is', 'has'], 'your uncle là một người, và work là động từ thường.', 'Sau từ để hỏi vẫn cần trợ động từ: Where **does** your uncle work?'),
          q(2, `Nam and his brother ${GAP} the same school bag.`, 'have', ['has', 'haves', 'having'], 'Nam and his brother là hai người (= they), không phải số ít.', 'they đi với **have**. Chữ brother đứng sát chỗ trống dễ làm em chọn nhầm has.'),
          q(2, `My school bus ${GAP} at half past six every morning.`, 'leaves', ['leave', 'leavs', 'is leave'], 'every morning báo việc lặp lại; My school bus = it.', 'leave đã có e nên chỉ thêm s: **leaves**. leavs viết thiếu e; is không đứng trước động từ nguyên mẫu.'),
          q(2, `Who ${GAP} you English?`, 'teaches', ['teach', 'teachs', 'is teach'], 'Who ở đây là chủ ngữ, thay cho một người, nên động từ chia như he, she.', 'teach tận cùng là ch nên thêm es: **teaches**. Khi Who là chủ ngữ thì không cần trợ động từ does.'),
          q(2, `They ${GAP} a uniform on Saturdays because there are no lessons.`, "don't wear", ["doesn't wear", "don't wears", "aren't wear"], 'They dùng don\'t, sau đó là động từ nguyên mẫu: **don\'t wear**.', "doesn't chỉ đi với ngôi thứ ba số ít; sau don't không thêm s; aren't không đứng trước động từ nguyên mẫu."),
          q(2, `Câu nào đúng?`, 'The new student speaks three languages.', ['The new student speak three languages.', "The new student don't speak English.", 'Does the new student speaks English?'], 'The new student là một người nên cần **speaks**.', "Ba câu còn lại sai ở: thiếu s; dùng don't thay cho doesn't; giữ s sau Does."),
        ] },
        { id: 'A6.1.03c', name: 'Đặt câu hỏi', lv: [3], bank: [
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nShe goes to school **by bike**.', 'How does she go to school?', ['How does she get to school?', 'How does she travel to school?'], 'by bike là phương tiện nên hỏi bằng **How**.', 'goes = does + go. Đưa does lên trước she, động từ về nguyên mẫu go: How does she go to school?'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nMy lessons start **at seven o\'clock**. (Hỏi bạn em, dùng your.)', 'What time do your lessons start?', ['When do your lessons start?', 'At what time do your lessons start?', 'What time do your lessons begin?', 'When do your lessons begin?'], 'at seven o\'clock là giờ nên hỏi bằng **What time** hoặc When.', 'your lessons là số nhiều nên dùng do: What time do your lessons start?'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nHe has lunch **at school**.', 'Where does he have lunch?', ['Where does he eat lunch?'], 'at school là nơi chốn nên hỏi bằng **Where**.', 'has = does + have. Trong câu hỏi viết **does he have**, không viết has.'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nThey play **badminton** after school.', 'What do they play after school?', ['What sport do they play after school?', 'Which sport do they play after school?', 'What game do they play after school?', 'Which game do they play after school?'], 'badminton là môn thể thao, một sự vật, nên hỏi bằng **What**.', 'They dùng do, giữ nguyên play: What do they play after school?'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nMinh borrows books from the library **every Friday**.', 'When does Minh borrow books from the library?', ['How often does Minh borrow books from the library?', 'When does he borrow books from the library?', 'How often does he borrow books from the library?', 'What day does Minh borrow books from the library?', 'Which day does Minh borrow books from the library?'], 'every Friday là thời gian nên hỏi bằng **When**; hỏi về mức độ thường xuyên bằng How often cũng được.', 'borrows = does + borrow: When does Minh borrow books from the library?'),
          typed(3, 'Đặt câu hỏi có câu trả lời cho sẵn.\nYes, she does. Lan lives near the school.', 'Does Lan live near the school?', ['Does she live near the school?'], 'Câu trả lời Yes, she does cho biết câu hỏi bắt đầu bằng **Does**.', 'lives = does + live: Does Lan live near the school?'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\nHis sister likes art **because it is fun**.', 'Why does his sister like art?', ['Why does she like art?'], 'because... là lí do nên hỏi bằng **Why**.', 'likes = does + like: Why does his sister like art?'),
          typed(3, 'Đặt câu hỏi cho phần in đậm.\n**Mr Long** teaches us history.', 'Who teaches you history?', ['Who teaches us history?', 'Which teacher teaches you history?'], 'Phần in đậm là người và là chủ ngữ nên hỏi bằng **Who**.', 'Who thay ngay vào chỗ chủ ngữ, vì vậy giữ teaches, không thêm does. us đổi thành you khi hỏi người khác.'),
        ] },
        { id: 'A6.1.03d', name: 'Tìm và sửa lỗi', lv: [3], gen: verbError },
      ],
    },
    {
      id: 'A6.1.04', title: 'Trạng từ chỉ tần suất và vị trí trong câu', use: 'Nói một việc xảy ra nhiều hay ít.', need: ['A6.1.03'],
      formulas: [
        { name: 'Với động từ thường', tex: '\\text{S} + \\textbf{always} + \\text{V}', when: 'Trạng từ đứng trước động từ thường: I usually get up at six.', keys: ['always', 'usually', 'often', 'never', 'adverbs of frequency'] },
        { name: 'Với động từ be', tex: '\\text{S} + \\text{am / is / are} + \\textbf{always}', when: 'Trạng từ đứng sau be: She is never late.' },
      ],
      core: [{ fig: scale, cap: 'Độ dài thanh chỉ mức gần đúng, để so sánh các từ với nhau.' }, '**Trước động từ thường, sau be.**', "Câu phủ định và câu hỏi: She doesn't **often** eat sweets. Do you **always** walk to school?", '**never** đã có nghĩa phủ định nên không đi cùng don\'t, doesn\'t.'],
      why: ['Trạng từ tần suất đứng đúng chỗ của **not**: She is **not** late → She is **never** late. She does **not** walk → She **never** walks. Nhớ chỗ của not là nhớ được chỗ của trạng từ.', 'Câu có never vẫn là câu khẳng định về hình thức nên động từ vẫn chia: He never **eats** fish.'],
      example: { ask: 'Thêm **never** vào câu "She is late." và câu "He plays tennis."', steps: ['She is late: động từ là is (be). Trạng từ đứng sau be: She is **never** late. (Cô ấy không bao giờ đi muộn.)', 'He plays tennis: plays là động từ thường. Trạng từ đứng trước: He **never** plays tennis. (Anh ấy không bao giờ chơi quần vợt.)'] },
      mistakes: ['Đặt trước be: She never is late. Đúng là She **is never** late.', "Dùng never cùng don't: I don't never eat fish. Đúng là I **never** eat fish.", 'Bỏ đuôi s vì có trạng từ: He always **walk**. Đúng là He always **walks**.'],
      kinds: [
        { id: 'A6.1.04a', name: 'Chọn từ và chọn vị trí', lv: [1, 2], gen: frequency },
        { id: 'A6.1.04b', name: 'Sắp xếp từ thành câu', lv: [2], gen: frequencyOrder, bank: [
          order(2, 'Sắp xếp thành câu hỏi.', ['do', 'you', 'always', 'walk', 'to school'], 'Câu hỏi bắt đầu bằng trợ động từ Do, rồi đến chủ ngữ you.', 'always đứng trước động từ thường walk: Do you always walk to school?'),
          order(2, 'Sắp xếp thành câu hỏi.', ['is', 'your teacher', 'often', 'busy', 'on Mondays'], 'Câu hỏi với be đưa Is lên trước chủ ngữ your teacher.', 'often đứng sau chủ ngữ và trước tính từ busy: Is your teacher often busy on Mondays?'),
          order(2, 'Sắp xếp thành câu phủ định, bắt đầu bằng chủ ngữ.', ['he', "doesn't", 'always', 'have', 'breakfast'], "Câu phủ định: chủ ngữ + doesn't.", "always đứng sau doesn't và trước động từ thường have: He doesn't always have breakfast. (Không phải hôm nào anh ấy cũng ăn sáng.)"),
          order(2, 'Sắp xếp thành câu hỏi.', ['how often', 'does', 'she', 'go', 'swimming'], 'How often (bao lâu một lần) là từ để hỏi nên đứng đầu.', 'Sau đó là does + she + động từ nguyên mẫu: How often does she go swimming?'),
        ] },
        { id: 'A6.1.04c', name: 'Sửa câu sai', lv: [3], gen: frequencyFix },
        { id: 'A6.1.04d', name: 'Viết lại câu', lv: [3], bank: [
          slip(typed(3, "Viết lại câu, dùng từ **never**.\nHe doesn't eat fast food at any time.", 'He never eats fast food.', [], "doesn't... at any time (không lúc nào) = **never**.", "Bỏ doesn't thì động từ phải chia theo He: eats. Câu mới: He never eats fast food."), { 'He never eat fast food.': "Đã bỏ doesn't thì động từ phải thêm s.", "He doesn't never eat fast food.": "never đã là phủ định, bỏ doesn't đi." }),
          typed(3, 'Viết lại câu, dùng từ **always**.\nLan is on time every day.', 'Lan is always on time.', ['Lan is always on time every day.'], 'every day, không trừ ngày nào = **always**.', 'Động từ là is (be) nên always đứng sau is: Lan is always on time.'),
          typed(3, 'Viết lại câu, dùng từ **always**.\nWe have lunch at school every day.', 'We always have lunch at school.', ['We always have lunch at school every day.'], 'every day = **always**.', 'have (ăn) là động từ thường nên always đứng trước have: We always have lunch at school.'),
          typed(3, 'Viết lại câu, dùng từ **rarely**.\nMy father watches TV only once or twice a month.', 'My father rarely watches TV.', ['My father rarely watches television.'], 'Một, hai lần một tháng là rất ít = **rarely** (hiếm khi).', 'rarely đứng trước động từ thường, động từ vẫn giữ đuôi es: My father rarely watches TV.'),
          typed(3, "Viết lại câu, dùng từ **never**.\nThey aren't noisy in class at any time.", 'They are never noisy in class.', ["They're never noisy in class."], "aren't... at any time = **are never**.", 'never đứng sau are và không còn not: They are never noisy in class.'),
          typed(3, 'Viết lại câu, dùng từ **often**.\nShe goes to the greenhouse many times a week.', 'She often goes to the greenhouse.', ['Often she goes to the greenhouse.', 'Often, she goes to the greenhouse.', 'She goes to the greenhouse often.'], 'many times a week (nhiều lần một tuần) = **often**.', 'often đứng trước động từ thường goes: She often goes to the greenhouse.'),
          typed(3, 'Viết câu hỏi, dùng **How often**.\nMinh plays chess twice a week. (Hỏi về phần twice a week.)', 'How often does Minh play chess?', ['How often does he play chess?'], 'twice a week (hai lần một tuần) là mức độ thường xuyên nên hỏi bằng **How often**.', 'plays = does + play: How often does Minh play chess?'),
          typed(3, 'Viết lại câu, dùng từ **usually**.\nI get up at six on most days.', 'I usually get up at six.', ['Usually I get up at six.', 'Usually, I get up at six.', "I usually get up at six o'clock."], 'on most days (hầu hết các ngày) = **usually**.', 'get up là động từ thường nên usually đứng trước: I usually get up at six.'),
        ] },
      ],
    },
    {
      id: 'A6.1.05', title: 'Giao tiếp và nghe: giới thiệu bạn mới', use: 'Giới thiệu hai người với nhau và đáp lời lịch sự.', need: ['A6.1.03'],
      core: [
        { table: [['Em muốn', 'Câu tiếng Anh'], ['Giới thiệu một người', '**This is** Nam, **my new classmate**. (Đây là Nam, bạn cùng lớp mới của tôi.)'], ['Chào khi mới gặp', 'Hi, Nam. **Nice to meet you.** (Chào Nam. Rất vui được gặp bạn.)'], ['Đáp lại', '**Nice to meet you, too.** (Mình cũng rất vui được gặp bạn.)'], ['Hỏi thêm', 'Where are you from? What\'s your favourite subject?']] },
        'Trình tự: gọi tên người nghe, nói **This is...**, hai người chào nhau, rồi hỏi thêm một câu.',
        'Nói tên và một thông tin (bạn cùng lớp, anh họ, hàng xóm...) để hai người dễ bắt chuyện.',
      ],
      why: ['Khi giới thiệu người đứng cạnh, tiếng Anh dùng **This is**, không dùng He is hay She is ở câu đầu, vì người nghe chưa biết he, she là ai.', '**too** nghĩa là "cũng". Người kia vừa nói rất vui được gặp em, em đáp lại rằng em cũng vậy.', "**How are you?** hỏi sức khỏe nên mới đáp I'm fine. Nice to meet you không phải câu hỏi."],
      example: { ask: 'Em đi cùng Mai, bạn cùng lớp mới, và gặp Tom. Giới thiệu Mai với Tom.', steps: ['Gọi tên người nghe: Hi, Tom.', 'Giới thiệu: This is Mai, my new classmate.', 'Tom chào: Nice to meet you, Mai.', 'Mai đáp: Nice to meet you, too.'] },
      mistakes: ["Đáp I'm fine, thank you cho câu Nice to meet you. Đúng là Nice to meet you, **too**.", 'Nói She is Mai khi giới thiệu người đứng cạnh. Nên nói **This is** Mai.', 'Dùng Nice to meet you với người đã quen. Gặp lại thì nói Nice to **see** you again.'],
      kinds: [
        { id: 'A6.1.05a', name: 'Hoàn thành hội thoại', lv: [1, 2], bank: [
          q(1, `"Nice to meet you." - "${GAP}"`, 'Nice to meet you, too.', ["I'm fine, thank you.", "I'm twelve years old.", 'Yes, I do.'], 'Đây là lời chào khi mới gặp, đáp bằng cách nói mình cũng vui: Nice to meet you, **too**.', "I'm fine dùng để đáp How are you?"),
          q(1, `"How are you?" - "${GAP}"`, "I'm fine, thanks. And you?", ['Nice to meet you, too.', "I'm in class 6A.", "I'm from Hue."], 'How are you? hỏi sức khỏe, nên đáp về sức khỏe rồi hỏi lại.', 'Nice to meet you, too chỉ để đáp lại câu Nice to meet you.'),
          q(1, `"Hi, Peter. ${GAP} Lan, my new classmate."`, 'This is', ['She is', 'It is', 'I am'], 'Giới thiệu người đang đứng cạnh dùng **This is** + tên.', 'She is dùng ở câu sau, khi Peter đã biết đang nói về ai.'),
          q(1, `"Where are you from?" - "${GAP}"`, "I'm from Da Lat.", ['I go to school by bus.', "I'm in the library.", "It's a big city."], 'Hỏi quê quán, nơi đến: đáp **I\'m from** + tên nơi.', "I'm in the library đáp cho câu Where are you?, thiếu chữ from."),
          q(1, `"What class are you in?" - "${GAP}"`, "I'm in class 6C.", ['I like maths.', "I'm at home.", 'My class is big.'], 'Câu hỏi về lớp nên đáp tên lớp: **in** class 6C.', 'My class is big có chữ class nhưng không nói đó là lớp nào.'),
          q(2, `Lan: "Mum, this is Nick, my friend from England."\nMum: "${GAP}"`, 'Hello, Nick. Nice to meet you.', ['Hello, Nick. How old is he?', 'Goodbye, Nick. See you soon.', 'Yes, he is my friend, too.'], 'Mẹ mới gặp Nick lần đầu nên chào và nói Nice to meet you.', 'Hỏi "How old is he?" với chính Nick là sai người: phải nói you.'),
          q(2, `Nam: "Do you live near our school, Anna?"\nAnna: "${GAP} I walk here every day."`, 'Yes, I do.', ['Yes, I am.', "No, I don't.", 'Yes, I live.'], 'Câu hỏi bắt đầu bằng Do nên đáp Yes, I **do**.', "Anna đi bộ đến trường hằng ngày nên cô ấy ở gần, No, I don't không hợp nghĩa."),
          q(2, `Phong: "${GAP}"\nMinh: "It's history. I love old stories."`, "What's your favourite subject?", ['Do you like history?', 'What time is your history lesson?', 'Who is your history teacher?'], "Câu đáp It's history nêu tên môn, nên câu hỏi là môn em thích nhất.", "Do you like history? phải được đáp bằng Yes hoặc No."),
          q(2, `Mai: "We play badminton at four o'clock. Would you like to join us?"\nAnna: "${GAP}"`, "Yes, I'd love to.", ['Yes, I would like.', "I'm fine, thanks.", 'Yes, I join.'], "Nhận lời mời Would you like to...? bằng **Yes, I'd love to.**", 'Yes, I would like thiếu phần sau (cần to), nên không dùng để trả lời.'),
          q(2, `Em gặp lại Mai, người em đã quen từ năm ngoái. Em nói: "Hi, Mai. ${GAP}"`, 'Nice to see you again.', ['Nice to meet you.', 'This is Mai.', "What's your name?"], 'Hai người đã quen nên dùng **see** you **again**.', 'Nice to meet you chỉ nói trong lần gặp đầu tiên.'),
        ] },
        { id: 'A6.1.05b', name: 'Sắp xếp câu thành hội thoại', lv: [2], bank: [
          order(2, 'Sắp xếp thành hội thoại. Nam giới thiệu Lucy với Phong.', ['Nam: Hi, Phong. This is Lucy, my new classmate.', 'Phong: Hello, Lucy. Nice to meet you.', 'Lucy: Nice to meet you, too. Are you in our class?', "Phong: No, I'm not. I'm in class 6B.", "Lucy: I see. That's next to our classroom."], 'Lời giới thiệu This is đứng đầu, rồi mới đến Nice to meet you.', 'too phải đứng sau câu chào. No, I\'m not đáp câu Are you...? của Lucy; câu cuối nói tiếp về lớp 6B.'),
          order(2, 'Sắp xếp thành hội thoại ở cổng trường.', ["Mai: Hi. Are you a new student?", "Tom: Yes, I am. My name's Tom.", "Mai: Welcome to our school, Tom. I'm Mai. Where are you from?", "Tom: I'm from Australia.", 'Mai: Really? My aunt lives there!'], 'Yes, I am đáp cho câu Are you a new student?', 'Mai gọi được tên Tom là vì Tom đã nói tên ở câu trước. there trong câu cuối chỉ nước Australia.'),
          order(2, 'Sắp xếp thành hội thoại giữa hai bạn mới quen.', ['Ben: What do you usually do after school, Hoa?', 'Hoa: I usually play table tennis. Do you like it?', "Ben: Yes, I do, but I'm not very good at it.", "Hoa: Don't worry. I can teach you.", 'Ben: Thanks. That\'s very kind of you!'], 'Câu có tên Hoa mở đầu. Hoa trả lời rồi hỏi lại Do you like it?', 'Ben nói mình chơi chưa giỏi thì Hoa mới bảo Don\'t worry; lời cảm ơn đứng cuối.'),
          order(2, 'Sắp xếp thành hội thoại trong lớp.', ["Teacher: Good morning, class. This is Kim, our new student.", 'Class: Good morning, Kim.', "Kim: Good morning, everyone. I'm happy to be here.", 'Teacher: Kim, you can sit next to Linh.', "Linh: Hi, Kim. You can share my textbook."], 'Giáo viên giới thiệu trước, cả lớp chào rồi Kim mới đáp.', 'Linh chỉ có thể mời Kim dùng chung sách sau khi giáo viên xếp chỗ cạnh Linh.'),
        ] },
        { id: 'A6.1.05c', name: 'Nghe chọn đáp án', lv: [2], bank: [
          ...heard(meetAnna, [
            q(2, 'Mai giới thiệu Anna với Phong. Nghe và trả lời: Where is Anna from?', 'Canada', ['Da Nang', 'England', 'Australia'], "Anna nói: I'm **from Canada**, but I live in Da Nang now.", 'Da Nang là nơi cô ấy đang sống, không phải quê cô ấy.'),
            q(2, 'Mai giới thiệu Anna với Phong. Nghe và trả lời: How does Anna usually go to school?', 'She walks with her brother.', ['She walks with Phong.', 'She goes by bus.', 'She cycles with her brother.'], 'Anna nói: I usually **walk to school with my brother**.', 'Phong chỉ hỏi chuyện, không đi cùng Anna.'),
            q(2, "Mai giới thiệu Anna với Phong. Nghe và trả lời: What is Anna's favourite subject?", 'science', ['art', 'maths', 'English'], 'Anna nói: I **love science**.', 'Cô ấy cũng thích art, nhưng nói thêm là vẽ chưa giỏi. Môn thích nhất là science.'),
            q(2, 'Mai giới thiệu Anna với Phong. Nghe và trả lời: Where does the science club meet?', 'in the greenhouse', ['in the library', 'in the garden', 'in the computer room'], 'Câu cuối: At four o\'clock, **in the greenhouse**.', 'greenhouse là nhà kính; garden là vườn, hai nơi khác nhau.'),
            q(2, 'Mai giới thiệu Anna với Phong. Nghe và trả lời: When is the science club?', "on Thursday at four o'clock", ["on Tuesday at four o'clock", "on Thursday at five o'clock", "on Tuesday at five o'clock"], 'Ngày ở câu "a science club **every Thursday**", giờ ở câu cuối "**At four o\'clock**".', 'Phải ghép hai chi tiết ở hai chỗ. Thursday dễ nghe nhầm với Tuesday.'),
          ]),
          ...heard(aboutMinh, [
            q(2, 'Một bạn giới thiệu Minh với cả lớp. Nghe và trả lời: Why does Minh go to school by bus?', 'He lives in a village.', ['He lives near the school.', "He doesn't have a bike.", 'He goes with his best friend.'], 'Bài nói: He **lives in a village, so** he goes to school by bus. so (vì vậy) nối lí do với kết quả.', 'Bài không nói gì về xe đạp; người bạn không ở gần Minh.'),
            q(2, 'Một bạn giới thiệu Minh với cả lớp. Nghe và trả lời: What is Minh good at?', 'maths', ['fishing', 'football', 'English'], 'Bài nói: Minh is **very good at maths**.', 'fishing có trong bài nhưng là việc hai người làm cuối tuần, không nói là giỏi.'),
            q(2, 'Một bạn giới thiệu Minh với cả lớp. Nghe và trả lời: How long does he practise the guitar every evening?', '30 minutes', ['13 minutes', '20 minutes', '40 minutes'], 'Bài nói: He practises for **thirty minutes** every evening.', 'thirty /ˈθɜːti/ nhấn âm đầu, thirteen /ˌθɜːˈtiːn/ nhấn âm cuối và có âm n.'),
            q(2, 'Một bạn giới thiệu Minh với cả lớp. Nghe và trả lời: What is Minh like?', 'quiet but kind', ['noisy but kind', 'funny and noisy', 'quiet and unfriendly'], 'Bài nói: He is **a bit quiet**, but he is **always kind** to other people.', 'a bit quiet là hơi ít nói, không có nghĩa là không thân thiện.'),
          ]),
        ] },
        { id: 'A6.1.05d', name: 'Nghe điền từ', lv: [3], bank: [
          { ...gaps(3, `Nghe Lan giới thiệu bạn mới và điền vào phiếu bằng tiếng Anh. Mỗi chỗ một từ hoặc một số.`, [['Tên:', 'Daisy'], ['Tuổi:', 'eleven', ['11']], ['Đến từ:', 'London'], ['Môn yêu thích:', 'music']], 'Daisy được đánh vần từng chữ: D, A, I, S, Y.', 'eleven years old: 11 tuổi; from London: đến từ London; her favourite subject is music: môn thích nhất là âm nhạc.'), listen: ['This is my new friend. Her name is Daisy. D, A, I, S, Y.', 'She is eleven years old, and she is from London.', "Her favourite subject is music. She sings very well."] },
          { ...gaps(3, 'Nghe và điền vào ghi chú về câu lạc bộ. Mỗi chỗ một từ hoặc một số.', [['Day:', 'Wednesday', ['Wednesdays']], ['Room:', '15', ['fifteen']], ['Bring:', 'calculator', ['a calculator', 'your calculator']]], 'on Wednesday afternoons: các chiều thứ Tư.', 'room fifteen là phòng 15. fifteen nhấn âm cuối, có âm n; fifty (50) nhấn âm đầu.', 'Please bring your calculator: hãy mang máy tính cầm tay.'), listen: ['Welcome to the maths club. We meet on Wednesday afternoons in room fifteen.', "We play number games and do puzzles together.", 'Please bring your calculator. See you there!'] },
          { ...gaps(3, `Nghe hội thoại và điền từ còn thiếu.\nHung goes to school by (1) ${GAP}.\nHis lessons start at (2) ${GAP} o'clock.\nAt break time, he usually plays (3) ${GAP}.`, [['(1)', 'bike', ['bicycle']], ['(2)', 'seven', ['7']], ['(3)', 'chess']], 'Hung nói: I go by **bike**; at **seven** o\'clock; I usually play **chess**.', 'Football cũng được nhắc tới, nhưng đó là việc Hung hiếm khi làm (rarely).'), listen: ['How do you go to school, Hung?', "I go by bike. My lessons start at seven o'clock.", 'What do you do at break time?', 'I usually play chess with my friends. I rarely play football.'] },
          { ...gaps(3, `Nghe và điền từ còn thiếu.\nMs Lan is our new (1) ${GAP} teacher.\nShe is never (2) ${GAP}.\nShe often tells us (3) ${GAP}.`, [['(1)', 'English'], ['(2)', 'late'], ['(3)', 'stories']], 'our new **English** teacher; she is never **late**; she often tells us **stories**.', 'stories là số nhiều của story. Trong lời nói không có a nên cần dạng số nhiều.'), listen: ['Ms Lan is our new English teacher. She is young and friendly.', 'She is never late, and her lessons are always fun.', 'She often tells us stories about her students.'] },
        ] },
        { id: 'A6.1.05e', name: 'Nói và đóng vai', lv: [3], bank: [
          own(3, 'Em đi cùng một bạn mới và gặp một người quen. Nói thành tiếng cả ba vai, khoảng sáu câu: giới thiệu, chào nhau, hỏi thêm một câu.', ['Có gọi tên người nghe và nói This is + tên + bạn ấy là ai.', 'Có Nice to meet you và lời đáp Nice to meet you, too.', 'Có một câu hỏi thêm và câu trả lời.', 'Đọc rõ âm cuối: meet, class, nice.'], "Mẫu: \"Hi, Nga. This is Tim, my new classmate.\" - \"Hello, Tim. Nice to meet you.\" - \"Nice to meet you, too.\" - \"Where are you from, Tim?\" - \"I'm from Ireland. I like your school. It's beautiful!\" - \"Thanks. See you at break time.\""),
          own(3, 'Giới thiệu bạn thân của em trong khoảng nửa phút. Nói về: tên, lớp, tính cách, một thói quen.', ['Câu đầu dùng This is hoặc My best friend is.', 'Động từ có đuôi s/es khi nói về một người: he likes, she plays.', 'Có ít nhất một trạng từ tần suất đứng đúng chỗ.', 'Dùng đúng he hoặc she từ đầu đến cuối.'], 'Mẫu: "This is Vy, my best friend. She is in class 6A. She is friendly and very creative. She often draws pictures for our class. At weekends, we usually go cycling together. She is never late, but I sometimes am!"'),
          own(3, 'Em là học sinh mới. Tự giới thiệu với cả lớp bằng ít nhất năm câu.', ['Có lời chào, tên và nơi ở hoặc trường cũ.', 'Có môn học yêu thích và một việc hay làm.', 'Có câu kết, ví dụ I\'m happy to be here.', 'Nói đủ to, nghỉ hơi ở dấu chấm.'], 'Mẫu: "Good morning, everyone. My name is Khoa. I live on Le Loi Street, near the market. My favourite subject is science. After school, I often play table tennis. I am happy to be in your class."'),
          own(3, 'Đóng vai phóng viên của báo trường: hỏi một bạn mới bốn câu và tự trả lời.', ['Bốn câu hỏi có trợ động từ hoặc be đứng trước chủ ngữ.', 'Có ít nhất một câu với Do you và một câu với What hoặc Where.', 'Câu trả lời đủ ý, không chỉ một từ.', 'Có lời cảm ơn ở cuối.'], 'Mẫu: "What\'s your name?" - "I\'m Thu." - "Where do you live?" - "I live near the park." - "Do you like our school?" - "Yes, I do. The library is great." - "What do you usually do at weekends?" - "I usually help my parents and read books." - "Thank you for the interview!"'),
        ] },
      ],
    },
    {
      id: 'A6.1.06', title: 'Đọc và viết: các kiểu trường học', use: 'Đọc bài giới thiệu trường và viết đoạn văn về trường em.', need: ['A6.1.01', 'A6.1.04'],
      core: [
        '**Đọc:** đọc câu hỏi trước, gạch từ khóa (tên người, nơi chốn, số), rồi tìm câu chứa ý đó. Bài thường dùng từ khác với câu hỏi.',
        '**Viết 40-60 từ về trường em** theo năm ý:',
        { list: ['Tên trường và nơi có trường: My school is... It is in...', 'Trường có gì: It has a big library.', 'Giờ học: Our lessons start at...', 'Việc em hay làm: I often... at break time.', 'Cảm nghĩ: I like my school because...'] },
        '**Viết hoa:** chữ đầu câu, tên riêng, ngày trong tuần, tháng, tên ngôn ngữ và môn ngôn ngữ (English), từ **I**. Cuối câu kể có dấu chấm.',
      ],
      why: ['Tên môn ngôn ngữ như English, Vietnamese lấy từ tên nước, tên dân tộc nên là tên riêng và viết hoa. maths, history, science là danh từ thường nên không viết hoa.'],
      example: { ask: 'Sửa chữ hoa và dấu câu: my friend lan studies english and history on monday', steps: ['Đầu câu viết hoa: My.', 'Tên người: Lan. Môn ngôn ngữ: English. Ngày trong tuần: Monday. history không viết hoa.', 'Thêm dấu chấm cuối câu: My friend Lan studies English and history on Monday.'] },
      mistakes: ['Quên viết hoa tên riêng và English.', 'Viết nhiều ý liền nhau chỉ bằng dấu phẩy. Hết một ý trọn vẹn thì chấm câu.', 'Chọn đáp án chỉ vì thấy một từ giống trong bài. Phải đọc cả câu.'],
      kinds: [
        { id: 'A6.1.06a', name: 'Đọc và trả lời câu hỏi', lv: [1, 2], bank: [
          ...read(three, [
            q(1, "Where is Linh's school?", 'in the mountains', ['in the city', 'near the sea', 'in a village'], 'Linh viết: a boarding school **in the mountains**.', 'in the city là trường của David.'),
            q(1, "How many countries do David's classmates come from?", 'twelve', ['two', 'ten', 'twenty'], 'David viết: My classmates come from **twelve** countries.', 'twice (hai lần) nói về số buổi học tiếng Việt, đừng nhầm với số nước.'),
            q(2, 'When does Linh go home?', 'at the weekend', ['every afternoon', 'on Mondays', 'every May'], 'Linh ở trường từ thứ Hai đến thứ Sáu và **go home at the weekend**.', 'every May là lúc các bạn trường Hoa trưng bày tranh.'),
            q(2, 'What do Hoa and her classmates do in the afternoon?', 'They learn painting, music and dance.', ['They study maths and English.', 'They play games together.', 'They read in the library.'], 'Bài viết: In the afternoon, we have **painting, music and dance lessons**.', 'maths and English là buổi sáng. play games là của Linh, library là của David.'),
            q(2, 'Nga likes drawing and wants to paint every day. Which school is best for her?', "Hoa's school", ["Linh's school", "David's school", "Linh's and David's schools"], 'Trường của Hoa là trường nghệ thuật, chiều nào cũng có giờ vẽ, nhạc, múa.', 'Hai trường kia không nói gì về giờ học vẽ.'),
          ]),
          ...read(saoMai, [
            q(1, 'What class is Minh in?', '6B', ['6A', '6C', '7B'], 'Câu đầu: I am in class **6B** at Sao Mai School.'),
            q(1, 'What does Ms Thu teach?', 'history', ['science', 'English', 'art'], 'Bài viết: She teaches **history** and tells us exciting stories.', 'science là tên câu lạc bộ Minh tham gia, không phải môn cô Thu dạy.'),
            q(1, 'When does Minh go to the science club?', 'on Wednesday afternoons', ['on Monday mornings', 'at break time', 'on Friday afternoons'], 'Bài viết: **On Wednesday afternoons**, I go to the science club.', 'Monday là ngày mặc đồng phục; break time là lúc chơi cầu lông.'),
            q(2, 'Why does Minh rarely win at badminton?', 'Phong is faster than him.', ["He doesn't like badminton.", 'He only plays on Mondays.', 'Phong is taller than him.'], 'Bài viết: He is **faster than me, so** I rarely win. so nối nguyên nhân với kết quả.', 'Bài không so sánh chiều cao.'),
            q(2, 'What do the students do with the vegetables?', 'They give them to the school kitchen.', ['They sell them at the market.', 'They take them home.', 'They eat them in the greenhouse.'], 'Bài viết: We grow vegetables and **give them to the school kitchen**.', 'them thay cho vegetables. Rau được trồng, không phải ăn, trong nhà kính.'),
            q(2, 'What does the word "them" in "give them to the school kitchen" refer to?', 'vegetables', ['students', 'teachers', 'the greenhouse'], 'them thay cho danh từ số nhiều đứng trước đó: We grow **vegetables**... and give **them**...', 'greenhouse là số ít nên phải thay bằng it.'),
          ]),
        ] },
        { id: 'A6.1.06b', name: 'Đọc đúng hay sai', lv: [2], bank: [
          ...read(three, [
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [["There are forests around Linh's school.", true, 'Green forests surround it: rừng bao quanh trường. around và surround cùng ý.'], ['Linh sleeps at home on Tuesdays.', false, 'Linh ở lại trường từ thứ Hai đến thứ Sáu, nên tối thứ Ba cô ấy ở trường.'], ['Linh plays with her friends after lessons.', true, 'After lessons, we play games together.'], ['Linh often feels lonely at school.', false, 'Bài viết I never feel lonely: không bao giờ thấy cô đơn.']], 'Tìm phần của Linh rồi so từng câu. Chú ý từ chỉ tần suất never và khoảng thời gian from Monday to Friday.'),
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [["David's school is in the city.", true, 'an international school in the city.'], ['David studies Vietnamese every day.', false, 'Bài viết twice a week: hai lần một tuần.'], ['Hoa studies maths at the art school.', true, 'In the morning, we study maths and English.'], ["Hoa's parents can see the students' pictures in May.", true, 'Every May, we show our pictures to our parents.']], 'Câu về tiếng Việt sai vì đổi tần suất: twice a week không phải every day.'),
          ]),
          ...read(saoMai, [
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [["Minh's school is very big.", false, 'It is a small school.'], ['Lessons usually start at 7:30.', true, 'half past seven là 7 giờ 30.'], ['Students wear uniforms on Mondays.', true, 'On Mondays, we always wear our uniforms.'], ['There is a garden at the school.', true, 'it has a beautiful garden and a greenhouse.']], 'Đổi cách nói giờ: half past seven = 7:30.'),
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['Minh often plays badminton with Phong.', true, 'I often play badminton with my friend Phong.'], ['Minh usually wins.', false, 'I rarely win: hiếm khi thắng, ngược với usually.'], ['Ms Thu is often angry with her students.', false, 'She is never angry with us.'], ["Ms Thu's stories are interesting.", true, 'Bài viết exciting stories, gần nghĩa với interesting.']], 'Ba trong bốn câu xoay quanh từ chỉ tần suất: often, rarely, never. Đọc kĩ các từ này.'),
          ]),
        ] },
        { id: 'A6.1.06c', name: 'Điền từ vào đoạn văn', lv: [3], bank: [
          gaps(3, `Điền từ trong khung vào chỗ trống, mỗi từ dùng một lần.\n**library, surround, wear, lessons, always, play**\n\nMy school is in a small town. Tall trees (1) ${GAP} it. We (2) ${GAP} a uniform on Mondays and Fridays. Our (3) ${GAP} start at half past seven, and I am (4) ${GAP} on time. At break time, I (5) ${GAP} chess with Nam. After school, I often read in the (6) ${GAP}.`, [['(1)', 'surround'], ['(2)', 'wear'], ['(3)', 'lessons'], ['(4)', 'always'], ['(5)', 'play'], ['(6)', 'library']], '(1) Cây ở quanh trường: cần động từ **surround**. (2) a uniform đi với **wear**.', '(3) Trước động từ start cần chủ ngữ số nhiều: **lessons**. (4) Sau am, trước on time là chỗ của trạng từ tần suất: **always**.', '(5) chess đi với **play**. (6) Nơi đọc sách: **library**.'),
          gaps(3, `Điền từ trong khung vào chỗ trống, mỗi từ dùng một lần.\n**borrow, countries, creative, equipment, from, twice**\n\nI study at an international school. My friends come from ten (1) ${GAP}. My best friend, Emma, is (2) ${GAP} Canada. She writes funny stories, so she is very (3) ${GAP}. We have computer lessons (4) ${GAP} a week in a room with modern (5) ${GAP}. We can also (6) ${GAP} books from the library.`, [['(1)', 'countries'], ['(2)', 'from'], ['(3)', 'creative'], ['(4)', 'twice'], ['(5)', 'equipment'], ['(6)', 'borrow']], '(1) Sau ten cần danh từ số nhiều: **countries**. (2) be **from** + tên nước.', '(3) Sau very cần tính từ: **creative**. (4) **twice** a week: hai lần một tuần.', '(5) Sau tính từ modern cần danh từ: **equipment**. (6) Sau can also cần động từ nguyên mẫu: **borrow** books from.'),
          gaps(3, `Điền dạng đúng của động từ trong ngoặc, thì hiện tại đơn.\nMy brother (1) ${GAP} (**study**) at a boarding school. He (2) ${GAP} (**not / come**) home every day. On Saturdays, he usually (3) ${GAP} (**help**) our mum in the kitchen. My parents (4) ${GAP} (**be**) always happy to see him. We often (5) ${GAP} (**watch**) a film together in the evening.`, [['(1)', 'studies'], ['(2)', "doesn't come"], ['(3)', 'helps'], ['(4)', 'are'], ['(5)', 'watch']], '(1) My brother là ngôi thứ ba số ít: study → **studies**. (2) Phủ định với He: **doesn\'t come**.', '(3) usually không làm mất đuôi s: **helps**. (4) My parents = they: **are**.', '(5) We giữ nguyên động từ: **watch**.'),
          gaps(3, `Điền vào mỗi chỗ một từ thích hợp. Chữ cái đầu cho sẵn.\nDear Tom,\nI am at my new school now. It is small, (1) b${GAP} it is beautiful. There (2) a${GAP} twelve classrooms and a big garden. My (3) f${GAP} subject is science because we do experiments. My new friends are nice. We usually (4) h${GAP} lunch together at twelve. I never (5) f${GAP} lonely here. What about your school?\nWrite soon,\nHai`, [['(1)', 'but'], ['(2)', 'are'], ['(3)', 'favourite', ['favorite']], ['(4)', 'have'], ['(5)', 'feel']], '(1) small và beautiful là hai ý trái chiều nên nối bằng **but**. (2) twelve classrooms là số nhiều: There **are**.', '(3) my **favourite** subject: môn thích nhất. (4) ăn trưa là **have** lunch.', '(5) **feel** lonely: cảm thấy cô đơn.'),
        ] },
        { id: 'A6.1.06d', name: 'Ý chính, tiêu đề và thông báo', lv: [3], bank: [
          ...read(three, [q(3, 'What is the best title for the text?', 'Three different schools', ['My favourite lessons', 'Life in the mountains', 'An international school'], 'Ba học sinh kể về ba kiểu trường: nội trú, quốc tế, nghệ thuật. Tiêu đề phải bao được cả ba.', 'Life in the mountains chỉ đúng với Linh, An international school chỉ đúng với David; môn học chỉ là chi tiết nhỏ.')]),
          ...read(saoMai, [q(3, 'What is the text mainly about?', "Minh's life at his new school", ["Minh's best friend", 'How to grow vegetables', 'A famous history teacher'], 'Các câu nói về trường, giờ học, giờ ra chơi, câu lạc bộ, cô giáo: tất cả là cuộc sống ở trường mới của Minh.', 'Phong, rau và cô Thu mỗi ý chỉ chiếm một, hai câu.')]),
          ...read('Many students carry very heavy school bags. This is bad for their backs. Take only the textbooks for today\'s lessons, and leave the other books at home. Put the heavy things near your back, and always use both straps of the bag.', [q(3, 'What is the best title for the text?', 'How to carry your school bag', ['Why students like textbooks', 'Where to buy a school bag', 'How to pack for a holiday'], 'Đoạn văn nêu vấn đề cặp nặng rồi khuyên cách xếp và cách đeo cặp.', 'textbooks được nhắc tới, nhưng bài không nói học sinh thích chúng. straps là quai đeo.')]),
          ...read('**SCHOOL LIBRARY**\nOpen Monday to Friday\nPlease be quiet.\nYou can borrow three books for two weeks.\nNo food or drink.', [q(3, 'What does the notice say?', 'Students can keep a library book for two weeks.', ['Students can borrow four books at a time.', 'Students can use the library on Sundays.', 'Students can have a drink in the library.'], 'borrow three books **for two weeks**: giữ sách tối đa hai tuần.', 'Mỗi lần chỉ được mượn three books, không phải four; thư viện chỉ mở từ thứ Hai đến thứ Sáu; No food or drink là cấm ăn uống.')]),
          ...read('**ART CLUB NEEDS YOU!**\nDo you like painting? Join us every Tuesday at four o\'clock in room 12. We have paper and paints. Just bring your ideas!', [q(3, 'What do new members need to bring?', 'only ideas', ['paper and paints', 'some old pictures', 'a drawing textbook'], 'Câu cuối: **Just bring your ideas!** just nghĩa là chỉ.', 'Câu lạc bộ đã có paper and paints nên không phải mang.')]),
          ...read("Hi Nam, I can't find my compass. I think it is in your blue folder. Can you bring it to school tomorrow? We have a maths test. Thanks, Lan", [q(3, 'Why does Lan write this message?', 'to ask Nam to bring her compass', ['to borrow a blue folder from Nam', 'to tell Nam about a new teacher', 'to say sorry for a mistake'], 'Câu chính là lời nhờ: **Can you bring it** to school tomorrow? it = my compass.', 'blue folder chỉ là chỗ Lan nghĩ com pa đang nằm.')]),
        ] },
        { id: 'A6.1.06e', name: 'Viết câu và viết đoạn', lv: [2, 3], bank: [
          q(2, 'Câu nào viết đúng chữ hoa và dấu câu?', 'My friend Nam studies English on Mondays.', ['My friend nam studies English on Mondays.', 'My friend Nam studies english on Mondays.', 'my friend Nam studies English on mondays.'], 'Cần viết hoa: đầu câu (My), tên riêng (Nam), tên ngôn ngữ (English), ngày trong tuần (Mondays).', 'Mỗi câu còn lại thiếu ít nhất một chữ hoa.'),
          q(2, 'Câu nào viết đúng chữ hoa và dấu câu?', 'Where does Ms Hoa live?', ['Where does Ms Hoa live.', 'Where does ms Hoa live?', 'where does Ms Hoa live?'], 'Đây là câu hỏi nên kết thúc bằng dấu hỏi. Ms và Hoa viết hoa, chữ đầu câu viết hoa.'),
          q(2, 'Câu nào viết đúng chữ hoa và dấu câu?', 'I like maths, history and English.', ['I like Maths, History and english.', 'i like maths, history and English.', 'I like maths history and English.'], 'I và English viết hoa; maths, history là danh từ thường.', 'Giữa các từ trong danh sách phải có dấu phẩy: maths, history and English.'),
          q(2, 'Câu nào viết đúng chữ hoa và dấu câu?', 'Our school is on Tran Phu Street.', ['Our school is on Tran Phu street', 'Our School is on tran phu Street.', 'our school is on Tran Phu Street.'], 'Tran Phu Street là tên một con phố cụ thể nên viết hoa cả ba từ. Cuối câu có dấu chấm.', 'school là danh từ thường nên không viết hoa.'),
          q(2, 'Cách chấm câu nào đúng?', 'My school is small. It has ten classrooms.', ['My school is small, it has ten classrooms.', 'My school is small it has ten classrooms.', 'My school is small. it has ten classrooms.'], 'Có hai ý trọn vẹn, mỗi ý có chủ ngữ và động từ riêng, nên tách thành hai câu bằng dấu chấm.', 'Không nối hai câu chỉ bằng dấu phẩy. Sau dấu chấm phải viết hoa: It.'),
          loose(order(3, 'Sắp xếp các câu thành đoạn văn về trường em.', ['My school is Nguyen Du School.', 'It is in the centre of the town.', 'It has thirty classrooms, a library and a playground.', 'My favourite place is the playground because I play football with my friends there.', 'For all these reasons, I love my school.'], 'Câu nêu tên trường mở đầu, vì It ở hai câu sau thay cho Nguyen Du School. Hai câu có It đổi chỗ cho nhau được.', 'Kể trường có gì (có a playground) rồi mới nói nơi mình thích nhất (the playground). Câu For all these reasons tóm lại nên đứng cuối.'), [[], [0], [0], [1, 2], [3]]),
          order(3, 'Sắp xếp các câu thành đoạn văn về một ngày ở trường.', ['I get up at six and have breakfast with my family.', 'After that, I cycle to school with Mai.', 'Our first lesson starts at half past seven.', 'At eleven o\'clock, we finish the last lesson and have lunch.', 'In the afternoon, I go home and do my homework.'], 'Dựa vào thời gian: thức dậy, đi học, tiết đầu, 11 giờ, buổi chiều.', 'After that chỉ việc xảy ra ngay sau bữa sáng nên không thể đứng đầu.'),
          own(3, 'Viết đoạn văn 40-60 từ về trường em. Gợi ý: tên và nơi có trường, trường có gì, giờ vào học, việc em hay làm giờ ra chơi, vì sao em thích trường.', ['Có đủ năm ý trong gợi ý, khoảng 40-60 từ.', 'Động từ ở hiện tại đơn, có s/es khi chủ ngữ là it, he, she.', 'Có ít nhất một trạng từ tần suất đứng đúng chỗ.', 'Viết hoa tên trường, English, ngày trong tuần; hết ý thì có dấu chấm.'], 'Bài mẫu (51 từ): My school is Hoa Sen School. It is on a quiet street near the river. It has twenty classrooms and a big library. Our lessons start at half past seven. At break time, I usually play badminton with my friends. I like my school because the teachers are kind and helpful.', 'Muốn dài hơn, thêm một câu về thầy cô hoặc câu lạc bộ: On Fridays, I go to the English club.'),
          own(3, 'Viết đoạn văn 40-60 từ về ngôi trường em mơ ước. Gợi ý: kiểu trường, nơi có trường, trường có gì đặc biệt, học sinh làm gì ở đó.', ['Có câu mở đầu nêu kiểu trường, ví dụ My dream school is an art school.', 'Có ít nhất hai điều đặc biệt của trường.', 'Dùng It has, There is hoặc There are đúng số ít, số nhiều.', 'Khoảng 40-60 từ, đủ chữ hoa và dấu chấm.'], 'Bài mẫu (53 từ): My dream school is an art school near the sea. It has a big music room and two swimming pools. There is a greenhouse with a lot of flowers. In the morning, students study maths and English. In the afternoon, they paint, dance or play the guitar. They never have homework at weekends!'),
        ] },
      ],
    },
  ],
};
export default chapter;
