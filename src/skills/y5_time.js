import { rand, pick, shuffle, fmtNum, withDistractors, frac, fracWords, malay } from './util.js';

// Time (KSSR Year 5, topic 4): years, decades and centuries, plus hours, minutes, days, weeks and
// months: changing units (with fractions and decimals), adding and subtracting time, and durations.
const UNITS = [
  { one: 'decade', many: 'decades', years: 10 },
  { one: 'century', many: 'centuries', years: 100 },
];
const THINGS = ['A tree was planted', 'A school was built', 'A bridge was built', 'A clock tower was built'];
const opt = v => ({ html: fmtNum(v), value: v });
const choose = (ans, wrong) => withDistractors(opt(ans), wrong.filter(x => x > 0 && Number.isInteger(x)).map(opt), 4, x => String(x.value));

// 100 years as 10 blocks of 10. The first `lit` blocks are coloured, so a decade is one block and a century the whole bar.
function timeline(lit) {
  const blocks = Array.from({ length: 10 }, (_, i) =>
    `<rect x="${10 + i * 30}" y="8" width="29" height="30" rx="3" fill="${i >= lit ? '#e6e9ee' : i % 2 ? '#f48c06' : '#ffb703'}"/>`);
  const ticks = Array.from({ length: 11 }, (_, i) => `<text x="${10 + i * 30}" y="54" text-anchor="middle">${i * 10}</text>`);
  return `<svg class="timeline" viewBox="0 0 320 72" role="img" aria-label="A time line from 0 to 100 years, in 10 blocks of 10 years">
    ${blocks.join('')}<g font-size="11" font-weight="700" fill="#3d4650">${ticks.join('')}<text x="160" y="69" text-anchor="middle">years</text></g></svg>`;
}
// The Malay words, shown after the English one: "century (abad)". Read aloud skips them.
const MS = { century: 'abad', decade: 'dekad', year: 'tahun', month: 'bulan' };
const ms = w => (MS[w] ? malay(MS[w]) : '');
const CENTURY = `A century${ms('century')} is 100 years. Think of cents: 100 sen make RM1, and 100 years make 1 century.`;
const DECADE = `A decade${ms('decade')} is 10 years. "Dec" means 10, like the 10 digits in decimals.`;
const MEANING = [
  () => ({ prompt: `How many years are in 1 century${ms('century')}?`, visual: timeline(10), answer: 100, choices: choose(100, [10, 1000, 12, 50]), explanation: CENTURY }),
  () => ({ prompt: `How many years are in 1 decade${ms('decade')}?`, visual: timeline(1), answer: 10, choices: choose(10, [100, 12, 1, 5]), explanation: DECADE }),
  () => ({
    prompt: `How many decades${ms('decade')} make 1 century${ms('century')}?`,
    visual: timeline(10),
    answer: 10,
    choices: choose(10, [100, 12, 5, 1000]),
    explanation: 'Each block is 1 decade, 10 years. 10 blocks make 100 years, so 10 decades make 1 century.',
  }),
  ...[[100, 'century', CENTURY], [10, 'decade', DECADE]].map(([years, word, why]) => () => ({
    prompt: `What do we call ${years} years?`,
    visual: timeline(years / 10),
    answer: word,
    choices: withDistractors({ html: `1 ${word}${ms(word)}`, value: word }, ['century', 'decade', 'year', 'month'].map(w => ({ html: `1 ${w}${ms(w)}`, value: w })), 4, x => x.value),
    explanation: why,
  })),
];

/* ---------- Hours, minutes, days, weeks and months ---------- */

// big unit, small unit, how many small in one big, and the fractions that give whole answers.
const PAIRS = [
  { big: 'hour', bigs: 'hours', small: 'minutes', size: 60, dens: [2, 3, 4, 5, 6, 10, 12], decs: [0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8, 0.9] },
  { big: 'day', bigs: 'days', small: 'hours', size: 24, dens: [2, 3, 4, 6, 8, 12], decs: [0.25, 0.5, 0.75] },
  { big: 'week', bigs: 'weeks', small: 'days', size: 7, dens: [7], decs: [] },
  { big: 'year', bigs: 'years', small: 'months', size: 12, dens: [2, 3, 4, 6, 12], decs: [0.25, 0.5, 0.75] },
];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const word = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const sOpt = t => ({ html: t, value: t });

