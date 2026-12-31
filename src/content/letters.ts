import type { Art, RawStation as Station } from './types';
import { G, L, icon, kit, tiers, type Card } from './kit';

/** Big and small letter with the small picture of its key word. */
const tile = (ch: string, picture: string): Art => ({ k: 'letter', ch, icon: picture });

export function hello(): Station {
  const { words, hear } = kit('hello', [
    ['hello', 'xin chào', icon('waving-hand'), "Hello! My name's Ben."],
    ['goodbye', 'tạm biệt', icon('person-walking', 'waving-hand'), 'Goodbye, Ben!'],
    ['boy', 'bé trai', icon('boy'), 'Ben is a boy.'],
    ['girl', 'bé gái', icon('girl'), 'Anna is a girl.'],
    ['friend', 'bạn', { k: 'drawn', name: 'two-friends' }, 'This is my friend.'],
    ['teacher', 'thầy cô giáo', icon('teacher'), 'This is my teacher.'],
    ['name', 'tên', icon('identification-card'), "What's your name?"],
    ['puppy', 'cún con', icon('dog'), 'This is my puppy.'],
  ]);
  return {
    id: 'hello', stage: 1, title: 'Hello!', titleVi: 'Xin chào!', icon: 'waving-hand',
    story: 'Có một chú cún con mới đến, nhưng chú nhút nhát quá, cứ trốn mãi! Bé chào thật to để chú ra chơi nhé!',
    rescued: 'Hoan hô! Cún con hết nhút nhát rồi, chú có thêm bao nhiêu là bạn!',
    words,
    phrases: [
      L("Hello! What's your name?", 'Xin chào! Bạn tên là gì?'),
      L("My name's Ben.", 'Tớ tên là Ben.'),
      L('This is my friend.', 'Đây là bạn của tớ.'),
      L('Goodbye, Miss Lee!', 'Em chào cô Lee ạ!'),
    ],
    games: ['bubbles', 'basket'],
    quiz: tiers([
      hear('hello', 'hello', 'puppy', 'name'),
      hear('goodbye', 'goodbye', 'name', 'puppy'),
      hear('boy', 'boy', 'puppy', 'hello'),
      hear('girl', 'girl', 'name', 'puppy'),
      hear('friend', 'friend', 'hello', 'name'),
      hear('teacher', 'teacher', 'puppy', 'hello'),
      hear('name', 'name', 'girl', 'puppy'),
      hear('puppy', 'puppy', 'teacher', 'name'),
    ], [
      hear("Hello! I'm Ben.", 'hello', 'goodbye', 'girl'),
      hear('Goodbye, Anna!', 'goodbye', 'hello', 'puppy'),
      hear('This is a boy.', 'boy', 'girl', 'teacher'),
      hear('This is a girl.', 'girl', 'boy', 'puppy'),
      hear('This is my friend.', 'friend', 'hello', 'name'),
      hear('This is my teacher.', 'teacher', 'boy', 'puppy'),
      hear("What's your name?", 'name', 'puppy', 'goodbye'),
      hear('This is my puppy.', 'puppy', 'girl', 'teacher'),
    ], [
      hear('A boy? No, a girl!', 'girl', 'boy', 'puppy', 'teacher'),
      hear('A puppy? No, a boy!', 'boy', 'puppy', 'girl', 'teacher'),
      hear('A girl? No, a puppy!', 'puppy', 'girl', 'boy', 'friend'),
      hear('Look! A boy and a girl!', 'friend', 'boy', 'girl', 'puppy'),
      hear('My friend? No, my teacher!', 'teacher', 'friend', 'boy', 'girl'),
      hear('Hello, Ben! Hello, Anna!', 'hello', 'goodbye', 'name', 'puppy'),
      hear('Goodbye, Ben! Goodbye, Anna!', 'goodbye', 'hello', 'name', 'puppy'),
      hear('Your name, please!', 'name', 'teacher', 'girl', 'puppy'),
    ]),
  };
}

