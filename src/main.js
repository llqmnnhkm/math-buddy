import { db, save, upgradeProfile, readBackup } from './db.js';
import { initCloud, signIn, signInEmail, resetPassword, signOutCloud, syncNow, cloudStatus, onCloudStatus } from './cloud.js';
import { speak, sfx, setSound, soundOn, stopSpeech } from './audio.js';
import { mascot, mascotSay, confetti, setOutfit, kikoSvg, OUTFITS, SLOTS, setSidekickArt } from './fx.js';
import { skillsFor, getSkill, asChoice, SUBJECTS } from './skills/index.js';
import { pic, picLabel } from './sciart.js';
import {
  record, finishSession, buySticker, STICKERS, STICKER_COST, BADGES, MAX_LEVEL, BOSS_LEVEL,
  hatchEgg, eggReady, finishBoss, buyOutfit, toggleOutfit, streakNow, mastery, toNextLevel, clearMistake, setSidekick, EGG_NEED,
  FEVER_AT, dailyQuests, questText, questsDone, openChest, QUEST_STARS, LEARN_LEVELS,
} from './engine.js';
import { CREATURES, RARITY, creature, mystery, eggSvg, BOSSES, bossSvg, munchySvg, creatureSvg, hatchEggSvg } from './creatures.js';
import { fmtNum, shuffle } from './skills/util.js';
import { columnForm, answerBoxes, fillBoxes, readBoxes, startBox } from './column.js';
import { icon } from './icons.js';
import { animHtml, playAnims } from './anim.js';
import { animal, ANIMAL_IDS, sticker, item, tenFrames, COUNTER_RED, COUNTER_BLUE } from './art.js';

const app = document.getElementById('app');
const $ = s => app.querySelector(s);
const $$ = s => [...app.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = a => a[Math.floor(Math.random() * a.length)];

const AVATARS = ANIMAL_IDS;
const STAR = icon('star-fill', 'star');
const FIRE = icon('fire-fill', 'fire');
const CHEERS = ['Great job!', 'Awesome!', 'You got it!', 'Super!', 'Well done!', 'Brilliant!', 'Fantastic!'];
const OOPS = ['Oops, try again!', 'Almost! Try once more.', 'Not quite. You can do it!'];
const BALLOON_COLORS = ['#ff6b6b', '#ffb703', '#6bcb77', '#4d96ff', '#c77dff', '#ff8fab'];

// gen changes whenever we leave a screen, so delayed callbacks from an old game do nothing.
let gen = 0;
let cleanup = null;
let playing = false;
const later = (fn, ms) => { const g = gen; setTimeout(() => { if (g === gen) fn(); }, ms); };

/** Wiggle an element to say "not that". */
function shake(el) {
  if (!el) return;
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}

function show(html, mode = '', keep = false) {
  if (!keep) { gen++; playing = false; }
  if (cleanup) { cleanup(); cleanup = null; }
  stopSpeech();
  if (!keep) document.querySelectorAll('.confetti').forEach(c => c.remove());
  document.body.className = mode ? `mode-${mode}` : '';
  setOutfit(db.current()?.outfit);
  app.innerHTML = html;
  window.scrollTo(0, 0);
  refreshUpdateBanner();
}

/* ---------- Home and profiles ---------- */

function home() {
  const ps = db.profiles;
  if (!ps.length) return createProfile(true);
  show(`<div class="screen center">
    <h1 class="title">Math Buddy</h1>
    ${mascot('Hi! Who is playing today?')}
    <div class="profile-grid">
      ${ps.map(p => `<button class="profile-card" data-id="${p.id}"><span class="avatar">${animal(p.avatar)}</span><span class="pname">${esc(p.name)}</span><small>${STAR} ${p.stars}</small></button>`).join('')}
      <button class="profile-card add" id="add"><span class="avatar add-ic">${icon('plus')}</span><span class="pname">Add player</span></button>
    </div>
    <button class="link" id="parent">${icon('users-three')} Parent corner</button>
  </div>`);
  $$('.profile-card[data-id]').forEach(b => b.onclick = () => {
    sfx('tap');
    db.setCurrent(b.dataset.id);
    setOutfit(db.current().outfit);
    db.current().mode ? map() : modeSelect();
  });
  $('#add').onclick = () => createProfile(false);
  $('#parent').onclick = parentGate;
}

function createProfile(first) {
  let avatar = AVATARS[0];
  const hello = first ? "Hi! I'm Kiko the cat. What's your name?" : "Let's add a new player!";
  show(`<div class="screen center">
    ${first ? '<h1 class="title">Math Buddy</h1>' : ''}
    ${mascot(hello)}
    <div class="card form">
      <label class="label" for="name">Name</label>
      <input id="name" maxlength="16" autocomplete="off" placeholder="e.g. Aiman">
      <div class="label">Pick your animal</div>
      <div class="avatar-pick">${AVATARS.map((a, i) => `<button class="av ${i === 0 ? 'sel' : ''}" data-a="${a}" aria-label="${a}">${animal(a)}</button>`).join('')}</div>
      <button class="btn" id="save">Let's go! ${icon('arrow-right')}</button>
      ${first ? '' : '<button class="link" id="cancel">Cancel</button>'}
    </div>
  </div>`);
  $$('.av').forEach(b => b.onclick = () => {
    $$('.av').forEach(x => x.classList.remove('sel'));
    b.classList.add('sel');
    avatar = b.dataset.a;
    sfx('tap');
  });
  const submit = () => {
    const input = $('#name');
    const name = input.value.trim();
    if (!name) { shake(input); input.focus(); return; }
    db.addProfile(name, avatar);
    sfx('win');
    modeSelect();
  };
  $('#save').onclick = submit;
  $('#name').onkeydown = e => { if (e.key === 'Enter') submit(); };
  if (!first) $('#cancel').onclick = home;
}

function modeSelect() {
  const p = db.current();
  show(`<div class="screen center">
    ${mascot(`Which one are you, ${esc(p.name)}?`)}
    <div class="mode-grid">
      <button class="mode-card pre" data-m="pre"><span class="mode-icon">${animal('rabbit')}</span><b>Little Learners</b><small>Age 5 · counting, numbers, shapes, adding</small></button>
      <button class="mode-card y5" data-m="y5"><span class="mode-icon rocket">${icon('rocket-launch')}</span><b>Standard 5</b><small>KSSR Year 5 · numbers, fractions, rounding, money</small></button>
    </div>
    <button class="link" id="back">Back</button>
  </div>`);
  $$('.mode-card').forEach(b => b.onclick = () => { sfx('tap'); db.setMode(p, b.dataset.m); map(); });
  $('#back').onclick = home;
}

/* ---------- Topic map ---------- */

function topbar(p, extra = '') {
  return `<header class="topbar">
    <button class="icon-btn" id="home" aria-label="Home">${icon('house')}</button>
    <div class="who"><span class="mini-av">${animal(p.avatar)}</span><span class="wname">${esc(p.name)}</span></div>
    <div class="pill" title="Stars">${STAR} ${p.stars}</div>
    <div class="pill" title="Day streak">${FIRE} ${streakNow(p)}</div>
    ${extra}
  </header>`;
}

function map() {
  const p = db.current();
  if (!p) return home();
  if (!p.mode) return modeSelect();
  if (!SUBJECTS.some(x => x.id === p.subject)) p.subject = 'math';
  const sci = p.subject === 'sci';
  const list = skillsFor(p.mode, p.subject);
  const hello = p.mode === 'pre'
    ? `Pick a ${sci ? 'science ' : ''}game, ${esc(p.name)}!`
    : `Choose ${sci ? 'a science' : 'an'} island to explore, ${esc(p.name)}!`;
  setOutfit(p.outfit);
  const ready = eggReady(p);
  const left = p.egg.need - p.egg.cracks;
  const missed = mistakesOf(p).reduce((a, m) => a + m.n, 0);
  show(`${topbar(p, `<button class="icon-btn" id="closet" aria-label="Kiko's closet">${icon('coat-hanger')}</button><button class="icon-btn" id="stickers" aria-label="My collection">${icon('sticker')}</button><button class="icon-btn" id="sound" aria-label="Sound">${icon(soundOn() ? 'speaker-high' : 'speaker-slash')}</button>`)}
  <div class="screen">
    ${mascot(hello)}
    <button class="egg-card ${ready ? 'ready' : ''}" id="egg">
      <span class="egg-mini">${eggSvg(p.egg.cracks, p.egg.need)}</span>
      <span class="egg-text"><b>${ready ? 'Your egg is ready to hatch!' : 'Mystery egg'}</b>
      <small>${ready ? 'Tap to hatch it' : `${left} more ${left === 1 ? 'round' : 'rounds'} to hatch`}</small></span>
      <span class="egg-count">${icon('egg-crack')} ${p.creatures.length}/${CREATURES.length}</span>
    </button>
    ${questCard(p)}
    <div class="subject-tabs" role="tablist" aria-label="Subject">
      ${SUBJECTS.map(x => `<button class="subject-tab ${x.id === p.subject ? 'on' : ''}" role="tab" aria-selected="${x.id === p.subject}" data-sub="${x.id}">${icon(x.icon)} ${x.name}</button>`).join('')}
    </div>
    ${missed ? `<button class="egg-card practice" id="practice">
      <span class="practice-ic">${icon(PRACTICE.icon)}</span>
      <span class="egg-text"><b>Practise my mistakes</b><small>${missed} ${missed === 1 ? 'question' : 'questions'} to try again</small></span>
    </button>` : ''}
    <div class="island-grid">
      ${list.map(s => {
        const st = db.skill(p, s.id);
        const bossOpen = st.level >= BOSS_LEVEL || p.trophies[s.id];
        const won = p.trophies[s.id];
        return `<div class="island-wrap" style="--hue:${s.hue}">
          <button class="island" data-id="${s.id}">
            ${won ? `<span class="island-trophy" title="Boss beaten">${icon('trophy-fill', 'trophy')}</span>` : ''}
            <span class="island-icon">${icon(s.icon)}</span>
            <span class="island-name">${s.name}</span>
            <span class="island-topic">${s.topic}</span>
            ${s.subject === 'sci' && st.level <= LEARN_LEVELS ? `<span class="learn-chip">${icon('lightbulb')} Learning</span>` : ''}
            <span class="lvl">${'●'.repeat(st.level)}${'○'.repeat(MAX_LEVEL - st.level)} Level ${st.level}</span>
            <span class="mbar" title="Next level"><i style="width:${toNextLevel(st)}%"></i></span>
          </button>
          ${bossOpen
            ? `<button class="boss-btn" data-boss="${s.id}">${icon('sword')} ${won ? 'Rematch' : 'Boss battle!'}</button>`
            : `<div class="boss-btn locked">${icon('lock-simple-fill')} Boss at level ${BOSS_LEVEL}</div>`}
        </div>`;
      }).join('')}
    </div>
    <button class="link" id="switch">Switch to ${p.mode === 'pre' ? 'Standard 5' : 'Little Learners'}</button>
  </div>`, p.mode);
  $('#home').onclick = home;
  $('#stickers').onclick = stickerBook;
  $('#closet').onclick = () => closet();
  $('#egg').onclick = () => (eggReady(p) ? hatchScreen() : mascotSay(`Finish ${left} more ${left === 1 ? 'round' : 'rounds'} and your egg will hatch!`, 'happy'));
  $$('.boss-btn[data-boss]').forEach(b => b.onclick = () => { sfx('tap'); bossBattle(b.dataset.boss); });
  $('#practice')?.addEventListener('click', () => { sfx('tap'); practise(); });
  $('#chest')?.addEventListener('click', () => { sfx('tap'); chestScreen(); });
  $('#sound').onclick = () => { setSound(!soundOn()); map(); };
  $('#switch').onclick = () => { db.setMode(p, p.mode === 'pre' ? 'y5' : 'pre'); map(); };
  $$('.island').forEach(b => b.onclick = () => { sfx('tap'); play(b.dataset.id); });
  $$('.subject-tab').forEach(b => b.onclick = () => {
    if (b.dataset.sub === p.subject) return;
    sfx('tap');
    p.subject = b.dataset.sub;
    save();
    map();
  });
  if (p.mode === 'pre') speak(hello);
}

/* ---------- Games ---------- */

function play(id) {
  const skill = getSkill(id);
  const p = db.current();
  gen++;
  playing = true;
  ({ choice: runChoice, balloon: runBalloon, speed: runSpeed, feed: runFeed, sort: runSort })[skill.gameType](skill, p);
}

/* ---------- Practise my mistakes ---------- */

const PRACTICE = { id: 'practice', icon: 'arrow-counter-clockwise', name: 'Practise my mistakes' };

/** The kinds of question this child got wrong, in their mode, most missed first. Checked here, since backups feed it. */
function mistakesOf(p) {
  return Object.entries(p.mistakes)
    .map(([key, n]) => { const [id, l] = key.split(':'); return { key, n, skill: getSkill(id), level: Number(l) }; })
    .filter(m => m.skill?.mode === p.mode && Number.isInteger(m.level) && m.level >= 1 && m.level <= MAX_LEVEL && m.n > 0)
    .sort((a, b) => b.n - a.n);
}

function practise() {
  const p = db.current();
  const total = p.mode === 'pre' ? 5 : 10;
  const round = shuffle(mistakesOf(p).flatMap(m => Array(m.n).fill(m)).slice(0, total));
  if (!round.length) return map();
  gen++;
  playing = true;
  runChoice(PRACTICE, p, round);
}

const progressBar = (skill, i, total) => `<header class="topbar">
  <button class="icon-btn" id="quit" aria-label="Quit">${icon('x')}</button>
  <div class="dots">${Array.from({ length: total }, (_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>
  <div class="combo" id="combo" hidden></div>
  <div class="who skill-ic">${icon(skill.icon)}</div>
</header>`;

/**
 * Combo meter: 3 right in a row on the first try turns on x2 (one bonus star per answer).
 * 5 in a row is Fever Mode: the screen catches fire and every answer gives triple stars
 * (two bonus stars) until the next miss.
 */
function comboTracker() {
  let run = 0, bonus = 0, best = 0;
  const fever = () => run >= FEVER_AT;
  const render = (bump = false) => {
    const el = document.getElementById('combo');
    document.querySelector('.screen.play')?.classList.toggle('fever', fever());
    if (!el) return;
    el.hidden = run < 3;
    el.classList.toggle('hot', fever());
    el.innerHTML = fever()
      ? `${icon('fire-fill', 'fire')} FEVER x3 <small>${run} in a row</small>`
      : `${icon('fire-fill', 'fire')} x2 <small>${run} in a row</small>`;
    if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
  };
  const banner = () => {
    const b = document.createElement('div');
    b.className = 'fever-banner';
    b.innerHTML = `${icon('fire-fill')} FEVER! <small>Triple stars</small>`;
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 1600);
  };
  return {
    render,
    hit(ok) {
      if (!ok) {
        if (fever()) mascotSay('Fever over. Get 5 in a row to light it up again!', 'oops');
        run = 0;
        render();
        return;
      }
      run++;
      best = Math.max(best, run);
      if (run >= 3) bonus += fever() ? 2 : 1;
      render(true);
      if (run === FEVER_AT) { sfx('fever'); banner(); mascotSay('FEVER MODE! Triple stars!', 'dance'); }
      else if (run > FEVER_AT && run % 5 === 0) { sfx('combo'); mascotSay(`${run} in a row! Still on fire!`, 'dance'); }
      else if (run === 3) { sfx('combo'); mascotSay('3 in a row! Combo x2!', 'happy'); }
    },
    get bonus() { return bonus; },
    get best() { return best; },
  };
}