function convert(level) {
  const u = pick(PAIRS);
  const kind = level <= 4 ? pick(['whole', 'frac']) : pick(['frac', 'dec', 'mixed', 'back']);
  if (kind === 'whole' || (kind === 'dec' && !u.decs.length)) {
    const n = rand(2, 9), m = rand(1, u.size - 1);
    const ans = n * u.size + m;
    return {
      prompt: `How many ${u.small} are in ${n} ${u.bigs} ${m} ${m === 1 ? u.small.slice(0, -1) : u.small}?`,
      answer: ans,
      choices: choose(ans, [n * 100 + m, n * 10 + m, ans + u.size, ans - u.size, n * u.size]),
      explanation: `1 ${u.big} = ${u.size} ${u.small}. ${n} × ${u.size} = ${n * u.size}, then add ${m}: ${ans} ${u.small}.`,
    };
  }
  if (kind === 'frac') {
    const d = pick(u.dens);
    let n = rand(1, d - 1);
    while (gcd(n, d) !== 1) n = rand(1, d - 1);
    const ans = (u.size / d) * n;
    return {
      prompt: `How many ${u.small} are in ${frac(n, d).html} of ${u.big === 'hour' ? 'an' : 'a'} ${u.big}?`,
      speak: `How many ${u.small} are in ${fracWords(n, d)} of a ${u.big}?`,
      answer: ans,
      choices: choose(ans, [u.size / d, ans + u.size / d, u.size - ans, n * 10, ans * 2, u.size, ans + 1, n + d]),
      explanation: `1 ${u.big} = ${u.size} ${u.small}. ${u.size} ÷ ${d} = ${u.size / d}, and ${n} × ${u.size / d} = ${ans} ${u.small}.`,
    };
  }
  if (kind === 'dec' || kind === 'mixed') {
    const whole = rand(1, level >= 8 ? 9 : 4);
    const part = u.decs.length ? pick(u.decs) : 0;
    const x = whole + part;
    const ans = Math.round(x * u.size);
    const shown = String(x);
    return {
      prompt: `How many ${u.small} are in ${shown} ${u.bigs}?`,
      answer: ans,
      choices: choose(ans, [whole * u.size + Math.round(part * 100), whole * 100 + Math.round(part * 100), ans + u.size, whole * u.size]),
      explanation: `1 ${u.big} = ${u.size} ${u.small}. ${shown} × ${u.size} = ${ans} ${u.small}${part ? ` (${whole} × ${u.size} = ${whole * u.size}, and ${part} × ${u.size} = ${Math.round(part * u.size)})` : ''}.`,
    };
  }
  // back: small units to big and small, as words
  const n = rand(1, 9), m = rand(1, u.size - 1);
  const total = n * u.size + m;
  const say = (a, b) => `${word(a, u.big, u.bigs)} ${word(b, u.small.slice(0, -1), u.small)}`;
  const ans = say(n, m);
  const wrong = [say(Math.floor(total / 100), total % 100), say(n + 1, m), say(n, (m + 10) % u.size || 1), say(Math.floor(total / 10), total % 10), say(n - 1 || n + 2, m)];
  return {
    prompt: `Change ${total} ${u.small} into ${u.bigs} and ${u.small}.`,
    answer: ans,
    choices: withDistractors(sOpt(ans), wrong.filter(w => w !== ans && !w.startsWith('0 ')).map(sOpt), 4, x => x.value),
    choiceClass: 'words two',
    explanation: `${total} ÷ ${u.size} = ${n} remainder ${m}. So ${total} ${u.small} = ${ans}.`,
  };
}

