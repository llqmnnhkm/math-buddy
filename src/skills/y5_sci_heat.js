import { pick, shuffle, rand } from './util.js';
import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';
import { thermometer, dataTable } from '../sci5art.js';

// Heat Lab (Heat, DSKP Year 5 topic 6): reading a thermometer, heat and temperature,
// heat flowing from hot to cold, things expanding when hot and contracting when cool, and reading cooling data.
function readThermo(level) {
  const big = level >= 4;
  const max = big ? 100 : 50, step = 10;
  const t = level <= 2 ? rand(1, max / 10 - 1) * 10 : rand(2, max / 5 - 1) * 5;
  const near = shuffle([t - 5, t + 5, t + 10, t - 10].filter(v => v >= 0 && v <= max)).slice(0, 3);
  return {
    prompt: 'What temperature does the thermometer show?',
    visual: `<div class="visual-thermo">${thermometer(t, { max, step })}</div>`,
    answer: `${t} °C`,
    choices: shuffle([t, ...near]).map(v => `${v} °C`),
    choiceClass: 'words two',
    explanation: `The top of the red liquid lines up with ${t} °C. Each small mark is 5 °C.`,
    anim: { kind: 'thermo', to: t, max, step },
  };
}
// Hot water cooling down: read the pattern, then predict.
function coolingData(level) {
  const start = pick([90, 80, 70]);
  const drop = pick([10, 8, 6]);
  const times = [0, 2, 4, 6, 8];
  const temps = times.map((m, k) => start - k * drop);
  const ask = level >= 9 ? 'predict' : pick(['when', 'predict']);
  if (ask === 'when') {
    const k = rand(1, 4);
    return {
      prompt: `Hot water was left to cool. What was its temperature after ${times[k]} minutes?`,
      visual: dataTable(['Time (minutes)', 'Temperature (°C)'], times.map((m, i) => [m, temps[i]])),
      answer: `${temps[k]} °C`,
      choices: shuffle([temps[k], temps[k] + drop, temps[k] - drop, start].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 4).map(v => `${v} °C`),
      choiceClass: 'words two',
      explanation: `Read across the row for ${times[k]} minutes: ${temps[k]} °C. The hot water loses heat, so its temperature drops.`,
    };
  }
  const next = start - 5 * drop;
  return {
    prompt: 'Hot water was left to cool. Predict its temperature at 10 minutes.',
    visual: dataTable(['Time (minutes)', 'Temperature (°C)'], times.map((m, i) => [m, temps[i]])),
    answer: `${next} °C`,
    choices: shuffle([next, next + drop, next - drop, temps[4] + drop].filter((v, i, a) => a.indexOf(v) === i)).slice(0, 4).map(v => `${v} °C`),
    choiceClass: 'words two',
    explanation: `It drops ${drop} °C every 2 minutes, so at 10 minutes it will be about ${temps[4]} − ${drop} = ${next} °C.`,
  };
}

