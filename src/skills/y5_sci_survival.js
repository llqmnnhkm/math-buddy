import { pick, shuffle } from './util.js';
import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';
import { pic } from '../sciart.js';
import { chainVisual } from '../sci5art.js';

// Wild Survival (Animal, DSKP Year 5 topic 3): how animals keep their kind alive, by caring for eggs and young,
// escaping enemies and coping with the weather, then food chains and food webs.
const BANK = [
  { lv: 1, q: 'How does a hen look after its eggs?', a: 'It sits on them to keep them warm', w: ['It buries them in the sand', 'It carries them in its mouth', 'It leaves them in the river'], pic: 'hen', why: 'A hen sits on its eggs to keep them warm until the chicks hatch.' },
  { lv: 1, q: 'How does a turtle protect its eggs?', a: 'It buries them in the sand', w: ['It sits on them', 'It carries them on its back', 'It wraps them in silk'], pic: 'turtle', why: 'A turtle digs a hole on the beach and buries its eggs in the sand.' },
  { lv: 1, q: 'How does a chameleon hide from its enemies?', a: 'It changes colour to match its surroundings', w: ['It rolls into a ball', 'It sprays ink', 'It lives in a big group'], pic: 'chameleon', why: 'Changing colour helps the chameleon blend in (camouflage).' },
  { lv: 2, q: 'How does a pangolin (tenggiling) protect itself?', a: 'It rolls into a ball covered in hard scales', w: ['It changes colour', 'It sprays ink', 'It breaks off its tail'], pic: 'pangolin', why: 'Its hard scales protect it when it curls up into a ball.' },
  { lv: 2, q: 'How does a house lizard (cicak) escape an enemy?', a: 'It breaks off its tail', w: ['It sprays ink', 'It rolls into a ball', 'It stings'], pic: 'cicak', why: 'The wriggling tail distracts the enemy while the lizard runs away. A new tail grows back.' },
  { lv: 2, q: 'How does a porcupine protect itself?', a: 'With sharp quills', w: ['With a hard shell', 'By changing colour', 'By squirting ink'], pic: 'porcupine', why: 'A porcupine raises its sharp quills to keep enemies away.' },
  { lv: 3, q: 'How does a squid escape from its enemies?', a: 'It squirts black ink', w: ['It rolls into a ball', 'It breaks off its tail', 'It plays dead in a tree'], pic: 'squid', why: 'The cloud of ink hides the squid so it can swim away.' },
  { lv: 3, q: 'How does a millipede protect itself?', a: 'It curls up into a coil', w: ['It flies away', 'It changes colour', 'It squirts ink'], pic: 'millipede', why: 'A millipede curls up so its hard outer body protects the soft underside.' },
  { lv: 3, q: 'Why do zebras live in big herds?', a: 'To protect themselves from enemies', w: ['To stay cool', 'To find water easily', 'To change colour'], pic: 'zebra', why: 'Living in a group makes it harder for a predator to catch any one animal.' },
  { lv: 4, q: 'How does a seahorse look after its eggs?', a: 'The father keeps the eggs in a pouch', w: ['The mother buries them in sand', 'It leaves them on a leaf', 'It sits on them in a nest'], pic: 'seahorse', why: 'A father seahorse carries the eggs in a pouch until they hatch.' },
  { lv: 4, q: 'How does a frog make sure some of its young survive?', a: 'It lays many eggs covered in jelly', w: ['It lays one big egg', 'It carries the eggs on its back', 'It buries one egg in sand'], pic: 'frogspawn', why: 'Many eggs will be eaten, so frogs lay lots. The jelly also protects them.' },
  { lv: 4, q: 'How does a scorpion take care of its young?', a: 'It carries them on its back', w: ['It buries them in sand', 'It leaves them in the river', 'It hides them in a cocoon'], pic: 'scorpion', why: 'Baby scorpions ride on the mother\'s back until they can look after themselves.' },
  { lv: 5, q: 'How does a cockroach protect its eggs?', a: 'It lays them in a hard egg case', w: ['It sits on them', 'It carries them in its mouth', 'It covers them in jelly'], pic: 'cockroach', why: 'The hard case keeps the eggs safe until they hatch.' },
  { lv: 5, q: 'How does a camel survive in the hot, dry desert?', a: 'It stores fat in its hump and can go a long time without water', w: ['It hibernates all summer', 'It changes colour', 'It breaks off its tail'], pic: 'camel', why: 'The fat in the hump is stored energy, and a camel can go many days without drinking.' },
  { lv: 5, q: 'How does a polar bear survive the cold?', a: 'Thick fur and a thick layer of fat', w: ['It changes colour in winter', 'It squirts ink', 'It sheds its fur'], pic: 'polarbear', why: 'Thick fur and fat keep the polar bear warm.' },
  { lv: 6, q: 'Some animals sleep through the whole cold winter. What is this called?', a: 'Hibernation', w: ['Migration', 'Camouflage', 'Germination'], pic: 'bear', why: 'Hibernating animals, like some bears, rest through winter when food is hard to find.' },
  { lv: 6, q: 'Some birds fly to warmer places when it gets cold. What is this called?', a: 'Migration', w: ['Hibernation', 'Camouflage', 'Pollination'], pic: 'bird', why: 'Migrating birds travel far to find warmer weather and food.' },
  { lv: 6, q: 'Why is it important for animals to survive and have young?', a: 'So their kind does not become extinct', w: ['So they can grow taller', 'So they can change colour', 'So plants grow faster'], why: 'If an animal species cannot survive and breed, it dies out (becomes extinct).' },
  { lv: 7, q: 'In a food chain, what does the arrow mean?', a: '"Is eaten by"', w: ['"Is bigger than"', '"Lives with"', '"Is the baby of"'], why: 'An arrow points from the food to the animal that eats it. Grass → cow means grass is eaten by the cow.' },
  { lv: 7, q: 'Why does every food chain start with a green plant?', a: 'Green plants make their own food', w: ['Plants are the biggest', 'Plants eat animals', 'Plants live the longest'], pic: 'leaf', why: 'Green plants make their own food using sunlight. They are the producers.' },
  { lv: 8, q: 'What is a producer?', a: 'A living thing that makes its own food', w: ['An animal that eats plants', 'An animal that eats other animals', 'A dead plant'], pic: 'padi', why: 'Producers, like green plants, make their own food. Animals are consumers.' },
  { lv: 9, q: 'What is a food web?', a: 'Many food chains linked together', w: ['One very long food chain', 'A spider\'s home', 'A list of plants'], why: 'Most animals eat more than one thing, so food chains join up into a food web.' },
];