/** Add or take away two amounts of time, like 2 days 15 hours + 1 day 18 hours. */
function addTime(level) {
  const u = pick(PAIRS);
  const small1 = u.small.slice(0, -1);
  const say = t => `${word(Math.floor(t / u.size), u.big, u.bigs)} ${word(t % u.size, small1, u.small)}`;
  const mk = () => rand(1, level >= 8 ? 9 : 5) * u.size + rand(1, u.size - 1);
  let a = mk(), b = mk();
  const plus = Math.random() < 0.5;
  if (!plus) {
    // Make it need borrowing most of the time.
    while (a <= b || (a % u.size >= b % u.size && Math.random() < 0.7)) { a = mk(); b = mk(); }
  }
  if ((plus ? a + b : a - b) % u.size === 0) return addTime(level); // keep "0 days" out of the answers
  const ans = plus ? a + b : a - b;
  const op = plus ? '+' : '−';
  const naive = plus ? (Math.floor(a / u.size) + Math.floor(b / u.size)) * u.size + ((a % u.size) + (b % u.size)) % 100 : Math.abs(Math.floor(a / u.size) - Math.floor(b / u.size)) * u.size + Math.abs((a % u.size) - (b % u.size));
  const wrong = [naive, ans + u.size, ans - u.size, ans + 1, ans - 1].filter(t => t > u.size && t !== ans && t % u.size !== 0);
  return {
    prompt: `Work it out: <b>${say(a)} ${op} ${say(b)}</b>`,
    speak: `${say(a)} ${plus ? 'plus' : 'take away'} ${say(b)}`,
    visual: undefined,
    answer: say(ans),
    choices: withDistractors(sOpt(say(ans)), shuffle(wrong).map(t => sOpt(say(t))), 4, x => x.value),
    choiceClass: 'words two',
    explanation: plus
      ? `Add the ${u.small}: ${a % u.size} + ${b % u.size} = ${(a % u.size) + (b % u.size)}.${(a % u.size) + (b % u.size) >= u.size ? ` That is ${u.size} or more, so change ${u.size} ${u.small} into 1 ${u.big}.` : ''} Then add the ${u.bigs}. Answer: ${say(ans)}.`
      : `${a % u.size < b % u.size ? `You cannot take ${b % u.size} from ${a % u.size}, so change 1 ${u.big} into ${u.size} ${u.small}: ${a % u.size} + ${u.size} = ${(a % u.size) + u.size}. ` : ''}Take away the ${u.small}, then the ${u.bigs}. Answer: ${say(ans)}.`,
  };
}

/** When does it end? Start time plus a duration, on a 12 hour clock. */
function endTime() {
  const sh = rand(1, 6), sm = pick([0, 10, 15, 20, 30, 40, 45, 50]);
  const dh = rand(1, 4), dm = pick([5, 15, 20, 25, 35, 40, 50]);
  const start = sh * 60 + sm, end = start + dh * 60 + dm;
  const clock = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')} p.m.`;
  const ans = clock(end);
  const ev = pick(['A movie', 'A football match', 'A school trip', 'A family picnic', 'A concert']);
  const wrong = [end + 60, end - 60, end + 10, end - 10, start + dh * 100 + dm].filter(t => t < 12 * 60 && t > start && t !== end && t % 60 < 60);
  return {
    prompt: `${ev} starts at ${clock(start)} and lasts ${word(dh, 'hour', 'hours')} ${dm} minutes. What time does it end?`,
    answer: ans,
    choices: withDistractors(sOpt(ans), shuffle(wrong).map(t => sOpt(clock(t))), 4, x => x.value),
    choiceClass: 'words two',
    explanation: `${clock(start)} + ${dh} ${dh === 1 ? 'hour' : 'hours'} = ${clock(start + dh * 60)}. Then + ${dm} minutes = ${ans}.`,
    anim: { kind: 'clock', start: (sh + 12) * 60 + sm, mins: dh * 60 + dm },
  };
}

function clockQuestion(level) {
  if (level >= 6 && Math.random() < 0.3) return endTime();
  if (level >= 5 && Math.random() < 0.5) return addTime(level);
  return convert(level);
}