export function lettersAToH(): Station {
  const { words, hear } = kit('letters-a-h', [
    ['A', 'chữ A, như trong apple (quả táo)', tile('A', 'red-apple'), 'A is for apple.'],
    ['B', 'chữ B, như trong ball (quả bóng)', tile('B', 'soccer-ball'), 'B is for ball.'],
    ['C', 'chữ C, như trong cat (con mèo)', tile('C', 'cat-face'), 'C is for cat.'],
    ['D', 'chữ D, như trong dog (con chó)', tile('D', 'dog-face'), 'D is for dog.'],
    ['E', 'chữ E, như trong egg (quả trứng)', tile('E', 'egg'), 'E is for egg.'],
    ['F', 'chữ F, như trong fish (con cá)', tile('F', 'tropical-fish'), 'F is for fish.'],
    ['G', 'chữ G, như trong goat (con dê)', tile('G', 'goat'), 'G is for goat.'],
    ['H', 'chữ H, như trong hand (bàn tay)', tile('H', 'hand-with-fingers-splayed'), 'H is for hand.'],
  ]);
  return {
    id: 'letters-a-h', stage: 1, title: 'Letters A to H', titleVi: 'Chữ cái A đến H', icon: 'input-latin-uppercase',
    story: 'Gió thổi bay hết chữ cái trên cổng trường cún rồi! Bé tìm lại các chữ từ A đến H giúp đội cún nhé!',
    rescued: 'Giỏi quá! Cổng trường lại đủ chữ rồi, các bạn cún vào lớp thôi!',
    words,
    phrases: [
      L('A is for apple.', 'A là chữ đầu của từ apple, quả táo.'),
      L('What letter is it?', 'Đây là chữ gì?'),
      L("It's B.", 'Đây là chữ B.'),
      L('Goat starts with G.', 'Từ goat bắt đầu bằng chữ G.'),
    ],
    games: ['basket', 'runner'],
    quiz: tiers([
      hear('A', 'A', 'F', 'C'),
      hear('B', 'B', 'F', 'H'),
      hear('C', 'C', 'A', 'H'),
      hear('D', 'D', 'H', 'F'),
      hear('E', 'E', 'A', 'H'),
      hear('F', 'F', 'G', 'A'),
      hear('G', 'G', 'H', 'F'),
      hear('H', 'H', 'B', 'C'),
    ], [
      hear('A is for apple.', 'A', 'E', 'H'),
      hear('B is for ball.', 'B', 'D', 'G'),
      hear('C is for cat.', 'C', 'G', 'E'),
      hear("It's D.", 'D', 'B', 'E'),
      hear('E is for egg.', 'E', 'A', 'C'),
      hear('F is for fish.', 'F', 'E', 'H'),
      hear('Goat starts with G.', 'G', 'C', 'D'),
      hear("It's H.", 'H', 'A', 'F'),
    ], [
      hear("E? No, it's A.", 'A', 'E', 'H', 'F'),
      hear('Bird starts with B.', 'B', 'D', 'E', 'G'),
      hear('Cake starts with C.', 'C', 'G', 'D', 'E'),
      hear("B? No, it's D.", 'D', 'B', 'C', 'G'),
      hear('Ear starts with E.', 'E', 'A', 'D', 'C'),
      hear("H? No, it's F.", 'F', 'H', 'E', 'A'),
      hear('Green starts with G.', 'G', 'C', 'D', 'B'),
      hear('Happy starts with H.', 'H', 'A', 'F', 'G'),
    ]),
  };
}

