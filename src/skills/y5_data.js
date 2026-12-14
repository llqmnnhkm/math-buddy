import { rand, pick, shuffle, withDistractors, unitChoices } from './util.js';

// Data handling (KSSR Year 5, topic 8): bar charts (revision from Year 4), pie charts,
// and mode, median, mean and range of ungrouped data.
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

/* ---------- Pie charts (KSSR Year 5, 8.1) ---------- */

const PIE_COLORS = ['#5b7cfa', '#ffb703', '#2fb36d', '#ff7a59'];
// Four percentages, multiples of 5, all different, adding up to 100.
function piePercents() {
  for (;;) {
    const a = rand(2, 9) * 5, b = rand(2, 8) * 5, c = rand(1, 6) * 5;
    const d = 100 - a - b - c;
    const all = [a, b, c, d];
    if (d >= 5 && new Set(all).size === 4) return shuffle(all);
  }
}
/** A pie chart. hide: index of a slice whose percentage is shown as "?". */
function pieChart(title, names, pcts, hide = -1) {
  const cx = 112, cy = 122, r = 78;
  let a0 = -Math.PI / 2, g = '', labels = '';
  pcts.forEach((p, i) => {
    const a1 = a0 + (p / 100) * 2 * Math.PI;
    const big = p > 50 ? 1 : 0;
    g += `<path data-name="${names[i]}" data-pct="${hide === i ? '?' : p}" d="M${cx},${cy} L${(cx + r * Math.cos(a0)).toFixed(1)},${(cy + r * Math.sin(a0)).toFixed(1)} A${r},${r} 0 ${big} 1 ${(cx + r * Math.cos(a1)).toFixed(1)},${(cy + r * Math.sin(a1)).toFixed(1)} Z" fill="${PIE_COLORS[i]}" stroke="#fff" stroke-width="2"/>`;
    // Small slices get their label just outside the pie, so labels never overlap.
    const mid = (a0 + a1) / 2, out = p <= 10, lr = out ? r + 16 : r * 0.62;
    labels += `<text x="${(cx + lr * Math.cos(mid)).toFixed(1)}" y="${(cy + lr * Math.sin(mid) + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="900" fill="${out ? INK : '#fff'}">${hide === i ? '?' : `${p}%`}</text>`;
    a0 = a1;
  });
  const key = names.map((n, i) => `<rect x="222" y="${60 + i * 28}" width="16" height="16" rx="3" fill="${PIE_COLORS[i]}"/><text x="244" y="${73 + i * 28}" font-size="13" font-weight="700" fill="${INK}">${n}</text>`).join('');
  const aria = `Pie chart, ${title}: ${names.map((n, i) => `${n} ${hide === i ? 'unknown' : `${pcts[i]} percent`}`).join(', ')}`;
  return `<svg class="figure chart" viewBox="0 0 330 230" role="img" aria-label="${aria}"><text x="165" y="18" text-anchor="middle" font-size="14" font-weight="800" fill="${INK}">${title}</text>${g}${labels}${key}</svg>`;
}
const pctOpt = v => ({ html: `${v}%`, value: v });