export default {
  id: 'y5_time',
  mode: 'y5',
  name: 'Time Travel',
  topic: 'Centuries, hours & durations',
  icon: 'hourglass',
  hue: 50,
  gameType: 'choice',
  // st is this child's saved record for the island; st.learn is how far they are through the learning questions.
  generate(level, st = {}) {
    // Hours, minutes, days, weeks and months, mixed in from level 3.
    if (level >= 3 && Math.random() < 0.4) return clockQuestion(level);
    if (level === 7) {
      // Years and months, with more years: 15 years and 7 months.
      const y = rand(10, 25), m = rand(1, 11);
      const ans = y * 12 + m;
      return {
        prompt: `${y} years and ${m} ${m === 1 ? 'month' : 'months'}. How many months is that?`,
        answer: ans,
        choices: choose(ans, [y * 10 + m, y * 12, ans + 12, ans - 12]),
        explanation: `${y} years = ${y} × 12 = ${y * 12} months. Add ${m} more: ${ans} months.`,
      };
    }
    if (level === 8) {
      // Big numbers of years back to decades or centuries: 1 270 years is 127 decades.
      const century = Math.random() < 0.5;
      const n = century ? rand(11, 30) : rand(11, 120);
      const years = n * (century ? 100 : 10);
      const many = century ? 'centuries' : 'decades';
      return {
        prompt: `How many ${many} are in ${fmtNum(years)} years?`,
        answer: n,
        choices: choose(n, [n + 1, n - 1, years / (century ? 10 : 100), n * 10].filter(Number.isInteger)),
        explanation: `1 ${century ? 'century' : 'decade'} is ${century ? 100 : 10} years, so ${fmtNum(years)} ÷ ${century ? 100 : 10} = ${n} ${many}.`,
      };
    }
    if (level === 9) {
      // Harder fractions of a century: 7/20 of a century is 35 years.
      const [n, d] = pick([[3, 20], [7, 20], [9, 20], [13, 20], [17, 20], [2, 25], [6, 25], [11, 25], [3, 50], [21, 50], [37, 50]]);
      const ans = (100 / d) * n;
      return {
        prompt: `What is ${frac(n, d).html} of a century in years?`,
        speak: `What is ${fracWords(n, d)} of a century in years?`,
        answer: ans,
        choices: choose(ans, [100 / d, ans * 10, 100 - ans, ans + 100 / d, ans - 100 / d]),
        explanation: `1 century is 100 years. 100 ÷ ${d} = ${100 / d}, and ${n} × ${100 / d} = ${ans} years.`,
      };
    }
    if (level === 10) {
      // Older buildings, and the tower can have more decades than the temple (so borrow 1 century).
      const age = () => [rand(2, 9), rand(0, 9)];
      let [a, b] = [age(), age()];
      while (a[0] * 100 + a[1] * 10 <= b[0] * 100 + b[1] * 10 || a[1] >= b[1]) [a, b] = [age(), age()];
      const [ya, yb] = [a[0] * 100 + a[1] * 10, b[0] * 100 + b[1] * 10];
      const say = ([c, d]) => `${c} ${c === 1 ? 'century' : 'centuries'} ${d} ${d === 1 ? 'decade' : 'decades'}`;
      return {
        prompt: `A temple is ${say(a)} old. A clock tower is ${say(b)} old. How many years older is the temple?`,
        answer: ya - yb,
        choices: choose(ya - yb, [ya + yb, (a[0] - b[0]) * 100 + Math.abs(a[1] - b[1]) * 10, ya - yb + 10, ya - yb - 10]),
        explanation: `The temple is ${ya} years old and the clock tower is ${yb} years old. ${ya} − ${yb} = ${ya - yb} years.`,
      };
    }
    if (level === 4) {
      // Years and months.
      const y = rand(2, 9);
      if (Math.random() < 0.5) {
        return {
          prompt: `How many months are in ${y} years?`,
          answer: y * 12,
          choices: choose(y * 12, [y * 10, y * 12 + 12, y * 12 - 12, y * 7]),
          explanation: `1 year is 12 months, so ${y} years is ${y} × 12 = ${y * 12} months.`,
        };
      }
      const m = rand(1, 11);
      const ans = y * 12 + m;
      return {
        prompt: `${y} years and ${m} ${m === 1 ? 'month' : 'months'}. How many months is that?`,
        answer: ans,
        choices: choose(ans, [y * 10 + m, y + m, ans + 12, ans - 12]),
        explanation: `${y} years = ${y} × 12 = ${y * 12} months. Add ${m} more: ${ans} months.`,
      };
    }
    if (level === 5) {
      // Fractions of a century or decade: 3/4 of a century is 75 years.
      const century = Math.random() < 0.7;
      const [n, d] = pick(century ? [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [7, 10]] : [[1, 2], [1, 5], [2, 5], [3, 5], [4, 5]]);
      const size = century ? 100 : 10;
      const ans = (size / d) * n;
      const unit = century ? 'century' : 'decade';
      return {
        prompt: `What is ${frac(n, d).html} of a ${unit} in years?`,
        speak: `What is ${fracWords(n, d)} of a ${unit} in years?`,
        answer: ans,
        choices: choose(ans, [size / d, ans * 10, size - ans, (100 / size) * ans, ans + size / d]),
        explanation: `1 ${unit} is ${size} years. ${size} ÷ ${d} = ${size / d}, and ${n} × ${size / d} = ${ans} years.`,
      };
    }
    if (level === 6) {
      // Two steps: change both ages to years, then subtract.
      const age = () => [rand(1, 4), rand(1, 9)];
      let [a, b] = [age(), age()];
      while (a[0] * 100 + a[1] * 10 <= b[0] * 100 + b[1] * 10) [a, b] = [age(), age()];
      const [ya, yb] = [a[0] * 100 + a[1] * 10, b[0] * 100 + b[1] * 10];
      const say = ([c, d]) => `${c} ${c === 1 ? 'century' : 'centuries'} ${d} ${d === 1 ? 'decade' : 'decades'}`;
      return {
        prompt: `A temple is ${say(a)} old. A clock tower is ${say(b)} old. How many years older is the temple?`,
        answer: ya - yb,
        choices: choose(ya - yb, [ya + yb, (a[0] - b[0]) * 100 + Math.abs(a[1] - b[1]) * 10, ya - yb + 10, ya - yb - 10]),
        explanation: `The temple is ${ya} years old and the clock tower is ${yb} years old. ${ya} − ${yb} = ${ya - yb} years.`,
      };
    }
    // Level 1: learn what a decade and a century mean, with the time line, in order.
    if (level === 1) {
      const k = st.learn ?? 0;
      st.learn = k + 1;
      return MEANING[k % MEANING.length]();
    }
    if (level === 2 && Math.random() < 0.5) {
      // One unit at a time: decades or centuries to years, and back.
      const u = pick(UNITS);
      const other = u.years === 10 ? 100 : 10;
      const n = rand(2, 9);
      const years = n * u.years;
      if (Math.random() < 0.5) {
        return {
          prompt: `How many years are in ${n} ${u.many}?`,
          answer: years,
          choices: choose(years, [n * other, years + u.years, years - u.years, n + u.years]),
          explanation: `1 ${u.one} is ${u.years} years, so ${n} ${u.many} is ${n} × ${u.years} = ${fmtNum(years)} years.`,
        };
      }
      return {
        prompt: `How many ${u.many} are in ${fmtNum(years)} years?`,
        answer: n,
        choices: choose(n, [n + 1, n - 1, years / other, n * 10]),
        explanation: `1 ${u.one} is ${u.years} years, so ${fmtNum(years)} ÷ ${u.years} = ${n} ${u.many}.`,
      };
    }
    if (level === 2) {
      // Or mixed units to years: 2 centuries 3 decades, or 4 decades 6 years.
      const big = Math.random() < 0.5;
      const a = rand(1, 9), b = rand(1, 9);
      const [ua, ub, sa, sb] = big ? ['century', 'decade', 100, 10] : ['decade', 'year', 10, 1];
      const ans = a * sa + b * sb;
      const name = (n, u) => `${n} ${n === 1 ? u : u === 'century' ? 'centuries' : `${u}s`}`;
      return {
        prompt: `${name(a, ua)} and ${name(b, ub)}. How many years is that?`,
        answer: ans,
        choices: choose(ans, [a * sb + b * sa, a * 10 + b, ans + sa, ans + sb, a * sa + b]),
        explanation: `${name(a, ua)} = ${fmtNum(a * sa)} years and ${name(b, ub)} = ${b * sb} ${b * sb === 1 ? 'year' : 'years'}. Together: ${fmtNum(ans)} years.`,
      };
    }
    if (Math.random() < 0.5) {
      // How many decades between two years.
      const start = rand(190, 200) * 10;
      const k = rand(2, 9);
      const end = start + k * 10;
      return {
        prompt: `${pick(THINGS)} in ${start}. How many decades old is it in ${end}?`,
        answer: k,
        choices: choose(k, [k * 10, k + 1, k - 1, k + 2]),
        explanation: `From ${start} to ${end} is ${end} − ${start} = ${k * 10} years. 10 years is 1 decade, so it is ${k} decades.`,
      };
    }
    // Take decades away from centuries.
    const c = rand(1, 5), d = rand(1, 9);
    const ans = c * 100 - d * 10;
    return {
      prompt: `${c} ${c === 1 ? 'century' : 'centuries'} take away ${d} ${d === 1 ? 'decade' : 'decades'}. How many years are left?`,
      answer: ans,
      choices: choose(ans, [c * 100 - d, c * 100 + d * 10, ans - 10, ans + 10]),
      explanation: `${c} ${c === 1 ? 'century' : 'centuries'} = ${c * 100} years and ${d} ${d === 1 ? 'decade' : 'decades'} = ${d * 10} years. ${c * 100} − ${d * 10} = ${ans} years.`,
    };
  },
};
