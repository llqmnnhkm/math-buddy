// Daily quests, the chest, Fever Mode bonus and the ghost record. Run with: node test/quests.test.mjs
import assert from 'node:assert/strict';
import { db, readBackup } from '../src/db.js';
import { dailyQuests, questEvent, questsDone, openChest, questText, finishSession, finishBoss, QUEST_STARS, FEVER_AT, today, record, LEARN_LEVELS } from '../src/engine.js';

const kid = db.addProfile('Quester', 'cat');
db.setMode(kid, 'y5');

// Three quests a day, one from each slot, and the same list all day.
const q = dailyQuests(kid);
assert.equal(q.list.length, 3);
assert.equal(q.day, today());
assert.equal(dailyQuests(kid), q);
assert.ok(['rounds', 'islands'].includes(q.list[0].id));
assert.ok(['right', 'stars'].includes(q.list[1].id));
assert.ok(['fever', 'boss', 'practice', 'speed'].includes(q.list[2].id), 'Standard 5 never gets Feed the Monster');
for (const x of q.list) assert.ok(questText(kid, x).length > 5);

// No boss or practice quest until the child has a boss or mistakes in this mode.
for (let k = 0; k < 40; k++) {
  kid.quests = {};
  const id = dailyQuests(kid).list[2].id;
  assert.ok(['fever', 'speed'].includes(id), id);
}

// Yesterday's quests are replaced.
kid.quests.y5.day = '2000-1-1';
assert.notEqual(dailyQuests(kid).day, '2000-1-1');

// Progress counts up, never past what is needed, and the chest only opens when all three are done.
kid.quests.y5 = { day: today(), seen: [], claimed: false, list: [
  { id: 'islands', need: 3, have: 0 }, { id: 'right', need: 20, have: 0 }, { id: 'fever', need: 1, have: 0 },
] };
assert.equal(openChest(kid), null);
questEvent(kid, { skillId: 'y5_money', correct: 9, bestCombo: 2 });
questEvent(kid, { skillId: 'y5_money', correct: 9, bestCombo: 3 });
assert.equal(kid.quests.y5.list[0].have, 1, 'the same island twice counts once');
const done = questEvent(kid, { skillId: 'y5_time', correct: 10, bestCombo: FEVER_AT });
assert.equal(kid.quests.y5.list[1].have, 20);
assert.equal(kid.quests.y5.list[2].have, 1);
assert.equal(done.length, 2);
assert.equal(questsDone(kid.quests.y5), false);
questEvent(kid, { skillId: 'practice', correct: 3 });
assert.equal(kid.quests.y5.list[0].have, 2, 'practice is not a new island');
questEvent(kid, { skillId: 'y5_data', correct: 3 });
assert.equal(questsDone(kid.quests.y5), true);

const stars = kid.stars, cracks = kid.egg.cracks;
const chest = openChest(kid);
assert.equal(chest.stars, QUEST_STARS);
assert.equal(kid.stars, stars + QUEST_STARS);
assert.equal(kid.egg.cracks, Math.min(kid.egg.need, cracks + 1));
assert.ok(kid.badges.includes('quest'));
assert.equal(openChest(kid), null, 'one chest a day');

// Rounds and boss battles feed the quests through the normal finish.
kid.quests.y5 = { day: today(), seen: [], claimed: false, list: [
  { id: 'rounds', need: 3, have: 0 }, { id: 'stars', need: 20, have: 0 }, { id: 'boss', need: 1, have: 0 },
] };
const out = finishSession(kid, 'y5_money', { correct: 8, total: 10, bonus: 4, bestCombo: FEVER_AT });
assert.equal(kid.quests.y5.list[0].have, 1);
assert.equal(kid.quests.y5.list[1].have, 12);
assert.ok(kid.badges.includes('fever'));
assert.deepEqual(out.quests, []);
finishBoss(kid, 'y5_money', false, 2, 5);
assert.equal(kid.quests.y5.list[2].have, 0, 'a lost battle does not count');
const won = finishBoss(kid, 'y5_money', true, 8, 9);
assert.ok(won.quests.includes('Win a boss battle'));

// Little learners get their own quests, and Feed the Monster can only show up there.
db.setMode(kid, 'pre');
const pre = dailyQuests(kid);
assert.notEqual(pre, kid.quests.y5);
assert.ok(pre.list.every(x => x.id !== 'speed'));

// Ghost times survive a backup.
kid.ghost.y5_speed = [1200, 3400, 5100];
const back = readBackup(db.backup());
assert.deepEqual(back.find(p => p.id === kid.id).ghost.y5_speed, [1200, 3400, 5100]);

// Science learning levels: wrong answers neither drop the level nor become mistakes; 4 of 5 right still moves up.
assert.equal(LEARN_LEVELS, 3);
kid.skills.y5_sci_heat = { level: 2, attempts: 0, correct: 0, recent: [], wrongRun: 0, last: 0 };
kid.mistakes = {};
record(kid, 'y5_sci_heat', false, true);
record(kid, 'y5_sci_heat', false, true);
record(kid, 'y5_sci_heat', false, true);
assert.equal(kid.skills.y5_sci_heat.level, 2, 'learning never sends a child back');
assert.deepEqual(kid.mistakes, {}, 'learning slips are not mistakes to practise');
for (let k = 0; k < 5; k++) record(kid, 'y5_sci_heat', true, true);
assert.equal(kid.skills.y5_sci_heat.level, 3);
record(kid, 'y5_sci_heat', false);
record(kid, 'y5_sci_heat', false);
assert.equal(kid.skills.y5_sci_heat.level, 2, 'normal answers still move down');

db.deleteProfile(kid.id);
console.log('quest tests passed');
