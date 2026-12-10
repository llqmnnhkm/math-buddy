import { rand, shuffle } from './util.js';

export default {
  id: 'pre_balloon',
  mode: 'pre',
  name: 'Pop the Balloon',
  topic: 'Numbers',
  icon: 'balloon',
  hue: 330,
  gameType: 'balloon',
  generate(level) {
    // Levels 7 to 10 read bigger numbers: up to 100 with tricky look-alikes, then 3 digit numbers.
    const max = [5, 10, 20, 30, 50, 100, 100, 200, 500, 999][level - 1];
    const min = level >= 8 ? 101 : level >= 5 ? 11 : 1;
    const count = level === 1 ? 4 : 5;
    const target = rand(min, max);
    const nums = new Set([target]);
    // From level 5 the other balloons look alike: digits swapped (47, 74), or one or ten away.
    if (level >= 5) {
      const alike = [+[...String(target)].reverse().join(''), target + 1, target - 1, target + 10, target - 10, target + 100, target - 100];
      for (const n of shuffle(alike)) if (n >= min && n <= max && nums.size < count) nums.add(n);
    }
    while (nums.size < count) nums.add(rand(min, max));
    return {
      prompt: `Pop the number <b>${target}</b>!`,
      speak: `Pop the number ${target}!`,
      answer: target,
      numbers: shuffle([...nums]),
      explanation: `Look for the balloon that says <b>${target}</b>.`,
    };
  },
};