const bindQuit = () => { $('#quit').onclick = map; };

// The child's own island record goes along, so an island can remember where a child is (Time Travel's learning questions).
const nextQuestion = (skill, p) => { const st = db.skill(p, skill.id); return skill.generate(st.level, st); };

// Science levels 1 to 3 are learning levels: each question starts with a lesson card.
const learning = (skill, p) => skill.subject === 'sci' && db.skill(p, skill.id).level <= LEARN_LEVELS;

/** The lesson card: the picture, the answer and the fact behind it, read aloud. Calls go() when the child is ready. */
function lesson(skill, p, q, step, total, go) {
  const right = q.choices.find(c => String(c.value ?? c) === String(q.answer));
  const chip = right?.html ?? esc(right ?? q.answer);
  const fact = q.learn || q.explanation;
  show(`${progressBar(skill, step, total)}
  <div class="screen play learn">
    ${mascot("Let's learn!", 'small')}
    <div class="lesson">
      <span class="lesson-tag">${icon('lightbulb')} Learn</span>
      ${q.anim && animHtml(q.anim) ? `<div class="visual">${animHtml(q.anim)}</div>` : q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      <div class="lesson-answer">${chip}</div>
      <p class="lesson-text">${fact}</p>
    </div>
    <div class="row"><button class="btn" id="ready">${icon('check-fill')} I've got it!</button>
    <button class="btn alt small" id="again">${icon('speaker-high')} Hear it again</button></div>
  </div>`, p.mode, true);
  bindQuit();
  playAnims($('.lesson'));
  speak(fact);
  $('#again').onclick = () => speak(fact);
  $('#ready').onclick = () => { sfx('tap'); go(); };
}

function cheer(p) {
  const c = pick(CHEERS);
  mascotSay(c, 'happy');
  if (p.mode === 'pre') speak(c);
}

/**
 * Tip popup after a mistake. It covers the game until the child taps OK, so the tip is not skipped.
 * Calls onOk afterwards (unless the child has left the game).
 */
function tipPopup(text, onOk, title = 'Tip', anim = null) {
  document.querySelector('.tip-overlay')?.remove();
  const g = gen;
  const el = document.createElement('div');
  el.className = 'tip-overlay';
  el.innerHTML = `<div class="tip-card" role="alertdialog" aria-modal="true" aria-labelledby="tipTitle">
    <span class="tip-ic">${icon('lightbulb')}</span>
    <h2 id="tipTitle">${title}</h2>
    ${animHtml(anim)}
    <p class="tip-text">${text}</p>
    <div class="row">
      <button class="btn alt small" data-act="hear">${icon('speaker-high')} Hear it</button>
      <button class="btn" data-act="ok">${icon('check-fill')} OK</button>
    </div>
  </div>`;
  document.body.appendChild(el);
  playAnims(el);
  speak(text);
  el.querySelector('[data-act=hear]').onclick = () => speak(text);
  const ok = el.querySelector('[data-act=ok]');
  ok.focus();
  ok.onclick = () => {
    sfx('tap');
    el.classList.add('closing');
    setTimeout(() => el.remove(), 180);
    if (g === gen) onOk?.();
  };
}

/** The tip stays on screen under the question after the popup closes. */
function keepHint(text) {
  const h = $('#hint');
  if (!h) return;
  h.hidden = false;
  h.innerHTML = `${icon('lightbulb')} ${text}`;
}

function showHint(q) {
  const h = $('#hint');
  h.hidden = false;
  h.innerHTML = `${icon('lightbulb')} ${q.explanation}`;
  speak(q.explanation);
}

function levelNote(p, change) {
  if (change > 0) mascotSay('Level up! Things get a bit harder now.', 'happy');
}

// Multiple choice: counting, adding, shapes, fractions, rounding, money.
// With a practice list, each question comes from a missed kind instead, and island levels stay as they are.
function runChoice(skill, p, practice = null) {
  const total = practice ? practice.length : p.mode === 'pre' ? 5 : 10;
  let i = 0, first = 0;
  const combo = comboTracker();
  const next = () => {
    if (i >= total) return result(skill, p, { correct: first, total, bonus: combo.bonus, bestCombo: combo.best });
    const m = practice?.[i];
    const q = m ? asChoice(m.skill, m.level) : nextQuestion(skill, p);
    const learn = !m && learning(skill, p);
    if (learn && !q.learned) { q.learned = true; return lesson(skill, p, q, i, total, () => ask(q, learn)); }
    ask(q, learn);
  };
  const ask = (q, learn) => {
    const m = practice?.[i];
    let wrong = 0, done = false;
    show(`${progressBar(skill, i, total)}
    <div class="screen play">
      ${mascot(q.prompt, 'small')}
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      <div class="choices ${q.choiceClass || ''}">
        ${q.choices.map((c, k) => `<button class="choice" data-k="${k}">${c.html ?? esc(c)}</button>`).join('')}
      </div>
      <div class="hint" id="hint" hidden></div>
    </div>`, p.mode, true);
    bindQuit();
    combo.render();
    speak(q.speak || q.prompt);
    const isRight = c => String(c.value ?? c) === String(q.answer);
    $$('.choice').forEach(b => b.onclick = () => {
      if (done) return;
      const c = q.choices[+b.dataset.k];
      if (isRight(c)) {
        done = true;
        b.classList.add('right');
        sfx('right');
        if (!wrong) first++;
        cheer(p);
        if (!m) levelNote(p, record(p, skill.id, !wrong, learn));
        else if (!wrong) clearMistake(p, m.key);
        combo.hit(!wrong);
        i++;
        later(next, wrong >= 2 ? 2600 : 1200);
      } else {
        wrong++;
        b.classList.add('wrong');
        b.disabled = true;
        sfx('wrong');
        if (wrong === 1) combo.hit(false);
        mascotSay(pick(OOPS), 'oops');
        if (wrong === 1) tipPopup(q.explanation, () => keepHint(q.explanation), 'Tip', q.anim);
        if (wrong === 2) {
          showHint(q);
          $$('.choice').forEach((x, k) => { if (isRight(q.choices[k])) x.classList.add('glow'); });
        }
      }
    });
  };
  next();
}

// Pop the Balloon: tap the balloon with the number Kiko says.
function runBalloon(skill, p) {
  const total = 5;
  let i = 0, first = 0;
  const combo = comboTracker();
  const next = () => {
    if (i >= total) return result(skill, p, { correct: first, total, bonus: combo.bonus, bestCombo: combo.best });
    const q = nextQuestion(skill, p);
    let wrong = 0, done = false;
    show(`${progressBar(skill, i, total)}
    <div class="screen play">
      ${mascot(q.prompt, 'small')}
      <div class="sky">
        ${q.numbers.map((n, k) => `<button class="balloon" data-n="${n}" style="--x:${((k + 0.5) / q.numbers.length) * 100}%;--d:${(k % 3) * 0.45}s;--c:${BALLOON_COLORS[k % BALLOON_COLORS.length]}"><span>${n}</span></button>`).join('')}
      </div>
      <div class="hint" id="hint" hidden></div>
    </div>`, p.mode, true);
    bindQuit();
    combo.render();
    speak(q.speak || q.prompt);
    $$('.balloon').forEach(b => b.onclick = () => {
      if (done || b.classList.contains('pop')) return;
      if (+b.dataset.n === q.answer) {
        done = true;
        b.classList.add('pop');
        sfx('pop');
        later(() => sfx('right'), 120);
        if (!wrong) first++;
        const change = record(p, skill.id, !wrong);
        cheer(p);
        levelNote(p, change);
        combo.hit(!wrong);
        i++;
        later(next, 1300);
      } else {
        wrong++;
        b.classList.remove('wobble');
        void b.offsetWidth;
        b.classList.add('wobble');
        sfx('wrong');
        if (wrong === 1) combo.hit(false);
        mascotSay(pick(OOPS), 'oops');
        if (wrong === 1) tipPopup(q.explanation, () => keepHint(q.explanation), 'Tip', q.anim);
        if (wrong === 2) {
          showHint(q);
          $$('.balloon').forEach(x => { if (+x.dataset.n === q.answer) x.classList.add('glow'); });
        }
      }
    });
  };
  next();
}

