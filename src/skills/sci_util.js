// Helpers for the science islands: a bank of facts picked by level, picture choices and sorting boards.
import { pick, shuffle } from './util.js';
import { pic, picLabel } from '../sciart.js';

export const SUBJECT = 'sci';

/** A picture answer button: the drawing with its name under it. */
export const picChoice = id => ({ html: `<span class="pchoice">${pic(id)}<b>${picLabel(id)}</b></span>`, value: id });

/** One or more big pictures above the question. */
export const bigPic = (...ids) => `<div class="sci-pics">${ids.map(id => `<span class="sci-pic">${pic(id)}</span>`).join('')}</div>`;

export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const aOrAn = word => (/^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`);

/**
 * Pick a fact for this level: mostly from the newest levels, never the last few again.
 * Entries: { lv, q, a, w: [wrong answers], why, pic?, pics?, visual?, say? }
 * With `pics: true`, the answer and wrong answers are picture ids.
 */
export function bankPicker(bank) {
  const recent = [];
  return level => {
    const low = Math.min(...bank.map(e => e.lv));
    const pool = bank.filter(e => e.lv <= Math.max(level, low));
    const fresh = pool.filter(e => !recent.includes(e));
    const near = fresh.filter(e => e.lv >= level - 2);
    const e = near.length && Math.random() < 0.7 ? pick(near) : pick(fresh.length ? fresh : pool);
    recent.push(e);
    while (recent.length && recent.length > Math.min(10, pool.length - 1)) recent.shift();
    return e;
  };
}

/** Turn a bank entry into a question with `n` choices. */
export function bankQuestion(e, n) {
  const opts = shuffle([e.a, ...shuffle(e.w).slice(0, n - 1)]);
  return {
    prompt: e.q,
    speak: e.say,
    visual: e.visual ?? (e.pic ? bigPic(...[].concat(e.pic)) : undefined),
    answer: e.a,
    choices: e.pics ? opts.map(picChoice) : opts,
    choiceClass: e.pics ? 'pics' : 'words',
    explanation: e.why,
  };
}

/**
 * A sorting board: tap or drag each picture into the right group.
 * `groups` are { id, label, icon } and `things` are { id (picture), bin, lv, why }.
 */
export function sortBoard({ prompt, groups, things, level, count, hard = 7, style = '' }) {
  const pool = things.filter(t => t.lv <= level);
  // Every group gets at least one thing, about half are the newest (trickiest) ones, the rest from anywhere.
  const newest = shuffle(pool.filter(t => t.lv >= Math.min(level, hard) - 2)).slice(0, Math.ceil(count / 2));
  for (const g of groups) {
    if (!newest.some(t => t.bin === g.id)) newest.push(pick(pool.filter(t => t.bin === g.id)));
  }
  const rest = shuffle(pool.filter(t => !newest.includes(t))).slice(0, Math.max(0, count - newest.length));
  const picked = shuffle([...newest, ...rest]);
  return { prompt, speak: prompt, groups, style, items: picked.map(t => ({ pic: t.id, bin: t.bin, why: t.why })) };
}

/** The tap-to-answer version of a sorting thing, for bosses and practice. */
export function sortQuestion({ thing, groups, ask }) {
  const label = picLabel(thing.id);
  return {
    prompt: ask(label),
    visual: bigPic(thing.id),
    answer: thing.bin,
    choices: groups.map(g => ({ html: g.label, value: g.id })),
    choiceClass: 'words two',
    explanation: thing.why,
  };
}
