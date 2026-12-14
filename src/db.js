// Local storage for profiles and progress. Cloud sync (cloud.js) is optional and merges by player.
import { MAX_LEVEL } from './engine.js'; // engine imports db too; MAX_LEVEL is only read when a backup is checked
const KEY = 'mathbuddy:v1';

const blank = () => ({ profiles: [], current: null, deleted: {} });

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || blank();
  } catch {
    return blank();
  }
}

const state = load();
state.deleted ||= {}; // player id -> when it was deleted, so a sync doesn't bring it back

/* ---------- Change tracking for sync ---------- */
// Each player gets an `updated` time whenever anything about them changes, found by comparing
// with what was last saved. A sync keeps the newer copy of each player.

const withoutStamp = p => { const { updated, ...rest } = p; return JSON.stringify(rest); };
const lastSaved = new Map(state.profiles.map(p => [p.id, withoutStamp(p)]));
let onSaved = null;
/** cloud.js listens here to sync a few seconds after progress changes. */
export const setSaveListener = fn => { onSaved = fn; };

export function save() {
  const now = Date.now();
  for (const p of state.profiles) {
    const j = withoutStamp(p);
    if (lastSaved.get(p.id) !== j) { p.updated = now; lastSaved.set(p.id, j); }
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked: keep playing in memory */
  }
  onSaved?.();
}

/**
 * Merge two copies of everyone's progress. For each player the copy changed most recently wins;
 * a player deleted after their last change stays deleted. Pure, so it can be tested.
 */
export function mergeStates(local, remote) {
  const deleted = { ...(remote.deleted || {}) };
  for (const [id, t] of Object.entries(local.deleted || {})) deleted[id] = Math.max(deleted[id] || 0, t);
  const byId = new Map();
  for (const p of [...local.profiles, ...remote.profiles]) {
    const had = byId.get(p.id);
    if (!had || (p.updated || 0) > (had.updated || 0)) byId.set(p.id, p);
  }
  const order = [...new Set([...local.profiles, ...remote.profiles].map(p => p.id))];
  const profiles = order.map(id => byId.get(id)).filter(p => !(deleted[p.id] >= (p.updated || 0)));
  return { profiles, deleted };
}

/** What the cloud stores: every player plus the deleted list. */
export const cloudSnapshot = () => ({ profiles: state.profiles, deleted: state.deleted });

/**
 * Bring a merged copy into this device. Players keep the same object where they already exist,
 * so a screen holding a player keeps working. Returns true if anything changed here.
 */
export function applyMerged(merged) {
  const before = JSON.stringify(cloudSnapshot());
  const keep = new Map(state.profiles.map(p => [p.id, p]));
  state.profiles = merged.profiles.map(p => {
    const mine = keep.get(p.id);
    if (!mine || mine === p) return p;
    for (const k of Object.keys(mine)) if (!(k in p)) delete mine[k];
    return Object.assign(mine, p);
  });
  state.deleted = merged.deleted;
  if (!state.profiles.some(p => p.id === state.current)) state.current = null;
  for (const p of state.profiles) lastSaved.set(p.id, withoutStamp(p));
  const changed = JSON.stringify(cloudSnapshot()) !== before;
  if (changed) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }
  return changed;
}

const newSkill = () => ({
  level: 1, attempts: 0, correct: 0, recent: [], wrongRun: 0, last: null,
});

const freshProgress = () => ({
  stars: 0, totalStars: 0, stickers: [], badges: [], skills: {}, best: {},
  streak: { count: 0, last: null }, sessions: [],
  egg: { cracks: 0, need: 2 }, creatures: [], trophies: {}, outfit: {}, closet: [],
  mistakes: {}, // "skillId:level" -> how many to practise
  subject: 'math', // which subject the map shows: math or sci
  quests: {}, // mode -> today's daily quests
  ghost: {}, // Speed Round island -> times (ms) of each right answer in the best round
});

/** Fill in fields added in later versions so older saved players keep working. */
export function upgradeProfile(p) {
  const base = freshProgress();
  for (const k of Object.keys(base)) if (p[k] === undefined) p[k] = base[k];
  return p;
}

