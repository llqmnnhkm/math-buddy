import { rand, pick, shuffle, withDistractors } from './util.js';
import { shapeSvg } from './pre_shapes.js';

// Patterns for age 5: what comes next on the train? Shapes first, then counting patterns.
const COLOR = { red: '#ff6b6b', blue: '#4d96ff', green: '#6bcb77', yellow: '#ffb703', purple: '#c77dff' };
const SHAPES = ['circle', 'square', 'triangle', 'star'];

/** n different things, each a shape in a colour: "red circle". */
function things(n) {
  const shapes = shuffle(SHAPES), colors = shuffle(Object.keys(COLOR));
  return Array.from({ length: n }, (_, i) => ({ id: `${colors[i]} ${shapes[i]}`, html: shapeSvg(shapes[i], COLOR[colors[i]]) }));
}

/** The train: one car per item; null is the "?" car. data-item lets the test read the pattern. */
const train = cars => `<div class="train" role="img" aria-label="Train: ${cars.map(c => (c ? c.id : 'question mark')).join(', ')}">${
  cars.map(c => `<span class="car${c ? '' : ' ask'}" data-item="${c ? c.id : '?'}">${c ? c.html : '?'}</span>`).join('')}</div>`;

const choicesOf = (ans, list) => withDistractors({ html: ans.html, value: ans.id }, list.map(t => ({ html: t.html, value: t.id })), 4, x => x.value);
const say = list => list.map(t => t.id).join(', ');

export default {
  id: 'pre_pattern',
  mode: 'pre',
  name: 'Pattern Train',
  topic: 'Patterns',
  icon: 'train',
  hue: 100,
  gameType: 'choice',
  generate(level) {
    if (level === 6 || level === 9) {
      // Counting patterns: on in 1s, 2s, 5s or 10s. Level 9 counts back down instead.
      const step = pick([1, 2, 5, 10]) * (level === 9 ? -1 : 1);
      const s = Math.abs(step);
      const start = level === 9
        ? (s === 1 ? rand(6, 20) : s * rand(4, 9))
        : (s === 1 ? rand(1, 15) : s * rand(0, 3));
      const nums = Array.from({ length: 4 }, (_, i) => start + i * step);
      const ans = start + 4 * step;
      const car = v => ({ id: String(v), html: `<b>${v}</b>` });
      return {
        prompt: 'What number comes next?',
        visual: train([...nums.map(car), null]),
        answer: ans,
        choices: withDistractors(ans, [nums[3] + Math.sign(step), ans + step, ans - 1, ans + 1].filter(v => v >= 0), 3),
        choiceClass: 'big',
        explanation: `Count ${step > 0 ? 'on' : 'back'} in ${s === 1 ? 'ones' : `${s}s`}: ${nums.join(', ')}, ${ans}!`,
      };
    }
    // The repeating part: AB, AAB or ABB, then ABC. Level 7: ABC with one missing in the middle,
    // level 8: AABB, level 10: ABCB with one missing in the middle.
    const unit = { 1: [0, 1], 2: [0, 1], 3: pick([[0, 0, 1], [0, 1, 1]]), 4: [0, 1, 2], 5: pick([[0, 1], [0, 1, 2]]), 7: [0, 1, 2], 8: [0, 0, 1, 1], 10: [0, 1, 2, 1] }[level];
    const kinds = Math.max(...unit) + 1;
    const t = things(kinds + 1); // one extra, as a wrong choice
    const show = { 1: 4, 2: 5, 3: 6, 4: 6, 5: 7, 7: 7, 8: 8, 10: 8 }[level];
    const seq = Array.from({ length: show + 1 }, (_, i) => t[unit[i % unit.length]]);
    const middle = level === 5 || level === 7 || level === 10; // hide a car in the middle
    const hole = middle ? rand(1, Math.min(3, show - 1)) : show;
    const ans = seq[hole];
    const cars = seq.slice(0, middle ? show : show + 1).map((c, i) => (i === hole ? null : c));
    const opts = shuffle(t).slice(0, 3);
    if (!opts.includes(ans)) opts[0] = ans;
    return {
      prompt: middle ? 'Which one is missing?' : 'What comes next?',
      visual: train(cars),
      answer: ans.id,
      choices: choicesOf(ans, opts),
      choiceClass: 'shapes',
      explanation: `The pattern goes ${say(unit.map(k => t[k]))}, then again. So it is the ${ans.id}!`,
    };
  },
};
