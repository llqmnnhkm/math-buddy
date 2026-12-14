import { rand, pick, shuffle, fmtNum, withDistractors } from './util.js';

// Number Detective (KSSR Year 5, topic 1 Whole numbers): place and digit value up to 1 000 000,
// numbers in words, comparing, number patterns, prime numbers up to 100, estimation,
// mixed operations with and without brackets, finding the unknown, and word problems.
// Level by level: 1 place value, 2 words and comparing, 3 patterns, 4 primes, 5 estimation,
// 6 mixed operations, 7 unknowns, 8 word problems, 9 harder patterns and primes, 10 the hardest of 6 and 7.

const PLACES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands'];
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

/** 0 to 999 in words, Malaysian classroom style: "six hundred and four". */
function upTo999(n) {
  const h = Math.floor(n / 100), r = n % 100;
  const rest = r < 20 ? ONES[r] : `${TENS[Math.floor(r / 10)]}${r % 10 ? ` ${ONES[r % 10]}` : ''}`;
  if (!h) return rest;
  return `${ONES[h]} hundred${r ? ` and ${rest}` : ''}`;
}
/** Up to 1 000 000 in words: 604 020 -> "six hundred and four thousand and twenty". */
export function inWords(n) {
  if (n === 1000000) return 'one million';
  const th = Math.floor(n / 1000), r = n % 1000;
  const a = th ? `${upTo999(th)} thousand` : '';
  const b = r ? (th && r < 100 ? `and ${upTo999(r)}` : upTo999(r)) : '';
  return [a, b].filter(Boolean).join(' ');
}

const opt = v => ({ html: fmtNum(v), value: v });
const choose = (ans, wrong) => withDistractors(opt(ans), shuffle(wrong.filter(x => Number.isInteger(x) && x >= 0 && x !== ans)).map(opt), 4, x => String(x.value));

const isPrime = n => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every(d => n % d);
const PRIMES = Array.from({ length: 100 }, (_, i) => i + 1).filter(isPrime);
const NOT_PRIME = Array.from({ length: 99 }, (_, i) => i + 2).filter(n => !isPrime(n));

/** A 6 digit number with all different digits, so "the digit 7" means one place. */
function sixDigits() {
  const d = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  if (d[0] === 0) [d[0], d[1]] = [d[1], d[0]];
  return Number(d.slice(0, 6).join(''));
}

