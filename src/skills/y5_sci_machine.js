import { pick, shuffle } from './util.js';
import { SUBJECT, bankPicker, bankQuestion, bigPic } from './sci_util.js';

// Machine Maker (Machines, DSKP Year 5 topic 10): the simple machines, everyday examples of each,
// and complex machines that combine two or more simple machines.
const SIMPLE = {
  'Lever': ['Seesaw', 'Bottle opener', 'Claw hammer pulling a nail', 'Wheelbarrow handles'],
  'Pulley': ['Flagpole rope', 'Well bucket rope'],
  'Wheel and axle': ['Door knob', 'Steering wheel', 'Water tap handle'],
  'Gear': ['Wheels with teeth inside a clock', 'Egg beater', 'Bicycle chain wheels'],
  'Inclined plane': ['Wheelchair ramp', 'Slide at the playground'],
  'Wedge': ['Axe', 'Knife', 'Doorstop'],
  'Screw': ['Jar lid', 'Screw in wood', 'Bottle cap'],
};
const KINDS = Object.keys(SIMPLE);
const EX_PIC = {
  'Seesaw': 'seesaw', 'Bottle opener': 'opener', 'Claw hammer pulling a nail': 'hammer', 'Wheelbarrow handles': 'wheelbarrow',
  'Flagpole rope': 'flagpole', 'Well bucket rope': 'well', 'Door knob': 'doorknob', 'Steering wheel': 'steering', 'Water tap handle': 'tap',
  'Wheels with teeth inside a clock': 'gears', 'Egg beater': 'eggbeater', 'Bicycle chain wheels': 'bicycle', 'Wheelchair ramp': 'ramp',
  'Slide at the playground': 'slide', 'Axe': 'axe', 'Knife': 'knife', 'Doorstop': 'doorstop', 'Jar lid': 'jar', 'Screw in wood': 'screw', 'Bottle cap': 'bottlecap',
  Scissors: 'scissors', Wheelbarrow: 'wheelbarrow', Bicycle: 'bicycle', 'Can opener': 'canopener', Crane: 'crane', 'Pencil sharpener (with handle)': 'sharpener',
};
const WHAT = {
  'Lever': 'a bar that turns on a fixed point called the fulcrum',
  'Pulley': 'a wheel with a rope over it, so pulling down lifts a load up',
  'Wheel and axle': 'a big wheel fixed to a rod (the axle), so turning one turns the other',
  'Gear': 'a wheel with teeth that turns another toothed wheel',
  'Inclined plane': 'a slope that makes it easier to move a load up',
  'Wedge': 'a thick edge that narrows to a sharp one, to split, cut or hold things',
  'Screw': 'a slope wrapped around a rod, which turns to hold or lift things',
};
function exampleQuestion(level) {
  const kinds = level <= 2 ? KINDS.slice(0, 3) : level <= 4 ? KINDS.slice(0, 5) : KINDS;
  const k = pick(kinds);
  const ex = pick(SIMPLE[k]);
  return {
    prompt: `${ex}: which simple machine is it?`,
    visual: bigPic(EX_PIC[ex]),
    answer: k,
    choices: shuffle([k, ...shuffle(kinds.filter(x => x !== k)).slice(0, 3)]),
    choiceClass: 'words two',
    explanation: `${ex}: ${/^[AEIOU]/.test(k) ? 'an' : 'a'} ${k.toLowerCase()}, ${WHAT[k]}.`,
  };
}
// Complex machines: two or more simple machines working together.
const COMPLEX = [
  ['Scissors', ['Lever', 'Wedge'], 'The handles are levers and the blades are wedges.'],
  ['Wheelbarrow', ['Lever', 'Wheel and axle'], 'The handles work as a lever, and it rolls on a wheel and axle.'],
  ['Bicycle', ['Wheel and axle', 'Gear'], 'The wheels turn on axles, and the chain connects gears (the brake handles are levers too).'],
  ['Can opener', ['Wedge', 'Lever'], 'The cutting blade is a wedge and the handles are levers (it also has a wheel and axle and gears).'],
  ['Crane', ['Pulley', 'Lever'], 'A crane lifts loads with pulleys on a long arm that works like a lever.'],
  ['Pencil sharpener (with handle)', ['Wedge', 'Wheel and axle'], 'The blades are wedges and the turning handle is a wheel and axle.'],
];
function complexQuestion() {
  const [name, parts, why] = pick(COMPLEX);
  const right = parts.join(' + ');
  const wrongs = shuffle(KINDS.flatMap(a => KINDS.map(b => (a < b ? `${a} + ${b}` : null))).filter(x => x && !parts.every(p => x.includes(p)))).slice(0, 3);
  return { prompt: `${name} is a complex machine. Which two simple machines does it use?`, visual: bigPic(EX_PIC[name]), answer: right, choices: shuffle([right, ...wrongs]), choiceClass: 'words', explanation: why };
}

