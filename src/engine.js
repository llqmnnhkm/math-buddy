// Adaptive difficulty, stars, streaks, stickers and badges.
import { db, save } from './db.js';
import { STICKER_IDS } from './art.js';
import { CREATURES, RARITY } from './creatures.js';
import { OUTFITS } from './fx.js';

export const MAX_LEVEL = 10;
export const BOSS_LEVEL = 3; // bosses unlock here and ask questions at this level
export const STICKER_COST = 10;

export const STICKERS = STICKER_IDS;

export const BADGES = [
  { id: 'first', icon: 'confetti', name: 'First Round', desc: 'Finish your first game' },
  { id: 'perfect', icon: 'seal-check', name: 'Perfect!', desc: 'Every answer right on the first try' },
  { id: 'stars50', icon: 'star', name: 'Star Collector', desc: 'Earn 50 stars' },
  { id: 'streak3', icon: 'fire', name: 'On Fire', desc: 'Play 3 days in a row' },
  { id: 'speed20', icon: 'lightning', name: 'Lightning', desc: 'Score 20 in a Speed Round' },
  { id: 'stickers5', icon: 'sticker', name: 'Sticker Fan', desc: 'Collect 5 stickers' },
  { id: 'combo5', icon: 'sparkle', name: 'Combo Star', desc: 'Get 5 in a row' },
  { id: 'hatch', icon: 'egg-crack', name: 'Egg Hatcher', desc: 'Hatch your first creature' },
  { id: 'boss', icon: 'sword', name: 'Boss Beater', desc: 'Beat an island boss' },
  { id: 'dress', icon: 'coat-hanger', name: 'Dress Up', desc: 'Buy an outfit for Kiko' },
  { id: 'fever', icon: 'fire-fill', name: 'Fever!', desc: 'Reach Fever Mode' },
  { id: 'quest', icon: 'treasure-chest', name: 'Quest Hero', desc: 'Open a daily quest chest' },
  { id: 'ghost', icon: 'lightning', name: 'Ghost Buster', desc: 'Beat your ghost in a Speed Round' },
];

export const BOSS_REWARD = 15;
export const FEVER_AT = 5; // right in a row on the first try for Fever Mode (triple stars)
export const EGG_NEED = 3; // rounds per egg after the first one (the first needs 2)

const sum = a => a.reduce((x, y) => x + y, 0);

/**
 * Record one answer. Level goes up after 4 of the last 5 correct,
 * and down after 2 wrong in a row, so children win about 80% of the time.
 * In a learning level a wrong answer is not a mistake to practise and never moves the child down.
 */
export const LEARN_LEVELS = 3; // science levels 1 to 3 teach first: a lesson card, then a question about it

export function record(p, skillId, correct, learning = false) {
  const s = db.skill(p, skillId);
  const before = s.level;
  s.attempts++;
  if (correct) s.correct++;
  s.recent = [...(s.recent || []), correct ? 1 : 0].slice(-5);
  s.wrongRun = correct ? 0 : (s.wrongRun || 0) + 1;
  if (!correct && !learning) {
    // Counted per island and level ("y5_time:4"), so the list stays small even after a fast Speed Round.
    const key = `${skillId}:${before}`;
    p.mistakes[key] = Math.min(MISTAKE_CAP, (p.mistakes[key] || 0) + 1);
  }

  if (s.recent.length >= 5 && sum(s.recent) >= 4 && s.level < MAX_LEVEL) {
    s.level++;
    s.recent = [];
  } else if (s.wrongRun >= 2 && s.level > 1 && !learning) { // learning levels never send a child back
    s.level--;
    s.wrongRun = 0;
    s.recent = [];
  }

  s.last = Date.now();
  save();
  return s.level - before; // +1 level up, -1 level down, 0 same
}

const MISTAKE_CAP = 9;
/** Answered right on the first try in "Practise my mistakes": one less of that kind to practise. */
export function clearMistake(p, key) {
  if (--p.mistakes[key] > 0) return save();
  delete p.mistakes[key];
  save();
}