const BANK = [
  { lv: 1, q: 'What do we use to measure temperature?', a: 'Thermometer', w: ['Ruler', 'Weighing scale', 'Stopwatch'], why: 'A thermometer measures how hot or cold something is.' },
  { lv: 1, q: 'What is the unit of temperature?', a: 'Degree Celsius (°C)', w: ['Kilogram (kg)', 'Metre (m)', 'Litre (ℓ)'], why: 'Temperature is measured in degrees Celsius, written °C.' },
  { lv: 2, q: 'Temperature tells us…', a: 'How hot or cold something is', w: ['How heavy something is', 'How long something is', 'How fast something moves'], why: 'Temperature is the measure of how hot or cold something is.' },
  { lv: 3, q: 'Heat is a form of…', a: 'Energy', w: ['Matter', 'Food', 'Light only'], pic: 'fire', why: 'Heat is energy. It makes things warmer when they take it in.' },
  { lv: 3, q: 'A cup of hot milk is left on the table. What happens to it?', a: 'It loses heat and its temperature drops', w: ['It gains heat and gets hotter', 'Its temperature stays the same'], pic: 'cup', why: 'Heat flows from the hot milk to the cooler air around it, so it cools down.' },
  { lv: 4, q: 'You put a cold can of drink in the sun. What happens?', a: 'It gains heat and its temperature rises', w: ['It loses heat and gets colder', 'Nothing happens'], pic: ['can', 'sun'], why: 'Heat flows from the hot surroundings into the cold can, so it warms up.' },
  { lv: 4, q: 'Heat always flows from…', a: 'A hotter place to a colder place', w: ['A colder place to a hotter place', 'Big things to small things'], pic: ['soup', 'ice'], why: 'Heat moves from hot to cold until both are at the same temperature.' },
  { lv: 5, q: 'What happens to most things when they are heated?', a: 'They expand (get bigger)', w: ['They contract (get smaller)', 'They get heavier', 'Nothing happens'], pic: 'kettle', why: 'When heated, most solids, liquids and gases expand.' },
  { lv: 5, q: 'What happens to most things when they cool down?', a: 'They contract (get smaller)', w: ['They expand (get bigger)', 'They get lighter', 'They melt'], pic: 'ice', why: 'When cooled, most things contract.' },
  { lv: 6, q: 'A jar\'s metal lid is too tight. How can you open it more easily?', a: 'Put the lid in hot water', w: ['Put the jar in the freezer', 'Paint the lid', 'Shake the jar'], pic: 'jar', why: 'The hot water makes the metal lid expand a little, so it loosens.' },
  { lv: 6, q: 'A dented ping pong ball is put in hot water. What happens?', a: 'The dent pops out', w: ['It sinks', 'The dent gets bigger', 'It melts'], pic: 'pingpong', why: 'The air inside the ball expands when heated and pushes the dent out.' },
  { lv: 7, q: 'Why are small gaps left between railway tracks?', a: 'So the rails can expand on hot days', w: ['To save metal', 'To make the train go faster', 'So rain can drain away'], pic: 'rails', why: 'On hot days the steel rails expand. The gaps stop them from bending.' },
  { lv: 7, q: 'Why do electric cables hang loosely between poles?', a: 'So they do not snap when they contract on cool nights', w: ['To make them look nice', 'To save electricity', 'So birds can sit on them'], pic: 'cables', why: 'Cables contract when it is cool. If they were tight, they could snap.' },
  { lv: 8, visual: `<div class="visual-thermo">${thermometer(40, { max: 50, step: 10 })}</div>`, q: 'How does a thermometer work?', a: 'The liquid inside expands when hot and rises up the tube', w: ['The tube gets longer when hot', 'The liquid changes colour', 'It counts the heat'], why: 'The liquid expands when it gets warmer, so it climbs up the thin tube.' },
  { lv: 8, q: 'Why should you not fill a kettle right to the top?', a: 'The water expands when heated and can spill over', w: ['It will boil faster', 'The kettle will float', 'Water contracts when heated'], pic: 'kettle', why: 'Hot water expands, so a full kettle can overflow and scald you.' },
  { lv: 9, q: 'What is normal human body temperature?', a: 'About 37 °C', w: ['About 10 °C', 'About 60 °C', 'About 100 °C'], why: 'A healthy body is about 37 °C. A temperature much higher can mean a fever.' },
  { lv: 10, q: 'You mix a cup of water at 80 °C with a cup at 20 °C. What will the temperature be?', a: 'Between 20 °C and 80 °C', w: ['Exactly 100 °C', 'Lower than 20 °C', 'Higher than 80 °C'], why: 'Heat flows from the hot water to the cold water until they are the same, somewhere in between (about 50 °C).' },
];
const facts = bankPicker(BANK);

export default {
  id: 'y5_sci_heat',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Heat Lab',
  topic: 'Heat and temperature',
  icon: 'thermometer',
  hue: 8,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (r < (level <= 4 ? 0.4 : 0.2)) return readThermo(level);
    if (level >= 6 && r < 0.4) return coolingData(level);
    return bankQuestion(facts(level), 4);
  },
};
export { BANK };
