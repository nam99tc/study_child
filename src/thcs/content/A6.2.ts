import { arrow, circ, path, poly, rect, seg, svg, text } from '../fig/base';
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
/** The rooms of a house cut open: place of the label and the things inside. */
const ROOMS: Record<string, { at: [number, number]; box: [number, number, number, number]; inside: string }> = {
  attic: { at: [200, 62], box: [140, 44, 120, 38], inside: rect(150, 68, 18, 14, 'l1 p5') + rect(230, 64, 20, 18, 'l1 p5') },
  bedroom: { at: [142, 106], box: [84, 88, 116, 68], inside: rect(96, 134, 62, 14, 'l1 p2', 3) + rect(96, 126, 20, 9, 'l1 f0', 3) + seg([96, 122], [96, 154], 'l1 thick') + seg([158, 138], [158, 154], 'l1 thick') },
  bathroom: { at: [258, 106], box: [200, 88, 116, 68], inside: path('M226 132h62q0 18-14 18h-34q-14 0-14-18z', 'l1 f0') + path('M282 132v-12h-10', 'l1') + seg([238, 150], [236, 155]) + seg([276, 150], [278, 155]) },
  balcony: { at: [352, 112], box: [318, 118, 66, 38], inside: seg([318, 124], [382, 124], 'l1') + [326, 340, 354, 368, 382].map((x) => seg([x, 124], [x, 156], 'l1')).join('') + seg([316, 156], [386, 156], 'l1 thick') },
  hall: { at: [112, 176], box: [84, 156, 56, 74], inside: rect(98, 186, 28, 44, 'l1 p5') + circ([121, 209], 2, 'f1') },
  'living room': { at: [186, 176], box: [140, 156, 92, 74], inside: rect(156, 200, 60, 18, 'l1 p3', 5) + rect(150, 206, 10, 18, 'l1 p3', 4) + rect(212, 206, 10, 18, 'l1 p3', 4) },
  kitchen: { at: [274, 176], box: [232, 156, 84, 74], inside: rect(242, 202, 64, 28, 'l1 f0') + circ([256, 199], 6, 'l1 p5') + seg([242, 209], [306, 209]) + path('M290 202v-9h-9v4', 'l1') },
};
const house = (alt: string, label: (room: string) => string, on?: string): Svg => svg(400, 240, alt, poly([[70, 88], [200, 10], [330, 88]], `l1 ${on === 'attic' ? 'p4' : 'fs'}`),
  ...Object.entries(ROOMS).map(([name, x]) => (name === 'attic' || name === 'balcony' ? (name === 'balcony' && on === name ? rect(...x.box, 'p4') : '') : rect(...x.box, `l1 ${on === name ? 'p4' : 'f0'}`)) + x.inside + (label(name) ? text(x.at, label(name), { size: name === 'balcony' ? 13 : 14, cls: 't2' }) : '')), seg([20, 230], [390, 230], 'l1 thick'), path('M44 230v-28', 'l1 thick'), circ([44, 188], 16, 'l4 p4'));
const THINGS: Record<string, Svg> = {
  wardrobe: svg(130, 110, 'Tủ cao có hai cánh cửa, bên trong treo quần áo', rect(28, 4, 74, 96, 'l1 p5', 3), seg([65, 4], [65, 100]), circ([59, 54], 2.5, 'f1'), circ([71, 54], 2.5, 'f1'), seg([36, 100], [36, 107], 'l1 thick'), seg([94, 100], [94, 107], 'l1 thick')),
  'chest of drawers': svg(130, 110, 'Tủ thấp có bốn ngăn kéo', ...[0, 1, 2, 3].map((i) => rect(20, 16 + i * 20, 90, 20, 'l1 p5', 2) + seg([56, 26 + i * 20], [74, 26 + i * 20], 'l1 thick')), seg([28, 96], [28, 105], 'l1 thick'), seg([102, 96], [102, 105], 'l1 thick')),
  microwave: svg(140, 110, 'Hộp có cửa kính và núm vặn, dùng để hâm nóng thức ăn', rect(8, 24, 124, 66, 'l1 fs', 6), rect(18, 34, 76, 46, 'l1 p2', 4), rect(102, 34, 22, 12, 'l1 p4', 2), circ([113, 58], 6, 'l1 f0'), circ([113, 74], 6, 'l1 f0'), path('M40 68h32q-2 8-10 8h-12q-8 0-10-8M50 62q-4-5 0-10M60 62q-4-5 0-10', 'l1')),
  sink: svg(140, 110, 'Bồn có vòi nước', path('M14 56h112l-10 34q-2 6-8 6H32q-6 0-8-6z', 'l1 p2'), seg([8, 56], [132, 56], 'l1 thick'), path('M92 56V26q0-12-13-12t-13 12v4', 'l1 thick'), path('M66 38q-5 8 0 9q5-1 0-9', 'l2 p2'), seg([92, 34], [104, 34], 'l1 thick')),
  shelf: svg(140, 110, 'Tấm gỗ gắn trên tường, bên trên xếp sách', rect(8, 74, 124, 9, 'l1 p5'), path('M26 83v14l14-14M114 83v14l-14-14', 'l1'), ...[[20, 44, 'p2'], [34, 38, 'p3'], [46, 48, 'p4'], [58, 42, 'p6'], [72, 36, 'p2']].map(([x, h, c]) => rect(Number(x), 74 - Number(h), 12, Number(h), `l1 ${c}`)), circ([108, 63], 11, 'l1 p5')),
  dishwasher: svg(140, 110, 'Máy có cửa mở xuống, bên trong xếp đĩa bẩn', rect(26, 4, 88, 76, 'l1 fs', 4), seg([26, 18], [114, 18]), circ([38, 11], 3, 'l1 f0'), circ([102, 11], 3, 'f2'), rect(34, 24, 72, 50, 'l1 f0'), ...[46, 60, 74, 88].map((x) => path(`M${x} 66q-6-15 0-30q6 15 0 30`, 'l2 p2')), seg([38, 67], [102, 67]), poly([[26, 80], [114, 80], [132, 102], [8, 102]], 'l1 fs')),
};
const chart = svg(400, 208, 'Sơ đồ chọn cách đọc đuôi s: âm xì đọc iz, âm vô thanh đọc s, còn lại đọc z',
  rect(6, 6, 236, 44, 'l3 p3', 8), text([124, 24], 'Âm cuối là âm xì?', { size: 14 }), text([124, 43], '/s, z, ʃ, tʃ, ʒ, dʒ/', { size: 14, cls: 't3' }), arrow([242, 28], [292, 28]), text([266, 20], 'có', { size: 13 }), rect(296, 6, 98, 44, 'l3 f0', 8), text([345, 34], '/ɪz/', { size: 18, cls: 't3' }),
  arrow([124, 50], [124, 80]), text([132, 70], 'không', { size: 13, at: 'start' }), rect(6, 82, 236, 44, 'l2 p2', 8), text([124, 100], 'Âm cuối vô thanh?', { size: 14 }), text([124, 119], '/p, t, k, f, θ/', { size: 14, cls: 't2' }), arrow([242, 104], [292, 104]), text([266, 96], 'có', { size: 13 }), rect(296, 82, 98, 44, 'l2 f0', 8), text([345, 110], '/s/', { size: 18, cls: 't2' }),
  arrow([124, 126], [124, 156]), text([132, 146], 'không', { size: 13, at: 'start' }), rect(75, 158, 98, 44, 'l4 p4', 8), text([124, 186], '/z/', { size: 18, cls: 't4' }));

const crate = (x: number, y: number) => rect(x, y, 34, 30, 'l1 p5', 2); const ball = (x: number, y: number) => circ([x, y], 9, 'l3 f3');
const PLACES: [string, string, (x: number, y: number) => string][] = [
  ['next to', 'bên cạnh', (x, y) => crate(x + 24, y + 26) + ball(x + 70, y + 47)], ['between', 'ở giữa hai vật', (x, y) => crate(x + 2, y + 26) + ball(x + 50, y + 47) + crate(x + 64, y + 26)],
  ['in front of', 'phía trước', (x, y) => crate(x + 33, y + 20) + ball(x + 50, y + 51)], ['behind', 'phía sau', (x, y) => ball(x + 62, y + 24) + crate(x + 30, y + 26)],
  ['above', 'phía trên', (x, y) => crate(x + 33, y + 26) + ball(x + 50, y + 9)], ['below', 'phía dưới', (x, y) => crate(x + 33, y + 2) + ball(x + 50, y + 47)],
  ['opposite', 'đối diện', (x, y) => crate(x + 4, y + 26) + arrow([x + 40, y + 36], [x + 72, y + 36], 'soft', 7) + arrow([x + 72, y + 46], [x + 40, y + 46], 'soft', 7) + ball(x + 86, y + 42)], ['in the middle of', 'chính giữa', (x, y) => rect(x + 10, y + 8, 80, 48, 'l1 f0', 3) + ball(x + 50, y + 32)],
];
const places = svg(440, 226, 'Tám vị trí của quả bóng đỏ so với chiếc hộp', ...PLACES.map(([en, vi, draw], i) => { const [x, y] = [5 + (i % 4) * 110, 4 + Math.floor(i / 4) * 114]; return draw(x, y) + text([x + 50, y + 77], en, { size: 14, cls: 't3' }) + text([x + 50, y + 95], vi, { size: 13 }); }));
/** Six rooms on both sides of a hall, seen from above. */
const plan = (up: string[], down: string[]): Svg => svg(380, 190, `Sơ đồ nhà nhìn từ trên xuống. Một bên hành lang: ${up.join(', ')}. Bên kia: ${down.join(', ')}`, ...up.map((n, i) => rect(6 + i * 123, 6, 122, 66, `l1 ${['p2', 'p5', 'p6'][i]}`) + text([67 + i * 123, 44], n, { size: 15 })), rect(6, 72, 368, 44, 'l1 fs'), ...[0, 1, 2].map((i) => seg([53 + i * 123, 72], [81 + i * 123, 72], 'edge fat')), text([190, 99], 'hall', { size: 15, cls: 'ts' }), ...down.map((n, i) => rect(6 + i * 123, 116, 122, 66, `l1 ${['p4', 'p3', 'p7'][i]}`) + text([67 + i * 123, 154], n, { size: 15 }) + seg([53 + i * 123, 116], [81 + i * 123, 116], 'edge fat')));
const living = svg(440, 262, 'Phòng khách: giá sách, đèn cây, ghế xô pha có con mèo phía sau, tranh treo phía trên, chậu cây, bàn học dưới cửa sổ, bàn nhỏ phía trước xô pha',
  seg([0, 176], [440, 176], 'soft'), rect(10, 66, 58, 112, 'l1 p5'), ...[92, 120, 148].map((y) => seg([10, y], [68, y])), ...[[16, 74, 'p3'], [26, 78, 'p2'], [36, 72, 'p4'], [18, 100, 'p6'], [30, 102, 'p3'], [44, 128, 'p2'], [54, 130, 'p4']].map(([x, y, c]) => rect(Number(x), Number(y), 9, Number(y) < 90 ? 92 - Number(y) : Number(y) < 118 ? 120 - Number(y) : 148 - Number(y), `l1 ${c}`)),
  seg([96, 96], [96, 178], 'l1 thick'), poly([[84, 96], [108, 96], [102, 74], [90, 74]], 'l5 p5'), seg([86, 178], [106, 178], 'l1 thick'),
  rect(160, 24, 76, 48, 'l1 f0'), path('M166 66l18-24 12 14 12-20 22 30z', 'l4 p4'), circ([220, 36], 5, 'l5 p5'),
  circ([244, 98], 12, 'l1 p5'), poly([[234, 92], [235, 80], [243, 87]], 'l1 p5'), poly([[246, 87], [254, 80], [255, 92]], 'l1 p5'), circ([240, 97], 1.5, 'f1'), circ([248, 97], 1.5, 'f1'),
  rect(134, 106, 134, 46, 'l1 p3', 8), rect(124, 126, 20, 52, 'l1 p3', 7), rect(258, 126, 20, 52, 'l1 p3', 7), rect(144, 144, 114, 28, 'l1 p3', 4),
  poly([[290, 158], [312, 158], [308, 178], [294, 178]], 'l1 p5'), path('M301 158q-20-14-12-34q12 6 12 34q0-30 14-36q8 24-14 36', 'l4 p4'),
  rect(344, 34, 78, 64, 'l1 p2'), seg([383, 34], [383, 98]), seg([344, 66], [422, 66]), rect(336, 130, 96, 9, 'l1 p5'), seg([344, 139], [344, 178], 'l1 thick'), seg([424, 139], [424, 178], 'l1 thick'),
  path('M150 226a51 13 0 1 0 102 0a51 13 0 1 0-102 0z', 'l1 p5'), seg([170, 236], [170, 252], 'l1 thick'), seg([232, 236], [232, 252], 'l1 thick'), circ([201, 218], 7, 'l3 f3'),
  ...([[39, 58, 'bookcase'], [96, 66, 'lamp'], [198, 18, 'picture'], [279, 96, 'cat'], [201, 134, 'sofa'], [322, 116, 'plant'], [383, 28, 'window'], [384, 156, 'desk'], [298, 232, 'small table']] as [number, number, string][]).map(([x, y, t]) => text([x, y], t, { size: 13, cls: 't2' })));

