import { rand, unitChoices } from './util.js';

// Space (KSSR Year 5, topic 6): perimeter and area of rectangles and L shapes, volume of cuboids.
// Every drawing has its sizes in aria-label too, for screen readers (and the test reads them).
const INK = '#3d4650';
const FILL = '#cfe8ff';
const STROKE = '#3a7bd5';

const label = (x, y, t, anchor = 'middle') =>
  `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}">${t}</text>`;
const svg = (aria, body) =>
  `<svg class="figure" viewBox="0 0 300 200" role="img" aria-label="${aria}"><g font-size="15" font-weight="800" fill="${INK}">${body}</g></svg>`;

/** A flat shape from its corners in cm. labels: [x, y, text, dx, dy, anchor] in cm, nudged in px. */
function flat(pts, labels, aria, grid = false) {
  const w = Math.max(...pts.map(p => p[0])), h = Math.max(...pts.map(p => p[1]));
  const k = Math.min(190 / w, 130 / h);
  const X = x => 55 + x * k, Y = y => 30 + y * k;
  let lines = '';
  if (grid) { // centimetre squares, for counting the area
    for (let i = 1; i < w; i++) lines += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(h)}"/>`;
    for (let j = 1; j < h; j++) lines += `<line x1="${X(0)}" y1="${Y(j)}" x2="${X(w)}" y2="${Y(j)}"/>`;
  }
  const poly = `<polygon points="${pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}" fill="${FILL}" stroke="${STROKE}" stroke-width="3" stroke-linejoin="round"/>`;
  return svg(aria, `${poly}<g stroke="${STROKE}" stroke-opacity="0.35">${lines}</g>${labels.map(([x, y, t, dx, dy, a]) => label(X(x) + dx, Y(y) + dy, t, a)).join('')}`);
}

const rectangle = (l, w, grid) => (l === w
  ? flat([[0, 0], [l, 0], [l, w], [0, w]], [[l / 2, 0, `${l} cm`, 0, -9]], `A square with ${l} cm sides`, grid)
  : flat([[0, 0], [l, 0], [l, w], [0, w]], [[l / 2, 0, `${l} cm`, 0, -9], [l, w / 2, `${w} cm`, 8, 5, 'start']], `A rectangle ${l} cm long and ${w} cm wide`, grid));

/** A W by H rectangle with an a by b corner cut from its top right. All six sides are labelled. */
function lShape(W, H, a, b) {
  const sides = [W - a, b, a, H - b, W, H];
  return flat(
    [[0, 0], [W - a, 0], [W - a, b], [W, b], [W, H], [0, H]],
    [[(W - a) / 2, 0, `${W - a} cm`, 0, -9], [W - a, b / 2, `${b} cm`, 6, 5, 'start'], [W, b, `${a} cm`, -6, 19, 'end'], // inside, under its line: clear of the corner label, even when the cut is narrow
      [W, (b + H) / 2, `${H - b} cm`, 8, 5, 'start'], [W / 2, H, `${W} cm`, 0, 19], [0, H / 2, `${H} cm`, -8, 5, 'end']],
    `An L shape with sides of ${sides.join(', ')} cm. It is a ${W} cm by ${H} cm rectangle with a ${a} cm by ${b} cm corner cut off.`,
  );
}

/** A cuboid drawn at an angle: l long, w deep, h high. */
function cuboid(l, w, h) {
  const k = Math.min(190 / (l + 0.45 * w), 130 / (h + 0.25 * w));
  const dx = 0.45 * w * k, dy = 0.25 * w * k, L = l * k, H = h * k, x = 55, y = 30 + dy;
  const face = (pts, fill) => `<polygon points="${pts.map(p => p.map(n => n.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${STROKE}" stroke-width="3" stroke-linejoin="round"/>`;
  const aria = l === w && w === h ? `A cube with ${l} cm sides` : `A cuboid ${l} cm long, ${w} cm wide and ${h} cm high`;
  return svg(aria, face([[x, y], [x + L, y], [x + L, y + H], [x, y + H]], FILL)
    + face([[x, y], [x + dx, y - dy], [x + L + dx, y - dy], [x + L, y]], '#e3f1ff')
    + face([[x + L, y], [x + L + dx, y - dy], [x + L + dx, y + H - dy], [x + L, y + H]], '#b5dbff')
    + label(x + L / 2, y + H + 19, `${l} cm`) + label(x - 8, y + H / 2 + 5, `${h} cm`, 'end')
    + label(x + L + dx / 2 + 8, y + H - dy / 2 + 12, `${w} cm`, 'start'));
}

