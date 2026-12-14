import { rand, pick, shuffle, frac, fracWords, withDistractors } from './util.js';

// Fractions, decimals and percentages (KSSR Year 5, topic 2).
function pizza(n, d) {
  const cx = 60, cy = 60, r = 52;
  const slices = Array.from({ length: d }, (_, i) => {
    const a1 = (i / d) * 2 * Math.PI - Math.PI / 2;
    const a2 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
    const fill = i < n ? '#f4a261' : '#fdebd0';
    return `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 0 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="${fill}" stroke="#b5651d" stroke-width="2"/>`;
  }).join('');
  return `<svg viewBox="0 0 120 120" class="pizza">${slices}</svg>`;
}

// Compare fractions by value, so 2/4 never shows up as a "wrong" choice next to 1/2.
const byValue = x => { const [n, d] = x.value.split('/'); return (n / d).toFixed(6); };

// Fractions whose denominators divide 100, for percentage and decimal practice.
const CONVERT = [
  [1, 2, 50], [1, 4, 25], [3, 4, 75], [1, 5, 20], [2, 5, 40], [3, 5, 60], [4, 5, 80],
  [1, 10, 10], [3, 10, 30], [7, 10, 70], [9, 10, 90], [1, 20, 5], [3, 20, 15], [7, 20, 35], [1, 25, 4],
];

/* ---------- Year 5 extras: multiplying fractions, decimal operations, percentages over 100% ---------- */

const gcd = (x, y) => (y ? gcd(y, x % y) : x);
/** A fraction in lowest terms, shown as a mixed number when it is more than 1. value stays "n/d" (or a whole number). */
function nice(n, d) {
  const g = gcd(n, d);
  n /= g; d /= g;
  if (d === 1) return { html: String(n), value: String(n) };
  const w = Math.floor(n / d), r = n % d;
  return { html: w ? `<span class="mixed">${w}${frac(r, d).html}</span>` : frac(n, d).html, value: `${n}/${d}` };
}
const mixedHtml = (w, n, d) => `<span class="mixed">${w}${frac(n, d).html}</span>`;
const numKey = x => (Number(x.value.split('/')[0]) / Number(x.value.split('/')[1] || 1)).toFixed(6);
const fracChoices = (ans, wrong) => withDistractors(ans, shuffle(wrong.filter(w => w[0] > 0 && w[1] > 0)).map(([n, d]) => nice(n, d)), 4, numKey);

function multiply(level) {
  const kind = level <= 5 ? pick(['whole', 'proper']) : pick(['whole', 'proper', 'mixed', 'mixed']);
  if (kind === 'whole') {
    const d = pick([2, 3, 4, 5, 6, 8, 10]), n = rand(1, d - 1), w = rand(2, 9);
    return {
      prompt: `Work it out: <b>${w} × ${frac(n, d).html}</b>`,
      speak: `${w} times ${fracWords(n, d)}`,
      answer: nice(w * n, d).value,
      choices: fracChoices(nice(w * n, d), [[n, w * d], [w + n, d], [w * n, w * d === d ? d + 1 : d * w], [w * n + 1, d], [w * n, d + 1]]),
      explanation: `Multiply the top by ${w}: ${w} × ${n} = ${w * n}, so ${w * n}/${d}. That is ${nice(w * n, d).html.includes('mixed') ? 'more than 1, so write it as a mixed number' : 'the answer'}.`,
    };
  }
  if (kind === 'proper') {
    const [d1, d2] = [pick([2, 3, 4, 5, 6]), pick([2, 3, 4, 5, 6, 8])];
    const n1 = rand(1, d1 - 1), n2 = rand(1, d2 - 1);
    return {
      prompt: `Work it out: <b>${frac(n1, d1).html} × ${frac(n2, d2).html}</b>`,
      speak: `${fracWords(n1, d1)} times ${fracWords(n2, d2)}`,
      answer: nice(n1 * n2, d1 * d2).value,
      choices: fracChoices(nice(n1 * n2, d1 * d2), [[n1 + n2, d1 + d2], [n1 * n2, d1 + d2], [n1 * d2, d1 * n2], [n1 * n2 + 1, d1 * d2], [n1 + n2, d1 * d2]]),
      explanation: `Top times top: ${n1} × ${n2} = ${n1 * n2}. Bottom times bottom: ${d1} × ${d2} = ${d1 * d2}. So ${n1 * n2}/${d1 * d2}, simplified.`,
    };
  }
  // mixed number × whole number or proper fraction
  const d = pick([2, 3, 4, 5]), n = rand(1, d - 1), w = rand(1, 4);
  const top = w * d + n;
  if (Math.random() < 0.5) {
    const k = rand(2, 6);
    return {
      prompt: `Work it out: <b>${mixedHtml(w, n, d)} × ${k}</b>`,
      speak: `${w} and ${fracWords(n, d)} times ${k}`,
      answer: nice(top * k, d).value,
      choices: fracChoices(nice(top * k, d), [[w * k * d + n, d], [(w * k) * d + n * k + d, d], [top * k, d * k], [top * k + 1, d]]),
      explanation: `Change ${w} ${n}/${d} into ${top}/${d}. Then ${top}/${d} × ${k} = ${top * k}/${d}.`,
    };
  }
  const d2 = pick([2, 3, 4, 5, 6]), n2 = rand(1, d2 - 1);
  return {
    prompt: `Work it out: <b>${mixedHtml(w, n, d)} × ${frac(n2, d2).html}</b>`,
    speak: `${w} and ${fracWords(n, d)} times ${fracWords(n2, d2)}`,
    answer: nice(top * n2, d * d2).value,
    choices: fracChoices(nice(top * n2, d * d2), [[(w * d2 + n * n2) , d * d2], [w * d * d2 + n * n2, d * d2], [top * n2, d + d2], [top + n2, d * d2]]),
    explanation: `Change ${w} ${n}/${d} into ${top}/${d}. Then ${top} × ${n2} = ${top * n2} on top and ${d} × ${d2} = ${d * d2} below: ${top * n2}/${d * d2}.`,
  };
}