// Feed the Monster: drag or tap snacks into Munchy's mouth, then tap Done.
function runFeed(skill, p) {
  const total = 5;
  let i = 0, first = 0;
  const combo = comboTracker();
  const next = () => {
    if (i >= total) return result(skill, p, { correct: first, total, bonus: combo.bonus, bestCombo: combo.best });
    const q = nextQuestion(skill, p);
    const f = q.feed;
    const eaten = []; // plate positions, in the order eaten
    let wrong = 0, done = false;
    show(`${progressBar(skill, i, total)}
    <div class="screen play feed">
      ${mascot(f.prompt, 'small')}
      <div class="feed-stage">
        <div class="munchy" id="munchy">${munchySvg()}</div>
        ${f.tummy ? '<div class="tummy"><small>In tummy</small><div id="tummy"></div></div>' : ''}
      </div>
      <div class="plate" id="plate">
        ${f.plate.map((id, k) => `<button class="food" data-k="${k}" data-id="${id}" aria-label="${id}">${item(id)}</button>`).join('')}
      </div>
      <div class="feed-actions">
        <button class="btn alt small" id="undo" disabled>${icon('arrow-counter-clockwise')} Take one back</button>
        <button class="btn" id="done" disabled>${icon('check-fill')} Done!</button>
      </div>
      <div class="hint" id="hint" hidden></div>
    </div>`, p.mode, true);
    bindQuit();
    combo.render();
    speak(f.speak);

    const monster = $('#munchy');
    const foods = $$('.food');
    const updateTummy = () => {
      const t = $('#tummy');
      if (t) t.innerHTML = tenFrames([{ n: f.already, color: COUNTER_BLUE }, { n: eaten.length, color: COUNTER_RED }]);
      $('#undo').disabled = !eaten.length || done;
      $('#done').disabled = !eaten.length || done;
      $('#done').classList.toggle('pulse', eaten.length > 0 && !done);
    };
    const mood = cls => { monster.classList.remove('chomp', 'happy', 'full'); void monster.offsetWidth; if (cls) monster.classList.add(cls); };

    // A copy of the snack flies into the mouth, then Munchy chews.
    const feed = (btn, from) => {
      if (done || btn.classList.contains('eaten')) return;
      const r = btn.getBoundingClientRect();
      const m = monster.getBoundingClientRect();
      const fly = document.createElement('div');
      fly.className = 'food-fly';
      fly.innerHTML = item(btn.dataset.id);
      const sx = from ? from.x - r.width / 2 : r.left, sy = from ? from.y - r.height / 2 : r.top;
      Object.assign(fly.style, { left: `${sx}px`, top: `${sy}px`, width: `${r.width}px`, height: `${r.height}px` });
      document.body.appendChild(fly);
      requestAnimationFrame(() => {
        fly.style.transform = `translate(${m.left + m.width / 2 - sx - r.width / 2}px, ${m.top + m.height * 0.6 - sy - r.height / 2}px) scale(.35)`;
        fly.style.opacity = '0.2';
      });
      later(() => fly.remove(), 450);
      btn.classList.add('eaten');
      eaten.push(+btn.dataset.k);
      later(() => { mood('chomp'); sfx('chomp'); }, 300);
      if (f.count) speak(String(f.already + eaten.length));
      $('#hint').hidden = true;
      updateTummy();
    };

    // Drag a snack onto Munchy, or just tap it.
    const overMonster = (x, y) => {
      const m = monster.getBoundingClientRect();
      return x > m.left - 30 && x < m.right + 30 && y > m.top - 30 && y < m.bottom + 30;
    };
    foods.forEach(btn => {
      let drag = null;
      btn.onpointerdown = e => {
        if (done || btn.classList.contains('eaten')) return;
        e.preventDefault();
        btn.setPointerCapture(e.pointerId);
        drag = { x: e.clientX, y: e.clientY, ghost: null };
      };
      btn.onpointermove = e => {
        if (!drag) return;
        if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
          drag.ghost = document.createElement('div');
          drag.ghost.className = 'food-ghost';
          drag.ghost.innerHTML = item(btn.dataset.id);
          document.body.appendChild(drag.ghost);
          btn.classList.add('lifted');
          monster.classList.add('open-wide');
        }
        if (drag.ghost) Object.assign(drag.ghost.style, { left: `${e.clientX}px`, top: `${e.clientY}px` });
      };
      const end = e => {
        if (!drag) return;
        const d = drag;
        drag = null;
        btn.classList.remove('lifted');
        monster.classList.remove('open-wide');
        if (!d.ghost) { if (e.type === 'pointerup') feed(btn); return; }
        d.ghost.remove();
        if (e.type === 'pointerup' && overMonster(e.clientX, e.clientY)) feed(btn, { x: e.clientX, y: e.clientY });
      };
      btn.onpointerup = end;
      btn.onpointercancel = end;
    });

    $('#undo').onclick = () => {
      if (done || !eaten.length) return;
      foods[eaten.pop()].classList.remove('eaten');
      sfx('tap');
      if (f.count) speak(String(f.already + eaten.length));
      updateTummy();
    };

    $('#done').onclick = () => {
      if (done || !eaten.length) return;
      const got = {};
      eaten.forEach(k => { const id = f.plate[k]; got[id] = (got[id] || 0) + 1; });
      const ids = [...new Set([...Object.keys(f.targets), ...Object.keys(got)])];
      const off = ids.filter(id => (got[id] || 0) !== (f.targets[id] || 0));
      if (!off.length) {
        done = true;
        updateTummy();
        mood('happy');
        sfx('right');
        if (!wrong) first++;
        const change = record(p, skill.id, !wrong);
        mascotSay(`Yum! ${pick(['Munchy is happy!', 'Thank you!', 'So tasty!', 'Perfect!'])}`, 'happy');
        if (p.mode === 'pre') speak('Yum yum! Thank you!');
        levelNote(p, change);
        combo.hit(!wrong);
        i++;
        later(next, 1700);
        return;
      }
      wrong++;
      if (wrong === 1) combo.hit(false);
      sfx('wrong');
      const id = off[0];
      const want = f.targets[id] || 0, have = got[id] || 0;
      const what = Object.keys(f.targets).length > 1 ? ` ${word2(id)}` : '';
      let msg;
      if (have > want) { mood('full'); msg = `Too many${what}! Munchy wanted ${want}. Take ${have - want} back.`; }
      else { mood(''); msg = `Munchy is still hungry! He wants ${want}${what}.`; }
      mascotSay(msg, 'oops');
      if (wrong === 1) tipPopup(`${msg} ${f.explanation}`, () => keepHint(f.explanation), 'Tip', f.anim);
      else speak(msg);
      if (wrong >= 2) showHint(f);
    };
    updateTummy();
  };
  next();
}
const word2 = id => ({ cookie: 'cookies', apple: 'apples', fish: 'fish' }[id] || id);

// Sorting board (science): tap a card, then tap its group (or drag it there). A wrong group sends it back
// with the reason. A board counts as right first time if every card went straight to the right group.
/**
 * Float or Sink: the thing drops into the tank with a splash. A floater dips under and bobs back up
 * to the top; a sinker slowly sinks to the bottom with bubbles rising behind it.
 */
const WATER_LINE = 34; // px from the top of the tank, matches .sort.water .bin
function splashIn(bin, item, kind) {
  const br = bin.getBoundingClientRect(), ir = item.getBoundingClientRect();
  const x = ir.left + ir.width / 2 - br.left;
  const top = ir.top - br.top; // where the item ends up, from the tank's top
  const sink = kind === 'sink';
  // A sinker starts at the water line and travels down to where it rests.
  item.style.setProperty('--from', `${Math.min(0, WATER_LINE - ir.height / 2 - top)}px`);
  item.classList.add(sink ? 'drop-sink' : 'drop-float');
  const splash = document.createElement('span');
  splash.className = 'splash';
  splash.style.left = `${x}px`;
  splash.innerHTML = '<b></b><i></i><i></i><i></i>';
  bin.appendChild(splash);
  setTimeout(() => splash.remove(), 1200);
  if (sink) {
    for (let k = 0; k < 6; k++) {
      const bub = document.createElement('span');
      bub.className = 'wbubble';
      const size = 5 + (k % 3) * 3;
      Object.assign(bub.style, { left: `${x - 12 + ((k * 9) % 24)}px`, top: `${top + ir.height / 2}px`, width: `${size}px`, height: `${size}px`, });
      bub.style.setProperty('--d', `${0.45 + k * 0.22}s`);
      bub.style.setProperty('--rise', `${WATER_LINE - top - ir.height / 2}px`);
      bin.appendChild(bub);
      setTimeout(() => bub.remove(), 3200);
    }
  }
}

