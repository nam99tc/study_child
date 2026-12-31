import type { Art, RawStation as Station } from './types';
import { L, icon, kit } from './kit';

// Words of one station must look clearly different: the games mix their pictures freely.

function colours(): Station {
  const splat = (color: string): Art => ({ k: 'splat', color });
  const { words, hear } = kit('colours', [
    ['red', 'màu đỏ', splat('#ef3e4a'), "It's red."],
    ['blue', 'màu xanh dương', splat('#2f7df6'), "It's blue."],
    ['yellow', 'màu vàng', splat('#ffd02e'), "It's yellow."],
    ['green', 'màu xanh lá', splat('#35b64a'), "It's green."],
    ['orange', 'màu cam', splat('#ff8a1f'), "It's orange."],
    ['pink', 'màu hồng', splat('#ff7fc0'), "It's pink."],
    ['purple', 'màu tím', splat('#8a3fc9'), "It's purple."],
    ['black', 'màu đen', splat('#2b2b33'), "It's black."],
  ]);
  return {
    id: 'colours', stage: 1, title: 'Colours', titleVi: 'Màu sắc', icon: 'rainbow',
    story: 'Cầu vồng bị mất hết màu rồi! Bé cùng đội cún đi tìm lại các màu nhé!',
    rescued: 'Hoan hô! Cầu vồng lại rực rỡ rồi!',
    words,
    phrases: [
      L('Hello!', 'Xin chào!'),
      L("It's red.", 'Nó màu đỏ.'),
      L('What colour is it?', 'Nó màu gì?'),
      L('I like blue.', 'Tớ thích màu xanh dương.'),
    ],
    games: ['bubbles', 'basket'],
    quiz: [
      hear('red', 'red', 'blue', 'green'),
      hear('yellow', 'yellow', 'pink', 'blue'),
      hear('purple', 'purple', 'yellow', 'green'),
      hear('black', 'black', 'red', 'yellow'),
      hear("It's green.", 'green', 'red', 'orange'),
      hear("It's pink.", 'pink', 'yellow', 'green'),
      hear("It's blue.", 'blue', 'orange', 'pink', 'red'),
      hear("It's orange.", 'orange', 'blue', 'green', 'black'),
      hear("It's black.", 'black', 'blue', 'pink', 'green'),
      hear('I like purple.', 'purple', 'orange', 'green', 'red'),
      hear('I like yellow.', 'yellow', 'black', 'red', 'purple'),
      hear('My favourite colour is red.', 'red', 'green', 'purple', 'yellow'),
    ],
  };
}

const NUMBERS: [string, string][] = [
  ['one', 'một'], ['two', 'hai'], ['three', 'ba'], ['four', 'bốn'], ['five', 'năm'],
  ['six', 'sáu'], ['seven', 'bảy'], ['eight', 'tám'], ['nine', 'chín'], ['ten', 'mười'],
];
const counting = (station: string, from: number, to: number) =>
  kit(station, NUMBERS.slice(from - 1, to).map(([en, vi], i) => [
    en, `số ${vi}`, { k: 'count', n: from + i },
    en === 'one' ? 'One chick.' : `${en[0].toUpperCase()}${en.slice(1)} chicks.`,
  ]));

function numbers(): Station {
  const { words, hear } = counting('numbers', 1, 6);
  return {
    id: 'numbers', stage: 1, title: 'Numbers', titleVi: 'Số đếm', icon: 'front-facing-baby-chick',
    story: 'Các bạn gà con đi lạc mất rồi! Bé đếm giúp đội cún để đưa các bạn về nhà nhé!',
    rescued: 'Tuyệt vời! Gà con đã về đủ với mẹ rồi!',
    words,
    phrases: [
      L('How many?', 'Có bao nhiêu?'),
      L('Three chicks.', 'Ba bạn gà con.'),
      L("Let's count!", 'Mình cùng đếm nào!'),
      L("I'm five.", 'Tớ năm tuổi.'),
    ],
    games: ['bubbles', 'runner'],
    quiz: [
      hear('two', 'two', 'five', 'one'),
      hear('four', 'four', 'one', 'six'),
      hear('one', 'one', 'three', 'four'),
      hear('six', 'six', 'two', 'three'),
      hear('Three chicks.', 'three', 'six', 'one'),
      hear('Five chicks.', 'five', 'two', 'three'),
      hear('Six chicks.', 'six', 'one', 'three', 'four'),
      hear('One chick.', 'one', 'two', 'four', 'five'),
      hear('Two chicks.', 'two', 'one', 'three', 'six'),
      hear('I can see four chicks.', 'four', 'two', 'three', 'six'),
      hear('I can see three chicks.', 'three', 'one', 'two', 'five'),
      hear('I can see five chicks.', 'five', 'one', 'three', 'four'),
    ],
  };
}