// Family --------------------------------------------------------------------
const family = (() => {
  const w = 62; const card = (x: number, y: number, name: string, man: boolean) => rect(x - w / 2, y, w, 30, `l1 ${man ? 'p2' : 'p3'}`, man ? 2 : 14) + text([x, y + 20], name, { size: 15 });
  return svg(400, 216, 'Cây gia đình: ông Long và bà Cuc có con là Tuan và Thu; Tuan và Hoa có con là Minh và Mai; Thu và Duc có con là Nga', seg([156, 23], [244, 23]), seg([200, 23], [200, 56]), seg([125, 56], [275, 56]), seg([125, 56], [125, 80]), seg([275, 56], [275, 80]), seg([45, 95], [125, 95]), seg([275, 95], [355, 95]), seg([85, 95], [85, 128]), seg([45, 128], [125, 128]), seg([45, 128], [45, 152]), seg([125, 128], [125, 152]), seg([315, 95], [315, 152]),
    card(156, 8, 'Long', true), card(244, 8, 'Cuc', false), card(45, 80, 'Hoa', false), card(125, 80, 'Tuan', true), card(275, 80, 'Thu', false), card(355, 80, 'Duc', true), card(45, 152, 'Minh', true), card(125, 152, 'Mai', false), card(315, 152, 'Nga', false), rect(96, 197, 16, 12, 'l1 p2', 1), text([118, 208], 'nam', { size: 13, at: 'start' }), rect(196, 197, 18, 12, 'l1 p3', 6), text([220, 208], 'nữ', { size: 13, at: 'start' }));
})();
/** X is Y's relation. */
const KIN: [string, string, string, string][] = [
  ['Tuan', 'Long', 'son', 'con trai'], ['Thu', 'Long', 'daughter', 'con gái'], ['Hoa', 'Tuan', 'wife', 'vợ'], ['Duc', 'Thu', 'husband', 'chồng'], ['Thu', 'Tuan', 'sister', 'em gái hoặc chị gái'], ['Minh', 'Hoa', 'son', 'con trai'], ['Mai', 'Tuan', 'daughter', 'con gái'], ['Mai', 'Minh', 'sister', 'em gái hoặc chị gái'], ['Minh', 'Mai', 'brother', 'anh trai hoặc em trai'],
  ['Thu', 'Mai', 'aunt', 'cô'], ['Tuan', 'Nga', 'uncle', 'bác hoặc cậu'], ['Nga', 'Minh', 'cousin', 'em họ hoặc chị họ'], ['Long', 'Nga', 'grandfather', 'ông'], ['Cuc', 'Minh', 'grandmother', 'bà'], ['Nga', 'Duc', 'daughter', 'con gái'], ['Hoa', 'Mai', 'mother', 'mẹ'], ['Duc', 'Nga', 'father', 'bố'],
];
const PAIR: Record<string, string> = { son: 'daughter', daughter: 'son', wife: 'husband', husband: 'wife', sister: 'brother', brother: 'sister', aunt: 'uncle', uncle: 'aunt', cousin: 'sister', grandfather: 'grandmother', grandmother: 'grandfather', mother: 'father', father: 'mother' };
const kin = (r: Rand): Ex => {
  const [x, y, rel, vi] = r.pick(KIN); const said = `Trong cây gia đình, ${x} là ${vi} của ${y}.`;
  if (r.yes()) return { ask: `Nhìn cây gia đình rồi điền **một từ** (tên người ở dạng sở hữu).\n${x} is ${GAP} ${rel}.  (**${y}**)`, fig: family, field: { k: 'blanks', items: [{ answer: `${y}'s`, type: 'text' }] }, steps: [said, `Người "sở hữu" đứng trước và thêm 's: **${y}'s ${rel}**.`], slips: { [y]: "Thiếu 's sau tên người." } };
  return { ask: `Nhìn cây gia đình rồi chọn câu đúng về ${x}.`, fig: family, field: opts(`${x} is ${y}'s ${rel}.`, `${x} is ${y}'s ${PAIR[rel]}.`, `${x} is ${rel}'s ${y}.`, `${x}'s is ${y} ${rel}.`), steps: [said, `Tiếng Anh nói người trước, quan hệ sau: ${y}'s ${rel}.`, rel === 'cousin' ? 'sister là chị em ruột; con của cô, chú, bác, cậu, dì thì gọi là cousin.' : `${rel} chỉ người ${/daughter|wife|sister|aunt|mother/.test(rel) ? 'nữ' : 'nam'}, còn ${PAIR[rel]} chỉ người ${/daughter|wife|sister|aunt|mother/.test(rel) ? 'nam' : 'nữ'}.`] };
};
/** Owner, what the owner has, meaning; the third kind has a plural without s. */
const OWNERS: [string, 'one' | 'many' | 'odd', string][] = [['Lan', 'one', 'Lan'], ['my brother', 'one', 'anh trai tôi'], ['the teacher', 'one', 'giáo viên'], ['my uncle', 'one', 'chú tôi'], ['my aunt', 'one', 'cô tôi'], ['my best friend', 'one', 'bạn thân tôi'], ['my parents', 'many', 'bố mẹ tôi'], ['my grandparents', 'many', 'ông bà tôi'], ['the students', 'many', 'các học sinh'], ['the girls', 'many', 'các bạn nữ'], ['my cousins', 'many', 'các anh chị em họ của tôi'], ['the teachers', 'many', 'các giáo viên'], ['the children', 'odd', 'bọn trẻ'], ['the men', 'odd', 'những người đàn ông'], ['the women', 'odd', 'những người phụ nữ']];
const OWNED: [string, string][] = [['room', 'phòng'], ['garden', 'khu vườn'], ['photos', 'những bức ảnh'], ['clothes', 'quần áo'], ['chairs', 'những cái ghế'], ['bikes', 'những chiếc xe đạp'], ['books', 'những quyển sách']];
const possess = (r: Rand, lv: Level): Ex => {
  const [o, kind, vi] = r.pick(lv === 1 ? OWNERS.filter((x) => x[1] === 'one') : OWNERS.filter((x) => x[1] !== 'one')); const [t, tv] = r.pick(OWNED); const right = kind === 'many' ? `${o}'` : `${o}'s`;
  return { ask: `Viết cụm từ tiếng Anh: **${tv} của ${vi}**.\nDùng: ${o} / ${t}`, field: { k: 'blanks', items: [{ answer: `${right} ${t}`, type: 'text' }] }, steps: [kind === 'one' ? `**${o}** là số ít nên thêm **'s**.` : kind === 'many' ? `**${o}** là số nhiều đã có s nên chỉ thêm dấu **'** sau s.` : `**${o}** là số nhiều nhưng không tận cùng bằng s nên vẫn thêm **'s**.`, `Chủ sở hữu đứng trước, vật đứng sau: **${right} ${t}**.`], slips: { [`${kind === 'many' ? `${o}'s` : `${o}s'`} ${t}`]: kind === 'many' ? "Từ đã có s số nhiều thì chỉ thêm dấu nháy." : "Từ này không có s số nhiều nên phải thêm 's.", [`the ${t} of ${o}`]: "Với người, dùng sở hữu cách 's thay cho of." } };
};

// Prepositions --------------------------------------------------------------
const SIX = ['kitchen', 'living room', 'bathroom', 'bedroom', 'dining room', 'garage'];
const rowsOf = (r: Rand) => { const m = r.mix(SIX); return [m.slice(0, 3), m.slice(3)]; };
const placeName = (r: Rand): Ex => {
  const [up, down] = rowsOf(r); const [a, b] = r.yes() ? [up, down] : [down, up]; const kind = r.int(0, 2); const i = r.int(0, 2); const end = r.pick([0, 2]);
  const [line, right, wrong, why]: [string, string, string[], Rich] = kind === 0 ? [`The ${a[i]} is ${GAP} the ${b[i]}.`, 'opposite', ['next to', 'between', 'in the middle of'], 'Hai phòng quay mặt vào nhau qua hành lang nên là **opposite** (đối diện).']
    : kind === 1 ? [`The ${a[end]} is ${GAP} the ${a[1]}.`, 'next to', ['opposite', 'between', 'in the middle of'], 'Hai phòng cùng một phía và sát nhau nên là **next to** (bên cạnh). between cần hai vật nối bằng and.']
    : [`The ${a[1]} is ${GAP} the ${a[0]} and the ${a[2]}.`, 'between', ['opposite', 'behind', 'in the middle of'], 'Phòng này có một phòng ở mỗi bên, trong câu có **and**, nên dùng **between**. Cụm in the middle of chỉ đi với một nơi: in the middle of the room.'];
  return { ask: `Sơ đồ nhà nhìn từ trên xuống. Chọn từ đúng.\n${line}`, fig: plan(up, down), field: opts(right, ...wrong), steps: [why, `Câu đủ: ${line.replace(GAP, right)}`] };
};
const placeCheck = (r: Rand): Ex => {
  const [up, down] = rowsOf(r); const fig = plan(up, down);
  if (r.yes(0.4)) { const side = r.yes() ? up : down; const i = r.int(0, 2); const other = side === up ? down : up; return { ask: `Sơ đồ nhà nhìn từ trên xuống. Trả lời câu hỏi.\nWhich room is opposite the ${side[i]}?`, fig, field: opts(`the ${other[i]}`, ...[...side.filter((_, k) => k !== i), other[(i + 1) % 3]].map((x) => `the ${x}`)), steps: ['**opposite** là đối diện, tức là ở phía bên kia hành lang, ngay trước cửa.', `Bước thẳng từ ${side[i]} qua hành lang là tới **the ${other[i]}**.`] }; }
  const t1 = r.yes(); const t2 = r.yes(); const t3 = r.yes(); const t4 = r.yes(); const [i, j] = [r.int(0, 2), r.pick([0, 2])];
  return { ask: 'Sơ đồ nhà nhìn từ trên xuống. Các câu sau đúng hay sai?', fig, field: { k: 'tf', items: [
    [`The ${up[i]} is opposite the ${t1 ? down[i] : down[(i + 1) % 3]}.`, t1, `Đối diện ${up[i]} qua hành lang là ${down[i]}.`],
    [t2 ? `The ${down[1]} is between the ${down[0]} and the ${down[2]}.` : `The ${down[0]} is between the ${down[1]} and the ${down[2]}.`, t2, `Phòng ở giữa dãy này là ${down[1]}.`],
    [`The ${up[j]} is next to the ${t3 ? up[1] : up[2 - j]}.`, t3, `Sát bên ${up[j]} là ${up[1]}.`],
    [t4 ? `The hall is between the ${up[0]} and the ${down[0]}.` : `The ${down[j]} is next to the ${up[j]}.`, t4, t4 ? `Hành lang (hall) nằm giữa hai phòng này.` : `Hai phòng này ở hai phía hành lang nên là opposite, không phải next to.`]] }, steps: ['Xác định từng phòng ở phía nào của hành lang trước. Khác phía và thẳng hàng là opposite; cùng phía và sát nhau là next to; có phòng ở cả hai bên là between.'] };
};

// Vocabulary ----------------------------------------------------------------
const words: Word[] = [
  { en: 'cottage', ipa: '/ˈkɒtɪdʒ/', pos: 'n', vi: 'nhà nhỏ kiểu cổ ở quê', ex: 'My aunt lives in an old country cottage with only two small rooms.', exVi: 'Cô tôi sống trong một ngôi nhà nhỏ kiểu cổ ở quê, chỉ có hai phòng bé.' },
  { en: 'villa', ipa: '/ˈvɪlə/', pos: 'n', vi: 'biệt thự', ex: 'Their villa is huge: it has ten bedrooms, a garden and a swimming pool.', exVi: 'Biệt thự của họ rất lớn: có mười phòng ngủ, một khu vườn và một bể bơi.' },
  { en: 'apartment', ipa: '/əˈpɑːtmənt/', pos: 'n', vi: 'căn hộ', ex: 'My uncle lives in a two-bedroom apartment on the ninth floor.', exVi: 'Chú tôi sống trong một căn hộ hai phòng ngủ ở tầng chín.' },
  { en: 'attic', ipa: '/ˈætɪk/', pos: 'n', vi: 'tầng áp mái', ex: 'The attic is the room right under the roof.', exVi: 'Tầng áp mái là phòng nằm ngay dưới mái nhà.' },
  { en: 'hall', ipa: '/hɔːl/', pos: 'n', vi: 'sảnh vào nhà, hành lang', ex: 'The hall is the first room you see when you open the front door.', exVi: 'Sảnh là phòng đầu tiên bạn thấy khi mở cửa trước.' },
  { en: 'ceiling', ipa: '/ˈsiːlɪŋ/', pos: 'n', vi: 'trần nhà', ex: 'A big light hangs from the ceiling in the middle of the room.', exVi: 'Một chiếc đèn to treo trên trần ở giữa phòng.' },
  { en: 'dishwasher', ipa: '/ˈdɪʃwɒʃə/', pos: 'n', vi: 'máy rửa bát', ex: 'The dishwasher cleans all our plates and bowls in an hour.', exVi: 'Máy rửa bát rửa sạch hết bát đĩa của nhà tôi trong một giờ.' },
  { en: 'wardrobe', ipa: '/ˈwɔːdrəʊb/', pos: 'n', vi: 'tủ quần áo', ex: 'Her coats and dresses hang in a tall wardrobe.', exVi: 'Áo khoác và váy của cô ấy treo trong một chiếc tủ quần áo cao.' },
  { en: 'chest of drawers', ipa: '/ˌtʃest əv ˈdrɔːz/', pos: 'n', vi: 'tủ ngăn kéo', ex: 'This low chest of drawers has five drawers and no doors.', exVi: 'Chiếc tủ thấp này có năm ngăn kéo và không có cánh cửa.' },
  { en: 'microwave', ipa: '/ˈmaɪkrəweɪv/', pos: 'n', vi: 'lò vi sóng', ex: 'You can heat the soup in the microwave in two minutes.', exVi: 'Bạn có thể hâm nóng món súp bằng lò vi sóng trong hai phút.' },
  { en: 'sink', ipa: '/sɪŋk/', pos: 'n', vi: 'bồn rửa', ex: 'He is washing the vegetables in the kitchen sink.', exVi: 'Anh ấy đang rửa rau ở bồn rửa trong bếp.' },
  { en: 'furniture', ipa: '/ˈfɜːnɪtʃə/', pos: 'n', vi: 'đồ đạc trong nhà', ex: 'There is not much furniture in this room, only a bed and a desk.', exVi: 'Phòng này không có nhiều đồ đạc, chỉ có một chiếc giường và một chiếc bàn.' },
  { en: 'shelf', ipa: '/ʃelf/', pos: 'n', vi: 'cái kệ, cái giá', ex: 'Please put the books back on the top shelf.', exVi: 'Hãy đặt sách về chỗ cũ trên kệ cao nhất.' },
  { en: 'balcony', ipa: '/ˈbælkəni/', pos: 'n', vi: 'ban công', ex: 'We often sit outside on the balcony and look down at the street.', exVi: 'Chúng tôi hay ngồi ngoài ban công và nhìn xuống đường.' },
  { en: 'messy', ipa: '/ˈmesi/', pos: 'adj', vi: 'bừa bộn', ex: 'My brother\'s room is messy: there are clothes all over the floor.', exVi: 'Phòng của anh trai tôi bừa bộn: quần áo vứt khắp sàn.' },
  { en: 'tidy', ipa: '/ˈtaɪdi/', pos: 'adj', vi: 'gọn gàng, ngăn nắp', ex: 'She puts everything in the right place, so her desk is always tidy.', exVi: 'Cô ấy để mọi thứ đúng chỗ nên bàn học của cô ấy luôn gọn gàng.' },
  { en: 'comfortable', ipa: '/ˈkʌmftəbl/', pos: 'adj', vi: 'thoải mái, dễ chịu', ex: 'This sofa is so soft and comfortable that I often fall asleep on it.', exVi: 'Chiếc ghế xô pha này mềm và thoải mái đến mức tôi hay ngủ quên trên đó.' },
  { en: 'country house', ipa: '/ˌkʌntri ˈhaʊs/', pos: 'n', vi: 'nhà ở vùng quê', ex: 'My grandparents have a country house with rice fields all around it.', exVi: 'Ông bà tôi có một ngôi nhà ở vùng quê, xung quanh là ruộng lúa.' },
  { en: 'department store', ipa: '/dɪˈpɑːtmənt stɔː/', pos: 'n', vi: 'cửa hàng bách hóa', ex: 'You can buy clothes, lamps and toys at the department store.', exVi: 'Bạn có thể mua quần áo, đèn và đồ chơi ở cửa hàng bách hóa.' },
  { en: 'move', ipa: '/muːv/', pos: 'v', vi: 'chuyển nhà', ex: 'We are going to move to a new city next month.', exVi: 'Tháng sau chúng tôi sẽ chuyển đến một thành phố mới.' },
];
const vi = (en: string) => words.find((w) => w.en === en)!.vi;
const SAME: [string, string][] = [['cottage', 'country house'], ['villa', 'country house'], ['villa', 'apartment'], ['attic', 'hall'], ['wardrobe', 'chest of drawers'], ['sink', 'dishwasher'], ['cottage', 'villa'], ['cottage', 'apartment'], ['apartment', 'country house'], ['ceiling', 'shelf'], ['comfortable', 'tidy']];
const wordLesson = wordKinds('A6.2.01', words).map((k, i) => apart(k, i === 0 ? SAME.map(([a, b]): [string, string] => [vi(a), vi(b)]) : SAME));
/** Frame, right word, wrong words, meaning, the reason. */
const PHRASES: [string, string, string[], string, string][] = [
  [`Put the dirty plates in the ${GAP}, please.`, 'sink', ['shelf', 'ceiling', 'wardrobe'], 'Làm ơn cho đĩa bẩn vào bồn rửa.', 'Đĩa bẩn để vào nơi rửa: **in the sink**.'],
  [`Your bag is on the top ${GAP}.`, 'shelf', ['sink', 'ceiling', 'hall'], 'Cặp của em ở trên kệ cao nhất.', '**on the top shelf**: trên tầng kệ cao nhất. Trần nhà và bồn rửa không có tầng.'],
  [`My socks are in the chest of ${GAP}.`, 'drawers', ['shelves', 'doors', 'clothes'], 'Tất của tôi ở trong tủ ngăn kéo.', 'Tên của đồ vật này là một cụm cố định: **chest of drawers** (tủ gồm nhiều ngăn kéo).'],
  [`A desk is a piece of ${GAP}.`, 'furniture', ['furnitures', 'apartment', 'kitchen'], 'Bàn học là một món đồ đạc.', '**furniture** không đếm được nên không có dạng furnitures; muốn đếm thì nói **a piece of furniture**.'],
  [`I always ${GAP} my bed after I get up.`, 'make', ['do', 'move to', 'play'], 'Tôi luôn dọn giường sau khi ngủ dậy.', 'Dọn giường, gấp chăn là **make the bed**, một cụm cố định.'],
  [`Mum often asks me to ${GAP} the housework.`, 'do', ['make', 'play', 'go'], 'Mẹ hay nhờ tôi làm việc nhà.', 'Việc nhà đi với **do**: do the housework, do the washing-up.'],
  [`They want to move ${GAP} a bigger apartment.`, 'to', ['at', 'on', 'of'], 'Họ muốn chuyển đến một căn hộ lớn hơn.', 'Chuyển đến đâu là **move to** + nơi chốn.'],
  [`We live ${GAP} the fifth floor.`, 'on', ['in', 'at', 'to'], 'Chúng tôi sống ở tầng năm.', 'Ở tầng mấy dùng **on**: on the fifth floor. Bài này đếm tầng như ở Việt Nam; riêng ở Anh, first floor là tầng ngay trên tầng trệt (ground floor).'],
  [`There is a big clock ${GAP} the wall.`, 'on', ['in', 'of', 'to'], 'Có một chiếc đồng hồ to trên tường.', 'Treo trên mặt tường dùng **on the wall**.'],
  [`Please ${GAP} the lights before you go out.`, 'turn off', ['turn on', 'put in', 'wash up'], 'Hãy tắt đèn trước khi ra ngoài.', '**turn off** là tắt, turn on là bật. Ra ngoài thì cần tắt đèn.'],
  [`Her room is ${GAP}, so she wants to tidy it.`, 'messy', ['tidy', 'comfortable', 'quiet'], 'Phòng cô ấy bừa bộn nên cô ấy muốn dọn.', 'Phải dọn (tidy, ở đây là động từ) nghĩa là phòng đang **messy**.'],
  [`There isn't ${GAP} furniture in the hall.`, 'much', ['many', 'a', 'two'], 'Ở sảnh không có nhiều đồ đạc.', 'furniture không đếm được nên đi với **much**, không đi với many, a hay số đếm.'],
];
const odd = (list: string[], out: string, why: Rich): Q => q(2, 'Từ nào khác nhóm với ba từ còn lại?', out, list, why);

