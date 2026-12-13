import { pick, shuffle } from './util.js';
import { SUBJECT, bankPicker, bankQuestion, bigPic } from './sci_util.js';

// Seed Travel (Plant, DSKP Year 5 topic 4): how seeds are dispersed (wind, water, animals, bursting)
// and how plants survive enemies, dry places, water and too little light.
export const GROUPS = [
  { id: 'wind', label: 'Wind', icon: 'wind' },
  { id: 'water', label: 'Water', icon: 'waves' },
  { id: 'animal', label: 'Animals', icon: 'paw-print' },
  { id: 'burst', label: 'Bursting', icon: 'sparkle' },
];
const T = (name, bin, lv, why, pic) => ({ name, bin, lv, why, pic });
export const SEEDS = [
  T('Angsana', 'wind', 1, 'Angsana seeds have a flat, wing-like part, so the wind carries them.', 'angsana'),
  T('Kekabu (kapok)', 'wind', 1, 'Kekabu seeds have light, fluffy fibres that float on the wind.', 'kekabu'),
  T('Dandelion', 'wind', 2, 'Dandelion seeds have tiny parachutes of fine hairs.', 'dandelion'),
  T('Lalang', 'wind', 4, 'Lalang seeds are tiny and light with fine hairs, so the wind blows them away.', 'lalang'),
  T('Meranti', 'wind', 6, 'Meranti seeds have wings that spin as they fall, so the wind carries them away.', 'meranti'),
  T('Coconut', 'water', 1, 'A coconut has a fibrous husk full of air, so it floats far across the sea.', 'coconut'),
  T('Lotus', 'water', 2, 'The lotus seed pod is light and spongy, so it floats on water.', 'lotus'),
  T('Nipah', 'water', 4, 'Nipah fruits are light and float along rivers and the sea.', 'nipah'),
  T('Sea almond (ketapang)', 'water', 6, 'Ketapang fruits have a corky, air-filled layer, so they float.', 'ketapang'),
  T('Mangrove (bakau)', 'water', 8, 'Mangrove seedlings drop into the water and float until they reach mud.', 'bakau'),
  T('Rambutan', 'animal', 1, 'Animals eat the sweet, juicy flesh and drop or pass out the seed somewhere else.', 'rambutan'),
  T('Papaya', 'animal', 2, 'Birds and other animals eat the juicy fruit and spread the small seeds.', 'papaya'),
  T('Guava', 'animal', 3, 'Animals eat guavas and pass out the tiny seeds in their droppings far away.', 'guava'),
  T('Love grass (kemuncup)', 'animal', 4, 'Kemuncup seeds have tiny hooks that stick to animal fur and our clothes.', 'kemuncup'),
  T('Mango', 'animal', 6, 'Animals carry away and eat the sweet fruit, dropping the seed elsewhere.', 'mango'),
  T('Balsam (keembung)', 'burst', 1, 'When the dry fruit is touched, it bursts open and flings the seeds out.', 'balsam'),
  T('Rubber', 'burst', 2, 'The dry rubber fruit splits open with a pop and shoots its seeds away.', 'rubberseed'),
  T('Ladies\' fingers (bendi)', 'burst', 4, 'The dry pod splits open and scatters the seeds.', 'bendi'),
  T('Saga', 'burst', 5, 'The dry saga pod twists and splits open, throwing out its red seeds.', 'saga'),
  T('Bean pod', 'burst', 6, 'Dry bean pods split open and shoot the seeds out.', 'beanpod'),
];