export function lettersIToP(): Station {
  const { words, hear } = kit('letters-i-p', [
    ['I', 'chữ I, như trong insect (côn trùng)', tile('I', 'beetle'), 'I is for insect.'],
    ['J', 'chữ J, như trong jeans (quần bò)', tile('J', 'jeans'), 'J is for jeans.'],
    ['K', 'chữ K, như trong kite (con diều)', tile('K', 'kite'), 'K is for kite.'],
    ['L', 'chữ L, như trong lion (sư tử)', tile('L', 'lion'), 'L is for lion.'],
    ['M', 'chữ M, như trong milk (sữa)', tile('M', 'glass-of-milk'), 'M is for milk.'],
    ['N', 'chữ N, như trong nose (cái mũi)', tile('N', 'nose'), 'N is for nose.'],
    ['O', 'chữ O, như trong orange (quả cam)', tile('O', 'tangerine'), 'O is for orange.'],
    ['P', 'chữ P, như trong pig (con lợn)', tile('P', 'pig'), 'P is for pig.'],
  ]);
  return {
    id: 'letters-i-p', stage: 1, title: 'Letters I to P', titleVi: 'Chữ cái I đến P', icon: 'input-latin-lowercase',
    story: 'Chiếc diều chở các chữ cái bị mắc trên cây cao rồi! Bé gọi đúng tên từng chữ để đội cún đưa xuống nhé!',
    rescued: 'Hay quá! Các chữ cái đã xuống đất an toàn, còn chiếc diều lại bay cao rồi!',
    words,
    phrases: [
      L('K is for kite.', 'K là chữ đầu của từ kite, con diều.'),
      L('Is it M or N?', 'Đây là chữ M hay chữ N?'),
      L("It's N.", 'Đây là chữ N.'),
      L('Lion starts with L.', 'Từ lion bắt đầu bằng chữ L.'),
    ],
    games: ['bubbles', 'runner'],
    quiz: tiers([
      hear('I', 'I', 'K', 'M'),
      hear('J', 'J', 'O', 'P'),
      hear('K', 'K', 'N', 'P'),
      hear('L', 'L', 'K', 'O'),
      hear('M', 'M', 'K', 'P'),
      hear('N', 'N', 'J', 'O'),
      hear('O', 'O', 'K', 'M'),
      hear('P', 'P', 'I', 'M'),
    ], [
      hear('I is for insect.', 'I', 'J', 'L'),
      hear("It's J.", 'J', 'I', 'K'),
      hear('K is for kite.', 'K', 'J', 'P'),
      hear('Lion starts with L.', 'L', 'I', 'N'),
      hear('M is for milk.', 'M', 'N', 'L'),
      hear("It's N.", 'N', 'M', 'L'),
      hear('O is for orange.', 'O', 'P', 'J'),
      hear('P is for pig.', 'P', 'K', 'O'),
    ], [
      hear('Ice cream starts with I.', 'I', 'J', 'L', 'O'),
      hear("Is it I or J? It's J.", 'J', 'I', 'K', 'L'),
      hear("J? No, it's K.", 'K', 'J', 'I', 'P'),
      hear("N? No, it's L.", 'L', 'N', 'M', 'I'),
      hear('Monkey starts with M.', 'M', 'N', 'L', 'O'),
      hear("Is it M or N? It's N.", 'N', 'M', 'L', 'K'),
      hear("L? No, it's O.", 'O', 'L', 'P', 'N'),
      hear('Pink starts with P.', 'P', 'K', 'J', 'M'),
    ]),
  };
}