// Sounds --------------------------------------------------------------------
type Sound = [marked: string, ipa: string];
const show = (list: Sound[]) => list.map(([w, i]) => `${w} ${i}`).join('; ');
type End = '/s/' | '/z/' | '/ɪz/';
/** Words by the sound of the ending; `last` is the sound before it. */
const ENDS: Record<End, [marked: string, ipa: string, last: string][]> = {
  '/s/': [['lamp__s__', '/læmps/', '/p/'], ['sink__s__', '/sɪŋks/', '/k/'], ['shop__s__', '/ʃɒps/', '/p/'], ['desk__s__', '/desks/', '/k/'], ['light__s__', '/laɪts/', '/t/'], ['roof__s__', '/ruːfs/', '/f/'], ['month__s__', '/mʌnθs/', '/θ/'], ['laugh__s__', '/lɑːfs/', '/f/'], ['apartment__s__', '/əˈpɑːtmənts/', '/t/'], ['clock__s__', '/klɒks/', '/k/']],
  '/z/': [['chair__s__', '/tʃeəz/', '/eə/'], ['bed__s__', '/bedz/', '/d/'], ['room__s__', '/ruːmz/', '/m/'], ['villa__s__', '/ˈvɪləz/', '/ə/'], ['window__s__', '/ˈwɪndəʊz/', '/əʊ/'], ['wall__s__', '/wɔːlz/', '/l/'], ['kitchen__s__', '/ˈkɪtʃɪnz/', '/n/'], ['ceiling__s__', '/ˈsiːlɪŋz/', '/ŋ/'], ['toy__s__', '/tɔɪz/', '/ɔɪ/'], ['garden__s__', '/ˈɡɑːdnz/', '/n/']],
  '/ɪz/': [['fridg__es__', '/ˈfrɪdʒɪz/', '/dʒ/'], ['hous__es__', '/ˈhaʊzɪz/', '/s/'], ['glass__es__', '/ˈɡlɑːsɪz/', '/s/'], ['box__es__', '/ˈbɒksɪz/', '/s/'], ['watch__es__', '/ˈwɒtʃɪz/', '/tʃ/'], ['dish__es__', '/ˈdɪʃɪz/', '/ʃ/'], ['cottag__es__', '/ˈkɒtɪdʒɪz/', '/dʒ/'], ['bridg__es__', '/ˈbrɪdʒɪz/', '/dʒ/'], ['vas__es__', '/ˈvɑːzɪz/', '/z/'], ['bench__es__', '/ˈbentʃɪz/', '/tʃ/']],
};
/** All end in the letters -es, but not all in /ɪz/. */
const ES: Record<End, [string, string, string][]> = {
  '/ɪz/': ENDS['/ɪz/'],
  '/z/': [['microwav__es__', '/ˈmaɪkrəweɪvz/', '/v/'], ['wardrob__es__', '/ˈwɔːdrəʊbz/', '/b/'], ['shelv__es__', '/ʃelvz/', '/v/'], ['tabl__es__', '/ˈteɪblz/', '/l/'], ['balconi__es__', '/ˈbælkəniz/', '/i/'], ['sho__es__', '/ʃuːz/', '/uː/'], ['phon__es__', '/fəʊnz/', '/n/'], ['pictur__es__', '/ˈpɪktʃəz/', '/ə/']],
  '/s/': [['plat__es__', '/pleɪts/', '/t/'], ['cak__es__', '/keɪks/', '/k/'], ['lak__es__', '/leɪks/', '/k/'], ['envelop__es__', '/ˈenvələʊps/', '/p/'], ['not__es__', '/nəʊts/', '/t/'], ['bik__es__', '/baɪks/', '/k/']],
};
const reason = (e: End, last: string): Rich => e === '/ɪz/' ? `Âm cuối ${last} là âm xì nên phải chen thêm nguyên âm: đọc **/ɪz/**.` : e === '/s/' ? `Âm cuối ${last} là âm vô thanh nên đọc **/s/**.` : `Âm cuối ${last} là âm hữu thanh nên đọc **/z/**.`;
const NEAR: [string, string, string][][] = [
  [['price', '/praɪs/', 'giá tiền'], ['prize', '/praɪz/', 'giải thưởng']], [['ice', '/aɪs/', 'đá, băng'], ['eyes', '/aɪz/', 'đôi mắt']], [['place', '/pleɪs/', 'nơi chốn'], ['plays', '/pleɪz/', 'chơi']], [['bus', '/bʌs/', 'xe buýt'], ['buzz', '/bʌz/', 'tiếng vo ve']], [['peace', '/piːs/', 'hòa bình'], ['peas', '/piːz/', 'đậu Hà Lan']], [['once', '/wʌns/', 'một lần'], ['ones', '/wʌnz/', 'những cái']], [['race', '/reɪs/', 'cuộc đua'], ['rays', '/reɪz/', 'các tia sáng']], [['rice', '/raɪs/', 'gạo, cơm'], ['rise', '/raɪz/', 'mọc lên']],
  [['lamp', '/læmp/', 'một cái đèn'], ['lamps', '/læmps/', 'nhiều cái đèn']], [['fridge', '/frɪdʒ/', 'một cái tủ lạnh'], ['fridges', '/ˈfrɪdʒɪz/', 'nhiều cái tủ lạnh']], [['chair', '/tʃeə/', 'một cái ghế'], ['chairs', '/tʃeəz/', 'nhiều cái ghế']], [['house', '/haʊs/', 'một ngôi nhà'], ['houses', '/ˈhaʊzɪz/', 'nhiều ngôi nhà']], [['shelf', '/ʃelf/', 'một cái kệ'], ['shelves', '/ʃelvz/', 'nhiều cái kệ']], [['desk', '/desk/', 'một cái bàn học'], ['desks', '/desks/', 'nhiều cái bàn học']],
];
const PLURAL: [string, string, End, Rich][] = [
  ['lamp', 'lamps', '/s/', 'Thêm s.'], ['sink', 'sinks', '/s/', 'Thêm s.'], ['apartment', 'apartments', '/s/', 'Thêm s.'], ['roof', 'roofs', '/s/', 'roof là ngoại lệ: chỉ thêm s, không đổi f thành ves.'], ['plate', 'plates', '/s/', 'Từ đã có e nên thêm s. Âm cuối là /t/, chữ e câm.'],
  ['bed', 'beds', '/z/', 'Thêm s.'], ['villa', 'villas', '/z/', 'Thêm s.'], ['shelf', 'shelves', '/z/', 'shelf đổi f thành v rồi thêm es.'], ['balcony', 'balconies', '/z/', 'Phụ âm + y đổi thành ies.'], ['wardrobe', 'wardrobes', '/z/', 'Từ đã có e nên thêm s. Âm cuối là /b/, chữ e câm.'], ['microwave', 'microwaves', '/z/', 'Từ đã có e nên thêm s. Âm cuối là /v/.'], ['knife', 'knives', '/z/', 'knife đổi fe thành ves.'], ['toy', 'toys', '/z/', 'Nguyên âm + y chỉ thêm s.'], ['key', 'keys', '/z/', 'Nguyên âm + y chỉ thêm s.'], ['ceiling', 'ceilings', '/z/', 'Thêm s.'],
  ['fridge', 'fridges', '/ɪz/', 'Từ đã có e nên thêm s.'], ['house', 'houses', '/ɪz/', 'Từ đã có e nên thêm s; chữ s giữa từ đổi sang đọc /z/.'], ['cottage', 'cottages', '/ɪz/', 'Từ đã có e nên thêm s.'], ['box', 'boxes', '/ɪz/', 'Tận cùng là x nên thêm es.'], ['glass', 'glasses', '/ɪz/', 'Tận cùng là s nên thêm es.'], ['dish', 'dishes', '/ɪz/', 'Tận cùng là sh nên thêm es.'], ['bench', 'benches', '/ɪz/', 'Tận cùng là ch nên thêm es.'], ['brush', 'brushes', '/ɪz/', 'Tận cùng là sh nên thêm es.'], ['dishwasher', 'dishwashers', '/z/', 'Thêm s. Từ kết thúc bằng âm /ə/, không phải /ʃ/.'],
];

// Listening -----------------------------------------------------------------
const newRoom = ["Nick, this is your new room. What do you think?", "It's great, Mum! How about putting the bed next to the window?", "I don't think so. It's cold there in winter. Let's put it opposite the door.", "OK. And where can I put my desk?", "Put it next to the window. You can see the garden when you study.", "Good idea. I also need a lamp and a shelf.", "You can use the lamp in the hall, but we don't have a shelf.", "Let's buy one at the department store this afternoon.", "Great! Let's go at three o'clock."];
const grandHouse = ["Hello, I'm Vy. I want to tell you about my grandparents' house.", "It is a country house about twenty kilometres from the city. There are two bedrooms, a living room and a kitchen.", "My favourite room is the kitchen because it is always warm, and Grandma makes cakes there.", "Behind the house, there is a pond with a lot of fish. In front of the house, there are five fruit trees.", "My grandparents don't have a dishwasher, so I help them wash the dishes after dinner.", "We visit them twice a month, and I always have a good time there."];

// Reading -------------------------------------------------------------------
const boatRoom = "My cousin Ha lives in a small cottage near the sea. Her bedroom is in the attic, and it looks like a ship. The window is round, and the bed is a real wooden boat! Above the bed, there are blue fish on the ceiling. There isn't a wardrobe in the room, so Ha keeps her clothes in two big boxes under the bed. Her desk is opposite the window, and a tall lamp stands next to it. There is also a long shelf with more than fifty shells. The room is never messy because Ha tidies it every morning. When I stay there, I listen to the sea and fall asleep in ten minutes.";
const kateMail = "Hi Linh,\nThanks for your email and the photos of your country house. We live in a new apartment. It is on the eighth floor, and it has six rooms: a living room, a kitchen, three bedrooms and a bathroom. The living room is big and bright. There is a sofa in the middle, and the TV is opposite it. The kitchen is next to the living room. It has a dishwasher, so I don't wash the dishes now! My favourite place is the balcony. My mother grows flowers there, and we can see the river. My bedroom doesn't have much furniture. We want to buy a chest of drawers this weekend. How about visiting us next month?\nLove,\nKate";