function animals(): Station {
  const { words, hear } = kit('animals', [
    ['dog', 'con chó', icon('dog-face'), "It's a dog."],
    ['cat', 'con mèo', icon('cat-face'), "It's a cat."],
    ['bird', 'con chim', icon('bird'), "It's a bird."],
    ['fish', 'con cá', icon('tropical-fish'), "It's a fish."],
    ['duck', 'con vịt', icon('duck'), "It's a duck."],
    ['rabbit', 'con thỏ', icon('rabbit-face'), "It's a rabbit."],
    ['mouse', 'con chuột', icon('mouse'), "It's a mouse."],
    ['frog', 'con ếch', icon('frog'), "It's a frog."],
  ]);
  return {
    id: 'animals', stage: 1, title: 'Animals', titleVi: 'Con vật', icon: 'rabbit-face',
    story: 'Cửa nông trại bị hỏng, các con vật chạy đi khắp nơi! Bé giúp đội cún tìm các bạn ấy nhé!',
    rescued: 'Giỏi quá! Các con vật đã về nông trại an toàn rồi!',
    words,
    phrases: [
      L("What's this?", 'Đây là con gì?'),
      L("It's a dog.", 'Nó là con chó.'),
      L('I like cats.', 'Tớ thích mèo.'),
      L('Come here!', 'Lại đây nào!'),
    ],
    games: ['basket', 'runner'],
    quiz: [
      hear('cat', 'cat', 'dog', 'fish'),
      hear('duck', 'duck', 'rabbit', 'cat'),
      hear('frog', 'frog', 'bird', 'rabbit'),
      hear('mouse', 'mouse', 'fish', 'dog'),
      hear("It's a fish.", 'fish', 'bird', 'dog'),
      hear("It's a rabbit.", 'rabbit', 'cat', 'duck'),
      hear("It's a bird.", 'bird', 'fish', 'rabbit', 'dog'),
      hear("It's a dog.", 'dog', 'duck', 'frog', 'cat'),
      hear("It's a mouse.", 'mouse', 'cat', 'bird', 'frog'),
      hear('I can see a frog.', 'frog', 'dog', 'fish', 'mouse'),
      hear('I can see a duck.', 'duck', 'dog', 'bird', 'mouse'),
      hear('Look at the cat!', 'cat', 'rabbit', 'frog', 'duck'),
    ],
  };
}

function food(): Station {
  const { words, hear } = kit('food', [
    ['apple', 'quả táo', icon('red-apple'), "It's an apple."],
    ['banana', 'quả chuối', icon('banana'), "It's a banana."],
    ['egg', 'quả trứng', icon('egg'), "It's an egg."],
    ['milk', 'sữa', icon('glass-of-milk'), "It's milk."],
    ['bread', 'bánh mì', icon('bread'), "It's bread."],
    ['cake', 'bánh ngọt', icon('birthday-cake'), "It's a cake."],
    ['rice', 'cơm', icon('cooked-rice'), "It's rice."],
    ['ice cream', 'kem', icon('soft-ice-cream'), "It's an ice cream."],
  ]);
  return {
    id: 'food', stage: 1, title: 'Food', titleVi: 'Đồ ăn', icon: 'red-apple',
    story: 'Đội cún đói bụng quá rồi! Bé tìm đồ ăn giúp các bạn cún nhé!',
    rescued: 'Ngon quá! Đội cún no bụng rồi, cảm ơn bé!',
    words,
    phrases: [
      L('Yummy!', 'Ngon quá!'),
      L('Thank you!', 'Cảm ơn!'),
      L("I'm hungry.", 'Tớ đói bụng.'),
      L('Milk, please.', 'Cho tớ xin sữa nhé.'),
    ],
    games: ['bubbles', 'basket'],
    quiz: [
      hear('banana', 'banana', 'egg', 'milk'),
      hear('bread', 'bread', 'apple', 'cake'),
      hear('rice', 'rice', 'banana', 'apple'),
      hear('ice cream', 'ice cream', 'bread', 'egg'),
      hear("It's milk.", 'milk', 'bread', 'banana'),
      hear("It's an apple.", 'apple', 'egg', 'cake'),
      hear("It's an egg.", 'egg', 'cake', 'milk', 'apple'),
      hear("It's a cake.", 'cake', 'rice', 'banana', 'milk'),
      hear("It's rice.", 'rice', 'ice cream', 'bread', 'egg'),
      hear('An ice cream, please.', 'ice cream', 'apple', 'rice', 'milk'),
      hear('A banana, please.', 'banana', 'cake', 'bread', 'ice cream'),
      hear('Milk, please.', 'milk', 'rice', 'cake', 'egg'),
    ],
  };
}

