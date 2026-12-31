import { BOSSES } from '../art/Boss';
import { toOlder, you } from '../lib/address';
import { STATIONS } from './stations';

/** Everything the app says in Vietnamese outside the lessons. */
const LINES = {
  who: 'Hôm nay ai đi giải cứu nào?',
  pickPup: 'Bé chọn một chú cún nhé!',
  pickStage: 'Bé học lớp mấy?',
  map: 'Bé chọn trạm giải cứu nhé!',
  warmup: 'Khởi động nào! Bé nghe rồi chọn hình đúng nhé!',
  learn: 'Bé nghe và nói theo nhé!',
  bubbles: 'Bé nghe rồi chạm vào bong bóng đúng nhé!',
  basket: 'Bé nghe rồi kéo hình đúng vào giỏ nhé!',
  runner: 'Bé nghe rồi chạm màn hình để cún nhảy lên lấy đúng hình nhé!',
  spell: 'Bé nghe rồi xếp chữ cái thành từ nhé!',
  train: 'Bé xếp các toa tàu thành câu đúng nhé!',
  reply: 'Bạn cún đang nói chuyện với bé. Bé chọn câu đáp lại đúng nhé!',
  quiz: 'Thử thách cuối cùng! Bé trả lời để giải cứu nhé!',
  memory: 'Bé tìm hai thẻ ghép thành một cặp nhé!',
  missing: 'Bé nhớ các hình nhé! Cún sẽ giấu đi một hình.',
  whichMissing: 'Hình nào biến mất rồi?',
  truefalse: 'Hình có đúng với lời nói không? Đúng thì bấm nút xanh, sai thì bấm nút đỏ!',
  letters: 'Chữ cái nào còn thiếu nhỉ?',
  gap: 'Bé chọn từ đúng để điền vào chỗ trống nhé!',
  type: 'Bé nghe rồi gõ thành từ nhé!',
  book: 'Bé chạm vào hình để nghe lại từ nhé!',
  mission: 'Nhiệm vụ hôm nay bắt đầu!',
  stamp: 'Xong nhiệm vụ hôm nay! Bé được một dấu chân cún!',
  gift: 'Bé hoàn thành cả chặng rồi! Đây là phần thưởng của bé!',
  challenge: 'Thử thách của cả chặng! Bé trả lời để mở quà nhé!',
  final: 'Bài thi cuối khóa bắt đầu! Bé cứ bình tĩnh trả lời nhé!',
  finalDone: 'Giỏi quá! Bé đã qua bài thi cuối khóa! Đây là giấy khen của bé!',
  again: 'Xong rồi! Mình chơi lại các trạm cũ cho nhớ lâu hơn, rồi thử lại nhé!',
  courses: 'Bé muốn học khóa nào?',
  reading: 'Bé nghe và đọc câu chuyện nhỏ này nhé!',
  readAsk: 'Giờ bé trả lời câu hỏi về câu chuyện nhé!',
  which: 'Câu nào đúng?',
  grammar: 'Mình xem lại bí kíp nhé!',
  playground: 'Bé muốn chơi trò nào?',
  base: 'Đây là căn cứ của bé! Bé đổi khúc xương lấy đồ rồi kéo vào chỗ mình thích nhé!',
  bought: 'Đẹp quá! Căn cứ có thêm đồ mới rồi!',
  short: 'Bé cần thêm khúc xương. Mình học thêm một trạm nhé!',
  bossTired: 'Trùm buồn ngủ nên về mất rồi! Quà vẫn là của bé, lần sau mình gặp lại nhé!',
  bossFriend: 'Hoan hô! Trùm đã thành bạn của bé rồi! Mời bạn ấy về căn cứ chơi nhé!',
  back: 'Chào bé! Mình cùng làm nhiệm vụ hôm nay nhé!',
  sticker: 'Bé được thêm một nhãn dán mới!',
} as const;
/** The same lines, worded for the child who is playing now. */
export const VI = Object.defineProperties({}, Object.fromEntries(Object.entries(LINES).map(([k, t]) => [k, { enumerable: true, get: () => you(t) }]))) as Readonly<Record<keyof typeof LINES, string>>;

/** Said when the boss of a chapter shows up. */
export const bossLine = (kind: number) => you(`${BOSSES[kind % BOSSES.length].name} đang giữ hộp quà! Bé trả lời đúng tám câu để kết bạn nhé!`);

export const PRAISE = ['Great job!', 'Well done!', 'Excellent!', 'Good work!'];

export function allSpeech(): { en: string[]; vi: string[] } {
  const en = new Set<string>(PRAISE);
  const vi = new Set<string>([...Object.values(VI), ...BOSSES.map((_, i) => bossLine(i))].flatMap((t) => [t, toOlder(t)]));
  for (const s of STATIONS) {
    vi.add(s.story);
    vi.add(s.rescued);
    if (s.stage === 1) { s.words.forEach((w) => vi.add(w.vi)); s.phrases.forEach((p) => vi.add(p.vi)); }
    en.add(s.title.replace('…', ''));
    s.words.forEach((w) => { en.add(w.en); en.add(w.sentence); });
    s.phrases.forEach((p) => en.add(p.en));
    s.reading?.text.forEach((t) => en.add(t));
    s.train?.forEach((p) => en.add(p.en));
    for (const g of s.grammar) {
      vi.add(g.body);
      g.examples.forEach((p) => en.add(p.en));
      if (g.mistake) en.add(g.mistake.right);
    }
    for (const q of [...s.quiz, ...(s.replies ?? []), ...(s.reading?.questions ?? [])]) {
      if (q.say) en.add(q.say);
      en.add(q.after);
    }
  }
  return { en: [...en], vi: [...vi] };
}
