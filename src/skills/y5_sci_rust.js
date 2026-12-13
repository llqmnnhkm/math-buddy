import { pick, shuffle } from './util.js';
import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';
import { pic } from '../sciart.js';
import { tubes } from '../sci5art.js';

// Rust Busters (Rusting, DSKP Year 5 topic 7, with the science process skills from topic 1):
// what rusts, what rusting needs (air and water), how to stop it, and the classic three test tube experiment.
const RUSTS = [
  ['Iron nail', true, 'An iron nail is made of iron, so it can rust.', 'nail'],
  ['Steel bicycle chain', true, 'Steel is mostly iron, so a steel chain can rust.', 'chain'],
  ['Iron gate', true, 'An iron gate rusts if it is not painted.', 'gate'],
  ['Steel wool', true, 'Steel wool is made of iron, and its thin strands rust very quickly.', 'steelwool'],
  ['Zinc roof that is scratched', true, 'Under the zinc is iron. Once the coating is scratched, the iron underneath can rust.', 'zincroof'],
  ['Plastic bottle', false, 'Plastic does not rust. Only iron and things made from iron, like steel, rust.', 'bottle'],
  ['Aluminium can', false, 'Aluminium does not rust. Rust only forms on iron and steel.', 'can'],
  ['Wooden spoon', false, 'Wood does not rust. It may rot, but that is different.', 'woodspoon'],
  ['Copper wire', false, 'Copper does not rust (it can turn green, but that is not rust).', 'copperwire'],
  ['Glass jar', false, 'Glass does not rust.', 'jar'],
  ['Gold ring', false, 'Gold does not rust.', 'goldring'],
];
function rustsQuestion() {
  const yes = shuffle(RUSTS.filter(r => r[1]));
  const no = shuffle(RUSTS.filter(r => !r[1]));
  const askYes = Math.random() < 0.6;
  const right = askYes ? yes[0] : no[0];
  const wrong = (askYes ? no : yes).slice(0, 3);
  return {
    prompt: askYes ? 'Which one can rust?' : 'Which one will NOT rust?',
    answer: right[0],
    choices: shuffle([right, ...wrong]).map(r => ({ html: `<span class="pchoice">${pic(r[3])}<b>${r[0]}</b></span>`, value: r[0] })),
    choiceClass: 'pics',
    explanation: right[2],
  };
}
const SETUP = [
  { label: 'A', water: 70, rusty: true },
  { label: 'B', water: 70, oil: true, cork: true },
  { label: 'C', dry: true, cork: true },
];
const KEY = 'Tube A: nail in water, open to the air. Tube B: nail in boiled water under a layer of oil (no air). Tube C: nail in dry air with a drying agent (no water).';
function experiment(level) {
  const kind = level >= 9 ? pick(['which', 'why', 'conclude', 'variable']) : pick(['which', 'why']);
  const visual = `<div class="visual-tubes">${tubes(SETUP.map(t => ({ ...t, rusty: kind === 'which' ? false : t.rusty })))}</div><p class="note">${KEY}</p>`;
  if (kind === 'which') return { prompt: 'After a few days, the nail in which tube will rust?', visual, answer: 'Tube A', choices: ['Tube A', 'Tube B', 'Tube C'], choiceClass: 'words', explanation: 'Only tube A has both air and water. Iron needs both to rust.' };
  if (kind === 'why') return { prompt: 'Why did the nail in tube B NOT rust?', visual, answer: 'The oil kept the air out', w: [], choices: shuffle(['The oil kept the air out', 'There was no water', 'The nail was too new', 'Oil makes nails stronger']), choiceClass: 'words', explanation: 'Boiling removes the air from the water, and the oil layer stops air getting back in. No air, no rust.' };
  if (kind === 'conclude') return { prompt: 'What does this experiment show?', visual, answer: 'Iron needs both air and water to rust', choices: shuffle(['Iron needs both air and water to rust', 'Iron rusts only in oil', 'Iron rusts in dry air', 'Water alone makes iron rust']), choiceClass: 'words', explanation: 'Only the nail with both air and water (tube A) rusted.' };
  return { prompt: 'In this experiment, what is the same for every tube?', visual, answer: 'The type and size of the iron nail', choices: shuffle(['The type and size of the iron nail', 'Whether there is air', 'Whether there is water', 'Whether the nail rusts']), choiceClass: 'words', explanation: 'To make it a fair test, the nails are all the same. Only air or water is changed.' };
}

