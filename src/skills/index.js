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
import prePattern from './pre_pattern.js';
import preFeed from './pre_feed.js';

export const SKILLS = [
  preCount, preBalloon, preAdd, preShapes, preCompare, preCoins, prePattern, preFeed,
  y5Speed, y5Rounding, y5Fractions, y5Money, y5Time, y5Measure, y5Space, y5Coords, y5Data,
];
export const skillsFor = mode => SKILLS.filter(s => s.mode === mode);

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
