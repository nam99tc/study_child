import { arrow, circ, path, rect, seg, svg, text } from '../fig/base';
import { opts, q, tf } from '../kit';
import type { Chapter, Ex, Level, Rand, Rich, Svg } from '../types';

type Q = Ex & { lv: Level };
const GAP = '………';
const DIGITS: Record<string, string> = { two: '2', three: '3', five: '5', ten: '10', thirty: '30' };
/** The same sentences with lengths of time in figures: "for five years", "for 5 years". */
const figures = (l: string[]) => [...new Set(l.flatMap((x) => [x, x.replace(/\b(two|three|five|ten|thirty)(?= (?:minutes|days|months|years)\b)/g, (w) => DIGITS[w])]))];
/** One typed answer; `accept` holds the other right wordings. */
const typed = (lv: Level, ask: Rich, answer: string, accept: string[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'blanks', items: [{ answer, type: 'text', accept: figures([answer, ...accept]).slice(1) }] }, steps });
/** Several gaps: [label, answer, other right spellings]. */
const gaps = (lv: Level, ask: Rich, items: [Rich, string, string[]?][], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'blanks', items: items.map(([label, answer, accept]) => ({ label, answer, type: 'text', accept })) }, steps });
const order = (lv: Level, ask: Rich, items: string[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'order', items }, steps });
/** For an order exercise where two lines may change places: what must come before each line. */
const loosely = (e: Q, deps: number[][]): Q => (e.field.k === 'order' ? { ...e, field: { ...e.field, deps } } : e);
const pairs = (lv: Level, ask: Rich, list: [Rich, Rich][], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'match', pairs: list }, steps });
const many = (lv: Level, ask: Rich, right: Rich[], wrong: Rich[], ...steps: Rich[]): Q => ({ lv, ask, field: { k: 'multi', right, wrong }, steps });
const slip = (e: Q, slips: Record<string, Rich>): Q => ({ ...e, slips });
const read = (passage: Rich, list: Q[]): Q[] => list.map((e) => ({ ...e, passage }));
const drawn = (fig: Svg, list: Q[]): Q[] => list.map((e) => ({ ...e, fig }));

// Pronunciation -------------------------------------------------------------
type Say = [w: string, ipa: string];
/** The letters asked about are underlined: "t__ea__m". */
interface Spell { name: string; tip: Rich; sets: [sound: string, words: Say[]][] }
const bare = (w: string) => w.replace(/__/g, '');
const sounds = (s: string) => (s === 'câm' ? 'không đọc (âm câm)' : `đọc là ${s}`);
const line = (l: Say[]) => l.map(([w, i]) => `${w} ${i}`).join('; ');
const ES: Spell = { name: '-s, -es', tip: 'Đuôi **-s, -es**: sau /p, t, k, f, θ/ đọc /s/; sau âm xì /s, z, ʃ, tʃ, ʒ, dʒ/ đọc /ɪz/; còn lại đọc /z/.', sets: [
  ['/s/', [['book__s__', '/bʊks/'], ['map__s__', '/mæps/'], ['ticket__s__', '/ˈtɪkɪts/'], ['laugh__s__', '/lɑːfs/'], ['photograph__s__', '/ˈfəʊtəɡrɑːfs/'], ['stop__s__', '/stɒps/'], ['month__s__', '/mʌnθs/'], ['week__s__', '/wiːks/'], ['artist__s__', '/ˈɑːtɪsts/'], ['lamp__s__', '/læmps/'], ['cake__s__', '/keɪks/']]],
  ['/z/', [['bag__s__', '/bæɡz/'], ['song__s__', '/sɒŋz/'], ['room__s__', '/ruːmz/'], ['door__s__', '/dɔːz/'], ['bed__s__', '/bedz/'], ['play__s__', '/pleɪz/'], ['river__s__', '/ˈrɪvəz/'], ['go__es__', '/ɡəʊz/'], ['citi__es__', '/ˈsɪtiz/'], ['glove__s__', '/ɡlʌvz/'], ['table__s__', '/ˈteɪblz/'], ['tomato__es__', '/təˈmɑːtəʊz/']]],
  ['/ɪz/', [['watch__es__', '/ˈwɒtʃɪz/'], ['box__es__', '/ˈbɒksɪz/'], ['bus__es__', '/ˈbʌsɪz/'], ['dish__es__', '/ˈdɪʃɪz/'], ['pag__es__', '/ˈpeɪdʒɪz/'], ['plac__es__', '/ˈpleɪsɪz/'], ['nois__es__', '/ˈnɔɪzɪz/'], ['bridg__es__', '/ˈbrɪdʒɪz/'], ['glass__es__', '/ˈɡlɑːsɪz/'], ['beach__es__', '/ˈbiːtʃɪz/'], ['orang__es__', '/ˈɒrɪndʒɪz/']]],
] };
const ED: Spell = { name: '-ed', tip: 'Đuôi **-ed**: sau /t/, /d/ đọc /ɪd/; sau các âm vô thanh khác /p, k, f, s, ʃ, tʃ, θ/ đọc /t/; còn lại đọc /d/.', sets: [
  ['/t/', [['look__ed__', '/lʊkt/'], ['stopp__ed__', '/stɒpt/'], ['watch__ed__', '/wɒtʃt/'], ['wash__ed__', '/wɒʃt/'], ['laugh__ed__', '/lɑːft/'], ['miss__ed__', '/mɪst/'], ['help__ed__', '/helpt/'], ['danc__ed__', '/dɑːnst/'], ['fix__ed__', '/fɪkst/'], ['finish__ed__', '/ˈfɪnɪʃt/'], ['hop__ed__', '/həʊpt/']]],
  ['/d/', [['play__ed__', '/pleɪd/'], ['clean__ed__', '/kliːnd/'], ['open__ed__', '/ˈəʊpənd/'], ['call__ed__', '/kɔːld/'], ['liv__ed__', '/lɪvd/'], ['mov__ed__', '/muːvd/'], ['enjoy__ed__', '/ɪnˈdʒɔɪd/'], ['studi__ed__', '/ˈstʌdid/'], ['chang__ed__', '/tʃeɪndʒd/'], ['answer__ed__', '/ˈɑːnsəd/'], ['rais__ed__', '/reɪzd/']]],
  ['/ɪd/', [['want__ed__', '/ˈwɒntɪd/'], ['need__ed__', '/ˈniːdɪd/'], ['decid__ed__', '/dɪˈsaɪdɪd/'], ['visit__ed__', '/ˈvɪzɪtɪd/'], ['start__ed__', '/ˈstɑːtɪd/'], ['invit__ed__', '/ɪnˈvaɪtɪd/'], ['collect__ed__', '/kəˈlektɪd/'], ['repeat__ed__', '/rɪˈpiːtɪd/'], ['add__ed__', '/ˈædɪd/'], ['wait__ed__', '/ˈweɪtɪd/'], ['paint__ed__', '/ˈpeɪntɪd/']]],
] };
const LETTERS: Spell[] = [
  { name: 'ea', tip: 'Chữ **ea** hay đọc /iː/ (team), /e/ (bread), chỉ vài từ đọc /eɪ/ (great, break, steak).', sets: [['/iː/', [['t__ea__m', '/tiːm/'], ['b__ea__ch', '/biːtʃ/'], ['cl__ea__n', '/kliːn/'], ['r__ea__son', '/ˈriːzn/'], ['ch__ea__p', '/tʃiːp/'], ['sp__ea__k', '/spiːk/']]], ['/e/', [['br__ea__d', '/bred/'], ['h__ea__d', '/hed/'], ['w__ea__ther', '/ˈweðə/'], ['h__ea__lthy', '/ˈhelθi/'], ['br__ea__kfast', '/ˈbrekfəst/'], ['h__ea__vy', '/ˈhevi/']]], ['/eɪ/', [['gr__ea__t', '/ɡreɪt/'], ['br__ea__k', '/breɪk/'], ['st__ea__k', '/steɪk/']]]] },
  { name: 'oo', tip: 'Chữ **oo** đọc /uː/ dài (food), /ʊ/ ngắn (book), riêng blood, flood đọc /ʌ/.', sets: [['/uː/', [['f__oo__d', '/fuːd/'], ['sch__oo__l', '/skuːl/'], ['m__oo__n', '/muːn/'], ['ch__oo__se', '/tʃuːz/'], ['t__oo__th', '/tuːθ/'], ['p__oo__l', '/puːl/']]], ['/ʊ/', [['b__oo__k', '/bʊk/'], ['g__oo__d', '/ɡʊd/'], ['f__oo__t', '/fʊt/'], ['c__oo__k', '/kʊk/'], ['w__oo__d', '/wʊd/'], ['l__oo__k', '/lʊk/']]], ['/ʌ/', [['bl__oo__d', '/blʌd/'], ['fl__oo__d', '/flʌd/']]]] },
  { name: 'ch', tip: 'Chữ **ch** thường đọc /tʃ/; từ gốc Hi Lạp đọc /k/ (chemistry, school); từ gốc Pháp đọc /ʃ/ (machine, chef).', sets: [['/tʃ/', [['__ch__air', '/tʃeə/'], ['__ch__eese', '/tʃiːz/'], ['tea__ch__er', '/ˈtiːtʃə/'], ['lun__ch__', '/lʌntʃ/'], ['__ch__icken', '/ˈtʃɪkɪn/'], ['__ch__eap', '/tʃiːp/']]], ['/k/', [['s__ch__ool', '/skuːl/'], ['__ch__emistry', '/ˈkemɪstri/'], ['stoma__ch__', '/ˈstʌmək/'], ['__ch__aracter', '/ˈkærəktə/'], ['heada__ch__e', '/ˈhedeɪk/'], ['ar__ch__itect', '/ˈɑːkɪtekt/']]], ['/ʃ/', [['ma__ch__ine', '/məˈʃiːn/'], ['__ch__ef', '/ʃef/'], ['bro__ch__ure', '/ˈbrəʊʃə/'], ['para__ch__ute', '/ˈpærəʃuːt/']]]] },
  { name: 'th', tip: 'Chữ **th** đọc /θ/ (không rung cổ họng) hoặc /ð/ (có rung).', sets: [['/θ/', [['__th__ink', '/θɪŋk/'], ['ba__th__', '/bɑːθ/'], ['__th__ank', '/θæŋk/'], ['mon__th__', '/mʌnθ/'], ['heal__th__', '/helθ/'], ['au__th__or', '/ˈɔːθə/'], ['__th__ousand', '/ˈθaʊznd/']]], ['/ð/', [['mo__th__er', '/ˈmʌðə/'], ['wea__th__er', '/ˈweðə/'], ['__th__is', '/ðɪs/'], ['toge__th__er', '/təˈɡeðə/'], ['brea__th__e', '/briːð/'], ['sou__th__ern', '/ˈsʌðən/'], ['clo__th__ing', '/ˈkləʊðɪŋ/']]]] },
  { name: 'ow', tip: 'Chữ **ow** đọc /əʊ/ (slow) hoặc /aʊ/ (town).', sets: [['/əʊ/', [['sl__ow__', '/sləʊ/'], ['wind__ow__', '/ˈwɪndəʊ/'], ['sn__ow__', '/snəʊ/'], ['gr__ow__', '/ɡrəʊ/'], ['yell__ow__', '/ˈjeləʊ/'], ['kn__ow__', '/nəʊ/']]], ['/aʊ/', [['t__ow__n', '/taʊn/'], ['cr__ow__d', '/kraʊd/'], ['fl__ow__er', '/ˈflaʊə/'], ['br__ow__n', '/braʊn/'], ['d__ow__n', '/daʊn/'], ['c__ow__', '/kaʊ/']]]] },
  { name: 'ou', tip: 'Chữ **ou** hay đọc /aʊ/ (house) hoặc /ʌ/ (country, young, cousin).', sets: [['/aʊ/', [['h__ou__se', '/haʊs/'], ['m__ou__ntain', '/ˈmaʊntən/'], ['cl__ou__d', '/klaʊd/'], ['s__ou__nd', '/saʊnd/'], ['ab__ou__t', '/əˈbaʊt/']]], ['/ʌ/', [['c__ou__ntry', '/ˈkʌntri/'], ['y__ou__ng', '/jʌŋ/'], ['c__ou__sin', '/ˈkʌzn/'], ['d__ou__ble', '/ˈdʌbl/'], ['tr__ou__ble', '/ˈtrʌbl/']]]] },
  { name: 'a', tip: 'Chữ **a** trong từ có e câm ở cuối hay đọc /eɪ/ (late); trước một phụ âm cuối hay đọc /æ/ (map).', sets: [['/æ/', [['bl__a__ck', '/blæk/'], ['h__a__ppy', '/ˈhæpi/'], ['m__a__p', '/mæp/'], ['tr__a__vel', '/ˈtrævl/'], ['f__a__mily', '/ˈfæməli/']]], ['/eɪ/', [['l__a__te', '/leɪt/'], ['l__a__ke', '/leɪk/'], ['pl__a__ce', '/pleɪs/'], ['t__a__ble', '/ˈteɪbl/'], ['f__a__mous', '/ˈfeɪməs/']]]] },
  { name: 'i', tip: 'Chữ **i** đọc /ɪ/ (river) hoặc /aɪ/ (kite, library).', sets: [['/ɪ/', [['r__i__ver', '/ˈrɪvə/'], ['c__i__ty', '/ˈsɪti/'], ['v__i__sit', '/ˈvɪzɪt/'], ['f__i__lm', '/fɪlm/'], ['d__i__nner', '/ˈdɪnə/']]], ['/aɪ/', [['k__i__te', '/kaɪt/'], ['arr__i__ve', '/əˈraɪv/'], ['dec__i__de', '/dɪˈsaɪd/'], ['l__i__brary', '/ˈlaɪbrəri/'], ['d__i__nosaur', '/ˈdaɪnəsɔː/']]]] },
  { name: 'u', tip: 'Chữ **u** đọc /ʌ/ (lunch) hoặc /juː/ (music).', sets: [['/ʌ/', [['l__u__nch', '/lʌntʃ/'], ['st__u__dy', '/ˈstʌdi/'], ['h__u__ngry', '/ˈhʌŋɡri/'], ['s__u__nny', '/ˈsʌni/'], ['s__u__mmer', '/ˈsʌmə/']]], ['/juː/', [['m__u__sic', '/ˈmjuːzɪk/'], ['st__u__dent', '/ˈstjuːdnt/'], ['comp__u__ter', '/kəmˈpjuːtə/'], ['__u__nit', '/ˈjuːnɪt/'], ['h__u__man', '/ˈhjuːmən/']]]] },
  { name: 'g', tip: 'Chữ **g** trước e, i, y hay đọc /dʒ/ (village, giant, gym), nhưng forget, begin, together vẫn đọc /ɡ/.', sets: [['/ɡ/', [['__g__arden', '/ˈɡɑːdn/'], ['for__g__et', '/fəˈɡet/'], ['to__g__ether', '/təˈɡeðə/'], ['be__g__in', '/bɪˈɡɪn/'], ['a__g__ree', '/əˈɡriː/']]], ['/dʒ/', [['villa__g__e', '/ˈvɪlɪdʒ/'], ['en__g__ine', '/ˈendʒɪn/'], ['__g__iant', '/ˈdʒaɪənt/'], ['ener__g__y', '/ˈenədʒi/'], ['__g__ym', '/dʒɪm/']]]] },
  { name: 'h', tip: 'Chữ **h** đầu từ thường đọc /h/, nhưng câm trong hour, honest, honour.', sets: [['/h/', [['__h__otel', '/həʊˈtel/'], ['__h__appy', '/ˈhæpi/'], ['__h__eavy', '/ˈhevi/'], ['__h__ospital', '/ˈhɒspɪtl/'], ['be__h__ave', '/bɪˈheɪv/'], ['__h__oliday', '/ˈhɒlədeɪ/']]], ['câm', [['__h__our', '/ˈaʊə/'], ['__h__onest', '/ˈɒnɪst/'], ['__h__onour', '/ˈɒnə/']]]] },
];
const oddIn = (r: Rand, g: Spell): Ex => {
  const a = r.pick(g.sets.filter((s) => s[1].length >= 3)); const b = r.pick(g.sets.filter((s) => s !== a)); const same = r.mix(a[1]).slice(0, 3); const odd = r.pick(b[1]);
  return { ask: 'Chọn từ có phần gạch chân **đọc khác** các từ còn lại.', field: opts(odd[0], ...same.map((x) => x[0])), steps: [`Viết phiên âm từng từ: ${line([odd, ...same])}.`, `Phần gạch chân trong ${same.map((x) => bare(x[0])).join(', ')} ${sounds(a[0])}; riêng **${bare(odd[0])}** ${sounds(b[0])}.`, g.tip] };
};
const oneOf = (r: Rand, g: Spell): Ex => {
  const s = r.pick(g.sets); const w = r.pick(s[1]); const all = g.sets.map((x) => x[0]);
  return { ask: `Phần gạch chân trong từ **${w[0]}** đọc là gì?`, field: { k: 'choice', options: [s[0], ...all.filter((x) => x !== s[0])], show: all }, steps: [`**${bare(w[0])}** phiên âm là ${w[1]}, phần gạch chân ${sounds(s[0])}.`, g.tip] };
};
const ending = (g: Spell) => (r: Rand, lv: Level): Ex => (lv === 1 ? oneOf(r, g) : oddIn(r, g));
const letters = (r: Rand, lv: Level): Ex => {
  if (lv === 2) return oddIn(r, r.pick(LETTERS));
  const g = r.pick(LETTERS.filter((x) => x.sets.length > 2 || x.name !== 'h')); const list = r.mix(g.sets.flatMap(([s, l]) => r.mix(l).slice(0, 2).map((w): [Say, string] => [w, s])));
  return { ask: `Ghép mỗi từ với cách đọc của phần gạch chân. Một cách đọc dùng được nhiều lần.`, field: { k: 'match', pairs: list.map(([w, s]) => [w[0], s]) }, steps: [`Phiên âm: ${line(list.map((x) => x[0]))}.`, g.tip] };
};
const TRIO: [string, string, string][][] = [
  [['ship', '/ʃɪp/', 'tàu'], ['sheep', '/ʃiːp/', 'con cừu'], ['chip', '/tʃɪp/', 'miếng khoai chiên']], [['think', '/θɪŋk/', 'nghĩ'], ['sink', '/sɪŋk/', 'chìm, bồn rửa'], ['thing', '/θɪŋ/', 'đồ vật']], [['three', '/θriː/', 'số ba'], ['tree', '/triː/', 'cái cây'], ['free', '/friː/', 'rảnh, miễn phí']],
  [['live', '/lɪv/', 'sống'], ['leave', '/liːv/', 'rời đi'], ['leaf', '/liːf/', 'chiếc lá']], [['bad', '/bæd/', 'xấu, tệ'], ['bed', '/bed/', 'giường'], ['bird', '/bɜːd/', 'con chim']], [['price', '/praɪs/', 'giá tiền'], ['prize', '/praɪz/', 'giải thưởng'], ['pride', '/praɪd/', 'niềm tự hào']],
  [['advice', '/ədˈvaɪs/', 'lời khuyên'], ['advise', '/ədˈvaɪz/', 'khuyên'], ['arrive', '/əˈraɪv/', 'đến nơi']], [['wash', '/wɒʃ/', 'rửa, giặt'], ['watch', '/wɒtʃ/', 'xem, đồng hồ'], ['what', '/wɒt/', 'cái gì']], [['walk', '/wɔːk/', 'đi bộ'], ['work', '/wɜːk/', 'làm việc'], ['woke', '/wəʊk/', 'đã thức dậy']],
  [['cat', '/kæt/', 'con mèo'], ['cut', '/kʌt/', 'cắt'], ['cart', '/kɑːt/', 'xe đẩy, xe kéo']], [['day', '/deɪ/', 'ngày'], ['they', '/ðeɪ/', 'họ'], ['say', '/seɪ/', 'nói']], [['light', '/laɪt/', 'ánh sáng, nhẹ'], ['right', '/raɪt/', 'đúng, bên phải'], ['night', '/naɪt/', 'ban đêm']],
  [['collect', '/kəˈlekt/', 'sưu tầm, thu gom'], ['correct', '/kəˈrekt/', 'đúng'], ['connect', '/kəˈnekt/', 'kết nối']], [['cheap', '/tʃiːp/', 'rẻ'], ['jeep', '/dʒiːp/', 'xe gíp'], ['sheep', '/ʃiːp/', 'con cừu']], [['mouth', '/maʊθ/', 'cái miệng'], ['mouse', '/maʊs/', 'con chuột'], ['month', '/mʌnθ/', 'tháng']],
];
const hear = (r: Rand): Ex => {
  if (r.yes(0.5)) { const t = r.pick(TRIO); const w = r.pick(t); return { ask: 'Nghe và chọn từ em nghe được.', listen: [`${w[0]}.`, `${w[0]}.`], field: opts(w[0], ...t.filter((x) => x !== w).map((x) => x[0])), steps: [`Từ nghe được là **${w[0]}** ${w[1]}: ${w[2]}.`, `So sánh: ${t.map((x) => `${x[0]} ${x[1]} (${x[2]})`).join('; ')}.`] }; }
  const g = r.pick([ES, ED]); const [a, b] = r.mix(g.sets); const odd = r.pick(b[1]); const l = r.mix([odd, ...r.mix(a[1]).slice(0, 2)]); const all = ['từ thứ nhất', 'từ thứ hai', 'từ thứ ba']; const at = l.indexOf(odd);
  return { ask: `Nghe ba từ có đuôi **${g.name}**. Từ nào có đuôi đọc khác hai từ kia?`, listen: l.map((x) => `${bare(x[0])}.`), field: { k: 'choice', options: [all[at], ...all.filter((_, i) => i !== at)], show: all }, steps: [`Ba từ nghe được: ${line(l.map(([w, i]): Say => [bare(w), i]))}.`, `Đuôi của **${bare(odd[0])}** ${sounds(b[0])}, hai từ kia ${sounds(a[0])}.`, g.tip] };
};

// Stress --------------------------------------------------------------------
type W = [w: string, ipa: string, at: number, why: string];
const NTH = ['', 'nhất', 'hai', 'ba']; const NUM = ['', 'một', 'hai', 'ba'];
const noun = 'danh từ, tính từ hai âm tiết thường nhấn âm một'; const verb = 'động từ hai âm tiết thường nhấn âm hai'; const light = 'động từ có âm cuối ngắn và nhẹ nên nhấn âm một'; const except = 'danh từ, tính từ nhấn âm hai, phải nhớ riêng';
const before = (s: string) => `đuôi ${s}: nhấn âm tiết ngay trước đuôi`; const on = (s: string) => `đuôi ${s}: nhấn vào chính đuôi`; const keep = (root: string, s: string) => `đuôi ${s} không làm đổi trọng âm, giữ như ${root}`; const learn = 'nhớ theo phiên âm';
const SHORT: W[] = [
  ['teacher', '/ˈtiːtʃə/', 1, noun], ['village', '/ˈvɪlɪdʒ/', 1, noun], ['mountain', '/ˈmaʊntən/', 1, noun], ['artist', '/ˈɑːtɪst/', 1, noun], ['happy', '/ˈhæpi/', 1, noun], ['famous', '/ˈfeɪməs/', 1, noun], ['careful', '/ˈkeəfl/', 1, noun], ['picture', '/ˈpɪktʃə/', 1, noun], ['friendly', '/ˈfrendli/', 1, noun],
  ['decide', '/dɪˈsaɪd/', 2, verb], ['arrive', '/əˈraɪv/', 2, verb], ['enjoy', '/ɪnˈdʒɔɪ/', 2, verb], ['invite', '/ɪnˈvaɪt/', 2, verb], ['relax', '/rɪˈlæks/', 2, verb], ['protect', '/prəˈtekt/', 2, verb], ['prepare', '/prɪˈpeə/', 2, verb], ['explain', '/ɪkˈspleɪn/', 2, verb], ['forget', '/fəˈɡet/', 2, verb],
];
const TRAP: W[] = [
  ['visit', '/ˈvɪzɪt/', 1, light], ['listen', '/ˈlɪsn/', 1, light], ['happen', '/ˈhæpən/', 1, light], ['offer', '/ˈɒfə/', 1, light], ['answer', '/ˈɑːnsə/', 1, light], ['travel', '/ˈtrævl/', 1, light], ['follow', '/ˈfɒləʊ/', 1, light], ['open', '/ˈəʊpən/', 1, light],
  ['hotel', '/həʊˈtel/', 2, except], ['machine', '/məˈʃiːn/', 2, except], ['police', '/pəˈliːs/', 2, except], ['event', '/ɪˈvent/', 2, except], ['advice', '/ədˈvaɪs/', 2, except], ['polite', '/pəˈlaɪt/', 2, except], ['alone', '/əˈləʊn/', 2, except], ['afraid', '/əˈfreɪd/', 2, except], ['mistake', '/mɪˈsteɪk/', 2, except],
];
const LONG: W[] = [
  ['hospital', '/ˈhɒspɪtl/', 1, learn], ['festival', '/ˈfestɪvl/', 1, learn], ['musical', '/ˈmjuːzɪkl/', 1, keep('music', '-al')], ['dangerous', '/ˈdeɪndʒərəs/', 1, keep('danger', '-ous')], ['beautiful', '/ˈbjuːtɪfl/', 1, keep('beauty', '-ful')], ['difficult', '/ˈdɪfɪkəlt/', 1, learn], ['popular', '/ˈpɒpjələ/', 1, learn], ['holiday', '/ˈhɒlədeɪ/', 1, learn], ['exercise', '/ˈeksəsaɪz/', 1, learn], ['politics', '/ˈpɒlətɪks/', 1, 'ngoại lệ của đuôi -ic'], ['television', '/ˈtelɪvɪʒn/', 1, 'ngoại lệ của đuôi -ion'],
  ['tradition', '/trəˈdɪʃn/', 2, before('-ion')], ['invention', '/ɪnˈvenʃn/', 2, before('-ion')], ['pollution', '/pəˈluːʃn/', 2, before('-ion')], ['attraction', '/əˈtrækʃn/', 2, before('-ion')], ['ability', '/əˈbɪləti/', 2, before('-ity')], ['community', '/kəˈmjuːnəti/', 2, before('-ity')], ['activity', '/ækˈtɪvəti/', 2, before('-ity')], ['romantic', '/rəʊˈmæntɪk/', 2, before('-ic')], ['fantastic', '/fænˈtæstɪk/', 2, before('-ic')], ['delicious', '/dɪˈlɪʃəs/', 2, before('-ious')], ['traditional', '/trəˈdɪʃənl/', 2, keep('tradition', '-al')], ['remember', '/rɪˈmembə/', 2, learn], ['important', '/ɪmˈpɔːtnt/', 2, learn], ['develop', '/dɪˈveləp/', 2, learn],
  ['information', '/ˌɪnfəˈmeɪʃn/', 3, before('-ion')], ['education', '/ˌedʒuˈkeɪʃn/', 3, before('-ion')], ['celebration', '/ˌselɪˈbreɪʃn/', 3, before('-ion')], ['university', '/ˌjuːnɪˈvɜːsəti/', 3, before('-ity')], ['scientific', '/ˌsaɪənˈtɪfɪk/', 3, before('-ic')], ['economic', '/ˌiːkəˈnɒmɪk/', 3, before('-ic')], ['Japanese', '/ˌdʒæpəˈniːz/', 3, on('-ese')], ['Vietnamese', '/ˌvjetnəˈmiːz/', 3, on('-ese')], ['refugee', '/ˌrefjuˈdʒiː/', 3, on('-ee')], ['volunteer', '/ˌvɒlənˈtɪə/', 3, on('-eer')], ['engineer', '/ˌendʒɪˈnɪə/', 3, on('-eer')], ['understand', '/ˌʌndəˈstænd/', 3, learn],
];
const tell = (w: W) => `**${w[0]}** ${w[1]} nhấn âm ${NUM[w[2]]} (${w[3]})`;
const stressOf = (r: Rand): Ex => { const w = r.pick([...SHORT, ...LONG]); const show = (w[1].includes('ˌ') || LONG.includes(w) ? [1, 2, 3] : [1, 2]).map((x) => `âm thứ ${NTH[x]}`); const right = `âm thứ ${NTH[w[2]]}`; return { ask: `Từ **${w[0]}** có trọng âm chính rơi vào âm thứ mấy?`, field: { k: 'choice', options: [right, ...show.filter((x) => x !== right)], show }, steps: [`${tell(w)}.`, 'Trong phiên âm, dấu ˈ đứng ngay trước âm tiết được nhấn chính.'] }; };
const oddStress = (r: Rand, lv: Level): Ex => {
  const pool = r.yes(0.5) ? (lv === 3 ? [...SHORT, ...TRAP, ...TRAP] : SHORT) : LONG.filter((w) => lv === 3 || !w[3].startsWith('ngoại')); const many = [...new Set(pool)]; const nums = [...new Set(many.map((w) => w[2]))];
  const a = r.pick(nums); const b = r.pick(nums.filter((x) => x !== a)); const traps = (n: number) => { const l = r.mix(many.filter((w) => w[2] === n)); return lv === 3 ? [...l.filter((w) => TRAP.includes(w) || w[3].startsWith('ngoại')).slice(0, 2), ...l].filter((w, i, t) => t.indexOf(w) === i) : l; };
  const same = traps(a).slice(0, 3); const odd = traps(b)[0];
  return { ask: 'Chọn từ có **trọng âm chính** ở vị trí khác ba từ còn lại.', field: opts(odd[0], ...same.map((x) => x[0])), steps: [`${tell(odd)}.`, `Ba từ còn lại nhấn âm ${NUM[a]}: ${same.map((w) => `${w[0]} ${w[1]} (${w[3]})`).join('; ')}.`] };
};
const sortStress = (r: Rand): Ex => { const list = r.mix([1, 2, 3].flatMap((n) => r.mix(LONG.filter((w) => w[2] === n)).slice(0, n === 2 ? 2 : r.int(1, 2)))); return { ask: 'Ghép mỗi từ với vị trí trọng âm chính. Một vị trí dùng được nhiều lần.', field: { k: 'match', pairs: list.map((w) => [w[0], `âm ${NUM[w[2]]}`]) }, steps: ['Nhìn đuôi trước: -ion, -ity, -ic, -ious nhấn ngay trước đuôi; -ese, -ee, -eer nhấn vào đuôi; -al, -ful giữ như từ gốc.', ...list.map((w) => `${tell(w)}.`)] }; };

