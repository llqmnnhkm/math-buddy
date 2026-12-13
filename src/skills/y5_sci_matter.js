import { pick, shuffle } from './util.js';
import { SUBJECT, bankPicker, bankQuestion, bigPic } from './sci_util.js';

// Water Changes (Matter, DSKP Year 5 topic 8): solids, liquids and gases, and how water changes state:
// melting, freezing, boiling, evaporation and condensation, with everyday examples and the water cycle.
const STATES = [
  ['Ice cube', 'Solid', 'ice'], ['Stone', 'Solid', 'stone'], ['Pencil', 'Solid', 'pencil'], ['Book', 'Solid', 'book'], ['Wooden block', 'Solid', 'block'],
  ['Water in a puddle', 'Liquid', 'puddle'], ['Honey', 'Liquid', 'honey'], ['Cooking oil', 'Liquid', 'oilcan'], ['Sea water', 'Liquid', 'pond'], ['Hot soup', 'Liquid', 'soup'],
  ['Steam from a kettle', 'Gas', 'kettle'], ['Air in a balloon', 'Gas', 'balloon'], ['Water vapour', 'Gas', null], ['Oxygen', 'Gas', null], ['Air in a bubble', 'Gas', null],
];
function stateQuestion() {
  const [thing, state, art] = pick(STATES);
  return {
    prompt: `${thing} is a…`,
    visual: art ? bigPic(art) : undefined,
    answer: state,
    choices: ['Solid', 'Liquid', 'Gas'],
    choiceClass: 'words',
    explanation: { Solid: `${thing} is a solid: it has a fixed shape and volume.`, Liquid: `${thing} is a liquid: it flows and takes the shape of its container.`, Gas: `${thing} is a gas: it spreads out to fill any space.` }[state],
  };
}
const CHANGES = [
  ['An ice lolly drips on a hot day.', 'Melting', 'The solid ice gains heat and turns into liquid water.', 'icelolly'],
  ['Water in the freezer turns into ice.', 'Freezing', 'The liquid water loses heat and turns into solid ice.', 'icetray'],
  ['Wet clothes on the line become dry.', 'Evaporation', 'The water in the clothes turns into water vapour and goes into the air.', 'clothesline'],
  ['Water droplets form on the outside of a cold glass.', 'Condensation', 'Water vapour in the air touches the cold glass, loses heat and turns into liquid water.', 'coldglass'],
  ['Water in a kettle bubbles at 100 °C.', 'Boiling', 'At 100 °C water boils: it turns into steam very fast.', 'kettle'],
  ['A puddle disappears after the rain.', 'Evaporation', 'The sun heats the puddle and the water evaporates into the air.', 'puddle'],
  ['A bathroom mirror goes misty after a hot shower.', 'Condensation', 'Warm water vapour touches the cool mirror and condenses into tiny droplets.', 'mirror'],
  ['Butter in a hot pan turns runny.', 'Melting', 'The solid butter gains heat and melts into a liquid.', 'butter'],
];
function changeQuestion() {
  const [what, ans, why, art] = pick(CHANGES);
  return { prompt: `${what} What is this change called?`, visual: bigPic(art), answer: ans, choices: shuffle(['Melting', 'Freezing', 'Evaporation', 'Condensation', 'Boiling'].filter(x => x !== ans)).slice(0, 3).concat(ans).sort(), choiceClass: 'words two', explanation: why };
}