// Newer stations carry an s1- prefix so their ids cannot clash with topics of the other stages.
function toys(): Station {
  const { words, hear } = kit('s1-toys', [
    ['ball', 'quả bóng', icon('soccer-ball'), "It's a ball."],
    ['doll', 'búp bê', { k: 'doll' }, "It's a doll."],
    ['teddy bear', 'gấu bông', icon('teddy-bear'), "It's a teddy bear."],
    ['robot', 'rô-bốt', icon('robot'), "It's a robot."],
    ['kite', 'con diều', icon('kite'), "It's a kite."],
    ['balloon', 'bóng bay', icon('balloon'), "It's a balloon."],
    ['drum', 'cái trống', icon('drum'), "It's a drum."],
    ['yo-yo', 'cái yo-yo', icon('yo-yo'), "It's a yo-yo."],
  ]);
  return {
    id: 's1-toys', stage: 1, title: 'Toys', titleVi: 'Đồ chơi', icon: 'teddy-bear',
    story: 'Gió thổi bay hết đồ chơi của các bạn nhỏ rồi! Bé cùng đội cún đi nhặt lại nhé!',
    rescued: 'Tuyệt quá! Đồ chơi đã về đủ trong hộp rồi!',
    words,
    phrases: [
      L("Let's play!", 'Mình cùng chơi nào!'),
      L('Can I play?', 'Cho tớ chơi với được không?'),
      L("It's my turn.", 'Đến lượt tớ rồi.'),
      L('Here you are.', 'Của bạn đây.'),
    ],
    games: ['runner', 'basket'],
    quiz: [
      hear('ball', 'ball', 'kite', 'robot'),
      hear('doll', 'doll', 'drum', 'teddy bear'),
      hear('robot', 'robot', 'balloon', 'yo-yo'),
      hear('kite', 'kite', 'doll', 'ball'),
      hear("It's a drum.", 'drum', 'kite', 'teddy bear'),
      hear("It's a teddy bear.", 'teddy bear', 'robot', 'balloon'),
      hear("It's a balloon.", 'balloon', 'drum', 'doll', 'robot'),
      hear("It's a yo-yo.", 'yo-yo', 'teddy bear', 'kite', 'doll'),
      hear('I can see a kite.', 'kite', 'ball', 'drum', 'yo-yo'),
      hear("Let's play with the ball!", 'ball', 'teddy bear', 'doll', 'drum'),
      hear('Can I have the robot, please?', 'robot', 'ball', 'kite', 'drum'),
      hear('I love my teddy bear.', 'teddy bear', 'yo-yo', 'ball', 'kite'),
    ],
  };
}

