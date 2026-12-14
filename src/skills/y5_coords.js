import { rand, pick, shuffle, withDistractors, unitChoices } from './util.js';
import { COUNTER_RED, COUNTER_BLUE } from '../art.js';

// Coordinates, ratio and proportion (KSSR Year 5, topic 7).
const INK = '#3d4650';
const MARK = { A: '#ff8c42', B: '#3a7bd5', C: '#2fb39a', D: '#c45bd6' };
const at = (x, y) => `(${x}, ${y})`;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/**
 * A map grid from 0 to n on both axes. marks: [{ x, y, name }]; name "X" is the treasure.
 * data-at on each mark lets screen readers and the test find it.
 */
function grid(n, marks) {
  const c = 220 / n, X = x => 50 + x * c, Y = y => 250 - y * c;
  let g = '';
  for (let i = 0; i <= n; i++) {
    const axis = i === 0 ? ` stroke="${INK}" stroke-width="2.5"` : ' stroke="#c9d2dc"';
    g += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(n)}"${axis}/><line x1="${X(0)}" y1="${Y(i)}" x2="${X(n)}" y2="${Y(i)}"${axis}/>`;
    g += `<text x="${X(i)}" y="${Y(0) + 20}" text-anchor="middle">${i}</text>`;
    if (i) g += `<text x="${X(0) - 10}" y="${Y(i) + 5}" text-anchor="end">${i}</text>`;
  }
  const dots = marks.map(({ x, y, name }) => (name === 'X'
    ? `<g data-at="${x},${y}" data-name="X" stroke="#d62828" stroke-width="6" stroke-linecap="round"><line x1="${X(x) - 10}" y1="${Y(y) - 10}" x2="${X(x) + 10}" y2="${Y(y) + 10}"/><line x1="${X(x) + 10}" y1="${Y(y) - 10}" x2="${X(x) - 10}" y2="${Y(y) + 10}"/></g>`
    : `<g data-at="${x},${y}" data-name="${name}"><circle cx="${X(x)}" cy="${Y(y)}" r="13" fill="${MARK[name]}"/><text x="${X(x)}" y="${Y(y) + 5}" text-anchor="middle" fill="#fff">${name}</text></g>`)).join('');
  const aria = marks.map(m => `${m.name === 'X' ? 'Treasure' : m.name} at ${at(m.x, m.y)}`).join(', ');
  return `<svg class="figure map" viewBox="0 0 300 280" role="img" aria-label="Map grid. ${aria}"><g font-size="14" font-weight="800" fill="${INK}">${g}${dots}</g></svg>`;
}

const counters = (r, b) => `<div class="counters" role="img" aria-label="${r} red and ${b} blue counters">${
  [...Array(r).fill(COUNTER_RED), ...Array(b).fill(COUNTER_BLUE)].map(c => `<i data-c="${c === COUNTER_RED ? 'red' : 'blue'}" style="background:${c}"></i>`).join('')}</div>`;

const textChoices = (ans, wrong) => withDistractors({ html: ans, value: ans }, wrong.map(w => ({ html: w, value: w })), 4, x => x.value);

// A point on the grid, 1 to n each way, that is not in `taken`.
function freePoint(n, taken) {
  let p;
  do p = [rand(1, n), rand(1, n)];
  while (taken.some(t => t[0] === p[0] && t[1] === p[1]));
  return p;
}

// Ratio pairs with no common factor, so 2 : 4 can never sit beside an equal 1 : 2.
function coprimePair(max) {
  let a, b;
  do { a = rand(1, max); b = rand(1, max); } while (a === b || gcd(a, b) !== 1);
  return [a, b];
}

const STORIES = [
  { box: 'boxes', thing: 'eggs', each: [6, 10, 12] },
  { box: 'packets', thing: 'sweets', each: [5, 8, 9] },
  { box: 'bags', thing: 'oranges', each: [3, 4, 7] },
  { box: 'trays', thing: 'kuih', each: [6, 8, 9] },
];

