// Register every skill here. To add a skill: create a file with
// { id, mode, name, topic, icon, hue, gameType, generate(level) } and import it below.
import { numChoices, fmtNum } from './util.js';
import preCount from './pre_count.js';
import preBalloon from './pre_balloon.js';
import preAdd from './pre_add.js';
import preShapes from './pre_shapes.js';
import y5Speed from './y5_speed.js';
import y5Fractions from './y5_fractions.js';
import y5Rounding from './y5_rounding.js';
import y5Money from './y5_money.js';
import preCompare from './pre_compare.js';
import preCoins from './pre_coins.js';
import y5Time from './y5_time.js';
import y5Measure from './y5_measure.js';
import y5Space from './y5_space.js';
import y5Coords from './y5_coords.js';
import y5Data from './y5_data.js';
import y5Number from './y5_number.js';
import y5Polygon from './y5_polygon.js';
import prePattern from './pre_pattern.js';
import preFeed from './pre_feed.js';
import preSciLiving from './pre_sci_living.js';
import preSciSenses from './pre_sci_senses.js';
import preSciAnimals from './pre_sci_animals.js';
import preSciFloat from './pre_sci_float.js';
import preSciMagnet from './pre_sci_magnet.js';
import preSciWeather from './pre_sci_weather.js';
import y5SciBody from './y5_sci_body.js';
import y5SciSurvival from './y5_sci_survival.js';
import y5SciSeeds from './y5_sci_seeds.js';
import y5SciCircuit from './y5_sci_circuit.js';
import y5SciHeat from './y5_sci_heat.js';
import y5SciMatter from './y5_sci_matter.js';
import y5SciRust from './y5_sci_rust.js';
import y5SciSpace from './y5_sci_space.js';
import y5SciMachine from './y5_sci_machine.js';

export const SKILLS = [
  preCount, preBalloon, preAdd, preShapes, preCompare, preCoins, prePattern, preFeed,
  y5Speed, y5Number, y5Rounding, y5Fractions, y5Money, y5Time, y5Measure, y5Space, y5Polygon, y5Coords, y5Data,
  preSciLiving, preSciSenses, preSciAnimals, preSciFloat, preSciMagnet, preSciWeather,
  y5SciBody, y5SciSurvival, y5SciSeeds, y5SciCircuit, y5SciHeat, y5SciMatter, y5SciRust, y5SciSpace, y5SciMachine,
];
export const SUBJECTS = [
  { id: 'math', name: 'Maths', icon: 'calculator' },
  { id: 'sci', name: 'Science', icon: 'flask' },
];
export const subjectOf = s => s.subject || 'math';
export const skillsFor = (mode, subject = 'math') => SKILLS.filter(s => s.mode === mode && subjectOf(s) === subject);

// Turn any question into tap-to-answer choices, so every island can have a boss and be practised.
export function asChoice(skill, level) {
  const q = skill.generate(level);
  if (q.choices) return q;
  if (q.numbers) return { ...q, choices: q.numbers, choiceClass: 'big' };
  const spread = Math.max(3, Math.round(q.answer * 0.1));
  const choices = numChoices(q.answer, 4, spread, 0).map(n => ({ html: fmtNum(n), value: n }));
  return { ...q, choices, explanation: q.explanation || `The answer is ${fmtNum(q.answer)}.` };
}
export const getSkill = id => SKILLS.find(s => s.id === id);
