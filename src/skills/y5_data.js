import { rand, pick, shuffle, withDistractors, unitChoices } from './util.js';

// Data handling (KSSR Year 5, topic 8): reading a bar chart.
const SURVEYS = [
  { title: 'Favourite fruit', names: ['durian', 'mango', 'rambutan', 'banana'] },
  { title: 'Favourite drink', names: ['teh tarik', 'Milo', 'sirap', 'kopi'] },
  { title: 'Favourite sport', names: ['football', 'badminton', 'takraw', 'swimming'] },
  { title: 'Favourite pet', names: ['cat', 'fish', 'rabbit', 'bird'] },
];
const INK = '#3d4650';
const BAR = '#5b7cfa';

/**
 * One series, one colour. Grid lines every `step`; values may sit between them on the hardest level.
 * No hover values on purpose: reading the bar is the question. data-v is for screen readers' table and the test.
 */
function barChart(title, names, values, step) {
  const top = Math.ceil(Math.max(...values) / step + 0.5) * step;
  const x0 = 52, x1 = 308, y0 = 196, y1 = 26;
  const Y = v => y0 - (v / top) * (y0 - y1);
  const slot = (x1 - x0) / names.length, bw = slot * 0.56;
  let g = '';
  for (let v = 0; v <= top; v += step) {
    g += `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? '#e3e8ef' : INK}" stroke-width="${v ? 1 : 2}"/>`;
    g += `<text x="${x0 - 8}" y="${Y(v) + 4}" text-anchor="end" font-size="12">${v}</text>`;
  }
  const bars = names.map((n, i) => {
    const x = x0 + i * slot + (slot - bw) / 2, y = Y(values[i]), r = 4;
    // Rounded top, square foot on the baseline.
    return `<path data-name="${n}" data-v="${values[i]}" fill="${BAR}" d="M${x},${y0} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${y0} Z"/>`
      + `<text x="${x + bw / 2}" y="${y0 + 18}" text-anchor="middle" font-size="12">${n}</text>`;
  }).join('');
  const aria = `Bar chart, ${title}: ${names.map((n, i) => `${n} ${values[i]}`).join(', ')}`;
  return `<svg class="figure chart" viewBox="0 0 320 240" role="img" aria-label="${aria}"><g fill="${INK}" font-weight="700">`
    + `<text x="${(x0 + x1) / 2}" y="14" text-anchor="middle" font-size="14" font-weight="800">${title}</text>`
    + `<text transform="translate(12 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle" font-size="11">Number of children</text>`
    + `${g}${bars}</g></svg>`;
}

/** 4 different values on the chart's scale. */
const valuesFor = (step, most, between = false) => shuffle(Array.from({ length: most }, (_, i) => (i + 1) * (between ? step / 2 : step))).slice(0, 4);

const nameChoices = (ans, names) => withDistractors({ html: ans, value: ans }, names.map(n => ({ html: n, value: n })), 4, x => x.value);

export default {
  id: 'y5_data',
  mode: 'y5',
  name: 'Chart Detective',
  topic: 'Bar charts',
  icon: 'chart-bar',
  hue: 225,
  gameType: 'choice',
  generate(level) {
    const s = pick(SURVEYS);
    // Levels 7 to 10 ask the level 3 to 6 questions again, on bigger scales (steps of 4, 10 and 20)
    // where some bars stop halfway between the lines.
    const kind = level > 6 ? { 7: 3, 8: 4, 9: 5, 10: 6 }[level] : level;
    const step = [1, 2, 5, pick([2, 5]), 10, 2, 10, 4, 20, 20][level - 1]; // even steps, so halfway is a whole number
    const v = valuesFor(step, level === 1 ? 8 : 9, level >= 6);
    const names = s.names;
    const val = Object.fromEntries(names.map((n, i) => [n, v[i]]));
    const visual = barChart(s.title, names, v, step);
    const [a, b] = shuffle(names);
    const howMany = n => `the bar for ${n} reaches ${val[n]}`;

    if (kind === 1 || (kind === 2 && Math.random() < 0.5)) {
      return {
        prompt: `How many children chose ${a}?`,
        visual,
        answer: val[a],
        choices: unitChoices(val[a], [val[a] + step, val[a] - step, val[b], val[a] + 1, val[a] + 2 * step, val[a] - 2 * step], ['child', 'children']),
        explanation: `Go to the top of the ${a} bar and across to the numbers: ${howMany(a)}.`,
      };
    }
    if (kind === 2) {
      const best = names.reduce((x, y) => (val[y] > val[x] ? y : x));
      return {
        prompt: 'Which was the most popular?',
        visual,
        answer: best,
        choices: nameChoices(best, names),
        explanation: `The tallest bar is ${best}, with ${val[best]} children.`,
      };
    }
    if (kind === 3) {
      const [hi, lo] = val[a] > val[b] ? [a, b] : [b, a];
      const ans = val[hi] - val[lo];
      return {
        prompt: `How many more children chose ${hi} than ${lo}?`,
        visual,
        answer: ans,
        choices: unitChoices(ans, [val[hi] + val[lo], val[hi], ans + step, ans - step], ['child', 'children']),
        explanation: `${hi} has ${val[hi]} and ${lo} has ${val[lo]}. ${val[hi]} − ${val[lo]} = ${ans} more.`,
      };
    }
    if (kind === 4) {
      const ans = v.reduce((x, y) => x + y, 0);
      return {
        prompt: 'How many children were asked altogether?',
        visual,
        answer: ans,
        choices: unitChoices(ans, [ans - v[0], ans + step, ans - step, Math.max(...v) * 4], ['child', 'children']),
        explanation: `Add all 4 bars: ${v.join(' + ')} = ${ans} children.`,
      };
    }
    if (kind === 5) {
      const most = names.reduce((x, y) => (val[y] > val[x] ? y : x));
      const least = names.reduce((x, y) => (val[y] < val[x] ? y : x));
      const ans = val[most] - val[least];
      return {
        prompt: 'What is the difference between the most popular and the least popular?',
        visual,
        answer: ans,
        choices: unitChoices(ans, [val[most], val[most] + val[least], ans + step, ans - step], ['child', 'children']),
        explanation: `The most popular is ${most} (${val[most]}) and the least popular is ${least} (${val[least]}). ${val[most]} − ${val[least]} = ${ans}.`,
      };
    }
    // Level 6 (and 10): some bars stop halfway between the lines.
    const ans = val[a] + val[b];
    return {
      prompt: `How many children chose ${a} or ${b}?`,
      visual,
      answer: ans,
      choices: unitChoices(ans, [ans + 1, ans - 1, ans + step, Math.abs(val[a] - val[b])], ['child', 'children']),
      explanation: `${howMany(a)} and ${howMany(b)}. A bar between two lines is halfway: ${val[a]} + ${val[b]} = ${ans}.`,
    };
  },
};