function body(): Station {
  // No arm or leg: their pictures also show a hand or a foot.
  const { words, hear } = kit('s1-body', [
    ['eye', 'mắt', icon('eye'), 'This is my eye.'],
    ['ear', 'tai', icon('ear'), 'This is my ear.'],
    ['nose', 'mũi', icon('nose'), 'This is my nose.'],
    ['mouth', 'miệng', icon('mouth'), 'This is my mouth.'],
    ['hand', 'bàn tay', icon('hand-with-fingers-splayed'), 'This is my hand.'],
    ['foot', 'bàn chân', icon('foot'), 'This is my foot.'],
    ['tooth', 'răng', icon('tooth'), 'This is my tooth.'],
  ]);
  return {
    id: 's1-body', stage: 1, title: 'My body', titleVi: 'Cơ thể của mình', icon: 'hand-with-fingers-splayed',
    story: 'Bạn người tuyết bị gió thổi rơi mất mắt, mũi, miệng rồi! Bé giúp đội cún tìm lại cho bạn ấy nhé!',
    rescued: 'Giỏi quá! Bạn người tuyết lại xinh đẹp và cười thật tươi rồi!',
    words,
    phrases: [
      L('Touch your nose!', 'Chạm vào mũi nào!'),
      L('Wash your hands!', 'Rửa tay nào!'),
      L('Brush your teeth!', 'Đánh răng nào!'),
      L('Clap your hands!', 'Vỗ tay nào!'),
    ],
    games: ['bubbles', 'runner'],
    quiz: [
      hear('nose', 'nose', 'hand', 'eye'),
      hear('ear', 'ear', 'mouth', 'foot'),
      hear('hand', 'hand', 'eye', 'tooth'),
      hear('mouth', 'mouth', 'ear', 'hand'),
      hear('This is my eye.', 'eye', 'foot', 'nose'),
      hear('This is my foot.', 'foot', 'mouth', 'ear'),
      hear('This is my tooth.', 'tooth', 'nose', 'hand', 'eye'),
      hear('This is my hand.', 'hand', 'foot', 'mouth', 'ear'),
      hear('Touch your ear!', 'ear', 'eye', 'nose', 'tooth'),
      hear('Touch your nose!', 'nose', 'foot', 'mouth', 'ear'),
      hear('Close your eyes!', 'eye', 'ear', 'hand', 'mouth'),
      hear('Open your mouth!', 'mouth', 'nose', 'foot', 'eye'),
    ],
  };
}

function numbersToTen(): Station {
  const { words, hear } = counting('s1-numbers-to-ten', 3, 10);
  return {
    id: 's1-numbers-to-ten', stage: 1, title: 'Numbers to ten', titleVi: 'Đếm đến mười', icon: 'hatching-chick',
    story: 'Trời sắp mưa mà đàn gà con vẫn mải chơi ngoài vườn! Bé đếm giúp đội cún để đưa các bạn vào nhà nhé!',
    rescued: 'Hoan hô! Cả đàn gà con đã vào nhà, không bạn nào bị ướt!',
    words,
    phrases: [
      L('Count to ten!', 'Đếm đến mười nào!'),
      L('How old are you?', 'Bạn mấy tuổi?'),
      L("I'm six.", 'Tớ sáu tuổi.'),
      L('Ready, steady, go!', 'Chuẩn bị, sẵn sàng, chạy!'),
    ],
    games: ['basket', 'bubbles'],
    quiz: [
      hear('seven', 'seven', 'three', 'ten'),
      hear('ten', 'ten', 'four', 'six'),
      hear('eight', 'eight', 'five', 'three'),
      hear('nine', 'nine', 'four', 'six'),
      hear('five', 'five', 'three', 'eight'),
      hear('Four chicks.', 'four', 'seven', 'nine'),
      hear('Ten chicks.', 'ten', 'three', 'five', 'seven'),
      hear('Seven chicks.', 'seven', 'four', 'five', 'nine'),
      hear('Three chicks.', 'three', 'five', 'six', 'eight'),
      hear('Six chicks.', 'six', 'three', 'four', 'nine'),
      hear('I can see eight chicks.', 'eight', 'four', 'six', 'ten'),
      hear('I can see nine chicks.', 'nine', 'three', 'five', 'seven'),
    ],
  };
}

