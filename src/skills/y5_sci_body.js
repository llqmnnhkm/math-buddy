import { pick, shuffle, rand } from './util.js';
import { SUBJECT, bankPicker, bankQuestion, bigPic } from './sci_util.js';
import { skeleton, dataTable } from '../sci5art.js';

// Body Builder (Human, DSKP Year 5 topic 2): bones of the skeleton and where the joints are,
// what the skeleton does, the heart and blood vessels, pulse rate, and how body systems work together.
const BONE_NAMES = {
  skull: 'Skull', ribs: 'Ribs', backbone: 'Backbone', hip: 'Hip bone (pelvis)', collarbone: 'Collarbone',
  upperarm: 'Upper arm bone', lowerarm: 'Lower arm bones', thigh: 'Thigh bone', kneecap: 'Kneecap', shin: 'Shin bones', hand: 'Hand bones', foot: 'Foot bones',
};
const BONE_FACT = {
  skull: 'The skull is the hard bone around your head. It protects your brain.',
  ribs: 'The ribs curve around your chest like a cage. They protect your heart and lungs.',
  backbone: 'The backbone runs down the middle of your back. It holds your body up and protects the spinal cord.',
  hip: 'The hip bone (pelvis) joins your backbone to your legs and supports the body when you sit and stand.',
  thigh: 'The thigh bone is in your upper leg. It is the longest and strongest bone in the body.',
  upperarm: 'The upper arm bone goes from your shoulder to your elbow.',
  collarbone: 'The collarbone joins your shoulder to the top of your chest.',
  kneecap: 'The kneecap is a small, round bone at the front of your knee. It protects the knee joint.',
  shin: 'The shin bones are in your lower leg, between your knee and your ankle.',
  lowerarm: 'The lower arm has two bones, from your elbow to your wrist.',
  hand: 'Each hand has many small bones, so your fingers can bend and grip.',
  foot: 'Each foot has many small bones that carry your weight when you walk.',
};
const BONE_LV = { skull: 1, ribs: 1, backbone: 1, hip: 2, thigh: 2, upperarm: 3, collarbone: 3, kneecap: 4, shin: 4, lowerarm: 5, hand: 5, foot: 5 };
const JOINT_NAMES = { neck: 'Neck', shoulder: 'Shoulder', elbow: 'Elbow', wrist: 'Wrist', hip: 'Hip', knee: 'Knee', ankle: 'Ankle' };

// Answers that are bones or joints are shown as little skeletons with that part marked.
const boneChoice = b => ({ html: `<span class="pchoice skel">${skeleton({ hi: b })}<b>${BONE_NAMES[b]}</b></span>`, value: BONE_NAMES[b] });
const jointChoice = j => ({ html: `<span class="pchoice skel">${skeleton({ joint: j })}<b>${JOINT_NAMES[j]}</b></span>`, value: JOINT_NAMES[j] });
function partQuestion(e) {
  const make = e.bone ? boneChoice : jointChoice;
  const names = e.bone ? BONE_NAMES : JOINT_NAMES;
  const keys = shuffle([e.bone || e.joint, ...shuffle(e.w).slice(0, 3)]);
  return {
    prompt: e.q,
    visual: e.pic ? bigPic(...[].concat(e.pic)) : e.visual,
    answer: names[e.bone || e.joint],
    choices: keys.map(make),
    choiceClass: 'pics skels',
    explanation: e.why,
  };
}

