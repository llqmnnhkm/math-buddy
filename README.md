# Math Buddy 🐱

A fun maths and science practice web app for two age groups, guided by **Kiko the cat**:

* **Little Learners (Age 5):** counting, number recognition, adding and taking away, shapes, more and fewer, Malaysian coins, patterns
* **Standard 5 (KSSR Year 5):** whole number operations, rounding to 1 000 000, fractions, decimals and percentages, money, decades and centuries, length, mass and volume, perimeter, area and volume of shapes, coordinates and ratio, bar charts
* **Science, Little Learners:** living and non-living things, the five senses, animals (homes, food, coverings, movement), floating and sinking, magnets, weather and day and night
* **Science, Standard 5** (following the KSSR Semakan Year 5 Science DSKP topics): the human skeleton, joints and blood circulation; animal survival and food chains; plant survival and seed dispersal; electricity (sources, series and parallel circuits, safety); heat and temperature; states of matter and the water cycle; rusting and fair tests; moon phases and constellations; simple and complex machines

It is an offline first PWA with no login. Progress is saved on the device, and it can be installed to a phone or tablet home screen.

## Features

* Two modes with their own look, picked per child profile
* **Maths and Science:** a switch on the map picks the subject. Stars, eggs, the closet, quests and badges are shared, so any subject feeds the same rewards
* **Parent PIN:** the Parent corner asks for a 4 digit PIN, chosen the first time it opens (easy ones like 1234 are refused). It is stored as a hash on each device, locks for 30 seconds after 5 wrong tries, can be changed inside the Parent corner, and can be reset with a hard grown up sum
* **Teaching animations** in the tip after a mistake and on learning level lesson cards: counting along, groups joining or flying off, the magnet pulling (or not), rounding on a number line, pizza slices lifting out and being cut again, column sums with carries hopping up, an ant walking round the perimeter, area filling row by row, cuboids stacking layer by layer, joined polygons losing their shared side, bars growing, pie slices appearing, the mean levelling the bars, clock hands sweeping, the treasure walk across then up, electricity flowing round a circuit, the thermometer rising, moon phases, and food chain arrows. Each is 2 seconds or less, can be tapped to skip, plays faster after 3 views, has Show me again, and plays calmer with Reduce Motion
* **Float or Sink animation:** things splash into the tank; floaters dip under and bob back up, sinkers sink slowly with bubbles. It still plays when the phone's Reduce Motion setting is on, because it is the lesson
* 19 maths games: Count With Me, Pop the Balloon, Add It Up, Shape Hunt, More or Less, Corner Shop, Pattern Train, Feed the Monster, Speed Round, Number Detective, Round the Rocket, Pizza Fractions, Night Market, Time Travel, Measure Up, Shape Builder, Polygon Lab, Treasure Map, Chart Detective
* **Standard 5 maths follows the KSSR Year 5 topics:** whole numbers to 1 000 000 (place value, numbers in words, patterns, primes to 100, estimation, mixed operations with brackets, unknowns), fractions (multiplying, mixed numbers), decimals (+, −, ×, ÷ to 3 places), percentages over 100%, money (savings and investment, simple and compound interest, credit, cash vs credit price, debt), time (hours, days, weeks, months with fractions and decimals, adding and taking away time, end times), measurement, regular polygons to 8 sides (sides, symmetry, diagonals, angles), perimeter and area of combined shapes, volume of combined cuboids, coordinates and ratio, bar and pie charts, and mode, median, mean and range
* 15 science games. Little Learners: Alive or Not?, Five Senses, Animal Friends, Float or Sink?, Magnet Magic, Sky and Weather. Standard 5: Body Builder, Wild Survival, Seed Travel, Circuit Lab, Heat Lab, Water Changes, Rust Busters, Moon and Stars, Machine Maker
* **Tip popup after a mistake (every game, every level):** the first wrong answer on a question opens a tip that explains how to get it, read aloud, with Hear it. It covers the game until the child taps OK, so it cannot be skipped, and stays under the question afterwards. Sorting boards show the card's reason, Feed the Monster says how many to give, boss battles show it before the next question, and the Speed Round clock pauses while the tip is open
* **Learning levels (science levels 1 to 3):** every question starts with a lesson card (the picture, the answer and the fact, read aloud, with Hear it again), then asks about it. On sorting boards, tapping a card lights up its group and Kiko explains why. Wrong answers here never move a child down a level and are not added to Practise my mistakes. From level 4 the science islands quiz as normal
* **Sorting boards** (Alive or Not?, Float or Sink?, Magnet Magic, Seed Travel): tap a card then its group, or drag it there. A wrong group sends the card back with the reason. In Float or Sink the groups are water tanks, and floaters bob at the top
* Science pictures are drawn in the app (about 90 for Little Learners and over 100 for Standard 5: organs, animals, food chain members, seeds, circuit parts, heat and water examples, rusty things and machines). Bone and joint answers are little skeletons with the part marked, organ and food chain answers are pictures, and most questions show a picture. There is also a skeleton with highlighted bones and joints, circuits that can be broken or switched, a thermometer, moon phases, star patterns, rusting test tubes and food chains
* Questions are generated on the fly, so practice never runs out
* Adaptive levels (1 to 10) on every island: up after 4 of the last 5 correct, down after 2 wrong in a row
* Read aloud for every question (Web Speech API), plus sound effects made with Web Audio (no audio files)
* Stars, a sticker book, badges, a forgiving daily streak and confetti
* **Feed the Monster** (age 5): drag or tap snacks into Munchy's mouth, then tap Done. Tummy ten frame and counting aloud at first; later levels count on and mix two snacks
* **Mystery eggs:** every round cracks the egg; it hatches into one of 24 original creatures to collect: common, rare, epic and legendary. Ones not found yet stay a mystery "?"
* **Combo meter and Fever Mode:** 3 right in a row turns on x2 (bonus stars). 5 in a row starts Fever Mode: the screen catches fire, a big FEVER! banner pops up and every answer gives triple stars until the next miss
* **Daily quests:** three small missions each day (for example "Play 3 different islands", "Get 20 right on the first try", "Win a boss battle"). Finish all three to open a treasure chest with 15 stars and an extra crack on the egg. Each mode has its own quests
* **Beat Your Ghost:** in the Speed Round a see through ghost Kiko replays your best round, answer by answer, in a race lane above the sum. Pass it, then reach the trophy flag to set a new record and a new ghost
* **Boss battles:** reach level 3 on an island to fight its boss (3 hearts, win a trophy and 15 stars). Every hit throws a star from Kiko, with a POW!, a damage number and the boss saying "Ouch!" or "Aduh!"; the boss collects lebam, plasters, a bump and a black eye, its crown tips over, it goes dizzy on its last hit and is knocked out with a K.O.! A hatched sidekick (chosen in Kiko's closet) charges up after 3 right answers and can be tapped once per battle for a special attack: Bonk Bounce (common), Bubble Blast (rare), Spin Dash (epic, 2 damage) or Mega Star Beam (legendary, 2 damage)
* **Kiko's Closet:** spend stars on fur colours (up to rainbow and galaxy), face styles, hats (including a songkok), glasses, neckwear, held items, backgrounds and sparkle effects, and pick any hatched creature as Kiko's sidekick
* Hints after 2 wrong tries, with the correct answer highlighted
* No emoji: hand drawn SVG art in Kiko's style (avatars, counting items, stickers), ten frame counters for counting and adding, and Phosphor line icons for the interface
* Parent corner behind a simple maths gate: progress per skill, weekly summary, reset and delete, and a backup file to save and restore progress (for a new phone or after clearing the browser)

## Run locally

No build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from disk will not work, because ES modules need a server.

Tests run with Node 22 or newer: `node test/column.test.mjs` (Speed Round answer boxes), `node test/skills.test.mjs` (every island's questions, backup files, streaks) and `node test/quests.test.mjs` (daily quests, the chest, ghost records). No output means they passed.

## Deploy to GitHub Pages

1. Push to GitHub.
2. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. The app will be live at `https://<username>.github.io/math-buddy/`.

After changing any file, bump `VERSION` in `sw.js`. Installed copies download the new version in the background and show an "Update ready. Tap to restart" banner (never in the middle of a game).

## Project structure

```
index.html        App shell
styles.css        All styles (mode themes, animations)
manifest.json     PWA manifest
sw.js             Service worker (offline cache)
icons/            App icons
src/
  main.js         Screens: profiles, mode select, map, games, results, stickers, parent corner
  db.js           localStorage wrapper for profiles and progress
  engine.js       Adaptive levels, stars, streaks, stickers, badges
  audio.js        Read aloud and sound effects
  fx.js           Kiko mascot and confetti
  art.js          Drawn animals, counting items, ten frames, stickers
  sciart.js       Pictures for the Little Learners science islands
  sci5pics.js     Pictures for the Standard 5 science islands (merged into sciart.js)
  sci5art.js      Skeleton, circuits, thermometer, moon, stars, test tubes and food chains for Standard 5 science
  creatures.js    Hatchable creatures, eggs and island bosses
  icons.js        Bundled Phosphor icons (MIT)
  skills/         One file per skill (question generator)
docs/PLAN.md      Product plan, curriculum map and roadmap
```

## Adding a new skill

Create `src/skills/<id>.js`:

```js
export default {
  id: 'y5_measure',
  mode: 'y5',               // 'pre' or 'y5'
  name: 'Measure Up',
  topic: 'Measurement',
  icon: 'ruler',            // a name from src/icons.js
  hue: 120,                 // island colour
  gameType: 'choice',       // 'choice' | 'balloon' | 'speed'
  generate(level) {         // level is 1 to 10
    return {
      prompt: 'How many grams are in 3 kilograms?',
      speak: 'How many grams are in 3 kilograms?', // optional, for read aloud
      visual: '',                                 // optional HTML
      answer: 3000,
      choices: [3000, 300, 30, 3003],             // or { html, value } objects
      explanation: '1 kilogram is 1 000 grams, so 3 kilograms is 3 000 grams.',
    };
  },
};
```

A science island adds `subject: 'sci'` and can use the helpers in `src/skills/sci_util.js`: `bankPicker` and `bankQuestion` turn a list of facts (each with a level, answer, wrong answers and a reason) into questions, and a `gameType: 'sort'` island also has a `board(level)` for the sorting game.

Then import it in `src/skills/index.js`, give it a boss in `BOSSES` in `src/creatures.js`, and add the file to the `FILES` list in `sw.js`. `test/skills.test.mjs` fails if the boss or the `FILES` entry is missing, and checks every question has exactly one right answer among its choices. `src/skills/y5_measure.js` is the full version of this example.

## Cloud sync (Firebase)

Optional. In the Parent corner a parent signs in with an email and password, or with Google; every player then saves to Firestore at `families/{uid}` a few seconds after each change, and any device signed in to the same account gets the same players. Each player carries an `updated` time, and a sync keeps the newer copy of each player; deleted players stay deleted.

Firebase setup (project `mathbuddy-5cbc9`, settings in `src/firebase-config.js`):

1. **Firestore Database:** create the database, then paste `firestore.rules` into the Rules tab and publish.
2. **Authentication → Sign-in method:** enable **Google**.
3. **Authentication → Settings → Authorized domains:** add `llqmnnhkm.github.io`.

The Firebase SDK (auth and Firestore lite, v13.5.0) is bundled in `src/vendor/firebase.<hash>.js` (the name changes with each rebuild, so phones never mix an old copy with new code) so the app needs no CDN and only loads it when sync is used. To rebuild it: `npm i firebase esbuild`, then bundle an entry file that re-exports the functions `src/cloud.js` uses (`npx esbuild entry.js --bundle --format=esm --minify --outfile=src/vendor/firebase.js`, rename it to `firebase.<first 8 of its sha256>.js` and update the import in `src/cloud.js` and `FILES` in `sw.js`).

Tests: `node test/skills.test.mjs`, `node test/column.test.mjs`, `node test/sync.test.mjs`, `node test/quests.test.mjs`.

## Credits

Interface icons: [Phosphor Icons](https://phosphoricons.com) (MIT License). All other art is original SVG drawn for this app.