function fruit(): Station {
  const { words, hear } = kit('s1-fruit', [
    ['mango', 'quả xoài', icon('mango'), "It's a mango."],
    ['watermelon', 'quả dưa hấu', icon('watermelon'), "It's a watermelon."],
    ['pineapple', 'quả dứa', icon('pineapple'), "It's a pineapple."],
    ['grapes', 'quả nho', icon('grapes'), "They're grapes."],
    ['strawberry', 'quả dâu tây', icon('strawberry'), "It's a strawberry."],
    ['pear', 'quả lê', icon('pear'), "It's a pear."],
    ['kiwi', 'quả kiwi', icon('kiwi-fruit'), "It's a kiwi."],
    ['cherries', 'quả anh đào', icon('cherries'), "They're cherries."],
  ]);
  return {
    id: 's1-fruit', stage: 1, title: 'Fruit', titleVi: 'Trái cây', icon: 'watermelon',
    story: 'Xe chở trái cây bị nghiêng, trái cây lăn khắp đường rồi! Bé giúp đội cún nhặt lại nhé!',
    rescued: 'Tuyệt vời! Xe trái cây lại đầy ắp rồi, thơm quá!',
    words,
    phrases: [
      L('I like mangoes.', 'Tớ thích xoài.'),
      L('Do you like grapes?', 'Bạn có thích nho không?'),
      L('Yes, I do.', 'Có, tớ thích.'),
      L('No, thank you.', 'Không, cảm ơn bạn.'),
    ],
    games: ['runner', 'bubbles'],
    quiz: [
      hear('mango', 'mango', 'grapes', 'watermelon'),
      hear('grapes', 'grapes', 'pear', 'strawberry'),
      hear('pineapple', 'pineapple', 'cherries', 'kiwi'),
      hear('strawberry', 'strawberry', 'pineapple', 'pear'),
      hear("It's a watermelon.", 'watermelon', 'mango', 'cherries'),
      hear("It's a kiwi.", 'kiwi', 'grapes', 'pineapple'),
      hear("It's a pear.", 'pear', 'watermelon', 'grapes', 'cherries'),
      hear("They're cherries.", 'cherries', 'mango', 'pineapple', 'kiwi'),
      hear('I like grapes.', 'grapes', 'kiwi', 'mango', 'strawberry'),
      hear('I like watermelon.', 'watermelon', 'strawberry', 'pear', 'pineapple'),
      hear('A strawberry, please.', 'strawberry', 'watermelon', 'kiwi', 'mango'),
      hear('A mango, please.', 'mango', 'pineapple', 'cherries', 'grapes'),
    ],
  };
}

function moreAnimals(): Station {
  const { words, hear } = kit('s1-more-animals', [
    ['cow', 'con bò', icon('cow'), "It's a cow."],
    ['pig', 'con lợn', icon('pig'), "It's a pig."],
    ['horse', 'con ngựa', icon('horse'), "It's a horse."],
    ['chicken', 'con gà', icon('chicken'), "It's a chicken."],
    ['elephant', 'con voi', icon('elephant'), "It's an elephant."],
    ['monkey', 'con khỉ', icon('monkey'), "It's a monkey."],
    ['lion', 'con sư tử', icon('lion'), "It's a lion."],
    ['giraffe', 'con hươu cao cổ', icon('giraffe'), "It's a giraffe."],
  ]);
  return {
    id: 's1-more-animals', stage: 1, title: 'Big and small animals', titleVi: 'Con vật to và nhỏ', icon: 'elephant',
    story: 'Cây cầu bị gãy, các con vật không qua sông về nhà được! Bé cùng đội cún giúp các bạn ấy nhé!',
    rescued: 'Hoan hô! Cầu đã sửa xong, các con vật về nhà hết rồi!',
    words,
    phrases: [
      L('Look! A monkey!', 'Nhìn kìa! Một con khỉ!'),
      L("It's very big.", 'Nó to lắm.'),
      L('Wow! I like it!', 'Ôi! Tớ thích lắm!'),
      L("Let's go to the zoo!", 'Mình đi sở thú nào!'),
    ],
    games: ['basket', 'runner'],
    quiz: [
      hear('cow', 'cow', 'lion', 'chicken'),
      hear('pig', 'pig', 'horse', 'elephant'),
      hear('monkey', 'monkey', 'cow', 'giraffe'),
      hear('elephant', 'elephant', 'chicken', 'lion'),
      hear("It's a horse.", 'horse', 'pig', 'monkey'),
      hear("It's a chicken.", 'chicken', 'giraffe', 'cow'),
      hear("It's a lion.", 'lion', 'elephant', 'pig', 'horse'),
      hear("It's a giraffe.", 'giraffe', 'monkey', 'chicken', 'pig'),
      hear("It's an elephant.", 'elephant', 'cow', 'monkey', 'giraffe'),
      hear('I can see a cow.', 'cow', 'elephant', 'chicken', 'monkey'),
      hear('I can see a lion.', 'lion', 'giraffe', 'cow', 'chicken'),
      hear('Look at the monkey!', 'monkey', 'horse', 'lion', 'pig'),
    ],
  };
}

