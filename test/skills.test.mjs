// Every island's questions, plus backup files and streaks. Run with: node test/skills.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SKILLS, asChoice } from '../src/skills/index.js';
import { BOSSES, CREATURES, RARITY, mystery, creatureSvg, bossSvg } from '../src/creatures.js';
import { icon } from '../src/icons.js';
import { db, readBackup } from '../src/db.js';
import { streakNow, record, finishSession, MAX_LEVEL, mastery, toNextLevel, clearMistake, hatchEgg } from '../src/engine.js';
import { answerBoxes } from '../src/column.js';

/* ---------- Every skill is wired up ---------- */

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
for (const f of readdirSync(new URL('../src/skills/', import.meta.url))) {
  assert.ok(sw.includes(`'./src/skills/${f}'`), `sw.js FILES is missing src/skills/${f}, so it won't work offline`);
}
for (const s of SKILLS) {
  assert.ok(['math', 'sci'].includes(s.subject || 'math'), `${s.id}: unknown subject`);
  // Sorting islands: every board has something in every group, and no card twice.
  if (s.gameType === 'sort') {
    for (let level = 1; level <= MAX_LEVEL; level++) {
      for (let k = 0; k < 50; k++) {
        const b = s.board(level);
        for (const g of b.groups) assert.ok(b.items.some(i => i.bin === g.id), `${s.id} level ${level}: group ${g.id} is empty`);
        assert.equal(new Set(b.items.map(i => i.pic || i.text)).size, b.items.length, `${s.id} level ${level}: a card shows twice`);
        for (const i of b.items) assert.ok(i.why, `${s.id}: ${i.pic || i.text} needs a reason`);
      }
    }
  }
  assert.ok(BOSSES[s.id], `${s.id}: add a boss in creatures.js BOSSES`);
  assert.ok(icon(s.icon).includes('<path'), `${s.id}: icon "${s.icon}" is not in icons.js`);
}

/* ---------- Questions: one right answer among unique choices ---------- */

const UNIT = { century: 100, centuries: 100, decade: 10, decades: 10, year: 1, years: 1 };
const num = s => Number(s.replace(/ /g, ''));