// Worked out when shown, never saved, so they always match the current number of levels.
/** Overall progress through all levels, 0 to 100 (parent corner). */
export const mastery = s => {
  const acc = s.recent?.length ? sum(s.recent) / s.recent.length : 0;
  return Math.round(((s.level - 1) + acc) / MAX_LEVEL * 100);
};
/** How close to the next level, 0 to 100 (island bar). 4 right of the last 5 levels up. */
export const toNextLevel = s => (s.level >= MAX_LEVEL ? 100 : Math.min(100, sum(s.recent || []) * 25));

const dayKey = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

const daysSince = key => Math.round((fromKey(dayKey(new Date())) - fromKey(key)) / 864e5);
const STREAK_GAP = 2; // forgiving: one missed day keeps the streak going

function updateStreak(p) {
  const key = dayKey(new Date());
  const st = p.streak;
  if (!st.last) { st.count = 1; }
  else if (st.last !== key) st.count = daysSince(st.last) <= STREAK_GAP ? st.count + 1 : 1;
  st.last = key;
}

/** Streak to show: 0 once it has lapsed, even before the next round resets it. */
export const streakNow = p => (p.streak.last && daysSince(p.streak.last) <= STREAK_GAP ? p.streak.count : 0);

function checkBadges(p, r) {
  const earned = [];
  const give = id => {
    if (!p.badges.includes(id)) { p.badges.push(id); earned.push(BADGES.find(b => b.id === id)); }
  };
  give('first');
  if (!r.speed && r.total >= 5 && r.correct === r.total) give('perfect');
  if (p.totalStars >= 50) give('stars50');
  if (p.streak.count >= 3) give('streak3');
  if (r.speed && r.correct >= 20) give('speed20');
  if (p.stickers.length >= 5) give('stickers5');
  if ((r.bestCombo || 0) >= 5) give('combo5');
  if (r.boss && r.won) give('boss');
  if ((r.bestCombo || 0) >= FEVER_AT) give('fever');
  if (r.beatGhost) give('ghost');
  return earned;
}

/** Close a round: award stars, update streak, best score and badges. */
export function finishSession(p, skillId, r) {
  const ratio = r.total ? r.correct / r.total : 0;
  const rating = r.speed
    ? (r.correct >= 20 ? 3 : r.correct >= 10 ? 2 : 1)
    : (ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1);
  const base = Math.max(1, r.speed ? Math.ceil(r.correct / 2) : r.correct);
  const bonus = r.bonus || 0;
  const stars = base + bonus;

  p.stars += stars;
  p.totalStars = (p.totalStars || 0) + stars;

  let newBest = false;
  if (r.speed && r.correct > (p.best[skillId] || 0)) { p.best[skillId] = r.correct; newBest = r.correct > 0; }

  updateStreak(p);
  logSession(p, skillId, r.correct, r.total, stars);
  const egg = crackEgg(p);
  const newBadges = checkBadges(p, r);
  const quests = questEvent(p, { skillId, correct: r.correct, bestCombo: r.bestCombo || 0, speed: r.speed ? r.correct : 0, stars });
  save();
  return { stars, base, bonus, rating, newBest, newBadges, egg, quests };
}

function logSession(p, id, correct, total, stars, extra = {}) {
  p.sessions.push({ id, correct, total, stars, at: Date.now(), ...extra });
  if (p.sessions.length > 300) p.sessions.splice(0, p.sessions.length - 300);
}

/* ---------- Eggs ---------- */

/** Every finished round cracks the egg a little. */
function crackEgg(p) {
  p.egg.cracks = Math.min(p.egg.need, p.egg.cracks + 1);
  return { cracks: p.egg.cracks, need: p.egg.need, ready: p.egg.cracks >= p.egg.need };
}

export const eggReady = p => p.egg.cracks >= p.egg.need;

