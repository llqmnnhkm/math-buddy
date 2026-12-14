import { rand, pick, shuffle, numChoices } from './util.js';
import { ITEMS, itemRows } from '../art.js';

// Feed the Monster: drag (or tap) the right number of snacks into Munchy's mouth, then tap Done.
// Levels 1 to 3 show a tummy ten frame and count out loud; level 4 the child counts alone;
// level 5 counts on from what Munchy already ate; level 6 feeds two kinds of snack.
// Levels 7 to 10 are harder versions of these (see below LEVELS).
const FOODS = ['cookie', 'apple', 'fish'];
const word = (id, n) => (n === 1 ? { cookie: 'cookie', apple: 'apple', fish: 'fish' }[id] : ITEMS[id].word);

const LEVELS = [
  { max: 3, extra: 2, tummy: true, count: true },
  { max: 5, extra: 2, tummy: true, count: true },
  { max: 10, extra: 2, tummy: true, count: true },
  { max: 10, extra: 3, tummy: false, count: false },
];
// Level 7: up to 15 snacks, counted alone. Level 8: counting on to 15. Level 9: two snacks, more of each.
// Level 10: three kinds of snack at once.

export default {
  id: 'pre_feed',
  mode: 'pre',
  name: 'Feed the Monster',
  topic: 'Counting out',
  icon: 'cookie',
  hue: 265,
  gameType: 'feed',
  // The top level fields are a tap-the-number version of the same idea, used by boss battles
  // and Practise my mistakes. The feed game itself reads q.feed.
  generate(level) {
    if (level === 10) {
      const [a, b, c] = shuffle(FOODS);
      const na = rand(2, 4), nb = rand(2, 4), nc = rand(2, 4);
      const plate = shuffle([...Array(na + 1).fill(a), ...Array(nb + 1).fill(b), ...Array(nc + 1).fill(c)]);
      return {
        prompt: `Munchy ate ${na} ${word(a, na)}, ${nb} ${word(b, nb)} and ${nc} ${word(c, nc)}. How many snacks altogether?`,
        visual: `<div class="sum-row"><div class="group">${itemRows(a, na)}</div><div class="op">+</div><div class="group">${itemRows(b, nb)}</div><div class="op">+</div><div class="group">${itemRows(c, nc)}</div></div>`,
        answer: na + nb + nc,
        choices: numChoices(na + nb + nc, 3, 2, 3),
        choiceClass: 'big',
        explanation: `${na} and ${nb} make ${na + nb}, and ${nc} more makes ${na + nb + nc}.`,
        feed: {
          prompt: `Feed Munchy <b>${na}</b> ${word(a, na)}, <b>${nb}</b> ${word(b, nb)} and <b>${nc}</b> ${word(c, nc)}!`,
          speak: `Feed Munchy ${na} ${word(a, na)}, ${nb} ${word(b, nb)} and ${nc} ${word(c, nc)}!`,
          targets: { [a]: na, [b]: nb, [c]: nc },
          plate, already: 0, tummy: false, count: false,
          anim: { kind: 'count', groups: [{ item: a, n: na }, { item: b, n: nb }, { item: c, n: nc }] },
          explanation: `One snack at a time: count the ${word(a, 2)} to ${na}, the ${word(b, 2)} to ${nb}, then the ${word(c, 2)} to ${nc}.`,
        },
      };
    }
    if (level === 6 || level === 9) {
      const [a, b] = shuffle(FOODS).slice(0, 2);
      const na = level === 9 ? rand(4, 8) : rand(1, 5), nb = level === 9 ? rand(4, 8) : rand(1, 5);
      const plate = shuffle([...Array(na + 2).fill(a), ...Array(nb + 2).fill(b)]);
      return {
        prompt: `Munchy ate ${na} ${word(a, na)} and ${nb} ${word(b, nb)}. How many snacks altogether?`,
        visual: `<div class="sum-row"><div class="group">${itemRows(a, na)}</div><div class="op">+</div><div class="group">${itemRows(b, nb)}</div></div>`,
        answer: na + nb,
        choices: numChoices(na + nb, 3, 2, 2),
        choiceClass: 'big',
        explanation: `${na} and ${nb} make ${na + nb}.`,
        feed: {
          prompt: `Feed Munchy <b>${na}</b> ${word(a, na)} and <b>${nb}</b> ${word(b, nb)}!`,
          speak: `Feed Munchy ${na} ${word(a, na)} and ${nb} ${word(b, nb)}!`,
          targets: { [a]: na, [b]: nb },
          plate, already: 0, tummy: false, count: false,
          anim: { kind: 'count', groups: [{ item: a, n: na }, { item: b, n: nb }] },
          explanation: `Feed the ${word(a, 2)} first: count to ${na}. Then the ${word(b, 2)}: count to ${nb}. Tap Take one back to fix a mistake.`,
        },
      };
    }

    const food = pick(FOODS);
    if (level === 5 || level === 8) {
      // Counting on: Munchy already ate some, feed him up to the total (to 15 on level 8).
      const already = level === 8 ? rand(5, 10) : rand(1, 5);
      const total = rand(already + 2, level === 8 ? 15 : 10);
      const more = total - already;
      return {
        prompt: `Munchy ate ${already}. He wants ${total}. How many more ${word(food, 2)}?`,
        visual: itemRows(food, already),
        answer: more,
        choices: numChoices(more, 3, 2, 1),
        choiceClass: 'big',
        explanation: `Count on from ${already}: ${Array.from({ length: more }, (_, i) => already + i + 1).join(', ')}. That is ${more} more.`,
        feed: {
          prompt: `Munchy already ate <b>${already}</b>. Feed him until he has <b>${total}</b>!`,
          speak: `Munchy already ate ${already}. Feed him until he has ${total}!`,
          targets: { [food]: more },
          plate: Array(more + 3).fill(food), already, tummy: true, count: true,
          anim: { kind: 'count', groups: [{ item: food, n: more }], from: already },
          explanation: `He has ${already}. Count on as you feed him: ${Array.from({ length: more }, (_, i) => already + i + 1).join(', ')}. Stop at ${total}!`,
        },
      };
    }

    const cfg = level === 7 ? { max: 15, extra: 3, tummy: false, count: false, min: 8 } : LEVELS[level - 1];
    const n = rand(cfg.min ?? 1, cfg.max);
    return {
      prompt: `Munchy wants this many ${word(food, 2)}. How many is it?`,
      visual: itemRows(food, n),
      answer: n,
      choices: numChoices(n, 3, 2, 1),
      choiceClass: 'big',
      explanation: `Count them: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}. That is ${n}.`,
      feed: {
        prompt: `Feed Munchy <b>${n}</b> ${word(food, n)}!`,
        speak: `Feed Munchy ${n} ${word(food, n)}!`,
        targets: { [food]: n },
        plate: Array(Math.min(n + cfg.extra, 18)).fill(food),
        already: 0, tummy: cfg.tummy, count: cfg.count,
        anim: { kind: 'count', groups: [{ item: food, n }] },
        explanation: `Count out loud as you feed him: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}. Stop at ${n}!`,
      },
    };
  },
};