// Words that go together ----------------------------------------------------
/** Sentence, right word, wrong words, meaning, the reason. */
type Gap = [s: string, right: string, wrong: string[], vi: string, why: string];
const ask4 = (lv: Level, [s, right, wrong, vi, why]: Gap): Q => q(lv, `Chọn từ điền vào chỗ trống.\n${s.replace('_', GAP)}`, right, wrong, why, `Cả câu: ${s.replace('_', `**${right}**`)} (${vi})`);
const TOGETHER: Gap[] = [
  ['My brother and I _ the housework every Saturday.', 'do', ['make', 'take', 'work'], 'Thứ Bảy nào anh em tôi cũng làm việc nhà.', '**do** the housework, do homework, do exercise: các việc phải làm đều đi với do.'],
  ['You have to _ a decision before Friday.', 'make', ['do', 'put', 'build'], 'Bạn phải quyết định trước thứ Sáu.', '**make** a decision: đưa ra quyết định. Tiếng Việt nói "ra quyết định" nhưng không dùng do hay put.'],
  ['Can I _ a photo of your dog?', 'take', ['do', 'catch', 'hold'], 'Tôi chụp ảnh chú chó của bạn được không?', '**take** a photo: chụp ảnh.'],
  ['Please _ attention to the last line of the notice.', 'pay', ['put', 'do', 'make'], 'Hãy chú ý dòng cuối của thông báo.', '**pay** attention to: chú ý tới. Nghĩa gốc "trả" không còn ở đây.'],
  ['It is easy to _ friends at a summer camp.', 'make', ['do', 'take', 'open'], 'Ở trại hè rất dễ kết bạn.', '**make** friends: kết bạn. friends luôn ở số nhiều.'],
  ['My uncle used to _ a living by fishing.', 'earn', ['win', 'do', 'pay'], 'Ngày trước chú tôi kiếm sống bằng nghề đánh cá.', '**earn** a living: kiếm sống. win là thắng một cuộc thi, trận đấu.'],
  ['We had to _ the match because of the storm.', 'put off', ['put on', 'take off', 'turn off'], 'Chúng tôi phải hoãn trận đấu vì bão.', '**put off** = delay: hoãn lại. put on là mặc vào, take off là cởi ra hoặc cất cánh.'],
  ['We have _ out of milk. Can you buy some?', 'run', ['gone', 'got', 'turned'], 'Nhà mình hết sữa rồi. Con mua một ít được không?', '**run out of** something: dùng hết thứ gì.'],
  ['The children _ a lot of fun at the beach yesterday.', 'had', ['did', 'played', 'took'], 'Hôm qua bọn trẻ rất vui ở bãi biển.', '**have** fun: vui chơi. fun là danh từ nên không đi với play hay do.'],
  ['She speaks English so well that she can _ a conversation with anyone.', 'hold', ['do', 'say', 'tell'], 'Cô ấy nói tiếng Anh giỏi đến mức trò chuyện được với bất cứ ai.', '**hold** (hoặc have) a conversation: trò chuyện. say, tell đi với nội dung lời nói.'],
  ['Every morning my father _ the bus to work.', 'catches', ['holds', 'brings', 'arrives'], 'Sáng nào bố tôi cũng đón xe buýt đi làm.', '**catch** the bus: đón, bắt xe buýt. arrive không có tân ngữ đi ngay sau.'],
  ['My sister has a good _ of history.', 'knowledge', ['lesson', 'subject', 'information'], 'Chị tôi có vốn hiểu biết tốt về lịch sử.', 'have a good **knowledge** of: hiểu biết về. information là danh từ không đếm được nên không đi với a.'],
  ['The film was so _ that I fell asleep after ten minutes.', 'boring', ['bored', 'exciting', 'excited'], 'Phim chán đến mức mười phút sau tôi đã ngủ gật.', '**boring** tả thứ gây chán; bored tả người cảm thấy chán. Ngủ gật nên không thể là exciting.'],
  ['There is a wide _ of books in the new library.', 'range', ['length', 'size', 'group'], 'Thư viện mới có rất nhiều loại sách.', 'a wide **range** of: nhiều loại.'],
  ['Turn off the lights to _ electricity.', 'save', ['keep', 'protect', 'spend'], 'Hãy tắt đèn để tiết kiệm điện.', '**save** electricity, water, money: tiết kiệm. protect đi với thứ cần bảo vệ như môi trường, rừng.'],
  ['My grandparents live in a village on the _ of the city.', 'outskirts', ['suburbs', 'centres', 'districts'], 'Ông bà tôi sống ở một ngôi làng vùng ngoại ô.', '**on the outskirts of**: ở vùng ven, ngoại ô. suburbs cũng là ngoại ô nhưng đi với in: in the suburbs.'],
];
/** Sentence with _, preposition, wrong ones, meaning, the whole phrase. */
const PREPS: Gap[] = [
  ['Are you interested _ science?', 'in', ['on', 'about', 'with'], 'Bạn có quan tâm đến khoa học không?', 'be interested **in**'], ['Minh is very good _ drawing animals.', 'at', ['on', 'of', 'to'], 'Minh vẽ các con vật rất giỏi.', 'be good **at**'], ['My little sister is afraid _ the dark.', 'of', ['with', 'at', 'from'], 'Em gái tôi sợ bóng tối.', 'be afraid **of**'],
  ['Hoi An is famous _ its lanterns.', 'for', ['of', 'about', 'with'], 'Hội An nổi tiếng về đèn lồng.', 'be famous **for**'], ['City life is very different _ village life.', 'from', ['of', 'with', 'for'], 'Cuộc sống thành phố rất khác cuộc sống ở làng.', 'be different **from**'], ['The bus was full _ students.', 'of', ['with', 'by', 'from'], 'Xe buýt chật kín học sinh.', 'be full **of**'],
  ['Her parents are proud _ her.', 'of', ['about', 'for', 'with'], 'Bố mẹ cô ấy tự hào về cô ấy.', 'be proud **of**'], ['I am keen _ playing badminton.', 'on', ['in', 'at', 'of'], 'Tôi mê chơi cầu lông.', 'be keen **on**'], ['Your bag is similar _ mine.', 'to', ['as', 'from', 'of'], 'Cặp của bạn giống cặp của tôi.', 'be similar **to**'],
  ['Who is responsible _ the school garden?', 'for', ['to', 'of', 'with'], 'Ai chịu trách nhiệm về vườn trường?', 'be responsible **for** + việc'], ['The price depends _ the size of the room.', 'on', ['of', 'in', 'to'], 'Giá tùy thuộc vào cỡ phòng.', 'depend **on**'], ['We are waiting _ the last bus.', 'for', ['to', 'with', 'of'], 'Chúng tôi đang đợi chuyến xe buýt cuối.', 'wait **for**'],
  ['This blue bike belongs _ my cousin.', 'to', ['for', 'of', 'with'], 'Chiếc xe đạp xanh này là của anh họ tôi.', 'belong **to**'], ['I look forward _ seeing you soon.', 'to', ['for', 'at', 'with'], 'Tôi mong sớm được gặp bạn.', 'look forward **to** + V-ing'], ['Thirty students took part _ the cooking contest.', 'in', ['at', 'on', 'of'], 'Ba mươi học sinh tham gia cuộc thi nấu ăn.', 'take part **in**'],
  ['He apologised _ being late.', 'for', ['to', 'with', 'of'], 'Anh ấy xin lỗi vì đến muộn.', 'apologise **for** + việc; apologise to + người'], ['They arrived _ the airport at six.', 'at', ['to', 'in', 'on'], 'Họ đến sân bay lúc sáu giờ.', 'arrive **at** + địa điểm nhỏ; arrive in + thành phố, nước'], ['I usually go to school _ foot.', 'on', ['by', 'in', 'with'], 'Tôi thường đi bộ đến trường.', '**on** foot, nhưng by bike, by bus'],
  ['We have a test _ Monday morning.', 'on', ['in', 'at', 'to'], 'Sáng thứ Hai chúng tôi có bài kiểm tra.', '**on** + ngày, kể cả buổi của một ngày cụ thể'], ['My parents got married _ 2008.', 'in', ['on', 'at', 'since'], 'Bố mẹ tôi cưới năm 2008.', '**in** + năm. since cần thì hoàn thành'], ['Too much sugar is bad _ your teeth.', 'for', ['with', 'at', 'of'], 'Quá nhiều đường có hại cho răng.', 'be bad **for** (có hại cho); be bad at là kém về'],
  ['She is very worried _ the exam.', 'about', ['for', 'of', 'with'], 'Cô ấy rất lo về kì thi.', 'be worried **about**'], ['I agree _ you that the plan is too expensive.', 'with', ['to', 'about', 'for'], 'Tôi đồng ý với bạn là kế hoạch này quá tốn kém.', 'agree **with** + người'], ['Hurry up, or we will be late _ school!', 'for', ['to', 'at', 'in'], 'Nhanh lên, không thì bọn mình muộn học mất!', 'be late **for**'],
];
/** Phrasal verb, English meaning, Vietnamese, sentence. */
const PHRASAL: [string, string, string, string][] = [
  ['look after', 'take care of', 'chăm sóc', 'She looks after her grandmother.'], ['give up', 'stop doing', 'từ bỏ', 'My dad gave up smoking last year.'], ['put off', 'delay', 'hoãn lại', 'We put off the picnic until Sunday.'], ['find out', 'discover', 'phát hiện, tìm ra', 'How did you find out the truth?'], ['turn down', 'refuse', 'từ chối', 'He turned down the job offer.'], ['set up', 'start, establish', 'thành lập', 'They set up a reading club.'],
  ['go up', 'increase', 'tăng lên', 'The price of rice has gone up.'], ['carry on', 'continue', 'tiếp tục', 'Carry on reading, please.'], ['come back', 'return', 'quay lại', 'She will come back tomorrow.'], ['get on with', 'have a good relationship with', 'hòa thuận với', 'I get on with my cousins.'], ['run out of', 'have no more of', 'hết, cạn', 'We have run out of paper.'], ['pass down', 'give to the next generation', 'truyền lại cho đời sau', 'They pass down the craft to their children.'],
  ['take off', 'leave the ground', 'cất cánh', 'The plane took off at nine.'], ['look for', 'try to find', 'tìm kiếm', 'I am looking for my keys.'], ['cheer up', 'become happier', 'vui lên', 'Cheer up! It is only a game.'], ['throw away', 'put in the bin', 'vứt đi', "Don't throw away old clothes."],
];
const phrasal = (r: Rand, lv: Level): Ex => { const l = r.mix(PHRASAL).slice(0, 4); const viet = lv === 1; return { ask: viet ? 'Ghép mỗi cụm động từ với nghĩa tiếng Việt.' : 'Ghép mỗi cụm động từ với cách nói cùng nghĩa.', field: { k: 'match', pairs: l.map((x) => [x[0], viet ? x[2] : x[1]]) }, steps: l.map((x) => `**${x[0]}** = ${x[1]}: ${x[2]}. ${x[3]}`) }; };
const preps = (r: Rand, lv: Level): Ex => { const g = r.pick(lv === 2 ? PREPS : PREPS.filter((x) => !/Monday|2008/.test(x[0]))); if (lv === 2) { const e = ask4(2, [g[0], g[1], g[2], g[3], `Nhìn từ đứng trước và sau chỗ trống, nhớ cả cụm: ${g[4]}.`]); return { ask: e.ask.replace('Chọn từ', 'Chọn giới từ'), field: e.field, steps: e.steps }; } return { ask: `Viết **một** giới từ vào chỗ trống.\n${g[0].replace('_', GAP)}`, field: { k: 'blanks', items: [{ answer: g[1], type: 'text', accept: /different/.test(g[0]) ? ['to', 'than'] : /depends/.test(g[0]) ? ['upon'] : undefined }] }, steps: [`Nhớ cả cụm: ${g[4]}.`, `Cả câu: ${g[0].replace('_', `**${g[1]}**`)} (${g[3]})`] }; };
/** Sentence with the word in bold, near or opposite, answer, wrong ones, why. */
const SAME: [string, 'gần nghĩa' | 'trái nghĩa', string, string[], string][] = [
  ['Lan is a **reliable** friend. She always keeps her promises.', 'gần nghĩa', 'trustworthy', ['talkative', 'wealthy', 'humorous'], 'Luôn giữ lời hứa nên **reliable** = trustworthy: đáng tin cậy. talkative là nói nhiều, wealthy là giàu, humorous là hài hước.'],
  ['The **whole** village came to the festival.', 'gần nghĩa', 'entire', ['empty', 'single', 'local'], '**whole** = entire: toàn bộ. Nghĩa của local (địa phương) cũng hợp với village nhưng không cùng nghĩa với whole.'],
  ['It is **essential** to drink enough water in hot weather.', 'gần nghĩa', 'necessary', ['possible', 'difficult', 'simple'], '**essential** = very important, necessary: rất cần thiết.'],
  ['The bus will **depart** at six, so do not be late.', 'gần nghĩa', 'leave', ['arrive', 'stop', 'return'], 'Dặn đừng đến muộn vì sáu giờ xe chạy: **depart** = leave: khởi hành. arrive là nghĩa ngược lại.'],
  ['People here still **preserve** their old songs and dances.', 'gần nghĩa', 'keep', ['forget', 'change', 'sell'], '**preserve** = keep: gìn giữ. forget, change gần với nghĩa trái ngược.'],
  ['We were **exhausted** after the ten-hour walk.', 'gần nghĩa', 'very tired', ['very hungry', 'very excited', 'very late'], 'Đi bộ mười tiếng: **exhausted** = very tired, kiệt sức. Đói cũng có thể xảy ra nhưng từ này không mang nghĩa đói.'],
  ['The teacher **praised** Hoa for her honest answer.', 'gần nghĩa', 'said good things about', ['asked questions about', 'got angry with', 'gave extra work to'], 'Câu trả lời trung thực thì được khen: **praise** = nói lời tốt đẹp về ai.'],
  ['It is not **wise** to swim in this river alone.', 'gần nghĩa', 'sensible', ['popular', 'polite', 'brave'], '**wise** = sensible: khôn ngoan, hợp lí. brave là dũng cảm, dễ chọn nhầm vì việc này nguy hiểm.'],
  ['This street is **noisy** at night because of the karaoke bars.', 'trái nghĩa', 'quiet', ['crowded', 'bright', 'loud'], '**noisy** (ồn ào) trái với quiet (yên tĩnh). loud là từ gần nghĩa, dễ chọn nhầm khi đọc lướt đề.'],
  ['Plastic bags are **harmful** to sea animals.', 'trái nghĩa', 'harmless', ['dangerous', 'helpless', 'careful'], '**harmful** (có hại) trái với harmless (vô hại): -ful và -less tạo cặp trái nghĩa. dangerous gần nghĩa với harmful.'],
  ['My grandfather is very **generous**. He often gives money to poor students.', 'trái nghĩa', 'mean', ['kind', 'poor', 'strict'], '**generous** (hào phóng) trái với mean (keo kiệt). kind gần nghĩa; poor trái với rich.'],
  ['Young people **increased** their use of public buses last year.', 'trái nghĩa', 'reduced', ['raised', 'enjoyed', 'improved'], '**increase** (tăng) trái với reduce (giảm). raise cũng là nâng lên, cùng chiều với increase.'],
  ['The exercise looked **complicated**, but it took me two minutes.', 'trái nghĩa', 'simple', ['difficult', 'useful', 'long'], 'but báo ý ngược lại: trông phức tạp mà chỉ mất hai phút. **complicated** trái với simple.'],
  ['Traditional houses are **rare** in this city now.', 'trái nghĩa', 'common', ['unusual', 'ancient', 'cheap'], '**rare** (hiếm) trái với common (phổ biến). unusual gần nghĩa với rare.'],
  ['The boy **admitted** breaking the window.', 'trái nghĩa', 'denied', ['agreed', 'avoided', 'regretted'], '**admit** (thừa nhận) trái với deny (phủ nhận). regret là hối tiếc, không trái nghĩa.'],
  ['The **ancient** temple is a thousand years old.', 'trái nghĩa', 'modern', ['old', 'huge', 'local'], '**ancient** (cổ xưa) trái với modern (hiện đại). old gần nghĩa, không phải trái nghĩa.'],
];
const near = ([s, k, a, w, why]: (typeof SAME)[number]): Q => q(3, `Chọn từ **${k}** với từ in đậm.\n${s}`, a, w, `Đề hỏi từ **${k}**: gạch chân chữ này trước khi chọn.`, why);

// Word form -----------------------------------------------------------------
type Pos = 'danh từ' | 'động từ' | 'tính từ' | 'trạng từ';
/** Sentence with _, root, answer, other right forms, part of speech, the clue, meaning. */
type Form = [s: string, root: string, a: string, also: string[], pos: Pos, clue: string, vi: string];
const FORMS: Form[] = [
  ['We need more _ about the trip before we buy the tickets.', 'inform', 'information', ['info'], 'danh từ', 'Sau more và trước about cần danh từ. **information** không đếm được, không thêm s.', 'Chúng tôi cần thêm thông tin về chuyến đi trước khi mua vé.'],
  ['Thank you for your _. I could not finish the poster without you.', 'kind', 'kindness', [], 'danh từ', 'Sau your cần danh từ: kind + ness = **kindness**, lòng tốt.', 'Cảm ơn lòng tốt của bạn. Không có bạn tôi đã không làm xong tấm áp phích.'],
  ['Air _ is a serious problem in big cities.', 'pollute', 'pollution', [], 'danh từ', 'Cụm Air ... làm chủ ngữ nên cần danh từ: **pollution**, sự ô nhiễm.', 'Ô nhiễm không khí là vấn đề nghiêm trọng ở các thành phố lớn.'],
  ['Three famous _ will talk about their new book tomorrow.', 'science', 'scientists', [], 'danh từ', 'Sau tính từ famous là danh từ; talk about their book là việc của **người**; Three nên thêm s: **scientists**.', 'Ba nhà khoa học nổi tiếng sẽ nói về cuốn sách mới của họ vào ngày mai.'],
  ['My teacher gave me some useful _ for my project.', 'suggest', 'suggestions', [], 'danh từ', 'Sau tính từ useful là danh từ; some và danh từ đếm được nên ở số nhiều: **suggestions**.', 'Cô giáo cho tôi vài gợi ý hữu ích cho dự án.'],
  ['The _ of the new bridge took three years.', 'construct', 'construction', [], 'danh từ', 'Giữa The và of là danh từ: **construction**, việc xây dựng.', 'Việc xây cây cầu mới mất ba năm.'],
  ['Her _ in the singing contest made us very proud.', 'succeed', 'success', [], 'danh từ', 'Sau Her cần danh từ: **success**, thành công. successful là tính từ.', 'Thành công của cô ấy trong cuộc thi hát khiến chúng tôi rất tự hào.'],
  ['There is a big _ between the two phones: this one has no camera.', 'differ', 'difference', [], 'danh từ', 'Sau a big cần danh từ số ít: **difference**, sự khác biệt.', 'Hai chiếc điện thoại có một khác biệt lớn: chiếc này không có máy ảnh.'],
  ['All the _ in this factory wear blue uniforms.', 'work', 'workers', [], 'danh từ', 'Mặc đồng phục là **người**; All the và động từ wear không có s nên số nhiều: **workers**.', 'Tất cả công nhân trong nhà máy này mặc đồng phục màu xanh.'],
  ['Learning a language needs time and _.', 'patient', 'patience', [], 'danh từ', 'Nối với danh từ time bằng and nên cũng cần danh từ: **patience**, sự kiên nhẫn.', 'Học một ngôn ngữ cần thời gian và sự kiên nhẫn.'],
  ['Ha Long Bay is a place of great natural _.', 'beautiful', 'beauty', [], 'danh từ', 'Sau tính từ natural là danh từ: **beauty**, vẻ đẹp.', 'Vịnh Hạ Long là nơi có vẻ đẹp thiên nhiên tuyệt vời.'],
  ['All the _ must arrive thirty minutes before the race.', 'compete', 'competitors', [], 'danh từ', 'Phải có mặt trước cuộc đua là **người**; All the nên số nhiều: **competitors**, người dự thi.', 'Tất cả người dự thi phải có mặt trước cuộc đua ba mươi phút.'],
  ['It was a very _ film. Everybody laughed.', 'enjoy', 'enjoyable', [], 'tính từ', 'Giữa very và danh từ film là tính từ: **enjoyable**, thú vị.', 'Đó là một bộ phim rất thú vị. Ai cũng cười.'],
  ['Look at the sky! It is getting _.', 'cloud', 'cloudy', ['cloudier'], 'tính từ', 'get + tính từ: trở nên. **cloudy**, nhiều mây.', 'Nhìn trời kìa! Trời đang nhiều mây dần.'],
  ['Da Nang is a very _ city for young families.', 'attract', 'attractive', [], 'tính từ', 'Giữa very và danh từ city là tính từ: **attractive**, hấp dẫn.', 'Đà Nẵng là thành phố rất hấp dẫn với các gia đình trẻ.'],
  ['Our village still has many _ festivals.', 'tradition', 'traditional', [], 'tính từ', 'Trước danh từ festivals là tính từ: **traditional**, truyền thống.', 'Làng chúng tôi vẫn còn nhiều lễ hội truyền thống.'],
  ['This app is very _. It helps me remember new words.', 'use', 'useful', [], 'tính từ', 'Sau is very là tính từ; câu sau khen ứng dụng nên chọn **useful**, không phải useless.', 'Ứng dụng này rất hữu ích. Nó giúp tôi nhớ từ mới.'],
  ['She felt _ when nobody came to her party.', 'disappoint', 'disappointed', [], 'tính từ', 'felt + tính từ; tả cảm xúc của người nên dùng đuôi -ed: **disappointed**, thất vọng.', 'Cô ấy thấy thất vọng khi không ai đến dự tiệc.'],
  ['The firefighter was very _. He saved three children.', 'courage', 'courageous', [], 'tính từ', 'Sau was very là tính từ: **courageous**, dũng cảm.', 'Người lính cứu hỏa rất dũng cảm. Anh ấy đã cứu ba em nhỏ.'],
  ['My neighbours are warm and _. They often bring us fruit.', 'friend', 'friendly', [], 'tính từ', 'Nối với tính từ warm bằng and nên cần tính từ: **friendly**. Từ này có đuôi -ly nhưng là tính từ.', 'Hàng xóm của tôi ấm áp và thân thiện. Họ hay mang hoa quả cho nhà tôi.'],
  ['Please drive _. The road is wet.', 'careful', 'carefully', ['more carefully'], 'trạng từ', 'Bổ nghĩa cho động từ drive nên dùng trạng từ: **carefully**.', 'Hãy lái xe cẩn thận. Đường đang ướt.'],
  ['_, nobody was hurt in the accident.', 'luck', 'Luckily', [], 'trạng từ', 'Đứng đầu câu, trước dấu phẩy, bổ nghĩa cả câu: trạng từ **Luckily**, may thay.', 'May thay, không ai bị thương trong vụ tai nạn.'],
  ['The choir sang _ at the opening ceremony.', 'beauty', 'beautifully', [], 'trạng từ', 'Bổ nghĩa cho động từ sang: trạng từ **beautifully**.', 'Dàn hợp xướng hát rất hay trong lễ khai mạc.'],
  ['The number of visitors has gone up _ this year.', 'rapid', 'rapidly', [], 'trạng từ', 'Bổ nghĩa cho động từ has gone up: trạng từ **rapidly**, nhanh chóng.', 'Năm nay số khách đã tăng nhanh.'],
  ['My grandmother lives _ in a small house by the river.', 'happy', 'happily', [], 'trạng từ', 'Bổ nghĩa cho động từ lives: trạng từ **happily**; y đổi thành i.', 'Bà tôi sống hạnh phúc trong ngôi nhà nhỏ bên sông.'],
  ['The boy answered all the questions _.', 'correct', 'correctly', [], 'trạng từ', 'Bổ nghĩa cho động từ answered: trạng từ **correctly**.', 'Cậu bé trả lời đúng tất cả các câu hỏi.'],
  ['We must _ the old bridge before the rainy season.', 'strong', 'strengthen', [], 'động từ', 'Sau must là động từ nguyên mẫu: strong, strength, **strengthen** (gia cố, làm cho chắc hơn).', 'Chúng ta phải gia cố cây cầu cũ trước mùa mưa.'],
  ['We should _ the path so that two bikes can pass.', 'wide', 'widen', [], 'động từ', 'Sau should là động từ nguyên mẫu: wide + n = **widen**, mở rộng.', 'Chúng ta nên mở rộng lối đi để hai xe đạp qua được.'],
  ['Reading every day will _ your vocabulary.', 'rich', 'enrich', [], 'động từ', 'Sau will là động từ nguyên mẫu: en + rich = **enrich**, làm giàu thêm.', 'Đọc sách mỗi ngày sẽ làm giàu vốn từ của bạn.'],
  ['Video calls _ me to see my father, who works abroad.', 'able', 'enable', ['enabled', 'have enabled'], 'động từ', 'Câu chưa có động từ chính; en + able = **enable** somebody to do: giúp ai làm được.', 'Gọi video giúp tôi nhìn thấy bố, người đang làm việc ở nước ngoài.'],
];
const NEGATIVE: Form[] = [
  ['It is _ to talk loudly in a library.', 'polite', 'impolite', [], 'tính từ', 'Nói to trong thư viện là không lịch sự: **impolite**. Trước p dùng im-.', 'Nói to trong thư viện là bất lịch sự.'],
  ['He is _ to come because he has to work.', 'able', 'unable', [], 'tính từ', 'Phải đi làm nên không đến được: **unable** to do something.', 'Anh ấy không đến được vì phải đi làm.'],
  ['This old map is _. It shows roads that no longer exist.', 'use', 'useless', [], 'tính từ', 'Bản đồ chỉ những con đường không còn nữa nên vô dụng: **useless**, không phải useful.', 'Tấm bản đồ cũ này vô dụng. Nó vẽ những con đường không còn nữa.'],
  ['The answer is _. Please check your numbers again.', 'correct', 'incorrect', [], 'tính từ', 'Phải kiểm tra lại nên câu trả lời sai: **incorrect**.', 'Câu trả lời không đúng. Em hãy kiểm tra lại các con số.'],
  ['She was _ with the slow service, so she never came back.', 'happy', 'unhappy', [], 'tính từ', 'Phục vụ chậm và không bao giờ quay lại: **unhappy**, không hài lòng.', 'Cô ấy không hài lòng vì phục vụ chậm nên không bao giờ quay lại.'],
  ['It is _ to cross the river now because the water is too high.', 'possible', 'impossible', [], 'tính từ', 'Nước quá cao thì không qua sông được: **impossible**.', 'Bây giờ không thể qua sông vì nước quá cao.'],
  ['The driver was _. He was texting when he hit the gate.', 'care', 'careless', [], 'tính từ', 'Vừa lái vừa nhắn tin là bất cẩn: **careless**, không phải careful.', 'Người lái xe bất cẩn. Anh ta đang nhắn tin thì đâm vào cổng.'],
  ['I _ with you. I think the plan is too risky.', 'agree', 'disagree', [], 'động từ', 'Câu sau nêu ý ngược lại: **disagree**, không đồng ý. Động từ này dùng dis-.', 'Tôi không đồng ý với bạn. Tôi nghĩ kế hoạch này quá mạo hiểm.'],
  ['The chairs in the waiting room were so _ that we stood up.', 'comfort', 'uncomfortable', [], 'tính từ', 'Khó chịu đến mức phải đứng lên: un + comfortable = **uncomfortable**.', 'Ghế trong phòng chờ khó chịu đến mức chúng tôi đứng dậy.'],
  ['They still eat fast food every day because they are _ of the danger.', 'aware', 'unaware', [], 'tính từ', 'Vẫn ăn đồ ăn nhanh hằng ngày vì **không** biết: **unaware** of. Điền aware thì hai vế trái nhau.', 'Họ vẫn ăn đồ ăn nhanh mỗi ngày vì không biết mối nguy của nó.'],
];
const form = (lv: Level, [s, root, a, also, pos, clue, vi]: Form): Q => typed(lv, `Viết dạng đúng của từ trong ngoặc.\n${s.replace('_', GAP)} (**${root}**)`, a, also, `Xác định từ loại: chỗ trống cần **${pos}**. ${clue}`, `Cả câu: ${s.replace('_', `**${a}**`)} (${vi})`);
const posOf = (r: Rand): Ex => { const f = r.pick([...FORMS, ...NEGATIVE]); const all: Pos[] = ['danh từ', 'động từ', 'tính từ', 'trạng từ']; return { ask: `Từ trong ngoặc phải đổi thành từ loại nào để điền vào chỗ trống?\n${f[0].replace('_', GAP)} (**${f[1]}**)`, field: { k: 'choice', options: [f[4], ...all.filter((x) => x !== f[4])], show: all }, steps: [f[5], `Cả câu: ${f[0].replace('_', `**${f[2]}**`)} (${f[6]})`] }; };
const box1 = (x: number, y: number, w: number, a: string, b: string, c: string) => rect(x, y, w, 46, `l${c} f0`, 7) + text([x + w / 2, y + 20], a, { size: 16, cls: `t${c}` }) + text([x + w / 2, y + 38], b, { size: 13 });
const family = svg(500, 214, 'Cây họ từ của care: danh từ care, tính từ careful và trái nghĩa careless, trạng từ carefully và carelessly',
  box1(4, 84, 112, 'care', 'danh, động từ', '1'), ...([[30, 'careful', 'tính từ: cẩn thận', 'carefully', 'trạng từ', '4'], [138, 'careless', 'tính từ: bất cẩn', 'carelessly', 'trạng từ', '3']] as [number, string, string, string, string, string][]).flatMap(([y, a, b, c, d, k]) => [arrow([118, 107], [162, y + 23], `l${k}`), box1(166, y, 136, a, b, k), arrow([302, y + 23], [350, y + 23], `l${k}`), box1(356, y, 134, c, d, k)]),
  text([128, 62], '-ful', { size: 14, cls: 't4' }), text([128, 166], '-less', { size: 14, cls: 't3' }), text([326, 44], '-ly', { size: 14, cls: 't4' }), text([326, 152], '-ly', { size: 14, cls: 't3' }), text([250, 206], 'Một gốc, nhiều đuôi: đuôi cho biết từ loại và nghĩa.', { size: 14 }));

// Tenses --------------------------------------------------------------------
/** Sentence with _, verb, answer, other right ones, name of the form, the clue, meaning. */
type Tense = [s: string, verb: string, a: string, also: string[], name: string, clue: string, vi: string];
const T = { now: 'hiện tại đơn', ing: 'hiện tại tiếp diễn', past: 'quá khứ đơn', pasting: 'quá khứ tiếp diễn', perf: 'hiện tại hoàn thành', will: 'tương lai đơn', to: 'to V', ving: 'V-ing', base: 'V nguyên mẫu' };
const TENSES: Tense[] = [
  ['My father _ to work by bus every day because he does not have a car.', 'go', 'goes', [], T.now, 'every day là thói quen, does not have cho biết đang nói chuyện hiện tại; My father là số ít nên thêm es.', 'Ngày nào bố tôi cũng đi làm bằng xe buýt vì bố không có ô tô.'],
  ['The Red River _ into the sea in the north of Viet Nam.', 'flow', 'flows', [], T.now, 'Sự thật về tự nhiên, lúc nào cũng đúng.', 'Sông Hồng đổ ra biển ở miền Bắc Việt Nam.'],
  ['The train to Vinh _ at 7:15 tomorrow morning.', 'leave', 'leaves', ['will leave', 'is leaving'], T.now, 'Lịch tàu cố định dùng hiện tại đơn dù có tomorrow. (will leave, is leaving cũng được chấp nhận.)', 'Tàu đi Vinh khởi hành lúc 7 giờ 15 sáng mai.'],
  ['Be quiet! The baby _ in the next room.', 'sleep', 'is sleeping', ["'s sleeping"], T.ing, 'Be quiet! báo việc đang diễn ra ngay lúc nói.', 'Trật tự! Em bé đang ngủ ở phòng bên.'],
  ['Listen! Somebody _ at the door.', 'knock', 'is knocking', ["'s knocking"], T.ing, 'Listen! báo việc đang diễn ra; somebody đi với động từ số ít.', 'Nghe kìa! Ai đó đang gõ cửa.'],
  ['We _ Hue last summer.', 'visit', 'visited', [], T.past, 'last summer là thời điểm đã qua hẳn.', 'Hè năm ngoái chúng tôi đến thăm Huế.'],
  ['My parents first _ each other in 2005.', 'meet', 'met', [], T.past, 'in 2005 là thời điểm đã qua: meet, met, met.', 'Bố mẹ tôi gặp nhau lần đầu năm 2005.'],
  ['She _ the letter and then put it in her bag.', 'read', 'read', [], T.past, 'put ở đây là quá khứ (chủ ngữ she mà không có s). Hai việc nối tiếp trong quá khứ. read viết giống nhau nhưng đọc là /red/.', 'Cô ấy đọc lá thư rồi cất vào túi.'],
  ['I _ dinner when the lights went out.', 'cook', 'was cooking', [], T.pasting, 'Việc đang diễn ra thì việc ngắn went out chen vào.', 'Tôi đang nấu bữa tối thì mất điện.'],
  ['When I called at eight last night, nobody answered because they _ a film.', 'watch', 'were watching', [], T.pasting, 'at eight last night là một lúc cụ thể trong quá khứ; việc xem phim đang dở dang lúc tôi gọi.', 'Khi tôi gọi lúc tám giờ tối qua, không ai nghe máy vì họ đang xem phim.'],
  ['While my mum was gardening, my dad _ the car.', 'wash', 'was washing', ['washed'], T.pasting, 'While nối hai việc song song trong quá khứ. (washed cũng đúng ngữ pháp, nhưng đề thường muốn was washing.)', 'Trong lúc mẹ tôi làm vườn, bố tôi rửa xe.'],
  ['They _ in this village since 2015.', 'live', 'have lived', ['have been living', "'ve lived", "'ve been living"], T.perf, 'since 2015: từ đó tới nay.', 'Họ đã sống ở làng này từ năm 2015.'],
  ['I _ my homework yet.', 'not finish', "haven't finished", [], T.perf, 'yet trong câu phủ định: cho tới giờ vẫn chưa.', 'Tôi chưa làm xong bài tập.'],
  ['She _ to Singapore three times so far.', 'be', 'has been', ["'s been"], T.perf, 'so far: cho tới nay. has been to là đã từng đến.', 'Tới nay cô ấy đã đến Singapore ba lần.'],
  ['It is the best book that I _.', 'ever read', 'have ever read', ["'ve ever read"], T.perf, 'So sánh nhất + that I have ever + V3: từng làm từ trước tới nay.', 'Đó là cuốn sách hay nhất tôi từng đọc.'],
  ['I think it _ tomorrow, so take a raincoat.', 'rain', 'will rain', ["'ll rain", 'is going to rain', "'s going to rain"], T.will, 'I think và tomorrow: dự đoán về tương lai.', 'Tôi nghĩ mai trời sẽ mưa, nên mang áo mưa đi.'],
  ['If you miss the bus this afternoon, my dad _ you home.', 'take', 'will take', ["'ll take", 'can take', 'is going to take'], T.will, 'this afternoon ở phía trước. Điều kiện loại 1: if + hiện tại đơn, mệnh đề chính will + V.', 'Nếu chiều nay bạn lỡ xe buýt, bố tôi sẽ đưa bạn về.'],
  ['If it _ tomorrow, we will stay at home.', 'rain', 'rains', [], T.now, 'Sau if (điều kiện loại 1) dùng hiện tại đơn, không dùng will.', 'Nếu mai trời mưa, chúng tôi sẽ ở nhà.'],
  ['I will call you as soon as I _ home.', 'get', 'get', ['have got'], T.now, 'Sau as soon as nói về tương lai vẫn dùng hiện tại đơn.', 'Tôi sẽ gọi cho bạn ngay khi về đến nhà.'],
  ['I wish I _ a garden like yours.', 'have', 'had', [], T.past, 'wish + quá khứ đơn: ước trái với hiện tại.', 'Ước gì tôi có một khu vườn như của bạn.'],
  ['They decided _ a taxi.', 'take', 'to take', [], T.to, 'decide + **to V**.', 'Họ quyết định đi taxi.'],
  ['My doctor advised me _ more water.', 'drink', 'to drink', [], T.to, 'advise + người + **to V**.', 'Bác sĩ khuyên tôi uống nhiều nước hơn.'],
  ['It took us two hours _ the mountain.', 'climb', 'to climb', [], T.to, 'It takes + người + thời gian + **to V**.', 'Chúng tôi mất hai tiếng để leo núi.'],
  ['Would you mind _ the window?', 'open', 'opening', [], T.ving, 'mind + **V-ing**.', 'Bạn mở giúp cửa sổ được không?'],
  ['She is interested in _ about other cultures.', 'learn', 'learning', [], T.ving, 'Sau giới từ in là **V-ing**.', 'Cô ấy thích tìm hiểu các nền văn hóa khác.'],
  ['He suggested _ by train.', 'travel', 'travelling', ['traveling'], T.ving, 'suggest + **V-ing**.', 'Anh ấy gợi ý đi bằng tàu hỏa.'],
  ['We spent the whole afternoon _ the classroom.', 'decorate', 'decorating', [], T.ving, 'spend + thời gian + **V-ing**.', 'Chúng tôi dành cả buổi chiều trang trí lớp học.'],
  ['You should _ to bed earlier.', 'go', 'go', [], T.base, 'Sau should là **V nguyên mẫu**, không có to.', 'Bạn nên đi ngủ sớm hơn.'],
  ["Let's _ some photos here.", 'take', 'take', [], T.base, "Sau let's là **V nguyên mẫu**.", 'Chụp vài tấm ảnh ở đây đi.'],
  ['My mother makes me _ my room every weekend.', 'clean', 'clean', [], T.base, 'make + người + **V nguyên mẫu**: bắt ai làm gì.', 'Cuối tuần nào mẹ cũng bắt tôi dọn phòng.'],
];
const verbForm = (r: Rand): Ex => { const [s, v, a, also, name, clue, vi] = r.pick(TENSES); return { ask: `Chia động từ trong ngoặc.\n${s.replace('_', GAP)} (**${v}**)`, field: { k: 'blanks', items: [{ answer: a, type: 'text', accept: also }] }, steps: [`Dấu hiệu: ${clue}`, `Dùng **${name}**: ${s.replace('_', `**${a}**`)} (${vi})`] }; };
const whichForm = (r: Rand): Ex => { const [s, v, a, , name, clue, vi] = r.pick(TENSES); const all = [T.now, T.ing, T.past, T.pasting, T.perf, T.will, T.to, T.ving, T.base]; const clash: Record<string, string[]> = { leaves: [T.will, T.ing], 'was washing': [T.past], 'were watching': [T.past], get: [T.perf], 'was cooking': [T.past], 'is knocking': [T.past], visited: [T.pasting], 'have ever read': [T.past], "haven't finished": [T.past] }; const no = clash[a] ?? []; return { ask: `Động từ trong ngoặc phải ở dạng nào?\n${s.replace('_', GAP)} (**${v}**)`, field: opts(name, ...r.mix(all.filter((x) => x !== name && !no.includes(x)))), steps: [`Dấu hiệu: ${clue}`, `Cả câu: ${s.replace('_', `**${a}**`)} (${vi})`] }; };