function runSort(skill, p) {
  const total = 4;
  let i = 0, first = 0;
  const combo = comboTracker();
  const next = () => {
    if (i >= total) return result(skill, p, { correct: first, total, bonus: combo.bonus, bestCombo: combo.best });
    const st = db.skill(p, skill.id);
    const b = skill.board(st.level);
    const learn = learning(skill, p);
    let wrong = 0, done = false, chosen = null;
    const card = (it, k) => it.pic
      ? `<button class="sort-card" data-k="${k}" aria-label="${esc(picLabel(it.pic))}"><span class="sc-art">${pic(it.pic)}</span><b>${esc(picLabel(it.pic))}</b></button>`
      : `<button class="sort-card text" data-k="${k}"><b>${esc(it.text)}</b></button>`;
    show(`${progressBar(skill, i, total)}
    <div class="screen play sort ${b.style || ''} ${learn ? 'learn' : ''}">
      ${mascot(learn ? `${b.prompt} Tap a card and I'll show you where it goes.` : b.prompt, 'small')}
      ${learn ? `<p class="lesson-tag inline">${icon('lightbulb')} Learning level</p>` : ''}
      <div class="sort-cards" id="cards">${b.items.map(card).join('')}</div>
      <div class="bins n${b.groups.length}">
        ${b.groups.map(g => `<button class="bin" data-bin="${g.id}"><span class="bin-head">${icon(g.icon)} ${esc(g.label)}</span><span class="bin-in"></span></button>`).join('')}
      </div>
      <div class="hint" id="hint" hidden></div>
    </div>`, p.mode, true);
    bindQuit();
    combo.render();
    speak(b.speak || b.prompt);
    const cards = $$('.sort-card');
    const bins = $$('.bin');
    const select = c => {
      cards.forEach(x => x.classList.toggle('picked', x === c));
      chosen = c;
      bins.forEach(x => x.classList.toggle('ready', !!c));
      // Learning level: the right group glows and Kiko says why, before the child drops it.
      bins.forEach(x => x.classList.remove('answer'));
      if (c && learn) {
        const it = b.items[+c.dataset.k];
        bins.find(x => x.dataset.bin === it.bin)?.classList.add('answer');
        const h = $('#hint');
        h.hidden = false;
        h.innerHTML = `${animHtml(it.anim)}${icon('lightbulb')} ${it.why}`;
        playAnims(h);
        speak(it.why);
        return;
      }
      if (c && p.mode === 'pre') speak(c.getAttribute('aria-label') || c.textContent);
    };
    const drop = (c, binEl) => {
      if (done || !c || c.classList.contains('placed')) return;
      const it = b.items[+c.dataset.k];
      select(null);
      if (it.bin === binEl.dataset.bin) {
        sfx('right');
        c.classList.add('placed');
        const mini = document.createElement('span');
        mini.className = 'bin-item';
        mini.innerHTML = it.pic ? pic(it.pic) : `<small>${esc(it.text)}</small>`;
        binEl.querySelector('.bin-in').appendChild(mini);
        if (b.style === 'water') splashIn(binEl, mini, it.bin);
        else { binEl.classList.remove('yes'); void binEl.offsetWidth; binEl.classList.add('yes'); }
        $('#hint').hidden = true;
        if (cards.every(x => x.classList.contains('placed'))) {
          done = true;
          if (!wrong) first++;
          cheer(p);
          levelNote(p, record(p, skill.id, !wrong, learn));
          combo.hit(!wrong);
          i++;
          later(next, 1500);
        }
      } else {
        wrong++;
        if (wrong === 1) combo.hit(false);
        sfx('wrong');
        c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
        binEl.classList.remove('no'); void binEl.offsetWidth; binEl.classList.add('no');
        mascotSay('Not that one. Try another group!', 'oops');
        tipPopup(it.why, () => keepHint(it.why), 'Tip', it.anim);
      }
    };
    cards.forEach(c => {
      let drag = null;
      c.onpointerdown = e => {
        if (done || c.classList.contains('placed')) return;
        e.preventDefault();
        c.setPointerCapture(e.pointerId);
        drag = { x: e.clientX, y: e.clientY, ghost: null };
      };
      c.onpointermove = e => {
        if (!drag) return;
        if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
          drag.ghost = c.cloneNode(true);
          drag.ghost.className = 'sort-card ghost';
          document.body.appendChild(drag.ghost);
          c.classList.add('lifted');
          if (learn) select(c);
        }
        if (drag.ghost) {
          Object.assign(drag.ghost.style, { left: `${e.clientX}px`, top: `${e.clientY}px` });
          bins.forEach(x => { const r = x.getBoundingClientRect(); x.classList.toggle('over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom); });
        }
      };
      const end = e => {
        if (!drag) return;
        const d = drag;
        drag = null;
        c.classList.remove('lifted');
        bins.forEach(x => x.classList.remove('over'));
        if (!d.ghost) { if (e.type === 'pointerup') select(chosen === c ? null : c); return; }
        d.ghost.remove();
        if (e.type !== 'pointerup') return;
        const target = bins.find(x => { const r = x.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
        if (target) drop(c, target);
      };
      c.onpointerup = end;
      c.onpointercancel = end;
    });
    bins.forEach(x => x.onclick = () => {
      if (chosen) drop(chosen, x);
      else mascotSay('First tap a card, then tap its group.', 'happy');
    });
  };
  next();
}

// Speed Round: as many answers as possible in 60 seconds.
function runSpeed(skill, p) {
  const best = p.best[skill.id] || 0;
  // The ghost replays the best round: the time of each right answer. Older best scores
  // (from before ghosts) get an even pace instead.
  const saved = p.ghost[skill.id];
  const ghost = best ? (Array.isArray(saved) && saved.length === best ? saved : Array.from({ length: best }, (_, k) => Math.round(((k + 1) * 58000) / best))) : null;
  const goal = best + 1;
  show(`<header class="topbar">
    <button class="icon-btn" id="quit" aria-label="Quit">${icon('x')}</button>
    <div class="who"><span class="skill-ic">${icon(skill.icon)}</span> ${skill.name}</div>
    <div class="combo" id="combo" hidden></div>
    <div class="pill" title="Best score">${icon('trophy-fill', 'trophy')} ${best}</div>
  </header>
  <div class="screen play speed">
    <div class="timer"><i id="tbar"></i></div>
    ${ghost ? `<div class="race" id="race" aria-label="Race against your ghost">
      <div class="lane you"><span class="runner" id="you" style="left:0%">${kikoSvg({ ...p.outfit, bg: null, sidekick: null, effect: null })}</span><b class="lane-n">You <i id="youN">0</i></b></div>
      <div class="lane ghost"><span class="runner ghost-kiko" id="ghost" style="left:0%">${kikoSvg({ ...p.outfit, bg: null, sidekick: null, effect: null })}</span><b class="lane-n">Ghost <i id="ghostN">0</i></b></div>
      <span class="finish" title="Beat this">${icon('trophy-fill', 'trophy')} ${goal}</span>
    </div>` : ''}
    <div class="score">Score <b id="score">0</b> <span id="tleft">60s</span></div>
    <div class="question" id="q">
      ${mascot(ghost ? `Your ghost scored ${best}. Can you beat it? Get ${goal} to win the race!` : 'Answer as many as you can in 60 seconds. Ready? Your best round becomes a ghost to race next time!', 'small')}
      <button class="btn" id="start">Start! ${icon('lightning')}</button>
    </div>
    <div class="col-note" id="note"></div>
    <div class="numpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(k => `<button data-k="${k}" class="${k === 'ok' ? 'ok' : ''}" aria-label="${k === 'del' ? 'Delete' : k === 'ok' ? 'Check answer' : k}">${k === 'del' ? icon('backspace') : k === 'ok' ? icon('check-fill') : k}</button>`).join('')}</div>
  </div>`, p.mode, true);
  bindQuit();

  let score = 0, wrongN = 0, q = null, running = false, lock = false, timer = null, end = 0;
  let start = 0, ghostN = 0, ahead = false, beat = false, paused = 0;
  const times = []; // when each right answer came, for the next ghost
  const pos = n => `${Math.min(1, n / goal) * 88}%`;
  const toast = text => {
    const race = $('#race');
    if (!race) return;
    const t = document.createElement('div');
    t.className = 'race-toast';
    t.textContent = text;
    race.appendChild(t);
    setTimeout(() => t.remove(), 1500);
  };
  const updateRace = () => {
    if (!ghost) return;
    const now = Date.now() - start;
    while (ghostN < ghost.length && ghost[ghostN] <= now) ghostN++;
    $('#ghost').style.left = pos(ghostN);
    $('#ghostN').textContent = ghostN;
    $('#you').style.left = pos(score);
    $('#youN').textContent = score;
    const lead = score > ghostN;
    if (lead !== ahead && score > 0) { ahead = lead; $('#race').classList.toggle('ahead', lead); if (lead) { toast('You passed your ghost!'); sfx('whoosh'); } else toast('Ghost is ahead!'); }
    if (!beat && score >= goal) { beat = true; $('#race').classList.add('won'); toast('You beat your ghost!'); sfx('combo'); }
  };
  // Answer boxes by place value: vals[0] = ones, vals[1] = tens, ...
  let vals = [], boxes = 0, active = 0, rtl = true;
  const combo = comboTracker();
  const qEl = $('#q');

  const render = () => {
    qEl.querySelectorAll('.box').forEach(box => {
      const r = +box.dataset.r;
      box.textContent = vals[r] ?? '';
      box.classList.toggle('active', r === active);
    });
  };
  const newQ = () => {
    q = nextQuestion(skill, p);
    qEl.innerHTML = columnForm(q.col, { interactive: true });
    boxes = answerBoxes(q.col);
    vals = [];
    // Column method: + − × move left from the ones. Long division fills left to right.
    rtl = q.col.op !== 'div';
    active = startBox(q.col, q.answer);
    qEl.querySelectorAll('.box').forEach(box => box.onclick = () => {
      if (!running || lock) return;
      active = +box.dataset.r;
      sfx('tap');
      render();
    });
    $('#note').textContent = '';
    render();
  };
  const submit = () => {
    if (!running || lock) return;
    const read = readBoxes(vals);
    if (!read) return;
    // A gap between digits is easy to miss, so ask for a 0 instead of marking it wrong.
    if (read.gap !== undefined) {
      $('#note').innerHTML = 'Fill the empty box between your digits. Use <b>0</b> if needed.';
      sfx('wrong');
      active = read.gap;
      render();
      return;
    }
    const { value } = read;
    const ok = value === q.answer;
    record(p, skill.id, ok);
    combo.hit(ok);
    lock = true;
    if (ok) {
      score++;
      times.push(Math.round((Date.now() - start) / 100) * 100);
      $('#score').textContent = score;
      updateRace();
      sfx('right');
      fillBoxes(qEl, q.answer, 'ok');
      later(() => { lock = false; if (running) newQ(); }, 300);
    } else {
      wrongN++;
      sfx('wrong');
      fillBoxes(qEl, q.answer, 'bad');
      $('#note').innerHTML = `You wrote <s>${fmtNum(value)}</s>. The answer is <b>${fmtNum(q.answer)}</b>.`;
      // The clock stops while the tip is open, so reading it never costs time.
      paused = Date.now();
      tipPopup(`You wrote ${fmtNum(value)}. ${q.explanation || `The answer is ${fmtNum(q.answer)}.`}`, () => {
        const d = Date.now() - paused;
        end += d;
        start += d;
        paused = 0;
        lock = false;
        if (running) newQ();
      }, 'Tip', q.anim);
    }
  };
  const key = k => {
    if (!running || lock) return;
    if (k === 'ok') return submit();
    if (k === 'del') {
      // Clear this box, or step back to the box typed before it.
      if (vals[active] === undefined) {
        const back = rtl ? active - 1 : active + 1;
        if (back >= 0 && back < boxes) active = back;
      }
      vals[active] = undefined;
    } else if (k === 'left' || k === 'right') {
      active = Math.max(0, Math.min(boxes - 1, active + (k === 'left' ? 1 : -1)));
    } else {
      vals[active] = k;
      const next = rtl ? active + 1 : active - 1;
      if (next >= 0 && next < boxes) active = next;
    }
    $('#note').textContent = '';
    render();
    sfx('tap');
  };
  $$('.numpad button').forEach(b => b.onclick = () => key(b.dataset.k));
  const onKey = e => {
    if (/^[0-9]$/.test(e.key)) key(e.key);
    else if (e.key === 'Backspace') key('del');
    else if (e.key === 'ArrowLeft') key('left');
    else if (e.key === 'ArrowRight') key('right');
    else if (e.key === 'Enter') { e.preventDefault(); running ? key('ok') : $('#start')?.click(); }
  };
  document.addEventListener('keydown', onKey);
  cleanup = () => { running = false; clearInterval(timer); document.removeEventListener('keydown', onKey); };

  $('#start').onclick = () => {
    running = true;
    start = Date.now();
    end = start + 60000;
    newQ();
    timer = setInterval(() => {
      if (paused) return;
      updateRace();
      const left = Math.max(0, end - Date.now());
      $('#tbar').style.width = `${left / 600}%`;
      $('#tleft').textContent = `${Math.ceil(left / 1000)}s`;
      if (left <= 0) {
        running = false;
        clearInterval(timer);
        if (score > best) p.ghost[skill.id] = times;
        result(skill, p, { correct: score, total: score + wrongN, speed: true, bonus: combo.bonus, bestCombo: combo.best, beatGhost: !!ghost && score > best });
      }
    }, 100);
  };
}

/* ---------- Results, stickers, badges ---------- */

function result(skill, p, r) {
  const out = finishSession(p, skill.id, r);
  const name = esc(p.name);
  const msg = out.rating === 3 ? `Amazing, ${name}! You're a superstar!`
    : out.rating === 2 ? `Great work, ${name}!`
      : `Good try, ${name}! Practice makes perfect.`;
  show(`<div class="screen center result">
    ${mascot(msg)}
    <div class="rating">${[1, 2, 3].map(k => `<span class="${k <= out.rating ? 'on' : ''}" style="animation-delay:${k * 0.25}s">${icon('star-fill')}</span>`).join('')}</div>
    <p class="big">${r.speed ? `${r.correct} correct in 60 seconds!` : `${r.correct} of ${r.total} right on the first try`}</p>
    <p class="earned">+${out.stars} ${STAR}</p>
    ${out.bonus ? `<p class="bonus-line">${icon('fire-fill', 'fire')} Includes +${out.bonus} ${(r.bestCombo || 0) >= FEVER_AT ? 'combo and fever' : 'combo'} bonus</p>` : ''}
    ${r.beatGhost ? `<div class="badge-new">${icon('lightning')} You beat your ghost!</div>` : ''}
    ${questLines(out.quests)}
    ${eggLine(out.egg)}
    ${out.newBest ? `<div class="badge-new">${icon('trophy-fill', 'trophy')} New best score!</div>` : ''}
    ${out.newBadges.map(b => `<div class="badge-new">${icon(b.icon)} New badge: <b>${b.name}</b></div>`).join('')}
    <div class="row">
      <button class="btn" id="again">${icon('arrow-counter-clockwise')} Play again</button>
      <button class="btn alt" id="map">${icon('map-trifold')} Back to map</button>
    </div>
  </div>`, p.mode);
  $('#again').onclick = () => (skill === PRACTICE ? practise() : play(skill.id));
  $('#map').onclick = map;
  $('#hatch')?.addEventListener('click', hatchScreen);
  sfx('win');
  confetti();
  speak(msg);
}

/* ---------- Daily quests ---------- */

/** A treasure chest; the lid swings open with the `open` class. */
const chestSvg = () => `<svg class="chest" viewBox="0 0 140 130" aria-hidden="true">
  <defs><linearGradient id="chWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c47a3a"/><stop offset="1" stop-color="#8a4f22"/></linearGradient></defs>
  <g class="chest-glow"><circle cx="70" cy="62" r="46" fill="#ffe680" opacity=".75"/></g>
  <rect x="16" y="62" width="108" height="58" rx="8" fill="url(#chWood)" stroke="#5e3414" stroke-width="3"/>
  <rect x="16" y="78" width="108" height="8" fill="#5e3414" opacity=".25"/>
  <rect x="30" y="62" width="10" height="58" fill="#ffc83d" stroke="#b8860b" stroke-width="2"/>
  <rect x="100" y="62" width="10" height="58" fill="#ffc83d" stroke="#b8860b" stroke-width="2"/>
  <g class="lid">
    <path d="M16 64 V44 Q16 16 70 16 Q124 16 124 44 V64 Z" fill="url(#chWood)" stroke="#5e3414" stroke-width="3"/>
    <path d="M30 64 V40 Q30 22 35 20 L40 19 V64 Z M100 64 V19 L105 20 Q110 22 110 40 V64 Z" fill="#ffc83d" stroke="#b8860b" stroke-width="2"/>
  </g>
  <rect x="60" y="56" width="20" height="22" rx="4" fill="#ffc83d" stroke="#b8860b" stroke-width="2"/>
  <circle cx="70" cy="65" r="3.5" fill="#5e3414"/><rect x="68.5" y="66" width="3" height="7" fill="#5e3414"/>
</svg>`;

function questCard(p) {
  const q = dailyQuests(p);
  const done = q.list.filter(x => x.have >= x.need).length;
  const all = questsDone(q);
  return `<div class="quest-card ${all && !q.claimed ? 'ready' : ''}">
    <div class="quest-head">
      <span class="quest-chest">${chestSvg()}</span>
      <span class="egg-text"><b>Daily quests</b><small>${q.claimed ? 'Chest opened! New quests tomorrow.' : all ? 'All done! Open your chest.' : `${done} of 3 done`}</small></span>
    </div>
    <ul class="quest-list">
      ${q.list.map(x => {
        const ok = x.have >= x.need;
        return `<li class="${ok ? 'done' : ''}">
          <span class="q-tick">${icon(ok ? 'check-fill' : 'star')}</span>
          <span class="q-text">${questText(p, x)}</span>
          ${x.need > 1 ? `<span class="q-num">${x.have}/${x.need}</span>` : ''}
          ${x.need > 1 && !ok ? `<span class="mbar"><i style="width:${(x.have / x.need) * 100}%"></i></span>` : ''}
        </li>`;
      }).join('')}
    </ul>
    ${all && !q.claimed ? `<button class="btn chest-btn" id="chest">${icon('treasure-chest')} Open your chest!</button>` : ''}
  </div>`;
}

const questLines = list => (list || []).map(t => `<div class="badge-new quest-new">${icon('check-fill')} Quest done: <b>${t}</b></div>`).join('');

function chestScreen() {
  const p = db.current();
  const q = dailyQuests(p);
  if (q.claimed || !questsDone(q)) return map();
  gen++;
  show(`<div class="screen center chest-screen">
    ${mascot('You finished every quest today! Tap the chest to open it.')}
    <button class="chest-big" id="open" aria-label="Open the chest">${chestSvg()}</button>
    <div id="loot"></div>
  </div>`, p.mode);
  speak('You finished every quest today! Tap the chest to open it.');
  let opened = false;
  $('#open').onclick = () => {
    if (opened) return;
    opened = true;
    const out = openChest(p);
    const box = $('#open');
    box.classList.add('opening');
    sfx('crack');
    later(() => {
      box.classList.add('open');
      sfx('chest');
      confetti();
      // Stars fly out of the chest.
      for (let k = 0; k < 10; k++) {
        const st = document.createElement('span');
        st.className = 'chest-star';
        st.innerHTML = icon('star-fill');
        st.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * 260)}px`);
        st.style.setProperty('--dy', `${Math.round(-90 - Math.random() * 140)}px`);
        st.style.animationDelay = `${k * 40}ms`;
        box.appendChild(st);
      }
      mascotSay(`Treasure! +${out.stars} stars!`, 'dance');
      speak(`Treasure! You got ${out.stars} stars!`);
      $('#loot').innerHTML = `<p class="earned">+${out.stars} ${STAR}</p>
        <p class="big">Your egg cracked a little more too!</p>
        ${eggLine(out.egg)}
        ${out.newBadges.map(b => `<div class="badge-new">${icon(b.icon)} New badge: <b>${b.name}</b></div>`).join('')}
        <div class="row"><button class="btn" id="map">${icon('map-trifold')} Back to map</button></div>`;
      $('#map').onclick = map;
      $('#hatch')?.addEventListener('click', hatchScreen);
    }, 700);
  };
}

function eggLine(egg) {
  if (egg.ready) {
    return `<div class="egg-line ready"><span class="egg-mini">${eggSvg(egg.cracks, egg.need)}</span>
      <div><b>Your egg is ready to hatch!</b><button class="btn small" id="hatch">${icon('egg-crack')} Hatch it!</button></div></div>`;
  }
  const left = egg.need - egg.cracks;
  return `<div class="egg-line"><span class="egg-mini">${eggSvg(egg.cracks, egg.need)}</span>
    <div><b>Your egg cracked a little!</b><small>${left} more ${left === 1 ? 'round' : 'rounds'} to hatch.</small></div></div>`;
}

/* ---------- Hatching ---------- */

// Light colour that shines through the cracks on the last tap, by rarity.
const GLOW = { common: '#fff3a0', rare: '#7fd1ff', epic: '#c77dff', legendary: '#ffc83d' };

/** Little bits of shell that fly out of the egg on each tap. */
function shellBits(n, glow) {
  const box = $('#eggBox');
  if (!box) return;
  for (let k = 0; k < n; k++) {
    const bit = document.createElement('span');
    bit.className = 'shell-bit';
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 70;
    bit.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    bit.style.setProperty('--dy', `${Math.sin(a) * d - 40}px`);
    bit.style.setProperty('--rot', `${Math.random() * 540 - 270}deg`);
    if (glow) bit.style.background = glow;
    box.appendChild(bit);
    setTimeout(() => bit.remove(), 900);
  }
}

function hatchScreen() {
  const p = db.current();
  if (!eggReady(p)) return map();
  let taps = 0, busy = false;
  const need = 3;
  show(`<div class="screen center hatch">
    ${mascot('Tap the egg to hatch it!')}
    <div class="egg-box" id="eggBox">
      <button class="hatch-egg" id="egg" aria-label="Tap the egg">${hatchEggSvg(0)}</button>
    </div>
    <div class="tap-dots" id="dots">${[1, 2, 3].map(() => '<i></i>').join('')}</div>
    <p class="muted" id="tapsLeft">Tap ${need} times</p>
  </div>`, p.mode);
  speak('Tap the egg to hatch it!');

  const egg = $('#egg');
  const anim = cls => { egg.classList.remove('wobble1', 'wobble2', 'rumble'); void egg.offsetWidth; egg.classList.add(cls); };
  egg.onclick = () => {
    if (busy) return;
    taps++;
    $$('#dots i').forEach((d, k) => d.classList.toggle('on', k < taps));
    if (taps < need) {
      egg.innerHTML = hatchEggSvg(taps);
      anim(taps === 1 ? 'wobble1' : 'wobble2');
      sfx('crack');
      shellBits(taps * 3);
      $('#tapsLeft').textContent = `${need - taps} more ${need - taps === 1 ? 'tap' : 'taps'}!`;
      mascotSay(taps === 1 ? 'Something is moving!' : 'Almost there! One more tap!', 'happy');
      return;
    }

    // Last tap: the creature is decided now, and its rarity colours the light in the cracks.
    busy = true;
    const out = hatchEgg(p);
    const c = out.creature;
    const special = c.rarity === 'epic' || c.rarity === 'legendary';
    const glow = GLOW[c.rarity];
    $('#eggBox').style.setProperty('--glow', glow);
    egg.innerHTML = hatchEggSvg(3);
    anim('rumble');
    egg.classList.add('glowing', c.rarity);
    $('#tapsLeft').textContent = '';
    sfx('crack');
    shellBits(6, glow);
    if (special) { mascotSay(c.rarity === 'legendary' ? 'Whoa! It is shining gold!' : 'Whoa! It is glowing purple!', 'dance'); sfx('combo'); }
    else mascotSay('Here it comes!', 'happy');

    // Then a flash, the egg splits open and the creature pops out.
    const wait = special ? 1500 : 900;
    later(() => {
      const flash = document.createElement('div');
      flash.className = `hatch-flash ${c.rarity}`;
      flash.style.setProperty('--glow', glow);
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 1200);
      egg.classList.add('open');
      sfx('hatch');
      shellBits(special ? 14 : 8, glow);
    }, wait);
    later(() => showHatched(p, out), wait + 650);
  };
}

function showHatched(p, out) {
  const c = out.creature;
  const rare = c.rarity !== 'common';
  const wow = { rare: 'Ooh, a rare one!', epic: 'Wow, an epic creature!', legendary: 'WOW! A legendary creature!' }[c.rarity];
  // Entrances grow with rarity: common hops out, rare spins in with sparkles, epic rises
  // through a purple shockwave, legendary drops from a golden spotlight with a big stamp.
  const tier = c.rarity;
  const big = tier === 'epic' || tier === 'legendary';
  const sparkles = tier === 'common' ? 0 : tier === 'rare' ? 6 : tier === 'epic' ? 10 : 14;
  show(`<div class="screen center hatch enter-${tier}">
    ${tier === 'legendary' ? '<div class="spotlight"></div>' : ''}
    <div class="hatched enter ${tier}">
      ${big ? `<span class="rays ${tier}"></span>` : ''}
      ${tier !== 'common' ? `<span class="shockwave ${tier}"></span>${tier === 'legendary' ? '<span class="shockwave legendary second"></span>' : ''}` : ''}
      ${Array.from({ length: sparkles }, (_, k) => { const a = (k / sparkles) * 360; return `<span class="burst-star ${tier}" style="--a:${a}deg;--d:${(k % 3) * 0.08}s">${icon('star-fill')}</span>`; }).join('')}
      ${creature(c.id)}
    </div>
    ${big ? `<div class="stamp ${tier}">${tier === 'legendary' ? 'LEGENDARY!' : 'EPIC!'}</div>` : ''}
    <span class="rarity big ${c.rarity}">${RARITY[c.rarity].name}</span>
    <h1 class="title name-in">Meet ${c.name}!</h1>
    <p class="big">${out.complete ? `You found every creature! +${out.extraStars} bonus stars.` : `${c.name} joined your collection.`}</p>
    <p class="muted">${p.creatures.length} of ${CREATURES.length} creatures found. A new egg is waiting!</p>
    ${out.newBadges.map(b => `<div class="badge-new">${icon(b.icon)} New badge: <b>${b.name}</b></div>`).join('')}
    <div class="row">
      <button class="btn" id="coll">${icon('egg-crack')} My creatures</button>
      <button class="btn alt" id="map">${icon('map-trifold')} Back to map</button>
    </div>
  </div>`, p.mode);
  // Bigger celebrations for rarer creatures.
  const delay = { common: 300, rare: 500, epic: 900, legendary: 1500 }[tier];
  later(() => { confetti(); sfx(big ? 'combo' : 'win'); }, delay);
  if (big) later(confetti, delay + 600);
  if (tier === 'legendary') { later(confetti, delay + 1200); later(() => sfx('win'), delay + 300); }
  later(() => speak(rare ? `${wow} Meet ${c.name}!` : `Meet ${c.name}!`), delay);
  $('#coll').onclick = stickerBook;
  $('#map').onclick = map;
}

/* ---------- Boss battles ---------- */

// Sidekick power: each rarity has its own move. Epic and legendary hit twice as hard.
const POWERS = {
  common: { name: 'Bonk Bounce', dmg: 1 },
  rare: { name: 'Bubble Blast', dmg: 1 },
  epic: { name: 'Spin Dash', dmg: 2 },
  legendary: { name: 'Mega Star Beam', dmg: 2 },
};
const POWER_NEED = 3; // right answers to charge the power (once per battle)

function bossBattle(id) {
  const skill = getSkill(id);
  const p = db.current();
  const boss = BOSSES[id];
  const maxHp = p.mode === 'pre' ? 5 : 8;
  let hp = maxHp, hearts = 3, asked = 0, right = 0;
  const side = CREATURES.find(c => c.id === p.outfit.sidekick && p.creatures.includes(c.id));
  const power = side ? POWERS[side.rarity] : null;
  let charge = 0, powerUsed = false, busy = false, queued = false;
  gen++;
  playing = true;
  // Injuries shown so far (0 to 7), spread over the boss's health.
  const hurt = () => Math.round(((maxHp - hp) * 7) / maxHp);
  const bossArt = (fresh = false) => bossSvg(id, { hurt: hurt(), fresh, dizzy: hp === 1 });

  // A star flies from Kiko to the boss; resolves when it lands.
  const throwStar = () => new Promise(resolve => {
    const from = document.querySelector('.mascot .kiko')?.getBoundingClientRect();
    const to = $('#boss')?.getBoundingClientRect();
    if (!from || !to || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return resolve();
    const star = document.createElement('div');
    star.className = 'boss-star';
    star.innerHTML = icon('star-fill');
    const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
    Object.assign(star.style, { left: `${x0}px`, top: `${y0}px` });
    document.body.appendChild(star);
    requestAnimationFrame(() => {
      star.style.transform = `translate(${to.left + to.width / 2 - x0}px, ${to.top + to.height / 2 - y0}px) rotate(540deg) scale(1.3)`;
    });
    setTimeout(() => { star.remove(); resolve(); }, 380);
  });

  // Comic impact: a burst word, the damage number and what the boss says.
  const pop = (cls, html, ms = 900) => {
    const arena = $('.boss-arena');
    if (!arena) return;
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = html;
    arena.appendChild(el);
    setTimeout(() => el.remove(), ms);
  };

  const bar = () => `<header class="topbar boss-top">
    <button class="icon-btn" id="quit" aria-label="Quit">${icon('x')}</button>
    <div class="hearts" aria-label="${hearts} hearts left">${[1, 2, 3].map(k => icon(k <= hearts ? 'heart-fill' : 'heart', k <= hearts ? 'heart on' : 'heart')).join('')}</div>
    <div class="who">${icon('sword')} Boss</div>
  </header>`;

  const powerReady = () => power && !powerUsed && charge >= POWER_NEED;
  const meter = () => {
    if (!power) return '';
    if (powerUsed) return `<div class="power-meter used"><span class="pm-art">${creatureSvg(side)}</span><small>${side.name} used ${power.name}!</small></div>`;
    if (powerReady()) return `<button class="power-btn r-${side.rarity}" id="power"><span class="pm-art">${creatureSvg(side)}</span><b>${power.name}!</b><small>Tap to let ${side.name} attack</small></button>`;
    return `<div class="power-meter"><span class="pm-art">${creatureSvg(side)}</span><small>${side.name}'s power</small>
      <span class="pips">${Array.from({ length: POWER_NEED }, (_, k) => `<i class="${k < charge ? 'on' : ''}"></i>`).join('')}</span></div>`;
  };
  const refreshMeter = () => {
    const el = $('#meter');
    if (!el) return;
    el.innerHTML = meter();
    $('#power')?.addEventListener('click', usePower);
  };

  const intro = () => {
    const tip = power
      ? `<p class="power-tip"><span class="pm-art">${creatureSvg(side)}</span> ${side.name} is your sidekick! Get ${POWER_NEED} right and ${side.name} can use <b>${power.name}</b>.</p>`
      : p.creatures.length ? `<p class="power-tip">${icon('sparkle')} Pick a sidekick in Kiko's closet and it will help you in boss battles!</p>` : '';
    show(`${bar()}<div class="screen center boss-intro">
      <div class="boss-art big">${bossArt()}</div>
      <h1 class="title">${boss.name}</h1>
      <p class="big">Answer ${maxHp} questions right to win. You have 3 hearts!</p>
      ${tip}
      <button class="btn" id="fight">${icon('sword')} Let's battle!</button>
    </div>`, p.mode, true);
    bindQuit();
    speak(`${boss.name} wants to battle! Answer ${maxHp} questions right to win.`);
    $('#fight').onclick = next;
  };

  // The boss takes damage: flinch, new injury, health bar drops, then knock out at zero.
  const damage = (n, after) => {
    const bossEl = $('#boss');
    if (!bossEl) return;
    hp = Math.max(0, hp - n);
    sfx('hit');
    bossEl.innerHTML = bossArt(true);
    bossEl.classList.remove('hit', 'laugh'); void bossEl.offsetWidth; bossEl.classList.add('hit');
    const arena = $('.boss-arena');
    arena.classList.remove('shake-arena'); void arena.offsetWidth; arena.classList.add('shake-arena');
    $('.hpbar i').style.width = `${(hp / maxHp) * 100}%`;
    pop('pow', n > 1 ? pick(['MEGA!', 'KABOOM!', 'SUPER!']) : pick(['POW!', 'BAM!', 'BOOM!', 'WHAM!', 'ZAP!']), 700);
    pop('dmg', `−${n}`, 900);
    if (hp > 0) {
      pop('boss-say', hp === 1 ? pick(['I feel dizzy…', 'Stars everywhere!']) : pick(['Ouch!', 'Owie!', 'Aduh!', 'Hey!', 'Not fair!', 'Ow ow ow!']), 1100);
      after?.();
    } else {
      // Knock out: the boss spins and falls, the crown flies off.
      later(() => {
        bossEl.innerHTML = bossSvg(id, { hurt: 7, ko: true });
        bossEl.classList.remove('hit'); void bossEl.offsetWidth; bossEl.classList.add('ko');
        pop('pow ko-text', 'K.O.!', 1400);
        sfx('combo');
      }, 450);
      later(() => end(true), 1900);
    }
  };

  // The sidekick leaps out of Kiko's corner and attacks with its rarity's move.
  function usePower() {
    if (!powerReady()) return;
    // Tapped while Kiko's star is still flying: attack as soon as the next question shows.
    if (busy) { queued = true; $('#power')?.classList.add('queued'); return; }
    queued = false;
    busy = true;
    powerUsed = true;
    const g = gen;
    sfx('power');
    mascotSay(`Go, ${side.name}! ${power.name}!`, 'dance');
    speak(`Go ${side.name}! ${power.name}!`);
    refreshMeter();
    const arena = $('.boss-arena');
    const to = $('#boss').getBoundingClientRect();
    const from = (document.querySelector('.mascot .kiko .sidekick') || document.querySelector('.mascot .kiko')).getBoundingClientRect();
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const flash = document.createElement('div');
    flash.className = `power-flash r-${side.rarity}`;
    flash.innerHTML = `<b>${power.name}!</b>`;
    document.body.appendChild(flash);
    const hero = document.createElement('div');
    hero.className = `power-hero r-${side.rarity}`;
    hero.innerHTML = creatureSvg(side);
    const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
    const dx = to.left + to.width / 2 - x0, dy = to.top + to.height / 2 - y0;
    Object.assign(hero.style, { left: `${x0}px`, top: `${y0}px` });
    document.body.appendChild(hero);
    const move = {
      // Hops in three bounces and bonks the boss on the head.
      common: [
        { transform: 'translate(-50%,-50%) scale(.6)' },
        { transform: `translate(calc(-50% + ${dx * 0.33}px), calc(-50% + ${dy * 0.33 - 70}px)) scale(1)`, offset: 0.25 },
        { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.55}px)) scale(1)`, offset: 0.45 },
        { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8 - 80}px)) scale(1.1)`, offset: 0.7 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy - 30}px)) scale(1.2, .8)`, offset: 0.9 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy - 60}px)) scale(1)` },
      ],
      // Floats up beside the boss and blows a stream of bubbles.
      rare: [
        { transform: 'translate(-50%,-50%) scale(.6)' },
        { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.45 - 40}px)) scale(1.1)`, offset: 0.5 },
        { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-50% + ${dy * 0.45 - 46}px)) scale(1.15)` },
      ],
      // Spins into a glowing ball and dashes through the boss.
      epic: [
        { transform: 'translate(-50%,-50%) scale(.6) rotate(0)' },
        { transform: 'translate(-50%,calc(-50% - 30px)) scale(.9) rotate(360deg)', offset: 0.3 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(1440deg)`, offset: 0.75 },
        { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy - 50}px)) scale(1) rotate(1800deg)` },
      ],
      // Rises up glowing, then fires a golden beam.
      legendary: [
        { transform: 'translate(-50%,-50%) scale(.6)' },
        { transform: 'translate(-50%,calc(-50% - 90px)) scale(1.4)', offset: 0.55 },
        { transform: 'translate(-50%,calc(-50% - 96px)) scale(1.5)' },
      ],
    }[side.rarity];
    const ms = { common: 1100, rare: 800, epic: 1000, legendary: 1000 }[side.rarity];
    if (!reduced) hero.animate(move, { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    const shots = () => {
      const h = hero.getBoundingClientRect();
      const sx = h.left + h.width / 2, sy = h.top + h.height / 2;
      if (side.rarity === 'rare') {
        for (let k = 0; k < 9; k++) {
          const b = document.createElement('span');
          b.className = 'power-bubble';
          Object.assign(b.style, { left: `${sx}px`, top: `${sy}px`, width: `${10 + (k % 3) * 8}px`, height: `${10 + (k % 3) * 8}px` });
          document.body.appendChild(b);
          b.animate([
            { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
            { transform: `translate(calc(-50% + ${to.left + to.width / 2 - sx + (k % 3 - 1) * 20}px), calc(-50% + ${to.top + to.height / 2 - sy + (k % 2 ? 14 : -14)}px)) scale(1)`, opacity: 0.9 },
          ], { duration: 420, delay: k * 55, easing: 'ease-in', fill: 'forwards' });
          setTimeout(() => b.remove(), 420 + k * 55 + 50);
        }
      } else if (side.rarity === 'legendary') {
        const beam = document.createElement('div');
        beam.className = 'power-beam';
        const bx = to.left + to.width / 2 - sx, by = to.top + to.height / 2 - sy;
        Object.assign(beam.style, { left: `${sx}px`, top: `${sy}px`, width: `${Math.hypot(bx, by)}px`, transform: `rotate(${Math.atan2(by, bx)}rad)` });
        document.body.appendChild(beam);
        setTimeout(() => beam.remove(), 700);
        const ring = document.createElement('div');
        ring.className = 'power-ring';
        arena.appendChild(ring);
        setTimeout(() => ring.remove(), 800);
      }
    };
    const shotAt = { common: 0, rare: ms, epic: 0, legendary: ms };
    const hitAt = { common: ms * 0.9, rare: ms + 560, epic: ms * 0.75, legendary: ms + 220 }[side.rarity];
    if (shotAt[side.rarity]) setTimeout(() => { if (g === gen) shots(); }, shotAt[side.rarity]);
    setTimeout(() => {
      if (g !== gen) return;
      damage(power.dmg, () => { busy = false; });
      if (power.dmg > 1) { const a = $('.boss-arena'); a?.classList.add('mega-shake'); setTimeout(() => a?.classList.remove('mega-shake'), 600); }
    }, reduced ? 200 : hitAt);
    setTimeout(() => {
      flash.remove();
      if (!reduced) hero.animate([{ opacity: 1 }, { opacity: 0, transform: `${getComputedStyle(hero).transform} translateY(-20px)` }], { duration: 300, fill: 'forwards' });
      setTimeout(() => hero.remove(), 320);
    }, (reduced ? 200 : hitAt) + 450);
  }

  const next = () => {
    if (hp <= 0) return; // the knock out sequence shows the win
    if (hearts <= 0) return end(false);
    const q = asChoice(skill, BOSS_LEVEL);
    asked++;
    let done = false;
    show(`${bar()}<div class="screen play">
      <div class="boss-arena">
        <div class="boss-art" id="boss">${bossArt()}</div>
        <div class="boss-hp"><span>${boss.name}</span><div class="hpbar"><i style="width:${(hp / maxHp) * 100}%"></i></div></div>
      </div>
      <div id="meter">${meter()}</div>
      ${mascot(q.prompt, 'small')}
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      <div class="choices ${q.choiceClass || ''}">
        ${q.choices.map((c, k) => `<button class="choice" data-k="${k}">${c.html ?? esc(c)}</button>`).join('')}
      </div>
      <div class="hint" id="hint" hidden></div>
    </div>`, p.mode, true);
    bindQuit();
    $('#power')?.addEventListener('click', usePower);
    if (queued) later(usePower, 350);
    speak(q.speak || q.prompt);
    const isRight = c => String(c.value ?? c) === String(q.answer);
    $$('.choice').forEach(b => b.onclick = () => {
      if (done || busy) return;
      done = true;
      const bossEl = $('#boss');
      if (isRight(q.choices[+b.dataset.k])) {
        right++;
        b.classList.add('right');
        mascotSay(hp > 1 ? pick(['Pow! Direct hit!', 'Take that!', 'Boom! Keep going!', 'Super hit!']) : 'Final hit!', 'happy');
        if (power && !powerUsed && charge < POWER_NEED) {
          charge++;
          refreshMeter();
          if (powerReady()) { sfx('power'); later(() => mascotSay(`${side.name}'s power is ready! Tap it!`, 'dance'), 600); }
        }
        const g = gen;
        busy = true;
        throwStar().then(() => {
          if (g !== gen) return;
          // If the sidekick already finished the boss, the star has nothing left to hit.
          if (hp <= 0) return;
          damage(1, () => later(() => { busy = false; next(); }, 1400));
        });
      } else {
        hearts--;
        b.classList.add('wrong');
        sfx('wrong');
        bossEl.classList.remove('hit', 'laugh'); void bossEl.offsetWidth; bossEl.classList.add('laugh');
        pop('boss-say laughing', pick(['Ha ha!', 'Hehe, missed!', 'Too slow!', 'Wrong!']), 1200);
        $$('.choice').forEach((x, k) => { if (isRight(q.choices[k])) x.classList.add('glow'); });
        const h = $('#hint');
        h.hidden = false;
        h.innerHTML = `${icon('lightbulb')} ${q.explanation}`;
        $$('.hearts .heart.on')[hearts]?.classList.remove('on');
        mascotSay(hearts > 0 ? `Oh no, ${hearts} ${hearts === 1 ? 'heart' : 'hearts'} left!` : 'Out of hearts!', 'oops');
        later(() => tipPopup(q.explanation, next, 'Tip', q.anim), 900);
      }
    });
  };

  const end = won => {
    const out = finishBoss(p, id, won, right, asked);
    const name = esc(p.name);
    show(`<div class="screen center result">
      <div class="boss-art big ${won ? 'beaten' : ''}">${won ? bossSvg(id, { hurt: 7, ko: true }) : bossArt()}</div>
      ${mascot(won ? `You beat ${boss.name}, ${name}!` : `${boss.name} won this time. Practise and try again!`)}
      ${won ? `<div class="trophy-big">${icon('trophy-fill', 'trophy')}</div>` : ''}
      <p class="earned">+${out.stars} ${STAR}</p>
      ${won && out.firstWin ? `<p class="big">You won the ${skill.name} trophy!</p>` : ''}
      ${eggLine(out.egg)}
      ${out.newBadges.map(b => `<div class="badge-new">${icon(b.icon)} New badge: <b>${b.name}</b></div>`).join('')}
      ${questLines(out.quests)}
      <div class="row">
        <button class="btn" id="again">${icon('arrow-counter-clockwise')} ${won ? 'Battle again' : 'Try again'}</button>
        <button class="btn alt" id="map">${icon('map-trifold')} Back to map</button>
      </div>
    </div>`, p.mode);
    $('#again').onclick = () => bossBattle(id);
    $('#map').onclick = map;
    $('#hatch')?.addEventListener('click', hatchScreen);
    if (won) { sfx('win'); confetti(); } else sfx('wrong');
    speak(won ? `You beat ${boss.name}!` : `${boss.name} won this time. Try again!`);
  };

  intro();
}

/* ---------- Kiko's closet ---------- */

// The sidekick is a hatched creature drawn small at Kiko's bottom left.
setSidekickArt(id => {
  const c = CREATURES.find(x => x.id === id);
  return c ? creatureSvg(c).replace('<svg class="art creature', '<svg x="-18" y="80" width="52" height="56" class="sidekick creature') : '';
});

function closet(slot = 'fur') {
  const p = db.current();
  setOutfit(p.outfit);
  const owns = o => o.price === 0 || p.closet.includes(o.id);
  const wearing = o => p.outfit[o.slot] === o.id || (o.price === 0 && !p.outfit[o.slot]);
  let grid;
  if (slot === 'sidekick') {
    grid = CREATURES.map(c => {
      const own = p.creatures.includes(c.id);
      const worn = p.outfit.sidekick === c.id;
      return `<button class="outfit ${own ? 'own' : 'locked'} ${worn ? 'worn' : ''}" data-side="${c.id}" ${own ? '' : 'disabled'}>
        <span class="outfit-art">${own ? creature(c.id) : mystery()}</span>
        <b>${own ? c.name : '???'}</b>
        <small>${worn ? `${icon('check-fill')} With Kiko` : own ? 'Tap to bring' : 'Hatch it first'}</small>
      </button>`;
    }).join('');
  } else {
    grid = OUTFITS.filter(o => o.slot === slot).map(o => {
      const own = owns(o), worn = wearing(o);
      // Show each item on Kiko as Kiko looks now, so a new fur keeps the hat and so on.
      const look = slot === 'fur' ? { ...p.outfit, fur: o.id } : { fur: p.outfit.fur, [o.slot]: o.id };
      return `<button class="outfit ${own ? 'own' : ''} ${worn ? 'worn' : ''}" data-id="${o.id}">
        <span class="outfit-art">${kikoSvg(look)}</span>
        <b>${o.name}</b>
        <small>${worn ? `${icon('check-fill')} Wearing` : own ? 'Tap to wear' : `${STAR} ${o.price}`}</small>
      </button>`;
    }).join('');
  }
  show(`<header class="topbar">
    <button class="icon-btn" id="back" aria-label="Back">${icon('arrow-left')}</button>
    <div class="who">Kiko's Closet</div>
    <div class="pill">${STAR} ${p.stars}</div>
  </header>
  <div class="screen center">
    <div class="closet-kiko" id="preview">${kikoSvg(p.outfit)}</div>
    <div class="tabs">${SLOTS.map(s => `<button class="tab ${s.id === slot ? 'on' : ''}" data-slot="${s.id}">${s.name}</button>`).join('')}</div>
    ${slot === 'sidekick' ? `<p class="muted">Pick a creature you hatched to stand next to Kiko. It's free!${p.creatures.length ? '' : ' Hatch an egg first.'}</p>` : ''}
    <div class="outfit-grid">${grid}</div>
  </div>`, p.mode);
  $('#back').onclick = map;
  $$('.tab').forEach(b => b.onclick = () => { sfx('tap'); closet(b.dataset.slot); });
  $$('.outfit[data-side]').forEach(b => b.onclick = () => { setSidekick(p, b.dataset.side); sfx('tap'); closet(slot); });
  $$('.outfit[data-id]').forEach(b => b.onclick = () => {
    const o = OUTFITS.find(x => x.id === b.dataset.id);
    if (owns(o)) { toggleOutfit(p, o.id); sfx('tap'); return closet(slot); }
    if (p.stars < o.price) {
      sfx('wrong');
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
      return;
    }
    buyOutfit(p, o.id);
    sfx('win');
    closet(slot);
    confetti();
  });
}

function stickerBook() {
  const p = db.current();
  show(`<header class="topbar">
    <button class="icon-btn" id="back" aria-label="Back">${icon('arrow-left')}</button>
    <div class="who">My Collection</div>
    <div class="pill">${STAR} ${p.stars}</div>
  </header>
  <div class="screen">
    <h2>Creatures <small>${p.creatures.length}/${CREATURES.length}</small></h2>
    <p class="muted odds">Every egg is a surprise: ${Object.values(RARITY).map(r => `${r.name} ${r.chance}%`).join(' · ')}</p>
    <div class="creature-grid">
      ${CREATURES.map(c => {
        const own = p.creatures.includes(c.id);
        // Only the rarity shows for one not found yet: never its shape or name.
        return `<div class="creature-card ${c.rarity} ${own ? 'own' : ''}">${own ? creature(c.id) : mystery()}<b>${own ? c.name : '???'}</b><span class="rarity ${c.rarity}">${RARITY[c.rarity].name}</span></div>`;
      }).join('')}
    </div>
    <h2>Trophies <small>${Object.keys(p.trophies).length}/${Object.keys(BOSSES).length}</small></h2>
    <div class="trophy-grid">
      ${Object.entries(BOSSES).map(([sid, b]) => {
        const sk = getSkill(sid);
        const own = p.trophies[sid];
        return `<div class="trophy-card ${own ? 'own' : ''}">${icon(own ? 'trophy-fill' : 'lock-simple-fill', own ? 'trophy' : '')}<b>${sk.name}</b><small>${own ? `Beat ${b.name}` : 'Not won yet'}</small></div>`;
      }).join('')}
    </div>
    <h2>Stickers</h2>
    ${mascot(`Each sticker costs ${STICKER_COST} stars. Tap one to collect it!`, 'small')}
    <div class="sticker-grid">
      ${STICKERS.map((s, i) => {
        const own = p.stickers.includes(s);
        return `<button class="sticker ${own ? 'own' : ''}" data-s="${s}" aria-label="${own ? 'Collected sticker' : 'Locked sticker'}">${own ? sticker(s, i) : `<span class="locked">${icon('lock-simple-fill')}</span><small>${STAR}${STICKER_COST}</small>`}</button>`;
      }).join('')}
    </div>
    <h2>Badges</h2>
    <div class="badge-grid">
      ${BADGES.map(b => {
        const own = p.badges.includes(b.id);
        return `<div class="badge ${own ? 'own' : ''}"><span class="bicon">${icon(own ? b.icon : 'lock-simple-fill')}</span><b>${b.name}</b><small>${b.desc}</small></div>`;
      }).join('')}
    </div>
  </div>`, p.mode);
  $('#back').onclick = map;
  $$('.sticker:not(.own)').forEach(b => b.onclick = () => {
    if (!buySticker(p, b.dataset.s)) {
      mascotSay(`You need ${STICKER_COST - p.stars} more stars. Keep playing!`, 'oops');
      sfx('wrong');
      return;
    }
    sfx('win');
    confetti();
    stickerBook();
  });
}

/* ---------- Parent corner ---------- */

// A 4 digit PIN keeps children out of the Parent corner. It is set the first time, stored as a hash
// on this device only, and can be changed inside the Parent corner. Forgot it? A grown up sum resets it.
const PIN_SALT = 'math-buddy-pin:';
async function hashPin(pin) {
  if (!crypto?.subtle) return `plain:${pin}`; // only on plain http, which the app is never served over
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(PIN_SALT + pin));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
let pinFails = 0, pinLockedUntil = 0;

/** A PIN pad screen. step: 'enter' | 'new' | 'confirm'. onDone gets the 4 digits. */
function pinPad({ title, text, onDone, extra = '', onBack = home }) {
  show(`<div class="screen center">
    <div class="card form pin-card">
      <h2>${icon('users-three')} ${title}</h2>
      <p id="pinText">${text}</p>
      <div class="pin-dots" aria-live="polite" aria-label="0 of 4 digits">${'<i></i>'.repeat(4)}</div>
      <div class="keypad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="key" data-k="${n}">${n}</button>`).join('')}
        <button class="key alt" data-k="clear" aria-label="Clear">${icon('x')}</button>
        <button class="key" data-k="0">0</button>
        <button class="key alt" data-k="back" aria-label="Delete">${icon('backspace')}</button>
      </div>
      ${extra}
      <button class="link" id="back">Back</button>
    </div>
  </div>`);
  let digits = '';
  const dots = $('.pin-dots');
  const draw = () => {
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i < digits.length));
    dots.setAttribute('aria-label', `${digits.length} of 4 digits`);
  };
  const press = k => {
    if (k === 'clear') digits = '';
    else if (k === 'back') digits = digits.slice(0, -1);
    else if (digits.length < 4) digits += k;
    draw();
    if (digits.length === 4) {
      const d = digits;
      setTimeout(() => onDone(d, () => { digits = ''; draw(); shake(dots); }), 120);
    }
  };
  $$('.key').forEach(b => b.onclick = () => { sfx('tap'); press(b.dataset.k); });
  const onKey = e => {
    if (/^\d$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
    else if (e.key === 'Escape') press('clear');
  };
  document.addEventListener('keydown', onKey);
  cleanup = () => document.removeEventListener('keydown', onKey);
  $('#back').onclick = onBack;
}

/** Set a new PIN: type it, then type it again. */
function setPin({ title = 'Set a Parent PIN', then = parent, onBack = home } = {}) {
  pinPad({
    title,
    text: 'Choose a 4 digit PIN for the Parent corner. Keep it secret from the children.',
    onBack,
    onDone: first => {
      if (/^(\d)\1{3}$/.test(first) || '0123456789'.includes(first) || '9876543210'.includes(first)) {
        $('#pinText').textContent = 'That PIN is too easy to guess (like 1111 or 1234). Try another.';
        shake($('.pin-dots'));
        return setTimeout(() => setPin({ title, then, onBack }), 1600);
      }
      pinPad({
        title,
        text: 'Type the same PIN again to check.',
        onBack,
        onDone: async (second, wrong) => {
          if (second !== first) { $('#pinText').textContent = "That didn't match. Type the PIN again."; return wrong(); }
          db.setPinHash(await hashPin(first));
          pinFails = 0;
          then();
        },
      });
    },
  });
}

function parentGate() {
  if (!db.pinHash) return setPin();
  pinPad({
    title: 'Parent corner',
    text: 'Grown ups only! Enter your 4 digit PIN.',
    extra: '<button class="link" id="forgot">Forgot PIN?</button>',
    onDone: async (pin, wrong) => {
      const wait = Math.ceil((pinLockedUntil - Date.now()) / 1000);
      if (wait > 0) { $('#pinText').textContent = `Too many tries. Wait ${wait} seconds.`; return wrong(); }
      if ((await hashPin(pin)) === db.pinHash) { pinFails = 0; return parent(); }
      pinFails++;
      if (pinFails >= 5) { pinLockedUntil = Date.now() + 30000; pinFails = 0; $('#pinText').textContent = 'Too many tries. Wait 30 seconds.'; }
      else $('#pinText').textContent = 'Wrong PIN. Try again.';
      wrong();
    },
  });
  $('#forgot').onclick = forgotPin;
}

/** Forgot the PIN: answer a sum that is hard to do in your head, then choose a new PIN. */
function forgotPin() {
  const a = 23 + Math.floor(Math.random() * 70), b = 23 + Math.floor(Math.random() * 70), c = 101 + Math.floor(Math.random() * 800);
  show(`<div class="screen center">
    <div class="card form">
      <h2>${icon('users-three')} Reset the PIN</h2>
      <p>Grown ups only! What is ${a} × ${b} + ${c}?</p>
      <input id="g" inputmode="numeric" autocomplete="off" aria-label="Answer">
      <button class="btn" id="ok">Next</button>
      <button class="link" id="back">Back</button>
    </div>
  </div>`);
  const go = () => {
    const input = $('#g');
    if (Number(input.value) === a * b + c) setPin({ title: 'Choose a new PIN' });
    else { input.value = ''; shake(input); }
  };
  $('#ok').onclick = go;
  $('#g').onkeydown = e => { if (e.key === 'Enter') go(); };
  $('#back').onclick = parentGate;
}

function parentCard(p) {
  const played = Object.entries(p.skills)
    .filter(([, s]) => s.attempts > 0)
    .map(([id, s]) => ({ sk: getSkill(id), s }))
    .filter(x => x.sk);
  const acc = s => s.correct / s.attempts;
  const weak = played.filter(x => x.s.attempts >= 5 && acc(x.s) < 0.7).sort((a, b) => acc(a.s) - acc(b.s))[0];
  const week = p.sessions.filter(s => Date.now() - s.at < 7 * 864e5);
  const weekStars = week.reduce((a, s) => a + s.stars, 0);
  const modeName = p.mode === 'pre' ? 'Little Learners' : p.mode === 'y5' ? 'Standard 5' : 'No mode yet';
  // Weak spots: the island and level of the questions missed most, still waiting to be practised.
  const spots = mistakesOf(p).slice(0, 3).map(m => `<b>${m.skill.name}</b> level ${m.level} (${m.n})`);
  return `<div class="card pcard">
    <div class="prow">
      <span class="avatar">${animal(p.avatar)}</span>
      <div class="pinfo"><b>${esc(p.name)}</b><small>${modeName}</small></div>
      <div class="pill">${STAR} ${p.stars}</div>
      <div class="pill">${FIRE} ${streakNow(p)}</div>
    </div>
    <p class="summary">This week: ${week.length} ${week.length === 1 ? 'round' : 'rounds'}, ${weekStars} stars earned.${weak ? ` Needs more practice: <b>${weak.sk.name}</b>.` : ''}</p>
    ${spots.length ? `<p class="summary">Most missed: ${spots.join(', ')}. These come back in <i>Practise my mistakes</i>.</p>` : ''}
    ${played.length ? `<div class="table-wrap"><table>
      <thead><tr><th>Skill</th><th>Level</th><th>Accuracy</th><th>Mastery</th><th>Last played</th></tr></thead>
      <tbody>${played.map(({ sk, s }) => `<tr>
        <td><span class="skill-ic">${icon(sk.icon)}</span> ${sk.name}</td>
        <td>${s.level}/${MAX_LEVEL}</td>
        <td>${Math.round((s.correct / s.attempts) * 100)}%</td>
        <td><span class="mbar"><i style="width:${mastery(s)}%"></i></span></td>
        <td>${new Date(s.last).toLocaleDateString('en-MY')}</td>
      </tr>`).join('')}</tbody>
    </table></div>` : '<p class="muted">No games played yet.</p>'}
    <div class="row">
      <button class="btn small alt" data-act="reset" data-id="${p.id}">Reset progress</button>
      <button class="btn small danger" data-act="delete" data-id="${p.id}">Delete player</button>
    </div>
  </div>`;
}

/** The cloud sync card in the Parent corner. */
function renderCloud() {
  const box = document.getElementById('cloudBox');
  if (!box) return;
  const c = cloudStatus();
  const when = c.last ? new Date(c.last).toLocaleTimeString('en-MY', { hour: 'numeric', minute: '2-digit' }) : null;
  // Keep what the parent typed when the card redraws (for example while signing in).
  const typedEmail = box.querySelector('#cEmail')?.value ?? '';
  const typedPass = box.querySelector('#cPass')?.value ?? '';
  const busy = c.state === 'working' ? 'disabled' : '';
  box.innerHTML = c.signedIn
    ? `<h2>${icon('check-fill')} Cloud sync is on</h2>
      <p class="summary">Signed in as <b>${esc(c.email || 'your account')}</b>. Progress saves to the cloud a few seconds after each change, and every device signed in to this account shares the same players.</p>
      <p class="muted" role="status">${c.state === 'working' ? 'Syncing…' : c.state === 'error' ? esc(c.msg) : when ? `Last synced at ${when}.` : ''}</p>
      <div class="row">
        <button class="btn small" id="syncNow" ${busy}>${icon('arrow-counter-clockwise')} Sync now</button>
        <button class="btn small alt" id="signOut">Sign out</button>
      </div>`
    : `<h2>Cloud sync</h2>
      <p class="summary">Sign in to save progress online and use the same players on other phones and tablets. Use the same sign in on each device.</p>
      <form class="cloud-form" id="cForm" autocomplete="on">
        <label class="label" for="cEmail">Email</label>
        <input id="cEmail" type="email" autocomplete="username" inputmode="email" placeholder="name@example.com">
        <label class="label" for="cPass">Password</label>
        <input id="cPass" type="password" autocomplete="current-password" placeholder="At least 6 characters">
        <div class="row">
          <button class="btn small" type="submit" ${busy}>Sign in</button>
          <button class="btn small alt" type="button" id="cCreate" ${busy}>Create account</button>
        </div>
        <button class="link" type="button" id="cForgot">Forgot password?</button>
      </form>
      ${c.msg ? `<p class="muted" role="status">${esc(c.msg)}</p>` : ''}
      <div class="or"><span>or</span></div>
      <div class="row"><button class="btn small alt" id="signIn" ${busy}>Sign in with Google</button></div>`;
  box.querySelector('#syncNow')?.addEventListener('click', () => syncNow());
  box.querySelector('#signOut')?.addEventListener('click', () => signOutCloud());
  box.querySelector('#signIn')?.addEventListener('click', () => signIn());
  const form = box.querySelector('#cForm');
  if (form) {
    const email = box.querySelector('#cEmail'), pass = box.querySelector('#cPass');
    email.value = typedEmail;
    pass.value = typedPass;
    form.onsubmit = e => { e.preventDefault(); signInEmail(email.value, pass.value); };
    box.querySelector('#cCreate').onclick = () => { pass.autocomplete = 'new-password'; signInEmail(email.value, pass.value, true); };
    box.querySelector('#cForgot').onclick = () => resetPassword(email.value);
  }
}

function parent() {
  const ps = db.profiles;
  show(`<header class="topbar">
    <button class="icon-btn" id="home" aria-label="Home">${icon('house')}</button>
    <div class="who">Parent corner</div>
    <button class="icon-btn" id="sound" aria-label="Sound">${icon(soundOn() ? 'speaker-high' : 'speaker-slash')}</button>
  </header>
  <div class="screen parent">
    ${ps.length ? ps.map(parentCard).join('') : '<p class="muted">No players yet.</p>'}
    <div class="card pcard" id="cloudBox"></div>
    <div class="card pcard">
      <h2>Backup file</h2>
      <p class="summary">${cloudStatus().signedIn ? 'Cloud sync is on, so progress is also saved online. A backup file is an extra copy you keep yourself.' : 'Without cloud sync, progress is saved on this device only. Clearing the browser or changing phones loses it, so save a backup file now and then.'}</p>
      <div class="row">
        <button class="btn small" id="backup" ${ps.length ? '' : 'disabled'}>Save a backup</button>
        <button class="btn small alt" id="restoreBtn">Restore a backup</button>
        <input type="file" id="restore" accept=".json,application/json" hidden>
      </div>
      <p class="muted" id="backupMsg" role="status"></p>
    </div>
    <div class="card pcard">
      <h2>Parent PIN</h2>
      <p class="summary">The 4 digit PIN is kept on this device only. Each phone or tablet has its own PIN.</p>
      <div class="row"><button class="btn small alt" id="changePin">Change PIN</button></div>
    </div>
    <p class="muted note">Read aloud uses your device's built in English voice.</p>
  </div>`);
  $('#home').onclick = home;
  $('#changePin').onclick = () => setPin({ title: 'Choose a new PIN', onBack: parent });
  $('#sound').onclick = () => { setSound(!soundOn()); parent(); };
  renderCloud();
  cleanup = onCloudStatus(renderCloud);
  $('#backup').onclick = () => {
    const url = URL.createObjectURL(new Blob([db.backup()], { type: 'application/json' }));
    const day = new Date().toISOString().slice(0, 10);
    Object.assign(document.createElement('a'), { href: url, download: `math-buddy-backup-${day}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    $('#backupMsg').textContent = 'Backup saved to your downloads.';
  };
  $('#restoreBtn').onclick = () => $('#restore').click();
  $('#restore').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let profiles;
    try { profiles = readBackup(await file.text()); } catch (err) { $('#backupMsg').textContent = err.message; return; }
    const n = profiles.length;
    confirmTwice({
      title1: 'Restore this backup?',
      body1: `The backup has ${n} ${n === 1 ? 'player' : 'players'}. It replaces every player on this device.`,
      title2: 'Are you sure?',
      body2: "Players on this device that aren't in the backup will be lost.",
      yes: 'Yes, restore',
      onConfirm: () => { db.restore(profiles); location.reload(); }, // reload runs the startup upgrade on restored players
    });
  };
  $$('[data-act]').forEach(b => b.onclick = () => {
    const p = db.profiles.find(x => x.id === b.dataset.id);
    if (!p) return;
    const name = esc(p.name);
    const isReset = b.dataset.act === 'reset';
    const what = isReset
      ? `This will erase all of ${name}'s stars, stickers, badges, levels and streak. ${name} will stay as a player.`
      : `This will remove ${name} and all of their progress from this device${cloudStatus().signedIn ? ' and from the cloud' : ''}.`;
    confirmTwice({
      title1: isReset ? `Reset ${name}'s progress?` : `Delete ${name}?`,
      body1: what,
      title2: 'Are you sure?',
      body2: "This can't be undone.",
      yes: isReset ? 'Yes, reset everything' : 'Yes, delete player',
      onConfirm: () => {
        if (isReset) db.resetProfile(p.id); else db.deleteProfile(p.id);
        parent();
      },
    });
  });
}