const BANK = [
  { lv: 3, q: 'Why must seeds be scattered far from the parent plant?', a: 'So the young plants do not compete for water, sunlight and space', w: ['So the parent plant can rest', 'So the seeds stay warm', 'So animals cannot find them'], pic: 'tree', why: 'If all the seeds grew under the parent, they would fight for sunlight, water, minerals and space.' },
  { lv: 3, q: 'Seeds dispersed by wind are usually…', a: 'Small and light, with wings or hairs', w: ['Big and heavy', 'Sweet and juicy', 'Covered in hooks'], pic: ['angsana', 'dandelion'], why: 'Light seeds with wings or hairs are easily carried by the wind.' },
  { lv: 4, q: 'Seeds dispersed by water usually…', a: 'Have a fibrous or spongy layer that lets them float', w: ['Have hooks', 'Are sweet and juicy', 'Have a parachute'], pic: ['coconut', 'lotus'], why: 'Air in the fibres or spongy tissue helps the fruit float.' },
  { lv: 5, q: 'How does the semalu (mimosa) plant protect itself?', a: 'Its leaves fold up when touched', w: ['It has a hard shell', 'It changes colour', 'It floats away'], pic: 'leaf', why: 'Folding leaves make it look wilted and unappetising, and they hide the leaves from animals.' },
  { lv: 5, q: 'How does a rose plant protect itself from animals?', a: 'It has sharp thorns', w: ['Its leaves fold up', 'It has latex', 'It has floating leaves'], pic: 'flower', why: 'Sharp thorns stop animals from eating the stem.' },
  { lv: 6, q: 'How does a rubber tree protect itself?', a: 'It makes sticky latex', w: ['It has sharp thorns', 'Its leaves fold up', 'It grows breathing roots'], pic: 'rubberseed', why: 'Sticky latex seals wounds and stops insects from eating the tree.' },
  { lv: 6, q: 'How does a cactus survive in a dry desert?', a: 'Its thick stem stores water and its leaves are spines', w: ['It has broad, thin leaves', 'It floats on water', 'It makes latex'], pic: 'cactus', why: 'The thick stem stores water, and spines lose much less water than broad leaves (and protect it too).' },
  { lv: 7, q: 'How does a lotus plant survive in water?', a: 'Its leaves and stalks have air spaces so the leaves float', w: ['It has thick spines', 'It folds its leaves', 'It has very deep roots in sand'], pic: 'lotus', why: 'Air spaces help the leaves float to the surface, where they get sunlight.' },
  { lv: 7, q: 'How does a water hyacinth (keladi bunting) float?', a: 'It has swollen, spongy leaf stalks full of air', w: ['It has thorns', 'It makes latex', 'Its roots hold on to rocks'], why: 'The spongy stalks are full of air, like a float.' },
  { lv: 8, q: 'Mangrove trees grow in soft mud. How do they get enough air?', a: 'They have breathing roots that stick up out of the mud', w: ['They float on the sea', 'They fold their leaves', 'They store water in their stems'], pic: 'bakau', why: 'Breathing roots poke up above the mud so the roots can take in air.' },
  { lv: 8, q: 'How does a rubber tree survive the dry season?', a: 'It sheds its leaves', w: ['It grows more leaves', 'It floats away', 'It makes thorns'], why: 'Dropping leaves means less water is lost through them.' },
  { lv: 9, q: 'A morning glory plant climbs up a fence. Why?', a: 'To reach more sunlight', w: ['To find more water', 'To hide from the rain', 'To disperse its seeds'], pic: 'seedling', why: 'Climbing plants have weak stems, so they climb on others to reach the sunlight.' },
  { lv: 10, q: 'Keladi (yam) leaves can make your skin itchy. How does this help the plant?', a: 'Animals do not want to eat it', w: ['It helps the plant float', 'It stores water', 'It spreads its seeds'], why: 'Itchy or poisonous parts protect the plant from being eaten.' },
];
const facts = bankPicker(BANK);

const label = id => GROUPS.find(g => g.id === id).label;
export default {
  id: 'y5_sci_seeds',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Seed Travel',
  topic: 'Plant survival',
  icon: 'plant',
  hue: 150,
  gameType: 'sort',
  board(level) {
    const groups = level <= 2 ? GROUPS.filter(g => g.id !== 'burst') : GROUPS;
    const pool = SEEDS.filter(t => t.lv <= level && groups.some(g => g.id === t.bin));
    // One seed for every group first, then fill up with others.
    const first = groups.map(g => pick(pool.filter(t => t.bin === g.id)));
    const items = shuffle([...first, ...shuffle(pool.filter(t => !first.includes(t))).slice(0, (level <= 3 ? 4 : level <= 6 ? 6 : 8) - first.length)]);
    return {
      prompt: 'How does each seed travel? Sort them into the right group.',
      groups,
      items: items.map(t => ({ pic: t.pic, bin: t.bin, why: t.why })),
    };
  },
  generate(level) {
    if (level >= 3 && Math.random() < 0.45) return bankQuestion(facts(level), 4);
    const t = pick(SEEDS.filter(x => x.lv <= level));
    return {
      prompt: `How are ${t.name.replace(/ \(.+\)/, '')} seeds dispersed?`,
      visual: bigPic(t.pic),
      answer: t.bin,
      choices: shuffle(GROUPS.map(g => ({ html: `By ${label(g.id).toLowerCase()}`, value: g.id }))),
      choiceClass: 'words',
      explanation: t.why,
    };
  },
};
export { BANK };