// Food chains, from producer to top consumer.
const CHAINS = [
  ['Padi plant', 'Rat', 'Snake', 'Eagle'],
  ['Grass', 'Grasshopper', 'Frog', 'Snake'],
  ['Leaves', 'Caterpillar', 'Bird', 'Eagle'],
  ['Water plants', 'Small fish', 'Big fish', 'Kingfisher'],
  ['Grass', 'Goat', 'Tiger'],
  ['Mango tree', 'Bat', 'Owl'],
  ['Algae', 'Tadpole', 'Fish', 'Heron'],
];
const ALL = [...new Set(CHAINS.flat())];
// Pictures for each living thing in the food chains.
const PIC = {
  'Padi plant': 'padi', Rat: 'rat', Snake: 'snake', Eagle: 'eagle', Grass: 'grass', Grasshopper: 'grasshopper', Frog: 'frogbody',
  Leaves: 'leaf', Caterpillar: 'caterpillar', Bird: 'bird', 'Water plants': 'waterplant', 'Small fish': 'fish', 'Big fish': 'bigfish',
  Kingfisher: 'kingfisher', Goat: 'goat', Tiger: 'tiger', 'Mango tree': 'tree', Bat: 'bat', Owl: 'owl', Algae: 'algae', Tadpole: 'tadpole',
  Fish: 'fish', Heron: 'heron',
};
const art = name => (PIC[name] ? pic(PIC[name]) : '');
const named = name => ({ html: `<span class="pchoice">${art(name)}<b>${name}</b></span>`, value: name });
const many = w => (/fish$/i.test(w) ? w : `${w}s`).toLowerCase();

function chainQuestion(level) {
  const c = pick(CHAINS);
  const k = level <= 8 ? pick([1, c.length - 1, Math.floor(c.length / 2)]) : Math.floor(Math.random() * c.length);
  return {
    prompt: 'Which one is missing from this food chain?',
    visual: chainVisual(c, k, art),
    anim: { kind: 'chain', names: c, pics: c.map(art) },
    answer: c[k],
    choices: shuffle([c[k], ...shuffle(ALL.filter(x => !c.includes(x) && (k === 0 ? /plant|Grass|Leaves|tree|Algae/.test(x) : !/plant|Grass|Leaves|tree|Algae/.test(x)))).slice(0, 3)]).map(named),
    choiceClass: 'pics',
    explanation: `${c.join(' → ')}. Each one is eaten by the next.`,
  };
}
function chainRole(level) {
  const c = pick(CHAINS.filter(x => x.length === 4));
  const kind = level >= 9 ? pick(['producer', 'top', 'prey', 'change']) : pick(['producer', 'top']);
  const visual = chainVisual(c, -1, art);
  const anim = { kind: 'chain', names: c, pics: c.map(art) };
  const opts = () => shuffle([...c]).map(named);
  if (kind === 'producer') return { prompt: 'Which one is the producer in this food chain?', visual, anim, answer: c[0], choices: opts(), choiceClass: 'pics', explanation: `${c[0]} is a green plant that makes its own food, so it is the producer.` };
  if (kind === 'top') return { prompt: 'Which animal is not eaten by anything in this food chain?', visual, anim, answer: c[3], choices: opts(), choiceClass: 'pics', explanation: `The ${c[3].toLowerCase()} is at the end of the chain. Nothing in this chain eats it.` };
  if (kind === 'prey') return { prompt: `In this food chain, what does the ${c[2].toLowerCase()} eat?`, visual, anim, answer: c[1], choices: opts(), choiceClass: 'pics', explanation: `The arrow goes from ${c[1].toLowerCase()} to ${c[2].toLowerCase()}, so the ${c[2].toLowerCase()} eats the ${c[1].toLowerCase()}.` };
  return {
    prompt: `In this food chain, all the ${many(c[2])} die out. What happens to the number of ${many(c[1])}?`,
    visual,
    anim,
    answer: 'It goes up',
    choices: ['It goes up', 'It goes down', 'It stays the same'],
    choiceClass: 'words',
    explanation: `Nothing is eating the ${many(c[1])} any more, so there will be more of them (until their food runs short).`,
  };
}

const facts = bankPicker(BANK);
export default {
  id: 'y5_sci_survival',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Wild Survival',
  topic: 'Animals and food chains',
  icon: 'paw-print',
  hue: 95,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (level >= 7 && r < 0.25) return chainQuestion(level);
    if (level >= 7 && r < 0.45) return chainRole(level);
    return bankQuestion(facts(level), 4);
  },
};
export { BANK, CHAINS };