/* ---------- Backup file ---------- */

const NOT_BACKUP = 'This is not a Math Buddy backup file.';

/** Every value in a backup must be plain data: ids made of safe characters, finite numbers. */
function checkValue(v, key) {
  if (typeof v === 'string') {
    // Names are escaped wherever they are shown; every other string is an id or a date.
    if (key !== 'name' && !/^[\w .:-]*$/.test(v)) throw new Error(NOT_BACKUP);
  } else if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new Error(NOT_BACKUP);
  } else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      if (!/^[\w .:-]*$/.test(k)) throw new Error(NOT_BACKUP);
      checkValue(x, k);
    }
  } else if (v !== null && typeof v !== 'boolean') throw new Error(NOT_BACKUP);
}

/** Parse and check a backup file's text. Returns its profiles, or throws with a short reason. */
export function readBackup(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(NOT_BACKUP); }
  if (data?.app !== 'math-buddy' || !Array.isArray(data.profiles)) throw new Error(NOT_BACKUP);
  for (const p of data.profiles) {
    if (typeof p?.id !== 'string' || typeof p.name !== 'string' || !p.name.trim() || typeof p.stars !== 'number') throw new Error(NOT_BACKUP);
    checkValue(p);
    // Each saved field must have the shape the app expects (a list stays a list), or the app would fail on every start.
    for (const [k, v] of Object.entries(freshProgress())) {
      if (p[k] !== undefined && (p[k] === null || Array.isArray(p[k]) !== Array.isArray(v) || typeof p[k] !== typeof v)) throw new Error(NOT_BACKUP);
    }
    // Questions are made from these levels, so a level outside 1..MAX_LEVEL would break an island.
    const okLevel = l => Number.isInteger(l) && l >= 1 && l <= MAX_LEVEL;
    if (Object.values(p.skills || {}).some(s => !s || typeof s !== 'object' || Array.isArray(s) || !okLevel(s.level))) throw new Error(NOT_BACKUP);
    if (Object.entries(p.mistakes || {}).some(([k, n]) => !okLevel(Number(k.split(':')[1])) || !Number.isInteger(n) || n < 1)) throw new Error(NOT_BACKUP);
  }
  return data.profiles;
}

export const db = {
  backup() { return JSON.stringify({ app: 'math-buddy', version: 1, saved: Date.now(), profiles: state.profiles }); },

  /** Replace every player with the ones from a checked backup (from readBackup). */
  restore(profiles) {
    const now = Date.now();
    const keep = new Set(profiles.map(p => p.id));
    // Players that the backup replaces are deleted everywhere, including on synced devices.
    for (const p of state.profiles) if (!keep.has(p.id)) state.deleted[p.id] = now;
    for (const p of profiles) { p.updated = now; delete state.deleted[p.id]; lastSaved.delete(p.id); }
    state.profiles = profiles;
    state.current = null;
    save();
  },

  get profiles() { return state.profiles; },

  current() { return state.profiles.find(p => p.id === state.current) || null; },

  setCurrent(id) { state.current = id; save(); },

  addProfile(name, avatar) {
    const p = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name, avatar, mode: null, created: Date.now(), ...freshProgress(),
    };
    state.profiles.push(p);
    state.current = p.id;
    save();
    return p;
  },

  setMode(p, mode) { p.mode = mode; save(); },

  /** The Parent corner PIN, kept as a hash on this device only (it is not synced or put in backups). */
  get pinHash() { return state.pin || null; },
  setPinHash(h) { state.pin = h; save(); },

  skill(p, id) { return (p.skills[id] ||= newSkill()); },

  resetProfile(id) {
    const p = state.profiles.find(x => x.id === id);
    if (p) { Object.assign(p, freshProgress()); save(); }
  },

  deleteProfile(id) {
    state.deleted[id] = Date.now();
    state.profiles = state.profiles.filter(x => x.id !== id);
    if (state.current === id) state.current = null;
    save();
  },
};