// Two step confirmation for anything that erases progress.
function confirmTwice({ title1, body1, title2, body2, yes, onConfirm }) {
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  const step = n => {
    overlay.innerHTML = `<div class="modal card" role="dialog" aria-modal="true">
      <div class="modal-step">Step ${n} of 2</div>
      <h2>${n === 1 ? title1 : title2}</h2>
      <p>${n === 1 ? body1 : body2}</p>
      <div class="row">
        <button class="btn alt small" data-m="cancel">Cancel</button>
        <button class="btn danger small" data-m="ok">${n === 1 ? 'Continue' : yes}</button>
      </div>
    </div>`;
    overlay.querySelector('[data-m=cancel]').onclick = close;
    overlay.querySelector('[data-m=ok]').onclick = () => {
      if (n === 1) step(2);
      else { close(); onConfirm(); }
    };
  };
  overlay.onclick = e => { if (e.target === overlay) close(); };
  step(1);
}

/* ---------- Updates ---------- */
// A new version downloads in the background. We wait for a tap before
// restarting, and never show the banner in the middle of a game.

let waitingWorker = null;
const banner = document.createElement('button');
banner.type = 'button';
banner.className = 'update-banner';
banner.hidden = true;
banner.innerHTML = '<b>Update ready.</b> Tap to restart the app. Your stars and progress stay.';
banner.onclick = () => {
  if (!waitingWorker) return;
  banner.disabled = true;
  banner.innerHTML = '<b>Updating…</b>';
  waitingWorker.postMessage('SKIP_WAITING');
};
document.body.prepend(banner);

