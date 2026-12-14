import { rand, pick, shuffle, rm, withDistractors } from './util.js';
import { icon } from '../icons.js';

// Money (KSSR Year 5, topic 3), set at a night market stall. Prices are in sen.
const FOOD = [
  ['roti canai', 150], ['teh tarik', 220], ['nasi lemak', 350],
  ['kuih', 80], ['air sirap', 180], ['ais kacang', 450],
  ['murtabak', 700], ['apam balik', 300], ['cendol', 400], ['satay (5 sticks)', 500],
];
// Whole ringgit prices, for discounts and savings.
const SALE = [
  ['wau kite', 25], ['batik scarf', 40], ['storybook', 12], ['school bag', 45],
  ['pair of sandals', 20], ['toy car', 16], ['water bottle', 18], ['badminton racket', 60],
];
// Savings and investment (KSSR Year 5, 3.4).
const SAVINGS = ['a savings account', 'a fixed deposit', 'a piggy bank'];
const INVESTMENTS = ['shares', 'unit trusts', 'gold', 'a house to rent out'];
// Things bought on credit (instalments), with the cash price in ringgit.
const CREDIT = [['bicycle', 600], ['laptop', 2400], ['fridge', 1800], ['motorcycle', 4800], ['television', 1500], ['sofa', 1200]];

/** Year 5 money ideas: savings and investment, simple and compound interest, credit and debt. */
function finance(level, name, choose) {
  const kinds = level <= 5 ? ['which', 'simple'] : level <= 7 ? ['simple', 'credit', 'debt', 'which'] : ['simple', 'compound', 'credit', 'debt'];
  const kind = pick(kinds);
  if (kind === 'which') {
    const inv = Math.random() < 0.5;
    const ans = pick(inv ? INVESTMENTS : SAVINGS);
    const others = shuffle(inv ? SAVINGS : INVESTMENTS).slice(0, 3);
    return {
      prompt: `Which one is ${inv ? 'an <b>investment</b>' : '<b>savings</b>'}?`,
      speak: `Which one is ${inv ? 'an investment' : 'savings'}?`,
      answer: ans,
      choices: shuffle([ans, ...others]).map(t => ({ html: t, value: t })),
      choiceClass: 'words two',
      explanation: inv
        ? `An investment (like ${INVESTMENTS.slice(0, 3).join(', ')}) can grow more, but it has a risk: you can also lose money. Savings are kept safe.`
        : `Savings (like ${SAVINGS.join(', ')}) keep money safe with little or no risk. Investments can grow more but you can lose money.`,
    };
  }
  if (kind === 'simple') {
    const p = rand(level >= 8 ? 10 : 2, level >= 8 ? 100 : 30) * 10000; // RM200 to RM10 000, in sen
    const r = rand(2, 6);
    const years = level <= 5 ? 1 : rand(2, 5);
    const ans = (p * r * years) / 100;
    return {
      prompt: `${name} saves ${rm(p)} in a bank. The bank pays ${r}% simple interest a year. How much interest does ${name} get after ${years} year${years > 1 ? 's' : ''}?`,
      answer: ans,
      choices: choose(ans, [(p * r) / 100, p + ans, ans + p / 100, (p * (r + 1) * years) / 100, ans * 2]),
      explanation: `Interest for one year: ${r}% of ${rm(p)} = ${rm((p * r) / 100)}.${years > 1 ? ` For ${years} years: ${years} × ${rm((p * r) / 100)} = ${rm(ans)}.` : ''} Simple interest is the same every year.`,
    };
  }
  if (kind === 'compound') {
    const k = rand(1, 10) * 10, p = k * 10000; // RM1 000 to RM10 000, so the answer is whole sen
    const r = pick([2, 3, 4, 5, 10]);
    const y1 = p + (p * r) / 100;
    const ans = k * (100 + r) * (100 + r); // in sen
    return {
      prompt: `${name} puts ${rm(p)} in a bank that pays ${r}% compound interest a year. How much money is in the account after 2 years?`,
      answer: ans,
      choices: choose(ans, [p + (2 * p * r) / 100, y1, ans + (p * r) / 100, (p * r * 2) / 100]),
      explanation: `Year 1: ${rm(p)} + ${r}% = ${rm(y1)}. Year 2 the interest is on the new amount: ${rm(y1)} + ${r}% of ${rm(y1)} = ${rm(ans)}. That is more than simple interest (${rm(p + (2 * p * r) / 100)}).`,
    };
  }
  if (kind === 'credit') {
    const [n, cash] = pick(CREDIT);
    const months = pick([6, 10, 12, 18, 24]);
    const deposit = cash / 10 * 100;
    const extra = rand(1, 4) * months * 500; // extra cost spread over the months
    const monthly = (cash * 100 - deposit + extra) / months;
    if (!Number.isInteger(monthly)) return finance(level, name, choose);
    const creditPrice = deposit + monthly * months;
    const ans = creditPrice - cash * 100;
    return {
      prompt: `A ${n} costs ${rm(cash * 100)} in cash. On credit, you pay ${rm(deposit)} first, then ${rm(monthly)} a month for ${months} months. How much more is the credit price than the cash price?`,
      answer: ans,
      choices: choose(ans, [creditPrice, monthly * months, ans + deposit, ans - monthly, monthly * months - cash * 100]),
      explanation: `Credit price: ${rm(deposit)} + ${months} × ${rm(monthly)} = ${rm(creditPrice)}. Cash price: ${rm(cash * 100)}. Credit costs ${rm(creditPrice)} − ${rm(cash * 100)} = ${rm(ans)} more, so paying cash is cheaper.`,
    };
  }
  // debt: months to clear
  const pay = pick([50, 80, 100, 120, 150, 200, 250]) * 100;
  const months = rand(3, level >= 8 ? 24 : 12);
  const debt = pay * months;
  const mo = v => ({ html: `${v} months`, value: v });
  return {
    prompt: `${name} owes ${rm(debt)}. ${name} pays back ${rm(pay)} every month. How many months until the debt is cleared?`,
    answer: months,
    choices: withDistractors(mo(months), shuffle([months + 1, months - 1, months + 2, months * 2, months + 6].filter(x => x > 0)).map(mo), 4, x => String(x.value)),
    explanation: `${rm(debt)} ÷ ${rm(pay)} = ${months}. It takes ${months} months. Owing money is debt, so borrow only what you can pay back.`,
  };
}