/**
 * Roll a rarity using the fixed chances, then pick a creature of that rarity from the list.
 * If the child already has every creature of the rolled rarity, roll again among the rarities
 * still left, so the chances stay the same for whatever is still to find.
 */
export function pickByRarity(list, rand = Math.random) {
  const tiers = Object.keys(RARITY).filter(r => list.some(c => c.rarity === r));
  let roll = rand() * sum(tiers.map(r => RARITY[r].chance));
  const tier = tiers.find(r => (roll -= RARITY[r].chance) < 0) ?? tiers.at(-1);
  const pool = list.filter(c => c.rarity === tier);
  return pool[Math.floor(rand() * pool.length)];
}

/** Hatch a creature the player does not have yet (bonus stars once all are collected). */
export function hatchEgg(p) {
  if (!eggReady(p)) return null;
  const left = CREATURES.filter(c => !p.creatures.includes(c.id));
  let c, extraStars = 0;
  if (left.length) {
    c = pickByRarity(left);
    p.creatures.push(c.id);
  } else {
    c = pickByRarity(CREATURES);
    extraStars = 20;
    p.stars += extraStars;
    p.totalStars += extraStars;
  }
  p.egg = { cracks: 0, need: EGG_NEED };
  const newBadges = [];
  if (!p.badges.includes('hatch')) { p.badges.push('hatch'); newBadges.push(BADGES.find(b => b.id === 'hatch')); }
  save();
  return { creature: c, extraStars, newBadges, complete: !left.length };
}

/* ---------- Boss battles ---------- */

export function finishBoss(p, skillId, won, correct, total) {
  const stars = won ? BOSS_REWARD : 2;
  p.stars += stars;
  p.totalStars = (p.totalStars || 0) + stars;
  const firstWin = won && !p.trophies[skillId];
  if (won) p.trophies[skillId] = true;
  updateStreak(p);
  logSession(p, skillId, correct, total, stars, { boss: true, won });
  const egg = crackEgg(p);
  const newBadges = checkBadges(p, { boss: true, won, correct, total });
  const quests = questEvent(p, { skillId, correct, boss: won, stars });
  save();
  return { stars, firstWin, newBadges, egg, quests };
}

/* ---------- Kiko's closet ---------- */

export function buyOutfit(p, id) {
  const item = OUTFITS.find(o => o.id === id);
  if (!item || item.price === 0 || p.closet.includes(id) || p.stars < item.price) return false;
  p.stars -= item.price;
  p.closet.push(id);
  p.outfit[item.slot] = id;
  if (!p.badges.includes('dress')) p.badges.push('dress');
  save();
  return true;
}

/** Wear an owned item, or take it off if already worn. Free items (price 0) are always owned. */
export function toggleOutfit(p, id) {
  const item = OUTFITS.find(o => o.id === id);
  if (!item || !(item.price === 0 || p.closet.includes(id))) return;
  p.outfit[item.slot] = p.outfit[item.slot] === id ? null : id;
  save();
}

export function buySticker(p, sticker) {
  if (p.stars < STICKER_COST || p.stickers.includes(sticker)) return false;
  p.stars -= STICKER_COST;
  p.stickers.push(sticker);
  if (p.stickers.length >= 5 && !p.badges.includes('stickers5')) p.badges.push('stickers5');
  save();
  return true;
}

/** Choose a hatched creature to stand next to Kiko, or none. */
export function setSidekick(p, id) {
  if (id && !p.creatures.includes(id)) return;
  p.outfit.sidekick = p.outfit.sidekick === id ? null : id;
  save();
}

/* ---------- Daily quests ---------- */

export const QUEST_STARS = 15;

