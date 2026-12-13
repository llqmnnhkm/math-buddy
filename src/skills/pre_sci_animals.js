import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';

// Animal Friends: homes and food (levels 1 and 2), sounds (3), which animals lay eggs (4),
// body coverings (5), how animals move (6), then animals that help us, night animals and
// grouping animals by their bodies (7 to 10).
const home = (lv, animal, a, name, why) => ({ lv, q: `Where does ${name} live?`, a, w: ['nest', 'hive', 'pond', 'kennel', 'burrow'].filter(x => x !== a), pics: true, pic: animal, why });
const food = (lv, animal, a, name, w, why) => ({ lv, q: `What does ${name} like to eat?`, a, w, pics: true, pic: animal, why });
const says = (lv, sound, a, why) => ({ lv, q: `Which animal says "${sound}"?`, say: `Which animal says ${sound}?`, a, w: ['cow', 'duck', 'hen', 'bee', 'goat', 'owl', 'dog', 'cat'].filter(x => x !== a), pics: true, why });
const cover = (lv, animal, a, name, why) => ({ lv, q: `What covers ${name}'s body?`, a, w: ['feather', 'fur', 'scales', 'shell'].filter(x => x !== a), pics: true, pic: animal, why });
const moves = (lv, animal, a, name, w, why) => ({ lv, q: `How does ${name} move?`, a, w, pic: animal, why });

