import { pick, shuffle } from './util.js';
import { SUBJECT, bankPicker, bankQuestion, sortBoard, sortQuestion, picChoice, cap } from './sci_util.js';
import { picLabel } from '../sciart.js';

// Alive or Not? Sort living things from things that are not alive, then what living things need.
// Easy animals and toys first; from level 7 the tricky ones: things that move or grow but are not alive
// (robot, cloud, fire, kite) and living things that do not look alive (seedling, mushroom, grass).
const GROUPS = [
  { id: 'living', label: 'Living', icon: 'heartbeat' },
  { id: 'not', label: 'Not living', icon: 'cube' },
];
const alive = (id, lv, why) => ({ id, bin: 'living', lv, why: why || `${cap(aOrThe(id))} is living. It needs food, water and air, and it grows.` });
const notAlive = (id, lv, why) => ({ id, bin: 'not', lv, why: why || `${cap(aOrThe(id))} is not living. It does not eat, breathe or grow.` });
const aOrThe = id => `a ${picLabel(id)}`;

export const THINGS = [
  alive('cat', 1), alive('dog', 1), alive('bird', 1), alive('fish', 1), alive('flower', 1, 'A flower is a plant. Plants are living. They need water and sunlight to grow.'), alive('tree', 1, 'A tree is a plant. It is living and grows bigger every year.'),
  alive('rabbit', 2), alive('frog', 2),
  notAlive('ball', 1), notAlive('car', 1, 'A toy car is not living. It does not eat, breathe or grow.'), notAlive('rock', 1), notAlive('chair', 1), notAlive('cup', 1), notAlive('book', 2),
  alive('butterfly', 4), alive('child', 4, 'A child is living. You eat, breathe, drink and grow, just like other living things!'), alive('bee', 4), alive('hen', 4), alive('snail', 5), alive('cow', 5),
  notAlive('teddy', 4, 'A teddy bear looks like an animal, but it is a toy. It does not eat or grow.'), notAlive('pencil', 4), notAlive('block', 4), notAlive('umbrella', 5),
  notAlive('robot', 7, 'A robot can move, but it does not eat, breathe or grow. It is not living.'),
  notAlive('cloud', 7, 'Clouds move across the sky, but they do not eat, breathe or grow. They are not living.'),
  notAlive('fire', 8, 'Fire can get bigger, but it does not eat, breathe or have babies. It is not living.'),
  notAlive('kite', 7, 'A kite flies in the wind, but the wind moves it. It is not living.'),
  notAlive('rubberduck', 7, 'It looks like a duck, but it is a toy made of rubber. It is not living.'),
  notAlive('sun', 9, 'The sun is very bright and hot, but it does not eat, breathe or grow. It is not living.'),
  notAlive('water', 9, 'Water moves and flows, but it does not eat, breathe or grow. Living things need water, but water is not living.'),
  alive('seedling', 7, 'A seedling is a baby plant. It grows bigger, so it is living.'),
  alive('mushroom', 8, 'A mushroom grows out of the ground, so it is living.'),
  alive('grass', 7, 'Grass is a plant. It grows, so it is living.'),
  alive('worm', 8, 'A worm is a small animal. It eats, breathes and grows, so it is living.'),
  alive('plant', 6, 'A plant in a pot is living. It needs water, air and sunlight to grow.'),
];

// What living things need, and how they grow (from level 3).
const NEEDS = [
  { lv: 3, q: 'What does a plant need to grow?', a: 'water', w: ['teddy', 'car', 'ball'], pics: true, pic: 'plant', why: 'Plants need water, air and sunlight to grow.' },
  { lv: 3, q: 'Which plant did not get any water?', a: 'wiltedplant', w: ['plant', 'tree'], pics: true, why: 'Without water a plant dries up and droops. Living things need water.' },
  { lv: 4, q: 'A chick grows up. What does it become?', a: 'hen', w: ['duck', 'owl', 'bird'], pics: true, pic: 'chick', why: 'A chick grows up into a hen. Living things grow.' },
  { lv: 4, q: 'A seed grows into a…', a: 'plant', w: ['rock', 'ball', 'cup'], pics: true, pic: 'seedling', why: 'A seed grows into a plant. Living things grow and change.' },
  { lv: 5, q: 'What do all living things need?', a: 'Food, water and air', w: ['Toys and games', 'A big house', 'Shoes and socks'], why: 'Every living thing needs food, water and air to stay alive.' },
  { lv: 5, q: 'Living things grow. What do you need to grow big and strong?', a: 'Food and water', w: ['A new toy', 'A pencil', 'A television'], why: 'You need food, water and air to grow, like all living things.' },
  { lv: 6, q: 'Which one breathes air?', a: 'cat', w: ['robot', 'teddy', 'car'], pics: true, why: 'A cat is living, so it breathes air. Robots, toys and cars do not breathe.' },
  { lv: 6, q: 'Which one will grow bigger?', a: 'seedling', w: ['rock', 'block', 'ball'], pics: true, why: 'A seedling is a baby plant. It will grow bigger. Rocks and toys do not grow.' },
  { lv: 8, q: 'Living things can have babies. Which one can have babies?', a: 'hen', w: ['robot', 'rubberduck', 'teddy'], pics: true, why: 'A hen lays eggs and chicks hatch out. Toys and robots cannot have babies.' },
  { lv: 9, q: 'A robot moves. Why is it NOT living?', a: 'It does not eat, breathe or grow', w: ['It is too small', 'It is not green', 'It can talk'], pic: 'robot', why: 'Moving is not enough. Living things eat, breathe, grow and have babies. A robot does none of these.' },
  { lv: 10, q: 'Fire gets bigger. Is it living?', a: 'No, it does not breathe, eat or have babies', w: ['Yes, because it grows', 'Yes, because it is hot'], pic: 'fire', why: 'Fire can spread, but it does not eat, breathe, grow up or have babies, so it is not living.' },
];
const needs = bankPicker(NEEDS);

export default {
  id: 'pre_sci_living',
  mode: 'pre',
  subject: SUBJECT,
  name: 'Alive or Not?',
  topic: 'Living things',
  icon: 'plant',
  hue: 120,
  gameType: 'sort',
  board(level) {
    return sortBoard({
      prompt: 'Put each one in the right group: living or not living?',
      groups: GROUPS,
      things: THINGS,
      level,
      count: level <= 2 ? 4 : level <= 4 ? 5 : 6,
    });
  },
  generate(level) {
    if (level >= 3 && Math.random() < 0.45) return bankQuestion(needs(level), 3);
    const pool = THINGS.filter(t => t.lv <= level);
    if (Math.random() < 0.5) {
      return sortQuestion({ thing: pick(pool), groups: GROUPS, ask: label => `Is the ${label} living or not living?` });
    }
    // Which one is living (or not living)? One odd one out among three pictures.
    const flip = level >= 3 && Math.random() < 0.5;
    const want = flip ? 'not' : 'living';
    const right = pick(pool.filter(t => t.bin === want));
    const others = shuffle(pool.filter(t => t.bin !== want)).slice(0, 2);
    return {
      prompt: flip ? 'Which one is NOT living?' : 'Which one is living?',
      answer: right.id,
      choices: shuffle([right, ...others]).map(t => picChoice(t.id)),
      choiceClass: 'pics',
      explanation: right.why,
    };
  },
};