const d3 = v => String(Number(v.toFixed(3)));
function decimals(level) {
  const kind = pick(level <= 5 ? ['add', 'sub', 'mul'] : ['add', 'sub', 'mul', 'div', 'ten', 'ten']);
  const sOpt = v => ({ html: v, value: v });
  const pick2 = () => rand(10, level >= 8 ? 9999 : 999) / pick([10, 100]);
  let a, b, ans, op, why;
  if (kind === 'add' || kind === 'sub') {
    a = pick2(); b = pick2();
    if (kind === 'sub' && a < b) [a, b] = [b, a];
    if (a === b) return decimals(level);
    ans = kind === 'add' ? a + b : a - b;
    op = kind === 'add' ? '+' : '−';
    why = `Line up the decimal points, then ${kind === 'add' ? 'add' : 'take away'} like whole numbers: ${d3(a)} ${op} ${d3(b)} = ${d3(ans)}.`;
  } else if (kind === 'mul') {
    a = rand(11, 999) / 100; b = rand(2, 9);
    ans = a * b; op = '×';
    why = `Do ${Math.round(a * 100)} × ${b} = ${Math.round(a * 100) * b}, then put back the 2 decimal places: ${d3(ans)}.`;
  } else if (kind === 'div') {
    b = level >= 8 ? rand(11, 25) : rand(2, 9);
    ans = rand(11, 999) / 100; a = Number((ans * b).toFixed(2));
    op = '÷';
    why = `Divide like whole numbers and keep the decimal point in line: ${d3(a)} ÷ ${b} = ${d3(ans)}.`;
  } else {
    b = pick([10, 100, 1000]);
    a = rand(1, 9999) / pick([10, 100, 1000]);
    const times = Math.random() < 0.5;
    ans = times ? a * b : a / b;
    op = times ? '×' : '÷';
    const z = String(b).length - 1;
    why = `${times ? 'Multiplying' : 'Dividing'} by ${b} moves every digit ${z} place${z > 1 ? 's' : ''} to the ${times ? 'left' : 'right'} (the decimal point moves ${times ? 'right' : 'left'}): ${d3(ans)}.`;
    // Keep it to 3 decimal places, the Year 5 limit, so the answer is exact.
    if (d3(ans).length > 8 || Math.abs(Number(d3(ans)) - ans) > 1e-9) return decimals(level);
  }
  const A = d3(ans);
  const wrong = [ans * 10, ans / 10, ans + 1, ans + 0.1, ans - 0.01, ans + 0.01, ans - 1].filter(v => v > 0).map(d3);
  return {
    prompt: `Work it out: <b>${d3(a)} ${op} ${d3(b)}</b>`,
    speak: `${d3(a)} ${{ '+': 'plus', '−': 'minus', '×': 'times', '÷': 'divided by' }[op]} ${d3(b)}`,
    answer: A,
    choices: withDistractors(sOpt(A), shuffle(wrong.filter(w => w !== A)).map(sOpt), 4, x => x.value),
    explanation: why,
  };
}