// Mistakes ------------------------------------------------------------------
type Group = 'hòa hợp chủ ngữ và động từ' | 'thì' | 'dạng động từ' | 'từ loại' | 'mạo từ, lượng từ' | 'giới từ' | 'đại từ' | 'từ nối';
/** Sentence with four underlined parts, the wrong one, what it should be, others, group, why, meaning. */
type Wrong = [s: string, bad: string, fix: string, also: string[], g: Group, why: string, vi: string];
const WRONG: Wrong[] = [
  ['Every student in my class __have__ to __wear__ a uniform __on__ Mondays.', 'have', 'has', [], 'hòa hợp chủ ngữ và động từ', 'Every + danh từ số ít nên động từ số ít: **has**. Đừng nhìn vào my class hay chữ student như một nhóm.', 'Mỗi học sinh trong lớp tôi phải mặc đồng phục vào thứ Hai.'],
  ['The books __on__ the top shelf __is__ too __old__ to read.', 'is', 'are', [], 'hòa hợp chủ ngữ và động từ', 'Chủ ngữ là **The books**, không phải shelf đứng gần động từ: **are**.', 'Những cuốn sách trên kệ cao nhất cũ quá, không đọc được nữa.'],
  ['My brother, who __live__ in Hue, __is__ __coming__ home this weekend.', 'live', 'lives', [], 'hòa hợp chủ ngữ và động từ', 'who thay cho My brother (số ít) nên động từ thêm s: **lives**.', 'Anh trai tôi sống ở Huế, cuối tuần này anh ấy về nhà.'],
  ['We __have seen__ __that__ film __with__ our friends last week.', 'have seen', 'saw', [], 'thì', 'last week là thời điểm đã qua nên dùng quá khứ đơn: **saw**.', 'Tuần trước chúng tôi xem phim đó với bạn.'],
  ['She __worked__ __in__ this hospital since 2018, and she still __loves__ __her__ job.', 'worked', 'has worked', ['has been working'], 'thì', 'since 2018 và still: từ đó tới giờ, nên dùng hiện tại hoàn thành: **has worked**.', 'Cô ấy làm ở bệnh viện này từ 2018 và vẫn yêu công việc.'],
  ['If it __will rain__ tomorrow, we __will put off__ __the__ picnic.', 'will rain', 'rains', [], 'thì', 'Sau if của điều kiện loại 1 dùng hiện tại đơn: **rains**.', 'Nếu mai trời mưa, chúng tôi sẽ hoãn buổi dã ngoại.'],
  ['When I __called__ Lan at eleven last night, she __slept__, so she __didn\'t hear__ __the__ phone.', 'slept', 'was sleeping', ['was asleep'], 'thì', 'Lúc tôi gọi thì việc ngủ **đang diễn ra** từ trước: dùng **was sleeping**. Viết slept thành ra tôi gọi rồi Lan mới ngủ.', 'Khi tôi gọi cho Lan lúc mười một giờ đêm qua, cô ấy đang ngủ nên không nghe thấy chuông.'],
  ['My __parents__ let me __to go__ camping __with__ __my class__.', 'to go', 'go', [], 'dạng động từ', 'let + người + V nguyên mẫu, không có to: **go**.', 'Bố mẹ cho tôi đi cắm trại với lớp.'],
  ['He __has__ __avoided__ __to talk__ about the accident.', 'to talk', 'talking', [], 'dạng động từ', 'avoid + V-ing: **talking**.', 'Anh ấy tránh nói về vụ tai nạn.'],
  ['I am looking __forward__ to __see__ you __at__ the party.', 'see', 'seeing', [], 'dạng động từ', 'to trong look forward to là giới từ, sau nó là V-ing: **seeing**.', 'Tôi mong được gặp bạn ở bữa tiệc.'],
  ['The teacher __asked__ us __do not__ __use__ our phones in class.', 'do not', 'not to', ['to not'], 'dạng động từ', 'Tường thuật lời yêu cầu phủ định: ask + người + **not to** + V.', 'Cô giáo yêu cầu chúng tôi không dùng điện thoại trong lớp.'],
  ['The girl sang so __beautiful__ that everyone __stood up__ and __clapped__.', 'beautiful', 'beautifully', [], 'từ loại', 'Bổ nghĩa cho động từ sang cần trạng từ: **beautifully**.', 'Cô bé hát hay đến mức mọi người đứng dậy vỗ tay.'],
  ['She is an __honest__ girl and everyone is __interesting__ __in__ her stories.', 'interesting', 'interested', [], 'từ loại', 'Người cảm thấy thích thú dùng đuôi -ed: **interested** in.', 'Cô ấy là một cô bé trung thực và ai cũng thích nghe chuyện của cô ấy.'],
  ['The __pollute__ of the river __has become__ a serious __problem__.', 'pollute', 'pollution', [], 'từ loại', 'Giữa The và of cần danh từ: **pollution**.', 'Sự ô nhiễm của dòng sông đã trở thành vấn đề nghiêm trọng.'],
  ['My sister wants to study at __an__ university __in__ __the__ UK.', 'an', 'a', [], 'mạo từ, lượng từ', 'university bắt đầu bằng **âm** /j/, không phải nguyên âm: **a** university.', 'Chị tôi muốn học ở một trường đại học tại Anh.'],
  ['There __are__ too __much__ cars in the city __centre__.', 'much', 'many', [], 'mạo từ, lượng từ', 'cars đếm được, số nhiều: **many**. much đi với danh từ không đếm được.', 'Có quá nhiều ô tô ở trung tâm thành phố.'],
  ['We __had__ such __wonderful__ day __that__ nobody __wanted__ to go home.', 'wonderful', 'a wonderful', [], 'mạo từ, lượng từ', 'such + **a** + tính từ + danh từ đếm được số ít: such **a wonderful** day.', 'Chúng tôi có một ngày tuyệt vời đến mức không ai muốn về.'],
  ['We arrived __to__ the station __just__ before the train __left__.', 'to', 'at', [], 'giới từ', 'arrive **at** + địa điểm nhỏ. Tiếng Việt nói "đến" nên dễ thêm to.', 'Chúng tôi đến ga ngay trước khi tàu chạy.'],
  ['She has __learned__ English __since__ five years, so she __speaks__ it __well__.', 'since', 'for', [], 'giới từ', 'five years là **khoảng** thời gian nên dùng **for**; since đi với mốc.', 'Cô ấy đã học tiếng Anh năm năm nên nói tốt.'],
  ['My mother prefers __tea__ __than__ coffee __in__ the morning.', 'than', 'to', [], 'giới từ', 'prefer A **to** B. than đi với so sánh hơn.', 'Buổi sáng mẹ tôi thích trà hơn cà phê.'],
  ['The man __which__ __lives__ next door __is__ a famous chef.', 'which', 'who', ['that'], 'đại từ', 'The man là người: **who** (hoặc that).', 'Người đàn ông sống ở nhà bên là một đầu bếp nổi tiếng.'],
  ['This is __the__ book which I __bought__ __it__ yesterday.', 'it', '(bỏ)', [], 'đại từ', 'which đã thay cho the book nên phải bỏ **it**.', 'Đây là cuốn sách tôi mua hôm qua.'],
  ['Although he __was__ tired, __but__ he __kept__ __working__.', 'but', '(bỏ)', [], 'từ nối', 'Một câu chỉ cần một từ nối: đã có Although thì bỏ **but**.', 'Dù mệt, anh ấy vẫn làm việc tiếp.'],
  ['Because the road __was__ wet, __so__ we __drove__ __slowly__.', 'so', '(bỏ)', [], 'từ nối', 'Đã có Because thì bỏ **so**.', 'Vì đường ướt nên chúng tôi lái chậm.'],
  ['We __stayed__ at home __because__ the __heavy__ rain.', 'because', 'because of', [], 'từ nối', 'the heavy rain là cụm danh từ, không có động từ: **because of**.', 'Chúng tôi ở nhà vì mưa to.'],
  ['My bike is __newer__ than __you__, but yours __looks__ stronger.', 'you', 'yours', ['your bike'], 'đại từ', 'So sánh xe với xe: **yours** = your bike. Viết than you là so chiếc xe với người.', 'Xe đạp của tôi mới hơn của bạn nhưng xe bạn trông chắc hơn.'],
  ['You __won\'t pass__ __the__ test unless you __don\'t study__ __harder__.', "don't study", 'study', [], 'từ nối', 'unless đã mang nghĩa nếu không, nên bỏ phủ định: unless you **study** harder.', 'Bạn sẽ không qua bài kiểm tra trừ khi học chăm hơn.'],
];
const partsOf = (s: string) => [...s.matchAll(/__(.+?)__/g)].map((m) => m[1]);
const mended = ([s, bad, fix]: Wrong) => (fix === '(bỏ)' ? s.replace(` __${bad}__`, '') : s.replace(`__${bad}__`, `**${fix}**`)).replace(/__/g, '');
const findWrong = (w: Wrong): Q => q(3, `Phần gạch chân nào **sai**?\n${w[0]}`, w[1], partsOf(w[0]).filter((x) => x !== w[1]), `Lỗi về **${w[4]}**. ${w[5]}`, `Câu đúng: ${mended(w)} (${w[6]})`);
const mendOne = (w: Wrong): Q => { const gone = w[2] === '(bỏ)'; const s = w[0].replace(/__(.+?)__/g, (_, x: string) => (x === w[1] ? `__${x}__` : x)); return gone ? typed(3, `Câu sau thừa một từ. Giữ nguyên phần đầu câu, viết từ **cần bỏ** ở phần sau.\n${s.replace(/__/g, '')}`, w[1], [], `Lỗi về **${w[4]}**. ${w[5]}`, `Câu đúng: ${mended(w)} (${w[6]})`) : typed(3, `Phần gạch chân sai. Viết lại phần đó cho đúng.\n${s}`, w[2], w[3], `Lỗi về **${w[4]}**. ${w[5]}`, `Câu đúng: ${mended(w)} (${w[6]})`); };
const groupOf = (r: Rand): Ex => { const w = r.pick(WRONG); const s = w[0].replace(/__(.+?)__/g, (_, x: string) => (x === w[1] ? `__${x}__` : x)); const all: Group[] = ['hòa hợp chủ ngữ và động từ', 'thì', 'dạng động từ', 'từ loại', 'mạo từ, lượng từ', 'giới từ', 'đại từ', 'từ nối']; const close: Partial<Record<Group, Group[]>> = { 'thì': ['dạng động từ', 'hòa hợp chủ ngữ và động từ', 'từ nối'], 'dạng động từ': ['thì', 'từ loại'], 'từ nối': ['giới từ', 'đại từ', 'thì', 'dạng động từ'], 'từ loại': ['đại từ', 'dạng động từ'], 'hòa hợp chủ ngữ và động từ': ['thì', 'dạng động từ'], 'giới từ': ['từ nối'], 'đại từ': ['hòa hợp chủ ngữ và động từ', 'từ nối', 'từ loại'] }; return { ask: `Phần gạch chân sai. Lỗi thuộc nhóm nào?\n${s}`, field: opts(w[4], ...r.mix(all.filter((x) => x !== w[4] && !close[w[4]]?.includes(x)))), steps: [`${w[5]}`, `Câu đúng: ${mended(w)} (${w[6]})`] }; };

// Same meaning --------------------------------------------------------------
/** Pattern, sentence, given beginning, the right endings (the first is the model), the reason. */
type Turn = [pattern: string, from: string, start: string, ends: string[], why: string];
const P = { less: 'so sánh hơn = không bằng (not as ... as)', most: 'so sánh nhất = không ai, không gì ... hơn (No other, never)', prefer: 'like A more than B = prefer A to B', though: 'but = although, despite', cause: 'so = because, because of', unless: 'if ... not = unless', or: 'câu mệnh lệnh + or = If you don\'t', wish: 'sự thật hiện tại = wish + quá khứ', perf: 'bắt đầu ... ago = hiện tại hoàn thành + for', take: 'it takes ... to V = spend ... V-ing', say: 'lời nói trực tiếp = tường thuật', suggest: 'lời đề nghị, lời khuyên = suggest, advise', so: 'so ... that = such ... that', more: 'càng ... càng: the more ..., the more ...', wh: 'từ để hỏi + S + should = từ để hỏi + to V' };
const TURNS: Turn[] = [
  [P.less, 'Nam is taller than Minh.', 'Minh', ["isn't as tall as Nam.", "isn't so tall as Nam.", "isn't as tall as Nam is.", 'is shorter than Nam.', 'is less tall than Nam.'], 'Đổi chủ ngữ thì đổi chiều: Minh không cao bằng Nam. Giữ tall ở dạng gốc giữa **as ... as**.'],
  [P.less, 'Buses are cheaper than taxis.', 'Taxis', ["aren't as cheap as buses.", "aren't so cheap as buses.", 'are more expensive than buses.', 'are less cheap than buses.'], 'Taxi không rẻ bằng xe buýt: **not as cheap as**. Đừng viết as cheaper as.'],
  [P.less, 'This test is more difficult than the last one.', 'The last test', ["wasn't as difficult as this one.", "wasn't so difficult as this one.", "isn't as difficult as this one.", "isn't so difficult as this one.", "wasn't as difficult as this test.", "isn't as difficult as this test.", 'was easier than this one.', 'was less difficult than this one.', 'is easier than this one.', 'is less difficult than this one.', 'was easier than this test.'], 'The last test đã qua nên dùng **wasn\'t** (isn\'t cũng chấp nhận): không khó bằng bài này.'],
  [P.most, 'Lan is the most careful student in the class.', 'No other student in the class', ['is more careful than Lan.', 'is as careful as Lan.', 'is so careful as Lan.'], 'Không học sinh nào khác cẩn thận **hơn** Lan. Chủ ngữ đã có No nên động từ không phủ định nữa.'],
  [P.most, 'Mount Everest is the highest mountain in the world.', 'No other mountain in the world', ['is higher than Mount Everest.', 'is as high as Mount Everest.', 'is so high as Mount Everest.'], 'Nhất = không cái nào khác **hơn**. No other + danh từ số ít + **is**.'],
  [P.most, 'I have never read a better book than this.', 'This is', ['the best book that I have ever read.', 'the best book I have ever read.', 'the best book which I have ever read.'], 'Chưa từng đọc cuốn nào hay hơn = cuốn hay **nhất** tôi **từng** đọc. never đổi thành ever.'],
  [P.prefer, 'I like music more than sports.', 'I prefer', ['music to sports.'], 'prefer A **to** B, không dùng than.'],
  [P.prefer, 'My dad likes driving more than flying.', 'My dad prefers', ['driving to flying.', 'to drive rather than fly.', 'to drive rather than to fly.'], 'prefer **V-ing to V-ing**: hai vế cùng dạng.'],
  [P.prefer, 'She likes living in the country more than living in the city.', 'She prefers', ['living in the country to living in the city.', 'living in the country to the city.', 'to live in the country rather than in the city.', 'to live in the country rather than live in the city.'], 'Giữ nguyên hai cụm V-ing và nối bằng **to**.'],
  [P.though, 'It was raining, but we went out.', 'Although', ['it was raining, we went out.', 'it was raining, we still went out.'], 'Although đứng trước ý trái ngược; đã có Although thì **bỏ but**.'],
  [P.though, 'The exam was hard, but everyone passed it.', 'Although', ['the exam was hard, everyone passed it.', 'the exam was hard, everyone passed.'], 'Chuyển vế đứng trước but ra sau Although và **bỏ but**.'],
  [P.though, 'Although she was ill, she went to school.', 'Despite', ['being ill, she went to school.', 'her illness, she went to school.', 'her being ill, she went to school.', 'the fact that she was ill, she went to school.'], 'Sau **despite** là danh từ hoặc V-ing, không có mệnh đề: be ill thành **being ill**.'],
  [P.cause, 'She was tired, so she went home.', 'She went home', ['because she was tired.', 'since she was tired.', 'as she was tired.', 'because of her tiredness.', 'because of being tired.'], 'so đứng trước **kết quả**, because đứng trước **lí do**. Kết quả đã đưa lên đầu, phần sau là lí do.'],
  [P.cause, 'Because the road was busy, we were late.', 'The road was busy,', ['so we were late.', 'and so we were late.', 'which made us late.', 'which is why we were late.'], 'Lí do đã ở đầu câu, nối sang kết quả bằng **so**.'],
  [P.cause, 'We stayed in because it was cold.', 'Because of', ['the cold weather, we stayed in.', 'the cold, we stayed in.'], 'Sau **because of** là cụm danh từ: it was cold đổi thành **the cold weather**.'],
  [P.unless, 'If you don\'t hurry, you\'ll be late.', 'Unless', ['you hurry, you\'ll be late.', 'you hurry up, you\'ll be late.'], 'unless = if ... not nên động từ ở dạng **khẳng định**; vế sau giữ nguyên.'],
  [P.unless, 'If he doesn\'t apologise, I won\'t talk to him.', 'Unless', ['he apologises, I won\'t talk to him.', 'he apologizes, I won\'t talk to him.'], 'Bỏ doesn\'t thì động từ phải thêm **s**: he apologises. Vế won\'t talk giữ nguyên.'],
  [P.unless, 'You can\'t enter unless you have a ticket.', 'If', ['you don\'t have a ticket, you can\'t enter.', 'you haven\'t got a ticket, you can\'t enter.'], 'Đổi unless thành if thì thêm phủ định: **don\'t have**.'],
  [P.or, 'Hurry up, or you\'ll be late.', 'If you', ['don\'t hurry up, you\'ll be late.', 'don\'t hurry, you\'ll be late.'], 'or ở đây là "nếu không": làm trái lời dặn thì hậu quả xảy ra, nên vế if **phủ định**.'],
  [P.or, 'Turn the music down, or the baby will wake up.', 'If you', ['don\'t turn the music down, the baby will wake up.', 'don\'t turn down the music, the baby will wake up.'], 'Vế if phủ định: **don\'t turn** the music down. Bỏ or.'],
  [P.or, 'If you don\'t wear a coat, you will catch a cold.', 'Wear', ['a coat, or you will catch a cold.', 'a coat, or else you will catch a cold.', 'a coat; otherwise, you will catch a cold.', 'a coat, otherwise you will catch a cold.'], 'if you don\'t đổi thành câu mệnh lệnh **khẳng định**, nối bằng **or**.'],
  [P.wish, 'I don\'t have a bike.', 'I wish', ['I had a bike.', 'that I had a bike.'], 'Ước ngược với sự thật: phủ định thành khẳng định, have thành **had**.'],
  [P.wish, 'I can\'t swim.', 'I wish', ['I could swim.', 'that I could swim.', 'I knew how to swim.', 'I were able to swim.', 'I was able to swim.'], 'can\'t thành **could**: lùi về quá khứ và đổi sang khẳng định.'],
  [P.wish, 'It is a pity that my room is so small.', 'I wish', ['my room weren\'t so small.', 'my room wasn\'t so small.', 'that my room weren\'t so small.', 'that my room wasn\'t so small.', 'my room were bigger.', 'my room was bigger.', 'my room were larger.', 'my room was larger.', 'my room were not small.', 'my room was not small.'], 'Sự thật là nhỏ nên ước **không** nhỏ: **weren\'t** (hoặc wasn\'t) so small.'],
  [P.perf, 'I started learning English five years ago.', 'I have', ['learned English for five years.', 'learnt English for five years.', 'been learning English for five years.', 'studied English for five years.', 'been studying English for five years.'], 'Bắt đầu từ năm năm trước và vẫn học: have + V3 + **for** + khoảng thời gian. Bỏ ago.'],
  [P.perf, 'She last wrote to me in May.', 'She hasn\'t', ['written to me since May.'], 'Lần cuối là tháng Năm = từ đó tới nay **chưa viết**: hasn\'t written + **since** + mốc.'],
  [P.perf, 'We have lived here for ten years.', 'We started', ['living here ten years ago.', 'to live here ten years ago.'], 'for ten years đổi thành mốc bắt đầu: **ten years ago**; start + V-ing hoặc to V.'],
  [P.take, 'It takes me an hour to do my homework.', 'I spend', ['an hour doing my homework.', 'one hour doing my homework.', 'an hour on my homework.'], 'spend + thời gian + **V-ing**.'],
  [P.take, 'Mai spent two days making this dress.', 'It took', ['Mai two days to make this dress.', 'two days for Mai to make this dress.'], 'It took + người + thời gian + **to V**. Thì quá khứ: spent đổi thành took.'],
  [P.take, 'It took them three months to learn the dance.', 'They spent', ['three months learning the dance.'], 'them trở thành chủ ngữ They; spend + thời gian + **V-ing**.'],
  [P.say, '"Do you like fish?" he asked me.', 'He asked me', ['if I liked fish.', 'whether I liked fish.', 'whether or not I liked fish.', 'whether I liked fish or not.'], 'Câu hỏi có, không: thêm **if** (whether), bỏ do, đổi you thành I, lùi thì: **liked**.'],
  [P.say, '"Don\'t touch the glass," the guide told us.', 'The guide told us', ['not to touch the glass.', 'that we should not touch the glass.', 'that we must not touch the glass.'], 'Lời yêu cầu phủ định: tell + người + **not to V**.'],
  [P.say, '"I am leaving tomorrow," she said.', 'She said that', ['she was leaving the next day.', 'she was leaving the following day.', 'she was leaving the day after.', 'she would be leaving the next day.', 'she would be leaving the following day.'], 'I thành she, am leaving lùi thành **was leaving**, tomorrow thành **the next day**.'],
  [P.suggest, '"Let\'s go by bus," she said.', 'She suggested', ['going by bus.', 'that we should go by bus.', 'that we go by bus.', 'we should go by bus.', 'we go by bus.', 'that they should go by bus.', 'that they go by bus.'], 'Let\'s là lời rủ: **suggest + V-ing**. Không dùng suggest to go.'],
  [P.suggest, '"Why don\'t we plant some trees?" said Tom.', 'Tom suggested', ['planting some trees.', 'that we should plant some trees.', 'that we plant some trees.', 'we should plant some trees.', 'that they should plant some trees.', 'that they plant some trees.', 'we plant some trees.'], 'Why don\'t we ...? là lời rủ, không phải câu hỏi lí do: **suggest + V-ing**.'],
  [P.suggest, '"You should see a doctor," he said to me.', 'He advised', ['me to see a doctor.', 'that I should see a doctor.', 'that I see a doctor.', 'seeing a doctor.', 'me that I should see a doctor.'], 'Lời khuyên cho một người cụ thể: **advise + người + to V**.'],
  [P.so, 'The test was so easy that everyone passed.', 'It was such', ['an easy test that everyone passed.', 'an easy test that everyone passed it.'], 'such + **a/an** + tính từ + danh từ: thêm danh từ test và mạo từ **an** trước easy.'],
  [P.so, 'It was such a heavy box that I could not lift it.', 'The box was', ['so heavy that I could not lift it.', 'too heavy for me to lift.'], 'Danh từ đã lên làm chủ ngữ, chỉ còn tính từ: **so heavy that**.'],
  [P.so, 'They are such friendly people that everybody likes them.', 'They are so', ['friendly that everybody likes them.'], 'so + **tính từ** + that, bỏ danh từ people.'],
  [P.more, 'If you practise more, you will speak better.', 'The more', ['you practise, the better you will speak.', 'you practise, the better you speak.', 'you practice, the better you will speak.', 'you practice, the better you speak.', "you practise, the better you'll speak."], 'The + so sánh hơn đứng **đầu** mỗi vế, sau đó mới đến chủ ngữ và động từ.'],
  [P.more, 'When the city gets bigger, it becomes noisier.', 'The bigger', ['the city gets, the noisier it becomes.', 'the city is, the noisier it becomes.', 'the city becomes, the noisier it becomes.', 'the city gets, the noisier it gets.', 'the city gets, the noisier it is.'], 'Đưa bigger, noisier lên đầu hai vế, thêm **the** trước mỗi từ.'],
  [P.more, 'If you get up later, you will have less time.', 'The later', ['you get up, the less time you will have.', 'you get up, the less time you have.', "you get up, the less time you'll have."], 'less đi cùng danh từ time nên cả cụm **the less time** lên đầu vế sau.'],
  [P.wh, 'I don\'t know what I should say.', 'I don\'t know', ['what to say.'], 'Bỏ chủ ngữ và should, thay bằng **to V** ngay sau từ để hỏi.'],
  [P.wh, 'Can you tell me how I can get to the station?', 'Can you tell me', ['how to get to the station?', 'how to go to the station?', 'the way to the station?', 'the way to get to the station?'], 'how + I can get = **how to get**.'],
  [P.wh, 'She can\'t decide which dress she should wear.', 'She can\'t decide', ['which dress to wear.'], 'Giữ cả cụm which dress rồi thêm **to wear**.'],
];
const retell = (r: Rand): Ex => { const [p, from, start, ends, why] = r.pick(TURNS); const full = (e: string) => `${start} ${e}`; return { ask: `Viết lại câu, giữ nguyên nghĩa. Bắt đầu bằng **${start}**\n${from}`, field: { k: 'blanks', items: [{ answer: full(ends[0]), type: 'text', accept: figures([...ends.map(full), ...ends]).slice(1) }] }, steps: [`Mẫu cần dùng: **${p}**.`, why, `${from} = **${full(ends[0])}**`] }; };
const pattern = (r: Rand): Ex => { const t = r.pick(TURNS); return { ask: `Muốn viết lại câu sau bắt đầu bằng **${t[2]}**, em dùng cặp mẫu nào?\n${t[1]}`, field: opts(t[0], ...r.mix(Object.values(P).filter((x) => x !== t[0]))), steps: [`Cặp mẫu: **${t[0]}**.`, t[4], `Câu viết lại: ${t[2]} ${t[3][0]}`] }; };

// Joining -------------------------------------------------------------------
const join = (two: string, by: string, a: string, also: string[], rel: string, why: string): Q => typed(4, `Nối hai câu thành một, dùng **${by}**.\n${two}`, a, also, `Quan hệ giữa hai ý: **${rel}**.`, why, `Câu mẫu: ${a}`);
const cue = (bits: string, a: string, also: string[], ...why: string[]): Q => typed(3, `Viết câu hoàn chỉnh từ gợi ý, thêm hoặc đổi dạng từ khi cần.\n${bits}`, a, also, ...why, `Câu mẫu: ${a}`);
const box2 = (x: number, y: number, a: string, b: string, c: string) => rect(x, y, 150, 50, `l${c} f0`, 7) + text([x + 75, y + 21], a, { size: 15, cls: `t${c}` }) + text([x + 75, y + 41], b, { size: 14 });
const links = svg(500, 224, 'Sơ đồ quan hệ giữa hai ý: lí do, kết quả, nhượng bộ, thời gian, điều kiện, bổ nghĩa danh từ, mỗi quan hệ có từ nối riêng',
  rect(190, 88, 120, 48, 'l1 fs', 24), text([250, 118], 'ý 1 + ý 2', { size: 17 }), ...([[6, 8, 'lí do', 'because, because of', '2'], [175, 8, 'kết quả', 'so, so ... that', '3'], [344, 8, 'trái ngược', 'although, despite', '5'], [6, 166, 'thời gian', 'when, while, after', '4'], [175, 166, 'điều kiện', 'if, unless', '6'], [344, 166, 'tả danh từ', 'who, which, whose', '7']] as [number, number, string, string, string][]).flatMap(([x, y, a, b, c]) => { const up = y < 100; const px = x + 75; return [seg([250 + (px - 250) * 0.22, up ? 88 : 136], [px, up ? 60 : 164], `l${c}`), box2(x, y, a, b, c)]; }));

// Signs ---------------------------------------------------------------------
const board = (c: string, alt: string, ...lines: string[]) => svg(300, 26 + lines.length * 30, `Biển chữ: ${alt}`, rect(4, 4, 292, 18 + lines.length * 30, `l${c} f0 thick`, 8), ...lines.map((t, i) => text([150, 36 + i * 30], t, { size: i ? 17 : 20, cls: i ? 't1' : `t${c}` })));
const ban = (alt: string, ...inside: string[]) => svg(170, 150, alt, circ([85, 75], 64, 'l3 f0 thick'), ...inside, path('M40 30L130 120', 'l3 thick'));
const SIGNS = {
  grass: board('4', 'Please keep off the grass', 'PLEASE KEEP', 'OFF THE GRASS'), lift: board('3', 'Out of order. Please use the stairs', 'OUT OF ORDER', 'Please use the stairs.'), staff: board('3', 'Staff only beyond this point', 'STAFF ONLY', 'beyond this point'), paint: board('5', 'Wet paint', 'WET PAINT'), adult: board('2', 'Children under 12 must be with an adult', 'CHILDREN UNDER 12', 'must be with an adult'), sale: board('3', 'Buy two, get one free. This weekend only', 'BUY TWO, GET ONE FREE', 'This weekend only'), exam: board('6', 'Silence please. Exam in progress', 'SILENCE, PLEASE', 'Exam in progress'), mind: board('5', 'Mind your head', 'MIND YOUR HEAD'),
  swim: ban('Biển tròn gạch chéo, bên trong là người đang bơi trên sóng', circ([104, 58], 8, 'l1 f1'), path('M52 76L74 58L94 72', 'l1 thick'), path('M38 84q12 -9 24 0t24 0t24 0t24 0M42 98q11 -9 22 0t22 0t22 0t20 0', 'l2 thick')), phone: ban('Biển tròn gạch chéo, bên trong là điện thoại', rect(64, 34, 42, 82, 'l1 f0 thick', 7), path('M78 42H92', 'l1'), circ([85, 106], 4, 'l1')), dog: ban('Biển tròn gạch chéo, bên trong là con chó', path('M44 48L56 60H94L102 44L110 51L124 57V65L108 70V102H99V80H67V102H58V72Z', 'l1 f1')),
  slip: svg(170, 150, 'Biển tam giác vàng, bên trong là người trượt chân', path('M85 10L162 140H8Z', 'l5 p5 thick'), circ([72, 62], 8, 'l1 f1'), path('M76 72L88 96L70 108M88 96L112 104M78 78L100 72M78 78L62 88', 'l1 thick'), path('M50 126q10 -7 20 0t20 0t20 0', 'l1')),
};
const note = (head: string, body: string) => `**${head}**\n${body}`;
const NOTES = {
  library: note('SCHOOL LIBRARY', 'Please return your books by Friday 29 May. After that, you have to pay 2,000 dong a day for each book. The library closes for the summer on 5 June.'),
  cat: note('LOST CAT', 'Our cat Mun has been missing since Tuesday. He is black with one white foot. He is shy, so please do not try to catch him. Just call Ms Dao on the number below and tell her where he is.'),
  train: note('PASSENGERS TO HAI PHONG', 'Because of repairs to the line, the 8:15 train will leave from Platform 4, not Platform 2. It will stop at Hai Duong only. You do not have to change your tickets.'),
  trip: note('From: Mr Long. To: Class 9A', 'Our trip to the museum is now on Thursday, not Wednesday, because the museum closes on Wednesdays. Meet at the gate at 7 a.m. Bring lunch, but do not bring drinks. The museum gives us free water.'),
};
const ENTRY = {
  advice: '**advice** /ədˈvaɪs/ noun [U]\nan opinion that you give sb about what they should do: She gave me some good advice.\n• **a piece of advice**: one thing that sb advises you to do\n• **take / follow sb\'s advice**: do what sb advises you to do\n• **advice on / about sth**: advice on how to study',
  waste: '**waste** /weɪst/\nnoun 1 [U] the bad use of sth useful, such as time or money: It is a waste of time.\n2 [U] things that people throw away: kitchen waste\n• **go to waste**: if sth goes to waste, nobody uses it\nverb [T] **waste sth (on sth / doing sth)**: to use too much of sth or use it badly: Don\'t waste your money on that game.',
  apology: '**apologise** /əˈpɒlədʒaɪz/ verb [I]\n**apologise (to sb) (for sth / doing sth)**: to say that you are sorry: I apologised to her for my mistake.\n**apology** /əˈpɒlədʒi/ noun [C, U] (plural **apologies**)\n• **accept sb\'s apology**: agree to forgive sb\n• **owe sb an apology**: to need to say sorry to sb',
  success: '**succeed** /səkˈsiːd/ verb [I] **succeed (in sth / in doing sth)**: to do what you tried to do\n**success** /səkˈses/ noun\n1 [U] the fact that you have done what you wanted: Hard work is the key to success.\n2 [C] a thing that is very popular or goes very well: The concert was a great success.\n**successful** /səkˈsesfl/ adj.',
};

// Texts ---------------------------------------------------------------------
const filled = (head: string, body: string) => `**${head}**\n${body.replace(/\((\d)\)/g, `(**$1**) ${GAP}`)}`;
const hole = (lv: Level, n: number, right: string, wrong: string[], ...steps: Rich[]): Q => q(lv, `Chọn từ điền vào chỗ trống (**${n}**).`, right, wrong, ...steps);
const CLOZE = {
  club: filled('THE GREEN CLUB', 'We are (1) for new members! We meet (2) Saturday mornings to clean the park and plant trees. You do not need any experience, (3) you must be at least 12 years old. If you want to join, please (4) in the form at the library before 30 October.'),
  pool: filled('SUNNY POOL', 'The pool closes for (1) from 3 to 10 June. We are sorry (2) this. Members (3) have monthly cards can swim at Hoa Binh School during that week (4) free. Please show your card at the gate.'),
  mail: filled('To: Mai', 'Hi Mai,\nI (1) your message this morning. Thank you for (2) me to your birthday party! I would love to come, but on Sunday afternoon I have to (3) care of my little brother. Can I come a (4) later, at about seven?\nSee you,\nChi'),
  lib: filled('A new life for an old library', 'Ten years ago, few people visited the small library in our town. It was dark, and (1) of the books were very old. Then Ms Thu became the librarian. She painted the walls, (2) a children\'s corner and invited writers to talk about (3) work. Now the library, (4) opens every day of the week, is full of people. Some come to read, while (5) come to use the computers. Ms Thu says that a library is not only a place for books (6) also a place for friends.'),
  sleep: filled('Time for bed', 'Many teenagers do not get enough sleep. They go to bed late (1) they have too much homework or spend hours on their phones. (2), they feel tired at school and find (3) hard to remember the lessons. Doctors advise teenagers (4) for eight to ten hours a night. You should turn off your phone an hour (5) you go to bed. It is also a good idea to read a book (6) of watching videos.'),
  fans: filled('The fan village', 'My aunt lives in a village which is (1) for its paper fans. (2) the work is hard, the villagers enjoy it. Each fan (3) about two hours to make. In the past, they (4) sell the fans only at the local market. Nowadays, customers from other countries (5) them online, and the village is busier than ever. My aunt teaches the craft to children every summer. She hopes that the young (6) will keep it alive.'),
};
const holes = (head: string, body: string) => `**${head}**\n${body.replace(/\((\d)\)/g, `(**$1**) ${GAP}${GAP}`)}`;
const bike = holes('My ride to school', 'I started cycling to school last September. (1) The road was busy, and I was afraid of the big lorries. My dad rode with me for the first week and showed me another way along the river. (2) Now the ride is my favourite part of the day. Cycling is good for my health, too. (3) These days, I hardly ever get ill. Of course, there are some problems. (4) On those days, I put on my raincoat and leave home ten minutes earlier.');
const BIKE = ['At first, it was not easy.', 'It took longer, but it was much safer.', 'I used to catch a cold every winter.', 'Sometimes it rains heavily in the morning.'];
const radio = holes('On air', 'Our school has its own radio station. (1) They choose the songs, write the news and speak on air every Tuesday. I joined the team last year. (2) My hands were shaking, and I read the weather report much too fast. After the show, the older members did not laugh at me. (3) "Breathe slowly and imagine one friend in front of you," they said. It worked well. (4) I can now speak in front of the whole school without any notes.');
const RADIO = ['Six students run it without any help from teachers.', 'My first day was terrible.', 'Instead, they gave me some useful tips.', 'The radio has also made me more confident.'];
const gapLine = (n: number, all: string[], ...steps: Rich[]): Q => q(4, `Chọn câu điền vào chỗ trống (**${n}**) để đoạn văn mạch lạc.`, all[n - 1], all.filter((_, i) => i !== n - 1), ...steps);