function boneQuestion(level) {
  const pool = Object.keys(BONE_LV).filter(b => BONE_LV[b] <= level);
  const b = pick(pool);
  const wrong = shuffle(Object.keys(BONE_NAMES).filter(x => x !== b)).slice(0, 3).map(x => BONE_NAMES[x]);
  return {
    prompt: 'What is the bone coloured orange?',
    visual: `<div class="visual-skel">${skeleton({ hi: b })}</div>`,
    answer: BONE_NAMES[b],
    choices: shuffle([BONE_NAMES[b], ...wrong]),
    choiceClass: 'words',
    explanation: BONE_FACT[b],
  };
}
function jointQuestion() {
  const j = pick(Object.keys(JOINT_NAMES));
  const wrong = shuffle(Object.keys(JOINT_NAMES).filter(x => x !== j)).slice(0, 3).map(x => JOINT_NAMES[x]);
  return {
    prompt: 'Which joint is circled?',
    visual: `<div class="visual-skel">${skeleton({ joint: j })}</div>`,
    answer: JOINT_NAMES[j],
    choices: shuffle([JOINT_NAMES[j], ...wrong]),
    choiceClass: 'words',
    explanation: `A joint is where two bones meet. That one is the ${JOINT_NAMES[j].toLowerCase()} joint.`,
  };
}
// Pulse rate goes up with harder activity, because the heart pumps faster to carry more oxygen to the muscles.
function pulseQuestion() {
  const rest = rand(68, 80);
  const acts = shuffle([['Sitting', rest], ['Walking', rest + rand(12, 20)], ['Skipping', rest + rand(35, 45)], ['Running', rest + rand(55, 70)]]).slice(0, 3);
  const top = acts.reduce((a, b) => (b[1] > a[1] ? b : a));
  const low = acts.reduce((a, b) => (b[1] < a[1] ? b : a));
  const askHigh = Math.random() < 0.6;
  const ans = askHigh ? top : low;
  return {
    prompt: `Aina measured her pulse rate after each activity. After which activity was her pulse rate ${askHigh ? 'highest' : 'lowest'}?`,
    visual: `<div class="visual-stack">${bigPic('runner')}${dataTable(['Activity', 'Pulse rate (beats per minute)'], acts)}</div>`,
    answer: ans[0],
    choices: shuffle(acts.map(a => a[0])),
    choiceClass: 'words',
    explanation: `${ans[0]}: ${ans[1]} beats per minute. The harder the activity, the faster the heart pumps to carry oxygen to the muscles, so the pulse rate goes up.`,
  };
}