function clothes(): Station {
  const { words, hear } = kit('s1-clothes', [
    ['hat', 'cái mũ', icon('womans-hat'), "It's a hat."],
    ['T-shirt', 'áo phông', icon('t-shirt'), "It's a T-shirt."],
    ['dress', 'cái váy', icon('dress'), "It's a dress."],
    ['jeans', 'quần bò', icon('jeans'), "They're jeans."],
    ['socks', 'đôi tất', icon('socks'), "They're socks."],
    ['shoe', 'chiếc giày', icon('running-shoe'), "It's a shoe."],
    ['coat', 'áo khoác', icon('coat'), "It's a coat."],
    ['glasses', 'kính mắt', icon('glasses'), "They're glasses."],
  ]);
  return {
    id: 's1-clothes', stage: 1, title: 'Clothes', titleVi: 'Quần áo', icon: 't-shirt',
    story: 'Gió to quá, thổi bay hết quần áo đang phơi ngoài sân rồi! Bé giúp đội cún tìm lại nhé!',
    rescued: 'Giỏi lắm! Quần áo đã về tủ gọn gàng rồi!',
    words,
    phrases: [
      L('Put on your shoes!', 'Đi giày vào nào!'),
      L('Take off your hat!', 'Bỏ mũ ra nào!'),
      L('I like your dress!', 'Tớ thích váy của bạn!'),
      L('Can you help me, please?', 'Bạn giúp tớ với được không?'),
    ],
    games: ['bubbles', 'basket'],
    quiz: [
      hear('hat', 'hat', 'jeans', 'glasses'),
      hear('dress', 'dress', 'socks', 'shoe'),
      hear('socks', 'socks', 'hat', 'coat'),
      hear('jeans', 'jeans', 'T-shirt', 'glasses'),
      hear("It's a T-shirt.", 'T-shirt', 'shoe', 'dress'),
      hear("It's a shoe.", 'shoe', 'coat', 'jeans'),
      hear("They're glasses.", 'glasses', 'dress', 'hat', 'socks'),
      hear("It's a coat.", 'coat', 'socks', 'shoe', 'glasses'),
      hear('Put on your hat!', 'hat', 'T-shirt', 'dress', 'shoe'),
      hear('Put on your socks!', 'socks', 'jeans', 'T-shirt', 'glasses'),
      hear('Put on your coat!', 'coat', 'hat', 'jeans', 'dress'),
      hear('I like your T-shirt.', 'T-shirt', 'glasses', 'socks', 'hat'),
    ],
  };
}