const BANK = [
  { lv: 1, q: 'Why do we use machines?', a: 'To make work easier and faster', w: ['To make work harder', 'To use more energy', 'To make things heavier'], pic: ['wheelbarrow', 'crane'], why: 'Machines help us lift, move, cut and turn things with less effort.' },
  { lv: 3, q: 'A lever turns on a fixed point. What is this point called?', a: 'The fulcrum', w: ['The load', 'The axle', 'The gear'], pic: 'seesaw', why: 'A lever moves around a fixed point called the fulcrum.' },
  { lv: 4, q: 'It is easier to push a heavy box up a ramp than to lift it. Which machine is the ramp?', a: 'Inclined plane', w: ['Pulley', 'Gear', 'Screw'], pic: 'ramp', why: 'A ramp is an inclined plane. It lets you move a load up with less force, over a longer distance.' },
  { lv: 5, q: 'A pulley on a flagpole lets you…', a: 'Pull down to lift the flag up', w: ['Cut the rope', 'Make the flag heavier', 'Turn the flagpole'], pic: 'flagpole', why: 'A pulley changes the direction of the pull, so pulling down lifts the flag up.' },
  { lv: 6, q: 'What is a complex machine?', a: 'A machine made of two or more simple machines', w: ['A very large simple machine', 'A machine with no parts', 'A machine that needs electricity'], pic: ['scissors', 'bicycle'], why: 'Complex machines, like bicycles and scissors, combine two or more simple machines.' },
  { lv: 7, q: 'Gears with teeth are found in which of these?', a: 'Clock', w: ['Seesaw', 'Ramp', 'Axe'], why: 'Gears inside a clock turn each other to move the hands.' },
  { lv: 8, q: 'Why should we oil the moving parts of a machine?', a: 'To reduce friction so it moves smoothly and lasts longer', w: ['To make it heavier', 'To make it rust faster', 'To change its colour'], pic: 'oilcan', why: 'Oil reduces friction and wear, and also helps stop rust.' },
  { lv: 9, q: 'A screw is really an inclined plane wrapped around a…', a: 'Rod (cylinder)', w: ['Wheel', 'Rope', 'Lever'], pic: 'screw', why: 'The thread of a screw is a long ramp wound around a rod.' },
  { lv: 10, q: 'You design a machine to lift water from a well. Which simple machine is most useful?', a: 'Pulley', w: ['Wedge', 'Screw', 'Inclined plane'], why: 'A pulley over the well lets you pull down on the rope to lift the bucket up.' },
];
const facts = bankPicker(BANK);

export default {
  id: 'y5_sci_machine',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Machine Maker',
  topic: 'Simple and complex machines',
  icon: 'gear',
  hue: 180,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (r < (level <= 4 ? 0.55 : 0.3)) return exampleQuestion(level);
    if (level >= 6 && r < 0.6) return complexQuestion();
    return bankQuestion(facts(level), 4);
  },
};
export { BANK };
