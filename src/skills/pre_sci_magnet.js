import { pick, shuffle } from './util.js';
import { pic } from '../sciart.js';
import { SUBJECT, sortBoard, sortQuestion, picChoice, bankPicker, bankQuestion } from './sci_util.js';

// Magnet Magic: magnets pull things made of iron or steel. Wood, plastic, paper, glass and rubber are not pulled.
// From level 7: not every metal is pulled (an aluminium can is not). Levels 8 to 10: magnet poles.
const GROUPS = [
  { id: 'yes', label: 'Magnet pulls it', icon: 'magnet' },
  { id: 'no', label: 'Magnet does not', icon: 'x' },
];
const Y = (id, lv, why) => ({ id, bin: 'yes', lv, why });
const N = (id, lv, why) => ({ id, bin: 'no', lv, why });

export const THINGS = [
  Y('paperclip', 1, 'A paper clip is made of steel, so the magnet pulls it.'),
  Y('nail', 1, 'An iron nail is made of iron, so the magnet pulls it.'),
  Y('pin', 3, 'A safety pin is made of steel, so the magnet pulls it.'),
  Y('scissors', 5, 'The blades of the scissors are steel, so the magnet pulls them.'),
  N('block', 1, 'Wood is not pulled by a magnet.'),
  N('feather', 1, 'A feather is not made of iron or steel, so the magnet does not pull it.'),
  N('paper', 2, 'Paper is not pulled by a magnet.'),
  N('eraser', 2, 'A rubber eraser is not pulled by a magnet.'),
  N('pencil', 3, 'A pencil is made of wood, so the magnet does not pull it.'),
  N('rubberduck', 3, 'Rubber and plastic are not pulled by a magnet.'),
  N('leaf', 4, 'A leaf is not pulled by a magnet.'),
  N('marble', 5, 'Glass is not pulled by a magnet.'),
  N('sponge', 5, 'A sponge is not pulled by a magnet.'),
  N('can', 7, 'Tricky! An aluminium can is metal, but magnets do not pull aluminium. They only pull iron and steel.'),
];

const bar = (left, right) => `<svg class="magnets" viewBox="0 0 220 60" role="img" aria-label="Two magnets: ${left} next to ${right}">
  ${[[6, left], [122, right]].map(([x, poles]) => `<rect x="${x}" y="14" width="46" height="32" rx="4" fill="${poles[0] === 'N' ? '#ff5d5d' : '#4d96ff'}"/><rect x="${x + 46}" y="14" width="46" height="32" rx="4" fill="${poles[1] === 'N' ? '#ff5d5d' : '#4d96ff'}"/>
  <text x="${x + 23}" y="37" text-anchor="middle" font-weight="900" font-size="18" fill="#fff">${poles[0]}</text><text x="${x + 69}" y="37" text-anchor="middle" font-weight="900" font-size="18" fill="#fff">${poles[1]}</text>`).join('')}
</svg>`;

const FACTS = [
  { lv: 6, q: 'What can a magnet pull?', a: 'Things made of iron or steel', w: ['Things made of wood', 'Things made of plastic', 'All shiny things'], why: 'Magnets pull things made of iron or steel, like nails and paper clips.' },
  { lv: 7, q: 'The can is metal. Does the magnet pull it?', a: 'No, it is aluminium', w: ['Yes, all metal sticks'], pic: 'can', why: 'Magnets only pull iron and steel. Aluminium is a metal, but magnets do not pull it.' },
  { lv: 8, q: 'Where is a magnet strongest?', a: 'At its two ends', w: ['In the middle', 'It is the same everywhere'], pic: 'magnet', why: 'The ends of a magnet are called poles. That is where the pull is strongest.' },
  { lv: 8, q: 'What are the two ends of a magnet called?', a: 'North pole and south pole', w: ['Top and bottom', 'Left and right'], visual: bar('NS', 'NS'), why: 'Every magnet has a north pole (N) and a south pole (S).' },
  { lv: 9, q: 'The north pole meets a north pole. What happens?', a: 'They push apart', w: ['They pull together', 'Nothing happens'], visual: bar('SN', 'NS'), why: 'The same poles push each other away. North pushes north, and south pushes south.' },
  { lv: 9, q: 'The north pole meets a south pole. What happens?', a: 'They pull together', w: ['They push apart', 'Nothing happens'], visual: bar('SN', 'SN'), why: 'Different poles pull together. North and south attract each other.' },
  { lv: 10, q: 'The south pole meets a south pole. What happens?', a: 'They push apart', w: ['They pull together', 'They stick forever'], visual: bar('NS', 'SN'), why: 'The same poles always push apart.' },
  { lv: 10, q: 'You dropped pins in the sand. What can help you find them?', a: 'magnet', w: ['sponge', 'pencil', 'paper'], pics: true, why: 'Steel pins are pulled by a magnet, so you can sweep a magnet over the sand to pick them up.' },
];
const facts = bankPicker(FACTS);

export default {
  id: 'pre_sci_magnet',
  mode: 'pre',
  subject: SUBJECT,
  name: 'Magnet Magic',
  topic: 'Magnets',
  icon: 'magnet',
  hue: 350,
  gameType: 'sort',
  board(level) {
    const b = sortBoard({
      prompt: 'Will the magnet pull it? Sort them!',
      groups: GROUPS,
      things: THINGS,
      level,
      count: level <= 2 ? 4 : level <= 5 ? 5 : 6,
    });
    // The tip shows the magnet trying to pull the thing.
    b.items.forEach(it => { it.anim = { kind: 'magnet', pic: pic(it.pic), sticks: it.bin === 'yes' }; });
    return b;
  },
  generate(level) {
    if (level >= 6 && Math.random() < 0.45) return bankQuestion(facts(level), 3);
    const pool = THINGS.filter(t => t.lv <= level);
    if (Math.random() < 0.5) {
      const t = pick(pool);
      return sortQuestion({ thing: t, groups: [{ id: 'yes', label: 'Yes, it pulls it' }, { id: 'no', label: 'No, it does not' }], ask: label => `Will the magnet pull the ${label}?` });
    }
    const right = pick(pool.filter(t => t.bin === 'yes'));
    const others = shuffle(pool.filter(t => t.bin === 'no')).slice(0, 2);
    return {
      prompt: 'Which one will the magnet pull?',
      answer: right.id,
      choices: shuffle([right, ...others]).map(t => picChoice(t.id)),
      choiceClass: 'pics',
      explanation: right.why,
    };
  },
};