const KINDS = {
  // 1. Digit value and place.
  place() {
    const n = sixDigits();
    const s = String(n);
    const k = rand(0, 5); // index from the left
    const digit = Number(s[k]);
    const placeIdx = 5 - k;
    if (digit === 0 || Math.random() < 0.4) {
      return {
        prompt: `In <b>${fmtNum(n)}</b>, which digit is in the <b>${PLACES[placeIdx]}</b> place?`,
        speak: `In ${fmtNum(n)}, which digit is in the ${PLACES[placeIdx]} place?`,
        answer: digit,
        choices: choose(digit, shuffle(s.split('').map(Number))),
        choiceClass: 'big',
        explanation: `${fmtNum(n)}: reading from the right, the places are ones, tens, hundreds, thousands, ten thousands, hundred thousands. The ${PLACES[placeIdx]} digit is ${digit}.`,
      };
    }
    const value = digit * 10 ** placeIdx;
    return {
      prompt: `What is the value of the digit <b>${digit}</b> in <b>${fmtNum(n)}</b>?`,
      speak: `What is the value of the digit ${digit} in ${fmtNum(n)}?`,
      answer: value,
      choices: choose(value, [0, 1, 2, 3, 4, 5].filter(p => p !== placeIdx).map(p => digit * 10 ** p)),
      explanation: `The ${digit} is in the ${PLACES[placeIdx]} place, so its value is ${digit} × ${fmtNum(10 ** placeIdx)} = ${fmtNum(value)}.`,
    };
  },
  // 2. Numbers in words, and comparing.
  words() {
    if (Math.random() < 0.5) {
      const n = rand(1, 9) * 100000 + rand(0, 9) * 1000 + pick([0, rand(1, 9) * 10, rand(1, 99)]);
      const s = String(n).split('');
      const swapped = Number([s[0], s[2], s[1], ...s.slice(3)].join(''));
      const wrong = [n + 9000, n - 9000 > 99999 ? n - 9000 : n + 90000, swapped, Number(String(n).replace(/0/, '')) * 10, n + 10, Math.round(n / 10)];
      return {
        prompt: `Which number is <b>${inWords(n)}</b>?`,
        speak: `Which number is ${inWords(n)}?`,
        answer: n,
        choices: choose(n, wrong.filter(x => x < 1000000 && x > 99999)),
        explanation: `${inWords(n)}: the part before "thousand" is ${fmtNum(Math.floor(n / 1000))}, the rest is ${n % 1000}. So it is ${fmtNum(n)}.`,
      };
    }
    const base = rand(1, 9) * 100000;
    const ns = new Set();
    while (ns.size < 4) ns.add(base + rand(0, 99999));
    const list = shuffle([...ns]);
    const big = Math.random() < 0.5;
    const ans = big ? Math.max(...list) : Math.min(...list);
    return {
      prompt: `Which number is the <b>${big ? 'biggest' : 'smallest'}</b>?`,
      answer: ans,
      choices: list.map(opt),
      explanation: `All start with ${fmtNum(base).split(' ')[0]} hundred thousand, so compare the next digits from the left: ${fmtNum(ans)} is the ${big ? 'biggest' : 'smallest'}.`,
    };
  },
  // 3 and 9. Number patterns, going up or down in steps from 1 up to 100 000.
  pattern(hard = false) {
    const step = pick(hard ? [2500, 4000, 12000, 25000, 50000, 75000] : [1, 10, 100, 1000, 5000, 10000, 20000, 100000]);
    const down = Math.random() < 0.5;
    const terms = 5;
    const start = rand(10, 900) * 1000 + (step < 1000 ? rand(0, 999) : 0);
    const seq = Array.from({ length: terms }, (_, i) => start + (down ? -1 : 1) * step * i);
    if (seq.some(x => x < 0 || x > 1000000)) return KINDS.pattern(hard);
    const hole = hard ? rand(1, terms - 1) : terms - 1;
    const ans = seq[hole];
    const shown = seq.map((x, i) => (i === hole ? '<b class="blank">?</b>' : `<b>${fmtNum(x)}</b>`)).join('');
    return {
      prompt: 'What is the missing number in the pattern?',
      visual: `<div class="seq" aria-label="${seq.map((x, i) => (i === hole ? 'blank' : fmtNum(x))).join(', ')}">${shown}</div>`,
      answer: ans,
      choices: choose(ans, [ans + step, ans - step, ans + step * 10, ans - step / 10, ans + 2 * step, ans + 1]),
      explanation: `The numbers go ${down ? 'down' : 'up'} by ${fmtNum(step)} each time, so the missing number is ${fmtNum(ans)}.`,
    };
  },
  // 4 and 9. Prime numbers up to 100.
  prime(hard = false) {
    if (hard && Math.random() < 0.5) {
      const lo = rand(1, 8) * 10;
      const count = PRIMES.filter(p => p > lo && p < lo + 10).length;
      const list = PRIMES.filter(p => p > lo && p < lo + 10);
      return {
        prompt: `How many prime numbers are there between ${lo} and ${lo + 10}?`,
        answer: count,
        choices: choose(count, [0, 1, 2, 3, 4, 5]),
        choiceClass: 'big',
        explanation: list.length ? `They are ${list.join(', ')}. Each can only be divided by 1 and itself.` : `There are none! Every number from ${lo + 1} to ${lo + 9} can be divided by something other than 1 and itself.`,
      };
    }
    const wantPrime = Math.random() < 0.6;
    const ans = wantPrime ? pick(PRIMES.filter(p => p > (hard ? 30 : 2))) : pick(NOT_PRIME.filter(n => n % 2 && n % 5)); // odd, not ending in 5: harder to spot
    const others = wantPrime ? shuffle(NOT_PRIME.filter(n => n % 2 && n > 8)).slice(0, 3) : shuffle(PRIMES.filter(p => p > 10)).slice(0, 3);
    const factor = n => Array.from({ length: n - 2 }, (_, i) => i + 2).find(d => n % d === 0);
    return {
      prompt: wantPrime ? 'Which one is a prime number?' : 'Which one is NOT a prime number?',
      answer: ans,
      choices: shuffle([ans, ...others]).map(opt),
      choiceClass: 'big',
      explanation: wantPrime
        ? `${ans} can only be divided by 1 and ${ans}, so it is prime. The others can be divided by other numbers too.`
        : `${ans} = ${factor(ans)} × ${ans / factor(ans)}, so it is not prime. A prime number can only be divided by 1 and itself.`,
    };
  },
  // 5. Estimate by rounding first.
  estimate() {
    const place = pick([1000, 10000, 100000]);
    const a = rand(2, 9) * place + rand(-place / 2 + 1, place / 2 - 1);
    const b = rand(1, 9) * place + rand(-place / 2 + 1, place / 2 - 1);
    const add = Math.random() < 0.6 || a <= b;
    const ra = Math.round(a / place) * place, rb = Math.round(b / place) * place;
    const ans = add ? ra + rb : ra - rb;
    if (ans <= 0 || ra + rb > 1000000) return KINDS.estimate();
    const exact = add ? a + b : a - b;
    return {
      prompt: `Estimate <b>${fmtNum(a)} ${add ? '+' : '−'} ${fmtNum(b)}</b> by rounding each number to the nearest ${fmtNum(place)}.`,
      speak: `Estimate ${fmtNum(a)} ${add ? 'plus' : 'minus'} ${fmtNum(b)} by rounding each number to the nearest ${fmtNum(place)}.`,
      answer: ans,
      choices: choose(ans, [ans + place, ans - place, Math.round(exact / 100) * 100, ans + 2 * place]),
      explanation: `${fmtNum(a)} rounds to ${fmtNum(ra)} and ${fmtNum(b)} rounds to ${fmtNum(rb)}. ${fmtNum(ra)} ${add ? '+' : '−'} ${fmtNum(rb)} = ${fmtNum(ans)}. The exact answer, ${fmtNum(exact)}, is close.`,
    };
  },
  // 6 and 10. Mixed operations, with and without brackets.
  mixed(hard = false) {
    const forms = hard ? ['(a+b)*c', '(a-b)/c', 'a-b*c', 'a+b/c', '(a+b)/c-d'] : ['(a+b)*c', '(a-b)/c', 'a+b*c', 'a-b/c'];
    const f = pick(forms);
    let a, b, c, d = 0, ans, text, why, slip;
    const c1 = rand(2, hard ? 12 : 9);
    if (f === '(a+b)*c') { a = rand(10, 99) * 100; b = rand(10, 99) * 100; c = c1; ans = (a + b) * c; slip = a + b * c; text = `(${fmtNum(a)} + ${fmtNum(b)}) × ${c}`; why = `Brackets first: ${fmtNum(a)} + ${fmtNum(b)} = ${fmtNum(a + b)}. Then × ${c} = ${fmtNum(ans)}.`; }
    if (f === '(a-b)/c') { c = c1; const q = rand(100, 9999); const diff = q * c; b = rand(10, 99) * 100; a = diff + b; ans = q; slip = a - b / c; text = `(${fmtNum(a)} − ${fmtNum(b)}) ÷ ${c}`; why = `Brackets first: ${fmtNum(a)} − ${fmtNum(b)} = ${fmtNum(diff)}. Then ÷ ${c} = ${fmtNum(ans)}.`; }
    if (f === 'a+b*c') { a = rand(10, 500) * 100; b = rand(10, 999); c = c1; ans = a + b * c; slip = (a + b) * c; text = `${fmtNum(a)} + ${fmtNum(b)} × ${c}`; why = `Multiply first: ${fmtNum(b)} × ${c} = ${fmtNum(b * c)}. Then ${fmtNum(a)} + ${fmtNum(b * c)} = ${fmtNum(ans)}.`; }
    if (f === 'a-b*c') { b = rand(10, 999); c = c1; a = b * c + rand(10, 500) * 100; ans = a - b * c; slip = (a - b) * c; text = `${fmtNum(a)} − ${fmtNum(b)} × ${c}`; why = `Multiply first: ${fmtNum(b)} × ${c} = ${fmtNum(b * c)}. Then ${fmtNum(a)} − ${fmtNum(b * c)} = ${fmtNum(ans)}.`; }
    if (f === 'a+b/c' || f === 'a-b/c') { c = c1; b = c * rand(100, 9999); a = rand(20, 500) * 100 + (f === 'a-b/c' ? b / c : 0); ans = f === 'a+b/c' ? a + b / c : a - b / c; slip = f === 'a+b/c' ? Math.round((a + b) / c) : Math.round((a - b) / c); text = `${fmtNum(a)} ${f === 'a+b/c' ? '+' : '−'} ${fmtNum(b)} ÷ ${c}`; why = `Divide first: ${fmtNum(b)} ÷ ${c} = ${fmtNum(b / c)}. Then ${fmtNum(a)} ${f === 'a+b/c' ? '+' : '−'} ${fmtNum(b / c)} = ${fmtNum(ans)}.`; }
    if (f === '(a+b)/c-d') { c = c1; const q = rand(1000, 9999); const sum = q * c; a = rand(Math.ceil(sum / 3), Math.floor(sum / 2)); b = sum - a; d = rand(100, q - 100); ans = q - d; slip = a + b / c - d; text = `(${fmtNum(a)} + ${fmtNum(b)}) ÷ ${c} − ${fmtNum(d)}`; why = `Brackets first: ${fmtNum(a)} + ${fmtNum(b)} = ${fmtNum(sum)}. Then ÷ ${c} = ${fmtNum(q)}. Then − ${fmtNum(d)} = ${fmtNum(ans)}.`; }
    if (ans < 0 || ans > 1000000 || !Number.isInteger(ans)) return KINDS.mixed(hard);
    return {
      prompt: `Work it out: <b>${text}</b>`,
      speak: `Work it out: ${text.replace(/×/g, 'times').replace(/÷/g, 'divided by').replace(/−/g, 'minus').replace(/\(/g, 'open bracket ').replace(/\)/g, ' close bracket')}`,
      answer: ans,
      choices: choose(ans, [Math.round(slip), ans + 100, ans - 100, ans * 10, ans + c]),
      explanation: `${why} Remember: brackets first, then × and ÷, then + and −.`,
    };
  },
  // 7 and 10. Find the unknown in multiplication and division.
  unknown(hard = false) {
    const form = pick(['?*b=c', 'a*?=c', '?/b=c', 'a/?=c']);
    const b = hard ? rand(11, 99) : rand(2, 12);
    const k = hard ? rand(100, 9999) : rand(10, 999) * pick([1, 10, 100]);
    let text, ans, check;
    if (form === '?*b=c') { ans = k; text = `<span class="blank">?</span> × ${b} = ${fmtNum(k * b)}`; check = `${fmtNum(k * b)} ÷ ${b} = ${fmtNum(k)}`; }
    if (form === 'a*?=c') { ans = k; text = `${b} × <span class="blank">?</span> = ${fmtNum(k * b)}`; check = `${fmtNum(k * b)} ÷ ${b} = ${fmtNum(k)}`; }
    if (form === '?/b=c') { ans = k * b; text = `<span class="blank">?</span> ÷ ${b} = ${fmtNum(k)}`; check = `${fmtNum(k)} × ${b} = ${fmtNum(k * b)}`; }
    if (form === 'a/?=c') { ans = b; text = `${fmtNum(k * b)} ÷ <span class="blank">?</span> = ${fmtNum(k)}`; check = `${fmtNum(k * b)} ÷ ${fmtNum(k)} = ${b}`; }
    if (ans > 1000000 || k * b > 1000000) return KINDS.unknown(hard);
    return {
      prompt: `Find the missing number: <b>${text}</b>`,
      speak: `Find the missing number.`,
      answer: ans,
      choices: choose(ans, [ans * 10, Math.round(ans / 10), ans + 1, ans - 1, ans + b, k * b]),
      explanation: `Use the opposite operation: ${check}.`,
    };
  },
  // 8. Two step word problems with whole numbers.
  story() {
    const s = pick([
      () => { const boxes = rand(12, 48), each = rand(150, 950), sold = rand(1000, boxes * each - 1000); const ans = boxes * each - sold; return [`A factory packs ${boxes} boxes with ${fmtNum(each)} pencils each. It sells ${fmtNum(sold)} pencils. How many pencils are left?`, ans, [boxes * each, ans + each, ans - 100, boxes * each + sold], `${boxes} × ${fmtNum(each)} = ${fmtNum(boxes * each)} pencils. ${fmtNum(boxes * each)} − ${fmtNum(sold)} = ${fmtNum(ans)}.`]; },
      () => { const total = rand(200, 900) * 100, kept = rand(10, 90) * 100, n = pick([4, 5, 8, 10, 20, 25]); const share = total - kept; if (share % n) return null; const ans = share / n; return [`A school has RM${fmtNum(total)}. It keeps RM${fmtNum(kept)} and shares the rest equally among ${n} classes. How much does each class get (in RM)?`, ans, [total / n, ans + kept, ans * 10, Math.round(ans / 10)], `RM${fmtNum(total)} − RM${fmtNum(kept)} = RM${fmtNum(share)}. RM${fmtNum(share)} ÷ ${n} = RM${fmtNum(ans)}.`]; },
      () => { const a = rand(100, 400) * 1000 + rand(0, 999), b = rand(50, 300) * 1000 + rand(0, 999), c = rand(10, 90) * 1000; const ans = a + b - c; return [`A stadium sold ${fmtNum(a)} tickets on Saturday and ${fmtNum(b)} on Sunday. ${fmtNum(c)} tickets were refunded. How many tickets were kept?`, ans, [a + b, a + b + c, ans + 1000, a - b], `${fmtNum(a)} + ${fmtNum(b)} = ${fmtNum(a + b)}. ${fmtNum(a + b)} − ${fmtNum(c)} = ${fmtNum(ans)}.`]; },
    ]);
    const r = s();
    if (!r || r[1] > 1000000 || r[1] <= 0) return KINDS.story();
    const [prompt, ans, wrong, why] = r;
    return { prompt, answer: ans, choices: choose(ans, wrong), explanation: why };
  },
};

const BY_LEVEL = {
  1: () => KINDS.place(),
  2: () => KINDS.words(),
  3: () => KINDS.pattern(),
  4: () => KINDS.prime(),
  5: () => KINDS.estimate(),
  6: () => KINDS.mixed(),
  7: () => KINDS.unknown(),
  8: () => KINDS.story(),
  9: () => (Math.random() < 0.5 ? KINDS.pattern(true) : KINDS.prime(true)),
  10: () => (Math.random() < 0.5 ? KINDS.mixed(true) : KINDS.unknown(true)),
};

export default {
  id: 'y5_number',
  mode: 'y5',
  name: 'Number Detective',
  topic: 'Place value, primes & patterns',
  icon: 'detective',
  hue: 275,
  gameType: 'choice',
  generate(level) {
    // Mostly this level's kind, sometimes an earlier one to keep it fresh.
    const lv = level > 1 && Math.random() < 0.35 ? rand(1, level - 1) : level;
    return BY_LEVEL[lv]();
  },
};