function bigPercent(level) {
  const [n, d, p] = pick(CONVERT.filter(([, dd]) => dd <= 10));
  const w = rand(1, 3);
  const pct = w * 100 + p;
  const kind = pick(level >= 8 ? ['toPct', 'toMixed', 'of'] : ['toPct', 'of']);
  const pOpt = v => ({ html: `${v}%`, value: v });
  if (kind === 'toPct') {
    return {
      prompt: `Write ${mixedHtml(w, n, d)} as a percentage.`,
      speak: `Write ${w} and ${fracWords(n, d)} as a percentage.`,
      answer: pct,
      choices: withDistractors(pOpt(pct), shuffle([w * 10 + p, p, pct + 100, w + p, pct - 100].filter(v => v > 0 && v !== pct)).map(pOpt), 4, x => String(x.value)),
      explanation: `1 whole is 100%, so ${w} whole${w > 1 ? 's are' : ' is'} ${w * 100}%. ${frac(n, d).html} is ${p}%. Together: ${pct}%. Percentages can be more than 100%.`,
    };
  }
  if (kind === 'toMixed') {
    const ans = nice(pct, 100);
    return {
      prompt: `Write ${pct}% as a mixed number.`,
      answer: ans.value,
      choices: fracChoices(ans, [[p, 100], [w * 10 * 100 + p, 1000], [(w + 1) * 100 + p, 100], [w * 100 + p + 25, 100]]),
      explanation: `${pct}% means ${pct}/100. 100% is 1 whole, so ${pct}% is ${w} whole${w > 1 ? 's' : ''} and ${p}/100, which is ${ans.html}.`,
    };
  }
  const of = rand(2, 20) * (100 / gcd(pct, 100));
  const ans = (pct * of) / 100;
  return {
    prompt: `What is ${pct}% of ${of}?`,
    answer: ans,
    choices: withDistractors({ html: String(ans), value: ans }, shuffle([(p * of) / 100, ans + of, ans - of, of, ans * 2].filter(v => Number.isInteger(v) && v > 0 && v !== ans)).map(v => ({ html: String(v), value: v })), 4, x => String(x.value)),
    explanation: `${pct}% is more than 100%, so the answer is more than ${of}. ${pct}% of ${of} = ${pct} ÷ 100 × ${of} = ${ans}.`,
  };
}

function extra(level) {
  const r = Math.random();
  if (level >= 6 && r < 0.3) return bigPercent(level);
  if (r < 0.65) return decimals(level);
  return multiply(level);
}