const BANK = [
  { lv: 1, q: 'Which state of matter has a fixed shape?', a: 'Solid', w: ['Liquid', 'Gas'], pic: ['stone', 'ice'], why: 'Solids keep their shape. Liquids and gases take the shape of their container.' },
  { lv: 1, q: 'Which state of matter can flow and takes the shape of its container?', a: 'Liquid', w: ['Solid', 'Neither'], pic: 'water', why: 'Liquids flow and take the shape of the container, but keep the same volume.' },
  { lv: 2, q: 'Which state of matter spreads out to fill the whole space?', a: 'Gas', w: ['Solid', 'Liquid'], pic: ['stone', 'ice'], why: 'A gas has no fixed shape or volume; it spreads out to fill any space.' },
  { lv: 2, q: 'Water can be found in three states. Which list is right?', a: 'Ice, water and water vapour', w: ['Ice, sand and air', 'Water, milk and juice', 'Steam, smoke and fog'], pic: ['ice', 'water', 'kettle'], why: 'Water is solid as ice, liquid as water, and gas as water vapour (or steam).' },
  { lv: 4, q: 'At what temperature does pure water freeze?', a: '0 °C', w: ['100 °C', '37 °C', '10 °C'], pic: 'icetray', why: 'Pure water freezes (and ice melts) at 0 °C.' },
  { lv: 4, q: 'At what temperature does pure water boil?', a: '100 °C', w: ['0 °C', '50 °C', '37 °C'], pic: 'kettle', why: 'Pure water boils at 100 °C.' },
  { lv: 5, q: 'When water evaporates, it changes from…', a: 'Liquid to gas', w: ['Gas to liquid', 'Solid to liquid', 'Liquid to solid'], pic: 'puddle', why: 'Evaporation turns liquid water into water vapour, a gas.' },
  { lv: 5, q: 'When water vapour condenses, it changes from…', a: 'Gas to liquid', w: ['Liquid to gas', 'Solid to gas', 'Liquid to solid'], pic: 'coldglass', why: 'Condensation turns water vapour back into liquid water.' },
  { lv: 6, q: 'What is the difference between boiling and evaporation?', a: 'Evaporation can happen at any temperature; boiling happens at 100 °C', w: ['They are exactly the same', 'Boiling happens at 0 °C', 'Evaporation only happens at night'], pic: ['kettle', 'puddle'], why: 'Water evaporates slowly from its surface at any temperature, but boils quickly at 100 °C.' },
  { lv: 7, q: 'Clothes dry fastest on a day that is…', a: 'Hot, sunny and windy', w: ['Cold and still', 'Cloudy and wet', 'Rainy and cold'], pic: 'clothesline', why: 'Heat and wind make water evaporate faster.' },
  { lv: 7, q: 'Water in which container will evaporate fastest?', a: 'A wide, shallow tray', w: ['A narrow bottle', 'A tall glass', 'A closed jar'], pic: 'water', why: 'A bigger surface area lets more water evaporate at the same time.' },
  { lv: 8, q: 'In the water cycle, how do clouds form?', a: 'Water vapour rises, cools and condenses into tiny droplets', w: ['Smoke from factories joins together', 'The wind blows sea water into the sky', 'Ice melts in the sky'], pic: 'cloud', why: 'Water evaporates, rises, cools high up and condenses into the droplets that make clouds.' },
  { lv: 8, q: 'What are the main steps of the water cycle, in order?', a: 'Evaporation, condensation, rain', w: ['Rain, freezing, melting', 'Condensation, boiling, evaporation', 'Melting, freezing, boiling'], pic: ['sun', 'cloud', 'raincloud'], why: 'Water evaporates, condenses into clouds, then falls as rain, again and again.' },
  { lv: 9, q: 'Why is the water cycle important?', a: 'It keeps giving us fresh water', w: ['It makes the sea saltier', 'It makes the sun hotter', 'It stops it from raining'], pic: 'raincloud', why: 'The water cycle brings fresh water back to the land as rain, for drinking, farming and nature.' },
  { lv: 10, q: 'Why do droplets form on the outside of a glass of iced water, but not on a glass of hot water?', a: 'Water vapour in the air condenses on the cold glass', w: ['The ice water leaks through the glass', 'Hot glasses are waterproof', 'The droplets come from the ice'], pic: 'coldglass', why: 'Only a cold surface cools the water vapour in the air enough to condense it.' },
];
const facts = bankPicker(BANK);

export default {
  id: 'y5_sci_matter',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Water Changes',
  topic: 'States of matter',
  icon: 'drop',
  hue: 205,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (level <= 3) return r < 0.5 ? stateQuestion() : r < 0.7 && level >= 3 ? changeQuestion() : bankQuestion(facts(level), 4);
    if (r < 0.15) return stateQuestion();
    if (r < 0.45) return changeQuestion();
    return bankQuestion(facts(level), 4);
  },
};
export { BANK };