const chapter: Chapter = {
  id: 'A6.2', name: 'Nhà của em', lessons: [
    {
      id: 'A6.2.01', title: 'Từ vựng: nhà của em', use: 'Gọi tên các kiểu nhà, các phòng và đồ đạc.', need: ['A6.1.01'],
      core: [
        { fig: house('Mặt cắt một ngôi nhà có tầng áp mái, phòng ngủ, phòng tắm, ban công, sảnh, phòng khách và bếp', (x) => x) },
        { table: [['Nhóm', 'Từ'], ['Kiểu nhà', 'cottage, villa, apartment, country house'], ['Phần của nhà', 'attic, hall, ceiling, balcony'], ['Đồ đạc, máy móc', 'wardrobe, chest of drawers, shelf, sink, microwave, dishwasher'], ['Miêu tả', 'messy, tidy, comfortable'], ['Khác', 'furniture, department store, move']] },
        '**furniture** không đếm được: some furniture, much furniture, **a piece of** furniture.',
        '**tidy** vừa là tính từ (a tidy room), vừa là động từ (tidy the room).',
      ],
      words,
      why: ['furniture là tên chung cho cả bàn, ghế, tủ, giống từ "đồ đạc" trong tiếng Việt: ta cũng không nói "một đồ đạc", mà nói "một món đồ đạc". Vì vậy furniture không có s và luôn đi với động từ số ít (is).'],
      example: { ask: 'Sửa câu: There are many furnitures in my room.', steps: ['furniture không đếm được nên bỏ s.', 'Danh từ không đếm được đi với is và much (hoặc a lot of), không đi với are và many.', 'Câu đúng: There **is a lot of furniture** in my room. (Phòng tôi có nhiều đồ đạc.)'] },
      mistakes: ['Viết furnitures hoặc a furniture. Đúng là furniture, a piece of furniture.', 'Số nhiều của shelf là **shelves**, không phải shelfs.', '**ceiling** là trần nhà nhìn từ trong phòng; **roof** là mái nhà nhìn từ bên ngoài.'],
      kinds: [
        ...wordLesson,
        { id: 'A6.2.01d', name: 'Nhìn tranh, ghép cụm, tìm từ khác nhóm', lv: [1, 2], gen: (r, lv) => {
          if (lv === 1) {
            if (r.yes()) { const names = Object.keys(THINGS); const w = r.pick(names); return { ask: 'Tranh vẽ đồ vật gì?', fig: THINGS[w], field: opts(w, ...r.mix(names.filter((x) => x !== w))), steps: [`Đây là **${w}**: ${vi(w)}.`] }; }
            const names = Object.keys(ROOMS); const w = r.pick(names); const room: Record<string, string> = { bedroom: 'phòng ngủ', bathroom: 'phòng tắm', 'living room': 'phòng khách', kitchen: 'bếp' }; return { ask: 'Phần tô xanh có dấu hỏi trong ngôi nhà gọi là gì?', fig: house('Mặt cắt một ngôi nhà, một phần được tô màu', (x) => (x === w ? '?' : ''), w), field: opts(w, ...r.mix(names.filter((x) => x !== w))), steps: [`Phần này là **${w}**: ${room[w] ?? vi(w)}.`] };
          }
          const [frame, right, wrong, meaning, why] = r.pick(PHRASES); return { ask: `Chọn từ ghép đúng với phần còn lại của câu.\n${frame}`, field: opts(right, ...wrong), steps: [why, `Nghĩa cả câu: ${meaning}`] };
        }, bank: [
          odd(['cottage', 'villa', 'apartment'], 'wardrobe', 'cottage, villa, apartment là nơi để ở; **wardrobe** là tủ quần áo.'),
          odd(['hall', 'attic', 'kitchen'], 'microwave', 'hall, attic, kitchen là phần của ngôi nhà; **microwave** là lò vi sóng.'),
          odd(['messy', 'tidy', 'comfortable'], 'furniture', 'messy, tidy, comfortable là tính từ; **furniture** là danh từ.'),
          odd(['sofa', 'wardrobe', 'chest of drawers'], 'ceiling', 'sofa, wardrobe, chest of drawers là đồ đạc; **ceiling** là trần nhà, một phần của căn phòng.'),
          odd(['dishwasher', 'microwave', 'fridge'], 'shelf', 'dishwasher, microwave, fridge là máy chạy bằng điện; **shelf** là cái kệ.'),
          odd(['living room', 'bedroom', 'bathroom'], 'department store', 'Ba từ kia là phòng trong nhà; **department store** là cửa hàng bách hóa.'),
          { lv: 2, ask: 'Ghép đồ vật với nơi hay đặt nó nhất.', field: { k: 'match', pairs: [['wardrobe', 'bedroom'], ['dishwasher', 'kitchen'], ['shower', 'bathroom'], ['old boxes', 'attic']] }, steps: ['Tủ quần áo ở phòng ngủ, máy rửa bát ở bếp, vòi sen ở phòng tắm, thùng đồ cũ cất trên tầng áp mái.'] },
          { lv: 2, ask: 'Ghép nửa đầu với nửa sau để thành cụm từ.', field: { k: 'match', pairs: [['a chest of', 'drawers'], ['a department', 'store'], ['a country', 'house'], ['a piece of', 'furniture']] }, steps: ['a chest of drawers: tủ ngăn kéo; a department store: cửa hàng bách hóa; a country house: nhà ở vùng quê; a piece of furniture: một món đồ đạc.'] },
          { lv: 2, ask: 'Ghép đồ vật với việc dùng đồ vật đó.', field: { k: 'match', pairs: [['microwave', 'heat food'], ['sink', 'wash your hands'], ['wardrobe', 'hang clothes'], ['shelf', 'keep books']] }, steps: ['microwave để hâm nóng thức ăn; sink để rửa tay; wardrobe để treo quần áo; shelf để xếp sách.'] },
        ] },
        { id: 'A6.2.01e', name: 'Dạng đúng của từ', lv: [3], bank: [
          slip(typed(3, `Viết dạng đúng của từ trong ngoặc.\nThere are three ${GAP} above my desk. (**SHELF**)`, 'shelves', [], 'three đòi hỏi danh từ số nhiều.', 'shelf đổi f thành v rồi thêm es: **shelves**.'), { shelfs: 'shelf đổi f thành v khi thêm es.' }),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nThe apartments in this building have big ${GAP}. (**BALCONY**)`, 'balconies', [], 'Nhiều căn hộ có nhiều ban công nên cần số nhiều; trước big cũng không có a.', 'Phụ âm + y đổi thành ies: **balconies**.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nHe never tidies his room, so it is always ${GAP}. (**MESS**)`, 'messy', [], 'Sau is always cần tính từ.', 'mess (sự bừa bộn) thêm -y thành **messy** (bừa bộn).'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nI love this chair. It is very ${GAP}. (**COMFORT**)`, 'comfortable', ['comfy'], 'Sau very cần tính từ.', 'comfort (sự thoải mái) thêm -able thành **comfortable**.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nThis old bed is hard and ${GAP}. I can't sleep on it. (**COMFORT**)`, 'uncomfortable', [], 'Không ngủ được nên nghĩa phải là không thoải mái.', 'Thêm un- vào trước comfortable để có nghĩa ngược lại: **uncomfortable**.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nOur ${GAP} is broken, so we wash the plates in the sink. (**DISHWASH**)`, 'dishwasher', [], 'Sau Our cần danh từ chỉ đồ vật.', 'Thêm -er để chỉ máy làm việc đó: **dishwasher** (máy rửa bát).'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nLook at this ${GAP} room! There are toys all over the floor. (**TIDY**)`, 'untidy', [], 'Đồ chơi vứt khắp sàn nên phòng không gọn.', 'Thêm un- vào trước tidy: **untidy** (không gọn gàng), cùng nghĩa với messy.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nMy sister ${GAP} her bedroom every Sunday. (**TIDY**)`, 'tidies', [], 'Chỗ trống đứng sau chủ ngữ và trước her bedroom nên là động từ. every Sunday báo hiện tại đơn.', 'My sister là ngôi thứ ba số ít; phụ âm + y đổi thành ies: **tidies**.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nHer new house is really ${GAP}. (**BEAUTY**)`, 'beautiful', [], 'Sau is really cần tính từ.', 'beauty (vẻ đẹp) đổi y thành i rồi thêm -ful, một chữ l: **beautiful**.'),
          typed(3, `Viết dạng đúng của từ trong ngoặc.\nTheir villa has a large ${GAP} pool. (**SWIM**)`, 'swimming', [], 'Bể bơi là cụm cố định **swimming pool**.', 'swim gấp đôi m rồi thêm -ing: **swimming**.'),
        ] },
      ],
    },
    {
      id: 'A6.2.02', title: 'Ngữ âm: đuôi -s, -es', use: 'Đọc đúng số nhiều và động từ ngôi thứ ba: lamps, beds, fridges.', need: ['A6.2.01'],
      core: [
        { fig: chart },
        { table: [['Đọc là', 'Sau âm', 'Ví dụ'], ['/ɪz/', '/s, z, ʃ, tʃ, ʒ, dʒ/', 'glasses, houses, dishes, watches, fridges'], ['/s/', '/p, t, k, f, θ/', 'lamps, plates, sinks, roofs, months'], ['/z/', 'các âm còn lại, kể cả nguyên âm', 'beds, chairs, rooms, villas, shelves']] },
        'Xét **âm cuối** của từ gốc, không xét chữ cái cuối: laugh /lɑːf/ kết thúc bằng âm /f/ nên laughs đọc /s/.',
        'Quy tắc này dùng cho cả danh từ số nhiều, động từ (she walks) và sở hữu cách (Mai\'s).',
      ],
      why: ['Đặt tay lên cổ và đọc: âm **vô thanh** không làm cổ họng rung (/p, t, k, f, θ/), âm **hữu thanh** làm rung (/b, d, g, v, m, n, l/ và mọi nguyên âm). Đuôi s "theo" âm đứng trước: trước không rung thì đọc /s/, trước rung thì đọc /z/.', 'Sau âm xì, thêm /s/ hoặc /z/ sẽ thành hai âm xì dính nhau, người nghe không phân biệt được, nên phải chen /ɪ/ vào giữa. Từ vì thế dài thêm một âm tiết.'],
      example: { ask: 'Đuôi của wardrobes và fridges đọc thế nào?', steps: ['wardrobe /ˈwɔːdrəʊb/ kết thúc bằng âm /b/ (chữ e câm). /b/ hữu thanh nên wardrobes đọc **/z/**.', 'fridge /frɪdʒ/ kết thúc bằng âm /dʒ/, một âm xì, nên fridges đọc **/ɪz/**.', 'Cả hai viết giống nhau (-es) nhưng đọc khác nhau vì âm cuối khác nhau.'] },
      mistakes: ['Thấy viết -es là đọc /ɪz/. Trong microwaves, tables, shoes đuôi đọc /z/; trong plates đọc /s/.', 'Bỏ hẳn âm cuối, khiến "two lamps" nghe như "two lamp".', 'Nhìn chữ gh trong laughs mà không nhận ra âm /f/.'],
      trick: [{ name: 'tìm âm xì trước', body: 'Khi chọn từ đọc khác, tìm ngay từ có âm cuối /s, z, ʃ, tʃ, ʒ, dʒ/. Từ đó đọc /ɪz/. Nếu chỉ có một từ như vậy thì đó là đáp án, không cần xét ba từ còn lại.', because: 'Chỉ sau âm xì mới cần chen nguyên âm. Nếu ba từ còn lại không có âm xì thì đuôi của chúng chỉ có thể là /s/ hoặc /z/, chắc chắn khác /ɪz/.', when: 'Câu chọn từ có đuôi -s, -es đọc khác, và đúng một từ có âm xì ở cuối. Xét âm, không xét chữ: clothes, goes không đọc /ɪz/.' }],
      kinds: [
        { id: 'A6.2.02a', name: 'Xếp từ theo cách đọc đuôi', lv: [1], gen: (r) => {
          const all: End[] = ['/s/', '/z/', '/ɪz/'];
          if (r.yes(0.6)) { const e = r.pick(all); const [w, ipa, last] = r.pick(ENDS[e]); return { ask: `Phần gạch chân trong từ ${w} đọc là gì?`, field: { k: 'choice', options: [e, ...all.filter((x) => x !== e)], show: all }, steps: [reason(e, last), `Phiên âm: ${w} ${ipa}.`] }; }
          const list = r.mix([...all, r.pick(all)].map((e) => [e, r.pick(ENDS[e])] as const)); const seen = new Set(list.map((x) => x[1][0])); const use = seen.size === 4 ? list : list.filter((x, i) => list.findIndex((y) => y[1][0] === x[1][0]) === i);
          return { ask: 'Ghép mỗi từ với cách đọc phần gạch chân. Một cách đọc có thể dùng nhiều lần.', field: { k: 'match', pairs: use.map(([e, x]) => [x[0], e]) }, steps: use.map(([e, x]) => `${x[0]} ${x[1]}: ${reason(e, x[2])}`) };
        } },
        { id: 'A6.2.02b', name: 'Chọn từ phát âm khác', lv: [2, 3], gen: (r, lv) => {
          const src = lv === 2 ? ENDS : ES; const all: End[] = ['/s/', '/z/', '/ɪz/']; const e = r.pick(all); const o = r.pick(all.filter((x) => x !== e)); const same = r.mix(src[e]).slice(0, 3); const out = r.pick(src[o]);
          return { ask: 'Từ nào có phần gạch chân đọc khác ba từ còn lại?', field: opts(out[0], ...same.map((x) => x[0])), steps: [...(lv === 3 ? ['Cả bốn từ đều viết -es, nên phải xét âm đứng trước đuôi, không nhìn chữ.'] : []), `Ba từ đọc ${e}: ${show(same.map((x) => [x[0], x[1]]))}.`, `Từ khác: ${out[0]} ${out[1]}. ${reason(o, out[2])}`] };
        } },
        { id: 'A6.2.02c', name: 'Nghe chọn từ', lv: [2], gen: (r) => { const t = r.pick(NEAR); const w = r.pick(t); const plural = `${t[0][0]}s` === t[1][0] || t[0][0] === 'shelf'; const twice = r.yes(); return { ask: twice ? 'Nghe một từ đọc hai lần. Đó là từ nào?' : 'Nghe và chọn từ em nghe được.', listen: twice ? [`${w[0]}.`, `${w[0]}.`] : [`${w[0]}.`], field: { k: 'choice', options: [w[0], ...t.filter((x) => x !== w).map((x) => x[0])], show: t.map((x) => x[0]) }, steps: [`Từ nghe được là **${w[0]}** ${w[1]}: ${w[2]}.`, `So sánh: ${t.map((x) => `${x[0]} ${x[1]} (${x[2]})`).join('; ')}. ${plural ? 'Hai từ chỉ khác nhau ở đuôi số nhiều.' : 'Hai từ chỉ khác âm cuối: /s/ không rung cổ họng, /z/ có rung và nguyên âm trước nó nghe dài hơn.'}`] }; } },
        { id: 'A6.2.02d', name: 'Viết số nhiều và cách đọc', lv: [3], gen: (r) => { const [one, many, e, why] = r.pick(PLURAL); const s = e.replace(/\//g, ''); const plain = s === 'ɪz' ? 'iz' : s; return { ask: `Viết dạng số nhiều của **${one}** và cho biết đuôi đọc là /s/, /z/ hay /ɪz/ (gõ s, z hoặc iz).`, field: { k: 'blanks', items: [{ label: 'Số nhiều:', answer: many, type: 'text' }, { label: 'Đuôi đọc là:', answer: plain, type: 'text', accept: [s, `/${s}/`, `/${plain}/`] }] }, steps: [`${why} Viết là **${many}**.`, e === '/ɪz/' ? 'Từ gốc kết thúc bằng âm xì nên đuôi đọc **/ɪz/**.' : e === '/s/' ? 'Từ gốc kết thúc bằng âm vô thanh nên đuôi đọc **/s/**.' : many.endsWith('ves') && !one.endsWith('ve') ? 'Âm cuối đổi thành /v/, là âm hữu thanh, nên đuôi đọc **/z/**.' : 'Từ gốc kết thúc bằng âm hữu thanh hoặc nguyên âm nên đuôi đọc **/z/**.'] }; } },
      ],
    },
    {
      id: 'A6.2.03', title: 'Sở hữu cách', use: 'Nói vật này của ai, người này là gì của ai.', need: ['A6.2.01'],
      formulas: [
        { name: "Danh từ số ít", tex: "\\text{Lan} + \\textbf{'s} + \\text{room}", when: "Tên người hoặc danh từ số ít: thêm 's.", keys: ['possessive case', 'sở hữu cách'] },
        { name: 'Số nhiều có s', tex: "\\text{my parents} + \\textbf{'} + \\text{room}", when: 'Danh từ số nhiều đã có s: chỉ thêm dấu nháy.' },
        { name: 'Số nhiều không có s', tex: "\\text{the children} + \\textbf{'s} + \\text{toys}", when: "children, men, women, people: thêm 's." },
      ],
      core: [
        '**Người có** đứng trước, **vật được có** đứng sau: Lan\'s room là phòng của Lan.',
        'Danh từ sau \'s không có a, an, the: Lan\'s room, không viết Lan\'s the room.',
        { table: [['Dạng', "'s là gì", 'Dấu hiệu'], ["Lan's **room** is big.", 'của Lan', 'ngay sau là danh từ'], ["Lan's **tall**.", 'Lan is', 'sau là tính từ, a/an, V-ing, nơi chốn']] },
        'Hai người cùng có một thứ: chỉ người sau thêm \'s: **Nam and Mai\'s** house.',
      ],
      why: ["Dấu nháy cho biết có mấy người: **my brother's** room là phòng của một anh, **my brothers'** room là phòng chung của nhiều anh. Khi nói hai cụm này nghe giống nhau, nên khi viết phải đặt dấu đúng chỗ.", "children đã là số nhiều nhưng không có s, vì vậy vẫn cần 's để có âm báo sở hữu."],
      example: { ask: 'Viết: "bàn học của anh trai tôi" và "phòng của bố mẹ tôi".', steps: ["my brother là số ít: thêm 's, được **my brother's desk**.", "my parents là số nhiều đã có s: chỉ thêm ', được **my parents' room**.", "Trong câu: This is my brother's desk. (Đây là bàn học của anh trai tôi.)"] },
      mistakes: ['Viết the room of Lan. Với người, tiếng Anh dùng Lan\'s room.', "Viết my parents's room. Đã có s thì chỉ thêm dấu nháy.", "Viết childrens' toys. Không có từ childrens; đúng là children's."],
      kinds: [
        { id: 'A6.2.03a', name: "Thêm 's hay '", lv: [1, 2], gen: possess },
        { id: 'A6.2.03b', name: 'Nhìn cây gia đình', lv: [2], gen: kin },
        { id: 'A6.2.03c', name: 'Chọn đáp án đúng', lv: [2], bank: [
          q(2, `This is ${GAP} bedroom. They share it.`, "my sisters'", ["my sister's", 'my sisters', "my sisters's"], 'They share it (họ dùng chung) cho biết có từ hai chị em trở lên.', "Số nhiều sisters đã có s nên chỉ thêm dấu nháy: **my sisters'**. my sister's là phòng của một người."),
          q(2, `The ${GAP} toys are in the box.`, "children's", ["childrens'", "childs'", 'children'], 'children là số nhiều không có s nên thêm \'s.', "Không có từ childrens hay childs. Bỏ 's thì không còn nghĩa \"của\"."),
          q(2, `Trong câu "**Mai's** a good student.", 's viết tắt cho gì?`, 'is', ['has', 'của Mai', 'was'], 'Sau \'s là a good student (một học sinh giỏi), nói Mai là ai, nên Mai\'s = Mai **is**.', 'Nếu là sở hữu thì sau \'s phải là danh từ không có a, ví dụ Mai\'s room.'),
          q(2, 'Câu nào có \'s mang nghĩa "của"?', "Nam's bike is new.", ["Nam's in the garden.", "Nam's very tall.", "Nam's playing chess."], "Sau Nam's là danh từ **bike**: xe đạp của Nam.", "Ba câu kia có nơi chốn, tính từ, V-ing sau 's nên 's = is."),
          q(2, `${GAP} is that? - It's Lan's.`, 'Whose bag', ["Who's bag", 'Who bag', 'Whose the bag'], 'Câu trả lời Lan\'s (của Lan) nên câu hỏi là "cặp của ai": **Whose** bag.', "Who's = Who is, nghe giống Whose nhưng nghĩa là \"ai là\". Sau Whose là danh từ luôn, không có the."),
          q(2, 'Nam và Mai là hai anh em, sống cùng một nhà. Chọn cụm đúng.', "Nam and Mai's house", ["Nam's and Mai house", 'Nam and Mai house', "Nam and Mais' house"], "Hai người có chung một ngôi nhà nên chỉ thêm 's vào người đứng sau: **Nam and Mai's house**."),
          q(2, `My ${GAP} office is in the city centre. He goes there by bus.`, "father's", ["fathers'", 'father', 'fathers'], 'He cho biết đó là một người: father là số ít.', "Thêm 's: my **father's** office. fathers' là của nhiều người bố."),
          q(2, `There are twenty students in our class. These are the ${GAP} books.`, "students'", ["student's", 'students', "students's"], 'Đây là sách của cả hai mươi học sinh nên dùng số nhiều **students**.', "Từ đã có s thì chỉ thêm dấu nháy sau s: **students'**."),
          tf(2, "Trong các cụm sau, dấu sở hữu viết đúng hay sai?", [["my grandparents' garden", true, 'grandparents là số nhiều có s: chỉ thêm dấu nháy.'], ["the women's clothes", true, "women là số nhiều không có s: thêm 's."], ["my uncles car", false, "Thiếu dấu nháy. Một người chú thì viết my uncle's car."], ["Lan's the notebook", false, "Sau 's không dùng the. Đúng là Lan's notebook."]], 'Xét hai điều: danh từ là số ít hay số nhiều, và đã có s ở cuối chưa.'),
        ] },
        { id: 'A6.2.03d', name: 'Viết lại câu và sửa lỗi', lv: [3], bank: [
          slip(typed(3, "Viết lại câu, bắt đầu bằng This is.\nMy brother has this desk.", "This is my brother's desk.", ["This is my brother's desk"], "my brother là số ít nên thêm 's.", "Vật đứng sau: This is **my brother's desk**."), { 'This is my brother desk.': "Thiếu 's sau brother.", "This is my brothers' desk.": 'Chỉ có một người anh: brother\'s.' }),
          typed(3, "Viết lại câu, dùng sở hữu cách.\nThe room of my parents is big.", "My parents' room is big.", [], "my parents là số nhiều đã có s nên chỉ thêm dấu nháy.", "Đưa người lên trước: **My parents' room** is big. Động từ is đi với room (số ít)."),
          typed(3, "Viết lại câu, bắt đầu bằng Lan's.\nLan has a small bedroom.", "Lan's bedroom is small.", [], "Lan's phải đi với danh từ: **Lan's bedroom**.", "Tính từ small chuyển ra sau is: Lan's bedroom is small."),
          typed(3, "Viết lại câu, bắt đầu bằng The children's.\nThe children have red bikes.", "The children's bikes are red.", [], "children không có s nên thêm 's: The children's bikes.", 'bikes là số nhiều nên dùng **are**: The children\'s bikes are red.'),
          typed(3, "Viết lại câu, bắt đầu bằng Mr Nam is.\nLinh is Mr Nam's daughter.", "Mr Nam is Linh's father.", ["Mr Nam is Linh's dad."], 'Linh là con gái của ông Nam, vậy ông Nam là bố của Linh.', "Bây giờ Linh là người đứng trước 's: **Linh's father**."),
          typed(3, "Trả lời câu hỏi bằng câu đủ, bắt đầu bằng It's.\nWhose computer is this? (my sister)", "It's my sister's computer.", ["It's my sister's.", "It is my sister's computer.", "It is my sister's."], 'Whose hỏi "của ai" nên trả lời bằng sở hữu cách.', "my sister số ít thêm 's. Có thể bỏ computer vì người nghe đã biết: It's my sister's."),
          gaps(3, "Câu sau có một từ sai. Tìm và sửa.\n**My grandparent's house is old, but they love it.**", [['Từ sai:', "grandparent's"], ['Sửa thành:', "grandparents'"]], 'they cho biết có hai ông bà nên phải là số nhiều **grandparents**.', "Số nhiều có s thì dấu nháy đặt sau s: **grandparents'** house."),
          gaps(3, "Câu sau có một từ sai. Tìm và sửa.\n**The mens' bikes are behind the house.**", [['Từ sai:', "mens'"], ['Sửa thành:', "men's"]], 'men đã là số nhiều của man, không có từ mens.', "Số nhiều không có s thì thêm 's: **men's** bikes."),
          gaps(3, "Câu sau có một từ sai. Tìm và sửa.\n**Who's books are these on the balcony?**", [['Từ sai:', "Who's", ['who is']], ['Sửa thành:', 'Whose']], "Câu hỏi \"sách của ai\" cần **Whose**.", "Who's là viết tắt của Who is (ai là), không đứng trước danh từ books được."),
          gaps(3, "Câu sau có một từ sai. Tìm và sửa.\n**My two brother's room is always messy.**", [['Từ sai:', "brother's"], ['Sửa thành:', "brothers'"]], 'two cho biết có hai anh em nên phải là brothers.', "Từ đã có s, thêm dấu nháy phía sau: **brothers'** room."),
        ] },
      ],
    },
    {
      id: 'A6.2.04', title: 'Giới từ chỉ vị trí', use: 'Nói đồ vật ở đâu trong phòng, phòng nào cạnh phòng nào.', need: ['A6.2.01'],
      core: [
        { fig: places },
        '**between** đi với hai vật nối bằng **and**: The lamp is **between** the bed **and** the desk.',
        '**in front of** là ở ngay phía trước một vật. **opposite** là ở phía bên kia, đối mặt với nhau: The bank is opposite the school (cách nhau một con đường).',
        '**above** là cao hơn, không chạm; **on** là nằm trên và chạm vào.',
        'Mẫu câu: **S + is/are + giới từ + vật mốc**. Hỏi bằng **Where is/are...?**',
      ],
      why: ['Muốn chọn giới từ, trước hết tìm **vật mốc** (danh từ đứng sau giới từ), rồi xem vật cần nói ở phía nào của vật mốc. Đổi hai vật cho nhau thì giới từ có thể đổi theo: The picture is **above** the sofa. The sofa is **below** the picture.', 'next to và opposite thì không đổi: A cạnh B thì B cũng cạnh A.'],
      example: { ask: 'Nhìn tranh và nói vị trí của: đèn, tranh, bàn nhỏ, con mèo.', fig: living, steps: ['Đèn có giá sách một bên, xô pha một bên: The lamp is **between** the bookcase **and** the sofa.', 'Tranh ở tường, cao hơn xô pha và không chạm: The picture is **above** the sofa.', 'Bàn nhỏ ở ngay phía trước xô pha: The small table is **in front of** the sofa.', 'Con mèo bị lưng ghế che một phần: The cat is **behind** the sofa.'] },
      mistakes: ['Dùng in front of với nghĩa "đối diện". Hai nhà nhìn sang nhau qua đường là **opposite**.', 'between chỉ có một vật: between the bed. Phải có hai: between the bed **and** the desk.', 'Thừa hoặc thiếu of, to: opposite **không** có of; **next to** và **in front of** phải đủ to, of.'],
      kinds: [
        { id: 'A6.2.04a', name: 'Chọn giới từ theo sơ đồ nhà', lv: [1], gen: placeName },
        { id: 'A6.2.04b', name: 'Đúng hay sai theo tranh', lv: [2], gen: placeCheck, bank: [
          { ...tf(2, 'Nhìn tranh. Các câu sau đúng hay sai?', [['The lamp is between the bookcase and the sofa.', true, 'Một bên đèn là giá sách, một bên là xô pha.'], ['The picture is below the sofa.', false, 'Tranh ở cao hơn: The picture is above the sofa.'], ['The cat is in front of the sofa.', false, 'Lưng ghế che một phần con mèo nên nó ở behind the sofa.'], ['The plant is next to the sofa.', true, 'Chậu cây ở ngay bên phải xô pha.']], 'Với mỗi câu, tìm vật mốc (danh từ đứng sau giới từ) trước, rồi xem vật kia ở phía nào.'), fig: living },
          { ...tf(2, 'Nhìn tranh. Các câu sau đúng hay sai?', [['The window is above the desk.', true, 'Cửa sổ ở phía trên bàn học.'], ['The small table is behind the sofa.', false, 'Bàn nhỏ ở in front of the sofa.'], ['The desk is next to the bookcase.', false, 'Bàn học và giá sách ở hai đầu phòng.'], ['The plant is between the sofa and the desk.', true, 'Chậu cây có xô pha một bên, bàn học một bên.']], 'Đọc kĩ cả hai danh từ trong câu; đổi vật mốc thì giới từ có thể sai.'), fig: living },
          { ...tf(2, 'Nhìn ngôi nhà. Các câu sau đúng hay sai?', [['The attic is above the bedroom.', true, 'Tầng áp mái ở ngay dưới mái, phía trên phòng ngủ.'], ['The kitchen is below the bathroom.', true, 'Bếp ở tầng dưới, phòng tắm ở tầng trên cùng phía.'], ['The living room is between the hall and the kitchen.', true, 'Một bên phòng khách là sảnh, một bên là bếp.'], ['The balcony is next to the bedroom.', false, 'Ban công ở cạnh phòng tắm; phòng ngủ ở phía bên kia.']], 'So tầng để chọn above hay below, so hai bên để chọn next to hay between.'), fig: house('Mặt cắt một ngôi nhà có ghi tên các phòng', (x) => x) },
          { ...q(2, 'Nhìn tranh và trả lời.\nWhere is the small table?', "It's in front of the sofa.", ["It's between the lamp and the sofa.", "It's behind the plant.", "It's above the sofa."], 'Bàn nhỏ ở ngay phía trước xô pha: **in front of the sofa**.', 'Giữa đèn và xô pha không có vật nào. above là ở cao hơn, vật ở trên xô pha là bức tranh.'), fig: living },
        ] },
        { id: 'A6.2.04c', name: 'Chọn đáp án đúng', lv: [2], bank: [
          q(2, `The bank is ${GAP} the school. I walk across the street to get there.`, 'opposite', ['in front of', 'behind', 'between'], 'Phải đi qua đường mới tới, nên hai nơi ở hai bên đường: **opposite**.', 'in front of nghĩa là ngay phía trước, cùng một bên đường.'),
          q(2, `My desk is ${GAP} the bed and the wardrobe. The bed is on its left, and the wardrobe is on its right.`, 'between', ['behind', 'above', 'in the middle of'], 'Bên trái là giường, bên phải là tủ, và hai vật mốc nối bằng **and** nên dùng **between**.', 'in the middle of chỉ đi với một nơi, ví dụ in the middle of the room.'),
          q(2, `There is a clock on the wall, ${GAP} the TV. I look up to see the time.`, 'above', ['below', 'behind', 'on'], 'look up (ngước lên) cho biết đồng hồ cao hơn TV: **above**.', 'on nghĩa là đặt trên và chạm vào TV, nhưng đồng hồ treo trên tường.'),
          q(2, `I can't see the cat. It is ${GAP} the curtain.`, 'behind', ['in front of', 'above', 'opposite'], 'Không nhìn thấy mèo vì rèm che mất, nên mèo ở **behind** (phía sau) tấm rèm.'),
          q(2, `Put the round table ${GAP} the room, so everyone can sit around it.`, 'in the middle of', ['between', 'opposite', 'next to'], 'Mọi người ngồi được quanh bàn khi bàn ở chính giữa phòng: **in the middle of**.', 'between cần hai vật, ở đây chỉ có một căn phòng.'),
          q(2, `Our apartment is on the third floor. Lan's apartment is ${GAP} ours, on the second floor.`, 'below', ['above', 'behind', 'between'], 'Tầng hai thấp hơn tầng ba nên dùng **below**.'),
          q(2, 'Câu nào đúng?', 'The sofa is opposite the TV.', ['The sofa is opposite of the TV.', 'The sofa is next the TV.', 'The sofa is in front the TV.'], '**opposite** đứng ngay trước danh từ, không có of.', 'Hai câu có next the và in front the thiếu từ: phải là **next to** và **in front of**.'),
          q(2, `Don't stand ${GAP} the TV! I can't see the film.`, 'in front of', ['behind', 'opposite of', 'above'], 'Đứng chắn làm người khác không xem được, tức là ở ngay phía trước màn hình: **in front of**.', 'Nếu đứng behind thì không che màn hình. opposite không đi với of.'),
        ] },
        { id: 'A6.2.04d', name: 'Viết câu từ gợi ý', lv: [3], bank: [
          typed(3, 'Viết câu hoàn chỉnh từ gợi ý.\nThe lamp / be / between / bed / desk.', 'The lamp is between the bed and the desk.', ['The lamp is between the desk and the bed.', "The lamp's between the bed and the desk.", "The lamp's between the desk and the bed."], 'The lamp là số ít nên be chia thành **is**.', 'between cần hai vật nối bằng **and**, mỗi danh từ có the: The lamp is between the bed and the desk.'),
          typed(3, 'Viết câu hoàn chỉnh từ gợi ý.\nThere / be / two pictures / above / sofa.', 'There are two pictures above the sofa.', [], 'two pictures là số nhiều nên dùng There **are**.', 'sofa là vật cụ thể trong phòng nên có the: There are two pictures above the sofa.'),
          typed(3, 'Viết câu hoàn chỉnh từ gợi ý.\nThe bathroom / be / opposite / my bedroom.', 'The bathroom is opposite my bedroom.', ["The bathroom's opposite my bedroom."], 'The bathroom số ít nên dùng is.', 'opposite không có of, và my đã thay chỗ của the: The bathroom is opposite my bedroom.'),
          typed(3, 'Viết câu hỏi từ gợi ý.\nWhere / be / my school shoes?', 'Where are my school shoes?', [], 'my school shoes là số nhiều nên dùng **are**.', 'Trong câu hỏi, be đứng trước chủ ngữ: Where are my school shoes?'),
          typed(3, 'Viết lại câu, dùng **below**.\nThe shelf is above the desk.', 'The desk is below the shelf.', [], 'above và below ngược nhau, nên khi đổi giới từ phải đổi chỗ hai vật.', 'Kệ cao hơn bàn, vậy bàn thấp hơn kệ: The desk is below the shelf.'),
          typed(3, 'Viết lại câu, dùng **behind**.\nThe chair is in front of the curtain.', 'The curtain is behind the chair.', [], 'in front of và behind ngược nhau.', 'Ghế ở trước rèm, vậy rèm ở sau ghế: The curtain is behind the chair.'),
          typed(3, 'Viết lại câu, dùng **between**.\nThe kitchen is on the left of the hall. The bathroom is on the right of the hall.', 'The hall is between the kitchen and the bathroom.', ['The hall is between the bathroom and the kitchen.'], 'Sảnh có bếp một bên, phòng tắm một bên nên sảnh ở giữa.', 'Chủ ngữ là vật ở giữa: The hall is between the kitchen and the bathroom.'),
          gaps(3, 'Câu sau có một từ sai. Tìm và sửa.\n**The plant is between the window or the door.**', [['Từ sai:', 'or'], ['Sửa thành:', 'and']], 'between luôn đi với cặp A **and** B.', 'Câu đúng: The plant is between the window and the door.'),
          gaps(3, `Hoàn thành câu theo tranh, mỗi chỗ một hoặc nhiều từ.\nThe cat is (1) ${GAP} the sofa. The picture is (2) ${GAP} the sofa. The lamp is (3) ${GAP} the bookcase and the sofa.`, [['(1)', 'behind'], ['(2)', 'above', ['over']], ['(3)', 'between']], '(1) Lưng ghế che một phần con mèo: **behind**. (2) Tranh ở cao hơn, không chạm: **above**.', '(3) Có hai vật mốc nối bằng and: **between**.'),
        ].map((e, i) => (i === 8 ? { ...e, fig: living } : e)) },
      ],
    },
    {
      id: 'A6.2.05', title: 'Giao tiếp và nghe: đưa ra gợi ý', use: 'Rủ bạn cùng làm, góp ý cách sắp xếp căn phòng và đáp lại.', need: ['A6.2.03'],
      formulas: [
        { name: 'Gợi ý với How about', tex: '\\text{How about} + \\text{V-ing / N ?}', when: 'What about dùng giống hệt: What about buying a lamp?', keys: ['how about', 'what about', 'gợi ý'] },
        { name: "Gợi ý với Let's", tex: "\\text{Let's} + \\text{V}", when: 'Sau Let\'s là động từ nguyên mẫu; cuối câu là dấu chấm.' },
      ],
      core: [
        { table: [['Gợi ý', 'Nghĩa'], ['**How about putting** the lamp here?', 'Hay là đặt cây đèn ở đây?'], ['**How about** a new sofa?', 'Hay là mua một chiếc xô pha mới?'], ["**Let's buy** a new sofa.", 'Chúng ta mua một chiếc xô pha mới đi.'], ["**Why don't we move** the desk?", 'Sao chúng ta không chuyển cái bàn đi nhỉ?']] },
        { table: [['Đồng ý', 'Chưa đồng ý'], ["Great idea! / Good idea. / OK, let's do that.", "I don't think so. It's too big. / Sorry, I can't."]] },
        'Khi chưa đồng ý, nên nói thêm lí do hoặc đưa ra gợi ý khác.',
      ],
      why: ['**about** là giới từ. Sau giới từ cần danh từ, nên động từ phải thêm -ing để dùng như danh từ: How about **putting**.', "**Let's** = Let us (hãy để chúng ta). Sau let us là động từ nguyên mẫu, nên không có to và không có -ing."],
      example: { ask: 'Viết hai câu gợi ý với cụm "paint the wall blue": một câu dùng How about, một câu dùng Let\'s.', steps: ['Sau How about thêm -ing: How about **painting** the wall blue? Câu có dấu hỏi.', "Sau Let's giữ nguyên: Let's **paint** the wall blue. Câu có dấu chấm."] },
      mistakes: ['How about put the lamp here? Đúng là How about **putting**.', "Let's to buy, Let's buying. Đúng là Let's **buy**.", "Đáp Yes, I am cho một lời gợi ý. Nên nói Great idea! hoặc I don't think so."],
      kinds: [
        { id: 'A6.2.05a', name: 'Hoàn thành hội thoại', lv: [1, 2], bank: [
          q(1, `How about ${GAP} the table in the middle of the room?`, 'putting', ['put', 'to put', 'puts'], 'Sau **How about** động từ thêm -ing.', 'put gấp đôi t: **putting**.'),
          q(1, `Let's ${GAP} the living room this afternoon.`, 'tidy', ['tidying', 'to tidy', 'tidies'], "Sau **Let's** là động từ nguyên mẫu, không to, không -ing."),
          q(1, `"${GAP} buying a new lamp?" - "Good idea."`, 'How about', ["Let's", "Why don't we", 'Do you'], 'Sau chỗ trống là **buying** (V-ing) nên chỉ How about hợp.', "Let's và Why don't we đi với buy."),
          q(1, `"Let's paint the door green." - "${GAP}"`, 'Great idea!', ['Yes, I am.', "You're welcome.", "It's a door."], 'Đáp lại lời gợi ý bằng **Great idea!** (Ý hay đấy!).', "You're welcome đáp lời cảm ơn."),
          q(1, `Why don't we ${GAP} the wardrobe next to the bed?`, 'move', ['moving', 'to move', 'moves'], "Why **don't** we là câu hỏi có trợ động từ do, nên động từ ở nguyên mẫu: **move**."),
          q(2, `Mai: "How about putting the sofa in front of the door?"\nNam: "${GAP} We can't open the door then."`, "I don't think so.", ['Great idea!', "Let's do that.", 'Yes, please.'], 'Nam nêu lí do không được (sẽ không mở được cửa) nên câu trước phải là lời chưa đồng ý.', "Great idea! và Let's do that là đồng ý, trái với lí do phía sau."),
          q(2, `Mum: "The kitchen is very dark."\nLan: "${GAP}"\nMum: "Good idea. We can buy one at the department store."`, 'How about getting a new lamp?', ['How about cooking dinner now?', 'Is the kitchen next to the hall?', "Let's go to the balcony."], 'Mẹ đáp Good idea và nói mua **one** ở cửa hàng, nên Lan phải gợi ý một món đồ giúp bếp sáng hơn.', 'one thay cho a new lamp.'),
          q(2, `Ben: "Let's watch a film tonight."\nTom: "Sorry, I can't. ${GAP}"`, 'I have a lot of homework.', ['I like films very much.', 'The film is great.', "Let's go now."], "Sau Sorry, I can't cần một lí do bận hoặc không thể.", 'I like films very much không giải thích được vì sao không xem.'),
          q(2, `Chị em đang bàn mua quà cho mẹ.\nHoa: "What can we buy for Mum's birthday?"\nLinh: "${GAP} She loves flowers."`, 'How about a new vase?', ['How about buy a vase?', "Let's to buy a vase.", 'How about she likes vases?'], 'Sau How about có thể là danh từ: a new vase (lọ hoa mới).', "Các câu kia sai: How about cần V-ing, không đi với cả câu; Let's không có to."),
          q(2, `Phuc: "Our room is too messy."\nQuan: "${GAP}"\nPhuc: "OK. You clean the floor, and I tidy the shelves."`, "Let's clean it together.", ['How about playing chess?', "I don't think so.", 'Whose room is it?'], 'Phuc đồng ý rồi chia việc dọn dẹp, vậy Quan đã rủ cùng dọn phòng.', "I don't think so nghĩa là Quan không thấy phòng bừa, khi đó Phuc sẽ không đáp OK."),
        ] },
        { id: 'A6.2.05b', name: 'Sắp xếp câu thành hội thoại', lv: [2], bank: [
          order(2, 'Sắp xếp thành hội thoại. Mẹ và Nick đang bàn chỗ đặt bàn học.', ['Mum: Where do you want to put your desk, Nick?', 'Nick: How about putting it next to the door?', "Mum: I don't think so. It's too dark there.", "Nick: OK. Let's put it near the window, then.", 'Mum: Great idea! There is a lot of light there.'], 'Câu hỏi Where mở đầu, it ở câu hai thay cho your desk.', 'Mẹ chưa đồng ý thì Nick đưa gợi ý khác (then = vậy thì), và mẹ khen ở cuối.'),
          order(2, 'Sắp xếp thành hội thoại. Hai chị em chuẩn bị phòng khách cho bữa tiệc.', ['Mai: Our party is tomorrow, but this room is messy.', "Nam: You're right. Let's tidy it now.", 'Mai: OK. Can you put these books on the shelf?', 'Nam: Sure. And what about these old boxes?', 'Mai: Take them up to the attic, please.'], "Mai nêu vấn đề, Nam đồng ý (You're right) rồi rủ dọn: Let's tidy it.", 'them ở câu cuối thay cho these old boxes nên phải đứng sau câu hỏi của Nam.'),
          order(2, 'Sắp xếp thành hội thoại ở cửa hàng bách hóa.', ['Dad: We need something for your clothes, Lan.', 'Lan: How about this white wardrobe, Dad?', "Dad: It's nice, but it's too big for your room.", 'Lan: What about that chest of drawers, then?', "Dad: Perfect! It's small and cheap. Let's buy it."], 'Bố nói cần gì trước. Lan gợi ý tủ to, bố chê to quá.', 'then (vậy thì) cho biết đây là gợi ý thứ hai. Perfect! là câu chốt.'),
          order(2, 'Sắp xếp thành hội thoại qua điện thoại.', ["Linh: Hi, Hoa. Are you free on Saturday?", 'Hoa: Yes, I am. Why?', "Linh: I have a new apartment. How about coming to see it?", "Hoa: I'd love to! What time?", 'Linh: How about three o\'clock?', "Hoa: Great. See you then."], 'Chào và hỏi rảnh không trước. Yes, I am đáp cho Are you free?', 'Lời mời đến xem căn hộ rồi mới hỏi giờ; See you then là lời kết.'),
        ] },
        { id: 'A6.2.05c', name: 'Nghe chọn đáp án', lv: [2], bank: [
          ...heard(newRoom, [
            q(2, "Nghe mẹ và Nick nói chuyện về phòng mới. Trả lời: Where does Mum want to put the bed?", 'opposite the door', ['next to the window', 'next to the door', 'opposite the window'], "Mẹ nói: **Let's put it opposite the door.**", 'next to the window là gợi ý của Nick, nhưng mẹ không đồng ý vì mùa đông chỗ đó lạnh.'),
            q(2, "Nghe mẹ và Nick nói chuyện về phòng mới. Trả lời: Why doesn't Mum like the bed next to the window?", "It's cold there in winter.", ["It's too dark there.", 'The bed is too big.', 'There is a desk there.'], "Mẹ nói: I don't think so. **It's cold there in winter.**"),
            q(2, 'Nghe mẹ và Nick nói chuyện về phòng mới. Trả lời: What can Nick see when he studies?', 'the garden', ['the street', 'the river', 'the hall'], 'Mẹ nói: You can **see the garden** when you study.', 'the hall là nơi đang để cây đèn.'),
            q(2, 'Nghe mẹ và Nick nói chuyện về phòng mới. Trả lời: What are they going to buy?', 'a shelf', ['a lamp', 'a desk', 'a bed'], "Nick cần đèn và kệ. Đèn đã có ở sảnh, còn **we don't have a shelf**, nên buy **one** là mua một cái kệ.", 'Phải nghe cả hai câu mới chọn được; a lamp cũng được nhắc tới nhưng không cần mua.'),
            q(2, 'Nghe mẹ và Nick nói chuyện về phòng mới. Trả lời: What time do they want to go?', "at three o'clock", ["at two o'clock", "at four o'clock", "at five o'clock"], "Câu cuối: Let's go **at three o'clock**."),
          ]),
          ...heard(grandHouse, [
            q(2, "Nghe Vy kể về nhà của ông bà. Trả lời: How many bedrooms are there?", 'two', ['three', 'four', 'five'], 'Vy nói: There are **two bedrooms**, a living room and a kitchen.', 'five là số cây ăn quả trước nhà.'),
            q(2, "Nghe Vy kể về nhà của ông bà. Trả lời: What is Vy's favourite room?", 'the kitchen', ['the living room', 'the bedroom', 'the bathroom'], 'Vy nói: **My favourite room is the kitchen** because it is always warm.'),
            q(2, 'Nghe Vy kể về nhà của ông bà. Trả lời: Where is the pond?', 'behind the house', ['in front of the house', 'next to the house', 'opposite the house'], 'Vy nói: **Behind the house**, there is a pond.', 'Phía trước nhà là năm cây ăn quả.'),
            q(2, 'Nghe Vy kể về nhà của ông bà. Trả lời: How often does Vy visit her grandparents?', 'twice a month', ['once a month', 'twice a week', 'every weekend'], 'Vy nói: We visit them **twice a month** (hai lần một tháng).', 'twice a week là hai lần một tuần, nhiều hơn hẳn.'),
          ]),
        ] },
        { id: 'A6.2.05d', name: 'Nghe điền từ', lv: [3], bank: [
          { ...gaps(3, 'Nghe và điền vào phiếu bán nhà bằng tiếng Anh. Mỗi chỗ một từ hoặc một số.', [['Loại nhà:', 'apartment', ['an apartment']], ['Tầng:', '7', ['seven', 'seventh', '7th']], ['Số phòng ngủ:', '3', ['three']], ['Đối diện:', 'park', ['a park', 'the park']]], 'This **apartment** is on the **seventh** floor: căn hộ ở tầng bảy.', 'It has **three** bedrooms: ba phòng ngủ. It is opposite a **park**: đối diện một công viên.'), listen: ['This apartment is on the seventh floor of a new building.', 'It has three bedrooms, two bathrooms and a small balcony.', 'It is opposite a park, so it is very quiet.'] },
          { ...gaps(3, `Nghe hội thoại và điền từ còn thiếu.\nThey are going to put the TV on the (1) ${GAP}.\nThey want to put the sofa (2) ${GAP} the TV.\nThey need to buy a new (3) ${GAP}.`, [['(1)', 'wall'], ['(2)', 'opposite'], ['(3)', 'lamp']], "on the **wall** nằm trong lời gợi ý và được đáp Good idea.", '**opposite** the TV: đối diện TV. Câu cuối: we need a new **lamp**.'), listen: ['How about putting the TV on the wall?', "Good idea. Then let's put the sofa opposite it.", "OK. The room is a bit dark, so we need a new lamp.", "Let's buy one tomorrow."] },
          { ...gaps(3, 'Nghe Tom kể về phòng mình và điền từ tiếng Anh còn thiếu. Mỗi chỗ một từ.', [["Màu tường:", 'yellow'], ['Dưới gầm giường có:', 'shoes', ['his shoes']], ['Món đồ thích nhất:', 'desk', ['his desk', 'the desk']]], 'The walls are **yellow**; my **shoes** are under the bed; my favourite thing is my **desk**.', 'shoes nghe rõ đuôi /z/ vì luôn có hai chiếc.'), listen: ['My name is Tom, and this is my bedroom. The walls are yellow.', "It isn't very tidy. My shoes are under the bed, and my clothes are on the chair.", "My favourite thing is my desk. My grandfather made it for me."] },
          { ...gaps(3, `Nghe và điền từ còn thiếu vào ghi chú việc mẹ nhờ qua điện thoại.\nPlease wash the (1) ${GAP}.\nPut the milk in the (2) ${GAP}.\nTidy your (3) ${GAP} before dinner.`, [['(1)', 'dishes'], ['(2)', 'fridge'], ['(3)', 'room']], 'wash the **dishes**: rửa bát; in the **fridge**: trong tủ lạnh; tidy your **room**: dọn phòng.', 'dishes có đuôi đọc /ɪz/, nghe thành hai âm tiết.'), listen: ["Hi, it's Mum. I'm still at work. Can you help me with some housework?", 'Please wash the dishes and put the milk in the fridge.', 'And tidy your room before dinner. Thank you!'] },
        ] },
        { id: 'A6.2.05e', name: 'Nói và đóng vai', lv: [3], bank: [
          own(3, 'Em và một bạn sắp xếp lại lớp học. Nói cả hai vai: đưa ra ba gợi ý, trong đó một gợi ý không được đồng ý và có lí do.', ["Có How about + V-ing và Let's + động từ nguyên mẫu.", "Có một câu I don't think so kèm lí do.", 'Có ít nhất hai giới từ chỉ vị trí.', 'Đọc rõ đuôi -ing sau How about: putting, moving.'], 'Mẫu: "How about putting the bookcase next to the door?" - "I don\'t think so. It\'s too noisy there." - "OK. Let\'s put it behind the last desk, then." - "Great idea! And how about some plants near the window?" - "Good idea. I can bring one."'),
          own(3, 'Tả căn phòng em thích nhất trong khoảng nửa phút, đủ để người nghe vẽ lại được.', ['Có There is và There are dùng đúng số ít, số nhiều.', 'Có ít nhất bốn giới từ chỉ vị trí khác nhau.', 'Nói vì sao em thích căn phòng.', 'Đọc rõ đuôi s: books, chairs, shelves.'], 'Mẫu: "My favourite room is the living room. There is a brown sofa in the middle of the room. The TV is opposite the sofa, and there are two pictures above it. Next to the window, there is a small shelf with my books. I like this room because my family sits together here every evening."'),
          own(3, 'Đóng vai người bán và người mua ở cửa hàng đồ đạc: em cần một món cho phòng mình. Nói ít nhất sáu câu.', ['Có lời chào và nói mình cần gì.', 'Người bán gợi ý bằng How about hoặc What about.', 'Người mua nhận xét: too big, small, comfortable, nice...', 'Có câu quyết định mua hoặc không mua.'], 'Mẫu: "Good morning. Can I help you?" - "Yes, please. I need a shelf for my books." - "How about this one?" - "It\'s nice, but it\'s too long for my room." - "What about that white one?" - "It\'s perfect. This one, please."'),
          own(3, 'Gọi điện rủ bạn đến nhà mới của em chơi. Nói cả hai vai, có thời gian, địa điểm và cách tìm nhà.', ['Có lời rủ: How about coming to my house on...?', 'Có giờ và ngày cụ thể.', 'Chỉ nhà bằng next to, opposite hoặc between.', 'Có lời đồng ý và lời chào kết thúc.'], 'Mẫu: "Hi, Nga. This is Minh. How about coming to my new house on Sunday?" - "Great idea! Where is it?" - "It\'s on Tran Phu Street, between the bookshop and the bakery." - "What time?" - "How about nine o\'clock?" - "OK. See you on Sunday."'),
        ] },
      ],
    },
    {
      id: 'A6.2.06', title: 'Đọc và viết: tả ngôi nhà', use: 'Đọc bài tả căn phòng khác lạ và viết email tả nhà em.', need: ['A6.2.01', 'A6.2.04'],
      core: [
        '**There is** + danh từ số ít hoặc không đếm được; **There are** + danh từ số nhiều. Khi có nhiều thứ, thường chọn theo **danh từ đứng gần nhất**: There **is a bed** and two chairs. There **are two chairs** and a bed.',
        '**Email cho bạn (40-60 từ)** gồm năm phần:',
        { list: ['Chào: Hi Linh,', 'Mở đầu: Thanks for your email. / I want to tell you about my house.', 'Nội dung: nhà ở đâu, có mấy phòng, phòng em thích và đồ đạc ở đâu.', 'Hỏi lại hoặc rủ: What about your house? / How about visiting me?', 'Kết: Love, hoặc Best wishes, rồi xuống dòng viết tên.'] },
        '**Đọc:** với bài tả nơi ở, vừa đọc vừa vẽ nhanh vị trí đồ vật. Gạch chân các giới từ.',
      ],
      why: ['Người nói quyết định is hay are ngay khi nói There, dựa vào thứ sắp kể đầu tiên. Vì vậy động từ theo danh từ gần nhất. Tiếng Việt chỉ có một chữ "có" nên em phải tự dừng lại để chọn.'],
      example: { ask: `Điền is hoặc are: There ${GAP} a desk, two chairs and a lamp in my room.`, steps: ['Danh từ đứng ngay sau chỗ trống là **a desk**, số ít.', 'Chọn theo danh từ gần nhất: There **is** a desk, two chairs and a lamp in my room.', 'Nếu đổi thứ tự: There **are** two chairs, a desk and a lamp in my room.'] },
      mistakes: ['There are a bed and two chairs. Thường viết There **is** a bed and two chairs.', 'Dùng have thay cho there is: In my room has a bed. Đúng là **There is** a bed in my room.', 'Viết lời chào và tên ở cuối email trên cùng một dòng với nội dung.'],
      kinds: [
        { id: 'A6.2.06a', name: 'Đọc và trả lời câu hỏi', lv: [1, 2], bank: [
          ...read(boatRoom, [
            q(1, "Where is Ha's bedroom?", 'in the attic', ['near the hall', 'in a boat', 'under the stairs'], 'Bài viết: Her bedroom is **in the attic**.', 'Chỉ có giường là một chiếc thuyền, cả phòng thì ở tầng áp mái.'),
            q(1, 'What is on the ceiling?', 'blue fish', ['blue shells', 'a round window', 'a tall lamp'], 'Bài viết: there are **blue fish on the ceiling**.', 'shells (vỏ ốc) ở trên kệ.'),
            q(2, 'Where does Ha keep her clothes?', 'in boxes under the bed', ['in a wardrobe', 'on a long shelf', 'in the desk'], "Bài viết: There isn't a wardrobe..., so Ha keeps her clothes **in two big boxes under the bed**.", 'wardrobe có trong bài nhưng đi với There isn\'t (không có).'),
            q(2, 'Why is the room never messy?', 'Ha tidies it every morning.', ['Ha has only two boxes.', 'Her mother cleans it.', 'There is no furniture in it.'], 'Bài viết: The room is never messy **because Ha tidies it every morning**. because báo lí do.'),
            q(2, 'Which sentence is true about the writer?', 'The writer falls asleep quickly there.', ["The writer can't sleep in the attic.", 'The writer lives in the cottage.', 'The writer has fifty shells.'], 'Câu cuối: I listen to the sea and **fall asleep in ten minutes**, tức là ngủ rất nhanh.', 'Người viết chỉ đến chơi (When I stay there); vỏ ốc là của Ha.'),
          ]),
          ...read(kateMail, [
            q(1, 'Which floor does Kate live on?', 'the eighth floor', ['the sixth floor', 'the third floor', 'the tenth floor'], 'Bài viết: It is on **the eighth floor**.', 'six là số phòng, three là số phòng ngủ.'),
            q(1, "What is Kate's favourite place?", 'the balcony', ['the living room', 'the kitchen', 'her bedroom'], 'Bài viết: **My favourite place is the balcony**.'),
            q(1, 'Where is the TV?', 'opposite the sofa', ['next to the sofa', 'behind the sofa', 'above the sofa'], 'Bài viết: There is a sofa in the middle, and **the TV is opposite it**. it = the sofa.'),
            q(2, "Why doesn't Kate wash the dishes now?", 'There is a dishwasher.', ['Her mother washes them.', 'They eat out every day.', 'She is busy with flowers.'], "Bài viết: **It has a dishwasher, so** I don't wash the dishes now. so nối lí do với kết quả.", 'Mẹ của Kate trồng hoa, bài không nói mẹ rửa bát.'),
            q(2, 'What does Kate want Linh to do?', 'visit her next month', ['send her some photos', 'buy some furniture with her', 'grow flowers on the balcony'], 'Câu cuối là lời rủ: **How about visiting us next month?**', 'Linh đã gửi ảnh rồi; mua tủ là việc gia đình Kate làm cuối tuần này.'),
            q(2, 'What kind of house does Linh live in?', 'a country house', ['an apartment', 'a villa', 'a cottage by the river'], 'Bài viết: Thanks for... the photos of **your country house**. your là của Linh, người nhận email.', 'apartment là nhà của Kate, người viết.'),
          ]),
        ] },
        { id: 'A6.2.06b', name: 'Đọc đúng hay sai', lv: [2], bank: [
          ...read(boatRoom, [
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [["Ha's cottage is near the sea.", true, 'a small cottage near the sea.'], ['The bed is a wooden boat.', true, 'the bed is a real wooden boat.'], ['There is a wardrobe next to the desk.', false, "Bài viết There isn't a wardrobe in the room."], ['The window is square.', false, 'The window is round: cửa sổ hình tròn.']], 'Hai câu sai vì đổi một chi tiết: không có thành có, tròn thành vuông.'),
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [['The desk is opposite the window.', true, 'Her desk is opposite the window.'], ['The lamp is behind the desk.', false, 'a tall lamp stands next to it: đèn ở cạnh bàn.'], ['There are more than fifty shells on the shelf.', true, 'a long shelf with more than fifty shells.'], ['Ha tidies her room once a week.', false, 'every morning: sáng nào cũng dọn.']], 'Đại từ it trong next to it thay cho the desk.'),
          ]),
          ...read(kateMail, [
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [["Kate's apartment has three bedrooms.", true, 'three bedrooms and a bathroom.'], ['The living room is small and dark.', false, 'The living room is big and bright.'], ['The kitchen is next to the living room.', true, 'Bài viết đúng như vậy.'], ['Kate can see a river from the balcony.', true, 'we can see the river.']], 'bright (sáng) trái nghĩa với dark (tối).'),
            tf(2, 'Các câu sau đúng hay sai so với bài đọc?', [["Kate's father grows flowers on the balcony.", false, 'My mother grows flowers there: mẹ trồng hoa.'], ['There is a lot of furniture in Kate\'s bedroom.', false, "My bedroom doesn't have much furniture."], ['Kate\'s family want to buy a chest of drawers.', true, 'We want to buy a chest of drawers this weekend.'], ['Kate has a photo of Linh\'s house.', true, 'Kate cảm ơn vì the photos of your country house.']], "not much = ít, trái với a lot of. Câu cuối phải suy ra từ lời cảm ơn ở đầu email."),
          ]),
        ] },
        { id: 'A6.2.06c', name: 'Điền từ vào đoạn văn', lv: [3], bank: [
          gaps(3, `Điền từ trong khung vào chỗ trống, mỗi từ dùng một lần.\n**above, and, are, comfortable, floor, is**\n\nWe live in an apartment on the fourth (1) ${GAP}. My room is small but (2) ${GAP}. There (3) ${GAP} a bed, a desk and a wardrobe in it. The desk is between the bed (4) ${GAP} the window. There (5) ${GAP} three pictures (6) ${GAP} my bed.`, [['(1)', 'floor'], ['(2)', 'comfortable'], ['(3)', 'is'], ['(4)', 'and'], ['(5)', 'are'], ['(6)', 'above']], '(1) on the fourth **floor**: ở tầng bốn. (2) Sau small but cần một tính từ mang nghĩa tốt: **comfortable**.', '(3) Danh từ gần nhất là a bed nên dùng **is**. (4) between... **and**...', '(5) three pictures là số nhiều: **are**. (6) Tranh ở cao hơn giường: **above**.'),
          gaps(3, `Điền từ trong khung vào chỗ trống, mỗi từ dùng một lần.\n**behind, country, furniture, kitchen, parents', tidy**\n\nMy grandparents live in an old (1) ${GAP} house. There isn't much (2) ${GAP}, but everything is clean and (3) ${GAP}. Grandma cooks in the big (4) ${GAP}. When we visit them, my (5) ${GAP} bed is next to the window. There is a small garden (6) ${GAP} the house, so we can't see it from the street.`, [['(1)', 'country'], ['(2)', 'furniture'], ['(3)', 'tidy'], ['(4)', 'kitchen'], ['(5)', "parents'"], ['(6)', 'behind']], "(1) **country** house: nhà ở quê. (2) Sau much cần danh từ không đếm được: **furniture**.", '(3) clean and cần thêm một tính từ: **tidy**. (4) Nơi nấu ăn: **kitchen**.', "(5) giường của bố mẹ: **parents'**, dấu nháy sau s. (6) Từ đường không nhìn thấy vườn nên vườn ở **behind** (phía sau) nhà."),
          gaps(3, `Điền **is** hoặc **are** (sau There, chọn theo danh từ gần nhất).\nHere is my dream room. There (1) ${GAP} two windows, so it is very bright. There (2) ${GAP} a sofa and four chairs in the middle. Near the door, there (3) ${GAP} some old furniture from my grandfather. There (4) ${GAP} a lot of books on the shelves. The walls (5) ${GAP} blue.`, [['(1)', 'are'], ['(2)', 'is'], ['(3)', 'is'], ['(4)', 'are'], ['(5)', 'are']], '(1) two windows số nhiều: **are**. (2) Danh từ gần nhất là a sofa: **is**.', '(3) furniture không đếm được nên dùng **is**, dù nghĩa là nhiều món. (4) a lot of books: books số nhiều nên dùng **are**.', '(5) Chủ ngữ The walls số nhiều: **are**.'),
          gaps(3, `Điền vào mỗi chỗ một từ thích hợp. Chữ cái đầu cho sẵn.\nHi Tom,\n(1) T${GAP} for your email. I want to tell you about my house. It is a small house (2) o${GAP} the post office, so I just cross the street to send letters. There are five (3) r${GAP}. My favourite one is the living room (4) b${GAP} we watch TV together there. How about (5) v${GAP} me this summer?\nBest wishes,\nAn`, [['(1)', 'Thanks'], ['(2)', 'opposite'], ['(3)', 'rooms'], ['(4)', 'because'], ['(5)', 'visiting']], '(1) **Thanks** for your email: câu mở đầu quen thuộc. (2) Qua đường là tới: **opposite**.', '(3) five + danh từ số nhiều: **rooms** (câu sau nhắc living room). (4) Nêu lí do: **because**.', '(5) Sau How about động từ thêm -ing: **visiting**.'),
        ] },
        { id: 'A6.2.06d', name: 'Ý chính, tiêu đề và thông báo', lv: [3], bank: [
          ...read(boatRoom, [q(3, 'What is the best title for the text?', 'A bedroom like a ship', ['How to build a boat', 'My holiday by the sea', "Ha's favourite shells"], 'Cả bài tả một phòng ngủ trông như con tàu: cửa sổ tròn, giường thuyền, cá trên trần.', 'Biển và vỏ ốc chỉ là chi tiết; bài không dạy đóng thuyền.')]),
          ...read(kateMail, [q(3, 'Why does Kate write this email?', 'to tell Linh about her new home', ['to ask Linh about her flowers', 'to thank Linh for a present', 'to sell her old apartment'], 'Phần lớn email tả căn hộ mới của Kate: tầng, các phòng, đồ đạc.', 'Lời cảm ơn chỉ ở câu đầu và là vì email, ảnh, không phải vì quà.')]),
          ...read('Is your room too small? Here are some ideas. Put your bed next to the wall, not in the middle of the room. Keep boxes under the bed. Use shelves above your desk for your books. Paint the walls white, and hang a mirror opposite the window. Now your room looks bigger!', [q(3, 'What is the best title for the text?', 'Make a small room look bigger', ['How to choose a new bed', 'Why white is a good colour', 'Buying a mirror for your room'], 'Câu đầu nêu vấn đề phòng chật, câu cuối nêu kết quả phòng trông rộng hơn. Các câu giữa là cách làm.', 'Giường, màu trắng, gương mỗi thứ chỉ là một trong nhiều cách.')]),
          ...read('**FOR RENT**\nTwo-bedroom apartment, third floor\nNew kitchen with microwave and dishwasher\nNo pets, please.\nCall Mrs Mai after 6 p.m.', [q(3, 'What does the notice say?', "You can't live there with a dog.", ['The apartment has three bedrooms.', 'You can call Mrs Mai in the morning.', 'There is no furniture in the kitchen.'], '**No pets** nghĩa là không nuôi thú cưng, nên không mang chó tới ở được.', 'third floor là tầng ba, còn phòng ngủ chỉ có hai; gọi điện sau 6 giờ chiều. for rent là cho thuê.')]),
          ...read('**BIG SALE AT SUN DEPARTMENT STORE**\nFurniture on the second floor, this weekend only.\nBuy a desk and get a lamp for free!', [q(3, 'How can you get a free lamp?', 'by buying a desk', ['by coming on Monday', 'by going to the first floor', 'by buying two chairs'], '**Buy a desk and get a lamp for free**: mua bàn thì được tặng đèn.', 'Đợt giảm giá chỉ vào cuối tuần này, ở tầng hai.')]),
          ...read("Hi Phong, I'm in the garden behind the house. The key is under the big plant, next to the front door. Please put your bike in the hall. Your lunch is in the microwave. Dad", [q(3, 'What does Dad want Phong to do with his bike?', 'put it in the hall', ['put it behind the house', 'leave it in the garden', 'leave it next to the door'], 'Bố viết: **Please put your bike in the hall.**', 'garden là nơi bố đang ở; next to the front door là chỗ có chậu cây và chìa khóa.')]),
        ] },
        { id: 'A6.2.06e', name: 'Viết câu và viết email', lv: [2, 3], bank: [
          q(2, 'Câu nào đúng?', 'There is a bed and two chairs in my room.', ['There is two chairs and a bed in my room.', 'In my room has a bed and two chairs.', 'There have a bed and two chairs in my room.'], 'Danh từ gần nhất là a bed nên dùng There **is**. Nếu kể two chairs trước thì phải là There are two chairs and a bed.', 'Tiếng Việt nói "trong phòng có" nhưng tiếng Anh không nói In my room has; phải dùng There is, There are.'),
          q(2, 'Câu nào đúng?', "There isn't much furniture in the hall.", ["There aren't many furnitures in the hall.", "There isn't many furniture in the hall.", "There aren't much furniture in the hall."], 'furniture không đếm được: đi với **isn\'t** và **much**, không thêm s.'),
          q(2, 'Lời chào nào hợp với email gửi bạn thân?', 'Hi Kate,', ['Dear Sir,', 'Goodbye Kate,', 'Best wishes, Kate'], 'Viết cho bạn thân dùng **Hi** hoặc Dear + tên riêng, rồi dấu phẩy.', 'Dear Sir dùng trong thư trang trọng cho người không quen; Best wishes là lời kết.'),
          q(2, 'Câu nào nên đặt ở cuối phần nội dung, để bạn viết thư trả lời?', 'What about your house? Write and tell me.', ['Thanks for your last email.', 'I live in a small apartment.', 'My bedroom is next to the kitchen.'], 'Câu hỏi lại **What about your house?** cho bạn lí do để trả lời, nên đứng cuối.', 'Thanks for your last email là câu mở đầu; hai câu kia là phần tả nhà.'),
          loose(order(3, 'Sắp xếp thành một email hoàn chỉnh.', ['Hi Ben,', 'Thanks for your email. You asked me about my house.', 'I live in an apartment on the fifth floor. It has four rooms.', 'My favourite one is my bedroom because there is a big window in it.', 'What about your house? Please write soon.', 'Best wishes,', 'Mai'], 'Email theo thứ tự: lời chào, cảm ơn, nội dung, hỏi lại, lời kết, tên.', 'My favourite one (phòng tôi thích nhất) phải đứng sau câu nói nhà có bốn phòng.'), [[], [0], [1], [2], [3], [4], [5]]),
          order(3, 'Sắp xếp các câu thành đoạn văn tả phòng ngủ.', ['My bedroom is small, but I love it.', 'There is a bed near the window.', 'Next to the bed, there is a white desk.', 'I do my homework at this desk every evening.', 'When I finish, I tidy it and go to bed.'], 'Câu giới thiệu phòng đứng đầu. Sau đó tả từ giường đến vật cạnh giường là bàn.', 'this desk chỉ chiếc bàn vừa nhắc; When I finish nối tiếp việc làm bài tập nên đứng cuối.'),
          typed(3, 'Viết câu hoàn chỉnh từ gợi ý, giữ thứ tự các từ và chia be theo danh từ gần nhất.\nThere / be / a sofa / two chairs / living room.', 'There is a sofa and two chairs in the living room.', ["There's a sofa and two chairs in the living room."], 'Danh từ gần nhất là a sofa nên dùng There **is**.', 'Nối hai thứ bằng **and**, thêm **in the** trước living room: There is a sofa and two chairs in the living room.'),
          own(3, 'Viết email 40-60 từ cho một người bạn ở nước ngoài, tả ngôi nhà của em. Gợi ý: kiểu nhà và nơi ở, số phòng, phòng em thích nhất, đồ đạc trong phòng đó, một câu hỏi lại.', ['Đủ năm phần của email: chào, mở đầu, nội dung, hỏi lại, kết và tên.', 'There is, There are chọn theo danh từ gần nhất.', 'Có ít nhất hai giới từ chỉ vị trí.', 'Khoảng 40-60 từ, viết hoa đầu câu và tên riêng.'], "Bài mẫu (57 từ): Hi Lucy,\nThanks for your email. I live in a small house in Hue. There are five rooms in it. My favourite room is the living room. There is a sofa and two chairs in the middle. The TV is opposite the sofa, and there is a clock above it. What about your house?\nBest wishes,\nQuynh"),
          own(3, 'Viết đoạn văn 40-60 từ tả một căn phòng khác lạ mà em tưởng tượng ra. Gợi ý: phòng trông giống cái gì, có những gì, đồ vật ở đâu, em làm gì trong đó.', ['Câu đầu cho biết phòng giống cái gì: My room looks like...', 'Có ít nhất ba đồ vật và vị trí của chúng.', 'Động từ ở hiện tại đơn; furniture không có s.', 'Có câu kết nêu cảm nghĩ, tổng cộng 40-60 từ.'], 'Bài mẫu (53 từ): My dream room looks like a forest. The walls are green, and there are real plants between the windows. My bed is a big leaf in the middle of the room. Above it, small lights on the ceiling look like stars. I read books there every night. It is quiet and very comfortable.'),
        ] },
      ],
    },
  ],
};
export default chapter;