const repair = `**The Repair Café**
[1] Every Sunday morning, a small café in Da Nang fills with broken things. People bring old fans, torn jackets and toys that no longer move. At the Repair Café, nobody throws anything away. Volunteers help visitors to mend their things for free.
[2] Mr Hung, a retired electrician, started the café in 2021. He was walking past a rubbish bin when he saw a good radio inside. He took it home, changed one wire, and it worked again. "People are not lazy," he says. "They just don't know how to mend things." So he found four friends with different skills and opened the café.
[3] The volunteers have one important rule: they never work alone. Visitors have to sit beside them, watch and use the tools themselves. Last month, a ten-year-old girl learned to sew a button on her school shirt. Her mother, who could not sew either, learned with her.
[4] The café has now saved more than two thousand things from the bin. It has also brought neighbours together. While they are waiting, people drink tea and share stories. Some visitors come back with nothing to mend. They only want to see the friends they have made there.`;
const water = `**Goodbye, plastic bottles**
[1] Two years ago, students at Hoa Sen School bought about three hundred plastic bottles of water every day. Most of them ended up in the bin, and some fell into the lake behind the school.
[2] An, who was in Grade 8, decided to do something about it. She counted the bottles for a week and drew a big chart. Then she showed it to the headteacher and asked him to buy three water machines. He liked the idea, but the school did not have enough money. So An and her friends started a club and sold homemade cakes at the weekend. It took them four months to earn the money for the first machine.
[3] At the beginning, not everyone was happy. Some students said that carrying a bottle from home was boring. The club invited everyone to paint their own bottles, and the most beautiful ones won prizes. After that, bringing a bottle became cool.
[4] Today, the school has all three machines, and students buy fewer than twenty plastic bottles a day. The lake is cleaner, and families save money. An now studies at a different school. Last week, she sent the club a photo of the first water machine there.`;
const bees = `**The dance of the bees**
[1] When a honey bee finds a field full of flowers, she does not keep it secret. She flies home and tells the other bees. However, bees cannot speak, so how do they do it? The answer is surprising: they dance.
[2] The scientist Karl von Frisch, who was born in Austria, studied bees for many years. He noticed that a bee with good news walks in a straight line, shakes her body from side to side, and then turns back to the start. She repeats this many times. The direction of the line tells the others which way to fly. The longer she shakes, the farther away the flowers are. In 1973, he won a Nobel Prize for his work.
[3] This dance saves the bees a lot of time and energy. In summer, a worker bee lives for only about six weeks, and she makes less than a teaspoon of honey in her whole life.
[4] Farmers need bees, too. Bees carry pollen from flower to flower, and this helps many plants to produce fruit. So when you see a bee in your garden, leave her alone. She may be on her way to a dance.`;
const granny = `**Grandma goes online**
[1] When my grandmother turned seventy-five, my uncle gave her a smartphone. She thanked him politely and put it in a drawer. "I have lived without one for all these years," she told me later.
[2] Then my cousin Vy moved to Canada to study. At first, Grandma waited for her letters, which took three weeks to arrive. One evening, I found Grandma at the kitchen table with the phone in front of her. "Show me how to see Vy's face," she said.
[3] It was not easy. She pressed the wrong buttons and once called a taxi driver by mistake. They talked for ten minutes about the weather! However, she was **persistent**. Every night after dinner, she practised, and she wrote each step in a small notebook. Within a month, she could make video calls without my help.
[4] Now she knows more about Canadian snow than anyone in our street. She also has a cooking channel with four hundred followers. Last Sunday, my uncle bought the same phone. He could not find the camera, so he went to **the expert in the family**. She smiled, opened her old notebook and moved her chair closer to his.`;
const seeds = `**A bank inside a mountain**
[1] On a cold island in the far north of Norway, there is a strange door in a mountain. Behind it, a long tunnel leads to three big rooms. There is no gold inside, but many scientists say that the rooms hold a real treasure: seeds.
[2] The Svalbard Global Seed Vault opened in 2008. Countries send seeds of rice, wheat, beans and other plants there, and the vault keeps them at minus 18 degrees Celsius. In such cold air, seeds can stay alive for a very long time.
[3] Why do we need it? Wars, floods and plant diseases can **wipe out** a crop in a short time, and then nobody can grow it again. If a country loses its seeds, it can ask for its own seeds back. This has already happened. In 2015, scientists who had to leave their seed bank in Syria because of the war took some of their seeds out of Svalbard. They planted them in two other countries, and in 2017 they returned new seeds to the mountain.
[4] The vault does not sell seeds, and tourists cannot walk in. It only **looks after** the seeds, like a quiet bank which nobody hopes to use.`;
const jobs = `**Should teenagers have part-time jobs?**
[1] We asked two Grade 9 students this question.
[2] Khoa helps at his aunt's bakery every Saturday morning. "I have to get up at five, and that was **tough** at first," he says. "But I have learned to talk to strangers and to count money quickly. I used to spend my pocket money without thinking. Now I know how many hours of work are in a pair of shoes, so I think twice before I buy anything." His marks have not changed, because he never works on school days.
[3] Ngoc has a different view. "Last summer, I sold drinks at a football ground," she says. "The money was good, but I was often too **worn out** to read in the evening. When school started, I stopped. We have the rest of our lives to work. Right now, our job is to learn." However, she thinks that everyone should help at home.
[4] Perhaps both of them are right. A few hours a week can teach teenagers a lot, but only if the work is safe and there is still time for study, sleep and friends.`;
const bus = `**The library on wheels**
[1] For six years, a yellow bus has travelled through the mountain villages of our province. It has no seats for passengers. Inside, there are shelves with over two thousand books. The driver, Mr Sang, is also the librarian.
[2] Mr Sang used to drive tourists to the beach. One day, his bus broke down near a small school. While he was waiting for help, he read a story to some children. They listened quietly and asked him to read it again. He learned that the school had only twenty books. That night, he could not sleep.
[3] He sold his new motorbike to buy the first books. His wife painted his old bus, and his friends took out the seats and made the shelves. Now he visits one village a day and comes back to each village after two weeks. Children can borrow three books at a time. They do not have to pay, but they have to tell him what they liked about each story.
[4] Not everything is easy. In the rainy season, the roads are so muddy that the bus often gets stuck. However, the villagers always come out to push it. "They don't want to wait another two weeks for the next story," he laughs.`;
const phones = `**A week without phones**
[1] Last March, our class tried an experiment: one week without phones at school. On Monday morning, our teacher, Ms Lien, put thirty phones in a box and locked it until the last lesson. She did the same thing every day that week.
[2] The first day was **awful**. I kept putting my hand in my empty pocket. By Wednesday, however, things started to change. At lunch, people talked instead of looking at screens. Duy, who sits behind me, told such funny stories that I nearly fell off my chair. I have known him for three years, but I never knew that about him.
[3] There were problems, too. One day I missed my dance class because nobody could text me about the new time. So phones are not bad things. They become a problem only when we cannot stop using them.
[4] On Friday afternoon, some of my classmates turned on their phones at once. I waited until after dinner. Our class has voted to do it again, but for one day each month. I have already chosen what to do on the first one: I am going to learn chess with Duy.`;
/** The time plan of a test: parts as [minutes, label, colour]. */
const plan = (y: number, head: string, total: number, parts: [number, string, string][]) => { let x = 10; return [text([10, y], head, { size: 15, at: 'start' }), ...parts.flatMap(([m, t, c]) => { const w = (m / total) * 480; const at = x; x += w; return [rect(at, y + 10, w, 34, `l${c} p${c}`), text([at + w / 2, y + 32], `${m}'`, { size: 15, cls: `t${c}` }), text([at + w / 2, y + 62], t, { size: 13 })]; })]; };
const clockPlan = svg(500, 190, 'Hai cách chia thời gian: đề 60 phút gồm 20 phút câu ngắn, 15 phút viết và sắp xếp, 17 phút đọc, 8 phút soát; đề 90 phút gồm 20, 25, 30 và 15 phút', ...plan(20, 'Đề 40 câu, 60 phút', 60, [[20, 'câu ngắn', '2'], [15, 'viết, sắp xếp', '5'], [17, 'đọc, điền từ', '4'], [8, 'soát', '3']]), ...plan(114, 'Đề 40 câu, 90 phút', 90, [[20, 'câu ngắn', '2'], [25, 'dạng từ, viết', '5'], [30, 'đọc, điền từ', '4'], [15, 'soát', '3']]));
/** A hand-written question inside a generator: without its level. */
const plainQ = ({ lv: _, ...e }: Q): Ex => e;

