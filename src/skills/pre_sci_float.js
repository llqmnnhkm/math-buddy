import { pick, shuffle } from './util.js';
import { SUBJECT, sortBoard, sortQuestion, picChoice, bankPicker, bankQuestion } from './sci_util.js';

// Float or Sink? Light, airy things float; heavy, solid things sink. From level 7 the surprises:
// an apple and a wooden block float, a tiny paper clip and a small marble sink.
const GROUPS = [
  { id: 'float', label: 'Floats', icon: 'waves' },
  { id: 'sink', label: 'Sinks', icon: 'anchor' },
];
const F = (id, lv, why) => ({ id, bin: 'float', lv, why });
const S = (id, lv, why) => ({ id, bin: 'sink', lv, why });

export const THINGS = [
  F('rubberduck', 1, 'A rubber duck is full of air, so it floats.'),
  F('leaf', 1, 'A leaf is very light, so it floats on top of the water.'),
  F('ball', 1, 'A ball is full of air, so it floats.'),
  F('feather', 2, 'A feather is very light, so it floats.'),
  F('boat', 2, 'A paper boat is light and flat, so it floats, until it gets soggy!'),
  F('bottle', 3, 'An empty bottle is full of air, so it floats.'),
  F('sponge', 4, 'A sponge has lots of tiny holes full of air, so it floats.'),
  F('cork', 4, 'Cork is very light for its size, so it floats.'),
  F('stick', 5, 'Wood is lighter than water, so a wooden stick floats.'),
  F('apple', 7, 'Surprise! An apple has air inside it, so it floats.'),
  F('block', 7, 'Even a big wooden block floats, because wood is lighter than water.'),
  S('stone', 1, 'A stone is heavy for its size, so it sinks.'),
  S('coin', 1, 'A coin is small but heavy metal, so it sinks.'),
  S('key', 2, 'A key is made of heavy metal, so it sinks.'),
  S('spoon', 3, 'A metal spoon is heavy for its size, so it sinks.'),
  S('rock', 3, 'A rock is heavy, so it sinks to the bottom.'),
  S('scissors', 5, 'Metal scissors are heavy, so they sink.'),
  S('nail', 5, 'An iron nail is small but heavy, so it sinks.'),
  S('paperclip', 7, 'A paper clip is tiny, but it is made of metal, so it sinks.'),
  S('marble', 7, 'A glass marble is small but solid and heavy for its size, so it sinks.'),
];

const FACTS = [
  { lv: 6, q: 'You fill the empty bottle with water. What happens now?', a: 'It sinks', w: ['It floats higher', 'It flies away'], pic: 'bottle', why: 'An empty bottle floats because it is full of air. Fill it with water and it gets heavy, so it sinks.' },
  { lv: 8, q: 'Which one would float?', a: 'cork', w: ['coin', 'key', 'nail'], pics: true, why: 'Cork is very light for its size, so it floats. Metal things like coins and keys sink.' },
  { lv: 8, q: 'Which one would sink?', a: 'marble', w: ['feather', 'leaf', 'sponge'], pics: true, why: 'A glass marble is small but heavy for its size, so it sinks.' },
  { lv: 9, q: 'A big wooden block and a tiny paper clip go in the water. Which one sinks?', a: 'paperclip', w: ['block'], pics: true, why: 'Big does not always mean sink! Wood floats, but the tiny metal paper clip sinks.' },
  { lv: 10, q: 'Why does an apple float?', a: 'It has air inside it', w: ['It is red', 'It is round', 'It is sweet'], pic: 'apple', why: 'An apple has lots of air inside, which makes it light for its size, so it floats.' },
];
const facts = bankPicker(FACTS);

export default {
  id: 'pre_sci_float',
  mode: 'pre',
  subject: SUBJECT,
  name: 'Float or Sink?',
  topic: 'Floating and sinking',
  icon: 'waves',
  hue: 200,
  gameType: 'sort',
  board(level) {
    return sortBoard({
      prompt: 'Drop each one in the water. Does it float or sink?',
      groups: GROUPS,
      things: THINGS,
      level,
      count: level <= 2 ? 4 : level <= 5 ? 5 : 6,
      style: 'water',
    });
  },
  generate(level) {
    if (level >= 6 && Math.random() < 0.35) return bankQuestion(facts(level), 3);
    const pool = THINGS.filter(t => t.lv <= level);
    if (Math.random() < 0.55) return sortQuestion({ thing: pick(pool), groups: GROUPS, ask: label => `Will the ${label} float or sink?` });
    const want = pick(['float', 'sink']);
    const right = pick(pool.filter(t => t.bin === want));
    const others = shuffle(pool.filter(t => t.bin !== want)).slice(0, 2);
    return {
      prompt: want === 'float' ? 'Which one will float?' : 'Which one will sink?',
      answer: right.id,
      choices: shuffle([right, ...others]).map(t => picChoice(t.id)),
      choiceClass: 'pics',
      explanation: right.why,
    };
  },
};
