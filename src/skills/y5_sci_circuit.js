import { pick, shuffle, rand } from './util.js';
import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';
import { circuit } from '../sci5art.js';

// Circuit Lab (Electric, DSKP Year 5 topic 5): sources of electricity, complete circuits,
// series and parallel circuits, bulb brightness, what happens when a bulb is removed,
// and using electricity safely and wisely.
const two = (a, b, la = 'A', lb = 'B') => `<div class="two-circuits"><figure>${a}<figcaption>Circuit ${la}</figcaption></figure><figure>${b}<figcaption>Circuit ${lb}</figcaption></figure></div>`;

function willLight() {
  const kind = pick(['series', 'parallel']);
  const bulbs = rand(1, 2);
  const fault = pick(['none', 'none', 'gap', 'open', 'closed']);
  const c = circuit({ kind, bulbs, cells: rand(1, 2), gap: fault === 'gap', open: fault === 'open' ? true : fault === 'closed' ? false : null });
  const ok = fault === 'none' || fault === 'closed';
  return {
    prompt: `Will the ${bulbs > 1 ? 'bulbs' : 'bulb'} light up?`,
    visual: `<div class="visual-circuit">${c}</div>`,
    answer: ok ? 'Yes' : 'No',
    choices: ['Yes', 'No'],
    choiceClass: 'words two',
    anim: { kind: 'circuit', closed: ok },
    explanation: ok ? 'The circuit is complete, so electricity can flow all the way round.' : fault === 'gap' ? 'There is a gap in the wire, so the circuit is not complete. No electricity flows.' : 'The switch is open, so the circuit is broken and no electricity flows.',
  };
}
function whichKind() {
  const kind = pick(['series', 'parallel']);
  return {
    prompt: 'Is this a series circuit or a parallel circuit?',
    visual: `<div class="visual-circuit">${circuit({ kind, bulbs: rand(2, 3), cells: rand(1, 2) })}</div>`,
    answer: kind === 'series' ? 'Series circuit' : 'Parallel circuit',
    choices: ['Series circuit', 'Parallel circuit'],
    choiceClass: 'words two',
    explanation: kind === 'series' ? 'In a series circuit the bulbs are in one single loop, one after another.' : 'In a parallel circuit each bulb is on its own branch.',
  };
}
function brighter(level) {
  const kind = level >= 8 ? pick(['sp', 'cells', 'bulbs']) : pick(['sp', 'cells']);
  let a, b, ans, why;
  if (kind === 'sp') {
    const swap = Math.random() < 0.5;
    const s = circuit({ kind: 'series', bulbs: 2, cells: 1 }), p = circuit({ kind: 'parallel', bulbs: 2, cells: 1 });
    [a, b] = swap ? [p, s] : [s, p];
    ans = swap ? 'Circuit A' : 'Circuit B';
    why = 'With the same cells, bulbs in parallel are brighter than bulbs in series. Each parallel bulb gets the full push from the cells.';
  } else if (kind === 'cells') {
    const more = rand(0, 1);
    a = circuit({ kind: 'series', bulbs: 1, cells: more ? 2 : 1 });
    b = circuit({ kind: 'series', bulbs: 1, cells: more ? 1 : 2 });
    ans = more ? 'Circuit A' : 'Circuit B';
    why = 'More dry cells in series give a bigger push, so the bulb is brighter.';
  } else {
    const more = rand(0, 1);
    a = circuit({ kind: 'series', bulbs: more ? 3 : 1, cells: 1 });
    b = circuit({ kind: 'series', bulbs: more ? 1 : 3, cells: 1 });
    ans = more ? 'Circuit B' : 'Circuit A';
    why = 'In a series circuit, adding more bulbs makes each bulb dimmer, because they share the push from the cells.';
  }
  return {
    prompt: 'In which circuit do the bulbs light up brighter?',
    visual: two(a, b),
    answer: ans,
    choices: ['Circuit A', 'Circuit B', 'Both the same'],
    choiceClass: 'words',
    explanation: why,
  };
}
function removeBulb(level) {
  const kind = pick(['series', 'parallel']);
  const bulbs = level >= 9 ? 3 : 2;
  const gone = rand(0, bulbs - 1);
  const left = kind === 'parallel' ? bulbs - 1 : 0;
  return {
    prompt: `One bulb is taken out. How many bulbs still light up?`,
    visual: `<div class="visual-circuit">${circuit({ kind, bulbs, cells: 2, removed: gone })}</div>`,
    answer: String(left),
    choices: [...new Set(['0', '1', '2', String(bulbs)])],
    choiceClass: 'words two',
    explanation: kind === 'series' ? 'In a series circuit there is only one path. Take out one bulb and the circuit is broken, so all the bulbs go out.' : 'In a parallel circuit each bulb has its own path, so the others stay lit.',
  };
}