const BANK = [
  home(1, 'bird', 'nest', 'a bird', 'Birds build nests to lay their eggs in.'),
  home(1, 'bee', 'hive', 'a bee', 'Bees live together in a hive and make honey.'),
  home(1, 'fish', 'pond', 'a fish', 'Fish live in water, like a pond, river or sea.'),
  home(1, 'dog', 'kennel', 'a pet dog', 'A pet dog can sleep in a kennel, a little house for dogs.'),
  home(2, 'rabbit', 'burrow', 'a wild rabbit', 'Wild rabbits dig burrows, tunnels under the ground.'),
  home(2, 'frog', 'pond', 'a frog', 'Frogs live in and near ponds. They lay their eggs in water.'),
  food(1, 'rabbit', 'carrot', 'a rabbit', ['bone', 'fish'], 'Rabbits love carrots and green leaves.'),
  food(1, 'monkey', 'banana', 'a monkey', ['bone', 'grain'], 'Monkeys love bananas and other fruit.'),
  food(1, 'dog', 'bone', 'a dog', ['banana', 'honey'], 'Dogs like to chew bones and eat meat.'),
  food(2, 'cow', 'grass', 'a cow', ['bone', 'fish'], 'Cows eat grass all day long.'),
  food(2, 'panda', 'bamboo', 'a panda', ['fish', 'bone'], 'Pandas eat bamboo, almost all day!'),
  food(2, 'hen', 'grain', 'a hen', ['bone', 'banana'], 'Hens peck at grain and seeds.'),
  food(2, 'cat', 'fish', 'a cat', ['grass', 'bamboo'], 'Cats like to eat fish and meat.'),
  food(2, 'bird', 'worm', 'a bird', ['bone', 'banana'], 'Many birds eat worms and insects.'),
  says(3, 'moo', 'cow', 'A cow says moo.'), says(3, 'quack', 'duck', 'A duck says quack.'), says(3, 'cluck', 'hen', 'A hen says cluck.'),
  says(3, 'buzz', 'bee', 'A bee buzzes.'), says(3, 'baa', 'goat', 'A goat says baa (or meh!).'), says(3, 'hoot', 'owl', 'An owl says hoot.'),
  { lv: 4, q: 'Which animal lays eggs?', a: 'hen', w: ['cat', 'cow', 'dog', 'monkey'], pics: true, why: 'Hens lay eggs. Chicks hatch out of them.' },
  { lv: 4, q: 'Which animal lays eggs?', a: 'turtle', w: ['cat', 'goat', 'rabbit', 'monkey'], pics: true, why: 'Turtles lay their eggs in the sand.' },
  { lv: 4, q: 'Which animal lays eggs?', a: 'duck', w: ['dog', 'cow', 'panda', 'lion'], pics: true, why: 'Ducks lay eggs. Ducklings hatch out of them.' },
  { lv: 4, q: 'Which animal gives birth to babies, not eggs?', a: 'cat', w: ['hen', 'duck', 'turtle', 'bird'], pics: true, why: 'A mother cat gives birth to kittens. Hens, ducks, turtles and birds lay eggs.' },
  cover(5, 'bird', 'feather', 'a bird', 'Birds are covered in feathers.'),
  cover(5, 'cat', 'fur', 'a cat', 'Cats are covered in soft fur.'),
  cover(5, 'fish', 'scales', 'a fish', 'Fish are covered in shiny scales.'),
  cover(5, 'turtle', 'shell', 'a turtle', 'A turtle has a hard shell to protect it.'),
  cover(5, 'duck', 'feather', 'a duck', 'Ducks are covered in feathers, which keep them dry.'),
  cover(6, 'rabbit', 'fur', 'a rabbit', 'Rabbits are covered in soft fur.'),
  moves(6, 'fish', 'It swims', 'a fish', ['It flies', 'It hops'], 'A fish swims with its fins and tail.'),
  moves(6, 'bird', 'It flies', 'a bird', ['It swims only', 'It crawls'], 'A bird flies with its wings.'),
  moves(6, 'frog', 'It hops', 'a frog', ['It flies', 'It crawls'], 'A frog hops with its strong back legs.'),
  moves(6, 'snail', 'It crawls slowly', 'a snail', ['It flies', 'It hops'], 'A snail has no legs. It crawls slowly on its one foot.'),
  moves(7, 'butterfly', 'It flies', 'a butterfly', ['It swims', 'It hops'], 'A butterfly flies with its colourful wings.'),
  moves(7, 'worm', 'It wriggles', 'a worm', ['It flies', 'It hops'], 'A worm has no legs. It wriggles along the ground.'),
  { lv: 7, q: 'Which animal gives us milk?', a: 'cow', w: ['hen', 'bee', 'duck'], pics: true, why: 'Cows (and goats) give us milk.' },
  { lv: 7, q: 'Which animal gives us honey?', a: 'bee', w: ['cow', 'hen', 'snail'], pics: true, why: 'Bees make honey from flowers.' },
  { lv: 7, q: 'Which animal gives us eggs to eat?', a: 'hen', w: ['cow', 'goat', 'monkey'], pics: true, why: 'Hens lay the eggs we eat.' },
  { lv: 8, q: 'Which animal is awake at night?', a: 'owl', w: ['hen', 'butterfly', 'bee'], pics: true, why: 'Owls sleep in the day and hunt at night.' },
  { lv: 8, q: 'Which animal has six legs?', a: 'bee', w: ['cat', 'bird', 'snail'], pics: true, why: 'A bee is an insect. Insects have six legs.' },
  { lv: 8, q: 'Which animal has no legs?', a: 'snail', w: ['frog', 'hen', 'dog'], pics: true, why: 'A snail has no legs. It slides along on one big foot.' },
  { lv: 9, q: 'Which animal can live in water AND on land?', a: 'frog', w: ['fish', 'cow', 'bee'], pics: true, why: 'Frogs start life in water and later live on land too.' },
  { lv: 9, q: 'Which one is an insect?', a: 'butterfly', w: ['bird', 'snail', 'worm'], pics: true, why: 'A butterfly is an insect, with six legs and wings.' },
  { lv: 9, q: 'A chick hatches from an egg. What does it grow into?', a: 'hen', w: ['duck', 'owl', 'turtle'], pics: true, pic: 'chick', why: 'A chick grows up into a hen (or a rooster).' },
  { lv: 10, q: 'Why does a turtle have a hard shell?', a: 'To protect its soft body', w: ['To swim faster', 'To keep cool'], pic: 'turtle', why: 'The hard shell protects the turtle. It can hide inside when danger comes.' },
  { lv: 10, q: 'Which animal eats only plants?', a: 'cow', w: ['cat', 'lion', 'owl'], pics: true, why: 'Cows eat only plants, like grass. Cats, lions and owls eat other animals.' },
  { lv: 10, q: 'Which animal eats other animals?', a: 'lion', w: ['cow', 'rabbit', 'panda'], pics: true, why: 'Lions hunt and eat other animals. Cows, rabbits and pandas eat plants.' },
];
const next = bankPicker(BANK);

export default {
  id: 'pre_sci_animals',
  mode: 'pre',
  subject: SUBJECT,
  name: 'Animal Friends',
  topic: 'Animals',
  icon: 'paw-print',
  hue: 30,
  gameType: 'choice',
  generate(level) {
    return bankQuestion(next(level), 3);
  },
};
export { BANK };