function refreshUpdateBanner() {
  banner.hidden = !waitingWorker || playing;
}

function watchForUpdates(reg) {
  const found = w => {
    if (!w) return;
    const ready = () => {
      // Only an update if a version is already running (not the very first install).
      if (w.state === 'installed' && navigator.serviceWorker.controller) {
        waitingWorker = w;
        refreshUpdateBanner();
      }
    };
    ready();
    w.addEventListener('statechange', ready);
  };
  found(reg.waiting);
  reg.addEventListener('updatefound', () => found(reg.installing));

  const check = () => reg.update().catch(() => {});
  // Home Screen apps stay open for days, so also check whenever the app comes back.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  setInterval(check, 30 * 60 * 1000);
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading || !waitingWorker) return;
    reloading = true;
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then(watchForUpdates).catch(() => {});
  });
}

// Older versions saved emoji for avatars and stickers. Move them to the drawn set,
// and refund stars for any old sticker that no longer exists.
const OLD_AVATAR = { '🐱': 'cat', '🐶': 'dog', '🐰': 'rabbit', '🐼': 'panda', '🦊': 'fox', '🐸': 'frog', '🦁': 'lion', '🐯': 'lion', '🐨': 'bear', '🐵': 'bear', '🐧': 'panda', '🐢': 'frog' };
db.profiles.forEach(p => {
  upgradeProfile(p);
  if (p.egg.need > EGG_NEED) p.egg.need = EGG_NEED; // eggs used to need 4 rounds
  if (!ANIMAL_IDS.includes(p.avatar)) p.avatar = OLD_AVATAR[p.avatar] || 'cat';
  const old = p.stickers.filter(s => !STICKERS.includes(s));
  if (old.length) { p.stars += old.length * STICKER_COST; p.stickers = p.stickers.filter(s => STICKERS.includes(s)); }
});

save();
initCloud({
  canApply: () => !playing,
  // New progress arrived from another device: redraw the screen if it lists players or progress.
  onChange: () => {
    if (playing) return;
    if (document.getElementById('cloudBox')) parent();
    else if (app.querySelector('.island-grid')) map();
    else if (app.querySelector('.profile-grid')) home();
  },
});
// Ask the browser not to clear saved progress when space runs low (Chrome/Android honour it).
if (db.profiles.length) navigator.storage?.persist?.().catch(() => {});
home();