function transport(): Station {
  const { words, hear } = kit('s1-transport', [
    ['car', 'ô tô', icon('automobile'), "It's a car."],
    ['bus', 'xe buýt', icon('bus'), "It's a bus."],
    ['bike', 'xe đạp', icon('bicycle'), "It's a bike."],
    ['motorbike', 'xe máy', icon('motorcycle'), "It's a motorbike."],
    ['train', 'tàu hỏa', icon('locomotive'), "It's a train."],
    ['plane', 'máy bay', icon('airplane'), "It's a plane."],
    ['boat', 'cái thuyền', icon('sailboat'), "It's a boat."],
    ['helicopter', 'trực thăng', icon('helicopter'), "It's a helicopter."],
  ]);
  return {
    id: 's1-transport', stage: 1, title: 'Cars, trains and planes', titleVi: 'Xe, tàu và máy bay', icon: 'helicopter',
    story: 'Sương mù dày quá, các bạn xe, tàu và máy bay lạc đường hết rồi! Bé cùng đội cún đi tìm các bạn ấy nhé!',
    rescued: 'Tuyệt vời! Sương tan rồi, bạn nào cũng tìm được đường về!',
    words,
    phrases: [
      L("Let's go!", 'Mình đi nào!'),
      L('Stop!', 'Dừng lại!'),
      L('I go to school by bike.', 'Tớ đi học bằng xe đạp.'),
      L('Bye-bye! See you!', 'Tạm biệt! Hẹn gặp lại!'),
    ],
    games: ['runner', 'basket'],
    quiz: [
      hear('car', 'car', 'plane', 'bike'),
      hear('train', 'train', 'boat', 'car'),
      hear('plane', 'plane', 'bus', 'motorbike'),
      hear('boat', 'boat', 'bike', 'helicopter'),
      hear("It's a bus.", 'bus', 'boat', 'train'),
      hear("It's a bike.", 'bike', 'helicopter', 'car'),
      hear("It's a helicopter.", 'helicopter', 'train', 'boat', 'bus'),
      hear("It's a motorbike.", 'motorbike', 'car', 'plane', 'train'),
      hear('I can see a plane.', 'plane', 'car', 'bike', 'boat'),
      hear("Let's go by train!", 'train', 'plane', 'motorbike', 'bike'),
      hear("Let's go by car!", 'car', 'bus', 'boat', 'helicopter'),
      hear('I can ride a bike.', 'bike', 'bus', 'train', 'plane'),
    ],
  };
}

function feelings(): Station {
  const { words, hear } = kit('s1-feelings', [
    ['happy', 'vui', icon('grinning-face'), "I'm happy."],
    ['sad', 'buồn', icon('crying-face'), "I'm sad."],
    ['angry', 'tức giận', icon('angry-face'), "I'm angry."],
    ['scared', 'sợ', icon('face-screaming-in-fear'), "I'm scared."],
    ['sleepy', 'buồn ngủ', icon('sleeping-face'), "I'm sleepy."],
    ['hungry', 'đói bụng', icon('face-savoring-food', 'hamburger'), "I'm hungry."],
    ['hot', 'nóng', icon('hot-face'), "I'm hot."],
    ['cold', 'lạnh', icon('cold-face'), "I'm cold."],
  ]);
  return {
    id: 's1-feelings', stage: 1, title: 'Feelings', titleVi: 'Cảm xúc', icon: 'grinning-face',
    story: 'Một bạn cún nhỏ cứ ngồi khóc mà chẳng ai hiểu vì sao! Bé cùng đội cún tìm hiểu xem bạn ấy thấy thế nào nhé!',
    rescued: 'Tuyệt quá! Bạn cún nhỏ được ôm thật chặt và vui trở lại rồi!',
    words,
    phrases: [
      L('How are you?', 'Bạn có khỏe không?'),
      L("I'm fine, thank you.", 'Tớ khỏe, cảm ơn bạn.'),
      L('Are you OK?', 'Bạn có sao không?'),
      L("Don't be sad.", 'Đừng buồn nhé.'),
      L('Good night!', 'Chúc ngủ ngon!'),
    ],
    games: ['basket', 'bubbles'],
    quiz: [
      hear('happy', 'happy', 'sad', 'cold'),
      hear('sad', 'sad', 'sleepy', 'happy'),
      hear('angry', 'angry', 'hot', 'sleepy'),
      hear('cold', 'cold', 'happy', 'angry'),
      hear("I'm sleepy.", 'sleepy', 'scared', 'hungry'),
      hear("I'm hungry.", 'hungry', 'angry', 'cold'),
      hear("I'm scared.", 'scared', 'happy', 'hot', 'sleepy'),
      hear("I'm hot.", 'hot', 'cold', 'happy', 'sad'),
      hear("I'm angry.", 'angry', 'happy', 'hungry', 'scared'),
      hear("I'm very happy!", 'happy', 'angry', 'scared', 'sleepy'),
      hear("I'm very cold.", 'cold', 'hot', 'sad', 'hungry'),
      hear("I'm very sleepy. Good night!", 'sleepy', 'hungry', 'sad', 'hot'),
    ],
  };
}

export const STAGE1: Station[] = [
  colours(), numbers(), animals(), food(),
  toys(), body(), numbersToTen(), fruit(),
  moreAnimals(), clothes(), transport(), feelings(),
];