const BANK = [
  { lv: 1, q: 'Which of these is a source of electricity?', a: 'drycell', w: ['woodspoon', 'paper', 'block'], pics: true, why: 'A dry cell (battery) changes chemical energy into electrical energy.' },
  { lv: 1, q: 'Which of these is a source of electricity?', a: 'solarpanel', w: ['tap', 'jar', 'cup'], pics: true, why: 'A solar panel changes light energy from the sun into electrical energy.' },
  { lv: 1, q: 'Where does most of the electricity in our homes come from?', a: 'powerstation', w: ['drycell', 'torch', 'bulb'], pics: true, why: 'Power stations make electricity and send it to homes through cables.' },
  { lv: 2, q: 'What do we call a path that electricity flows around?', a: 'A circuit', w: ['A switch', 'A cell', 'A bulb'], pic: 'bulb', why: 'Electricity flows round a complete path called a circuit.' },
  { lv: 2, q: 'What does a switch do?', a: 'Opens or closes the circuit', w: ['Makes electricity', 'Stores electricity', 'Makes the bulb brighter'], pic: 'torch', why: 'A closed switch completes the circuit; an open switch breaks it.' },
  { lv: 3, q: 'Which of these uses moving water to make electricity?', a: 'dam', w: ['solarpanel', 'drycell', 'windturbine'], pics: true, why: 'At a hydroelectric dam, flowing water turns turbines to make electricity.' },
  { lv: 4, q: 'Which source of electricity will never run out?', a: 'The sun', w: ['Coal', 'Petrol', 'Natural gas'], pic: ['solarpanel', 'windturbine'], why: 'The sun, wind and moving water are renewable. Coal, oil and gas will run out.' },
  { lv: 6, q: 'Why are the lights in a house connected in parallel?', a: 'Each light can be switched on and off by itself', w: ['It uses fewer wires', 'The lights are dimmer', 'All lights go off together'], pic: 'bulb', why: 'In parallel, each light has its own branch and switch, and if one blows the others stay on.' },
  { lv: 7, q: 'Which is the SAFE thing to do?', a: 'Dry your hands before touching a switch', w: ['Fly a kite near power lines', 'Plug many plugs into one socket', 'Use a wire with a broken cover'], pic: 'wethands', why: 'Water conducts electricity, so wet hands can get an electric shock.' },
  { lv: 7, q: 'Why should we not plug too many appliances into one socket?', a: 'The socket can overheat and start a fire', w: ['The lights will be brighter', 'It saves electricity', 'The plugs will fall out'], pic: 'socket', why: 'Too many appliances on one socket draw too much current, which can overheat and cause a fire.' },
  { lv: 8, q: 'Which is a good way to save electricity?', a: 'Switch off lights and fans when leaving a room', w: ['Leave the TV on standby all night', 'Open the fridge door often', 'Turn on lights in the daytime'], pic: 'bulb', why: 'Switching things off when not in use saves electricity and money.' },
  { lv: 8, q: 'In a torch, the dry cells change chemical energy into…', a: 'Electrical energy', w: ['Sound energy', 'Kinetic energy only', 'Chemical energy'], pic: 'torch', why: 'Cells change chemical energy into electrical energy, then the bulb changes it into light and heat.' },
  { lv: 9, q: 'What should you do if you see someone getting an electric shock?', a: 'Switch off the main switch, without touching them', w: ['Pull them away with your hands', 'Pour water on them', 'Touch the wire to check'], pic: 'powerlines', why: 'Never touch the person while they are still connected. Switch off the power first and call for help.' },
  { lv: 10, q: 'A string of decorative lights stays on when one bulb blows. How are the bulbs connected?', a: 'In parallel', w: ['In series', 'With no wires'], pic: 'bulb', why: 'In parallel, each bulb is on its own branch, so one broken bulb does not stop the others.' },
];
const facts = bankPicker(BANK);

export default {
  id: 'y5_sci_circuit',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Circuit Lab',
  topic: 'Electricity',
  icon: 'lightning',
  hue: 48,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (level <= 2) return r < 0.5 ? willLight() : bankQuestion(facts(level), 4);
    if (level <= 4) return r < 0.3 ? willLight() : r < 0.6 ? whichKind() : bankQuestion(facts(level), 4);
    if (level <= 6) return r < 0.35 ? brighter(level) : r < 0.55 ? removeBulb(level) : r < 0.7 ? whichKind() : bankQuestion(facts(level), 4);
    return r < 0.25 ? brighter(level) : r < 0.45 ? removeBulb(level) : r < 0.55 ? willLight() : bankQuestion(facts(level), 4);
  },
};
export { BANK };
