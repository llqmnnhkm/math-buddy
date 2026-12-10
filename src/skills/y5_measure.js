import { rand, pick, fmtNum, frac, fracWords, malay, dec, unitChoices } from './util.js';

// Measurement (KSSR Year 5, topic 5): length, mass and volume of liquid, changing units.
const WORD = { km: 'kilometre', m: 'metre', cm: 'centimetre', mm: 'millimetre', kg: 'kilogram', g: 'gram', 'ℓ': 'litre', 'mℓ': 'millilitre' };
const MS = { km: 'kilometer', m: 'meter', cm: 'sentimeter', mm: 'milimeter', kg: 'kilogram', g: 'gram', 'ℓ': 'liter', 'mℓ': 'mililiter' };
const PAIRS = [['km', 'm', 1000], ['m', 'cm', 100], ['cm', 'mm', 10], ['kg', 'g', 1000], ['ℓ', 'mℓ', 1000]];
const NAMES = ['Aiman', 'Mei Ling', 'Priya', 'Farah', 'Daniel', 'Siti', 'Arjun', 'Hana'];

// Read aloud with whole words: "2 kg" -> "2 kilograms", "1 m" -> "1 metre". Litres use the textbook ℓ.
const say = text => text.replace(/<[^>]+>/g, '').replace(/(\b1 )?(?<![\wℓ])(km|kg|mℓ|mm|cm|ℓ|m|g)(?![\wℓ])/g, (_, one, u) => (one ? `${one}${WORD[u]}` : `${WORD[u]}s`));
const choose = unitChoices;

const ask = (prompt, rest) => ({ prompt, speak: say(prompt), ...rest });

// An amount of the small unit that is not a whole number of the big unit, with at most 2 decimal places in the big unit.
function oddAmount(f) {
  const step = f >= 100 ? f / 100 : 1;
  let n;
  do n = rand(1, 9 * f / step) * step;
  while (n % f === 0 || n < f / 10);
  return n;
}