function pieQuestion(level, s) {
  const names = s.names, pcts = piePercents();
  const anim = { kind: 'pie', names, pcts };
  const pct = Object.fromEntries(names.map((n, i) => [n, pcts[i]]));
  const [a] = shuffle(names);
  const kind = level <= 4 ? pick(['most', 'missing']) : level <= 6 ? pick(['missing', 'count']) : pick(['count', 'total', 'missing']);
  if (kind === 'most') {
    const top = names.find(n => pct[n] === Math.max(...pcts));
    return { prompt: 'Which was the most popular?', anim, visual: pieChart(s.title, names, pcts), answer: top, choices: names.map(n => ({ html: n, value: n })), choiceClass: 'words two', explanation: `${top} has the biggest slice: ${pct[top]}%.` };
  }
  if (kind === 'missing') {
    const i = names.indexOf(a);
    const others = pcts.filter((_, k) => k !== i);
    return {
      prompt: `What percentage of the children chose ${a}?`,
      anim, visual: pieChart(s.title, names, pcts, i),
      answer: pct[a],
      choices: withDistractors(pctOpt(pct[a]), shuffle([pct[a] + 5, pct[a] - 5, pct[a] + 10, 100 - pct[a], others[0]]).filter(v => v > 0 && v < 100).map(pctOpt), 4, x => String(x.value)),
      choiceClass: 'big',
      explanation: `The whole pie is 100%. ${others.join('% + ')}% = ${100 - pct[a]}%, so ${a} is 100% − ${100 - pct[a]}% = ${pct[a]}%.`,
    };
  }
  if (kind === 'count') {
    const total = pick(level >= 9 ? [400, 500, 600, 800, 1000, 1200] : [20, 40, 60, 80, 100, 200]);
    const n = (pct[a] * total) / 100;
    return {
      prompt: `${total} children were asked. How many chose ${a}?`,
      anim, visual: pieChart(s.title, names, pcts),
      answer: n,
      choices: unitChoices(n, [pct[a], n * 2, total - n, n + 5, Math.round(n / 2)], ['child', 'children']),
      explanation: `${pct[a]}% of ${total} = ${pct[a]} ÷ 100 × ${total} = ${n} children.`,
    };
  }
  // total: the number of children from one slice
  const total2 = pick([100, 200, 400, 500, 1000]);
  const n = (pct[a] * total2) / 100;
  if (n === 100) return pieQuestion(level, s);
  return {
    prompt: `${n} children chose ${a}. How many children were asked altogether?`,
    anim, visual: pieChart(s.title, names, pcts),
    answer: total2,
    choices: unitChoices(total2, [n * 2, total2 / 2, n + 100, total2 + n, 100, 1000], ['child', 'children']),
    explanation: `${pct[a]}% is ${n} children, so 1% is ${n} ÷ ${pct[a]} = ${n / pct[a]}. 100% is ${n / pct[a]} × 100 = ${total2} children.`,
  };
}

/* ---------- Mode, median, mean and range (KSSR Year 5, 8.2) ---------- */

const SETS = [
  { what: 'Goals scored in each match', unit: '' },
  { what: 'Books read by each pupil this month', unit: '' },
  { what: 'Marks in a spelling test', unit: '' },
  { what: 'Durians sold each day', unit: '' },
];
const listBox = (what, vals) => `<div class="data-list" data-list="${vals.join(',')}"><b>${what}</b><span>${vals.map(v => `<i>${v}</i>`).join('')}</span></div>`;