export function lettersQToZ(): Station {
  const { words, hear, look, reply, gap, write, correct } = kit('letters-q-z', [
    ['Q', 'chữ Q, như trong queen (nữ hoàng)', tile('Q', 'person-with-crown'), 'Q is for queen.'],
    ['R', 'chữ R, như trong rabbit (con thỏ)', tile('R', 'rabbit-face'), 'R is for rabbit.'],
    ['S', 'chữ S, như trong sun (mặt trời)', tile('S', 'sun'), 'S is for sun.'],
    ['T', 'chữ T, như trong teddy bear (gấu bông)', tile('T', 'teddy-bear'), 'T is for teddy bear.'],
    ['U', 'chữ U, như trong umbrella (cái ô)', tile('U', 'umbrella'), 'U is for umbrella.'],
    ['V', 'chữ V, như trong van (xe van)', tile('V', 'minibus'), 'V is for van.'],
    ['W', 'chữ W, như trong watermelon (dưa hấu)', tile('W', 'watermelon'), 'W is for watermelon.'],
    ['X', 'chữ X, như trong fox (con cáo)', tile('X', 'fox'), 'Fox ends with X.'],
    ['Y', 'chữ Y, như trong yo-yo (con quay yo-yo)', tile('Y', 'yo-yo'), 'Y is for yo-yo.'],
    ['Z', 'chữ Z, như trong zebra (ngựa vằn)', tile('Z', 'zebra'), 'Z is for zebra.'],
  ]);
  return {
    id: 'letters-q-z', stage: 2, title: 'Letters Q to Z', titleVi: 'Chữ cái Q đến Z', icon: 'input-latin-letters',
    story: 'Đoàn tàu chữ cái bị tuột mất mười toa cuối, từ Q đến Z! Bé giúp đội cún nối lại đoàn tàu nhé!',
    rescued: 'Tu tu! Đoàn tàu đã đủ toa từ A đến Z và lại lăn bánh rồi!',
    words,
    phrases: [
      L('Q is for queen.', 'Q là chữ đầu của từ queen, nữ hoàng.'),
      L('Fox ends with X.', 'Từ fox kết thúc bằng chữ X.'),
      L('How do you spell sun?', 'Từ sun đánh vần thế nào?'),
      L('S, U, N.', 'S, U, N.'),
    ],
    games: ['runner', 'train'],
    train: [
      L('Q is for queen.', 'Q là chữ đầu của từ queen, nữ hoàng.'),
      L('What letter is it?', 'Đây là chữ gì?'),
      L('Rabbit starts with R.', 'Từ rabbit bắt đầu bằng chữ R.'),
      L('How do you spell sun?', 'Từ sun đánh vần thế nào?'),
      L('Fox ends with X.', 'Từ fox kết thúc bằng chữ X.'),
      L('W is for watermelon.', 'W là chữ đầu của từ watermelon, quả dưa hấu.'),
      L("No, it isn't U.", 'Không, đây không phải là chữ U.'),
      L('Zebra starts with Z.', 'Từ zebra bắt đầu bằng chữ Z.'),
      L('How do you spell your name?', 'Tên của bạn đánh vần thế nào?'),
    ],
    replies: [
      reply('What letter is it?', "It's Q.", "It's a queen.", 'Yes, it is.'),
      reply('How do you spell van?', 'V, A, N.', 'B, A, N.', "It's a van."),
      reply('Is it X?', 'Yes, it is.', 'Yes, I am.', 'Yes, I do.'),
      reply('Is it S or Z?', "It's S.", 'Yes, it is.', "It's a zebra."),
      reply('What starts with W?', 'Watermelon.', 'Yo-yo.', 'Umbrella.'),
      reply('What ends with X?', 'Fox.', 'Zebra.', 'Sun.'),
      reply("What's your name? How do you spell it?", "My name's Ben. B, E, N.", "My name's Ben. S, U, N.", "It's my name."),
    ],
    quiz: tiers([
      hear('Q', 'Q', 'S', 'Z'),
      hear('R', 'R', 'T', 'X'),
      hear('S', 'S', 'Q', 'Y'),
      hear('T', 'T', 'W', 'R'),
      hear('U', 'U', 'S', 'Z'),
      hear('V', 'V', 'Q', 'S'),
      hear('W', 'W', 'T', 'X'),
      hear('X', 'X', 'Q', 'T'),
      hear('Y', 'Y', 'Q', 'S'),
      hear('Z', 'Z', 'R', 'W'),
    ], [
      hear("It isn't Q. It's U.", 'U', 'Q', 'W', 'V'),
      hear("It isn't V. It's T.", 'T', 'V', 'Z'),
      hear('Fox ends with X.', 'X', 'S', 'Z'),
      hear('Yellow starts with Y.', 'Y', 'W', 'U'),
      look('W', 'What letter is it?', "It's W.", "It's M.", "It's V."),
      look('R', 'What letter is it?', "It's R.", "It's P.", "It's B."),
      look('V', 'Is it U?', "No, it isn't. It's V.", 'Yes, it is.', "No, it isn't. It's W."),
      look('Z', 'Is it S or Z?', "It's Z.", "It's S.", 'Yes, it is.'),
      look('Q', 'What starts with Q?', 'Queen.', 'Kite.', 'Green.'),
      reply('How do you spell sun?', 'S, U, N.', 'S, A, N.', "It's the sun."),
      reply('Is it U or V?', "It's V.", 'Yes, it is.', "No, it isn't."),
      reply('What starts with Z?', 'Zebra.', 'Fox.', 'Sun.'),
    ], [
      gap('___ is for sun.', 'S', 'C', 'Z'),
      gap('Rabbit starts with ___.', 'R', 'L', 'W'),
      gap('Fox ends with ___.', 'X', 'S', 'K'),
      gap('How do you ___ sun?', 'spell', 'start', 'letter'),
      gap('U is ___ umbrella.', 'for', 'with', 'to'),
      write("It's V.", "It's T.", "It's Z."),
      write('S, U, N.', 'S, O, N.', 'R, U, N.'),
      write("It isn't W. It's Y.", "It isn't Y. It's W.", "It isn't W. It's V."),
      write('How do you spell fox?', 'How do you spell six?', 'How do you spell socks?'),
      correct('How do you spell sun?', 'How to spell sun?', 'How you spell sun?'),
      correct('Zebra starts with Z.', 'Zebra start with Z.', 'Zebra is start with Z.'),
      correct('Is it Q or U?', 'Is Q or U?', 'Are it Q or U?'),
    ]),
  };
}