export default {
  id: 'y5_measure',
  mode: 'y5',
  name: 'Measure Up',
  topic: 'Length, mass & volume',
  icon: 'ruler',
  hue: 120,
  gameType: 'choice',
  generate(level) {
    const [big, small, f] = pick(PAIRS);
    const rule = `1 ${big} is ${fmtNum(f)} ${small}`;

    if (level === 7) {
      // Two units to the small one, with bigger numbers: 34 km 75 m = 34 075 m.
      const a = rand(10, 99);
      const b = f > 10 && Math.random() < 0.5 ? rand(1, f / 10 - 1) : rand(1, f - 1);
      const ans = a * f + b;
      return ask(`Change <b>${a} ${big} ${b} ${small}</b> to ${small}.`, {
        answer: ans,
        choices: choose(ans, [Number(`${a}${b}`), a * f + b * 10, a * f * 10 + b, ans + f, ans - f], small),
        explanation: `${a} ${big} is ${fmtNum(a * f)} ${small}. Add ${b} ${small}: ${fmtNum(a * f)} + ${b} = ${fmtNum(ans)} ${small}.`,
      });
    }
    if (level === 8 || level === 9) {
      // Bigger decimals both ways: 23.07 kg = 23 070 g (level 8), and 45 060 g = 45.06 kg (level 9).
      const step = f >= 100 ? f / 100 : 1;
      let amt;
      do amt = rand(10 * f / step, 99 * f / step) * step; while (amt % f === 0);
      const x = dec(amt / f);
      if (level === 8) {
        return ask(`Change <b>${x} ${big}</b> to ${small}.`, {
          answer: amt,
          choices: choose(amt, [amt / 10, amt * 10, Number(x.replace('.', '')), amt + f, amt - f], small),
          explanation: `${rule}, so ${x} ${big} is ${x} × ${fmtNum(f)} = ${fmtNum(amt)} ${small}.`,
        });
      }
      const whole = Math.floor(amt / f);
      return ask(`Change <b>${fmtNum(amt)} ${small}</b> to ${big}.`, {
        answer: x,
        choices: choose(x, [amt / 100, amt / 10, whole + (amt % f) / (f * 10), whole + 1, amt / f + 1], big),
        explanation: `${rule}, so divide by ${fmtNum(f)}: ${fmtNum(amt)} ÷ ${fmtNum(f)} = ${x} ${big}.`,
      });
    }
    if (level === 10) {
      // Two step stories with bigger numbers.
      const who = pick(NAMES);
      const story = rand(1, 3);
      if (story === 1) {
        const m = rand(6, 20), c = rand(11, 79) * 5;
        const ans = m * 100 - c;
        return ask(`A ribbon is ${m} m long. ${who} cuts off ${c} cm. How many cm of ribbon are left?`, {
          answer: ans,
          choices: choose(ans, [m * 100 + c, m * 10 - c, ans + 10, ans - 10, ans + 100], 'cm'),
          explanation: `${m} m is ${m * 100} cm. ${m * 100} − ${c} = ${ans} cm.`,
        });
      }
      if (story === 2) {
        const n = rand(4, 12), g = pick([125, 375, 625, 875, 1250, 1750]);
        const ans = dec((n * g) / 1000);
        return ask(`${who} buys ${n} packets of flour. Each packet is ${fmtNum(g)} g. How many kg of flour is that?`, {
          answer: ans,
          choices: choose(ans, [(n * g) / 100, (n * g) / 10000, (n * g) / 1000 + 1, (n * g) / 1000 + 0.5, n + g / 1000], 'kg'),
          explanation: `${n} × ${fmtNum(g)} g = ${fmtNum(n * g)} g. ${fmtNum(n * g)} ÷ 1 000 = ${ans} kg.`,
        });
      }
      let l, k;
      do { l = rand(2, 6); k = pick([3, 6, 8, 12, 16, 20, 25, 40]); } while ((l * 1000) % k);
      const ans = (l * 1000) / k;
      return ask(`A jug holds ${l} ℓ of juice. ${who} pours it equally into ${k} cups. How many mℓ are in each cup?`, {
        answer: ans,
        choices: choose(ans, [(l * 100) / k, ans * 10, ans / 10, ans + 50, ans - 50].filter(v => v > 0), 'mℓ'),
        explanation: `${l} ℓ is ${fmtNum(l * 1000)} mℓ. ${fmtNum(l * 1000)} ÷ ${k} = ${ans} mℓ.`,
      });
    }

    if (level === 1) {
      // Big unit to small: 4 km = 4 000 m.
      const x = rand(1, 9);
      return ask(`Change <b>${x} ${big}</b> to ${small}.`, {
        answer: x * f,
        choices: choose(x * f, [x * f * 10, x * f / 10, x * 10, x * 100, x * 1000, x + f], small),
        // The learning level names the units in Malay too: km (kilometer), cm (sentimeter).
        explanation: `1 ${big}${malay(MS[big])} is ${fmtNum(f)} ${small}${malay(MS[small])}, so ${x} ${big} is ${x} × ${fmtNum(f)} = ${fmtNum(x * f)} ${small}.`,
      });
    }

    if (level === 2) {
      const a = rand(1, 9);
      if (Math.random() < 0.5) {
        // Small unit to big: 6 000 g = 6 kg.
        return ask(`Change <b>${fmtNum(a * f)} ${small}</b> to ${big}.`, {
          answer: a,
          choices: choose(a, [a * 10, a * 100, a * f, a + 1, a - 1], big),
          explanation: `${rule}, so ${fmtNum(a * f)} ${small} is ${fmtNum(a * f)} ÷ ${fmtNum(f)} = ${a} ${big}.`,
        });
      }
      // Two units to the small one. A small part like 50 g catches "2 kg 50 g = 250 g".
      const b = f > 10 && Math.random() < 0.4 ? rand(1, f / 10 - 1) : rand(1, f - 1);
      const ans = a * f + b;
      return ask(`Change <b>${a} ${big} ${b} ${small}</b> to ${small}.`, {
        answer: ans,
        choices: choose(ans, [Number(`${a}${b}`), a * f + b * 10, a * f * 10 + b, ans + f, a + b], small),
        explanation: `${a} ${big} is ${fmtNum(a * f)} ${small}. Add ${b} ${small}: ${fmtNum(a * f)} + ${b} = ${fmtNum(ans)} ${small}.`,
      });
    }

    if (level === 3) {
      // Decimal of the big unit to the small unit: 2.35 kg = 2 350 g.
      const ans = oddAmount(f);
      const x = dec(ans / f);
      return ask(`Change <b>${x} ${big}</b> to ${small}.`, {
        answer: ans,
        choices: choose(ans, [ans / 10, ans * 10, Number(x.replace('.', '')), ans + f, ans - f, ans * 100], small),
        explanation: `${rule}, so ${x} ${big} is ${x} × ${fmtNum(f)} = ${fmtNum(ans)} ${small}.`,
      });
    }

    if (level === 4) {
      // Fraction of the big unit: 3/4 km = 750 m.
      const dens = { 10: [2, 5, 10], 100: [2, 4, 5, 10], 1000: [2, 4, 5, 8, 10] }[f];
      const d = pick(dens);
      const n = pick([1, 3, 7, 9].filter(k => k < d && (d % 2 || k % 2) && (d % 5 || k % 5)).concat(d === 5 ? [2, 4] : []));
      const ans = (f / d) * n;
      const fr = frac(n, d).html;
      return {
        prompt: `Change <b>${fr} ${big}</b> to ${small}.`,
        speak: `Change ${fracWords(n, d)} of a ${WORD[big]} to ${WORD[small]}s.`,
        answer: ans,
        choices: choose(ans, [f / d, f - ans, ans * 10, ans / 10, n * 10 + d, ans + f / d, ans * 100], small),
        explanation: `${rule}. ${fmtNum(f)} ÷ ${d} = ${f / d}, and ${n} × ${f / d} = ${fmtNum(ans)} ${small}.`,
      };
    }

    if (level === 5) {
      // Small unit to a decimal of the big unit: 2 350 g = 2.35 kg.
      const amt = oddAmount(f);
      const ans = dec(amt / f);
      const whole = Math.floor(amt / f);
      return ask(`Change <b>${fmtNum(amt)} ${small}</b> to ${big}.`, {
        answer: ans,
        choices: choose(ans, [amt / 100, amt / 10, whole + (amt % f) / (f * 10), (amt / f) * 10, whole + 1, amt / f + 1, amt], big),
        explanation: `${rule}, so divide by ${fmtNum(f)}: ${fmtNum(amt)} ÷ ${fmtNum(f)} = ${ans} ${big}.`,
      });
    }

    // Level 6: two steps, in a story.
    const who = pick(NAMES);
    const story = rand(1, 3);
    if (story === 1) {
      const m = rand(2, 5), c = rand(3, 19) * 5;
      const ans = m * 100 - c;
      return ask(`A ribbon is ${m} m long. ${who} cuts off ${c} cm. How many cm of ribbon are left?`, {
        answer: ans,
        choices: choose(ans, [m * 100 + c, m * 10 - c, ans + 10, ans - 10, 100 - c], 'cm'),
        explanation: `${m} m is ${m * 100} cm. ${m * 100} − ${c} = ${ans} cm.`,
      });
    }
    if (story === 2) {
      const n = rand(2, 6), g = pick([250, 500, 750, 1250]);
      const ans = dec((n * g) / 1000);
      return ask(`${who} buys ${n} packets of flour. Each packet is ${fmtNum(g)} g. How many kg of flour is that?`, {
        answer: ans,
        choices: choose(ans, [(n * g) / 100, (n * g) / 10000, (n * g) / 1000 + 1, n + g / 1000, (n * g) / 1000 + 0.5], 'kg'),
        explanation: `${n} × ${fmtNum(g)} g = ${fmtNum(n * g)} g. ${fmtNum(n * g)} ÷ 1 000 = ${ans} kg.`,
      });
    }
    const l = rand(1, 3), k = pick([2, 4, 5, 8, 10]);
    const ans = (l * 1000) / k;
    return ask(`A jug holds ${l} ℓ of juice. ${who} pours it equally into ${k} cups. How many mℓ are in each cup?`, {
      answer: ans,
      choices: choose(ans, [(l * 100) / k, ans * 10, l * 1000, ans / 10, ans + 50], 'mℓ'),
      explanation: `${l} ℓ is ${fmtNum(l * 1000)} mℓ. ${fmtNum(l * 1000)} ÷ ${k} = ${ans} mℓ.`,
    });
  },
};
