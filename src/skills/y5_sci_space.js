import { pick, shuffle, rand } from './util.js';
import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';
import { moon, constellation, CONSTELLATIONS } from '../sci5art.js';

// Moon and Stars (Earth and space, DSKP Year 5 topic 9): the phases of the moon in order,
// why the moon seems to change shape, and four constellations and how people use them.
const PHASES = [
  { name: 'New moon', age: 0 },
  { name: 'Crescent', age: 0.13 },
  { name: 'First quarter (half moon)', age: 0.25 },
  { name: 'Gibbous', age: 0.37 },
  { name: 'Full moon', age: 0.5 },
];
const moonAnim = name => ({ kind: 'moon', ages: PHASES.map(p => p.age), names: PHASES.map(p => p.name.replace(' (half moon)', '')), hi: PHASES.findIndex(p => p.name === name) });
const pic = (age, size = 110) => `<div class="visual-moon">${moon(age, size)}</div>`;
function nameIt(level) {
  const p = pick(level <= 2 ? [PHASES[0], PHASES[2], PHASES[4]] : PHASES);
  return {
    prompt: 'Which phase of the moon is this?',
    visual: pic(p.age),
    answer: p.name,
    choices: shuffle([p.name, ...shuffle(PHASES.filter(x => x !== p).map(x => x.name)).slice(0, 3)]),
    choiceClass: 'words',
    anim: moonAnim(p.name),
    explanation: { 'New moon': 'At new moon the lit side faces away from us, so we cannot see the moon.', Crescent: 'A thin curved slice of the moon is lit: a crescent.', 'First quarter (half moon)': 'Half of the moon we see is lit: the first quarter, or half moon.', Gibbous: 'More than half is lit, but not all: a gibbous moon.', 'Full moon': 'The whole face we see is lit: a full moon.' }[p.name],
  };
}
// What comes next as the moon grows from new to full?
function comesNext() {
  const k = rand(0, 3);
  const seq = PHASES.slice(Math.max(0, k - 1), k + 1);
  const want = PHASES[k + 1];
  const wrong = shuffle(PHASES.filter(p => p !== want)).slice(0, 2);
  return {
    prompt: 'The moon is growing bigger each night. Which shape comes next?',
    visual: `<div class="visual-moon row">${seq.map(p => moon(p.age, 70)).join('<span class="chain-arrow">→</span>')}<span class="chain-arrow">→</span><span class="moon-q">?</span></div>`,
    answer: want.name,
    choices: shuffle([want, ...wrong]).map(p => ({ html: `<span class="moon-choice">${moon(p.age, 60)}</span>`, value: p.name })),
    choiceClass: 'pics',
    anim: moonAnim(want.name),
    explanation: `New moon → crescent → half moon → gibbous → full moon. After the ${PHASES[k].name.toLowerCase()} comes the ${want.name.toLowerCase()}.`,
  };
}
const USE = {
  orion: 'Farmers used Orion (Buruj Belantik) to know when to plant padi.',
  scorpius: 'Farmers used the Scorpion (Buruj Kala Jengking) to know the start of the planting season.',
  crux: 'The Southern Cross (Buruj Pari) points to the south, so sailors and travellers used it to find direction.',
  dipper: 'The Big Dipper (Buruj Biduk) helps find the north, so travellers used it to find direction.',
};
function starQuestion() {
  const id = pick(Object.keys(CONSTELLATIONS));
  const wrong = Object.keys(CONSTELLATIONS).filter(x => x !== id).map(x => CONSTELLATIONS[x].name);
  return {
    prompt: 'Which constellation is this?',
    visual: `<div class="visual-stars">${constellation(id)}</div>`,
    answer: CONSTELLATIONS[id].name,
    choices: shuffle([CONSTELLATIONS[id].name, ...wrong]),
    choiceClass: 'words',
    explanation: USE[id],
  };
}

const BANK = [
  { lv: 1, q: 'Does the moon make its own light?', a: 'No, it reflects light from the sun', w: ['Yes, it glows like the sun', 'Yes, but only at night'], pic: ['sun', 'moon'], why: 'The moon shines because sunlight bounces off it.' },
  { lv: 2, q: 'Why does the moon seem to change shape?', a: 'We see different amounts of its lit side as it moves around the Earth', w: ['Clouds cover parts of it', 'It really gets bigger and smaller', 'The Earth\'s shadow eats it every night'], why: 'Half the moon is always lit by the sun. As it travels around the Earth, we see different amounts of that lit half.' },
  { lv: 3, q: 'About how long does the moon take to go through all its phases?', a: 'About 30 days (one month)', w: ['One day', 'One week', 'One year'], why: 'From one new moon to the next takes about 29 and a half days.' },
  { lv: 4, q: 'In the Malay (Hijrah) calendar, a new month begins when people see…', a: 'The thin crescent moon', w: ['The full moon', 'The Southern Cross', 'A solar eclipse'], why: 'The Islamic month starts when the first thin crescent is sighted, for example at the start of Ramadan.' },
  { lv: 5, q: 'What is a constellation?', a: 'A group of stars that makes a pattern', w: ['A very bright planet', 'A group of clouds', 'A kind of moon'], pic: 'stars', why: 'A constellation is a pattern of stars in the night sky.' },
  { lv: 6, q: 'How did farmers long ago use the stars?', a: 'To know the right time to plant crops', w: ['To make it rain', 'To light their fields', 'To count their animals'], pic: 'padi', why: 'Some constellations appear at certain times of year, so farmers used them as a calendar.' },
  { lv: 7, q: 'How did sailors use the stars?', a: 'To find direction at sea', w: ['To catch more fish', 'To stop storms', 'To keep warm'], pic: 'boat', why: 'Constellations like the Southern Cross and the Big Dipper point south and north.' },
  { lv: 8, q: 'Which constellation helps us find the SOUTH?', a: 'Southern Cross (Pari)', w: ['Big Dipper (Biduk)', 'Orion (Belantik)', 'Scorpion (Kala Jengking)'], why: 'The long bar of the Southern Cross points towards the south.' },
  { lv: 8, q: 'Which constellation helps us find the NORTH?', a: 'Big Dipper (Biduk)', w: ['Southern Cross (Pari)', 'Scorpion (Kala Jengking)', 'Orion (Belantik)'], why: 'Two stars of the Big Dipper point towards the North Star.' },
  { lv: 9, q: 'At full moon, where is the moon?', a: 'On the opposite side of the Earth from the sun', w: ['Between the Earth and the sun', 'Behind the sun', 'Inside the Earth\'s shadow every time'], why: 'At full moon, the sun lights up the whole side facing us because the moon is on the far side of the Earth from the sun.' },
  { lv: 10, q: 'At new moon, why can\'t we see the moon?', a: 'Its lit side faces away from the Earth', w: ['It has gone behind the sun', 'It switches off', 'Clouds always cover it'], why: 'At new moon, the moon is between the Earth and the sun, so its sunny side faces away from us.' },
];
const facts = bankPicker(BANK);

export default {
  id: 'y5_sci_space',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Moon and Stars',
  topic: 'Moon phases and constellations',
  icon: 'moon-stars',
  hue: 240,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (level <= 3) return r < 0.5 ? nameIt(level) : r < 0.7 && level >= 2 ? comesNext() : bankQuestion(facts(level), 4);
    if (r < 0.2) return nameIt(level);
    if (r < 0.35) return comesNext();
    if (level >= 5 && r < 0.6) return starQuestion();
    return bankQuestion(facts(level), 4);
  },
};
export { BANK };