const BANK = [
  { lv: 1, q: 'Rust is a brown, flaky layer that forms on…', a: 'Iron and steel', w: ['Plastic', 'Wood', 'Glass'], pic: 'rustynail', why: 'Only iron, and things made from iron like steel, can rust.' },
  { lv: 2, q: 'What does iron need to rust?', a: 'Air and water', w: ['Only sunlight', 'Only heat', 'Oil and sand'], pic: ['nail', 'water'], why: 'Iron rusts when it is in contact with both air (oxygen) and water.' },
  { lv: 3, q: 'Why do bicycles rust faster when left out in the rain?', a: 'They are wet and open to the air', w: ['Rain is hot', 'Rain makes them heavier', 'The sun dries them'], pic: 'bicycle', why: 'Rain gives the water, and the air is all around, so the iron parts rust.' },
  { lv: 3, q: 'How is a rusty object different?', a: 'It becomes weak and crumbly', w: ['It becomes stronger', 'It becomes shinier', 'It becomes lighter and shinier'], pic: 'rustynail', why: 'Rust is brittle and flakes off, making the metal weaker.' },
  { lv: 4, q: 'How can we stop an iron gate from rusting?', a: 'Paint it', w: ['Wash it every day', 'Leave it in the rain', 'Scratch it'], pic: 'gate', why: 'Paint keeps air and water away from the iron.' },
  { lv: 4, q: 'How can we stop a bicycle chain from rusting?', a: 'Put oil or grease on it', w: ['Paint it with water', 'Leave it wet', 'Hit it with a hammer'], pic: 'chain', why: 'Oil or grease coats the chain and keeps air and water out, and still lets it move.' },
  { lv: 5, q: 'Zinc roofs are iron sheets covered in zinc. Why?', a: 'The zinc coating stops the iron rusting', w: ['Zinc makes the roof heavier', 'Zinc makes it rain less', 'Zinc makes it hotter'], pic: 'zincroof', why: 'Covering iron with zinc (galvanising) keeps air and water away from the iron.' },
  { lv: 5, q: 'Dish racks are often covered with plastic. Why?', a: 'To keep water and air away from the metal', w: ['To make them heavier', 'To make them hotter', 'To make them rust faster'], pic: 'dishrack', why: 'A plastic coating stops water and air touching the metal, so it does not rust.' },
  { lv: 6, q: 'Why are food cans coated with a thin layer of tin?', a: 'To stop the steel can from rusting', w: ['To make the food sweeter', 'To make the can stronger', 'To keep the food cold'], pic: 'tin', why: 'Tin plating keeps air and water away from the steel.' },
  { lv: 6, q: 'Why is it good to stop things from rusting?', a: 'Rusty things become weak, unsafe and need replacing', w: ['Rust makes things cleaner', 'Rust makes things lighter', 'Rust is good for metal'], pic: 'rustynail', why: 'Preventing rust saves money and keeps bridges, cars and tools safe.' },
  { lv: 8, q: 'In a fair test, what do we call the thing we change on purpose?', a: 'The variable we change (manipulated variable)', w: ['The variable we measure (responding variable)', 'The variable we keep the same (constant variable)'], why: 'We change one thing on purpose. We measure what happens. Everything else stays the same.' },
  { lv: 9, q: 'Ali wants to find out if salt water makes iron rust faster. What should he change?', a: 'Salt water or tap water', w: ['The size of the nails', 'The type of nail', 'How long he waits for each tube'], pic: ['nail', 'water'], why: 'He changes only the type of water. Everything else stays the same so the test is fair.' },
  { lv: 10, q: 'Why do cars near the sea rust faster?', a: 'The air is wet and salty, and salt speeds up rusting', w: ['The sea air is too cold', 'There is less air at the beach', 'Sand protects the cars'], pic: 'car', why: 'Salty, damp air makes iron rust faster.' },
];
const facts = bankPicker(BANK);

export default {
  id: 'y5_sci_rust',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Rust Busters',
  topic: 'Rusting',
  icon: 'flask',
  hue: 25,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (r < (level <= 3 ? 0.35 : 0.2)) return rustsQuestion();
    if (level >= 5 && r < 0.45) return experiment(level);
    return bankQuestion(facts(level), 4);
  },
};
export { BANK };