export default {
  id: 'A9.13', name: 'Ôn thi vào lớp 10', lessons: [
    {
      id: 'A9.13.01', title: 'Phát âm: tìm từ có phần gạch chân đọc khác', use: 'Làm chắc các câu phát âm trong đề: đuôi -s, -ed và chữ nhiều cách đọc.', need: ['A6.2.02', 'A7.3.02'],
      core: [
        '**Cách làm:** viết phiên âm của từng từ rồi mới loại. Chữ giống nhau chưa chắc đọc giống nhau.',
        { table: [['đuôi', 'đọc là', 'khi âm cuối là', 'ví dụ'], ['-s, -es', '/s/', '/p, t, k, f, θ/', 'maps, laughs'], ['', '/ɪz/', 'âm xì /s, z, ʃ, tʃ, ʒ, dʒ/', 'boxes, pages'], ['', '/z/', 'các âm còn lại', 'bags, goes'], ['-ed', '/ɪd/', '/t/, /d/', 'wanted, needed'], ['', '/t/', '/p, k, f, s, ʃ, tʃ, θ/', 'looked, laughed'], ['', '/d/', 'các âm còn lại', 'played, lived']] },
        { table: [['chữ', 'các cách đọc hay thi'], ['ea', '/iː/ team, /e/ bread, /eɪ/ great'], ['oo', '/uː/ food, /ʊ/ book, /ʌ/ blood'], ['ch', '/tʃ/ chair, /k/ school, /ʃ/ machine'], ['th', '/θ/ think, /ð/ mother'], ['ow', '/əʊ/ slow, /aʊ/ town'], ['h', '/h/ hotel, câm trong hour, honest']] },
      ],
      why: ['Hai âm /t/, /d/ hoặc hai âm xì đứng liền nhau thì không tách ra được, nên phải chen thêm /ɪ/: want**ed** /ˈwɒntɪd/, box**es** /ˈbɒksɪz/.', 'Ở các từ khác, đuôi bắt chước âm đứng trước: âm trước không rung cổ họng thì đuôi là /s/, /t/; âm trước có rung thì đuôi là /z/, /d/.'],
      example: { ask: 'Từ nào có phần gạch chân đọc khác: look__ed__, laugh__ed__, play__ed__, watch__ed__?', steps: ['Viết phiên âm: /lʊkt/, /lɑːft/, /pleɪd/, /wɒtʃt/.', 'look kết thúc bằng /k/, laugh bằng /f/ (chữ gh), watch bằng /tʃ/: đều không rung nên -ed đọc /t/.', 'play kết thúc bằng nguyên âm, có rung nên -ed đọc /d/. Chọn **played**.'] },
      mistakes: ['Chỉ nhìn chữ: laugh có chữ gh nhưng âm cuối là /f/, nên laughs đọc /s/, laughed đọc /t/.', 'Thấy -es là đọc /ɪz/. Trong goes, tomatoes, cities, đuôi chỉ đọc /z/.', 'Quên âm câm: hour, honest không đọc h.'],
      trick: [{ name: 'Tìm từ dễ nhất trước', body: 'Câu -ed: tìm từ tận cùng âm /t/, /d/ trước. Câu -s: tìm từ tận cùng âm xì trước. Nếu chỉ có một từ như vậy, đó là đáp án.', because: 'Cách đọc /ɪd/, /ɪz/ nghe khác hẳn vì thêm một âm tiết, nên nhận ra nhanh nhất.', when: 'Dùng cho câu phát âm đuôi -ed, -s. Xét âm chứ không xét chữ. Tính từ wicked, naked đọc /ɪd/ dù trái quy tắc.' }],
      kinds: [
        { id: 'A9.13.01a', name: 'Đuôi -s, -es', lv: [1, 2], gen: ending(ES) },
        { id: 'A9.13.01b', name: 'Đuôi -ed', lv: [1, 2], gen: ending(ED) },
        { id: 'A9.13.01c', name: 'Một chữ, nhiều cách đọc', lv: [2, 3], gen: letters },
        { id: 'A9.13.01d', name: 'Nghe chọn từ', lv: [2], gen: hear },
        { id: 'A9.13.01e', name: 'Từ dễ đánh lừa', lv: [3], bank: [
          many(3, 'Chọn tất cả các từ có chữ **ch** đọc là /k/.', ['stoma__ch__', '__ch__emistry', 's__ch__olar'], ['ma__ch__ine', 'bea__ch__', '__ch__ef'], 'stomach /ˈstʌmək/, chemistry /ˈkemɪstri/, scholar /ˈskɒlə/ có ch đọc /k/.', 'machine /məˈʃiːn/, chef /ʃef/ đọc /ʃ/; beach /biːtʃ/ đọc /tʃ/.'),
          many(3, 'Chọn tất cả các từ có **phụ âm câm**.', ['castle', 'knife', 'honest', 'climb'], ['customer', 'basket', 'winter'], 'castle /ˈkɑːsl/ câm t; knife /naɪf/ câm k; honest /ˈɒnɪst/ câm h; climb /klaɪm/ câm b.', 'customer /ˈkʌstəmə/ đọc rõ t; basket /ˈbɑːskɪt/, winter /ˈwɪntə/ cũng đọc đủ mọi phụ âm.'),
          tf(3, 'Các câu sau đúng hay sai?', [['Đuôi -ed trong laughed và washed đọc giống nhau.', true, 'laughed /lɑːft/, washed /wɒʃt/: cùng là /t/.'], ['Đuôi -es trong goes đọc là /ɪz/.', false, 'goes /ɡəʊz/: âm trước là nguyên âm nên đọc /z/.'], ['Chữ s trong sugar đọc là /ʃ/.', true, 'sugar /ˈʃʊɡə/, giống sure.'], ['blood và food có chữ oo đọc giống nhau.', false, 'blood /blʌd/, food /fuːd/.']], 'Xét âm trong phiên âm, không xét mặt chữ.'),
          tf(3, 'Các câu sau đúng hay sai?', [['clothes có đuôi đọc là /ɪz/.', false, 'clothes /kləʊðz/: chỉ một âm tiết, đuôi đọc /z/.'], ['health và healthy có th đọc giống nhau.', true, '/helθ/ và /ˈhelθi/: đều là /θ/.'], ['weather và healthy có ea đọc giống nhau.', true, '/ˈweðə/ và /ˈhelθi/: ea đều đọc /e/.'], ['stopped và needed có số âm tiết bằng nhau.', false, 'stopped /stɒpt/ một âm tiết, needed /ˈniːdɪd/ hai âm tiết.']], 'th trong weather và healthy lại khác nhau: /ð/ và /θ/. Đề hỏi phần nào thì xét đúng phần đó.'),
          q(3, 'Chọn từ có phần gạch chân **đọc khác** các từ còn lại.', 'wick__ed__', ['help__ed__', 'miss__ed__', 'danc__ed__'], 'wicked /ˈwɪkɪd/ (độc ác) là **tính từ** nên đuôi đọc /ɪd/ dù đứng sau /k/.', 'helped /helpt/, missed /mɪst/, danced /dɑːnst/ đọc /t/.'),
          q(3, 'Chọn từ có phần gạch chân **đọc khác** các từ còn lại.', '__s__ure', ['__s__ing', '__s__ummer', '__s__ister'], 'sure /ʃʊə/ hoặc /ʃɔː/: chữ s đọc /ʃ/.', 'sing, summer, sister bắt đầu bằng /s/.'),
          q(3, 'Chọn từ có phần gạch chân **đọc khác** các từ còn lại.', 'hou__ses__', ['pla__ces__', 'noti__ces__', 'dan__ces__'], 'houses /ˈhaʊzɪz/: ở số nhiều, chữ s thứ nhất chuyển thành /z/, cả phần gạch chân đọc /zɪz/.', 'places /ˈpleɪsɪz/, notices /ˈnəʊtɪsɪz/, dances /ˈdɑːnsɪz/ đọc /sɪz/.'),
          pairs(3, 'Ghép mỗi từ với âm của chữ **u** trong từ đó.', [['b__u__sy', '/ɪ/'], ['p__u__t', '/ʊ/'], ['h__u__ngry', '/ʌ/'], ['m__u__sic', '/juː/']], 'busy /ˈbɪzi/, put /pʊt/, hungry /ˈhʌŋɡri/, music /ˈmjuːzɪk/.', 'busy là từ hay thi vì chữ u đọc như i ngắn.'),
        ] },
      ],
    },
    {
      id: 'A9.13.02', title: 'Trọng âm: tìm từ có trọng âm khác', use: 'Nhìn từ loại và đuôi để biết nhấn vào đâu, nhớ riêng các ngoại lệ.', need: ['A8.9.02', 'A8.10.02', 'A9.8.02', 'A9.9.02'],
      core: [
        '**Từ hai âm tiết: xét từ loại.** Danh từ, tính từ thường nhấn âm một (**TEA**cher, **HA**ppy). Động từ thường nhấn âm hai (de**CIDE**, re**LAX**).',
        '**Từ dài: xét đuôi.**',
        { table: [['đuôi', 'nhấn ở đâu', 'ví dụ'], ['-ion, -ity, -ic, -ious', 'ngay trước đuôi', 'pol**LU**tion, a**BI**lity, ro**MAN**tic'], ['-ese, -ee, -eer', 'vào chính đuôi', 'Japa**NESE**, refu**GEE**, volun**TEER**'], ['-al, -ful, -ness, -ly', 'giữ như từ gốc', '**MU**sical, **BEAU**tiful'], ['-ous', 'thường giữ như từ gốc', '**DAN**gerous']] },
        '**Ngoại lệ hay thi:** ho**TEL**, ma**CHINE**, po**LICE**, ad**VICE**, po**LITE** nhấn âm hai; động từ **VI**sit, **O**pen, **LIS**ten, **AN**swer nhấn âm một; **TE**levision, **PO**litics.',
      ],
      why: ['Nhiều động từ hai âm tiết có phần đầu là tiền tố nhẹ (de-, re-, in-, pre-), nghĩa chính nằm ở phần sau nên phần sau được nhấn.', 'Động từ có âm cuối ngắn và nhẹ như -it, -en, -er, -ow (visit, open, answer, follow) không giữ được trọng âm ở cuối, nên nhấn âm một.'],
      example: { ask: 'Từ nào có trọng âm khác: explain, arrive, answer, protect?', steps: ['Cả bốn là động từ hai âm tiết, thường nhấn âm hai: explain /ɪkˈspleɪn/, arrive /əˈraɪv/, protect /prəˈtekt/.', 'answer có đuôi -er nhẹ: /ˈɑːnsə/, nhấn âm một. Chọn **answer**.'] },
      mistakes: ['Coi "danh từ nhấn âm một, động từ nhấn âm hai" là luôn đúng. Đó chỉ là xu hướng: hotel, visit đi ngược lại.', 'Nhấn theo từ gốc khi có đuôi -ic, -ity: **SCI**ence nhưng scien**TI**fic.', 'Áp quy tắc cho ngoại lệ: television, politics nhấn âm một.'],
      trick: [{ name: 'Nhìn đuôi trước, từ loại sau', body: 'Khoanh đuôi của các từ dài. Ba từ cùng một kiểu đuôi thì từ khác kiểu thường là đáp án, kiểm lại bằng phiên âm.', because: 'Các đuôi -ion, -ity, -ic, -ese, -ee quyết định chỗ nhấn, bất kể từ gốc.', when: 'Dùng cho từ từ ba âm tiết trở lên. Không tính television, politics, Arabic, committee, coffee.' }],
      kinds: [
        { id: 'A9.13.02a', name: 'Từ này nhấn âm thứ mấy?', lv: [1], gen: stressOf },
        { id: 'A9.13.02b', name: 'Chọn từ có trọng âm khác', lv: [2, 3], gen: oddStress },
        { id: 'A9.13.02c', name: 'Xếp từ theo trọng âm', lv: [2], gen: sortStress },
        { id: 'A9.13.02d', name: 'Quy tắc và ngoại lệ', lv: [3], bank: [
          many(3, 'Chọn tất cả các **danh từ** nhấn âm thứ hai.', ['machine', 'event', 'mistake', 'hotel'], ['village', 'picture'], 'machine /məˈʃiːn/, event /ɪˈvent/, mistake /mɪˈsteɪk/, hotel /həʊˈtel/ là ngoại lệ của danh từ hai âm tiết.', 'village /ˈvɪlɪdʒ/, picture /ˈpɪktʃə/ theo quy tắc chung, nhấn âm một.'),
          many(3, 'Chọn tất cả các **động từ** nhấn âm thứ nhất.', ['offer', 'happen', 'follow'], ['invite', 'forget', 'explain'], 'offer /ˈɒfə/, happen /ˈhæpən/, follow /ˈfɒləʊ/ có âm cuối nhẹ.', 'invite /ɪnˈvaɪt/, forget /fəˈɡet/, explain /ɪkˈspleɪn/ nhấn âm hai.'),
          tf(3, 'Các câu sau đúng hay sai?', [['history và historic nhấn cùng một âm.', false, '/ˈhɪstri/ nhấn âm một; /hɪˈstɒrɪk/ nhấn ngay trước -ic.'], ['tradition và traditional nhấn cùng một âm.', true, 'Đều nhấn âm hai: -al không làm đổi trọng âm.'], ['employ và employer nhấn cùng một âm.', true, '/ɪmˈplɔɪ/, /ɪmˈplɔɪə/: đuôi -er chỉ người không kéo trọng âm.'], ['Japan và Japanese nhấn cùng một âm.', false, '/dʒəˈpæn/ nhấn âm hai; /ˌdʒæpəˈniːz/ nhấn vào -ese.']], 'Chia đuôi thành ba nhóm: kéo trọng âm về trước đuôi, kéo vào đuôi, không làm đổi.'),
          tf(3, 'Từ **record** viết giống nhau khi là danh từ và động từ. Các câu sau đúng hay sai?', [['Danh từ record (kỉ lục) nhấn âm một.', true, '/ˈrekɔːd/.'], ['Động từ record (ghi âm) nhấn âm hai.', true, '/rɪˈkɔːd/.'], ['Trong "She broke the record", record nhấn âm hai.', false, 'Sau the là danh từ: nhấn âm một.'], ['Trong "We will record a song", record nhấn âm hai.', true, 'Sau will là động từ: nhấn âm hai.']], 'present, increase, export cũng đổi trọng âm theo từ loại như vậy.'),
          q(3, 'Chọn từ có **trọng âm chính** ở vị trí khác ba từ còn lại.', 'engineer', ['dangerous', 'hospital', 'interview'], 'engineer /ˌendʒɪˈnɪə/ nhấn vào đuôi -eer, âm ba.', 'dangerous /ˈdeɪndʒərəs/, hospital /ˈhɒspɪtl/, interview /ˈɪntəvjuː/ nhấn âm một.'),
          q(3, 'Chọn từ có **trọng âm chính** ở vị trí khác ba từ còn lại.', 'environment', ['population', 'electricity', 'economic'], 'environment /ɪnˈvaɪrənmənt/ nhấn âm hai: đuôi -ment không đổi trọng âm.', 'population /ˌpɒpjuˈleɪʃn/, electricity /ɪˌlekˈtrɪsəti/, economic /ˌiːkəˈnɒmɪk/ nhấn âm ba, ngay trước đuôi.'),
          q(3, 'Câu nào có từ in đậm nhấn âm thứ **hai**?', 'We want to **increase** the number of trees.', ['There was an **increase** in prices.', 'She gave me a **present** on my birthday.', 'He holds the world **record** for the long jump.'], 'Trong câu đúng, increase đứng sau to nên là **động từ**: /ɪnˈkriːs/.', 'Ba từ còn lại đứng sau an, a, the world nên là danh từ, nhấn âm một.'),
          pairs(3, 'Ghép mỗi nhóm đuôi với cách nhấn.', [['-tion, -ity, -ic', 'nhấn âm ngay trước đuôi'], ['-ese, -ee, -eer', 'nhấn vào chính đuôi'], ['-ful, -ness, -ly', 'giữ trọng âm của từ gốc']], 'information, ability, scientific: trước đuôi. Vietnamese, refugee, volunteer: vào đuôi.', 'careful, kindness, happily: như care, kind, happy.'),
        ] },
      ],
    },
    {
      id: 'A9.13.03', title: 'Từ vựng, giới từ và cụm động từ', use: 'Chọn đúng từ nhờ các từ đứng hai bên chỗ trống.', need: ['A9.1.04', 'A9.2.04'],
      core: [
        '**Ba bước:** đọc cả câu để hiểu ý; tìm từ báo hiệu ở hai bên chỗ trống; tự đoán từ rồi mới nhìn đáp án.',
        { table: [['động từ', 'hay đi với'], ['do', 'homework, housework, exercise, your best'], ['make', 'a decision, friends, a mistake, progress, a cake'], ['take', 'a photo, part in, care of, a break'], ['have', 'fun, a party, a look, a conversation'], ['pay', 'attention, a visit, in cash']] },
        { table: [['giới từ', 'tính từ, động từ đi trước'], ['of', 'afraid, proud, full, fond, tired'], ['in', 'interested, take part, arrive (thành phố, nước)'], ['at', 'good, bad, surprised, arrive (nơi nhỏ)'], ['for', 'famous, late, responsible, wait'], ['to', 'similar, belong, listen, look forward'], ['on', 'keen, depend, on foot']] },
        'Gặp câu đồng nghĩa, trái nghĩa: gạch chân chữ **gần nghĩa** hay **trái nghĩa** trong đề trước.',
      ],
      why: ['Mỗi tiếng có thói quen ghép từ riêng. Tiếng Việt nói "chụp ảnh", tiếng Anh nói **take** a photo, nên dịch từng chữ rất hay sai. Hãy học cả cụm.', 'Cụm động từ có nghĩa của cả cụm: give là cho, up là lên, nhưng **give up** là từ bỏ.'],
      example: { ask: `Chọn từ đúng: She is very good ${GAP} solving problems. (in, at, on, of)`, steps: ['Từ báo hiệu bên trái là **good**. Cụm cần nhớ: be good **at** + danh từ hoặc V-ing.', 'Tiếng Việt nói "giỏi về" nên dễ chọn in, on. Đáp án là **at**.'] },
      mistakes: ['Dịch từng chữ: **do** a mistake, **play** fun. Đúng là **make** a mistake, **have** fun.', 'Thấy đề hỏi trái nghĩa mà chọn ngay từ đồng nghĩa nhìn quen.', 'Lẫn information, advice, homework với danh từ đếm được: không nói an information.'],
      kinds: [
        { id: 'A9.13.03a', name: 'Chọn từ đi với nhau', lv: [2], bank: TOGETHER.map((g) => ask4(2, g)) },
        { id: 'A9.13.03b', name: 'Giới từ', lv: [2, 3], gen: preps },
        { id: 'A9.13.03c', name: 'Ghép cụm động từ, cụm từ', lv: [1, 2], gen: phrasal, bank: [
          pairs(2, 'Ghép động từ với phần còn lại của cụm.', [['do', 'your best'], ['make', 'a mistake'], ['take', 'part in a race'], ['pay', 'attention to the signs']], 'do your best: cố hết sức; make a mistake: mắc lỗi; take part in: tham gia; pay attention to: chú ý tới.'),
          pairs(2, 'Ghép động từ với phần còn lại của cụm.', [['keep', 'a diary'], ['tell', 'a story'], ['solve', 'a problem'], ['break', 'the world record']], 'keep a diary: viết nhật kí; tell a story: kể chuyện; solve a problem: giải quyết vấn đề; break the world record: phá kỉ lục thế giới.'),
          pairs(1, 'Ghép từ chỉ lượng với danh từ hợp nhất.', [['a slice of', 'bread'], ['a pair of', 'shoes'], ['a bunch of', 'bananas'], ['a glass of', 'water']], 'a slice of bread: một lát bánh mì; a pair of shoes: một đôi giày; a bunch of bananas: một nải chuối; a glass of water: một cốc nước.'),
          pairs(1, 'Ghép tính từ với giới từ đi cùng.', [['interested', 'in'], ['famous', 'for'], ['keen', 'on'], ['similar', 'to']], 'interested in: quan tâm đến; famous for: nổi tiếng về; keen on: say mê; similar to: giống với.'),
        ] },
        { id: 'A9.13.03d', name: 'Đồng nghĩa, trái nghĩa', lv: [3], bank: SAME.map(near) },
        { id: 'A9.13.03e', name: 'Cụm động từ trong câu', lv: [3], bank: ([
          ['The factory had to _ two hundred workers because it had new orders.', 'take on', ['take off', 'give up', 'turn down'], 'Nhà máy phải tuyển thêm hai trăm công nhân vì có đơn hàng mới.', 'Có đơn hàng mới thì cần thêm người: **take on** = employ, tuyển. turn down là từ chối.'],
          ['I _ an old friend at the bus stop yesterday. What a surprise!', 'ran into', ['ran out of', 'looked after', 'looked for'], 'Hôm qua tôi tình cờ gặp một người bạn cũ ở bến xe.', 'What a surprise! cho biết gặp tình cờ: **run into**. look for là chủ động đi tìm.'],
          ['You have to _ your shoes before you enter the temple.', 'take off', ['put on', 'turn off', 'get off'], 'Bạn phải cởi giày trước khi vào đền.', 'Vào đền thì **cởi** giày: **take off**. turn off dùng cho đèn, máy; get off dùng cho xe buýt, tàu.'],
          ['Our class has _ a good idea for the school fair.', 'come up with', ['caught up with', 'got on with', 'put up with'], 'Lớp tôi đã nghĩ ra một ý hay cho hội chợ của trường.', '**come up with** an idea: nghĩ ra. catch up with là đuổi kịp, get on with là hòa thuận, put up with là chịu đựng.'],
          ['If you do not know a word, _ in a dictionary.', 'look it up', ['look up it', 'look at it', 'look after it'], 'Nếu không biết một từ, hãy tra từ điển.', '**look up** là tra cứu. Đại từ it phải đứng **giữa**: look it up. look at it chỉ là nhìn vào nó.'],
          ['My parents _ in a small fishing village and moved to the city at twenty.', 'grew up', ['got up', 'went up', 'brought up'], 'Bố mẹ tôi lớn lên ở một làng chài nhỏ rồi chuyển ra thành phố năm hai mươi tuổi.', '**grow up** là lớn lên. bring up là nuôi dạy, cần có tân ngữ: bring up a child.'],
          ['The meeting was so long that I could not _ with all the new ideas.', 'keep up', ['grow up', 'end up', 'set up'], 'Cuộc họp dài đến mức tôi không theo kịp hết các ý mới.', '**keep up with**: theo kịp. grow up là lớn lên, end up là rốt cuộc, set up là thành lập, không hợp nghĩa.'],
          ['The firefighters quickly _ the fire in the kitchen.', 'put out', ['put off', 'went out', 'turned off'], 'Lính cứu hỏa nhanh chóng dập tắt đám cháy trong bếp.', '**put out** a fire: dập lửa. go out là tự tắt, không có tân ngữ; turn off dùng cho thiết bị.'],
        ] as Gap[]).map((g) => ask4(3, g)) },
      ],
    },
    {
      id: 'A9.13.04', title: 'Dạng đúng của từ (word form)', use: 'Biến một từ gốc thành danh từ, động từ, tính từ hay trạng từ cho đúng chỗ.', need: ['A8.2.03', 'A7.8.04'],
      core: [
        { fig: family },
        { table: [['vị trí', 'cần', 'ví dụ'], ['sau a, the, my, tính từ; trước of', 'danh từ', 'a big **difference**'], ['trước danh từ; sau be, feel, get', 'tính từ', 'a **useful** app'], ['bổ nghĩa động từ; đầu câu trước dấu phẩy', 'trạng từ', 'drive **carefully**'], ['sau can, will, should, to', 'động từ nguyên mẫu', 'will **enrich**']] },
        '**Đuôi danh từ:** -tion, -ment, -ness, -ity, -ance; chỉ người: -er, -or, -ist. **Đuôi tính từ:** -ful, -less, -able, -al, -ous, -y, -ive.',
        '**Hỏi thêm hai câu trước khi viết:** danh từ này số ít hay số nhiều? Nghĩa câu là khẳng định hay **phủ định** (un-, in-, im-, dis-, -less)?',
      ],
      why: ['Tiếng Việt giữ nguyên chữ dù từ đổi vai: "đẹp" trong "vẻ đẹp" và "hát đẹp". Tiếng Anh đổi đuôi để báo vai của từ: beauty, beautiful, beautifully.', 'im- đứng trước p, m (impossible), in- đứng trước nhiều âm khác (incorrect); un- và dis- phải nhớ theo từng từ.'],
      example: { ask: `Viết dạng đúng: The children were ${GAP} because they could not go on the trip. (**happy**)`, steps: ['Sau were cần **tính từ**. happy đã là tính từ.', 'Xét nghĩa: không được đi chơi thì bọn trẻ không vui, nên thêm un-: **unhappy**.', 'Dừng ở bước một sẽ viết happy và sai nghĩa.'] },
      mistakes: ['Quên -s: Three famous **scientist**. Đúng là scientists.', 'Đúng từ loại nhưng ngược nghĩa: careful thay cho careless, useful thay cho useless.', 'Tưởng từ nào đuôi -ly cũng là trạng từ: friendly, lovely, lively là tính từ.'],
      kinds: [
        { id: 'A9.13.04a', name: 'Chỗ trống cần từ loại nào?', lv: [1], gen: posOf },
        { id: 'A9.13.04b', name: 'Chọn dạng đúng', lv: [2], bank: ([
          ['She is one of the most _ singers in the country.', 'successful', ['success', 'succeed', 'successfully'], 'Cô ấy là một trong những ca sĩ thành công nhất cả nước.', 'the most ... + danh từ singers: cần **tính từ**.'],
          ['The doctor spoke _ to the frightened child.', 'gently', ['gentle', 'gentleness', 'gentler'], 'Bác sĩ nói nhẹ nhàng với đứa trẻ đang sợ.', 'Bổ nghĩa cho động từ spoke: cần **trạng từ**.'],
          ['We are working hard to _ the forest near our town.', 'protect', ['protection', 'protective', 'protecting'], 'Chúng tôi đang cố gắng bảo vệ khu rừng gần thị trấn.', 'Sau to chỉ mục đích là **động từ nguyên mẫu**.'],
          ['His _ of the city helped us find the best food.', 'knowledge', ['know', 'known', 'knowing'], 'Hiểu biết của anh ấy về thành phố giúp chúng tôi tìm được món ngon nhất.', 'Giữa His và of cần **danh từ**: knowledge.'],
          ['The weather has been _ hot this week.', 'extremely', ['extreme', 'extremes', 'extremity'], 'Tuần này thời tiết cực kì nóng.', 'Bổ nghĩa cho tính từ hot: cần **trạng từ**.'],
          ['There are many cultural _ in our city in spring.', 'activities', ['activity', 'active', 'actively'], 'Mùa xuân thành phố chúng tôi có nhiều hoạt động văn hóa.', 'Sau many và tính từ cultural là **danh từ số nhiều**.'],
          ['The old lady smiled at us in a _ way.', 'friendly', ['friend', 'friendliness', 'friends'], 'Bà cụ mỉm cười với chúng tôi một cách thân thiện.', 'Giữa a và danh từ way cần **tính từ**: friendly. Không có trạng từ friendlily nên nói in a friendly way.'],
          ['The film was so _ that we left early.', 'disappointing', ['disappointed', 'disappoint', 'disappointment'], 'Phim gây thất vọng đến mức chúng tôi về sớm.', 'Tả bộ phim, thứ **gây** cảm xúc: đuôi **-ing**. disappointed tả người xem.'],
        ] as Gap[]).map((g) => ask4(2, g)) },
        { id: 'A9.13.04c', name: 'Viết danh từ', lv: [3], bank: FORMS.filter((f) => f[4] === 'danh từ').map((f) => form(3, f)) },
        { id: 'A9.13.04d', name: 'Viết tính từ, trạng từ, động từ', lv: [3], bank: FORMS.filter((f) => f[4] !== 'danh từ').map((f) => form(3, f)) },
        { id: 'A9.13.04e', name: 'Nghĩa phủ định', lv: [3], bank: NEGATIVE.map((f) => form(3, f)) },
      ],
    },
    {
      id: 'A9.13.05', title: 'Tổng hợp thì và dạng động từ', use: 'Nhìn mốc thời gian, mệnh đề còn lại và từ đứng trước để chia động từ.', need: ['A9.5.05', 'A9.6.04'],
      core: [
        { table: [['dạng', 'công thức', 'dấu hiệu'], ['hiện tại đơn', 'V, V-s', 'every day, sự thật, lịch tàu; sau if, when, as soon as'], ['hiện tại tiếp diễn', 'am, is, are + V-ing', 'now, Look!, Listen!'], ['hiện tại hoàn thành', 'have, has + V3', 'since, for, yet, already, so far'], ['quá khứ đơn', 'V2', 'yesterday, ago, last, in 2020; sau wish'], ['quá khứ tiếp diễn', 'was, were + V-ing', 'at 8 last night, while, việc bị chen ngang'], ['tương lai đơn', 'will + V', 'tomorrow, I think; mệnh đề chính của câu if'], ['tương lai gần', 'am, is, are going to + V', 'kế hoạch có sẵn, dấu hiệu thấy rõ']] },
        '**+ to V:** want, decide, plan, hope, promise, refuse, agree; ask, tell, advise + người; it takes.',
        '**+ V-ing:** enjoy, avoid, finish, mind, suggest, keep, practise; sau mọi **giới từ**; spend + thời gian.',
        '**+ V nguyên mẫu:** can, should, must, let\'s; let, make + người.',
      ],
      why: ['Một dấu hiệu chưa đủ. "for two years" đi với hiện tại hoàn thành nếu việc còn tiếp diễn, nhưng với quá khứ đơn nếu đã chấm dứt: I **lived** in Hue for two years, then I moved.', 'Sau if, when (nói về tương lai) không cần will, vì will ở mệnh đề chính đã báo tương lai rồi.'],
      example: { ask: `Chia động từ: While we (1) ${GAP} (**have**) dinner last night, Uncle Ba (2) ${GAP} (**call**) from Canada.`, steps: ['last night: chuyện đã qua. While báo một việc đang diễn ra làm nền.', '(1) Bữa tối đang dở dang: **were having**. (2) Cuộc gọi là việc ngắn chen vào: **called**.'] },
      mistakes: ['Chọn theo một dấu hiệu, bỏ qua nghĩa: thấy for là dùng hoàn thành.', 'Dùng will sau if, when, as soon as: If it **will rain**. Đúng là If it **rains**.', 'Dùng hoàn thành với mốc đã qua: I **have seen** him yesterday. Đúng là I **saw** him yesterday.'],
      trick: [{ name: 'Sau giới từ, gạch mọi đáp án không phải V-ing', body: 'Thấy of, in, by, without, about ngay trước chỗ trống: chỉ giữ đáp án V-ing.', because: 'Sau giới từ cần danh từ, và V-ing là động từ dùng như danh từ.', when: 'Riêng to phải phân biệt: want **to go** (to V), nhưng look forward **to going** (to là giới từ).' }],
      kinds: [
        { id: 'A9.13.05a', name: 'Dùng dạng nào?', lv: [2], gen: whichForm },
        { id: 'A9.13.05b', name: 'Chia động từ', lv: [3], gen: verbForm },
        { id: 'A9.13.05c', name: 'Nối dấu hiệu với thì', lv: [1], bank: [
          pairs(1, 'Ghép mỗi dấu hiệu với thì hay dùng nhất.', [['two days ago', 'quá khứ đơn'], ['since last May', 'hiện tại hoàn thành'], ['Look! The bus ...', 'hiện tại tiếp diễn'], ['twice a week', 'hiện tại đơn']], 'ago là mốc đã qua; since kéo dài tới nay; Look! là ngay lúc này; twice a week là thói quen.'),
          pairs(1, 'Ghép mỗi dấu hiệu với thì hay dùng nhất.', [['at nine last night', 'quá khứ tiếp diễn'], ['so far', 'hiện tại hoàn thành'], ['in 2019', 'quá khứ đơn'], ['I think ... tomorrow', 'tương lai đơn']], 'Một giờ cụ thể tối qua: việc đang dở. so far: tới nay. in 2019: đã xong. I think ... tomorrow: dự đoán.'),
          pairs(1, 'Ghép mỗi từ với dạng động từ đứng sau.', [['decide', 'to V'], ['enjoy', 'V-ing'], ['should', 'V nguyên mẫu']], 'decide to go, enjoy going, should go.'),
          pairs(1, 'Ghép mỗi cụm với dạng động từ đứng sau.', [['make somebody', 'V nguyên mẫu'], ['advise somebody', 'to V'], ['look forward to', 'V-ing']], 'make me go, advise me to go, look forward to going.'),
          many(1, 'Chọn tất cả các từ đi với **V-ing**.', ['avoid', 'finish', 'mind', 'suggest'], ['promise', 'refuse'], 'avoid, finish, mind, suggest + V-ing.', 'promise, refuse + to V: promise to help, refuse to go.'),
        ] },
        { id: 'A9.13.05d', name: 'Chọn đáp án', lv: [3], bank: ([
          ['I _ in Hue for two years when I was small. Then we moved to Vinh.', 'lived', ['have lived', 'live', 'have been living'], 'Hồi nhỏ tôi sống ở Huế hai năm. Sau đó chúng tôi chuyển ra Vinh.', 'Có for two years nhưng việc đã **chấm dứt** (when I was small, Then we moved): quá khứ đơn.'],
          ['When I got home, my brother _ in the kitchen, so I helped him finish the soup.', 'was cooking', ['cooked', 'has cooked', 'is cooking'], 'Khi tôi về nhà, em trai tôi đang nấu ăn trong bếp nên tôi giúp em nấu nốt món súp.', 'Còn phải giúp nấu nốt, tức là việc **đang dở dang** lúc tôi về: quá khứ tiếp diễn.'],
          ['Look at those black clouds! It _ rain.', 'is going to', ['will to', 'goes to', 'rains to'], 'Nhìn đám mây đen kìa! Trời sắp mưa.', 'Dự đoán có **dấu hiệu thấy rõ**: be going to. Sau will không có to.'],
          ['"I have lost my key." "Don\'t worry. I _ you look for it."', 'will help', ['helped', 'have helped', 'help'], '"Tôi mất chìa khóa rồi." "Đừng lo. Tôi sẽ giúp bạn tìm."', 'Quyết định **ngay lúc nói**: will + V. help ở hiện tại đơn là thói quen.'],
          ['She _ her keys three times this month, and it is only the tenth!', 'has lost', ['was losing', 'loses', 'is losing'], 'Tháng này cô ấy đã mất chìa khóa ba lần, mà mới mùng mười!', 'this month **chưa hết**, tính tới nay: hiện tại hoàn thành.'],
          ['We will start the meeting when everyone _.', 'arrives', ['will arrive', 'arrived', 'arriving'], 'Chúng ta sẽ bắt đầu họp khi mọi người đến.', 'Sau when nói về tương lai dùng **hiện tại đơn**; everyone là số ít.'],
          ['He left without _ goodbye to anyone.', 'saying', ['say', 'to say', 'said'], 'Anh ấy ra về mà không chào ai.', 'Sau giới từ without là **V-ing**.'],
          ['On the way home, we stopped _ some fruit because Mum wanted to make juice.', 'to buy', ['buying', 'buy', 'bought'], 'Trên đường về, chúng tôi dừng lại để mua ít hoa quả vì mẹ muốn làm nước ép.', 'Dừng lại **để** mua: stop **to V**. stop buying là thôi không mua nữa.'],
          ['Please remember _ the door when you leave.', 'to lock', ['locking', 'lock', 'locked'], 'Hãy nhớ khóa cửa khi bạn ra về.', 'Nhớ **phải làm** việc sắp tới: remember **to V**. remember locking là nhớ đã khóa rồi.'],
          ['Neither of my parents can swim, but both of them _ the sea.', 'love', ['loves', 'is loving', 'has loved'], 'Cả bố và mẹ tôi đều không biết bơi nhưng cả hai đều yêu biển.', 'both of them là **số nhiều**; love chỉ tình cảm nên không dùng tiếp diễn.'],
        ] as Gap[]).map((g) => ask4(3, g)) },
        { id: 'A9.13.05e', name: 'Chia động từ trong đoạn, sửa lỗi', lv: [3, 4], bank: [
          gaps(4, `Chia động từ trong ngoặc.\nMy grandfather (1) ${GAP} (**be**) a fisherman when he was young. One night, while he (2) ${GAP} (**sail**) home, a storm came. He saw the light of a small house and decided (3) ${GAP} (**follow**) it. That light (4) ${GAP} (**save**) his life. He (5) ${GAP} (**keep**) a picture of the house on his wall since then. Every year, he still (6) ${GAP} (**visit**) the family who live there.`, [['(1)', 'was', ['used to be']], ['(2)', 'was sailing'], ['(3)', 'to follow'], ['(4)', 'saved'], ['(5)', 'has kept'], ['(6)', 'visits']], '(1) when he was young: **was**. (2) Việc đang diễn ra thì bão tới: **was sailing**. (3) decide + **to follow**.', '(4) Một việc đã xong đêm đó: **saved**. (5) since then: **has kept**. (6) Every year, still: **visits**.'),
          gaps(4, `Chia động từ trong ngoặc.\nDear Linh,\nI (1) ${GAP} (**write**) this email on the train to Sa Pa. It is so beautiful outside! We (2) ${GAP} (**leave**) Ha Noi at six this morning. I (3) ${GAP} (**never see**) so many mountains in my life. Dad says that we (4) ${GAP} (**arrive**) in an hour. I am looking forward to (5) ${GAP} (**try**) the grilled corn. I will send you some photos as soon as I (6) ${GAP} (**find**) good Wi-Fi.`, [['(1)', 'am writing', ["'m writing"]], ['(2)', 'left'], ['(3)', 'have never seen'], ['(4)', 'will arrive', ['are arriving', 'are going to arrive', 'will be arriving', "'ll arrive", 'arrive']], ['(5)', 'trying'], ['(6)', 'find', ['have found']]], '(1) Đang viết trên tàu: **am writing**. (2) at six this morning đã qua: **left**. (3) in my life: **have never seen**.', '(4) in an hour: **will arrive**. (5) look forward to + **V-ing**. (6) Sau as soon as: **find**.'),
          gaps(4, `Chia động từ trong ngoặc.\nI wish I (1) ${GAP} (**know**) how to cook! Yesterday, my mother was ill, so I tried (2) ${GAP} (**make**) some soup for her. I (3) ${GAP} (**read**) the recipe when the phone rang. I talked for ten minutes and forgot about the pot. Luckily, my dad came home and (4) ${GAP} (**turn**) off the cooker. He (5) ${GAP} (**teach**) me two easy dishes since then. If I practise every weekend, I (6) ${GAP} (**be**) a good cook one day.`, [['(1)', 'knew'], ['(2)', 'to make', ['making']], ['(3)', 'was reading'], ['(4)', 'turned'], ['(5)', 'has taught'], ['(6)', 'will be', ['can be', 'may be', "'ll be", 'might be', 'could be', 'am going to be']]], '(1) wish + quá khứ đơn: **knew**. (2) try **to make**: cố gắng nấu (try making, nấu thử xem sao, cũng hợp câu này). (3) Đang đọc thì điện thoại reo: **was reading**.', '(4) Nối tiếp came: **turned**. (5) since then: **has taught**. (6) Mệnh đề chính của câu if: **will be**.'),
          typed(3, 'Câu sau có một lỗi về động từ. Viết lại cả câu cho đúng.\nI have met your sister at the market yesterday.', 'I met your sister at the market yesterday.', ['Yesterday I met your sister at the market.'], 'yesterday là thời điểm đã qua nên không dùng hiện tại hoàn thành: **met**.', 'Câu đúng: I **met** your sister at the market yesterday.'),
          typed(3, 'Câu sau có một lỗi về động từ. Viết lại cả câu cho đúng.\nMy uncle has worked here since he leaves school.', 'My uncle has worked here since he left school.', ['My uncle has been working here since he left school.', 'My uncle has worked here since leaving school.'], 'Sau since là mốc trong quá khứ: **left**. Mệnh đề chính giữ hiện tại hoàn thành.', 'Câu đúng: My uncle has worked here since he **left** school.'),
          typed(3, 'Câu sau có một lỗi về động từ. Viết lại cả câu cho đúng.\nShe spent an hour to look for her glasses.', 'She spent an hour looking for her glasses.', ['It took her an hour to look for her glasses.'], 'spend + thời gian + **V-ing**. to V đi với it takes.', 'Câu đúng: She spent an hour **looking** for her glasses.'),
          typed(3, 'Câu sau có một lỗi về động từ. Viết lại cả câu cho đúng.\nThe teacher made us to write the story again.', 'The teacher made us write the story again.', [], 'make + người + **V nguyên mẫu**, không có to.', 'Câu đúng: The teacher made us **write** the story again.'),
        ] },
      ],
    },
    {
      id: 'A9.13.06', title: 'Tình huống giao tiếp', use: 'Nhận ra người nói đang cảm ơn, mời, khen hay xin phép rồi chọn lời đáp hợp.', need: ['A9.7.05', 'A8.1.05'],
      core: [
        '**Cách làm:** câu trước đang làm việc gì (cảm ơn, xin lỗi, mời, khen, xin phép, gợi ý)? Tìm lời đáp làm đúng việc đó, lịch sự và hợp với câu **đứng sau** chỗ trống.',
        { table: [['người kia', 'lời đáp thường gặp'], ['cảm ơn: Thanks for your help.', "You're welcome. / My pleasure. / Not at all."], ['xin lỗi: Sorry I\'m late.', "Never mind. / That's all right."], ['khen: What a lovely dress!', "Thank you. I'm glad you like it."], ['mời: Would you like some tea?', "Yes, please. / No, thanks."], ['rủ: How about going fishing?', "That's a great idea. / I'd love to, but ..."], ['xin phép: May I come in?', "Yes, of course. / I'm afraid you can't."], ['tin buồn: I failed the test.', "I'm sorry to hear that."], ['chúc: Good luck!', 'Thank you.']] },
        '**Do you mind if I ...? / Would you mind + V-ing?** nghĩa gốc là "bạn có **phiền** không". Đồng ý thì nói **No, not at all. / Of course not.**',
      ],
      why: ['mind là thấy phiền. Trả lời Yes, I do nghĩa là "có, tôi thấy phiền", tức là từ chối. Vì thế đồng ý lại phải nói No.', 'Một câu có dạng câu hỏi chưa chắc để hỏi: "Why don\'t we go out?" là lời rủ, nên không trả lời bằng Because.'],
      example: { ask: `Chọn lời đáp.\nA: Would you mind closing the door?\nB: ${GAP} (Yes, I would. / Not at all. / Yes, please. / You are welcome.)`, steps: ['Câu của A là lời **nhờ** lịch sự, nghĩa đen: bạn có phiền đóng cửa không?', 'Muốn giúp thì nói không phiền: **Not at all.**', 'Yes, I would là thấy phiền; Yes, please đáp lời mời; You are welcome đáp lời cảm ơn.'] },
      mistakes: ['Đáp Would you mind ...? bằng Yes khi muốn đồng ý.', 'Chọn câu vì nó lặp lại từ trong đề, không xét người nói muốn gì.', 'Không đọc câu sau chỗ trống, nên chọn lời đồng ý trong khi B đang từ chối.'],
      kinds: [
        { id: 'A9.13.06a', name: 'Người nói muốn làm gì?', lv: [1], bank: [
          pairs(1, 'Ghép mỗi câu với mục đích của người nói.', [["I'm really sorry I broke your cup.", 'xin lỗi'], ['Would you like to join us for dinner?', 'mời'], ['What a beautiful garden you have!', 'khen'], ['Is it all right if I sit here?', 'xin phép']], 'sorry: xin lỗi. Would you like to ...: mời. What a ...!: khen. Is it all right if I ...: xin phép.'),
          pairs(1, 'Ghép mỗi câu với mục đích của người nói.', [["Why don't we go by bike?", 'gợi ý, rủ'], ['Could you turn down the TV, please?', 'nhờ'], ['Thank you so much for the ride.', 'cảm ơn'], ["You'd better see a dentist.", 'khuyên']], "Why don't we ...?: rủ. Could you ..., please?: nhờ. You'd better ...: khuyên."),
          pairs(1, 'Ghép mỗi câu với lời đáp.', [['Happy birthday!', 'Thank you!'], ['Sorry to keep you waiting.', 'Never mind.'], ['Thanks for the present.', "You're welcome."], ['My dog is very ill.', "I'm sorry to hear that."]], 'Lời chúc: cảm ơn. Lời xin lỗi: bỏ qua. Lời cảm ơn: đáp lại. Tin buồn: chia sẻ.'),
          pairs(1, 'Ghép mỗi câu với lời đáp.', [['Do you mind if I open the window?', 'Not at all. It is hot in here.'], ['Shall we have a picnic on Sunday?', "Good idea. I'll make sandwiches."], ['How do you do?', 'How do you do?'], ['Have a nice weekend!', 'Thanks. The same to you!']], 'How do you do? là lời chào trang trọng khi gặp lần đầu, đáp lại bằng chính câu đó.', 'Lời chúc cuối tuần: cảm ơn và chúc lại.'),
          tf(1, 'Các câu sau đúng hay sai?', [["“Why don't we eat out?” là câu hỏi lí do.", false, 'Đây là lời rủ: Hay là mình ra ngoài ăn đi?'], ['“I beg your pardon?” dùng khi nghe không rõ.', true, 'Nghĩa là: Xin lỗi, bạn nói lại được không?'], ['“Congratulations!” dùng để an ủi.', false, 'Dùng để chúc mừng.'], ['“No, thanks.” là lời từ chối lịch sự.', true, 'Đáp lời mời đồ ăn, thức uống.']], 'Xét việc câu nói làm, không chỉ xét hình thức câu.'),
        ] },
        { id: 'A9.13.06b', name: 'Chọn lời đáp', lv: [2], bank: ([
          ['A: Do you mind if I use your pen?\nB: _ Here you are.', 'Not at all.', ['Yes, I do.', 'You are welcome.', 'I am afraid so.'], 'Câu sau Here you are (bút đây) cho biết B **đồng ý**: không phiền.'],
          ['A: I have just won the swimming race!\nB: _', 'Congratulations! Well done!', ['Better luck next time!', 'Never mind.', 'Thank you very much.'], 'Tin vui: **chúc mừng**. Better luck next time dành cho người thua.'],
          ['A: Would you like another piece of cake?\nB: _ It was delicious, but I am full.', 'No, thank you.', ['Yes, please.', 'Not at all.', 'You are right.'], 'I am full (tôi no rồi) cho biết B **từ chối** lịch sự.'],
          ['A: I am sorry, I cannot come to your party.\nB: _ Maybe next time.', "That's a pity.", ["That's a good idea.", 'Yes, please do.', 'You are welcome.'], 'Nghe tin bạn không đến được: **tiếc quá**.'],
          ['A: Excuse me, where is the nearest bank?\nB: _ I am new here, too.', "Sorry, I don't know.", ["Yes, it is.", 'It opens at eight.', 'Turn left at the corner.'], 'B cũng mới đến nên **không biết** đường. Chỉ đường thì trái với câu sau.'],
          ['A: How about planting some flowers in front of our classroom?\nB: _ Let us start this Friday.', 'That sounds great.', ['I am planting flowers.', 'No, I have not.', 'They are in front of it.'], 'How about ...? là lời **gợi ý**. Let us start cho biết B đồng ý. Hai câu có planting flowers và in front of chỉ lặp lại từ trong đề.'],
          ['A: Thank you for showing me around the school.\nB: _', 'It was my pleasure.', ['Never mind.', 'I hope so.', 'Yes, of course you can.'], 'Đáp lời **cảm ơn**. Never mind thường đáp lời xin lỗi.'],
          ['A: I think our town needs more trees.\nB: _ It is so hot in summer.', "I couldn't agree more.", ['I am afraid not.', "I don't think so.", "That's a pity."], "B thêm lí do ủng hộ nên đang **đồng ý** hoàn toàn. couldn't agree more: không thể đồng ý hơn được nữa."],
          ['A: May I take a photo of this painting?\nB: _ It is against the museum rules.', "I'm afraid you can't.", ['Go ahead, please.', 'Not at all.', 'Yes, it is a painting.'], 'against the rules: trái quy định, nên B **không cho phép**, nói mềm bằng I am afraid.'],
          ['A: My speaking test is tomorrow. I am so nervous.\nB: _ You have practised a lot.', "Don't worry. You'll do fine.", ["Congratulations! You did it!", "That's very kind of you.", 'You should be more careful.'], 'Bạn đang lo: **động viên**. Bài thi chưa diễn ra nên chưa thể chúc mừng.'],
          ['A: What does your new teacher look like?\nB: _', 'She is tall with short hair.', ['She likes classical music.', 'She is kind and patient.', 'She looks like having a rest.'], 'What does ... **look like**? hỏi **ngoại hình**. Hỏi tính cách là What is she like?'],
          ['A: Can I help you with those boxes?\nB: _ They are very heavy.', "That's very kind of you.", ['No, they are not mine.', 'Yes, I can help you.', 'I am sorry to hear that.'], 'A **đề nghị giúp**, B nhận lời và cảm ơn: bạn tốt quá.'],
          ['A: How often does your club meet?\nB: _', 'Twice a month.', ['For two hours.', 'In the school hall.', 'Since last September.'], '**How often** hỏi mức độ thường xuyên. For two hours trả lời How long.'],
          ['A: I forgot to bring your book back. I am so sorry.\nB: _ I do not need it this week.', "Don't worry about it.", ['Thank you for the book.', "It's my pleasure.", 'I am looking for it.'], 'Đáp lời **xin lỗi** bằng cách bỏ qua: đừng bận tâm.'],
        ] as [string, string, string[], string][]).map(([s, a, w, why]) => q(2, `Chọn câu hợp nhất với chỗ trống.\n${s.replace('_', GAP)}`, a, w, 'Xác định người nói đang làm gì và đọc cả câu **sau** chỗ trống.', why)) },
        { id: 'A9.13.06c', name: 'Sắp xếp thành hội thoại', lv: [3], bank: [
          order(3, 'Sắp xếp các câu thành đoạn hội thoại ở cửa hàng.', ['Good morning. Can I help you?', 'Yes, please. I am looking for a raincoat for my son.', 'How old is he?', 'He is seven, but he is tall for his age.', 'Then this blue one should fit him. Would you like to see it?', 'It looks perfect. How much is it?'], 'Người bán chào và hỏi trước. looking for a raincoat for my son dẫn tới câu hỏi How old is **he**?', 'Then this blue one dựa vào thông tin về vóc dáng; hỏi giá sau khi đã ưng.'),
          order(3, 'Sắp xếp các câu thành đoạn hội thoại.', ['What are you doing this Saturday, Nam?', 'Nothing special. Why do you ask?', 'We are going to clean the beach. Do you want to come?', 'I would love to. What time does it start?', 'At seven. Please bring a hat and some water.', 'All right. See you there!'], 'Why do you ask? phải đứng sau câu hỏi về kế hoạch. Câu trả lời cho nó là lời mời.', 'At seven trả lời What time; See you there kết thúc cuộc hẹn.'),
          order(3, 'Sắp xếp các câu thành đoạn hội thoại qua điện thoại.', ['Hello, this is Lan. Can I speak to Ms Ha, please?', 'I am afraid she is in a meeting. Can I take a message?', 'Yes, please. Could you tell her that I will be late for my lesson?', 'Of course. What time will you arrive?', 'At about half past five.', 'OK, I will let her know.'], 'Người gọi xưng tên trước. Can I take a message? dẫn tới Yes, please và lời nhắn.', 'At about half past five trả lời What time.'),
          order(3, 'Sắp xếp các câu thành đoạn hội thoại.', ['You look tired, Minh. What is the matter?', 'I stayed up until one to finish my project.', 'Again? That is the third time this week!', 'I know, but I had so much work to do.', 'You should start earlier and do a little every day.', 'You are right. I will make a plan tonight.'], 'Hỏi thăm trước, rồi nêu lí do. Again? và the third time phản ứng với việc thức khuya.', 'You are right đáp lời khuyên nên đứng cuối.'),
        ] },
        { id: 'A9.13.06d', name: 'Viết lời đáp thiếu', lv: [3], bank: [
          typed(3, `Viết **một từ** vào chỗ trống.\nA: Would you mind ${GAP} me your dictionary for a minute? (**lend**)\nB: Not at all. Here it is.`, 'lending', [], 'Would you mind + **V-ing**: bạn có phiền cho tôi mượn không?', 'B đáp Not at all nghĩa là đồng ý.'),
          typed(3, `Viết **một từ** vào chỗ trống.\nA: I didn't pass the driving test.\nB: I'm ${GAP} to hear that. You can try again next month.`, 'sorry', ['sad'], 'I am **sorry** to hear that: chia sẻ khi nghe tin buồn.', 'sorry ở đây là lấy làm tiếc, không phải xin lỗi.'),
          typed(3, `Viết **một từ** vào chỗ trống.\nA: How ${GAP} does it take to get to the airport?\nB: About forty minutes by taxi.`, 'long', [], 'Câu trả lời là **khoảng thời gian** nên hỏi How **long**.', 'How far hỏi khoảng cách, không đi với does it take.'),
          typed(3, `Viết **một từ** vào chỗ trống.\nA: Do you think our team will win tonight?\nB: I ${GAP} so. They have trained very hard.`, 'hope', ['think', 'believe', 'guess', 'expect', 'suppose'], 'I **hope** so: tôi mong vậy. (I think so, I believe so cũng đúng.)', 'so thay cho cả ý "đội mình sẽ thắng".'),
          typed(3, `Viết **một từ** vào chỗ trống.\nA: ${GAP} a lovely picture! Did you draw it yourself?\nB: Yes, I did. I'm glad you like it.`, 'What', ['Such'], 'Câu khen: **What** + a + tính từ + danh từ!', 'How đi thẳng với tính từ: How lovely!'),
          typed(3, `Viết **một từ** vào chỗ trống.\nA: Why ${GAP} we visit Grandma this weekend?\nB: That's a great idea. She will be very happy.`, "don't", [], "Why **don't** we + V?: lời rủ. B đáp bằng That's a great idea.", 'Why not đi thẳng với động từ, không có we: Why not visit Grandma?'),
        ] },
      ],
    },
    {
      id: 'A9.13.07', title: 'Tìm lỗi sai', use: 'Kiểm tra từng phần gạch chân theo một danh sách cố định, không đoán mò.', need: ['A9.13.05'],
      core: [
        '**Tám điểm kiểm tra, đi lần lượt:**',
        { table: [['điểm', 'tự hỏi', 'lỗi mẫu'], ['1. chủ ngữ, động từ', 'số ít hay số nhiều?', 'The books on the shelf **is**'], ['2. thì', 'có mốc thời gian nào?', '**have seen** ... last week'], ['3. dạng động từ', 'từ đứng trước là gì?', 'avoid **to talk**'], ['4. từ loại', 'bổ nghĩa cho từ nào?', 'sing **beautiful**'], ['5. mạo từ, lượng từ', 'đếm được không?', 'too **much** cars'], ['6. giới từ', 'cả cụm là gì?', 'arrive **to**'], ['7. đại từ', 'người hay vật, có thừa không?', 'the book which I bought **it**'], ['8. từ nối', 'có hai từ nối không?', 'Although ..., **but** ...']] },
        'Tìm thấy chỗ sai thì **sửa nháp** và đọc lại cả câu. Sửa được trôi chảy mới chắc là đúng.',
      ],
      why: ['Đề cố ý gạch chân vài chỗ trông lạ mà đúng, như **hour** đi với an hay **are** sau hai chủ ngữ. Kiểm theo danh sách giúp em không bị bắt mắt bởi chỗ lạ.'],
      example: { ask: 'Phần nào sai: The girl __who__ __sit__ next to me __speaks__ English very __well__.', steps: ['who thay cho The girl: người, đúng. speaks chia theo The girl: đúng. well bổ nghĩa cho speaks: đúng.', 'sit đứng sau who, mà who là The girl (số ít) nên phải là **sits**. Lỗi hòa hợp chủ ngữ và động từ.'] },
      mistakes: ['Chọn chỗ lạ mắt thay vì chỗ sai.', 'Chia động từ theo danh từ đứng gần nhất thay vì chủ ngữ thật.', 'Theo thói quen tiếng Việt, dùng cả vì... nên, tuy... nhưng trong một câu.'],
      trick: [{ name: 'Thấy Although hoặc Because, tìm but và so', body: 'Câu bắt đầu bằng Although mà vế sau có but, hoặc bắt đầu bằng Because mà vế sau có so: từ nối thứ hai là lỗi.', because: 'Tiếng Anh chỉ cần một từ nối cho hai mệnh đề; tiếng Việt mới dùng cặp.', when: 'Không áp dụng khi so nghĩa là "rất" (so tired) hoặc khi câu có thêm mệnh đề thứ ba.' }],
      kinds: [
        { id: 'A9.13.07a', name: 'Lỗi thuộc nhóm nào?', lv: [2], gen: groupOf },
        { id: 'A9.13.07b', name: 'Tìm phần sai', lv: [3], bank: WRONG.map(findWrong) },
        { id: 'A9.13.07c', name: 'Sửa phần sai', lv: [3], bank: WRONG.map(mendOne) },
        { id: 'A9.13.07d', name: 'Câu nào đúng?', lv: [1, 2], bank: [
          q(1, 'Câu nào đúng?', 'My father works in an office.', ['My father work in an office.', 'My father works in a office.', 'My father is work in an office.'], 'My father số ít: **works**; office bắt đầu bằng nguyên âm: **an** office.', 'is work trộn be với động từ thường.'),
          q(1, 'Câu nào đúng?', 'There is a lot of milk in the fridge.', ['There are a lot of milk in the fridge.', 'There is a lot of milks in the fridge.', 'There is many milk in the fridge.'], 'milk **không đếm được**: động từ số ít, không thêm s, không dùng many.'),
          q(1, 'Câu nào đúng?', 'She can play the guitar very well.', ['She can plays the guitar very well.', 'She can to play the guitar very well.', 'She can play the guitar very good.'], 'Sau can là V nguyên mẫu; bổ nghĩa cho play dùng trạng từ **well**.'),
          q(1, 'Câu nào đúng?', 'Did you see the match last night?', ['Did you saw the match last night?', 'Do you saw the match last night?', 'Have you seen the match last night?'], 'last night: quá khứ đơn. Đã có **Did** thì động từ trở về nguyên mẫu: see.'),
          q(2, 'Câu nào đúng?', 'Both my brother and my sister are students.', ['Both my brother and my sister is students.', 'Both my brother or my sister are students.', 'Both my brother and my sister are student.'], 'both A **and** B là hai người: động từ **are**, danh từ students.'),
          q(2, 'Câu nào đúng?', 'The news on TV was very surprising.', ['The news on TV were very surprising.', 'The news on TV was very surprised.', 'The newses on TV were very surprising.'], '**news** có chữ s nhưng là danh từ không đếm được, động từ số ít: was.', 'Tin tức gây ngạc nhiên: surprising.'),
          q(2, 'Câu nào đúng?', 'I have been to Da Lat twice.', ['I have been to Da Lat two years ago.', 'I have gone to Da Lat last year.', 'I have been in Da Lat in 2022.'], 'twice chỉ số lần, không nói khi nào: hiện tại hoàn thành. Ba câu kia có **mốc đã qua** nên phải dùng quá khứ đơn.'),
          q(2, 'Câu nào đúng?', 'He drives more carefully than his brother.', ['He drives more careful than his brother.', 'He drives carefullier than his brother.', 'He drives more carefully as his brother.'], 'Bổ nghĩa cho drives: trạng từ **carefully**; trạng từ dài so sánh bằng more; đi với **than**.'),
          tf(2, 'Mỗi câu sau viết đúng hay sai?', [['She asked me where I lived.', true, 'Câu hỏi tường thuật: trật tự câu kể, lùi thì.'], ['She asked me where did I live.', false, 'Trong câu tường thuật không đảo did lên trước.'], ['I wish I can fly.', false, 'wish + quá khứ: I wish I **could** fly.'], ['The man whose car is red is my uncle.', true, 'whose car: xe của người đàn ông.']], 'Hai lỗi ở đây do mang mẫu câu hỏi, câu thường vào mệnh đề phụ.'),
        ] },
      ],
    },
    {
      id: 'A9.13.08', title: 'Viết lại câu, nghĩa không đổi', use: 'Thuộc mười lăm cặp mẫu câu hay gặp nhất trong đề.', need: ['A9.4.04', 'A9.7.04', 'A9.12.04'],
      core: [
        '**Ba bước:** nhận ra cặp mẫu; đổi vế theo mẫu; soát lại **nghĩa, thì, đủ chủ ngữ và động từ**.',
        { table: [['từ mẫu này', 'sang mẫu này'], ['A is taller than B', "B isn't as tall as A"], ['the most careful in the class', 'No other ... is more careful than ...'], ['like A more than B', 'prefer A to B'], ['..., but ...', 'Although ..., ... / Despite + danh từ, V-ing'], ['..., so ...', '... because ... / Because of + danh từ'], ["If you don't ...", 'Unless you ... / Mệnh lệnh, or ...'], ["I don't have ...", 'I wish I had ...'], ['started ... five years ago', 'have ... for five years'], ['It takes me an hour to do', 'I spend an hour doing'], ['"Do you ...?" he asked', 'He asked if I ...'], ['"Let\'s go," she said', 'She suggested going'], ['so easy that', 'such an easy test that'], ['If you practise more, ...', 'The more you practise, the ...'], ['what I should say', 'what to say']] },
      ],
      why: ['Hai câu chỉ cùng nghĩa khi **sự thật** chúng nói tới giống nhau. Hãy thử: nếu câu một đúng thì câu hai có chắc chắn đúng không?', 'unless đã có nghĩa "nếu không", nên giữ thêm don\'t là phủ định hai lần và đổi ngược nghĩa.'],
      example: { ask: 'Viết lại: The bag was so heavy that I could not carry it. (It was such ...)', steps: ['Cặp mẫu: so + tính từ + that = such + a/an + tính từ + **danh từ** + that.', 'Lấy danh từ của chủ ngữ cũ, the bag, đưa ra sau heavy: such **a heavy bag**.', 'Kết quả: It was such a heavy bag that I could not carry it. Quên a là lỗi hay mất điểm nhất.'] },
      mistakes: ['Đổi nghĩa phủ định: Unless you **don\'t** hurry. Đúng là Unless you hurry.', 'Giữ hai từ nối: Although it was raining, **but** we went out.', 'Đổi sai thì: started ... ago thành **learned** for five years. Đúng là **have learned** for five years.'],
      kinds: [
        { id: 'A9.13.08a', name: 'Nhận ra cặp mẫu câu', lv: [2], gen: pattern, bank: [
          pairs(2, 'Ghép mỗi câu với câu cùng nghĩa.', [['My room is smaller than yours.', 'Your room is bigger than mine.'], ['My room is as big as yours.', 'The two rooms are the same size.'], ['My room is not as small as yours.', 'Your room is smaller than mine.']], 'Vẽ hai căn phòng ra nháp: câu 1, phòng tôi bé hơn; câu 2, bằng nhau; câu 3, phòng tôi lớn hơn.'),
          pairs(2, 'Ghép mỗi câu với câu cùng nghĩa.', [['He used to smoke.', 'He does not smoke any more.'], ['He started smoking in 2010.', 'He has smoked since 2010.'], ['He has never smoked.', 'Smoking is something he has not tried.']], 'used to: thói quen đã bỏ. started in 2010 và vẫn còn: has smoked since. never: chưa từng.'),
        ] },
        { id: 'A9.13.08d', name: 'Điền từ khóa của mẫu câu', lv: [1], bank: ([
          ['I prefer tea _ coffee. (= I like tea more than coffee.)', 'to', ['than', 'from', 'more'], 'Tôi thích trà hơn cà phê.', 'Mẫu: prefer A **to** B. than chỉ đi với so sánh hơn.'],
          ['It _ me an hour to cook dinner. (= I spend an hour cooking dinner.)', 'takes', ['spends', 'costs', 'makes'], 'Tôi mất một tiếng để nấu bữa tối.', 'Mẫu: It **takes** + người + thời gian + to V. spend cần chủ ngữ là người.'],
          ['_ you hurry, you will be late. (= If you do not hurry, you will be late.)', 'Unless', ['Although', 'Because', 'If'], 'Nếu không nhanh lên, bạn sẽ muộn.', '**Unless** = if ... not. Chọn If thì thành nhanh lên lại bị muộn.'],
          ['It was _ a good film that I saw it twice. (= The film was so good that I saw it twice.)', 'such', ['so', 'too', 'very'], 'Phim hay đến mức tôi xem hai lần.', 'Có danh từ a good film: **such**. so đi với tính từ đứng một mình.'],
          ['Hoa is not _ tall as her sister. (= Her sister is taller than Hoa.)', 'as', ['more', 'than', 'very'], 'Hoa không cao bằng chị.', 'Mẫu: not **as** + tính từ + as.'],
          ['He asked me _ I liked music. (= "Do you like music?" he asked me.)', 'if', ['that', 'do', 'what'], 'Anh ấy hỏi tôi có thích nhạc không.', 'Câu hỏi trả lời có hoặc không khi kể lại dùng **if** hoặc whether.'],
        ] as Gap[]).map((g) => ask4(1, g)) },
        { id: 'A9.13.08b', name: 'Chọn câu cùng nghĩa', lv: [3], bank: ([
          ['Nobody in my family gets up earlier than my mother.', 'My mother gets up the earliest in my family.', ['My mother gets up later than my family.', 'My mother gets up as early as everybody in my family.', 'Everybody in my family gets up early.'], 'Không ai dậy sớm hơn mẹ = mẹ dậy **sớm nhất**.'],
          ['The last time I saw Hung was in June.', "I haven't seen Hung since June.", ["I haven't seen Hung for June.", "I didn't see Hung in June.", 'I have seen Hung since June.'], 'Lần cuối gặp là tháng Sáu = từ tháng Sáu tới nay **chưa gặp**. June là mốc nên dùng since.'],
          ['You should finish the report before you go home.', "You should not go home until you finish the report.", ['You should go home some time before you finish the report.', 'You should take the report home and finish it there.', 'You do not have to finish the report today.'], 'Xong báo cáo rồi mới về = chưa xong thì **chưa về**: not ... until.'],
          ['"Where do you live, Hoa?" asked the policeman.', 'The policeman asked Hoa where she lived.', ['The policeman asked Hoa where did she live.', 'The policeman asked Hoa where she lives in.', 'The policeman asked Hoa if she lived there.'], 'Câu hỏi có từ để hỏi: giữ **where**, trật tự câu kể, lùi thì: where she **lived**.'],
          ['It is not necessary for you to bring any food.', "You don't have to bring any food.", ["You mustn't bring any food.", "You shouldn't bring any food.", "You can't bring any food."], 'Không cần thiết = **don\'t have to**. mustn\'t là cấm, nghĩa khác hẳn.'],
          ['Perhaps it will rain this afternoon.', 'It may rain this afternoon.', ['It must rain this afternoon.', 'It is raining this afternoon.', 'It should rain this afternoon.'], 'Perhaps là có lẽ, không chắc: **may**. must là chắc chắn.'],
          ['This is my first visit to Hoi An.', 'I have never been to Hoi An before.', ['I have been to Hoi An once before.', 'I have never wanted to visit Hoi An.', 'I did not enjoy my first visit to Hoi An.'], 'Lần đầu tới = **trước đây chưa từng** tới. once before nghĩa là đã tới một lần.'],
          ['Although the shop was small, it had everything we needed.', 'The shop was small, but it had everything we needed.', ['The shop was small, so it had everything we needed.', 'The shop had everything because it was small.', 'The shop was too small to have what we needed.'], 'Hai ý trái ngược: Although = **but**. so và because biến thành quan hệ nhân quả.'],
          ['Mr Tam is too old to play football.', "Mr Tam is so old that he can't play football.", ['Mr Tam is old enough to play football.', "Mr Tam is not so old that he can't play football.", 'Mr Tam is so old that he can play football.'], '**too ... to** mang nghĩa phủ định: già quá nên không chơi được.'],
          ['My sister is interested in collecting stamps.', 'My sister enjoys collecting stamps.', ['My sister has stopped collecting stamps.', 'My sister avoids collecting stamps.', 'My sister has to collect stamps.'], 'be interested in = thích, hứng thú: **enjoy**.'],
          ['Turn off the computer if you are not using it.', "Don't leave the computer on when you are not using it.", ["Don't turn off the computer when you are not using it.", 'You must not use the computer when it is on.', 'The computer is off because you are not using it.'], 'Không dùng thì tắt = **đừng để máy bật**. leave ... on: để ở trạng thái bật.'],
          ['"Shall I carry your bag, Mrs Lan?" said Tuan.', "Tuan offered to carry Mrs Lan's bag.", ["Tuan asked Mrs Lan to carry his bag.", "Tuan refused to carry Mrs Lan's bag.", "Tuan promised Mrs Lan a new bag."], 'Shall I ...? là **ngỏ ý giúp**: offer to V. Người xách túi là Tuấn.'],
        ] as [string, string, string[], string][]).map(([s, a, w, why]) => q(3, `Chọn câu **cùng nghĩa** với câu đã cho.\n${s}`, a, w, 'Hiểu đúng sự thật trong câu gốc rồi thử từng đáp án: câu gốc đúng thì câu này có chắc đúng không?', why)) },
        { id: 'A9.13.08c', name: 'Viết lại câu', lv: [4], gen: retell },
      ],
    },
    {
      id: 'A9.13.09', title: 'Nối câu và viết câu từ gợi ý', use: 'Gộp hai câu ngắn, dựng câu hoàn chỉnh từ vài từ cho sẵn.', need: ['A9.9.03', 'A8.7.03'],
      core: [
        { fig: links, cap: 'Hỏi "hai ý này liên quan thế nào?" trước, chọn từ nối sau.' },
        '**Nối bằng who, which, whose:** tìm danh từ lặp lại, thay lần thứ hai bằng từ quan hệ, **bỏ** he, she, it, them, his, her.',
        '**Viết câu từ gợi ý:** (1) tìm chủ ngữ và động từ chính; (2) chọn thì; (3) chia các động từ còn lại: to V, V-ing; (4) thêm a, an, the, giới từ, số nhiều.',
      ],
      why: ['Từ nối cho người đọc biết hai ý liên quan thế nào. Đổi because thành although là đổi hẳn ý: "đi học vì ốm" và "đi học dù ốm".', 'which đã thay cho it nên giữ cả hai là nhắc một vật hai lần trong một mệnh đề.'],
      example: { ask: 'Viết câu từ gợi ý: My sister / keen / learn / play / guitar', steps: ['Chủ ngữ My sister; keen là tính từ nên cần động từ be: My sister **is** keen.', 'keen đi với **on**, sau giới từ là V-ing: on **learning**.', 'learn + **to V**: learning to play. Nhạc cụ có **the**: the guitar.', 'Câu đủ: My sister is keen on learning to play the guitar.'] },
      mistakes: ['Giữ hai từ nối: Because it rained, **so** we stayed in.', 'Giữ đại từ thừa: the pen which you gave me **it**.', 'Quên động từ be trước tính từ khi viết từ gợi ý: My sister keen on...'],
      kinds: [
        { id: 'A9.13.09a', name: 'Chọn từ nối', lv: [2], bank: ([
          ['We took a taxi _ there were no buses after midnight.', 'because', ['so', 'although', 'unless'], 'Chúng tôi đi taxi vì sau nửa đêm không còn xe buýt.', 'Vế sau là **lí do** của việc đi taxi.'],
          ['_ the heavy traffic, we got to the airport on time.', 'Despite', ['Although', 'Because of', 'However'], 'Dù đường đông, chúng tôi vẫn đến sân bay đúng giờ.', 'Hai ý **trái ngược** và sau chỗ trống là cụm danh từ: Despite. Although cần mệnh đề có động từ.'],
          ['The boy _ bike you borrowed is my cousin.', 'whose', ['who', 'which', 'his'], 'Cậu bé có chiếc xe đạp bạn mượn là em họ tôi.', 'bike là **của** cậu bé, đứng sát danh từ: whose.'],
          ['You will not understand the film _ you read the book first.', 'unless', ['if', 'because', 'so'], 'Bạn sẽ không hiểu phim nếu không đọc sách trước.', 'Không hiểu, **trừ khi** đọc sách trước: unless. Dùng if thì thành đọc sách rồi lại không hiểu.'],
          ['The music was _ loud that we could not hear each other.', 'so', ['such', 'too', 'very'], 'Nhạc to đến mức chúng tôi không nghe thấy nhau.', '**so** + tính từ + that. such cần danh từ theo sau.'],
          ['Wash your hands _ you start cooking.', 'before', ['while', 'until', 'since'], 'Hãy rửa tay trước khi bắt đầu nấu ăn.', 'Rửa tay phải xong **trước**: before.'],
          ['Some children love vegetables. _, my brother never eats them.', 'However', ['Therefore', 'Although', 'Because'], 'Có những đứa trẻ thích rau. Tuy nhiên, em trai tôi không bao giờ ăn.', 'Nối hai **câu riêng**, ý trái ngược, có dấu phẩy theo sau: However. Although không đứng một mình như vậy.'],
          ['The phone rang _ I was having a shower.', 'while', ['during', 'until', 'so'], 'Điện thoại reo khi tôi đang tắm.', 'Sau chỗ trống là mệnh đề đang diễn ra: **while**. during cần danh từ: during my shower.'],
        ] as Gap[]).map((g) => ask4(2, g)) },
        { id: 'A9.13.09e', name: 'Hai ý quan hệ thế nào?', lv: [1], bank: ([
          ['It was very cold. We did not go swimming.', 'lí do, kết quả', 'Lạnh là lí do, không đi bơi là kết quả. Có thể nối bằng so hoặc because.'],
          ['She is only ten. She can speak three languages.', 'trái ngược', 'Còn nhỏ mà nói được ba thứ tiếng: điều bất ngờ. Nối bằng but hoặc although.'],
          ['I met a girl. Her father is a pilot.', 'tả danh từ', 'Câu hai cho biết thêm về **a girl**; Her là của cô gái nên nối bằng whose.'],
          ['He finished his homework. Then he went out.', 'thời gian', 'Then báo việc nào trước, việc nào sau. Nối bằng after hoặc before.'],
          ['He studied hard. He failed the test.', 'trái ngược', 'Học chăm thì người ta nghĩ sẽ đỗ, nhưng kết quả ngược lại. Nối bằng although hoặc but.'],
          ['The bus broke down. We walked home.', 'lí do, kết quả', 'Xe hỏng nên phải đi bộ. Nối bằng so hoặc because.'],
        ] as [string, string, string][]).map(([two, a, why]): Q => { const all = ['lí do, kết quả', 'trái ngược', 'thời gian', 'tả danh từ']; return { lv: 1, ask: `Quan hệ rõ nhất giữa hai câu là gì?\n${two}`, field: { k: 'choice', options: [a, ...all.filter((x) => x !== a)], show: all }, steps: [why, 'Thử đặt từ nối vào giữa và dịch lại: câu xuôi nghĩa thì em xác định đúng.'] }; }) },
        { id: 'A9.13.09b', name: 'Nối hai câu', lv: [4], bank: [
          join('Lan was ill. She went to school.', 'although', 'Although Lan was ill, she went to school.', ['Although she was ill, Lan went to school.', 'Lan went to school although she was ill.'], 'trái ngược', 'Đặt although trước ý làm nền (bị ốm); không thêm but.'),
          join('Minh was very tired. He fell asleep on the bus.', 'so ... that', 'Minh was so tired that he fell asleep on the bus.', [], 'kết quả', 'so thay chỗ **very**; hết dấu chấm, nối bằng that.'),
          join('The woman is a nurse. She lives next door.', 'who', 'The woman who lives next door is a nurse.', ['The woman who is a nurse lives next door.'], 'tả danh từ', 'She là the woman: thay She bằng **who**, đặt cả mệnh đề ngay sau The woman.'),
          join('I have lost the pen. You gave it to me.', 'which', 'I have lost the pen which you gave to me.', ['I have lost the pen which you gave me.'], 'tả danh từ', 'it là the pen: thay bằng **which** và **bỏ it**.'),
          join('The boy is very sad. His dog ran away.', 'whose', 'The boy whose dog ran away is very sad.', [], 'tả danh từ', '**His** dog thành **whose** dog, đặt ngay sau The boy.'),
          join('I was doing the washing-up. I broke a glass.', 'while', 'I broke a glass while I was doing the washing-up.', ['While I was doing the washing-up, I broke a glass.', 'I broke a glass while doing the washing-up.', 'While doing the washing-up, I broke a glass.', 'While I was doing the washing up, I broke a glass.', 'I broke a glass while I was doing the washing up.'], 'thời gian', 'while đứng trước việc đang diễn ra làm nền.'),
          join('Finish your homework. Then you can watch TV.', 'after', 'You can watch TV after you finish your homework.', ['You can watch TV after you have finished your homework.', 'After you finish your homework, you can watch TV.', 'After you have finished your homework, you can watch TV.', 'You can watch TV after finishing your homework.', 'After finishing your homework, you can watch TV.'], 'thời gian', 'after đứng trước việc làm **trước** (xong bài tập). Không dùng will sau after.'),
          join('The traffic was heavy. We arrived on time.', 'despite', 'Despite the heavy traffic, we arrived on time.', ['We arrived on time despite the heavy traffic.', 'Despite heavy traffic, we arrived on time.', 'We arrived on time despite heavy traffic.', 'Despite the traffic being heavy, we arrived on time.', 'Despite the fact that the traffic was heavy, we arrived on time.', 'We arrived on time despite the fact that the traffic was heavy.'], 'trái ngược', 'Sau despite là danh từ: The traffic was heavy rút thành **the heavy traffic**.'),
          join('Ha Long Bay attracts many visitors. It is in Quang Ninh.', 'which', 'Ha Long Bay, which is in Quang Ninh, attracts many visitors.', ['Ha Long Bay, which attracts many visitors, is in Quang Ninh.'], 'tả danh từ', 'Ha Long Bay là tên riêng nên mệnh đề which đứng giữa **hai dấu phẩy**.'),
          join('You may miss the last bus. You should leave now.', 'if', "If you don't leave now, you may miss the last bus.", ["You may miss the last bus if you don't leave now.", "If you don't leave now, you will miss the last bus.", "If you don't leave now, you might miss the last bus.", "You will miss the last bus if you don't leave now.", "You should leave now if you don't want to miss the last bus.", "If you don't want to miss the last bus, you should leave now."], 'điều kiện', 'Muộn xe xảy ra khi **không** đi ngay, nên vế if phủ định.'),
        ] },
        { id: 'A9.13.09c', name: 'Viết câu từ gợi ý', lv: [3], bank: [
          cue('My sister / interested / learn / Korean', 'My sister is interested in learning Korean.', ['My sister is interested in learning the Korean language.', 'My sister was interested in learning Korean.'], 'interested là tính từ: thêm **is**; đi với **in** + V-ing.'),
          cue('We / live / this house / ten years (nay vẫn sống ở đó)', 'We have lived in this house for ten years.', ['We have been living in this house for ten years.'], 'Khoảng thời gian ten years kéo tới nay: **have lived ... for**; thêm giới từ **in**.'),
          cue('It / take / me / thirty minutes / walk / school / every day', 'It takes me thirty minutes to walk to school every day.', ['It takes me 30 minutes to walk to school every day.'], 'every day: **takes**. It takes + người + thời gian + **to V**; walk **to** school.'),
          cue('He / used / go fishing / his father / when / he / small', 'He used to go fishing with his father when he was small.', [], 'used **to go**: thói quen cũ; **with** his father; when he **was** small.'),
          cue('Would you mind / turn down / music?', 'Would you mind turning down the music?', ['Would you mind turning the music down?'], 'Would you mind + **V-ing**; thêm **the** vì là bản nhạc đang bật.'),
          cue('The Nile / one / long / rivers / world', 'The Nile is one of the longest rivers in the world.', ["The Nile is one of the world's longest rivers."], '**one of the** + so sánh nhất + danh từ số nhiều; **in the** world.'),
          cue('I / look forward / hear / you / soon', 'I am looking forward to hearing from you soon.', ['I look forward to hearing from you soon.'], 'look forward **to + V-ing**; hear **from** somebody: nhận tin của ai.'),
          cue('The film / boring / so / we / leave / early (quá khứ)', 'The film was boring, so we left early.', ['The film was so boring that we left early.'], 'Phim gây chán: **boring**; hai động từ ở quá khứ: **was, left**; dấu phẩy trước so.'),
        ] },
        { id: 'A9.13.09d', name: 'Chọn câu tạo từ gợi ý', lv: [3], bank: ([
          ['Mr Nam / stop / smoke / two years ago.', 'Mr Nam stopped smoking two years ago.', ['Mr Nam stopped to smoke two years ago.', 'Mr Nam has stopped smoking two years ago.', 'Mr Nam stopped smoking for two years ago.'], 'ago: quá khứ đơn. Bỏ thuốc: stop **V-ing**; stop to smoke là dừng lại để hút.'],
          ['She / not / old / enough / drive / car.', "She isn't old enough to drive a car.", ["She isn't enough old to drive a car.", "She doesn't old enough to drive a car.", "She isn't old enough for driving car."], 'tính từ + **enough** + to V; old là tính từ nên dùng **isn\'t**.'],
          ['English / speak / many countries / world. (chủ ngữ: People)', 'People speak English in many countries in the world.', ['People speaks English in many countries in the world.', 'People speak English at many countries on the world.', 'People are speak English in many countries of world.'], 'People số nhiều: **speak**; **in** many countries; **in the** world.'],
          ['The harder / you / work / more / successful / you / be.', 'The harder you work, the more successful you will be.', ['The harder you work, more successful you will be.', 'The harder you work, you will be the more successful.', 'The harder do you work, the more successful will you be.'], 'Hai vế đều mở đầu bằng **the + so sánh hơn**, rồi đến chủ ngữ và động từ, không đảo.'],
          ['I / not know / how / use / this machine.', "I don't know how to use this machine.", ["I don't know how use this machine.", "I don't know how do I use this machine.", "I don't know how using this machine."], 'từ để hỏi + **to V**.'],
          ['My parents / let / me / stay up late / Saturdays.', 'My parents let me stay up late on Saturdays.', ['My parents let me to stay up late on Saturdays.', 'My parents let me staying up late on Saturdays.', 'My parents let me stay up late in Saturdays.'], 'let + người + **V nguyên mẫu**; **on** + ngày.'],
        ] as [string, string, string[], string][]).map(([s, a, w, why]) => q(3, `Chọn câu đúng tạo từ gợi ý.\n${s}`, a, w, why, `Câu đúng: **${a}**`)) },
      ],
    },
    {
      id: 'A9.13.10', title: 'Điền từ vào thông báo và đoạn văn', use: 'Điền đúng cả khi đáp án nào trông cũng quen.', need: ['A9.12.03', 'A9.8.03'],
      core: [
        '**Đọc lướt cả bài trước**, chưa điền. Biết bài nói gì rồi mới quay lại từng chỗ trống.',
        { table: [['chỗ trống là', 'nhìn vào đâu', 'ví dụ'], ['từ loại', 'từ đứng trước và sau', 'closes for **cleaning**'], ['từ nối', 'quan hệ giữa hai ý', 'free, **but** you must book'], ['đại từ quan hệ', 'danh từ đứng trước', 'members **who** have cards'], ['từ chỉ lượng, other', 'danh từ đứng sau đếm được không', '**most** of the books'], ['kết hợp từ, giới từ', 'cả cụm', '**take** care of']] },
        '**Chọn câu còn thiếu:** đọc câu trước và câu sau chỗ trống; tìm đại từ (it, they, those days) và từ nối (However, Instead) xem chúng nhắc lại điều gì.',
      ],
      why: ['Trong đoạn văn, câu sau thường nhắc lại ý câu trước bằng it, they, this. Vì vậy một chỗ trống có thể chỉ giải được nhờ câu đứng sau nó.'],
      example: { ask: `Điền một từ: Some students walk to school, while ${GAP} go by bus. (other, others, another, the other)`, steps: ['Sau chỗ trống là động từ go số nhiều, không có danh từ: cần một từ **đứng một mình** nghĩa là "những người khác".', '**others** = other students. other phải có danh từ theo sau; another là số ít.'] },
      mistakes: ['Điền từng câu một, không đọc tiếp nên bỏ lỡ manh mối ở câu sau.', 'Chọn từ nối theo thói quen, không xét hai ý thuận hay ngược.', 'Lẫn other, others, another, the other.'],
      kinds: [
        { id: 'A9.13.10a', name: 'Điền từ vào thông báo, thư', lv: [2], bank: [
          ...read(CLOZE.club, [
            hole(2, 1, 'looking', ['seeing', 'joining', 'finding'], 'Sau chỗ trống là **for**: look for new members, tìm thành viên mới.', 'find cũng là tìm (tìm thấy) nhưng không đi với for; join là tham gia, thành viên mới mới là người tham gia.'),
            hole(2, 2, 'on', ['in', 'at', 'to'], '**on** + ngày, kể cả buổi của một ngày cụ thể: on Saturday mornings.', 'in chỉ dùng khi không có tên ngày: in the morning.'),
            hole(2, 3, 'but', ['so', 'because', 'or'], 'Không cần kinh nghiệm **nhưng** phải đủ 12 tuổi: hai ý ngược nhau.', 'so báo kết quả, mà tuổi không phải kết quả của việc không cần kinh nghiệm.'),
            hole(2, 4, 'fill', ['make', 'do', 'keep'], '**fill in** the form: điền vào đơn.', 'Ba từ kia không đi với in the form theo nghĩa này.'),
          ]),
          ...read(CLOZE.pool, [
            hole(2, 1, 'cleaning', ['clean', 'cleaned', 'cleaner'], 'Sau giới từ for cần danh từ hoặc V-ing: closes for **cleaning**, đóng cửa để dọn vệ sinh.', 'cleaner là người dọn dẹp hoặc sạch hơn.'),
            hole(2, 2, 'for', ['of', 'with', 'to'], 'be sorry **for** something: xin lỗi về việc gì.', 'sorry to đi với động từ: sorry to tell you.'),
            hole(2, 3, 'who', ['which', 'whose', 'they'], 'Members là **người**, sau chỗ trống là động từ have: who.', 'they làm câu có hai chủ ngữ.'),
            hole(2, 4, 'for', ['in', 'by', 'with'], '**for free** = không mất tiền.'),
          ]),
          ...read(CLOZE.mail, [
            hole(2, 1, 'got', ['get', 'getting', 'gotten'], 'this morning đã qua khi Chi viết: quá khứ đơn **got**.', 'Chỉ có chủ ngữ I, không có have hay am, nên không dùng gotten, getting.'),
            hole(2, 2, 'inviting', ['invite', 'invited', 'to invite'], 'Thank you for + **V-ing**.', 'Sau giới từ for không dùng to V.'),
            hole(2, 3, 'take', ['make', 'look', 'do'], '**take care of** = look after: trông nom.', 'look đi với after, không đi với care of.'),
            hole(2, 4, 'little', ['few', 'small', 'many'], '**a little later**: muộn hơn một chút. a little bổ nghĩa cho so sánh hơn.', 'a few đi với danh từ đếm được.'),
          ]),
        ] },
        { id: 'A9.13.10d', name: 'Chỗ trống này hỏi gì?', lv: [1], bank: [
          ...([
            ['The woman _ lives next door is a dentist.', 'đại từ quan hệ', 'Chỗ trống đứng sau danh từ **The woman** và nối thêm mệnh đề lives next door: who.'],
            ['I was tired, _ I went to bed early.', 'từ nối', 'Hai vế đều đủ chủ ngữ và động từ, cần từ nối: so.'],
            ['We have a test _ Monday.', 'giới từ', 'Trước tên ngày cần giới từ: on.'],
            ['There is not _ sugar in this tea.', 'từ chỉ lượng', 'Trước danh từ không đếm được sugar: much.'],
            ['My sister often listens _ music in the evening.', 'giới từ', 'Cụm listen **to** something.'],
            ['We stayed at home _ it was raining.', 'từ nối', 'Nối kết quả với lí do: because.'],
          ] as [string, string, string][]).map(([t, a, why]): Q => { const all = ['từ nối', 'đại từ quan hệ', 'giới từ', 'từ chỉ lượng']; return { lv: 1, ask: `Chỗ trống cần loại từ nào?\n${t.replace('_', GAP)}`, field: { k: 'choice', options: [a, ...all.filter((x) => x !== a)], show: all }, steps: [why, 'Xác định loại từ trước thì loại được ngay những đáp án khác loại.'] }; }),
        ] },
        { id: 'A9.13.10b', name: 'Điền từ vào đoạn văn', lv: [3], bank: [
          ...read(CLOZE.lib, [
            hole(3, 1, 'most', ['much', 'almost', 'every'], '**most of the** + danh từ số nhiều: hầu hết sách.', 'much đi với danh từ không đếm được; almost không đứng trước of; every of không dùng.'),
            hole(3, 2, 'made', ['did', 'took', 'went'], 'make a corner: tạo ra một góc. painted, **made** and invited: ba việc cùng ở quá khứ đơn.', 'did, took không đi với a corner theo nghĩa tạo ra.'),
            hole(3, 3, 'their', ['them', 'his', 'theirs'], 'Trước danh từ work cần tính từ sở hữu, thay cho **writers** (số nhiều): their.', 'theirs không đứng trước danh từ.'),
            hole(3, 4, 'which', ['that', 'who', 'whose'], 'Thay cho the library, đứng giữa **hai dấu phẩy**: which.', 'Sau dấu phẩy không dùng that làm đại từ quan hệ.'),
            hole(3, 5, 'others', ['other', 'another', 'the other'], 'Some ..., while **others** ...: một số người, những người khác. others đứng một mình.', 'other cần danh từ theo sau; another là số ít, không hợp với come.'),
            hole(3, 6, 'but', ['and', 'so', 'or'], '**not only ... but also**: không chỉ mà còn. Nhìn ra cặp từ not only ở phía trước là chọn được.'),
          ]),
          ...read(CLOZE.sleep, [
            hole(3, 1, 'because', ['although', 'so', 'unless'], 'Nhiều bài tập, dùng điện thoại là **lí do** đi ngủ muộn.', 'so đứng trước kết quả, mà đây là nguyên nhân.'),
            hole(3, 2, 'As a result', ['However', 'For example', 'In contrast'], 'Ngủ muộn dẫn tới mệt mỏi: **kết quả**.', 'However, In contrast báo ý ngược lại; đây không phải ví dụ.'),
            hole(3, 3, 'it', ['that', 'them', 'this'], 'find **it** + tính từ + to V: thấy việc gì khó. it thay cho to remember the lessons.'),
            hole(3, 4, 'to sleep', ['sleep', 'sleeping', 'slept'], 'advise + người + **to V**.', 'advise + V-ing chỉ dùng khi không nhắc tới người.'),
            hole(3, 5, 'before', ['after', 'until', 'since'], 'Tắt điện thoại một tiếng **trước** khi ngủ thì mới dễ ngủ.', 'after you go to bed trái với lời khuyên đi ngủ sớm.'),
            hole(3, 6, 'instead', ['because', 'out', 'ahead'], '**instead of** + V-ing: thay vì. Đọc sách thay vì xem video.', 'because of nêu lí do, không hợp nghĩa.'),
          ]),
          ...read(CLOZE.fans, [
            hole(3, 1, 'famous', ['proud', 'interested', 'afraid'], 'be **famous for**: nổi tiếng về.', 'proud, afraid đi với of; interested đi với in.'),
            hole(3, 2, 'Although', ['Because', 'Despite', 'However'], 'Vất vả **nhưng** thích: hai ý ngược nhau, sau chỗ trống là mệnh đề the work is hard.', 'Despite cần danh từ; However không nối hai vế trong một câu.'),
            hole(3, 3, 'takes', ['spends', 'costs', 'needs to'], 'Vật **takes** + thời gian + to V: mỗi chiếc quạt mất hai tiếng.', 'spend cần chủ ngữ là người; cost dùng cho tiền.'),
            hole(3, 4, 'used to', ['use to', 'are used to', 'were used to'], 'In the past và Nowadays đối lập: thói quen cũ dùng **used to + V**.', 'be used to là quen với, theo sau là V-ing.'),
            hole(3, 5, 'buy', ['sell', 'borrow', 'earn'], 'Chủ ngữ là **customers**, khách hàng, nên mua.', 'sell là việc của dân làng.'),
            hole(3, 6, 'generation', ['direction', 'invention', 'tradition'], 'the young **generation**: thế hệ trẻ, những người sẽ giữ nghề.', 'tradition là truyền thống, không tự giữ được nghề.'),
          ]),
          gaps(3, `Viết **một từ** vào mỗi chỗ trống.\n(1) ${GAP} my neighbour, Mr Ba, is seventy years old, he still swims in the river every morning. He started when he was ten and has never stopped (2) ${GAP} then. He says that swimming is the (3) ${GAP} medicine in the world: it is free and it makes him happy. Last summer, he taught ten children in our street (4) ${GAP} to swim. I was one (5) ${GAP} them.`, [['(1)', 'Although', ['Though', 'While']], ['(2)', 'since'], ['(3)', 'best', ['cheapest', 'greatest']], ['(4)', 'how'], ['(5)', 'of']], '(1) Bảy mươi tuổi mà vẫn bơi: hai ý trái ngược, chỗ trống đứng đầu câu nên dùng **Although**. (2) has never stopped **since** then: từ đó tới nay. (3) the ... in the world: so sánh nhất, **best**.', '(4) teach somebody **how to** swim. (5) one **of** them: một trong số đó.'),
        ] },
        { id: 'A9.13.10c', name: 'Chọn câu còn thiếu', lv: [4], bank: [
          ...read(bike, [
            gapLine(1, BIKE, 'Câu sau giải thích vì sao khó: đường đông, sợ xe tải. Vậy chỗ trống nói **lúc đầu không dễ**.', 'Câu về mưa không liên quan đến xe tải.'),
            gapLine(2, BIKE, 'It thay cho **another way along the river** ở câu trước: đường đó lâu hơn nhưng an toàn hơn.', 'Câu sau nói giờ rất thích đi, hợp với việc đã an toàn.'),
            gapLine(3, BIKE, 'Trước chỗ trống là sức khỏe, sau là These days hiếm khi ốm: chỗ trống phải nói **ngày trước hay ốm**, used to đối lập với These days.'),
            gapLine(4, BIKE, 'Câu trước báo có vấn đề; câu sau có **On those days** và áo mưa: chỗ trống nói về những hôm mưa to.'),
          ]),
          ...read(radio, [
            gapLine(1, RADIO, 'Câu sau bắt đầu bằng **They** chọn bài hát, viết tin: They phải là nhóm người vừa nhắc, Six students.', 'They không thể thay cho một đài phát thanh, vì đó là danh từ số ít chỉ vật.'),
            gapLine(2, RADIO, 'Câu sau kể tay run, đọc quá nhanh: **ngày đầu tệ hại**.'),
            gapLine(3, RADIO, 'Câu trước có did not laugh; **Instead** nghĩa là thay vì cười, họ cho lời khuyên. Câu sau trích đúng lời khuyên đó.'),
            gapLine(4, RADIO, 'Câu sau nói giờ dám nói trước toàn trường: kết quả của việc **tự tin hơn**.'),
          ]),
        ] },
      ],
    },
    {
      id: 'A9.13.11', title: 'Sắp xếp câu thành đoạn, hội thoại, thư', use: 'Tìm câu mở đầu rồi lần theo đại từ và từ chỉ trình tự.', need: ['A9.13.06'],
      core: [
        '**Bước 1, tìm câu mở đầu:** câu giới thiệu chủ đề, gọi thẳng tên người, vật. Câu có **it, they, this, however, then** thường phải dựa vào ý trước nên khó đứng đầu.',
        '**Bước 2, lần theo manh mối:**',
        { table: [['manh mối', 'cho biết'], ['a bird, rồi the bird, it', 'nhắc lần đầu dùng a, lần sau dùng the, it'], ['First, Then, After that, Finally', 'thứ tự các bước'], ['However, Instead', 'câu ngay trước nói ý ngược lại'], ['As a result, So', 'câu ngay trước là nguyên nhân'], ['two weeks later, now', 'thứ tự thời gian']] },
        '**Thư:** Dear ..., rồi lí do viết, chi tiết, lời hẹn hoặc mong tin, lời chào cuối, tên.',
        '**Hội thoại:** câu hỏi đi liền với câu trả lời của nó.',
      ],
      why: ['Người viết chỉ dùng it, they khi người đọc đã biết đó là ai, cái gì. Vì vậy mỗi đại từ là một mũi tên chỉ về câu trước.'],
      example: { ask: 'Sắp xếp: (a) It was very thin and hungry. (b) Yesterday, I found a cat outside our gate. (c) So I gave it some rice and fish.', steps: ['(a) có It, (c) có So và it nên không mở đầu. (b) nhắc **a cat** lần đầu: câu mở.', '(c) là kết quả của việc con mèo đói, nên đứng sau (a).', 'Thứ tự: b, a, c.'] },
      mistakes: ['Chọn câu mở đầu có it, they, however mà chưa biết chúng nhắc tới gì.', 'Đặt câu hỏi và câu trả lời xa nhau trong hội thoại.', 'Xếp xong không đọc lại cả đoạn.'],
      trick: [{ name: 'Loại câu mở đầu không thể', body: 'Khi đề cho sẵn các thứ tự, gạch ngay những thứ tự bắt đầu bằng câu có it, they, however, then. Thường chỉ còn một hoặc hai lựa chọn.', because: 'Các từ này phải dựa vào ý đã nói trước.', when: 'Dùng cho đoạn văn. Thư và hội thoại có câu mở riêng như Dear ..., Hi ...; It was raining ... (nói thời tiết) vẫn mở đầu được.' }],
      kinds: [
        { id: 'A9.13.11a', name: 'Tìm câu mở đầu, câu nối', lv: [1, 2], bank: [
          q(1, 'Câu nào hợp nhất để **mở đầu** một đoạn văn?', 'My uncle has a small farm near Da Lat.', ['He grows strawberries on it.', 'However, the work is very hard.', 'Then he takes them to the market.'], 'Câu này giới thiệu người và nơi chốn bằng danh từ đầy đủ.', 'He, However, Then đều cần một ý đứng trước.'),
          q(1, 'Câu nào hợp nhất để **mở đầu** một đoạn văn?', 'Learning to cook is useful for teenagers.', ['They also save money by doing this.', 'For example, they can make breakfast.', 'As a result, they eat more healthily.'], 'Câu chủ đề nêu ý chung cho cả đoạn.', 'also, For example, As a result nối tiếp một ý đã có.'),
          q(1, 'Câu nào hợp nhất để **kết thúc** một lá thư cho bạn?', 'I hope to hear from you soon.', ['Thank you for your last letter.', 'I am writing to tell you some news.', 'How are you and your family?'], 'Mong nhận tin là lời **kết thư**.', 'Cảm ơn về lá thư trước, hỏi thăm, nêu lí do viết đều nằm ở đầu thư.'),
          q(1, 'Từ nào thường mở đầu **bước cuối cùng** trong một bài hướng dẫn?', 'Finally', ['First', 'Next', 'However'], 'First: trước tiên; Next: tiếp theo; **Finally**: cuối cùng.', 'However nối hai ý trái ngược, không chỉ thứ tự.'),
          q(2, 'Câu nào đứng ngay **sau** câu này?\nThe café was full, and there were no free tables.', 'So we bought our drinks and sat in the park.', ['However, there was nowhere to sit.', 'It opens at seven every morning.', 'For example, the café sells good tea.'], 'Hết bàn dẫn tới kết quả mua mang đi: **So**.', 'nowhere to sit cùng chiều với hết bàn nên không dùng However.'),
          q(2, 'Câu nào đứng ngay **trước** câu này?\nInstead, they gave their seats to the old couple.', 'The students did not sit down.', ['The students were very tired.', 'The bus arrived ten minutes late.', 'The old couple got off the bus.'], '**Instead**: thay vì việc vừa nói. Họ không ngồi, thay vào đó nhường ghế.', 'Ba câu kia không nói một việc mà họ đã bỏ qua.'),
          q(2, 'Chọn thứ tự đúng để thành đoạn văn.\na. They were worth more than ten dollars each.\nb. Last year, my grandfather opened an old box under his bed.\nc. Inside, he found three stamps from 1950.', 'b, c, a', ['a, b, c', 'b, a, c', 'c, b, a'], 'b nhắc **an old box** lần đầu nên mở đoạn. Inside (bên trong hộp) đứng sau b.', 'They là three stamps nên a đứng sau c.'),
          q(2, 'Chọn thứ tự đúng để thành đoạn hội thoại.\na. It is in room 12, on the second floor.\nb. Excuse me, where is the science lab?\nc. Thank you. I will take the stairs.', 'b, a, c', ['a, b, c', 'b, c, a', 'c, a, b'], 'Hỏi đường, chỉ đường, rồi cảm ơn.', 'c nhắc cầu thang vì a vừa nói ở tầng trên.'),
          q(2, 'Chọn thứ tự đúng để thành đoạn văn.\na. However, he practised for an hour every evening.\nb. My cousin joined the school chess club last year.\nc. In May, he won his first competition.\nd. At first, he lost every game.', 'b, d, a, c', ['b, a, d, c', 'd, b, a, c', 'b, c, d, a'], 'b giới thiệu người và việc. At first: lúc đầu thua.', '**However** ngược với việc thua, nên a đứng ngay sau d; kết quả ở tháng Năm là c.'),
        ] },
        { id: 'A9.13.11b', name: 'Sắp xếp thành đoạn văn', lv: [3], bank: [
          order(3, 'Sắp xếp các câu thành đoạn văn hướng dẫn.', ['My grandmother makes the best lemon tea in our street.', 'First, she boils some water with a few slices of ginger.', 'While the water is getting hot, she cuts two fresh lemons.', 'Then she adds the lemon juice and some honey to the pot.', 'Finally, she lets the tea cool for an hour and puts in some ice.'], 'Câu giới thiệu đứng đầu. First: đun nước; While the water is getting hot: trong lúc đó cắt chanh.', 'Phải cắt chanh rồi mới có nước cốt để cho vào (Then). Finally là bước cuối.'),
          order(3, 'Sắp xếp các câu thành một câu chuyện.', ['Last Sunday, my brother and I found a small bird under our mango tree.', 'It could not fly because there was a cut on its wing.', 'We put it in a warm box and called an animal doctor.', 'She told us to give it water and keep it away from our cat.', 'Two weeks later, the bird was strong again, and we opened the box.', "It sat on my brother's hand for a moment and then flew away."], '**a small bird** được nhắc lần đầu ở câu mở; It ngay sau đó.', '**She** là bác sĩ thú y vừa gọi. Two weeks later rồi mới bay đi.'),
          order(3, 'Sắp xếp các câu thành đoạn văn khuyên cách đọc sách.', ['Reading in a foreign language is a good way to learn new words.', 'To begin with, choose a short book which is not too difficult.', 'When you meet a new word, do not look it up at once.', 'Instead, try to guess its meaning from the sentence.', 'If you still do not understand it, use a dictionary.', 'After a few books, you will need that dictionary less and less.'], 'Câu chủ đề, rồi To begin with: bước đầu là chọn sách.', '**Instead** ngược với do not look it up. still do not understand đến sau khi đã thử đoán; that dictionary nhắc lại a dictionary.'),
          order(3, 'Sắp xếp các câu thành đoạn văn về một thay đổi.', ['Many people in our town used to go to work by motorbike.', 'As a result, the roads were crowded and the air was dirty.', 'Three years ago, the town bought twenty electric buses to solve this problem.', 'At first, only a few passengers used them.', 'However, more and more people now leave their motorbikes at home.', 'The streets have become quieter, and we can breathe more easily.'], 'As a result là hậu quả của việc ai cũng đi xe máy. **this problem** là đường đông, không khí bẩn.', '**them** là hai mươi xe buýt. However ngược với only a few; câu cuối nêu kết quả tốt.'),
          order(3, 'Sắp xếp các câu thành đoạn văn kể về một ngày.', ['I will never forget my first day as a volunteer at the animal centre.', 'When I arrived, a woman gave me a pair of rubber boots.', 'I put them on, and she took me to a yard with thirty dogs.', 'They all ran towards me at the same time, and I nearly fell over.', 'By lunchtime, I knew most of their names.', 'That evening, I told my parents that I wanted a job with animals.'], 'Câu đầu giới thiệu cả ngày. **them** là đôi ủng; **she** là người phụ nữ vừa nhắc.', '**They** là ba mươi con chó. By lunchtime, That evening chỉ thứ tự thời gian.'),
        ] },
        { id: 'A9.13.11c', name: 'Sắp xếp thành thư', lv: [3], bank: [
          loosely(order(3, 'Sắp xếp các phần thành một lá thư cảm ơn.', ['Dear Aunt Hoa,', 'Thank you very much for the bike you sent me for my birthday.', 'I ride it to school every day, and it is much faster than my old one.', 'Mum says that you are coming to visit us next month.', 'When you are here, I will show you my favourite road by the river.', "I can't wait to see you.", 'Love,\nNhi'], 'Lời chào, rồi lí do viết thư: cảm ơn về chiếc xe. **it** là chiếc xe.', '**When you are here** dựa vào tin dì sắp tới thăm. Lời mong gặp cũng phải sau tin này và trước chữ kí.'), [[], [0], [1], [2], [3], [3], [4, 5]]),
          order(3, 'Sắp xếp các phần thành một lá thư hỏi thông tin.', ['Dear Sir or Madam,', 'I am writing to ask about the summer English course on your website.', 'Firstly, could you tell me how much it costs?', 'Secondly, I would like to know how many students there are in each class.', 'If there are still places, please send me a form.', 'I look forward to hearing from you.', 'Yours faithfully,\nTran Minh Anh'], 'Thư trang trọng: nêu lí do viết ngay câu đầu. **it** là khóa học.', 'Firstly, Secondly là hai câu hỏi; sau đó mới xin đơn. Dear Sir or Madam đi với Yours faithfully.'),
          loosely(order(3, 'Sắp xếp các phần thành một lá thư mời.', ['Hi Ben,', 'How are you? I hope your exams went well.', 'I am writing to invite you to our village festival on 12 March.', 'There will be a boat race in the morning and folk songs in the evening.', "You can stay at my house after the songs, so you don't have to find a hotel.", 'Let me know by Friday if you can come.', 'Best wishes,\nDuc'], 'Thư cho bạn: hỏi thăm trước, rồi lời mời, rồi chương trình.', '**after the songs** dựa vào câu tả chương trình buổi tối. Hẹn trả lời đứng gần cuối.'), [[], [0], [1], [2], [3], [3], [4, 5]]),
          order(3, 'Sắp xếp các phần thành một lá thư xin lỗi.', ['Dear Ms Lan,', 'I am sorry that I missed your lesson yesterday.', 'I had a bad cold, and the doctor told me to stay in bed.', 'I feel better today, and Mai has shown me what you taught.', 'However, there is one exercise that I still do not understand.', 'Could you explain it to me after class tomorrow?', 'Yours sincerely,\nNam'], 'Xin lỗi, nêu lí do (bị ốm), rồi mới tới hôm nay đã khá hơn.', '**However** ngược với việc đã được Mai chỉ bài; **it** là bài tập chưa hiểu.'),
        ] },
      ],
    },
    {
      id: 'A9.13.12', title: 'Biển báo, thông báo, mục từ điển', use: 'Hiểu đúng ý của biển, tờ thông báo và đọc được một mục từ điển Anh - Anh.', need: ['A9.3.04'],
      core: [
        { table: [['trên biển', 'nghĩa là'], ['NO + V-ing / danh từ', "You mustn't ... (cấm)"], ['KEEP OFF, KEEP OUT', 'không giẫm lên, không vào'], ['... ONLY', 'chỉ ... mới được'], ['OUT OF ORDER', 'máy, thang máy đang hỏng'], ['MIND, BEWARE OF, CAUTION', 'coi chừng'], ['IN PROGRESS', 'đang diễn ra'], ['FREE OF CHARGE', 'miễn phí']] },
        { table: [['kí hiệu trong từ điển', 'nghĩa là'], ['[C], [U]', 'danh từ đếm được, không đếm được'], ['[T], [I]', 'động từ cần tân ngữ, không cần tân ngữ'], ['sb, sth', 'somebody (ai đó), something (cái gì đó)'], ['(on sth)', 'phần trong ngoặc có thể bỏ'], ['n, v, adj, adv', 'danh, động, tính, trạng từ']] },
        '**Điền từ theo mục từ điển:** xác định từ loại cần điền, tìm đúng cụm in đậm khớp với các từ quanh chỗ trống, rồi **chia động từ** và đổi sb, sb\'s cho hợp câu.',
      ],
      why: ['Biển báo bỏ bớt chủ ngữ, mạo từ, động từ be cho ngắn. Khi hiểu, em thêm lại các phần đó: OUT OF ORDER = This machine is out of order.'],
      example: { ask: `Mục từ: **attention** noun [U]: **pay attention (to sb / sth)**: listen or watch carefully. Điền: Yesterday, Hung did badly because he did not ${GAP} the teacher.`, steps: ['Sau did not là động từ nguyên mẫu, sau chỗ trống là the teacher (sb): cụm **pay attention to sb**.', 'Ngoặc (to sb) chỉ bỏ được khi không nhắc tới ai; ở đây có the teacher nên phải giữ **to**.', 'Kết quả: did not **pay attention to** the teacher.'] },
      mistakes: ['Đoán theo một từ quen: thấy FREE là nghĩ miễn phí. SUGAR-FREE là không có đường.', 'Chép nguyên sb, sth vào câu. Phải thay bằng người, vật cụ thể: take **his** advice.', 'Thấy [U] mà vẫn thêm s hoặc a: an advice.'],
      kinds: [
        { id: 'A9.13.12a', name: 'Hiểu biển báo', lv: [1, 2], bank: [
          ...drawn(SIGNS.grass, [q(1, 'Biển này có nghĩa là gì?', 'You must not walk on the grass.', ['You have to cut the grass.', 'You can sit on the grass.', 'You must keep the grass wet.'], '**keep off** the grass: không giẫm lên cỏ.')]),
          ...drawn(SIGNS.staff, [q(1, 'Biển này có nghĩa là gì?', 'Visitors cannot go past this point.', ['Staff must not go past this point.', 'Visitors must ask staff to come here.', 'Only visitors can go past this point.'], 'staff only: **chỉ nhân viên**, nên khách không được vào.')]),
          ...drawn(SIGNS.phone, [q(1, 'Biển này có nghĩa là gì?', "You mustn't use your phone here.", ["You don't have to bring a phone.", 'You can charge your phone here.', 'You should buy a new phone.'], 'Vòng tròn đỏ gạch chéo là **cấm**: must not.', "don't have to chỉ là không cần.")]),
          ...drawn(SIGNS.swim, [q(1, 'Biển này có nghĩa là gì?', 'Swimming is not allowed.', ['Swimming lessons start here.', 'You should swim carefully.', 'Only good swimmers can swim.'], 'Gạch chéo trên hình người bơi: **cấm bơi**, với cả người bơi giỏi.')]),
          ...drawn(SIGNS.dog, [q(1, 'Biển này có nghĩa là gì?', 'You cannot bring your dog in.', ['Be careful of the dog.', 'You can buy a dog here.', 'Dogs must stay with their owners.'], 'Gạch chéo trên hình con chó: **không mang chó vào**.', 'Coi chừng chó là BEWARE OF THE DOG, không có gạch chéo.')]),
          ...drawn(SIGNS.slip, [q(2, 'Biển này khuyên em làm gì?', 'Walk slowly because the floor may be wet.', ['Do not walk here because the floor is broken.', 'Run quickly because the floor is hot.', 'Take off your shoes before you walk.'], 'Biển tam giác là **cảnh báo**, không phải cấm: coi chừng trượt.')]),
          ...drawn(SIGNS.lift, [q(2, 'Em thấy biển này cạnh thang máy. Biển có nghĩa là gì?', 'The lift is not working.', ['The lift is only for staff.', 'The stairs are not safe.', 'The lift goes up only.'], '**out of order** = hỏng, nên phải đi thang bộ.')]),
          ...drawn(SIGNS.paint, [q(2, 'Em thấy biển này trên ghế ở công viên. Em nên làm gì?', 'Do not sit there yet.', ['Paint the bench again.', 'Dry the bench and sit down.', 'Keep your drink away from it.'], '**wet paint**: sơn còn ướt, ngồi vào sẽ bẩn quần áo.')]),
          ...drawn(SIGNS.adult, [q(2, 'Ai phải đi cùng người lớn?', 'An, who is 11', ['Binh, who is 12', 'Chi, who is 14', 'Dung, who is 18'], '**under 12** là dưới 12 tuổi, không tính người đủ 12.')]),
          ...drawn(SIGNS.sale, [q(2, 'Cuối tuần này em mang ba cái áo giống nhau ra quầy. Em trả tiền mấy cái?', 'two', ['one', 'three', 'none'], 'Mua hai tặng một: **lấy ba, trả hai**.')]),
          ...drawn(SIGNS.exam, [q(2, 'Vì sao người ta muốn mọi người im lặng?', 'Students are taking an exam now.', ['An exam will start tomorrow.', 'Students have finished an exam.', 'Someone is marking exam papers.'], '**in progress** = đang diễn ra.')]),
          ...drawn(SIGNS.mind, [q(2, 'Biển này thường ở đâu?', 'above a low door', ['beside a deep lake', 'on a wet floor', 'in a quiet library'], 'mind your head: **coi chừng đụng đầu**, nên treo ở cửa thấp, trần thấp.', 'Sàn ướt thì ghi CAUTION, WET FLOOR.')]),
        ] },
        { id: 'A9.13.12b', name: 'Hiểu thông báo, tin nhắn', lv: [2], bank: [
          ...read(NOTES.library, [
            q(2, 'You return one book two days late. How much do you pay?', '4,000 dong', ['2,000 dong', '5,000 dong', 'nothing'], 'Hai nghìn đồng **mỗi ngày** cho mỗi cuốn; trả muộn hai ngày thì là bốn nghìn đồng.'),
            q(2, 'What is the notice mainly about?', 'when to give books back', ['how to find new books', 'where to buy old books', 'why the library is closing'], 'Câu đầu: **Please return your books by Friday**. Ngày đóng cửa chỉ là thông tin thêm.'),
          ]),
          ...read(NOTES.cat, [
            q(2, 'What should you do if you see Mun?', 'phone Ms Dao', ['catch him gently', 'give him some food', 'take him to a doctor'], '**Just call Ms Dao**; bài dặn đừng cố bắt vì mèo nhút nhát.'),
            q(2, 'Which cat is Mun?', 'a black cat with one white foot', ['a white cat with one black foot', 'a black cat with four white feet', 'a black and white cat with long hair'], '**He is black with one white foot.** Đọc đúng màu nào là màu chính.'),
          ]),
          ...read(NOTES.train, [
            q(2, 'What has changed?', 'the platform', ['the time', 'the price', 'the date'], '**Platform 4, not Platform 2**. Giờ 8:15 giữ nguyên, vé không phải đổi.'),
            q(2, 'You have a ticket for this train. What do you have to do?', 'go to Platform 4', ['buy a new ticket', 'wait at Platform 2', 'get on at Hai Duong'], 'You **do not have to** change your tickets: không cần đổi vé. Chỉ cần ra đúng sân ga số 4.'),
          ]),
          ...read(NOTES.trip, [
            q(2, 'Why is the trip on Thursday?', 'The museum is closed on Wednesdays.', ['Mr Long is busy on Wednesday.', 'The bus is free on Thursday.', 'The museum is cheaper on Thursdays.'], '**because the museum closes on Wednesdays.**'),
            q(2, 'What do students not need to bring?', 'water', ['lunch', 'food and drinks', 'any food'], 'Bảo tàng cho nước miễn phí nên **không mang đồ uống**, nhưng vẫn phải mang bữa trưa.'),
          ]),
        ] },
        { id: 'A9.13.12c', name: 'Đọc mục từ điển', lv: [2, 3], bank: [
          ...read(ENTRY.advice, [
            q(2, 'Kí hiệu [U] cho biết câu nào **sai**?', 'He gave me an advice.', ['He gave me some advice.', 'He gave me a piece of advice.', 'He gave me good advice.'], '[U] = không đếm được, nên không đi với **an** và không thêm s.'),
            typed(3, `Dùng mục từ trên, viết **hai từ** vào chỗ trống.\nMy brother did not ${GAP} advice, and now he has no money left. (lời khuyên của tôi)`, 'take my', ['follow my'], 'Sau did not là động từ nguyên mẫu, cụm **take / follow sb\'s advice**: nghe theo lời khuyên của ai.', 'Thay sb\'s bằng tính từ sở hữu: **take my** advice (hoặc follow my advice).'),
            typed(3, `Dùng mục từ trên, viết **hai từ** vào chỗ trống.\nLet me give you a ${GAP} advice: start early.`, 'piece of', [], 'Muốn đếm advice phải dùng cụm **a piece of** advice.', 'Cả câu: Let me give you a **piece of** advice: start early.'),
          ]),
          ...read(ENTRY.waste, [
            typed(3, `Dùng mục từ trên, viết **ba từ** vào chỗ trống.\nWe ate all the food, so nothing ${GAP}.`, 'went to waste', [], 'Cụm khớp nghĩa: **go to waste**, bị bỏ phí.', 'ate ở quá khứ nên go đổi thành **went**.'),
            typed(3, `Dùng mục từ trên, viết **ba từ** vào chỗ trống.\nPlease do not ${GAP} computer games. Your exam is next week! (**time**)`, 'waste time on', ['waste time playing'], 'Sau do not là động từ nguyên mẫu, cụm **waste sth on sth**: lãng phí cái gì vào việc gì.', 'sth ở đây là time, còn computer games là thứ hai sau on: **waste time on** computer games.'),
            q(3, 'Trong câu "The factory puts its waste into the river", từ waste có nghĩa số mấy và thuộc loại nào?', 'danh từ, nghĩa 2', ['danh từ, nghĩa 1', 'động từ, có tân ngữ', 'tính từ, đứng sau its'], 'Sau its là danh từ. Thứ đổ xuống sông là **đồ thải đi**: nghĩa 2.', 'Nghĩa 1 là sự lãng phí thời gian, tiền bạc.'),
          ]),
          ...read(ENTRY.apology, [
            typed(3, `Dùng mục từ trên, viết **một từ** vào chỗ trống.\nThe waiter apologised ${GAP} us for the cold soup.`, 'to', [], 'apologise **to sb** for sth: us là người (sb) nên đi với to.', 'for đi với việc gây lỗi: the cold soup.'),
            typed(3, `Dùng mục từ trên, viết **hai từ** vào chỗ trống.\nShe was still angry and did not accept ${GAP}. (của tôi)`, 'my apology', ['my apologies'], 'accept **sb\'s** apology: thay sb\'s bằng tính từ sở hữu **my**.', 'did not là phủ định: cô ấy chưa tha lỗi cho tôi.'),
            q(3, 'Chọn câu dùng đúng mục từ trên.', 'You should apologise for being late.', ['You should apologise being late.', 'You should apologise her for being late.', 'You should apology for being late.'], 'apologise là [I]: không có tân ngữ trực tiếp, phải qua **to** (người) hoặc **for** (việc).', 'apology là danh từ, không đứng sau should.'),
          ]),
          ...read(ENTRY.success, [
            typed(3, `Dùng mục từ trên, viết **ba từ** vào chỗ trống.\nAfter three tries, Mai finally succeeded ${GAP} bike. (**ride, a**)`, 'in riding a', [], 'succeed **in doing sth**: sau in là V-ing, **riding**.', 'Cả câu: After three tries, Mai finally succeeded **in riding a** bike.'),
            typed(3, `Dùng mục từ trên, viết **ba từ** vào chỗ trống.\nEverybody loved our school play. It was ${GAP}. (rất thành công)`, 'a great success', ['a big success', 'a huge success', 'a real success'], 'Nghĩa 2 có [C] nên phải có mạo từ: **a great success**.', 'Nếu dùng tính từ thì nói It was very successful, chỉ có hai từ.'),
            q(3, 'Vì sao "a great success" có a, còn "the key to success" thì không?', 'Hai câu dùng hai nghĩa khác nhau của success.', ['Một câu là động từ, một câu là danh từ.', 'success luôn phải có a khi đứng sau to.', 'great là tính từ nên không cần danh từ.'], 'Nghĩa 1 [U]: sự thành công nói chung, không có a. Nghĩa 2 [C]: **một** thứ được yêu thích, có a.'),
          ]),
        ] },
      ],
    },
    {
      id: 'A9.13.13', title: 'Đọc hiểu: ý chính, chi tiết, từ thay thế', use: 'Tìm câu trả lời nhanh và không mắc bẫy "đúng nhưng chỉ là chi tiết".', need: ['A9.13.10'],
      core: [
        '**Thứ tự làm:** đọc câu hỏi trước, gạch chân từ khóa; đọc lướt cả bài; quay lại đúng đoạn để tìm bằng chứng.',
        { table: [['loại câu hỏi', 'tìm ở đâu'], ['ý chính, tiêu đề', 'câu đầu, câu cuối của đoạn; điều **mọi** đoạn cùng nói'], ['chi tiết (who, when, how many)', 'dòng có từ khóa hoặc cách nói khác của từ khóa'], ['it, they, this chỉ gì?', 'danh từ gần phía trước, hợp số và hợp nghĩa'], ['đúng, sai', 'từng chữ nhỏ: all, only, never, before, after']] },
        'Đáp án đúng thường **nói lại bằng từ khác**: bài viết for free, đáp án viết without paying.',
      ],
      why: ['Câu hỏi thường theo thứ tự của bài, nên câu sau hay nằm dưới câu trước. Biết vậy em khỏi phải đọc lại từ đầu.', 'Một ý có thật trong bài vẫn sai khi đề hỏi ý chính, vì nó chỉ nói về một đoạn.'],
      example: { ask: 'The students planted fifty trees last spring. Most of **them** are now taller than the school gate. Từ them chỉ gì?', steps: ['Tìm danh từ số nhiều phía trước: the students, fifty trees.', 'Thử vào câu: "Hầu hết học sinh cao hơn cổng trường" vô lí; "hầu hết cây cao hơn cổng trường" hợp lí.', 'them = **fifty trees**.'] },
      mistakes: ['Hỏi ý chính mà chọn một chi tiết đúng.', 'Thấy từ trong đáp án giống từ trong bài là chọn ngay.', 'Chọn danh từ gần nhất cho it, they mà không thử nghĩa.'],
      kinds: [
        { id: 'A9.13.13a', name: 'Tìm chi tiết', lv: [2, 3], bank: [
          ...read(repair, [
            q(2, 'How much do visitors pay at the Repair Café?', 'nothing', ['the price of one drink', 'half the price of a new thing', 'as much as they like'], 'Đoạn 1: mend their things **for free**.'),
            q(2, 'What was Mr Hung\'s job before he retired?', 'an electrician', ['a café owner', 'a tailor', 'a rubbish collector'], 'Đoạn 2: Mr Hung, a **retired electrician**. Ông mở quán sau khi nghỉ hưu.'),
            q(3, 'Why do people throw things away, according to Mr Hung?', "They can't mend them.", ["They don't like work.", 'They want new ones.', 'They have too many.'], 'Đoạn 2: They just **don\'t know how to mend** things.', 'Ông nói rõ People are **not** lazy.'),
            q(3, 'What do visitors have to do at the café?', 'mend things with the volunteers', ['leave their things and come back later', 'bring their own tools from home', 'teach the volunteers a new skill'], 'Đoạn 3: sit beside them, watch and **use the tools themselves**.'),
          ]),
          ...read(water, [
            q(2, 'What did An do before she talked to the headteacher?', 'She counted the bottles.', ['She sold some cakes.', 'She painted a bottle.', 'She bought a machine.'], 'Đoạn 2: counted the bottles for a week ... **Then** she showed it to the headteacher.', 'Bán bánh diễn ra sau khi trường nói không đủ tiền.'),
            q(2, 'How long did it take to earn money for the first machine?', 'four months', ['a week', 'two years', 'a weekend'], 'Đoạn 2: It took them **four months**.'),
            q(3, 'How did the club make bringing a bottle popular?', 'by holding a painting competition', ['by giving free water bottles', 'by making plastic bottles cost more', 'by selling cakes at the weekend'], 'Đoạn 3: mời mọi người **vẽ chai của mình**, chai đẹp nhất có giải.', 'Bán bánh là để có tiền mua máy, không phải để thuyết phục các bạn.'),
          ]),
          ...read(bees, [
            q(2, 'How does a bee tell other bees about flowers?', 'by dancing', ['by making a sound', 'by carrying a flower', 'by flying in a circle'], 'Đoạn 1: The answer is surprising: **they dance**.'),
            q(3, 'What does it mean if a bee shakes her body for a long time?', 'The flowers are far away.', ['The flowers are very big.', 'There are many flowers.', 'The flowers are dangerous.'], 'Đoạn 2: **The longer** she shakes, **the farther away** the flowers are.'),
            q(3, 'How do bees help farmers?', 'They carry pollen between flowers.', ['They eat harmful insects.', 'They make a lot of honey each.', 'They show farmers new fields.'], 'Đoạn 4: carry **pollen from flower to flower**, giúp cây ra quả.', 'Mỗi con ong chỉ làm được chưa đầy một thìa cà phê mật.'),
          ]),
        ] },
        { id: 'A9.13.13e', name: 'Nói lại bằng từ khác', lv: [1], bank: [
          pairs(1, 'Đáp án đúng hay nói lại bằng từ khác. Ghép các cách nói cùng nghĩa.', [['free of charge', 'you do not pay'], ['every two weeks', 'twice a month or so'], ['retired', 'no longer working'], ['in his twenties', 'aged 20 to 29']], 'free of charge: miễn phí; every two weeks: hai tuần một lần; retired: đã nghỉ hưu; in his twenties: ở độ tuổi hai mươi mấy.'),
          pairs(1, 'Đáp án đúng hay nói lại bằng từ khác. Ghép các cách nói cùng nghĩa.', [['She lives alone.', 'Nobody lives with her.'], ['She is always on time.', 'She is never late.'], ['She is an only child.', 'She has no brothers or sisters.'], ['She cannot stand cats.', 'She hates cats.']], 'alone: một mình; on time: đúng giờ; only child: con một; cannot stand: không chịu nổi, rất ghét.'),
          pairs(1, 'Ghép mỗi câu hỏi với loại câu hỏi.', [['What is the text mainly about?', 'ý chính'], ['When did he open the shop?', 'chi tiết'], ['What does "they" refer to?', 'từ thay thế']], 'mainly about: ý chính; When: một chi tiết về thời gian; refer to: từ đó chỉ cái gì.'),
          q(1, 'Từ in đậm chỉ ai, cái gì?\nMy aunt has two dogs. She walks **them** every morning.', 'two dogs', ['my aunt', 'every morning', 'my aunt and I'], '**them** thay cho danh từ số nhiều làm tân ngữ: two dogs.', 'my aunt là She, người dắt chó đi dạo.'),
          q(1, 'Từ in đậm chỉ ai, cái gì?\nThe museum has a small café. **It** serves the best cakes in town.', 'the café', ['the museum', 'the town', 'the cake'], 'Nơi bán bánh ngọt là **the café**.', 'the museum cũng là số ít nhưng bảo tàng không phục vụ bánh.'),
        ] },
        { id: 'A9.13.13b', name: 'Ý chính, tiêu đề', lv: [3], bank: [
          ...read(repair, [
            slip(q(3, 'What is the text mainly about?', 'a place where people learn to mend things', ['a girl who learned to sew a button', 'a man who found a radio in a bin', 'a café which sells good tea and old toys'], 'Cả bốn đoạn đều nói về **quán sửa đồ** và cách nó hoạt động.', 'Cô bé, chiếc radio là chi tiết của một đoạn.'), { 'a man who found a radio in a bin': 'Ý này có trong bài nhưng chỉ nằm ở đoạn 2. Ý chính phải bao được mọi đoạn.' }),
            q(3, 'What is paragraph 4 mainly about?', 'what the café has done for people and things', ['how volunteers make tea for the visitors', 'why some of the visitors feel lonely at home', 'how many things people put in the bins'], 'Câu 1 nói cứu được đồ, câu 2 nói gắn kết hàng xóm: **kết quả** của quán.'),
          ]),
          ...read(water, [
            q(3, 'Which is the best other title for the text?', 'How one student changed her school', ['How to paint a beautiful water bottle', 'The cleanest lake in the whole country', 'Why water machines are so expensive'], 'Bài kể từ vấn đề, việc An làm, khó khăn tới kết quả: **một học sinh thay đổi ngôi trường**.', 'Vẽ chai, cái hồ chỉ là chi tiết.'),
            q(3, 'What is paragraph 3 mainly about?', 'a problem and how the club solved it', ['the prizes that the winners of the club got', 'the reasons why plastic bottles are harmful', 'a painting competition between two schools'], 'Đầu đoạn: not everyone was happy. Cuối đoạn: became cool. Đó là **khó khăn và cách giải quyết**.'),
          ]),
          ...read(bees, [
            q(3, 'What is the main idea of the text?', 'Bees use a dance to share information.', ['Bees live for only six weeks in summer.', 'Farmers should keep bees in their gardens.', 'Karl von Frisch won a Nobel Prize.'], 'Đoạn 1 nêu câu hỏi, đoạn 2, 3 giải thích **điệu nhảy báo tin**.', 'Sáu tuần, giải Nobel là chi tiết đúng nhưng nhỏ.'),
            q(3, 'Why did the writer write this text?', 'to explain something interesting about bees', ['to make people buy more honey from farms', 'to tell a funny story about bees in his garden', 'to ask farmers to keep more bees'], 'Bài giải thích một sự thật khoa học bằng lời dễ hiểu: mục đích là **giải thích**.'),
          ]),
        ] },
        { id: 'A9.13.13c', name: 'Từ này thay cho gì?', lv: [2], bank: [
          ...read(repair, [
            q(2, 'In paragraph 2, what does "it" in "it worked again" refer to?', 'the radio', ['the bin', 'the wire', 'the café'], 'Ông mang radio về, thay một sợi dây, và **chiếc radio** chạy lại.', 'the wire đứng gần hơn nhưng dây chỉ là bộ phận được thay.'),
            q(2, 'In paragraph 3, what does "them" in "sit beside them" refer to?', 'the volunteers', ['the visitors', 'the tools', 'the broken things'], 'Visitors là chủ ngữ của câu này, họ ngồi cạnh **the volunteers** ở câu trước.'),
          ]),
          ...read(water, [
            q(2, 'In paragraph 1, what does "them" in "Most of them" refer to?', 'plastic bottles', ['the students', 'the two years', 'the school bins'], 'Thứ nằm trong thùng rác là **chai nhựa**, không phải học sinh.'),
            q(2, 'In paragraph 2, what does "it" in "she showed it to the headteacher" refer to?', 'the chart', ['the week', 'the water machine', 'the money'], 'An vừa vẽ **a big chart** ở câu trước rồi đưa cho thầy xem.'),
          ]),
          ...read(bees, [
            q(2, 'In paragraph 2, what does "this" in "She repeats this many times" refer to?', 'the walk, the shake and the turn', ['the good news about flowers', 'the way to fly to the field', 'the work of the scientist'], '**this** thay cho cả ba động tác vừa kể ở câu trước: đi thẳng, lắc người, quay lại.'),
            q(2, 'In paragraph 4, what does "this" in "this helps many plants" refer to?', 'carrying pollen between flowers', ['producing fruit in the garden', 'leaving the bees alone', 'dancing for the other bees'], '**this** thay cho ý của mệnh đề trước: ong mang phấn từ hoa này sang hoa khác.'),
          ]),
        ] },
        { id: 'A9.13.13d', name: 'Đọc đúng hay sai', lv: [2], bank: [
          ...read(repair, [tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['The café opens every day.', false, 'Every **Sunday** morning: chỉ sáng Chủ nhật.'], ['Mr Hung started the café with the help of four friends.', true, 'found four friends with different skills and opened the café.'], ["The girl's mother already knew how to sew.", false, 'could not sew either: cũng không biết khâu.'], ['Some visitors come to meet friends, not to mend things.', true, 'come back with nothing to mend ... to see the friends.']], 'Các chữ nhỏ every, either, nothing quyết định đúng sai.')]),
          ...read(water, [tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['The headteacher did not like An\'s idea.', false, 'He **liked** the idea, chỉ là trường không đủ tiền.'], ['The school now has three water machines.', true, 'has all three machines.'], ['Students do not buy plastic bottles any more.', false, 'Vẫn mua, nhưng fewer than twenty a day.'], ['An has left Hoa Sen School.', true, 'now studies at a different school.']], 'Giảm còn dưới hai mươi chai không có nghĩa là bằng không.')]),
          ...read(bees, [tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['Karl von Frisch was born in Austria.', true, 'who was born in Austria.'], ['The dance shows both direction and distance.', true, 'Hướng của đường đi chỉ hướng bay; lắc càng lâu hoa càng xa.'], ['A worker bee lives for about six months in summer.', false, 'only about six **weeks**.'], ['The writer tells readers to drive bees away.', false, 'leave her alone: cứ để yên.']], 'So từng con số và đơn vị: weeks khác months.')]),
        ] },
      ],
    },
    {
      id: 'A9.13.14', title: 'Đọc hiểu: đoán nghĩa, suy luận, NOT', use: 'Trả lời những câu mà đáp án không viết sẵn trong bài.', need: ['A9.13.13'],
      core: [
        '**Đoán nghĩa từ:** đọc câu trước và câu sau; tìm ví dụ, ý trái ngược (but, however); rồi **thế từng đáp án vào câu** xem có hợp không.',
        '**Suy luận (infer, suggest, probably):** câu trả lời không viết thẳng, nhưng em phải chỉ ra được **câu bằng chứng**. Không dùng hiểu biết riêng thay cho bằng chứng.',
        '**Câu NOT, EXCEPT:** tìm trong bài ba ý có thật, đánh dấu từng ý. Ý còn lại là đáp án.',
        { table: [['dạng hỏi', 'câu hỏi mẫu'], ['đoán nghĩa', 'The word "tough" is closest in meaning to ...'], ['suy luận', 'What can we infer about ...?'], ['NOT', 'Which is NOT mentioned / NOT true ...?'], ['thái độ', 'How does the writer feel about ...?']] },
      ],
      why: ['Người viết ít khi dùng từ khó mà không để lại manh mối, vì họ muốn người đọc hiểu. Manh mối hay nằm trong câu liền trước hoặc liền sau.', 'Với câu NOT, ba phương án sai lại là những ý **đúng** với bài. Não quen tìm ý đúng nên rất dễ chọn nhầm.'],
      example: { ask: 'The path was so **narrow** that we had to walk one behind another. Từ narrow gần nghĩa nhất với: not wide, not long, not safe?', steps: ['Manh mối: phải đi người trước người sau, tức là hai người không đi cạnh nhau được.', 'Thế vào: đường **không rộng** nên phải đi hàng một: hợp. Đường không dài hay không an toàn không dẫn tới việc đi hàng một.', 'Đáp án: **not wide**.'] },
      mistakes: ['Dùng điều mình biết ngoài đời thay cho điều bài viết nói.', 'Quên chữ NOT khi đọc đáp án.', 'Chọn nghĩa quen nhất của từ, không thử vào câu.'],
      kinds: [
        { id: 'A9.13.14a', name: 'Đoán nghĩa theo ngữ cảnh', lv: [2, 3], bank: [
          ...read(granny, [
            q(3, 'The word "persistent" in paragraph 3 is closest in meaning to ...', 'not giving up', ['feeling angry', 'learning fast', 'asking for help'], 'Bà bấm nhầm, gọi nhầm, **nhưng** (However) tối nào cũng tập: không bỏ cuộc.', 'Mất gần một tháng nên không phải học nhanh.'),
            q(3, 'Who is "the expert in the family" in paragraph 4?', 'Grandma', ['the uncle', 'Vy', 'the writer'], 'Chú không tìm thấy máy ảnh nên đi hỏi; người **mỉm cười, mở cuốn sổ cũ** chính là bà.'),
          ]),
          ...read(seeds, [
            q(3, 'The phrase "wipe out" in paragraph 3 is closest in meaning to ...', 'destroy completely', ['clean carefully', 'plant again', 'move away'], 'Manh mối: sau đó **không ai trồng lại được nữa**, tức là mất sạch.', 'wipe là lau nên clean dễ đánh lừa, nhưng lũ lụt không lau chùi cây trồng.'),
            q(3, 'The phrase "looks after" in paragraph 4 is closest in meaning to ...', 'keeps safe', ['searches for', 'looks like', 'pays for'], 'Hầm **giữ gìn** hạt giống như ngân hàng giữ tiền. search for là look for.'),
            q(3, 'In paragraph 1, why does the writer call the seeds "a real treasure"?', 'They are very important.', ['They are made of gold.', 'They are very old.', 'They are for sale.'], 'There is **no gold**, nhưng hạt giống giúp có lại cây lương thực: quý như kho báu.'),
          ]),
          ...read(jobs, [
            q(3, 'The word "tough" in paragraph 2 is closest in meaning to ...', 'difficult', ['boring', 'exciting', 'late'], 'Phải dậy lúc năm giờ: **vất vả, khó**. But sau đó nêu mặt tốt, nên tough phải là mặt xấu.', 'boring cũng là mặt xấu nhưng dậy sớm là chuyện khó, không phải chuyện chán.'),
            q(3, 'The phrase "worn out" in paragraph 3 is closest in meaning to ...', 'very tired', ['very busy', 'very hungry', 'very worried'], 'Bán hàng xong, tối không đọc sách nổi: **mệt lử**. too ... to: quá mệt nên không làm được.'),
          ]),
          q(2, 'Từ in đậm gần nghĩa nhất với từ nào?\nThe lake is **shallow**. The water only comes up to my knees.', 'not deep', ['not clean', 'not warm', 'not large'], 'Nước chỉ tới đầu gối: **không sâu**.'),
          q(2, 'Từ in đậm gần nghĩa nhất với từ nào?\nMy little brother is very **curious**. He asks questions all day.', 'wanting to know things', ['wanting to sleep', 'feeling afraid', 'talking loudly'], 'Cả ngày đặt câu hỏi: **muốn biết** mọi thứ, tò mò.'),
          q(2, 'Từ in đậm gần nghĩa nhất với từ nào?\nThe shop was **deserted**. We were the only customers.', 'empty', ['expensive', 'noisy', 'closed'], 'Chỉ có chúng tôi là khách: **vắng tanh**. Có khách vào được nên không phải closed.'),
          q(2, 'Từ in đậm gần nghĩa nhất với từ nào?\nUnlike her **shy** sister, Mai loves talking to new people.', 'quiet and nervous with strangers', ['friendly to everybody', 'older and stronger', 'good at telling stories'], '**Unlike** báo hai chị em trái ngược: Mai thích nói chuyện với người lạ, chị em của cô ấy thì rụt rè.'),
        ] },
        { id: 'A9.13.14e', name: 'Nhận ra manh mối', lv: [1], bank: [
          pairs(1, 'Ghép mỗi câu hỏi với việc cần làm.', [['Which is NOT mentioned?', 'tìm ba ý có trong bài'], ['The word "calm" is closest in meaning to ...', 'thế từng đáp án vào câu'], ['What can we infer about Lan?', 'tìm câu làm bằng chứng']], 'NOT: loại ba ý có thật. closest in meaning: đoán nghĩa. infer: suy ra từ bằng chứng.'),
          q(1, 'Từ nào báo cho em biết hai ý **trái ngược** nhau?\nThe room was tiny, but it was very comfortable.', 'but', ['very', 'was', 'it'], '**but** nối hai ý ngược: bé tí mà thoải mái. Nhờ vậy đoán được tiny mang nghĩa không tốt: rất nhỏ.'),
          q(1, 'Cụm nào giúp em đoán nghĩa từ **reptiles**?\nReptiles, such as snakes and crocodiles, love the sun.', 'snakes and crocodiles', ['love the sun', 'such as', 'the sun'], '**such as** đưa ra ví dụ; ví dụ là rắn và cá sấu nên reptiles là loài bò sát.', 'Nhiều loài khác cũng thích nắng nên love the sun chưa đủ để đoán.'),
          q(1, 'Từ bài đọc "Nam put on his coat, hat and gloves before he went out", em suy ra điều gì?', 'It was cold outside.', ['Nam was going to school.', 'Nam likes new clothes.', 'It was raining outside.'], 'Áo khoác, mũ và **găng tay** là bằng chứng của trời lạnh.', 'Mưa thì cần ô hoặc áo mưa. Đi học hay thích quần áo mới không có bằng chứng.'),
          q(1, 'Câu nào là **bằng chứng** cho ý "Mai is generous"?', 'She often shares her lunch with friends.', ['She always gets good marks at school.', 'She goes to bed early every night.', 'She has two brothers and a sister.'], 'generous là hào phóng, hay cho: **shares her lunch** là bằng chứng.'),
        ] },
        { id: 'A9.13.14b', name: 'Suy luận có bằng chứng', lv: [4], bank: [
          ...read(granny, [
            q(4, 'What can we infer from paragraph 1?', 'Grandma did not really want the phone.', ['Grandma did not like the uncle.', 'Grandma already had a better phone.', 'Grandma could not see the phone well.'], 'Bằng chứng: bà **cất vào ngăn kéo** và nói xưa nay vẫn sống không cần nó.', 'Bà cảm ơn lịch sự, không có dấu hiệu ghét chú.'),
            q(4, 'Why did Grandma decide to learn to use the phone?', 'The letters from Vy were too slow.', ['Vy asked her to stop writing letters.', 'The uncle wanted his phone back.', 'She wanted to be famous online.'], 'Bằng chứng: thư mất **ba tuần** mới tới, rồi bà nói muốn thấy mặt Vy.', 'Kênh nấu ăn là chuyện về sau.'),
            q(4, 'What do we learn about Grandma from the call to the taxi driver?', 'She is friendly with strangers.', ['She often travels by taxi.', 'She is angry when she is wrong.', 'She knows a lot about weather.'], 'Gọi nhầm mà vẫn **nói chuyện mười phút** về thời tiết: bà cởi mở.', 'Bà bấm nhầm số, không định gọi taxi.'),
          ]),
          ...read(seeds, [
            q(4, 'What can we infer from "a quiet bank which nobody hopes to use"?', 'People use it only when something bad happens.', ['People do not think that it is useful.', 'People cannot find the way to it.', 'People have to pay a lot to use it.'], 'Chỉ cần lấy hạt khi **chiến tranh, lũ lụt, dịch bệnh** làm mất giống, nên chẳng ai mong tới lúc đó.', 'Không mong phải dùng khác với không có ích.'),
            q(4, 'Why does the writer tell the story of the scientists from Syria?', 'to show that the vault really works', ['to show that seeds can travel by air', 'to explain how wars begin', 'to ask readers to give more seeds'], 'Ngay trước đó là câu **This has already happened**: ví dụ chứng minh việc lấy lại hạt giống là có thật.'),
            q(4, 'Who can take seeds out of the vault?', 'the country that sent them', ['any tourist who visits', 'any farmer who pays', 'the people of the island'], 'Đoạn 3: một nước mất giống có thể xin lại **its own seeds**, hạt của chính mình. Đoạn 4: hầm không bán, khách không vào được.'),
          ]),
          ...read(jobs, [
            q(4, 'What can we infer about Khoa?', 'He is more careful with money now.', ['He wants to leave school soon.', 'He earns more than his friends.', 'He does not like his aunt.'], 'Bằng chứng: trước đây tiêu **without thinking**, giờ **think twice** trước khi mua.'),
            q(4, 'With which idea would both Khoa and Ngoc probably agree?', 'Work should not hurt your studies.', ['Teenagers should never earn money.', 'Selling drinks is an easy job.', 'Every student should have a job.'], 'Khoa không làm vào ngày đi học; Ngọc nghỉ khi vào năm học. Cả hai đều **giữ việc học trước**.', 'Hai ý về nên hay không nên đi làm chỉ hợp với một người.'),
            q(4, "What is the writer's opinion?", 'A little safe work can be good.', ['All part-time jobs are bad.', 'Ngoc is right and Khoa is wrong.', 'Students should work on school days.'], 'Đoạn 4: a few hours a week can teach a lot, **but only if** việc an toàn và còn thời gian học, ngủ, bạn bè.'),
          ]),
        ] },
        { id: 'A9.13.14c', name: 'Câu hỏi NOT', lv: [3], bank: [
          ...read(granny, [
            q(3, 'Which is NOT true about Grandma?', 'She writes letters to Vy every night.', ['She keeps notes about the phone.', 'She shows people how to cook online.', 'She made some mistakes at first.'], 'Ba ý có trong bài: cuốn sổ ghi từng bước, kênh nấu ăn, bấm nhầm nút.', 'Mỗi tối bà **tập dùng điện thoại**, không viết thư.'),
            q(3, 'Which is NOT mentioned in the text?', 'how much the phone cost', ['where Vy studies', 'how long letters took to arrive', 'how old Grandma was'], 'Vy học ở Canada, thư mất ba tuần, bà bảy mươi lăm tuổi khi được tặng máy. **Giá máy** không được nhắc.'),
          ]),
          ...read(seeds, [
            q(3, 'Which is NOT mentioned as a danger to crops?', 'fire', ['war', 'flood', 'disease'], 'Đoạn 3: **Wars, floods and plant diseases**. Cháy không có trong bài, dù ngoài đời cũng gây hại.'),
            q(3, 'Which is NOT true about the vault?', 'It is open to tourists.', ['It is inside a mountain.', 'It is very cold.', 'It has three big rooms.'], 'Đoạn 4: **tourists cannot walk in**. Ba ý kia ở đoạn 1 và 2.'),
          ]),
          ...read(jobs, [
            q(3, 'Which is NOT something that Khoa has learned from his job?', 'to bake bread', ['to talk to strangers', 'to count money quickly', 'to think before he buys'], 'Bài nhắc ba điều: nói chuyện với người lạ, đếm tiền nhanh, nghĩ kĩ trước khi mua.', 'Làm ở tiệm bánh nên dễ đoán là học làm bánh, nhưng bài **không nói**.'),
            q(3, 'Which is NOT true about Ngoc?', 'She still works at weekends.', ['She worked last summer.', 'She thought the pay was good.', 'She thinks people should help at home.'], '**When school started, I stopped**: Ngọc đã nghỉ làm.'),
          ]),
        ] },
        { id: 'A9.13.14d', name: 'Có bằng chứng trong bài không?', lv: [3], bank: [
          ...read(granny, [tf(3, 'Theo bài đọc, mỗi ý sau có **bằng chứng** không? Chọn Đúng nếu có, Sai nếu không.', [['Grandma learned mainly by practising again and again.', true, 'Every night after dinner, she practised.'], ['Vy became a cook in Canada.', false, 'Bài chỉ nói Vy sang học. Người có kênh nấu ăn là bà.'], ['The uncle had trouble with his new phone.', true, 'He could not find the camera.'], ['Grandma has visited Canada.', false, 'Bà biết nhiều về tuyết Canada nhờ các cuộc gọi, bài không nói bà đã tới đó.']], 'Ý nghe hợp lí mà không chỉ ra được câu nào trong bài thì không chọn.')]),
          ...read(seeds, [tf(3, 'Theo bài đọc, mỗi ý sau có **bằng chứng** không? Chọn Đúng nếu có, Sai nếu không.', [['The cold helps the seeds to live longer.', true, 'In such cold air, seeds can stay alive for a very long time.'], ['The vault is the only seed bank in the world.', false, 'Bài còn nhắc một ngân hàng hạt giống ở Syria.'], ['The scientists returned seeds to Norway.', true, 'in 2017 they returned new seeds to the mountain.'], ['Norway sells seeds to poor countries.', false, 'The vault does not sell seeds.']], 'Câu thứ hai bị bác bỏ bằng chi tiết their seed bank in Syria.')]),
          ...read(jobs, [tf(3, 'Theo bài đọc, mỗi ý sau có **bằng chứng** không? Chọn Đúng nếu có, Sai nếu không.', [['Khoa works only one morning a week.', true, 'every Saturday morning, never on school days.'], ['Ngoc stopped because the pay was low.', false, 'The money was good. Cô nghỉ vì mệt và vì năm học bắt đầu.'], ["Khoa's marks became better after he started work.", false, 'His marks have **not changed**.'], ['The writer sees something good in both opinions.', true, 'Perhaps both of them are right.']], 'So từng ý với đúng câu trong bài.')]),
        ] },
      ],
    },
    {
      id: 'A9.13.15', title: 'Đề tổng hợp có bấm giờ', use: 'Làm trộn các dạng, chia thời gian và biết mình còn yếu ở đâu.', need: ['A9.13.08', 'A9.13.14'],
      core: [
        '**Hai kiểu đề tham khảo** (theo đề Hà Nội 2026 và cấu trúc TP.HCM 2027 do báo đăng; trước khi thi hãy xem lại thông báo của Sở nơi em ở):',
        { table: [['', 'kiểu Hà Nội', 'kiểu TP.HCM'], ['số câu, thời gian', '40 câu, 60 phút', '40 câu, 90 phút'], ['phát âm, trọng âm', '4 câu', '4 câu'], ['từ vựng, ngữ pháp, giao tiếp', '8 câu', '12 câu'], ['dạng đúng của từ, mục từ điển', 'không có', '8 câu'], ['viết câu, sắp xếp câu', '6 câu', '4 câu'], ['điền từ, điền câu vào bài', '14 câu', '6 câu'], ['đọc hiểu, biển báo', '8 câu', '6 câu']] },
        { fig: clockPlan, cap: 'Một cách chia thời gian. Em điều chỉnh theo phần mình mạnh, nhưng luôn chừa phút soát bài.' },
        '**Bấm giờ trong app:** mở mục **Thi thử**, chọn Tiếng Anh, chỉ giữ phạm vi **Ôn thi vào lớp 10**, chọn 40 câu, 60 phút hoặc 90 phút. Nộp bài xong, bấm luyện lại các dạng làm chưa đúng.',
      ],
      why: ['Mỗi câu trong đề 40 câu thường có điểm bằng nhau. Một câu khó ngốn năm phút cũng chỉ bằng điểm một câu dễ làm trong nửa phút, nên hãy lấy hết câu dễ trước.'],
      example: { ask: 'Đề 40 câu, 60 phút. Sau 20 phút em mới làm 10 câu vì kẹt ở hai câu viết lại. Em nên làm gì?', steps: ['Trung bình 60 : 40 = 1,5 phút một câu. Sau 20 phút nên xong khoảng 13 câu, em đang chậm.', 'Đánh dấu hai câu khó, **bỏ qua**, làm hết các câu ngắn còn lại để lấy điểm chắc.', 'Quay lại ở phần giờ soát. Nếu vẫn không biết, loại đáp án sai rồi chọn một, không để trống câu trắc nghiệm.'] },
      mistakes: ['Sa lầy ở câu khó, cuối giờ bỏ trống những câu dễ.', 'Bỏ trống câu trắc nghiệm: không được điểm mà cũng chẳng giữ lại gì.', 'Xem điểm rồi thôi, không ghi lại mình sai ở nhóm kiến thức nào.'],
      kinds: [
        { id: 'A9.13.15a', name: 'Kế hoạch làm bài', lv: [1], bank: [
          q(1, 'Đề có 40 câu, làm trong 60 phút. Trung bình mỗi câu có bao nhiêu thời gian?', '1,5 phút', ['1 phút', '2 phút', '2,5 phút'], '60 phút : 40 câu = **1,5 phút**.', 'Câu phát âm, trọng âm chỉ cần khoảng nửa phút, để dành thời gian cho bài đọc.'),
          q(1, 'Còn hai phút, em còn ba câu trắc nghiệm chưa biết làm. Nên làm gì?', 'Loại đáp án sai rồi chọn cho cả ba câu', ['Để trống cả ba câu cho an toàn', 'Dồn hết hai phút cho một câu', 'Sửa lại các câu đã chắc chắn'], 'Câu trắc nghiệm để trống chắc chắn không có điểm; loại được một đáp án sai là cơ hội tăng lên.', 'Dồn cho một câu thì hai câu kia mất trắng.'),
          q(1, 'Việc nào nên làm **trước tiên** với một bài đọc hiểu?', 'Đọc lướt các câu hỏi', ['Dịch cả bài sang tiếng Việt', 'Tra nghĩa mọi từ mới', 'Học thuộc đoạn đầu'], 'Biết câu hỏi trước thì đọc bài có mục đích, tìm bằng chứng nhanh.', 'Dịch cả bài tốn nhiều thời gian mà đề không yêu cầu.'),
          tf(1, 'Các câu sau đúng hay sai khi làm đề thi?', [['Nên làm hết câu dễ rồi mới quay lại câu khó.', true, 'Các câu thường bằng điểm nhau.'], ['Đáp án dài nhất thường là đáp án đúng.', false, 'Không có quy luật này.'], ['Câu hỏi có chữ NOT thì nên gạch chân chữ đó.', true, 'Rất dễ quên khi đọc tới đáp án.'], ['Thấy từ giống trong bài đọc là chọn được ngay.', false, 'Phương án sai hay mượn từ trong bài; phải so cả ý.']], 'Chiến thuật chỉ giúp khi em vẫn kiểm bằng kiến thức.'),
          pairs(1, 'Em sai các câu sau. Ghép mỗi lỗi với bài cần ôn.', [['Chọn sai từ có đuôi -ed', 'Phát âm'], ['Viết scientist thiếu s', 'Dạng đúng của từ'], ['Giữ but sau Although', 'Viết lại câu, nối câu'], ['Chọn chi tiết khi đề hỏi ý chính', 'Đọc hiểu']], 'Ghi lỗi theo **nhóm** thì biết tuần sau nên ôn gì, tốt hơn là làm thêm một đề mới ngay.'),
        ] },
        { id: 'A9.13.15b', name: 'Kiểu Hà Nội: câu hỏi ngắn', lv: [2, 3], gen: (r, lv) => (lv === 2 ? r.pick([() => oddIn(r, r.pick([ES, ED, ...LETTERS])), () => oddStress(r, 2), () => preps(r, 2)])() : r.pick([() => oddStress(r, 3), () => plainQ(r.pick(WRONG.map(findWrong))), () => plainQ(r.pick(SAME.map(near)))])()), bank: [
          ...([
            ['My mother told me _ my phone at the dinner table.', 'not to use', ['to not using', "don't use", 'not using'], 'Mẹ bảo tôi không dùng điện thoại ở bàn ăn.', 'Tường thuật lời dặn phủ định: tell + người + **not to V**.'],
            ['The more you read, _ your English will become.', 'the better', ['better', 'the best', 'the more good'], 'Càng đọc nhiều, tiếng Anh của bạn càng tốt lên.', 'càng ... càng: **the + so sánh hơn** ở cả hai vế.'],
            ['She wishes she _ near her grandparents, but they live in another city.', 'lived', ['lives', 'will live', 'has lived'], 'Cô ấy ước được sống gần ông bà, nhưng ông bà ở thành phố khác.', '**wish + quá khứ đơn**: trái với hiện tại.'],
            ['That is the singer _ songs my sister listens to every day.', 'whose', ['who', 'which', 'that'], 'Đó là ca sĩ có những bài hát mà chị tôi nghe mỗi ngày.', 'songs là **của** ca sĩ, không có mạo từ: whose.'],
            ['We _ each other since we were in primary school.', 'have known', ['know', 'knew', 'are knowing'], 'Chúng tôi quen nhau từ hồi tiểu học.', '**since** + mốc quá khứ, kéo tới nay: hiện tại hoàn thành.'],
            ['There is _ milk left. Can you buy some on your way home?', 'little', ['few', 'a few', 'many'], 'Còn rất ít sữa. Con mua thêm trên đường về nhé?', 'milk không đếm được: **little**, rất ít, gần như hết. few, a few, many đi với danh từ đếm được.'],
            ['My father suggested _ a map before the trip.', 'buying', ['to buy', 'buy', 'us to buy'], 'Bố tôi gợi ý mua bản đồ trước chuyến đi.', 'suggest + **V-ing**; không dùng suggest + người + to V.'],
            ['_ it was late, the children did not want to go to bed.', 'Although', ['Because', 'Despite', 'So'], 'Dù đã muộn, bọn trẻ vẫn không muốn đi ngủ.', 'Hai ý trái ngược, sau chỗ trống là mệnh đề: **Although**.'],
          ] as Gap[]).map((g, i) => ask4(i % 2 ? 2 : 3, g)),
          q(2, `Chọn câu hợp nhất với chỗ trống.\nA: Shall we meet at the library at five?\nB: ${GAP} I finish my piano lesson at four.`, 'Yes, that suits me.', ["I'm afraid I can't.", 'No, it is not a library.', 'Yes, I met him there.'], 'Học đàn xong lúc bốn giờ nên năm giờ **gặp được**: that suits me, hợp với tôi.', 'Từ chối thì trái với câu sau.'),
          q(3, `Chọn câu đúng tạo từ gợi ý.\nIt / such / interesting / book / I / read / twice.`, 'It was such an interesting book that I read it twice.', ['It was such interesting book that I read it twice.', 'It was so an interesting book that I read it twice.', 'It was such an interesting book so I read twice.'], 'such + **a/an** + tính từ + danh từ + that; read cần tân ngữ **it**.'),
        ] },
        { id: 'A9.13.15c', name: 'Kiểu TP.HCM: viết từ, viết câu', lv: [3, 4], gen: (r, lv) => (lv === 3 ? (r.yes(0.5) ? verbForm(r) : plainQ(r.pick([...FORMS, ...NEGATIVE].map((f) => form(3, f))))) : retell(r)), bank: [
          ...([
            ['The _ of the new school library will be on Monday.', 'open', 'opening', [], 'danh từ', 'Giữa The và of là danh từ: **opening**, lễ khai trương.', 'Lễ mở thư viện mới của trường sẽ diễn ra vào thứ Hai.'],
            ['You should wear a helmet for your own _.', 'safe', 'safety', [], 'danh từ', 'Sau your own cần danh từ: **safety**, sự an toàn.', 'Bạn nên đội mũ bảo hiểm vì sự an toàn của chính mình.'],
            ['The village is famous for its _ pottery.', 'tradition', 'traditional', [], 'tính từ', 'Trước danh từ pottery là tính từ: **traditional**.', 'Ngôi làng nổi tiếng về đồ gốm truyền thống.'],
            ['_, the bus was late, and we missed the beginning of the film.', 'fortunate', 'Unfortunately', [], 'trạng từ', 'Đầu câu, trước dấu phẩy là trạng từ; xe muộn là chuyện **không may**: un + fortunate + ly.', 'Không may, xe buýt đến muộn và chúng tôi lỡ đoạn đầu bộ phim.'],
            ['He is one of the best _ in our English club.', 'speak', 'speakers', [], 'danh từ', 'Sau one of the best là danh từ **số nhiều**, chỉ người: **speakers**.', 'Anh ấy là một trong những người nói hay nhất câu lạc bộ tiếng Anh của chúng tôi.'],
            ['A poor diet can _ your bones.', 'weak', 'weaken', [], 'động từ', 'Sau can là động từ nguyên mẫu: weak + en = **weaken**, làm yếu đi.', 'Ăn uống thiếu chất có thể làm xương của bạn yếu đi.'],
          ] as Form[]).map((f) => form(3, f)),
          typed(4, 'Viết lại câu, giữ nguyên nghĩa. Bắt đầu bằng **My grandfather is**\nMy grandfather does not hear well because he is very old. (dùng **so ... that**)', 'My grandfather is so old that he does not hear well.', ['so old that he does not hear well.', 'My grandfather is so old that he cannot hear well.', 'so old that he cannot hear well.'], 'very old là lí do, chuyển thành **so old that** + kết quả.', 'Bỏ because và very.'),
          typed(4, 'Viết lại câu, giữ nguyên nghĩa. Bắt đầu bằng **I find**\nIt is difficult for me to remember new words.', 'I find it difficult to remember new words.', ['it difficult to remember new words.', 'I find remembering new words difficult.', 'I find it hard to remember new words.', 'I find it difficult remembering new words.', 'I find new words difficult to remember.', 'I find it is difficult to remember new words.', 'I find that it is difficult to remember new words.'], 'find **it** + tính từ + **to V**: thấy việc gì thế nào.', 'Quên it là lỗi hay gặp: I find difficult to ...'),
          typed(4, 'Viết lại câu, giữ nguyên nghĩa. Bắt đầu bằng **My sister is**\nMy sister likes painting very much. (dùng **keen**)', 'My sister is keen on painting.', ['keen on painting.', 'My sister is very keen on painting.', 'very keen on painting.', 'My sister is really keen on painting.'], 'like + V-ing = **be keen on + V-ing**.'),
          typed(4, 'Viết lại câu, giữ nguyên nghĩa. Bắt đầu bằng **Could you**\nThe tourist asked me to show him the way to the lake.\n(Viết lại lời nói trực tiếp, không cần dấu ngoặc kép)', 'Could you show me the way to the lake?', ['Could you show me the way to the lake, please?', 'Could you please show me the way to the lake?', 'show me the way to the lake?', '"Could you show me the way to the lake?"', '"Could you show me the way to the lake, please?"', '"Could you please show me the way to the lake?"'], 'Người nói là khách du lịch nên him trở về **me**.', 'Lời nhờ trực tiếp: Could you + V nguyên mẫu?'),
        ] },
        { id: 'A9.13.15d', name: 'Đọc hiểu trong đề thi', lv: [3, 4], bank: [
          ...read(bus, [
            q(3, 'What is the text mainly about?', 'a man who brings books to villages', ['a bus which takes children to school', 'a teacher in a school with twenty books', 'a driver who likes the beach'], 'Cả bài kể việc ông Sáng lái xe **mang sách tới các làng**.', 'Ngôi trường có hai mươi cuốn sách chỉ là lí do bắt đầu.'),
            q(3, 'What does "it" in "push it" (paragraph 4) refer to?', 'the bus', ['the road', 'the village', 'the story'], 'Xe bị sa lầy (**the bus** often gets stuck) nên dân làng ra đẩy xe.'),
            q(3, 'How often does the bus visit each village?', 'every two weeks', ['every day', 'once every week', 'once every month'], 'Đoạn 3: comes back to each village **after two weeks**. one village a day là lịch của xe, không phải của mỗi làng.'),
            q(3, 'Which is NOT true about the library?', 'Children pay a little money for each book.', ['It has more than two thousand books.', 'Children can take three books each time.', 'It used to be a bus for tourists.'], 'Đoạn 3: They **do not have to pay**.', 'Ông từng lái xe chở khách ra biển; chính chiếc xe ấy bị hỏng rồi thành thư viện.'),
            q(4, 'Why could Mr Sang not sleep that night?', 'He was thinking about the school.', ['His bus was still broken near the school.', 'The children asked him to read again and again.', 'He was worried about his new motorbike.'], 'Câu ngay trước: trường **chỉ có hai mươi cuốn**. Ngay sau đó ông bán xe máy để mua sách.', 'Suy ra từ hai câu đứng hai bên.'),
            q(4, 'Why do the villagers push the bus?', 'They are keen to read the next stories.', ['Mr Sang pays them for their help.', 'The bus is blocking their road.', 'They have to do it every two weeks.'], 'Lời ông Sáng: họ **không muốn đợi thêm hai tuần** mới có truyện tiếp theo.'),
          ]),
          ...read(phones, [
            q(3, 'What is the best other title for the text?', 'What we learned without our phones', ['Why schools should buy more phones', 'How to become very good at chess', 'The funniest boy in our class'], 'Bài kể thử nghiệm một tuần và **điều rút ra** từ đó.', 'Duy và cờ vua là chi tiết.'),
            q(3, 'The word "awful" in paragraph 2 is closest in meaning to ...', 'very bad', ['very quiet', 'very short', 'very funny'], 'Tay cứ tìm điện thoại trong túi trống; **however**, đến thứ Tư thì khá lên. Vậy ngày đầu rất tệ.'),
            q(3, 'Why did the writer miss the dance class?', 'Nobody could tell her about the new time.', ['She forgot to bring her dancing shoes.', 'Ms Lien kept her at school until the evening.', 'She wanted to play chess with Duy.'], 'Đoạn 3: nobody could **text me about the new time**.'),
            q(3, 'Which is NOT mentioned as something that happened that week?', 'Students got better marks.', ['Students talked more at lunch.', 'The phones were in a locked box.', 'Duy made the writer laugh.'], 'Ba ý kia đều có trong đoạn 1 và 2. **Điểm số** không được nhắc, dù nghe hợp lí.'),
            q(4, 'What does the writer think about phones?', 'They are useful if we can control them.', ['They are bad, and we should not have them.', 'They are more fun than talking to friends.', 'They are necessary at every lesson.'], 'Đoạn 3: phones are **not bad things**; chỉ thành vấn đề khi **không ngừng dùng được**.'),
            q(4, 'What can we infer from the last paragraph?', 'The writer enjoyed the week more than she expected.', ['The writer could not wait to turn on her phone again.', 'The class thought that the experiment was a mistake.', 'Ms Lien will keep the phones for the whole month.'], 'Cô đợi tới tối mới mở máy, lớp **bầu làm lại**, và cô đã chọn sẵn việc để làm.', 'turned on their phones at once là some of my classmates, không phải người viết.'),
          ]),
        ] },
      ],
    },
  ],
} satisfies Chapter;