export default {
  id: 'y5_coords',
  mode: 'y5',
  name: 'Treasure Map',
  topic: 'Coordinates & ratio',
  icon: 'treasure-chest',
  hue: 85,
  gameType: 'choice',
  generate(level) {
    // Levels 7 to 10: a bigger 10 by 10 map, ratios with more counters, and bigger proportions.
    if (level === 7) {
      if (Math.random() < 0.5) {
        const [x, y] = [rand(1, 10), rand(1, 10)];
        const near = [[y, x], [x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a <= 10 && b <= 10);
        return {
          prompt: 'What are the coordinates of the treasure?',
          visual: grid(10, [{ x, y, name: 'X' }]),
          answer: at(x, y),
          choices: textChoices(at(x, y), near.map(([a, b]) => at(a, b))),
          explanation: `Go across ${x}, then up ${y}. The treasure is at ${at(x, y)}.`, anim: { kind: 'walk', x, y, n: Math.max(5, x, y) },
        };
      }
      const [x, y] = freePoint(10, []);
      const pts = [[x, y]];
      if (x !== y) pts.push([y, x]);
      while (pts.length < 4) pts.push(freePoint(10, pts));
      const names = shuffle(['A', 'B', 'C', 'D']);
      return {
        prompt: `Which letter is at ${at(x, y)}?`,
        visual: grid(10, pts.map(([px, py], i) => ({ x: px, y: py, name: names[i] }))),
        answer: names[0],
        choices: ['A', 'B', 'C', 'D'].map(n => ({ html: n, value: n })),
        choiceClass: 'big',
        explanation: `Go across ${x}, then up ${y}. You land on ${names[0]}.`, anim: { kind: 'walk', x, y, n: Math.max(5, x, y) },
      };
    }
    if (level === 8) {
      const n = 10;
      const across = Math.random() < 0.5;
      const fixed = rand(1, n);
      const [p, q] = shuffle(Array.from({ length: n + 1 }, (_, i) => i)).slice(0, 2);
      const [A, B] = across ? [[p, fixed], [q, fixed]] : [[fixed, p], [fixed, q]];
      const ans = Math.abs(p - q);
      return {
        prompt: 'How many units is it from A to B?',
        visual: grid(n, [{ x: A[0], y: A[1], name: 'A' }, { x: B[0], y: B[1], name: 'B' }]),
        answer: ans,
        choices: unitChoices(ans, [ans + 1, ans - 1, p + q, ans + 2, fixed], ['unit', 'units']),
        explanation: `A is at ${at(...A)} and B is at ${at(...B)}. Only the ${across ? 'across' : 'up'} number changes: ${Math.max(p, q)} − ${Math.min(p, q)} = ${ans} ${ans === 1 ? 'unit' : 'units'}.`,
      };
    }
    if (level === 9) {
      const [r, b] = coprimePair(10);
      const ratio = (x, y) => `${x} : ${y}`;
      if (Math.random() < 0.5) {
        return {
          prompt: 'What is the ratio of red counters to blue counters?',
          visual: counters(r, b),
          answer: ratio(r, b),
          choices: textChoices(ratio(r, b), [ratio(b, r), ratio(r, r + b), ratio(r + b, b)]),
          explanation: `There are ${r} red and ${b} blue. Red to blue is ${r} to ${b}, written ${ratio(r, b)}.`,
        };
      }
      return {
        prompt: 'What is the ratio of red counters to all the counters?',
        visual: counters(r, b),
        answer: ratio(r, r + b),
        choices: textChoices(ratio(r, r + b), [ratio(r, b), ratio(b, r + b), ratio(r + b, r)]),
        explanation: `There are ${r} red out of ${r + b} counters altogether. Red to all is ${r} to ${r + b}, written ${ratio(r, r + b)}.`,
      };
    }
    if (level === 10) {
      const s = pick(STORIES);
      const each = pick(s.each);
      const n = rand(3, 9);
      const m = rand(11, 25);
      const ans = each * m;
      return {
        prompt: `${n} ${s.box} hold ${each * n} ${s.thing}. How many ${s.thing} are in ${m} ${s.box}?`,
        answer: ans,
        choices: unitChoices(ans, [each * n + m, ans + each, ans - each, each * n * m, each + m], s.thing),
        explanation: `1 ${s.box.replace(/e?s$/, '')} holds ${each * n} ÷ ${n} = ${each} ${s.thing}. ${m} ${s.box} hold ${m} × ${each} = ${ans} ${s.thing}.`,
      };
    }
    if (level === 1) {
      // Read the treasure's coordinates: across first, then up.
      const [x, y] = [rand(1, 5), rand(1, 5)];
      const near = [[y, x], [x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0);
      return {
        prompt: 'What are the coordinates of the treasure?',
        visual: grid(5, [{ x, y, name: 'X' }]),
        answer: at(x, y),
        choices: textChoices(at(x, y), near.map(([a, b]) => at(a, b))),
        explanation: `Go across ${x}, then up ${y}. The treasure is at ${at(x, y)}.`, anim: { kind: 'walk', x, y, n: Math.max(5, x, y) },
      };
    }
    if (level === 2) {
      // Find a letter from its coordinates. One letter sits at the swapped point when it can.
      const [x, y] = freePoint(5, []);
      const pts = [[x, y]];
      if (x !== y) pts.push([y, x]);
      while (pts.length < 4) pts.push(freePoint(5, pts));
      const names = shuffle(['A', 'B', 'C', 'D']);
      const marks = pts.map(([px, py], i) => ({ x: px, y: py, name: names[i] }));
      return {
        prompt: `Which letter is at ${at(x, y)}?`,
        visual: grid(5, marks),
        answer: names[0],
        choices: ['A', 'B', 'C', 'D'].map(n => ({ html: n, value: n })),
        choiceClass: 'big',
        explanation: `Go across ${x}, then up ${y}. You land on ${names[0]}.`, anim: { kind: 'walk', x, y, n: Math.max(5, x, y) },
      };
    }
    if (level === 3) {
      // Distance along a row or a column.
      const n = 8;
      const across = Math.random() < 0.5;
      const fixed = rand(1, n);
      const [p, q] = shuffle(Array.from({ length: n + 1 }, (_, i) => i)).slice(0, 2);
      const [A, B] = across ? [[p, fixed], [q, fixed]] : [[fixed, p], [fixed, q]];
      const ans = Math.abs(p - q);
      return {
        prompt: 'How many units is it from A to B?',
        visual: grid(n, [{ x: A[0], y: A[1], name: 'A' }, { x: B[0], y: B[1], name: 'B' }]),
        answer: ans,
        choices: unitChoices(ans, [ans + 1, ans - 1, p + q, ans + 2, fixed], ['unit', 'units']),
        explanation: `A is at ${at(...A)} and B is at ${at(...B)}. Only the ${across ? 'across' : 'up'} number changes: ${Math.max(p, q)} − ${Math.min(p, q)} = ${ans} ${ans === 1 ? 'unit' : 'units'}.`,
      };
    }
    if (level === 4 || level === 5) {
      const [r, b] = coprimePair(level === 4 ? 6 : 7);
      const ratio = (x, y) => `${x} : ${y}`;
      if (level === 4) {
        return {
          prompt: 'What is the ratio of red counters to blue counters?',
          visual: counters(r, b),
          answer: ratio(r, b),
          choices: textChoices(ratio(r, b), [ratio(b, r), ratio(r, r + b), ratio(r + b, b)]),
          explanation: `There are ${r} red and ${b} blue. Red to blue is ${r} to ${b}, written ${ratio(r, b)}.`,
        };
      }
      return {
        prompt: 'What is the ratio of red counters to all the counters?',
        visual: counters(r, b),
        answer: ratio(r, r + b),
        choices: textChoices(ratio(r, r + b), [ratio(r, b), ratio(b, r + b), ratio(r + b, r)]),
        explanation: `There are ${r} red out of ${r + b} counters altogether. Red to all is ${r} to ${r + b}, written ${ratio(r, r + b)}.`,
      };
    }
    // Level 6: proportion. Find one, then times.
    const s = pick(STORIES);
    const each = pick(s.each);
    const n = rand(2, 5);
    let m;
    do m = rand(2, 9); while (m === n);
    const ans = each * m;
    return {
      prompt: `${n} ${s.box} hold ${each * n} ${s.thing}. How many ${s.thing} are in ${m} ${s.box}?`,
      answer: ans,
      choices: unitChoices(ans, [each * n + m, ans + each, ans - each, each * n * m, each + m], s.thing),
      explanation: `1 ${s.box.replace(/e?s$/, '')} holds ${each * n} ÷ ${n} = ${each} ${s.thing}. ${m} ${s.box} hold ${m} × ${each} = ${ans} ${s.thing}.`,
    };
  },
};