// Three quests a day for each mode: an easy one, a counting one and a special one.
// `need` is [little learners, Standard 5]. `when` says if the quest makes sense for this child today.
const QUEST_KINDS = {
  rounds: { slot: 0, need: [2, 3], text: n => `Finish ${n} rounds` },
  islands: { slot: 0, need: [2, 3], text: (n, pre) => `Play ${n} different ${pre ? 'games' : 'islands'}` },
  right: { slot: 1, need: [8, 20], text: n => `Get ${n} right on the first try` },
  stars: { slot: 1, need: [10, 20], text: n => `Earn ${n} stars` },
  fever: { slot: 2, need: [1, 1], text: () => `Reach Fever Mode (${FEVER_AT} in a row)` },
  boss: { slot: 2, need: [1, 1], text: () => 'Win a boss battle', when: p => Object.entries(p.skills).some(([id, s]) => id.startsWith(`${p.mode}_`) && s.level >= BOSS_LEVEL) },
  practice: { slot: 2, need: [1, 1], text: () => 'Practise your mistakes', when: p => Object.keys(p.mistakes).some(k => k.startsWith(`${p.mode}_`)) },
  speed: { slot: 2, need: [0, 10], text: n => `Score ${n} in a Speed Round`, when: p => p.mode === 'y5' },
  feed: { slot: 2, need: [1, 0], text: () => 'Feed Munchy a whole round', when: p => p.mode === 'pre' },
};

export const today = () => dayKey(new Date());

/** Today's quests for the child's mode, made fresh on a new day. */
export function dailyQuests(p, rand = Math.random) {
  const mode = p.mode || 'pre';
  const q = p.quests[mode];
  if (q && q.day === today()) return q;
  const pre = mode === 'pre';
  const list = [0, 1, 2].map(slot => {
    const kinds = Object.entries(QUEST_KINDS).filter(([, k]) => k.slot === slot && (!k.when || k.when(p)));
    const [id, k] = kinds[Math.floor(rand() * kinds.length)];
    return { id, need: k.need[pre ? 0 : 1], have: 0 };
  });
  p.quests[mode] = { day: today(), list, claimed: false, seen: [] };
  save();
  return p.quests[mode];
}

export const questText = (p, quest) => QUEST_KINDS[quest.id]?.text(quest.need, p.mode === 'pre') ?? '';
export const questsDone = q => q.list.every(x => x.have >= x.need);

/** Count a finished round or boss battle towards today's quests. Returns the quests it just finished. */
export function questEvent(p, ev) {
  const q = dailyQuests(p);
  const finished = [];
  for (const x of q.list) {
    if (x.have >= x.need) continue;
    switch (x.id) {
      case 'rounds': x.have++; break;
      case 'islands':
        if (ev.skillId !== 'practice' && !q.seen.includes(ev.skillId)) { q.seen.push(ev.skillId); x.have++; }
        break;
      case 'right': x.have += ev.correct || 0; break;
      case 'stars': x.have += ev.stars || 0; break;
      case 'fever': if (ev.bestCombo >= FEVER_AT) x.have = 1; break;
      case 'boss': if (ev.boss) x.have = 1; break;
      case 'practice': if (ev.skillId === 'practice') x.have = 1; break;
      case 'speed': x.have = Math.max(x.have, ev.speed || 0); break;
      case 'feed': if (ev.skillId === 'pre_feed') x.have = 1; break;
      default: break;
    }
    x.have = Math.min(x.have, x.need);
    if (x.have >= x.need) finished.push(x);
  }
  return finished.map(x => questText(p, x));
}

/** All three done: open the chest for stars and one more crack on the egg. */
export function openChest(p) {
  const q = dailyQuests(p);
  if (q.claimed || !questsDone(q)) return null;
  q.claimed = true;
  p.stars += QUEST_STARS;
  p.totalStars = (p.totalStars || 0) + QUEST_STARS;
  const egg = crackEgg(p);
  const newBadges = [];
  if (!p.badges.includes('quest')) { p.badges.push('quest'); newBadges.push(BADGES.find(b => b.id === 'quest')); }
  save();
  return { stars: QUEST_STARS, egg, newBadges };
}