export const CARDS_1A: Record<string, Card[]> = {
  hello: [G("My name's Ben.", "Gặp bạn mới, bé hỏi [What's your name?]. Bạn hỏi bé thì bé nói [My name's], rồi nói tên của bé nhé!", [L("What's your name?", 'Bạn tên là gì?'), L("My name's Ben.", 'Tớ tên là Ben.')])],
  'letters-a-h': [G('Chữ to và chữ nhỏ', 'Mỗi chữ cái có một chữ to và một chữ nhỏ. Hình khác nhau một chút, nhưng tên đọc giống hệt nhau. Bé nói [A is for apple] nhé!', [L('A is for apple.', 'A là chữ đầu của từ apple, quả táo.'), L('B is for ball.', 'B là chữ đầu của từ ball, quả bóng.')])],
  'letters-i-p': [G('Is it M or N?', "Bạn hỏi [Is it M or N?] là muốn bé chọn một chữ. Bé nói [It's], rồi nói tên chữ đúng nhé!", [L('Is it M or N?', 'Đây là chữ M hay chữ N?'), L("It's N.", 'Đây là chữ N.')])],
  'letters-q-z': [G('How do you spell…?', 'Muốn hỏi cách đánh vần một từ, mình nói [How do you spell], rồi nói từ đó. Khi trả lời, mình đọc tên từng chữ cái, lần lượt từ đầu đến cuối từ.',
    [L('How do you spell sun?', 'Từ sun đánh vần thế nào?'), L('S, U, N.', 'S, U, N.'), L('How do you spell fox?', 'Từ fox đánh vần thế nào?'), L('F, O, X.', 'F, O, X.')],
    ['How to spell fox?', 'How do you spell fox?', 'Câu hỏi thiếu do you.'], ['How do you spell van?', 'How you spell van?', 'How do you spelling van?'])],
};