// Work the answer out again from the question itself, for the new islands.
const expected = {
  y5_time(q) {
    const p = q.prompt.replace(/ <span lang="ms">\(\w+\)<\/span>/g, ''); // without the Malay words
    let m;
    if ((m = p.match(/^What do we call (\d+) years\?/))) return { 100: 'century', 10: 'decade' }[m[1]];
    if (p === 'How many decades make 1 century?') return 10;
    if ((m = p.match(/^How many months are in (\d+) years\?/))) return m[1] * 12;
    if ((m = p.match(/^(\d+) years and (\d+) months?\. How many months/))) return m[1] * 12 + Number(m[2]);
    if ((m = p.match(/^How many years are in (\d+) (\w+)\?/))) return m[1] * UNIT[m[2]];
    if ((m = p.match(/^How many (\w+) are in ([\d ]+) years\?/))) return num(m[2]) / UNIT[m[1]];
    if ((m = p.match(/^(\d+) (\w+) and (\d+) (\w+)\. How many years/))) return m[1] * UNIT[m[2]] + m[3] * UNIT[m[4]];
    if ((m = p.match(/in (\d+)\. How many decades old is it in (\d+)\?/))) return (m[2] - m[1]) / 10;
    if ((m = p.match(/^(\d+) (\w+) take away (\d+) (\w+)\./))) return m[1] * UNIT[m[2]] - m[3] * UNIT[m[4]];
    if ((m = p.match(/<span>(\d+)<\/span><span>(\d+)<\/span><\/span> of a (century|decade) in years\?/))) return (m[1] * UNIT[m[3]]) / m[2];
    if ((m = p.match(/temple is (\d+) \w+ (\d+) \w+ old\. A clock tower is (\d+) \w+ (\d+) \w+ old/))) return (m[1] - m[3]) * 100 + (m[2] - m[4]) * 10;
    throw new Error(`unknown Time Travel question: ${p}`);
  },
  y5_rounding(q) {
    const m = q.prompt.match(/^Round <b>([\d .]+)<\/b> to (?:the nearest ([\d ]+)|(\d) decimal places?|the nearest whole number)\./);
    if (m[2]) return Math.round(num(m[1]) / num(m[2])) * num(m[2]);
    const dp = Number(m[3] ?? 0);
    const r = Math.round(Number(m[1].replace('.', '')) / 10 ** (3 - dp)); // shown with 3 decimals
    return (r / 10 ** dp).toFixed(dp);
  },
  y5_fractions(q) {
    let m;
    if ((m = q.prompt.match(/<span>(\d+)<\/span><span>(\d+)<\/span><\/span> of (\d+)\?/))) return (m[1] * m[3]) / m[2];
    if ((m = q.prompt.match(/^What is (\d+)% of (\d+)\?/))) return (m[1] * m[2]) / 100;
    if (q.visual?.includes(' + ')) { // adding: compare by value, the answer may use either denominator
      const [x, y] = [...q.visual.matchAll(/<span>(\d+)<\/span><span>(\d+)<\/span>/g)].map(f => f[1] / f[2]);
      return Math.abs(x + y - valueOf(q.answer)) < 1e-9 ? q.answer : `a fraction equal to ${x + y}`;
    }
    return undefined;
  },
  y5_measure(q) {
    const B = { mm: 1, cm: 10, m: 1000, km: 1e6, g: 1, kg: 1000, 'mℓ': 1, 'ℓ': 1000 };
    const p = q.prompt;
    let m, v;
    if ((m = p.match(/^Change <b>([\d .]+) ([a-zℓ]+) ([\d ]+) ([a-zℓ]+)<\/b> to ([a-zℓ]+)\./))) v = (num(m[1]) * B[m[2]] + num(m[3]) * B[m[4]]) / B[m[5]];
    else if ((m = p.match(/^Change <b>([\d .]+) ([a-zℓ]+)<\/b> to ([a-zℓ]+)\./))) v = (num(m[1]) * B[m[2]]) / B[m[3]];
    else if ((m = p.match(/<span>(\d+)<\/span><span>(\d+)<\/span><\/span> ([a-zℓ]+)<\/b> to ([a-zℓ]+)\./))) v = (m[1] * B[m[3]]) / m[2] / B[m[4]];
    else if ((m = p.match(/is (\d+) m long\. .+ cuts off (\d+) cm/))) v = m[1] * 100 - m[2];
    else if ((m = p.match(/buys (\d+) packets of flour\. Each packet is ([\d ]+) g\. How many kg/))) v = (m[1] * num(m[2])) / 1000;
    else if ((m = p.match(/holds (\d+) ℓ of juice\. .+ into (\d+) cups/))) v = (m[1] * 1000) / m[2];
    else throw new Error(`unknown Measure Up question: ${p}`);
    return Math.abs(valueOf(String(q.answer)) - v) < 1e-9 ? q.answer : `${v}`;
  },
  y5_space(q) {
    const p = q.prompt;
    const aria = q.visual?.match(/aria-label="([^"]+)"/)?.[1] ?? '';
    const ns = s => s.match(/\d+/g).map(Number);
    let m;
    if ((m = p.match(/area of (\d+) cm². It is (\d+) cm wide/))) return m[1] / m[2];
    if ((m = p.match(/perimeter of (\d+) cm. It is (\d+) cm long/))) return m[1] / 2 - m[2];
    if ((m = p.match(/volume of (\d+) cm³. Its base is (\d+) cm by (\d+) cm/))) return m[1] / (m[2] * m[3]);
    if (aria.startsWith('An L shape')) {
      const [sides, whole] = aria.split('. ');
      const [W, H, a, b] = ns(whole);
      return p.includes('perimeter') ? ns(sides).reduce((x, y) => x + y, 0) : W * H - a * b;
    }
    const d = ns(aria);
    const [l, w, h] = d.length === 1 ? [d[0], d[0], d[0]] : d; // a square or cube gives one size
    if (p.includes('perimeter')) return 2 * (l + w);
    if (p.includes('area')) return l * w;
    if (p.includes('volume')) return l * w * h;
    throw new Error(`unknown Shape Builder question: ${p}`);
  },
  y5_coords(q) {
    const p = q.prompt;
    const marks = Object.fromEntries([...(q.visual ?? '').matchAll(/data-at="(\d+),(\d+)" data-name="(\w)"/g)].map(m => [m[3], [Number(m[1]), Number(m[2])]]));
    const count = c => (q.visual.match(new RegExp(`data-c="${c}"`, 'g')) ?? []).length;
    let m;
    if (p.startsWith('What are the coordinates')) return `(${marks.X[0]}, ${marks.X[1]})`;
    if ((m = p.match(/^Which letter is at \((\d+), (\d+)\)/))) return Object.keys(marks).find(k => marks[k][0] === +m[1] && marks[k][1] === +m[2]);
    if (p.startsWith('How many units')) {
      const [a, b] = [marks.A, marks.B];
      assert.ok(a[0] === b[0] || a[1] === b[1], 'A and B share a row or column');
      return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
    }
    if (p.includes('red counters to blue')) return `${count('red')} : ${count('blue')}`;
    if (p.includes('red counters to all')) return `${count('red')} : ${count('red') + count('blue')}`;
    if ((m = p.match(/^(\d+) \w+ hold (\d+) \w+\. How many \w+ are in (\d+) \w+\?/))) return (m[2] / m[1]) * m[3];
    throw new Error(`unknown Treasure Map question: ${p}`);
  },
  y5_data(q) {
    const v = Object.fromEntries([...q.visual.matchAll(/data-name="([^"]+)" data-v="(\d+)"/g)].map(m => [m[1], Number(m[2])]));
    const vals = Object.values(v);
    assert.equal(new Set(vals).size, 4, 'four different bars, so most and least are clear');
    const p = q.prompt;
    let m;
    if ((m = p.match(/^How many children chose (.+) or (.+)\?$/))) return v[m[1]] + v[m[2]];
    if ((m = p.match(/^How many children chose (.+)\?$/))) return v[m[1]];
    if ((m = p.match(/^How many more children chose (.+) than (.+)\?$/))) return v[m[1]] - v[m[2]];
    if (p.startsWith('Which was the most popular')) return Object.keys(v).find(k => v[k] === Math.max(...vals));
    if (p.startsWith('How many children were asked')) return vals.reduce((a, b) => a + b, 0);
    if (p.startsWith('What is the difference between the most')) return Math.max(...vals) - Math.min(...vals);
    throw new Error(`unknown Chart Detective question: ${p}`);
  },
  pre_pattern(q) {
    const cars = [...q.visual.matchAll(/data-item="([^"]+)"/g)].map(m => m[1]);
    const hole = cars.indexOf('?');
    if (q.prompt.startsWith('What number')) {
      const n = cars.filter(c => c !== '?').map(Number);
      return n[3] + (n[1] - n[0]);
    }
    // The shortest repeat that fits every car we can see decides the missing one.
    for (let p = 1; p < cars.length; p++) {
      const fits = cars.every((c, i) => c === '?' || cars.every((d, j) => d === '?' || (i - j) % p || c === d));
      if (fits) return cars.find((c, i) => c !== '?' && Math.abs(i - hole) % p === 0);
    }
    throw new Error(`no pattern in ${cars}`);
  },
  y5_money(q) {
    const sen = s => Math.round(parseFloat(s) * 100);
    let m;
    if ((m = q.prompt.match(/^(\d+) .+ cost RM([\d.]+) altogether/))) return sen(m[2]) / m[1];
    if ((m = q.prompt.match(/costs RM([\d.]+)\. Today it is (\d+)% off/))) return (sen(m[1]) * (100 - m[2])) / 100;
    if ((m = q.prompt.match(/saves RM([\d.]+) every day for (\d+) weeks, then buys a .+ for RM([\d.]+)\./))) return sen(m[1]) * 7 * m[2] - sen(m[3]);
    return undefined; // levels 1 to 3 are not worked out again here
  },
  pre_coins(q) {
    const coinSum = html => [...html.matchAll(/(\d+) sen coin/g)].reduce((s, x) => s + Number(x[1]), 0);
    let m = q.prompt.match(/Tap the <b>(\d+) sen<\/b>/);
    if (m) return Number(m[1]);
    if ((m = q.prompt.match(/costs (\d+) sen\. Tap the coins/))) { // every set of coins must add up to its value
      const bad = q.choices.find(c => coinSum(c.html) !== c.value);
      return bad ? `coins adding to ${bad.value}, not ${coinSum(bad.html)}` : Number(m[1]);
    }
    return coinSum(q.visual);
  },
  pre_compare(q) {
    if (q.prompt.startsWith('How many more')) {
      const [a, b] = [...q.visual.matchAll(/aria-label="(\d+) /g)].map(x => Number(x[1]));
      return Math.abs(a - b);
    }
    const [a, b] = q.choices.slice(0, 2).map(c => Number(c.html.match(/aria-label="(\d+) /)[1]));
    if (a === b) return 'same';
    return (a > b) === /\bmore\b/.test(q.prompt) ? 'a' : 'b';
  },
  pre_add(q) {
    let m;
    if ((m = q.prompt.match(/^(\d+) (?:red and|\w+ and) (\d+) (?:blue|more)\. How many altogether/))) return Number(m[1]) + Number(m[2]);
    if ((m = q.prompt.match(/^(\d+) (?:birds|dots)\. (\d+) (?:fly away|are crossed out)\. How many are left/))) return m[1] - m[2];
    if ((m = q.prompt.match(/^(\d+) and how many more make (\d+)\?/))) return m[2] - m[1];
    throw new Error(`unknown Add It Up question: ${q.prompt}`);
  },
};

// '3/4' or '0.75' as a number, so 2/4 can't sit next to the answer 1/2 as a "wrong" choice.
const valueOf = v => (/^\d+\/\d+$/.test(v) ? v.split('/')[0] / v.split('/')[1] : Number(v));
const SPEED = { add: (a, b) => a + b, sub: (a, b) => a - b, mul: (a, b) => a * b, div: (a, b) => a / b };

for (const s of SKILLS) {
  for (let level = 1; level <= MAX_LEVEL; level++) {
    for (let i = 0; i < 300; i++) {
      const q = s.generate(level);
      const where = `${s.id} level ${level}: "${q.prompt}"`;
      const want = expected[s.id]?.(q);
      if (want !== undefined) assert.equal(q.answer, want, `${where}: wrong answer`);
      if (s.gameType === 'speed') {
        const { a, b, op } = q.col;
        assert.equal(q.answer, SPEED[op](a, b), `${where}: ${a} ${op} ${b} wrong answer`);
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0, `${where}: answer ${q.answer}`);
        assert.ok(String(q.answer).length <= answerBoxes(q.col), `${where}: answer doesn't fit its boxes`);
        continue;
      }
      const vals = (q.numbers ?? q.choices).map(c => String(c.value ?? c));
      assert.ok(vals.length >= 2, `${where}: fewer than 2 choices`);
      assert.equal(new Set(vals).size, vals.length, `${where}: duplicate choices ${vals}`);
      assert.equal(vals.filter(v => v === String(q.answer)).length, 1, `${where}: answer ${q.answer} not in ${vals}`);
      const ans = valueOf(String(q.answer));
      if (!Number.isNaN(ans)) {
        assert.equal(vals.filter(v => Math.abs(valueOf(v) - ans) < 1e-9).length, 1, `${where}: a wrong choice equals the answer ${q.answer} in ${vals}`);
      }
      if (typeof q.answer === 'number') {
        assert.ok(vals.every(v => Number.isInteger(Number(v)) && Number(v) >= 0), `${where}: odd choice in ${vals}`);
      }
    }
  }
}

/* ---------- Creatures: hidden until hatched, rarer ones hatch less often ---------- */

assert.equal(new Set(CREATURES.map(c => c.id)).size, CREATURES.length, 'creature ids are unique');
for (const c of CREATURES) assert.ok(RARITY[c.rarity], `${c.id}: rarity "${c.rarity}" is not in RARITY`);
for (const c of CREATURES) assert.ok(!/undefined|NaN/.test(creatureSvg(c)), `${c.id}: a part of its drawing is missing`);
for (const c of [...CREATURES, ...Object.values(BOSSES)]) assert.ok([2, 3].includes(c.eyes), `${c.name}: 2 or 3 eyes, no one-eyed creatures`);
for (const id of Object.keys(BOSSES)) assert.ok(!/undefined|NaN/.test(bossSvg(id)), `${id}: boss drawing is broken`);
for (const c of CREATURES) assert.ok(!mystery().includes(c.color) && !mystery().includes(c.name), 'a creature not found yet shows nothing of itself');
const hatchFirst = () => {
  const egg = db.addProfile('Egg', 'cat');
  egg.egg.cracks = egg.egg.need;
  const c = hatchEgg(egg).creature;
  db.deleteProfile(egg.id);
  return c;
};
const firsts = {};
for (let k = 0; k < 3000; k++) { const r = hatchFirst().rarity; firsts[r] = (firsts[r] || 0) + 1; }
assert.ok(firsts.common > firsts.rare && firsts.rare > firsts.epic && firsts.epic > (firsts.legendary || 0), `rarer hatches less: ${JSON.stringify(firsts)}`);
// Any egg can be a surprise: legendary is rare but real (7% each egg), epic about 15%.
assert.ok(firsts.legendary > 0.04 * 3000 && firsts.legendary < 0.10 * 3000, `legendary about 7%: ${firsts.legendary}`);
assert.ok(firsts.epic > 0.10 * 3000 && firsts.epic < 0.20 * 3000, `epic about 15%: ${firsts.epic}`);
// Every egg is a new creature until the collection is complete.
const collector = db.addProfile('Collector', 'cat');
for (let k = 0; k < CREATURES.length; k++) { collector.egg.cracks = collector.egg.need; hatchEgg(collector); }
assert.equal(new Set(collector.creatures).size, CREATURES.length, 'no repeats before the collection is full');
db.deleteProfile(collector.id);

/* ---------- Bosses and "Practise my mistakes" can ask any island, at any level ---------- */

for (const s of SKILLS) {
  for (let level = 1; level <= MAX_LEVEL; level++) {
    const q = asChoice(s, level);
    const vals = q.choices.map(c => String(c.value ?? c));
    assert.ok(vals.length >= 2 && new Set(vals).size === vals.length, `${s.id} level ${level}: tap choices ${vals}`);
    assert.equal(vals.filter(v => v === String(q.answer)).length, 1, `${s.id} level ${level}: answer missing from tap choices`);
  }
}

/* ---------- Mistakes to practise ---------- */

const kid = db.addProfile('Kid', 'cat');
db.skill(kid, 'y5_money').level = 4;
record(kid, 'y5_money', false);
record(kid, 'y5_money', false); // the second miss drops to level 3, but it was asked at level 4
record(kid, 'y5_money', true);
assert.equal(db.skill(kid, 'y5_money').level, 3);
assert.deepEqual(kid.mistakes, { 'y5_money:4': 2 }, 'a wrong answer is kept with the level it was asked at');
clearMistake(kid, 'y5_money:4');
for (let k = 0; k < 40; k++) record(kid, 'y5_speed', false);
assert.ok(Object.values(kid.mistakes).every(n => n <= 9) && Object.keys(kid.mistakes).length <= 3 * MAX_LEVEL, 'mistakes stay a short list');
clearMistake(kid, 'y5_money:4');
assert.equal(kid.mistakes['y5_money:4'], undefined, 'practised right, so it is gone');

/* ---------- Time Travel's learning questions go in order, for each child ---------- */

const timeTravel = SKILLS.find(s => s.id === 'y5_time');
const [amy, ben] = [{}, {}];
const first = timeTravel.generate(1, amy).prompt;
timeTravel.generate(1, amy);
assert.equal(timeTravel.generate(1, ben).prompt, first, 'a second child starts from the first learning question too');
assert.notEqual(timeTravel.generate(1, amy).prompt, first, 'the first child carries on where they were');
assert.equal(amy.learn, 3);

/* ---------- Backup files ---------- */

// A backup the app makes itself, from a player who has played, must restore.
const player = db.addProfile("D'Arcy", 'cat');
record(player, 'y5_time', true);
finishSession(player, 'y5_time', { correct: 3, total: 5 });
// Every player made above (with levels and mistakes saved) must come back from the app's own backup.
assert.deepEqual(readBackup(db.backup()).map(x => x.name), db.profiles.map(x => x.name));
assert.ok(db.profiles.some(x => x.name === "D'Arcy"));

const backup = profiles => JSON.stringify({ app: 'math-buddy', version: 1, profiles });
const good = { id: 'abc123', name: "D'Arcy & Co", stars: 3, streak: { count: 1, last: '2026-11-28' }, skills: { y5_time: { level: 2 } }, mistakes: { 'y5_time:2': 3 } };
assert.equal(readBackup(backup([good])).length, 1);
for (const [why, text] of [
  ['not JSON', 'hello'],
  ['another app', JSON.stringify({ app: 'other', profiles: [] })],
  ['html in an id', backup([{ ...good, avatar: '<img src=x onerror=alert(1)>' }])],
  ['html in a key', backup([{ ...good, trophies: { '<b>': true } }])],
  ['stars not a number', backup([{ ...good, stars: '5' }])],
  ['blank name', backup([{ ...good, name: ' ' }])],
  ['stickers not a list', backup([{ ...good, stickers: 5 }])],
  ['streak missing its object', backup([{ ...good, streak: null }])],
  ['a skill that is a number', backup([{ ...good, skills: { y5_time: 5 } }])],
  ['a level past the last one', backup([{ ...good, skills: { y5_time: { level: 99 } } }])],
  ['a mistake at level 0', backup([{ ...good, mistakes: { 'y5_time:0': 2 } }])],
  ['a mistake count that is not whole', backup([{ ...good, mistakes: { 'y5_time:2': 1.5 } }])],
]) assert.throws(() => readBackup(text), /not a Math Buddy backup/, `backup with ${why} should be refused`);

/* ---------- Progress bars ---------- */

assert.equal(toNextLevel({ level: 2, recent: [1, 0, 1] }), 50);
assert.equal(toNextLevel({ level: MAX_LEVEL, recent: [] }), 100);
assert.equal(mastery({ level: 1, recent: [] }), 0);
assert.equal(mastery({ level: 4, recent: [1, 1, 0, 0] }), Math.round((3.5 / MAX_LEVEL) * 100));
// Playing moves the bar, from a saved player that never had the old stored number.
const fresh = db.addProfile('Bar', 'cat');
for (let k = 0; k < 3; k++) record(fresh, 'pre_count', true);
assert.equal(toNextLevel(db.skill(fresh, 'pre_count')), 75);

/* ---------- Streak shown on screen ---------- */

const dayKey = n => { const d = new Date(); d.setDate(d.getDate() - n); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
assert.equal(streakNow({ streak: { count: 5, last: dayKey(0) } }), 5);
assert.equal(streakNow({ streak: { count: 5, last: dayKey(2) } }), 5); // one missed day is forgiven
assert.equal(streakNow({ streak: { count: 5, last: dayKey(3) } }), 0);
assert.equal(streakNow({ streak: { count: 0, last: null } }), 0);