// Read aloud: "cm²" -> "square centimetres".
const say = t => t.replace(/cm²/g, 'square centimetres').replace(/cm³/g, 'cubic centimetres').replace(/(\d) cm\b/g, '$1 centimetres');

export default {
  id: 'y5_space',
  mode: 'y5',
  name: 'Shape Builder',
  topic: 'Perimeter, area & volume',
  icon: 'cube',
  hue: 300,
  gameType: 'choice',
  generate(level) {
    // Levels 7 to 10: L shapes, volume and working backwards again, with bigger measurements.
    if (level === 7 || (level === 10 && Math.random() < 0.4)) {
      const W = rand(12, 24), H = rand(10, 18), a = rand(3, W - 4), b = rand(3, H - 4);
      if (Math.random() < 0.5) {
        const ans = 2 * (W + H);
        return {
          prompt: 'What is the perimeter of this shape?',
          visual: lShape(W, H, a, b),
          answer: ans,
          choices: unitChoices(ans, [W * H - a * b, ans - a - b, W + H + a + b, ans + a], 'cm'),
          explanation: `Add all 6 sides: ${[W - a, b, a, H - b, W, H].join(' + ')} = ${ans} cm.`,
        };
      }
      const ans = W * H - a * b;
      return {
        prompt: 'What is the area of this shape?',
        visual: lShape(W, H, a, b),
        answer: ans,
        choices: unitChoices(ans, [W * H, 2 * (W + H), (W - a) * H, W * (H - b), ans + a + b], 'cm²'),
        explanation: `The whole rectangle is ${W} × ${H} = ${W * H} cm². Take away the missing corner, ${a} × ${b} = ${a * b} cm²: ${W * H} − ${a * b} = ${ans} cm².`,
      };
    }
    if (level === 8) {
      const cube = Math.random() < 0.25;
      const l = cube ? rand(5, 10) : rand(6, 15), w = cube ? l : rand(4, 10), h = cube ? l : rand(3, 12);
      const ans = l * w * h;
      return {
        prompt: `What is the volume of this ${cube ? 'cube' : 'cuboid'}?`,
        visual: cuboid(l, w, h),
        answer: ans,
        choices: unitChoices(ans, [l * w, l + w + h, ans + l * w, ans - l * w, 2 * (l * w + w * h + l * h)], 'cm³'),
        explanation: `Length × width × height: ${l} × ${w} × ${h} = ${ans} cm³.`,
        anim: h <= 10 && l <= 12 ? { kind: 'volume', l, w, h } : null,
      };
    }
    if (level === 9 || level === 10) {
      const say2 = p => ({ prompt: p, speak: say(p) });
      const story = rand(1, 3);
      if (story === 1) {
        const l = rand(12, 25), w = rand(6, 16), A = l * w;
        return { ...say2(`A rectangle has an area of ${A} cm². It is ${w} cm wide. How long is it?`), answer: l,
          choices: unitChoices(l, [A - w, l + 1, l - 1, w, 2 * l], 'cm'),
          explanation: `Area = length × width, so length = ${A} ÷ ${w} = ${l} cm.` };
      }
      if (story === 2) {
        const l = rand(16, 40), w = rand(5, l - 1), P = 2 * (l + w);
        return { ...say2(`A rectangle has a perimeter of ${P} cm. It is ${l} cm long. How wide is it?`), answer: w,
          choices: unitChoices(w, [P - l, P / 2, P - 2 * l, w + 1, w + 2].filter(v => v > 0), 'cm'),
          explanation: `Half the perimeter is one length and one width: ${P} ÷ 2 = ${P / 2}. ${P / 2} − ${l} = ${w} cm.` };
      }
      const l = rand(6, 12), w = rand(4, 9), h = rand(5, 15), V = l * w * h;
      return { ...say2(`A box has a volume of ${V} cm³. Its base is ${l} cm by ${w} cm. How tall is it?`), answer: h,
        choices: unitChoices(h, [V - l * w, l * w, h + 1, h - 1, h * 2], 'cm'),
        explanation: `The base is ${l} × ${w} = ${l * w} cm². ${V} ÷ ${l * w} = ${h} cm.` };
    }
    if (level === 1) {
      // Perimeter: all the way round.
      const l = rand(3, 12), w = Math.random() < 0.3 ? l : rand(2, l - 1);
      const ans = 2 * (l + w);
      const what = l === w ? 'square' : 'rectangle';
      return {
        prompt: `What is the perimeter of this ${what}?`,
        visual: rectangle(l, w),
        answer: ans,
        choices: unitChoices(ans, [l * w, l + w, 2 * l + w, ans + 2, ans - 2], 'cm'),
        anim: { kind: 'perimeter', l, w },
        explanation: l === w
          ? `A square has 4 equal sides: ${l} + ${l} + ${l} + ${l} = ${ans} cm.`
          : `Add all 4 sides: ${l} + ${w} + ${l} + ${w} = ${ans} cm.`,
      };
    }
    if (level === 2) {
      // Area: count the squares, or length × width.
      const l = rand(2, 9), w = rand(2, 6);
      const ans = l * w;
      return {
        prompt: `What is the area of this ${l === w ? 'square' : 'rectangle'}?`,
        speak: `What is the area of this ${l === w ? 'square' : 'rectangle'}? Each little square is 1 square centimetre.`,
        visual: rectangle(l, w, true),
        answer: ans,
        choices: unitChoices(ans, [2 * (l + w), l + w, ans + l, ans - w], 'cm²'),
        explanation: `${w} rows of ${l} squares: ${l} × ${w} = ${ans} cm².`,
        anim: { kind: 'area', l, w },
      };
    }
    if (level === 3 || level === 4) {
      // L shapes: a rectangle with a corner cut off.
      const W = rand(6, 12), H = rand(5, 10), a = rand(2, W - 2), b = rand(2, H - 2);
      if (level === 3) {
        const ans = 2 * (W + H);
        return {
          prompt: 'What is the perimeter of this shape?',
          visual: lShape(W, H, a, b),
          answer: ans,
          choices: unitChoices(ans, [W * H - a * b, ans - a - b, W + H + a + b, ans + a], 'cm'),
          explanation: `Add all 6 sides: ${[W - a, b, a, H - b, W, H].join(' + ')} = ${ans} cm.`,
        };
      }
      const ans = W * H - a * b;
      return {
        prompt: 'What is the area of this shape?',
        visual: lShape(W, H, a, b),
        answer: ans,
        choices: unitChoices(ans, [W * H, 2 * (W + H), (W - a) * H, W * (H - b), ans + a + b], 'cm²'),
        explanation: `The whole rectangle is ${W} × ${H} = ${W * H} cm². Take away the missing corner, ${a} × ${b} = ${a * b} cm²: ${W * H} − ${a * b} = ${ans} cm².`,
      };
    }
    if (level === 5) {
      // Volume: length × width × height.
      const cube = Math.random() < 0.25;
      const l = cube ? rand(2, 6) : rand(2, 10), w = cube ? l : rand(2, 6), h = cube ? l : rand(2, 8);
      const ans = l * w * h;
      return {
        prompt: `What is the volume of this ${cube ? 'cube' : 'cuboid'}?`,
        visual: cuboid(l, w, h),
        answer: ans,
        choices: unitChoices(ans, [l * w, l + w + h, ans + l * w, ans - l * w, 2 * (l * w + w * h + l * h)], 'cm³'),
        explanation: `Length × width × height: ${l} × ${w} × ${h} = ${ans} cm³.`,
        anim: h <= 10 && l <= 12 ? { kind: 'volume', l, w, h } : null,
      };
    }
    // Level 6: work backwards to the missing side.
    const story = rand(1, 3);
    const ask = (prompt, rest) => ({ prompt, speak: say(prompt), ...rest });
    if (story === 1) {
      const l = rand(4, 12), w = rand(2, 9), A = l * w;
      return ask(`A rectangle has an area of ${A} cm². It is ${w} cm wide. How long is it?`, {
        answer: l,
        choices: unitChoices(l, [A - w, l + 1, l - 1, w, 2 * l], 'cm'),
        explanation: `Area = length × width, so length = ${A} ÷ ${w} = ${l} cm.`,
      });
    }
    if (story === 2) {
      const l = rand(5, 15), w = rand(2, l - 1), P = 2 * (l + w);
      return ask(`A rectangle has a perimeter of ${P} cm. It is ${l} cm long. How wide is it?`, {
        answer: w,
        choices: unitChoices(w, [P - l, P / 2, P - 2 * l, w + 1, w + 2], 'cm'),
        explanation: `Half the perimeter is one length and one width: ${P} ÷ 2 = ${P / 2}. ${P / 2} − ${l} = ${w} cm.`,
      });
    }
    const l = rand(3, 10), w = rand(2, 6), h = rand(2, 9), V = l * w * h;
    return ask(`A box has a volume of ${V} cm³. Its base is ${l} cm by ${w} cm. How tall is it?`, {
      answer: h,
      choices: unitChoices(h, [V - l * w, l * w, h + 1, h - 1, h * 2], 'cm'),
      explanation: `The base is ${l} × ${w} = ${l * w} cm². ${V} ÷ ${l * w} = ${h} cm.`,
    });
  },
};