const NAMES = ['Aiman', 'Mei Ling', 'Priya', 'Farah', 'Daniel', 'Siti', 'Arjun', 'Hana'];

export default {
  id: 'y5_money',
  mode: 'y5',
  name: 'Night Market',
  topic: 'Money, interest & credit',
  icon: 'storefront',
  hue: 160,
  gameType: 'choice',
  generate(level) {
    const name = pick(NAMES);
    // Level 10: a bigger shop, 3 or 4 things with quantities, paid with a big note.
    const count = level === 1 ? 2 : level === 10 ? rand(3, 4) : rand(2, 3);
    const items = shuffle(FOOD).slice(0, count).map(([n, p]) => ({ n, p, q: level === 3 ? rand(1, 4) : level === 10 ? rand(2, 5) : 1 }));
    const total = items.reduce((s, it) => s + it.p * it.q, 0);
    const lines = items.map(it => `<div class="rline"><span>${it.q > 1 ? `${it.q} × ` : ''}${it.n}</span><span>${it.q > 1 ? `${it.q} × ` : ''}${rm(it.p)}</span></div>`).join('');
    const receipt = `<div class="receipt"><div class="rhead">${icon('storefront')} Night Market</div>${lines}</div>`;
    const opt = v => ({ html: rm(v), value: v });
    const near = v => [v + 10, v - 10, v + 50, v - 50, v + 100, v - 100, v + 20].filter(x => x > 0);
    const choose = (ans, wrong) => withDistractors(opt(ans), shuffle(wrong.filter(x => x > 0 && x !== ans)).map(opt), 4, x => String(x.value));
    if (level >= 4 && Math.random() < 0.35) return finance(level, name, choose);
    const slip = (...rows) => `<div class="receipt"><div class="rhead">${icon('storefront')} Night Market</div>${rows.map(([l, r]) => `<div class="rline"><span>${l}</span><span>${r}</span></div>`).join('')}</div>`;

    if (level === 4 || level === 7) {
      // Price of one from the total: 4 roti canai cost RM6.00. Level 7 buys 7 to 12.
      const [n, p] = pick(FOOD.filter(([f]) => !f.includes('(')));
      const q = level === 7 ? rand(7, 12) : rand(2, 6);
      return {
        prompt: `${q} ${n} cost ${rm(p * q)} altogether. How much is one?`,
        visual: slip([`${q} × ${n}`, rm(p * q)]),
        answer: p,
        choices: choose(p, [...near(p), p * q - p, p * 2]),
        explanation: `Share the total equally: ${rm(p * q)} ÷ ${q} = ${rm(p)}.`,
      };
    }
    if (level === 5 || level === 8) {
      // Discount: a percentage off a whole ringgit price. Level 8 uses harder percentages and
      // prices in steps of 20 sen, so the answer is always in whole sen.
      const [n, ringgit] = pick(SALE);
      const price = level === 8 ? rand(25, 400) * 20 : ringgit * 100;
      const pct = level === 8 ? pick([5, 15, 30, 35, 40, 45, 60, 75]) : pick([10, 20, 25, 50]);
      const off = (price * pct) / 100;
      const ans = price - off;
      return {
        prompt: `A ${n} costs ${rm(price)}. Today it is ${pct}% off. How much is it now?`,
        speak: `A ${n} costs ${rm(price).slice(2)} ringgit. Today it is ${pct} percent off. How much is it now?`,
        answer: ans,
        choices: choose(ans, [off, price - pct * 100, price + off, ...near(ans)]),
        explanation: `${pct}% of ${rm(price)} is ${rm(price)} ÷ 100 × ${pct} = ${rm(off)}. Take it away: ${rm(price)} − ${rm(off)} = ${rm(ans)}.`,
      };
    }
    if (level === 6 || level === 9) {
      // Two steps: save up, then spend. Level 9 saves odd amounts for longer.
      // At least RM1 a day for 2 weeks (RM14), so there is always something to buy.
      const daily = level === 9 ? pick([120, 170, 230, 280, 350, 420]) : pick([100, 150, 200, 250, 300]);
      const weeks = level === 9 ? rand(3, 8) : rand(2, 4);
      const saved = daily * weeks * 7;
      const [n, ringgit] = pick(SALE.filter(([, r]) => r * 100 < saved));
      const ans = saved - ringgit * 100;
      return {
        prompt: `${name} saves ${rm(daily)} every day for ${weeks} weeks, then buys a ${n} for ${rm(ringgit * 100)}. How much money is left?`,
        answer: ans,
        choices: choose(ans, [saved, daily * weeks - ringgit * 100, ans + daily, ans - daily, ...near(ans)]),
        explanation: `${weeks} weeks are ${weeks * 7} days, so ${name} saves ${weeks * 7} × ${rm(daily)} = ${rm(saved)}. Then ${rm(saved)} − ${rm(ringgit * 100)} = ${rm(ans)}.`,
      };
    }

    if (level === 1) {
      return {
        prompt: `${name} buys these. What is the total?`,
        visual: receipt,
        answer: total,
        choices: withDistractors(opt(total), shuffle(near(total)).map(opt), 4, x => String(x.value)),
        explanation: `Add the prices: ${items.map(it => rm(it.p)).join(' + ')} = ${rm(total)}.`,
      };
    }
    const pay = [1000, 2000, 5000, 10000, 20000].find(v => v > total);
    const change = pay - total;
    return {
      prompt: `${name} pays with ${rm(pay)}. How much change?`,
      visual: receipt,
      answer: change,
      choices: withDistractors(opt(change), shuffle([...near(change), total]).map(opt), 4, x => String(x.value)),
      explanation: `First the total: ${items.map(it => (it.q > 1 ? `${it.q} × ${rm(it.p)}` : rm(it.p))).join(' + ')} = ${rm(total)}. Then the change: ${rm(pay)} − ${rm(total)} = ${rm(change)}.`,
    };
  },
};
