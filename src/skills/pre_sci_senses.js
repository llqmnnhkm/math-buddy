import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';

// My Five Senses: see (eyes), hear (ears), smell (nose), taste (tongue) and touch (hands, skin).
// Levels 1 and 2: which body part. 3 and 4: which thing goes with a sense. 5 to 7: naming the sense,
// how things taste and feel. 8 to 10: staying safe with our senses, and using two senses at once.
const PART = { see: 'eye', hear: 'ear', smell: 'nose', taste: 'tongue', touch: 'hand' };
const PARTS = Object.values(PART);
const partQ = (lv, thing, sense, q, why) => ({ lv, q, a: PART[sense], w: PARTS.filter(x => x !== PART[sense]), pics: true, pic: thing, why });

const BANK = [
  partQ(1, 'rainbow', 'see', 'Which part of your body helps you see the rainbow?', 'We see with our eyes.'),
  partQ(1, 'drum', 'hear', 'Which part of your body helps you hear the drum?', 'We hear with our ears.'),
  partQ(1, 'flower', 'smell', 'Which part of your body helps you smell the flower?', 'We smell with our nose.'),
  partQ(1, 'icecream', 'taste', 'Which part of your body helps you taste the ice cream?', 'We taste with our tongue.'),
  partQ(1, 'pillow', 'touch', 'Which part of your body helps you feel the soft pillow?', 'We feel things by touching them with our hands and skin.'),
  partQ(2, 'bell', 'hear', 'Ring ring! Which part of your body hears the bell?', 'We hear sounds with our ears.'),
  partQ(2, 'stars', 'see', 'Which part of your body helps you see the stars?', 'We see with our eyes.'),
  partQ(2, 'durian', 'smell', 'Durian has a strong smell! What do you smell it with?', 'We smell with our nose.'),
  partQ(2, 'lemon', 'taste', 'Which part of your body tastes the sour lemon?', 'We taste with our tongue.'),
  partQ(2, 'cactus', 'touch', 'Ouch, prickly! Which part of your body felt the cactus?', 'We feel things with our skin, like on our hands.'),
  partQ(2, 'butterfly', 'see', 'Which part of your body helps you see the butterfly?', 'We see with our eyes.'),
  partQ(2, 'trumpet', 'hear', 'Toot toot! Which part of your body hears the trumpet?', 'We hear with our ears.'),
  partQ(2, 'honey', 'taste', 'Which part of your body tastes the sweet honey?', 'We taste with our tongue.'),
  { lv: 3, q: 'Which one can you hear?', a: 'drum', w: ['rainbow', 'feather', 'rock'], pics: true, why: 'A drum makes a sound, so you can hear it with your ears.' },
  { lv: 3, q: 'Which one has a smell?', a: 'flower', w: ['rock', 'ball', 'block'], pics: true, why: 'Flowers have a sweet smell. We smell with our nose.' },
  { lv: 3, q: 'Which one can you taste?', a: 'banana', w: ['book', 'car', 'chair'], pics: true, why: 'We can taste food like bananas. Never taste things that are not food!' },
  { lv: 4, q: 'Which one feels soft?', a: 'pillow', w: ['rock', 'cactus', 'key'], pics: true, why: 'A pillow feels soft when we touch it.' },
  { lv: 4, q: 'Which one feels cold?', a: 'ice', w: ['soup', 'sun', 'fire'], pics: true, why: 'Ice feels cold when we touch it.' },
  { lv: 4, q: 'Which one makes a loud sound?', a: 'trumpet', w: ['feather', 'leaf', 'cloud'], pics: true, why: 'A trumpet makes a loud sound. We hear it with our ears.' },
  { lv: 5, q: 'We use our eyes to…', a: 'see', w: ['hear', 'taste', 'smell'], pic: 'eye', why: 'Our eyes help us see.' },
  { lv: 5, q: 'We use our ears to…', a: 'hear', w: ['see', 'taste', 'touch'], pic: 'ear', why: 'Our ears help us hear.' },
  { lv: 5, q: 'We use our nose to…', a: 'smell', w: ['see', 'hear', 'touch'], pic: 'nose', why: 'Our nose helps us smell.' },
  { lv: 5, q: 'We use our tongue to…', a: 'taste', w: ['see', 'hear', 'smell'], pic: 'tongue', why: 'Our tongue helps us taste.' },
  { lv: 5, q: 'We use our skin and hands to…', a: 'touch', w: ['see', 'hear', 'smell'], pic: 'hand', why: 'Our skin helps us feel when we touch things.' },
  { lv: 6, q: 'How does a lemon taste?', a: 'Sour', w: ['Sweet', 'Salty'], pic: 'lemon', why: 'A lemon tastes sour. Our tongue tells us.' },
  { lv: 6, q: 'How does honey taste?', a: 'Sweet', w: ['Sour', 'Bitter'], pic: 'honey', why: 'Honey tastes sweet. Our tongue tells us.' },
  { lv: 6, q: 'How does the cactus feel?', a: 'Prickly', w: ['Soft', 'Smooth'], pic: 'cactus', why: 'A cactus has sharp spines, so it feels prickly. Be careful!' },
  { lv: 7, q: 'How many senses do we have?', a: '5', w: ['3', '10'], why: 'We have five senses: see, hear, smell, taste and touch.' },
  { lv: 7, q: 'How does the ice feel?', a: 'Cold', w: ['Hot', 'Prickly'], pic: 'ice', why: 'Ice feels cold. Our skin tells us.' },
  { lv: 7, q: 'Which sense tells you the soup smells yummy?', a: 'Smell', w: ['Sight', 'Hearing'], pic: 'soup', why: 'Our nose smells the yummy soup.' },
  { lv: 8, q: 'The soup is very hot. What should you do?', a: 'Wait for it to cool down', w: ['Touch it quickly', 'Put your hand in it'], pic: 'soup', why: 'Hot things can burn your skin. Wait until it cools down.' },
  { lv: 8, q: 'You see a berry you do not know. What should you do?', a: 'Do not taste it, ask a grown up', w: ['Taste it to find out', 'Eat it all'], why: 'Never taste things you do not know. Some can make you sick. Ask a grown up first.' },
  { lv: 8, q: 'Which sense warns you that milk has gone bad?', a: 'Smell', w: ['Hearing', 'Touch'], pic: 'nose', why: 'Bad milk smells sour. Our nose can warn us before we drink it.' },
  { lv: 9, q: 'Loud sounds can hurt your ears. What can you do?', a: 'Cover your ears', w: ['Close your eyes', 'Hold your nose'], pic: 'ear', why: 'Covering your ears keeps loud sounds out and protects them.' },
  { lv: 9, q: 'Do not look straight at the bright sun. Which body part does this protect?', a: 'eye', w: ['ear', 'nose', 'tongue'], pics: true, pic: 'sun', why: 'The sun is so bright it can hurt your eyes. Never look straight at it.' },
  { lv: 10, q: 'You eat a crunchy apple. Which two senses do you use?', a: 'Taste and hearing', w: ['Smell and sight only', 'Touch and sight only'], pic: 'apple', why: 'You taste the sweet apple, and you hear the crunch!' },
  { lv: 10, q: 'You stroke a cat and it purrs. Which two senses do you use?', a: 'Touch and hearing', w: ['Taste and smell', 'Sight and taste'], pic: 'cat', why: 'You feel the soft fur with your hand, and hear the purr with your ears.' },
  { lv: 10, q: 'Your eyes are closed. How can you tell what the fruit is?', a: 'Smell, touch and taste it', w: ['You cannot tell at all', 'Listen to it'], pic: 'banana', why: 'Even with your eyes closed, your other senses help. You can smell, touch and taste fruit.' },
];
const next = bankPicker(BANK);

export default {
  id: 'pre_sci_senses',
  mode: 'pre',
  subject: SUBJECT,
  name: 'Five Senses',
  topic: 'My senses',
  icon: 'eye',
  hue: 280,
  gameType: 'choice',
  generate(level) {
    return bankQuestion(next(level), 3);
  },
};
export { BANK };
