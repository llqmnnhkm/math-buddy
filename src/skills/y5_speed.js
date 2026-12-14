import { rand, pick, fmtNum } from './util.js';
import { columnForm } from '../column.js';

const LIMIT = 999999;
const SYM = { add: '+', sub: '−', mul: '×', div: '÷' };

/** Harder sums for levels 7 to 10, every answer under 1 000 000. */
function hard(op, level) {
  let a, b;
  for (;;) {
    if (op === 'add') {
      if (level === 7) { a = rand(10, 49) * 10000 + rand(5000, 9999); b = rand(10, 49) * 10000 + rand(5000, 9999); } // carries all the way
      else if (level === 9 || level === 10) { a = rand(400000, 600000); b = rand(LIMIT - a - 100000, LIMIT - a); }
      else { a = rand(100000, 499999); b = rand(100000, 499999); }
      if (a + b <= LIMIT && b > 0) return { a, b, ans: a + b, sym: SYM.add };
    } else if (op === 'sub') {
      if (level === 7 || level === 10) { a = rand(1, 9) * 100000 + pick([0, rand(1, 9) * 100, rand(1, 9) * 1000]); b = rand(10000, a - 1); } // borrowing across zeros
      else if (level === 9) { a = rand(900000, LIMIT); b = rand(100000, 899999); }
      else { a = rand(500000, LIMIT); b = rand(100000, a - 1); }
      return { a, b, ans: a - b, sym: SYM.sub };
    } else if (op === 'mul') {
      if (level === 7) { a = rand(10000, 99999); b = rand(2, 9); }
      else if (level === 8) { a = rand(1000, 99999); b = rand(11, 99); }
      else if (level === 9) { b = rand(11, 99); a = rand(Math.ceil(500000 / b), Math.floor(LIMIT / b)); }
      else { b = pick([10, 20, 25, 50, 100, 200, 250, 500, 1000]); a = rand(100, Math.floor(LIMIT / b)); }
      if (a * b <= LIMIT) return { a, b, ans: a * b, sym: SYM.mul };
    } else {
      let c;
      if (level === 7) { b = rand(2, 9); c = rand(10000, 99999); }
      else if (level === 8) { b = rand(11, 99); c = rand(1000, 9999); }
      else if (level === 9) { b = rand(11, 99); c = rand(Math.ceil(100000 / b), Math.floor(LIMIT / b)); }
      else { b = rand(11, 99); c = rand(1, 9) * 1000 + rand(1, 9) * pick([1, 10]); } // a zero inside the answer
      a = b * c;
      if (a <= LIMIT) return { a, b, ans: c, sym: SYM.div };
    }
  }
}

// Whole numbers and basic operations (KSSR Year 5, topic 1), shown in bentuk lazim.
export default {
  id: 'y5_speed',
  mode: 'y5',
  name: 'Speed Round',
  topic: 'Whole numbers & operations',
  icon: 'lightning',
  hue: 260,
  gameType: 'speed',
  generate(level) {
    const ops = level === 1 ? ['add', 'sub', 'mul'] : ['add', 'sub', 'mul', 'div'];
    const op = pick(ops);
    let a, b, ans, sym;
    // KSSR Year 5 stays under 1 000 000, and multiplies or divides by one or two digits.
    const i = level - 1;
    if (level >= 7) {
      // Levels 7 to 10 push every operation towards 1 000 000:
      // 7: carrying and borrowing across zeros, 5 digits x 1 digit, 5 digits / 1 digit.
      // 8: 5 digits x 2 digits, 6 digits / 2 digits.
      // 9: answers close to 1 000 000; 10: quotients with zeros inside (like 4 008).
      ({ a, b, ans, sym } = hard(op, level));
    } else if (op === 'add') {
      const hi = [500, 5000, 50000, 200000, 350000, 499999][i];
      a = rand(10, hi); b = rand(10, hi); ans = a + b; sym = '+';
    } else if (op === 'sub') {
      const hi = [999, 9999, 99999, 499999, 799999, 999999][i];
      a = rand(100, hi); b = rand(10, a); ans = a - b; sym = '−';
    } else if (op === 'mul') {
      const [[a1, a2], [b1, b2]] = [
        [[2, 12], [2, 9]], [[11, 99], [2, 9]], [[100, 999], [2, 9]],
        [[1000, 9999], [2, 9]], [[100, 999], [11, 99]], [[1000, 9999], [11, 99]],
      ][i];
      a = rand(a1, a2); b = rand(b1, b2); ans = a * b; sym = '×';
    } else {
      const [[b1, b2], [c1, c2]] = [
        null, [[2, 9], [2, 12]], [[2, 9], [11, 99]],
        [[2, 9], [100, 999]], [[11, 25], [11, 99]], [[11, 99], [100, 999]],
      ][i];
      b = rand(b1, b2);
      const c = rand(c1, c2);
      a = b * c; ans = c; sym = '÷';
    }
    const col = { a, b, op };
    return {
      prompt: 'Solve it!',
      speak: `${a} ${{ add: 'plus', sub: 'minus', mul: 'times', div: 'divided by' }[op]} ${b}`,
      text: `${fmtNum(a)} ${sym} ${fmtNum(b)}`,
      col,
      visual: columnForm(col), // used by the boss battle
      // The worked example in the tip: column by column, with carries and borrows.
      anim: op === 'add' || op === 'sub' ? { kind: 'carry', a, b, op } : null,
      answer: ans,
      explanation: `${fmtNum(a)} ${sym} ${fmtNum(b)} = ${fmtNum(ans)}.`,
    };
  },
};
