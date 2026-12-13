import { SUBJECT, bankPicker, bankQuestion } from './sci_util.js';

// Sky and Weather: kinds of weather (1), what to wear and bring (2), day and night (3), the sun's heat (4),
// plants and rain (5), staying safe in storms (6), where rain comes from (7 and 8), why we have day and night (9 and 10).
const SAY = {
  Sunny: 'The sun is shining in a clear sky. The weather is sunny.',
  Rainy: 'Water is falling from the clouds. The weather is rainy.',
  Stormy: 'Thunder, lightning and heavy rain. The weather is stormy.',
  Windy: 'The wind is blowing the kite up high. The weather is windy.',
  Cloudy: 'Clouds cover the sky and hide the sun. The weather is cloudy.',
};
const weather = (lv, picId, a, w) => ({ lv, q: 'What is the weather like?', a, w, pic: picId, why: SAY[a] });
const showMe = (lv, kind, a, w) => ({ lv, q: `Which picture shows ${kind} weather?`, a, w, pics: true, why: SAY[kind[0].toUpperCase() + kind.slice(1)] });

const BANK = [
  weather(1, 'sun', 'Sunny', ['Rainy', 'Stormy']),
  weather(1, 'raincloud', 'Rainy', ['Sunny', 'Windy']),
  weather(1, 'storm', 'Stormy', ['Sunny', 'Windy']),
  weather(1, 'kite', 'Windy', ['Rainy', 'Stormy']),
  weather(1, 'cloud', 'Cloudy', ['Sunny', 'Stormy']),
  showMe(1, 'rainy', 'raincloud', ['sun', 'kite']),
  showMe(1, 'sunny', 'sun', ['raincloud', 'storm']),
  { lv: 2, q: 'It is raining. What should you take?', a: 'umbrella', w: ['sunglasses', 'sunhat', 'kite'], pics: true, pic: 'raincloud', why: 'An umbrella keeps you dry in the rain.' },
  { lv: 2, q: 'It is hot and sunny. What should you wear?', a: 'sunhat', w: ['raincoat', 'umbrella'], pics: true, pic: 'sun', why: 'A sun hat keeps the hot sun off your head.' },
  { lv: 2, q: 'It is raining. What can you wear?', a: 'raincoat', w: ['sunglasses', 'sunhat'], pics: true, pic: 'raincloud', why: 'A raincoat keeps you dry in the rain.' },
  { lv: 2, q: 'It is a windy day. What is fun to fly?', a: 'kite', w: ['umbrella', 'ice'], pics: true, why: 'The wind lifts a kite up into the sky.' },
  { lv: 3, q: 'Which one do we see in the sky at night?', a: 'moon', w: ['sun', 'rainbow'], pics: true, why: 'We often see the moon and the stars at night.' },
  { lv: 3, q: 'Which one do we see in the sky in the day?', a: 'sun', w: ['moon', 'stars'], pics: true, why: 'The sun shines in the day and gives us light.' },
  { lv: 3, q: 'When do we see the stars?', a: 'At night', w: ['At lunchtime', 'In the morning'], pic: 'stars', why: 'Stars are there all the time, but the sun is too bright to see them in the day. We see them at night.' },
  { lv: 3, q: 'When can you see a rainbow?', a: 'When the sun shines in the rain', w: ['At night', 'When it is very windy'], pic: 'rainbow', why: 'A rainbow appears when sunlight shines through raindrops.' },
  { lv: 4, q: 'What happens to ice cream in the hot sun?', a: 'melting', w: ['icecream', 'ice'], pics: true, pic: 'sun', why: 'The sun is hot, so the ice cream melts.' },
  { lv: 4, q: 'What happens to ice in the hot sun?', a: 'It melts into water', w: ['It gets bigger', 'It turns into a rock'], pic: 'ice', why: 'Heat from the sun melts ice into water.' },
  { lv: 4, q: 'The sun gives us light and…', a: 'Heat', w: ['Rain', 'Snow'], pic: 'sun', why: 'The sun gives us light and heat. It keeps the Earth warm.' },
  { lv: 5, q: 'Which plant got rain to drink?', a: 'plant', w: ['wiltedplant'], pics: true, why: 'Plants need water. Rain gives them water to drink, so they stay green.' },
  { lv: 5, q: 'What do plants need from the weather?', a: 'Sunlight and rain', w: ['Storms and wind', 'Only snow'], pic: 'plant', why: 'Plants need sunlight and water to grow.' },
  { lv: 5, q: 'Water the plants when the weather is…', a: 'Hot and dry', w: ['Very rainy'], pic: 'wateringcan', why: 'When there is no rain, plants need us to water them.' },
  { lv: 6, q: 'There is thunder and lightning. Where should you go?', a: 'Inside a building', w: ['Under a tall tree', 'Into the swimming pool'], pic: 'storm', why: 'In a storm, go inside a building. Stay away from tall trees and water.' },
  { lv: 6, q: 'It is very hot. What should you drink lots of?', a: 'water', w: ['sun', 'stone'], pics: true, why: 'Drink plenty of water on hot days so your body does not dry out.' },
  { lv: 6, q: 'Why should you wear sunglasses on a sunny day?', a: 'To protect your eyes', w: ['To see in the dark', 'To keep your ears warm'], pic: 'sunglasses', why: 'Sunglasses protect your eyes from the bright sun.' },
  { lv: 7, q: 'Where does rain come from?', a: 'Clouds', w: ['The sun', 'The ground'], pic: 'raincloud', why: 'Rain falls from clouds. Dark grey clouds often bring rain.' },
  { lv: 7, q: 'After the rain there is a puddle. The sun comes out. What happens to the puddle?', a: 'It dries up', w: ['It gets bigger', 'It turns to ice'], pic: 'sun', why: 'The heat of the sun dries up puddles. The water goes up into the air.' },
  { lv: 8, q: 'What do dark grey clouds tell us?', a: 'It may rain soon', w: ['It will be very sunny', 'It is night time'], pic: 'raincloud', why: 'Dark grey clouds are full of water. They often bring rain.' },
  { lv: 8, q: 'Water from puddles goes up into the sky. What does it make?', a: 'Clouds', w: ['Stars', 'Rainbows only'], pic: 'cloud', why: 'The water goes up into the sky and makes clouds. Then it falls again as rain.' },
  { lv: 9, q: 'Why do we have day and night?', a: 'The Earth spins around', w: ['The sun goes to sleep', 'The moon switches off the sun'], why: 'The Earth spins. When our side faces the sun it is day; when it faces away, it is night.' },
  { lv: 9, q: 'Does the moon make its own light?', a: 'No, it shines with light from the sun', w: ['Yes, like a lamp'], pic: 'moon', why: 'The moon has no light of its own. Sunlight bounces off it, so it shines.' },
  { lv: 10, q: 'Is the sun a star?', a: 'Yes, it is our closest star', w: ['No, it is a planet', 'No, it is a cloud'], pic: 'sun', why: 'The sun is a star! It looks big and bright because it is the closest star to Earth.' },
  { lv: 10, q: 'The moon looks like a different shape on different nights. Why?', a: 'We see different parts lit by the sun', w: ['Someone cuts it', 'Clouds eat it'], pic: 'moon', why: 'As the moon moves around the Earth, we see different amounts of its sunny side, so its shape seems to change.' },
];
const next = bankPicker(BANK);

export default {
  id: 'pre_sci_weather',
  mode: 'pre',
  subject: SUBJECT,
  name: 'Sky and Weather',
  topic: 'Weather, day and night',
  icon: 'cloud-sun',
  hue: 45,
  gameType: 'choice',
  generate(level) {
    return bankQuestion(next(level), 3);
  },
};
export { BANK };