function averageQuestion(level) {
  const set = pick(SETS);
  const kind = level <= 5 ? pick(['range', 'mode']) : level === 6 ? pick(['median', 'range', 'mode']) : pick(['mean', 'median', 'mode', 'range', level >= 8 ? 'mean' : 'median']);
  const big = level >= 9;
  const lo = big ? 10 : 1, hi = big ? 99 : 20;
  let vals, ans, why, anim = null;
  if (kind === 'mode') {
    for (;;) {
      const n = rand(6, big ? 9 : 7);
      const m = rand(lo, hi);
      vals = [m, m, m, ...Array.from({ length: n - 3 }, () => rand(lo, hi))];
      const counts = {};
      vals.forEach(v => { counts[v] = (counts[v] || 0) + 1; });
      const top = Math.max(...Object.values(counts));
      if (Object.values(counts).filter(c => c === top).length === 1 && counts[m] === top) break;
    }
    vals = shuffle(vals);
    ans = Number(Object.entries(vals.reduce((c, v) => ({ ...c, [v]: (c[v] || 0) + 1 }), {})).sort((x, y) => y[1] - x[1])[0][0]);
    why = `The mode is the value that appears most often. ${ans} appears ${vals.filter(v => v === ans).length} times.`;
  } else if (kind === 'range') {
    vals = Array.from({ length: rand(5, 8) }, () => rand(lo, hi));
    if (new Set(vals).size < 3) return averageQuestion(level);
    ans = Math.max(...vals) - Math.min(...vals);
    why = `Range = biggest − smallest = ${Math.max(...vals)} − ${Math.min(...vals)} = ${ans}.`;
  } else if (kind === 'median') {
    const even = level >= 8 && Math.random() < 0.5;
    for (;;) {
      vals = Array.from({ length: even ? rand(3, 4) * 2 : rand(2, 4) * 2 + 1 }, () => rand(lo, hi));
      const sorted = [...vals].sort((x, y) => x - y);
      const k = sorted.length;
      ans = even ? (sorted[k / 2 - 1] + sorted[k / 2]) / 2 : sorted[(k - 1) / 2];
      if (Number.isInteger(ans)) { why = `Put them in order: ${sorted.join(', ')}. ${even ? `The middle two are ${sorted[k / 2 - 1]} and ${sorted[k / 2]}, so the median is halfway: ${ans}.` : `The middle one is ${ans}.`}`; break; }
    }
  } else {
    const n = rand(4, big ? 8 : 6);
    for (;;) {
      vals = Array.from({ length: n }, () => rand(lo, hi));
      const sum = vals.reduce((x, y) => x + y, 0);
      if (sum % n === 0) { ans = sum / n; anim = { kind: 'mean', values: vals }; why = `Mean = total ÷ how many = ${vals.join(' + ')} = ${sum}, then ${sum} ÷ ${n} = ${ans}.`; break; }
    }
  }
  const sorted = [...vals].sort((x, y) => x - y);
  const wrong = [Math.max(...vals), Math.min(...vals), sorted[Math.floor(sorted.length / 2)], Math.round(vals.reduce((x, y) => x + y, 0) / vals.length), ans + 1, ans - 1, Math.max(...vals) - Math.min(...vals)];
  return {
    prompt: `What is the <b>${kind}</b> of this data?`,
    speak: `What is the ${kind} of this data?`,
    visual: listBox(set.what, vals),
    anim,
    answer: ans,
    choices: withDistractors({ html: String(ans), value: ans }, shuffle(wrong.filter(v => v >= 0 && v !== ans)).map(v => ({ html: String(v), value: v })), 4, x => String(x.value)),
    choiceClass: 'big',
    explanation: why,
  };
}

const nameChoices = (ans, names) => withDistractors({ html: ans, value: ans }, names.map(n => ({ html: n, value: n })), 4, x => x.value);

export default {
  id: 'y5_data',
  mode: 'y5',
  name: 'Chart Detective',
  topic: 'Charts & averages',
  icon: 'chart-bar',
  hue: 225,
  gameType: 'choice',
  generate(level) {
    const s = pick(SURVEYS);
    // Year 5 data: pie charts from level 3, then mode and range, median, and mean.
    const r = Math.random();
    if (level >= 3 && r < (level >= 5 ? 0.3 : 0.4)) return pieQuestion(level, s);
    if (level >= 5 && r < 0.65) return averageQuestion(level);
    // Levels 7 to 10 ask the level 3 to 6 questions again, on bigger scales (steps of 4, 10 and 20)
    // where some bars stop halfway between the lines.
    const kind = level > 6 ? { 7: 3, 8: 4, 9: 5, 10: 6 }[level] : level;
    const step = [1, 2, 5, pick([2, 5]), 10, 2, 10, 4, 20, 20][level - 1]; // even steps, so halfway is a whole number
    const v = valuesFor(step, level === 1 ? 8 : 9, level >= 6);
    const names = s.names;
    const val = Object.fromEntries(names.map((n, i) => [n, v[i]]));
    const visual = barChart(s.title, names, v, step);
    const anim = { kind: 'bars', names, values: v };
    const [a, b] = shuffle(names);
    const howMany = n => `the bar for ${n} reaches ${val[n]}`;

    if (kind === 1 || (kind === 2 && Math.random() < 0.5)) {
      return {
        prompt: `How many children chose ${a}?`,
        visual,
        anim,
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
        anim,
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
        anim,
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
        anim,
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
        anim,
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
      anim,
      answer: ans,
      choices: unitChoices(ans, [ans + 1, ans - 1, ans + step, Math.abs(val[a] - val[b])], ['child', 'children']),
      explanation: `${howMany(a)} and ${howMany(b)}. A bar between two lines is halfway: ${val[a]} + ${val[b]} = ${ans}.`,
    };
  },
};