const BANK = [
  { lv: 2, q: 'Which bone protects the brain?', bone: 'skull', w: ['ribs', 'backbone', 'hip'], pic: 'brain', why: 'The skull is a hard case around the brain.' },
  { lv: 2, q: 'Which bones protect the heart and lungs?', bone: 'ribs', w: ['skull', 'thigh', 'hip'], pic: ['heart', 'lungs'], why: 'The ribs make a cage around the heart and lungs.' },
  { lv: 3, q: 'Which bone protects the spinal cord?', bone: 'backbone', w: ['skull', 'ribs', 'collarbone'], why: 'The spinal cord runs inside the backbone, which protects it.' },
  { lv: 3, q: 'What is the longest bone in the body?', bone: 'thigh', w: ['backbone', 'upperarm', 'shin'], why: 'The thigh bone (femur) is the longest and strongest bone in the body.' },
  { lv: 3, q: 'What does the skeleton do?', a: 'Supports the body, protects organs and helps us move', w: ['Pumps blood around the body', 'Digests our food', 'Helps us breathe in oxygen'], visual: `<div class="visual-skel">${skeleton()}</div>`, why: 'The skeleton gives the body its shape and support, protects soft organs, and works with muscles so we can move.' },
  { lv: 4, q: 'What is a joint?', a: 'A place where two bones meet', w: ['The middle of a long bone', 'A muscle', 'A blood vessel'], visual: `<div class="visual-skel">${skeleton({ joint: 'knee' })}</div>`, why: 'A joint is where two or more bones meet, so the body can bend and move there. The circle shows the knee joint.' },
  { lv: 4, q: 'Which joint lets you bend your arm?', joint: 'elbow', w: ['knee', 'ankle', 'neck'], why: 'The elbow joint joins the upper and lower arm bones.' },
  { lv: 4, q: 'Which joint lets you bend your leg?', joint: 'knee', w: ['elbow', 'wrist', 'shoulder'], why: 'The knee joint joins the thigh bone and the shin bones.' },
  { lv: 5, q: 'Which joint lets you turn your head?', joint: 'neck', w: ['hip', 'ankle', 'elbow'], why: 'The joints in the neck let you nod and turn your head.' },
  { lv: 5, q: 'What would happen if we had no skeleton?', a: 'We could not stand or move, and our organs would not be protected', w: ['We would run faster', 'We would grow taller', 'Nothing would change'], visual: `<div class="visual-skel">${skeleton()}</div>`, why: 'Without a skeleton the body has no support or shape, cannot move properly, and soft organs are not protected.' },
  { lv: 6, q: 'Which organ pumps blood around the body?', a: 'heart', w: ['lungs', 'stomach', 'brain'], pics: true, why: 'The heart is a strong muscle that pumps blood through the blood vessels.' },
  { lv: 6, q: 'What carries blood around the body?', a: 'Blood vessels', w: ['Bones', 'Muscles', 'Nerves'], pic: 'heart', why: 'Blood flows from the heart through tubes called blood vessels.' },
  { lv: 6, q: 'What does blood carry to every part of the body?', a: 'Oxygen and digested food', w: ['Carbon dioxide only', 'Air bubbles and water only', 'Bones and muscles'], pic: 'vessels', why: 'Blood carries oxygen and digested food to the cells, and carries carbon dioxide and waste away.' },
  { lv: 7, q: 'Blood picks up oxygen in the…', a: 'lungs', w: ['stomach', 'brain', 'heart'], pics: true, why: 'In the lungs, blood takes in oxygen and gives out carbon dioxide.' },
  { lv: 7, q: 'Blood that is rich in oxygen flows from the lungs to the…', a: 'heart', w: ['stomach', 'brain'], pics: true, why: 'Oxygen rich blood goes from the lungs to the heart, which pumps it out to the whole body.' },
  { lv: 7, q: 'Blood from the body is rich in carbon dioxide. Where does the heart pump it?', a: 'lungs', w: ['brain', 'stomach'], pics: true, pic: 'heart', why: 'The heart pumps carbon dioxide rich blood to the lungs, where carbon dioxide is breathed out.' },
  { lv: 8, q: 'Why does your pulse rate go up when you run?', a: 'The heart beats faster to send more oxygen to the muscles', w: ['The blood gets colder', 'The bones need more blood', 'The lungs stop working'], pic: ['runner', 'heart'], why: 'Running muscles need more oxygen and energy, so the heart pumps faster.' },
  { lv: 8, q: 'What can you feel when you take your pulse at the wrist?', a: 'The heart beating', w: ['The bones moving', 'Air in the lungs', 'Food being digested'], pic: 'pulse', why: 'Each pulse is one beat of the heart pushing blood through the blood vessels.' },
  { lv: 9, q: 'Which body system takes in oxygen?', a: 'Respiratory system', w: ['Blood circulatory system', 'Skeletal system', 'Digestive system'], pic: 'lungs', why: 'The respiratory system (nose, windpipe, lungs) takes in oxygen.' },
  { lv: 9, q: 'Which system carries oxygen from the lungs to the rest of the body?', a: 'Blood circulatory system', w: ['Respiratory system', 'Skeletal system', 'Digestive system'], pic: ['lungs', 'vessels'], why: 'The blood circulatory system (heart, blood vessels and blood) carries oxygen around the body.' },
  { lv: 10, q: 'Digested food enters the blood. Which two systems work together here?', a: 'Digestive and blood circulatory systems', w: ['Skeletal and respiratory systems', 'Respiratory and skeletal systems'], pic: ['stomach', 'vessels'], why: 'The digestive system breaks food down, and the blood circulatory system carries it to the cells.' },
  { lv: 10, q: 'Muscles need oxygen to move bones. Which systems work together to get it there?', a: 'Respiratory and blood circulatory systems', w: ['Digestive and skeletal systems', 'Only the skeletal system'], pic: ['lungs', 'heart'], why: 'The lungs take in oxygen and the blood carries it to the muscles, which pull on the bones.' },
];
const facts = bankPicker(BANK);
const fact = level => { const e = facts(level); return e.bone || e.joint ? partQuestion(e) : bankQuestion(e, 4); };

export default {
  id: 'y5_sci_body',
  mode: 'y5',
  subject: SUBJECT,
  name: 'Body Builder',
  topic: 'Skeleton and blood',
  icon: 'bone',
  hue: 20,
  gameType: 'choice',
  generate(level) {
    const r = Math.random();
    if (level <= 2) return r < 0.6 ? boneQuestion(level) : fact(level);
    if (level <= 5) return r < 0.3 ? boneQuestion(level) : r < 0.5 && level >= 4 ? jointQuestion() : fact(level);
    if (level >= 8 && r < 0.25) return pulseQuestion();
    if (r < 0.15) return boneQuestion(level);
    if (r < 0.25) return jointQuestion();
    return fact(level);
  },
};
export { BANK };