export default {
  id: 'y5_fractions',
  mode: 'y5',
  name: 'Pizza Fractions',
  topic: 'Fractions, decimals & percentages',
  icon: 'pizza',
  hue: 25,
  gameType: 'choice',
  generate(level) {
    // Year 5 extras from level 4: multiplying fractions, decimal +, −, ×, ÷, and percentages over 100%.
    if (level >= 4 && Math.random() < 0.35) return extra(level);
    if (level === 7 || level === 10) {
      // A fraction of a bigger quantity: 7/12 of 480. Level 10 goes up to 1 000 with any denominator to 12.
      const d = level === 10 ? rand(3, 12) : pick([3, 4, 5, 6, 8, 10, 12]);
      const n = level === 10 ? rand(Math.ceil(d / 2), d - 1) : rand(1, d - 1);
      const whole = d * (level === 10 ? rand(Math.ceil(200 / d), Math.floor(1000 / d)) : rand(10, 50));
      const ans = (whole / d) * n;
      const opt = v => ({ html: String(v), value: v });
      const wrong = [whole / d, whole - ans, ans + whole / d, ans - whole / d, ans + 10, ans - 10].filter(v => v > 0 && v !== ans);
      return {
        prompt: `What is ${frac(n, d).html} of ${whole}?`,
        speak: `What is ${fracWords(n, d)} of ${whole}?`,
        answer: ans,
        choices: withDistractors(opt(ans), wrong.map(opt), 4, x => String(x.value)),
        explanation: `First find ${frac(1, d).html}: ${whole} ÷ ${d} = ${whole / d}. Then ${n} of those: ${whole / d} × ${n} = ${ans}.`,
        anim: d <= 12 ? { kind: 'pizza', n, d, each: whole / d } : null,
      };
    }
    if (level === 8) {
      // Different denominators that don't divide each other: 1/3 + 1/4 = 4/12 + 3/12 = 7/12.
      const gcd = (x, y) => (y ? gcd(y, x % y) : x);
      let d1, d2, a, b, L;
      do {
        [d1, d2] = shuffle([2, 3, 4, 5, 6]).slice(0, 2);
        L = (d1 * d2) / gcd(d1, d2);
        a = rand(1, d1 - 1); b = rand(1, d2 - 1);
      } while (d1 % d2 === 0 || d2 % d1 === 0 || a * (L / d1) + b * (L / d2) >= L);
      const s = a * (L / d1) + b * (L / d2);
      const cands = [frac(a + b, d1 + d2), frac(s + 1, L), frac(Math.max(1, s - 1), L), frac(a + b, L), frac(s, L + 1)];
      return {
        prompt: 'Add the fractions.',
        speak: `What is ${fracWords(a, d1)} plus ${fracWords(b, d2)}?`,
        visual: `<div class="eq">${frac(a, d1).html} + ${frac(b, d2).html} = ?</div>`,
        answer: `${s}/${L}`,
        choices: withDistractors(frac(s, L), cands, 4, byValue),
        explanation: `Make both denominators ${L}: ${frac(a, d1).html} = ${frac(a * (L / d1), L).html} and ${frac(b, d2).html} = ${frac(b * (L / d2), L).html}. Then ${a * (L / d1)} + ${b * (L / d2)} = ${s}, so the answer is ${frac(s, L).html}.`,
      };
    }
    if (level === 9) {
      // Any percentage of a hundreds number: 37% of 600.
      const pct = rand(3, 97);
      const q = rand(2, 10) * 100;
      const ans = (pct * q) / 100;
      const opt = v => ({ html: String(v), value: v });
      const wrong = [q - ans, ans * 10, ans + q / 100, ans - q / 100, pct + q].filter(v => v > 0 && Number.isInteger(v) && v !== ans);
      return {
        prompt: `What is ${pct}% of ${q}?`,
        speak: `What is ${pct} percent of ${q}?`,
        answer: ans,
        choices: withDistractors(opt(ans), wrong.map(opt), 4, x => String(x.value)),
        explanation: `1% of ${q} is ${q} ÷ 100 = ${q / 100}. So ${pct}% is ${q / 100} × ${pct} = ${ans}.`,
      };
    }
    if (level === 4) {
      // Different denominators, one a multiple of the other: 1/2 + 1/4 = 2/4 + 1/4.
      const d1 = pick([2, 3, 4, 5]);
      const k = rand(2, d1 === 2 ? 4 : 2);
      const d = d1 * k;
      const a = rand(1, d1 - 1);
      const b = rand(1, d - 1 - a * k);
      const s = a * k + b;
      const cands = [frac(a + b, d1 + d), frac(a + b, d), frac(s + 1, d), frac(Math.max(1, s - 1), d), frac(s, d + 1)];
      return {
        prompt: 'Add the fractions.',
        speak: `What is ${fracWords(a, d1)} plus ${fracWords(b, d)}?`,
        visual: `<div class="eq">${frac(a, d1).html} + ${frac(b, d).html} = ?</div>`,
        answer: `${s}/${d}`,
        choices: withDistractors(frac(s, d), cands, 4, byValue),
        explanation: `Make the denominators the same: ${frac(a, d1).html} = ${frac(a * k, d).html}. Then ${a * k} + ${b} = ${s}, so the answer is ${frac(s, d).html}.`,
        anim: { kind: 'pizza', n: a, d: d1, k },
      };
    }
    if (level === 5) {
      // A fraction of a quantity: 3/4 of 20.
      const d = pick([2, 3, 4, 5, 6, 8, 10]);
      const n = rand(1, d - 1);
      const whole = d * rand(2, 12);
      const ans = (whole / d) * n;
      const opt = v => ({ html: String(v), value: v });
      // Near numbers last: with 1/2, the first ones match the answer or each other.
      const wrong = [whole / d, whole - ans, ans + whole / d, whole * n, ans + 1, ans - 1, ans + 2].filter(v => v > 0 && v !== ans);
      return {
        prompt: `What is ${frac(n, d).html} of ${whole}?`,
        speak: `What is ${fracWords(n, d)} of ${whole}?`,
        answer: ans,
        choices: withDistractors(opt(ans), wrong.map(opt), 4, x => String(x.value)),
        explanation: `First find ${frac(1, d).html}: ${whole} ÷ ${d} = ${whole / d}. Then ${n} of those: ${whole / d} × ${n} = ${ans}.`,
        anim: d <= 12 ? { kind: 'pizza', n, d, each: whole / d } : null,
      };
    }
    if (level === 6) {
      // A percentage of a quantity: 15% of 80. Quantities are multiples of 20, so answers are whole.
      const pct = pick([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]);
      const q = rand(1, 15) * 20;
      const ans = (pct * q) / 100;
      const opt = v => ({ html: String(v), value: v });
      const wrong = [q - ans, ans * 10, ans + q / 10, pct + q, ans / 10].filter(v => v > 0 && Number.isInteger(v) && v !== ans);
      return {
        prompt: `What is ${pct}% of ${q}?`,
        speak: `What is ${pct} percent of ${q}?`,
        answer: ans,
        choices: withDistractors(opt(ans), wrong.map(opt), 4, x => String(x.value)),
        explanation: `${pct}% means ${frac(pct, 100).html}. ${q} ÷ 100 × ${pct} = ${ans}.`,
      };
    }
    if (level === 1) {
      const d = pick([2, 3, 4, 5, 6, 8]);
      const n = rand(1, d - 1);
      const cands = [[d - n, d], [n, d + 1], [n + 1, d], [n, d * 2], [Math.max(1, n - 1), d]]
        .filter(([a, b]) => a > 0 && a < b).map(([a, b]) => frac(a, b));
      return {
        prompt: 'What fraction of the pizza is shaded?',
        visual: pizza(n, d),
        anim: { kind: 'pizza', n, d },
        answer: `${n}/${d}`,
        choices: withDistractors(frac(n, d), cands, 4, x => x.value),
        explanation: `The pizza has ${d} equal slices and ${n} are shaded, so it is ${frac(n, d).html}.`,
      };
    }
    if (level === 2) {
      const d = pick([5, 6, 7, 8, 9, 10, 12]);
      const a = rand(1, d - 2);
      const b = rand(1, d - 1 - a);
      const s = a + b;
      const cands = [frac(s, d * 2), frac(Math.min(s + 1, d - 1), d), frac(Math.max(1, Math.abs(a - b)), d), frac(s, d + 1)];
      return {
        prompt: 'Add the fractions.',
        speak: `What is ${fracWords(a, d)} plus ${fracWords(b, d)}?`,
        visual: `<div class="eq">${frac(a, d).html} + ${frac(b, d).html} = ?</div>`,
        answer: `${s}/${d}`,
        choices: withDistractors(frac(s, d), cands, 4, x => x.value),
        explanation: `The denominators are the same, so keep ${d} and add the numerators: ${a} + ${b} = ${s}. The answer is ${frac(s, d).html}.`,
      };
    }
    const [n, d, pct] = pick(CONVERT);
    const asPct = Math.random() < 0.5;
    const others = CONVERT.filter(x => x[2] !== pct).sort(() => Math.random() - 0.5).map(x => x[2]);
    const show = v => (asPct ? { html: `${v}%`, value: String(v) } : { html: String(v / 100), value: String(v / 100) });
    const ans = show(pct);
    return {
      prompt: `Write this fraction as a ${asPct ? 'percentage' : 'decimal'}.`,
      speak: `Write ${fracWords(n, d)} as a ${asPct ? 'percentage' : 'decimal'}.`,
      visual: `<div class="eq">${frac(n, d).html} = ?</div>`,
      answer: ans.value,
      choices: withDistractors(ans, others.map(show), 4, x => x.value),
      explanation: `Make the denominator 100: ${frac(n, d).html} = ${frac(n * (100 / d), 100).html} = ${pct}% = ${pct / 100}.`,
    };
  },
};
