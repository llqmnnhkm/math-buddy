// Original creatures that hatch from eggs, plus the island bosses. Same flat style as Kiko.
const INK = '#2d2a32';

const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const c = v => Math.max(0, Math.min(255, v + amt));
  return `#${((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, '0')}`;
};

function bodyPath(shape) {
  switch (shape) {
    case 'tall': return 'M60 14c22 0 34 20 34 46v34c0 10-8 16-18 16H44c-10 0-18-6-18-16V60c0-26 12-46 34-46z';
    case 'blob': return 'M60 22c26 0 44 18 44 44 0 26-16 44-44 44S16 92 16 66c0-26 18-44 44-44z';
    case 'pear': return 'M60 18c16 0 24 14 24 26 0 8 18 16 18 38 0 18-16 28-42 28S18 100 18 82c0-22 18-30 18-38 0-12 8-26 24-26z';
    default: return 'M60 20c28 0 46 20 46 46s-18 44-46 44-46-18-46-44 18-46 46-46z';
  }
}

// Two or three eyes only: one-eyed creatures looked odd.
function eyesSvg(count, y, angry = false, lashes = false) {
  const xs = count === 3 ? [40, 60, 80] : [46, 74];
  const r = 9;
  const brows = angry
    ? xs.map((x, i) => `<path d="M${x - r} ${y - r - 6} L${x + r} ${y - r - 6 + (i < xs.length / 2 ? 6 : -6)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`).join('')
    : '';
  // Lashes flick outwards from each eye.
  const lash = lashes
    ? xs.map((x, i) => { const s = i < xs.length / 2 ? -1 : 1; return `<path d="M${x + s * 8} ${y - 4} l${s * 4} -3 M${x + s * 9} ${y} l${s * 5} -1" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`; }).join('')
    : '';
  return xs.map(x => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 1}" r="${r * 0.5}" fill="${INK}"/><circle cx="${x + 4}" cy="${y - 2}" r="${r * 0.18}" fill="#fff"/>`).join('') + brows + lash;
}

function topSvg(top, color) {
  const dark = shade(color, -40);
  switch (top) {
    case 'antenna': return `<path d="M48 26 L40 6 M72 26 L80 6" stroke="${dark}" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="6" r="6" fill="#ffd23f"/><circle cx="80" cy="6" r="6" fill="#ffd23f"/>`;
    case 'horns': return `<path d="M36 34 Q26 12 40 6 Q38 22 48 28Z M84 34 Q94 12 80 6 Q82 22 72 28Z" fill="#fff3d6"/>`;
    case 'leaf': return `<path d="M60 22 Q58 8 64 2" stroke="#4fb35f" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M63 6 Q80 -2 86 10 Q72 16 63 6Z" fill="#6bcb77"/>`;
    case 'spikes': return `<path d="M34 34 L40 14 L50 26 L60 8 L70 26 L80 14 L86 34Z" fill="${dark}"/>`;
    case 'tuft': return `<path d="M52 24 Q50 8 58 4 Q60 14 62 4 Q70 8 68 24Z" fill="${dark}"/>`;
    case 'ears': return `<path d="M30 46 L32 10 L58 28Z M90 46 L88 10 L62 28Z" fill="${color}"/><path d="M36 38 L37 20 L50 29Z M84 38 L83 20 L70 29Z" fill="#ffb3c7"/>`;
    case 'unihorn': return `<path d="M53 26 L60 -6 L67 26Z" fill="#ffe08a"/><path d="M55 18 L65 14 M56 10 L63 7" stroke="#e0a400" stroke-width="2.5" stroke-linecap="round"/>`;
    case 'flame': return `<path d="M60 28 C40 20 44 4 54 -4 C54 6 60 8 62 0 C76 8 80 22 60 28Z" fill="#ff7b2e"/><path d="M60 26 C52 22 54 12 58 8 C60 14 64 14 64 10 C70 16 68 24 60 26Z" fill="#ffd23f"/>`;
    default: return '';
  }
}

function mouthSvg(kind, y) {
  switch (kind) {
    case 'teeth': return `<path d="M44 ${y} Q60 ${y + 16} 76 ${y}Z" fill="${INK}"/><rect x="51" y="${y}" width="6" height="5" fill="#fff"/><rect x="63" y="${y}" width="6" height="5" fill="#fff"/>`;
    case 'o': return `<ellipse cx="60" cy="${y + 4}" rx="6" ry="7" fill="${INK}"/><ellipse cx="60" cy="${y + 7}" rx="3.5" ry="3" fill="#ff8fab"/>`;
    case 'tongue': return `<path d="M46 ${y} Q60 ${y + 14} 74 ${y}" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M56 ${y + 6} Q60 ${y + 16} 64 ${y + 6}Z" fill="#ff8fab"/>`;
    default: return `<path d="M46 ${y} Q60 ${y + 12} 74 ${y}" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
}

const WINGS = '<path d="M26 66 Q-2 50 4 22 Q22 30 36 54Z M94 66 Q122 50 116 22 Q98 30 84 54Z" fill="#fff" stroke="#d6e6ff" stroke-width="3" stroke-linejoin="round"/>';

/** A 4-point star. twinkle: animation delay in seconds, or null for a still one. */
const star = (x, y, r, fill, twinkle = null) =>
  `<path${twinkle === null ? '' : ` class="twinkle" style="animation-delay:${twinkle}s"`} d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="${fill}"/>`;

// What each rarity adds: a glow behind, turning light rays, twinkling stars. Common adds nothing.
const AURA = {
  rare: { glow: '#5aa9ff', rays: 0, star: '#3a8dff', stars: [[14, 24, 6], [106, 96, 5]] },
  epic: { glow: '#c38bff', rays: 8, star: '#a259ff', stars: [[12, 22, 7], [108, 34, 6], [104, 100, 5]] },
  legendary: { glow: '#ffd23f', rays: 12, star: '#ffb703', halo: '#ffe38a', stars: [[10, 16, 8], [110, 26, 7], [106, 100, 6], [12, 98, 5], [96, 4, 4], [24, 54, 4]] },
};
// A creature can recolour its rarity's effects (c.aura), like the Frost Queen's icy glow and snowflakes.
const auraOf = c => AURA[c.rarity] && { ...AURA[c.rarity], ...c.aura };

/** A 6-armed snowflake, drawn with lines. */
const snowflake = (x, y, r, color, twinkle = null) => {
  const arms = [0, 60, 120].map(a => `<path d="M${-r} 0 H${r} M${r * 0.55} ${-r * 0.3} L${r * 0.75} 0 L${r * 0.55} ${r * 0.3} M${-r * 0.55} ${-r * 0.3} L${-r * 0.75} 0 L${-r * 0.55} ${r * 0.3}" transform="rotate(${a})"/>`).join('');
  return `<g${twinkle === null ? '' : ` class="twinkle" style="animation-delay:${twinkle}s"`} transform="translate(${x} ${y})" stroke="${color}" stroke-width="${Math.max(1.5, r / 5)}" stroke-linecap="round" fill="none">${arms}</g>`;
};

function auraSvg(c) {
  const a = auraOf(c);
  if (!a) return '';
  const rays = Array.from({ length: a.rays }, (_, i) => {
    const t = (i / a.rays) * 2 * Math.PI, d = 0.13, R = 66;
    const p = s => `${(60 + R * Math.cos(t + s)).toFixed(1)} ${(62 + R * Math.sin(t + s)).toFixed(1)}`;
    return `<path d="M60 62 L${p(-d)} L${p(d)}Z"/>`;
  }).join('');
  const halo = a.halo
    ? `<circle class="halo" cx="60" cy="62" r="55" fill="none" stroke="${a.halo}" stroke-width="2.5" stroke-dasharray="3 7" stroke-linecap="round"/>`
    : '';
  return `<defs><radialGradient id="glow-${c.id}"><stop offset="0" stop-color="${a.glow}" stop-opacity=".85"/><stop offset=".7" stop-color="${a.glow}" stop-opacity=".25"/><stop offset="1" stop-color="${a.glow}" stop-opacity="0"/></radialGradient></defs>
    ${rays ? `<g class="rays" fill="${a.glow}" opacity=".35">${rays}</g>` : ''}
    <circle class="glow" cx="60" cy="62" r="60" fill="url(#glow-${c.id})"/>${halo}`;
}

/** Epic and legendary bodies shine with a gradient; legendary ones can bring their own colours. */
function bodyFill(c, defs) {
  if (c.rarity !== 'epic' && c.rarity !== 'legendary') return c.color;
  const stops = c.gradient ?? [shade(c.color, 45), c.color, shade(c.color, -25)];
  defs.push(`<linearGradient id="body-${c.id}" x1="0" y1="0" x2=".6" y2="1">${stops.map((s, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${s}"/>`).join('')}</linearGradient>`);
  return `url(#body-${c.id})`;
}

// Legendary pieces. The Frost Queen: ice-crystal wings and an icicle tiara. The King: cape, jewelled crown, gem.
const ICE = '<linearGradient id="ice" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#7cc8f5"/></linearGradient>';
const CRYSTAL_WINGS = (() => {
  // Three wide ice shards fanning out from the back, top one tallest.
  const side = '<path d="M38 40 L6 0 L16 30 L4 26 L26 62Z"/><path d="M30 60 L-4 50 L8 64 L-2 76 L28 74Z"/><path d="M30 80 L2 98 L30 90Z"/>';
  return `<defs>${ICE}</defs><g fill="url(#ice)" stroke="#3f9fdc" stroke-width="2.5" stroke-linejoin="round"><g transform="translate(6 0)">${side}</g><g transform="translate(114 0) scale(-1 1)">${side}</g></g>`;
})();
const ICE_TIARA = '<path d="M36 26 L40 12 L46 22 L52 4 L58 18 L60 -4 L62 18 L68 4 L74 22 L80 12 L84 26Z" fill="url(#ice)" stroke="#7fc8f5" stroke-width="2" stroke-linejoin="round"/><path d="M57 12 L60 6 L63 12 L60 18Z" fill="#b388ff"/>';
const CAPE = '<path d="M30 42 Q60 30 90 42 L106 112 Q60 122 14 112Z" fill="#d62839"/><path d="M14 112 Q60 122 106 112" stroke="#ffc83d" stroke-width="4" fill="none"/><path d="M30 42 Q60 30 90 42" stroke="#ffc83d" stroke-width="4" fill="none"/>';
const ROYAL_CROWN = '<path d="M36 24 L40 0 L50 12 L60 -4 L70 12 L80 0 L84 24Z" fill="#ffc83d" stroke="#e09a00" stroke-width="2" stroke-linejoin="round"/><rect x="36" y="20" width="48" height="6" rx="3" fill="#e09a00"/><circle cx="60" cy="8" r="4" fill="#e63946"/><circle cx="46" cy="16" r="3" fill="#3a86ff"/><circle cx="74" cy="16" r="3" fill="#2a9d8f"/>';
const GEM = '<path d="M60 80 L68 88 L60 98 L52 88Z" fill="#4cc9f0" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M57 86 L60 83 L63 86" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>';

/** Build a creature from parts. */
export function creatureSvg(c, { angry = false, crown = c.crown } = {}) {
  const dark = shade(c.color, -35);
  const defs = [];
  const fill = bodyFill(c, defs);
  const spots = c.spots
    ? `<circle cx="32" cy="80" r="6" fill="${dark}" opacity=".5"/><circle cx="90" cy="70" r="5" fill="${dark}" opacity=".5"/><circle cx="84" cy="94" r="4" fill="${dark}" opacity=".5"/>`
    : '';
  const crownSvg = c.tiara ? `<defs>${ICE}</defs>${ICE_TIARA}` : c.royal ? ROYAL_CROWN : crown
    ? '<path d="M40 22 L44 2 L54 14 L60 0 L66 14 L76 2 L80 22Z" fill="#ffc83d"/><circle cx="60" cy="10" r="3" fill="#ff5d5d"/>'
    : '';
  // A shine on rare and better: light catching the top of the head.
  const shine = c.rarity && c.rarity !== 'common' ? '<ellipse cx="44" cy="40" rx="11" ry="6" fill="#fff" opacity=".45" transform="rotate(-30 44 40)"/>' : '';
  const aura = auraOf(c);
  const stars = (aura?.stars ?? []).map(([x, y, r], i) => (aura.snow ? snowflake(x, y, r + 1, aura.star, i * 0.3) : star(x, y, r, aura.star, i * 0.3))).join('');
  const eyeY = c.body === 'tall' ? 50 : 56;
  return `<svg class="art creature ${c.rarity ?? ''}" viewBox="0 -6 120 126" role="img" aria-label="${c.name}">
    ${defs.length ? `<defs>${defs.join('')}</defs>` : ''}
    ${auraSvg(c)}
    <ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".08"/>
    ${c.cape ? CAPE : ''}
    ${c.wings === 'crystal' ? CRYSTAL_WINGS : c.wings ? WINGS : ''}
    ${topSvg(c.top, c.color)}
    <ellipse cx="22" cy="82" rx="9" ry="13" fill="${dark}" transform="rotate(25 22 82)"/>
    <ellipse cx="98" cy="82" rx="9" ry="13" fill="${dark}" transform="rotate(-25 98 82)"/>
    <path d="${bodyPath(c.body)}" fill="${fill}"/>
    ${shine}
    <ellipse cx="60" cy="88" rx="24" ry="17" fill="${c.belly}" opacity=".9"/>
    ${spots}
    ${c.gem ? GEM : ''}
    ${c.chest === 'snowflake' ? snowflake(60, 89, 10, '#6ec1f0') : ''}
    <ellipse cx="44" cy="110" rx="10" ry="6" fill="${dark}"/><ellipse cx="76" cy="110" rx="10" ry="6" fill="${dark}"/>
    ${eyesSvg(c.eyes, eyeY, angry, c.lashes)}
    ${mouthSvg(c.mouth, eyeY + 18)}
    <circle cx="30" cy="${eyeY + 14}" r="5" fill="#ff9aa2" opacity=".5"/><circle cx="90" cy="${eyeY + 14}" r="5" fill="#ff9aa2" opacity=".5"/>
    ${crownSvg}
    ${stars}
  </svg>`;
}

/** How likely each kind is to hatch: a common one is 8 times as likely as a legendary one. */
// `chance` is the share of eggs that hatch each rarity (out of 100). Every egg rolls its
// rarity first, so an epic or legendary can turn up at any time, even in the first egg.
export const RARITY = {
  common: { name: 'Common', chance: 50 },
  rare: { name: 'Rare', chance: 28 },
  epic: { name: 'Epic', chance: 15 },
  legendary: { name: 'Legendary', chance: 7 },
};

// Ids are saved in each child's collection, so never rename or remove one.
export const CREATURES = [
  { id: 'bloop', name: 'Bloop', rarity: 'common', body: 'blob', color: '#7fd1ff', belly: '#e3f6ff', eyes: 2, top: 'none', mouth: 'smile', spots: false },
  { id: 'zibzab', name: 'Zibzab', rarity: 'rare', body: 'tall', color: '#b98cff', belly: '#efe4ff', eyes: 3, top: 'antenna', mouth: 'teeth', spots: false },
  { id: 'momo', name: 'Momo', rarity: 'common', body: 'round', color: '#ff9ec4', belly: '#ffe6f0', eyes: 2, top: 'tuft', mouth: 'o', spots: false },
  { id: 'pip', name: 'Pip', rarity: 'common', body: 'pear', color: '#8fe08a', belly: '#e9fbe6', eyes: 2, top: 'leaf', mouth: 'smile', spots: false },
  { id: 'glim', name: 'Glim', rarity: 'rare', body: 'round', color: '#ffd23f', belly: '#fff6cc', eyes: 2, top: 'antenna', mouth: 'tongue', spots: false },
  { id: 'toot', name: 'Toot', rarity: 'common', body: 'tall', color: '#ff8a5b', belly: '#ffe5d8', eyes: 2, top: 'horns', mouth: 'smile', spots: true },
  { id: 'fizz', name: 'Fizz', rarity: 'rare', body: 'blob', color: '#4ad8c7', belly: '#dcfaf6', eyes: 3, top: 'spikes', mouth: 'smile', spots: false },
  { id: 'nubby', name: 'Nubby', rarity: 'common', body: 'pear', color: '#c9a27e', belly: '#f6e8da', eyes: 2, top: 'horns', mouth: 'teeth', spots: false },
  { id: 'wobbo', name: 'Wobbo', rarity: 'common', body: 'blob', color: '#6c8cff', belly: '#e2e8ff', eyes: 2, top: 'spikes', mouth: 'tongue', spots: true },
  { id: 'sprig', name: 'Sprig', rarity: 'common', body: 'tall', color: '#5cc98a', belly: '#e0f7ea', eyes: 2, top: 'leaf', mouth: 'o', spots: false },
  { id: 'dottie', name: 'Dottie', rarity: 'common', body: 'round', color: '#ff6b81', belly: '#ffe3e8', eyes: 2, top: 'none', mouth: 'smile', spots: true },
  { id: 'zoomer', name: 'Zoomer', rarity: 'rare', body: 'pear', color: '#ffb347', belly: '#fff0d9', eyes: 3, top: 'tuft', mouth: 'tongue', spots: false },
  { id: 'puddle', name: 'Puddle', rarity: 'common', body: 'blob', color: '#9fd8e8', belly: '#eefaff', eyes: 2, top: 'ears', mouth: 'o', spots: false },
  { id: 'tumble', name: 'Tumble', rarity: 'common', body: 'round', color: '#c3a6ff', belly: '#f2ebff', eyes: 2, top: 'ears', mouth: 'smile', spots: true },
  { id: 'snork', name: 'Snork', rarity: 'common', body: 'pear', color: '#a8b84a', belly: '#f1f5d8', eyes: 2, top: 'tuft', mouth: 'tongue', spots: true },
  { id: 'bean', name: 'Bean', rarity: 'common', body: 'tall', color: '#b6e35a', belly: '#f3fbdf', eyes: 2, top: 'none', mouth: 'o', spots: false },
  { id: 'skippy', name: 'Skippy', rarity: 'rare', body: 'round', color: '#ff8f70', belly: '#ffe7df', eyes: 3, top: 'ears', mouth: 'teeth', spots: true },
  { id: 'mallow', name: 'Mallow', rarity: 'rare', body: 'blob', color: '#ffc2e2', belly: '#fff0f8', eyes: 2, top: 'tuft', mouth: 'smile', spots: false, wings: true },
  { id: 'zephyr', name: 'Zephyr', rarity: 'epic', body: 'tall', color: '#6fc3ff', belly: '#e6f5ff', eyes: 2, top: 'antenna', mouth: 'o', spots: false, wings: true },
  { id: 'ember', name: 'Ember', rarity: 'epic', body: 'round', color: '#ff5d4a', belly: '#ffe0d6', eyes: 2, top: 'flame', mouth: 'teeth', spots: false },
  { id: 'frost', name: 'Frost', rarity: 'epic', body: 'blob', color: '#bfe9ff', belly: '#ffffff', eyes: 3, top: 'spikes', mouth: 'smile', spots: false, wings: true },
  { id: 'nova', name: 'Nova', rarity: 'epic', body: 'pear', color: '#8a6cff', belly: '#ece6ff', eyes: 3, top: 'unihorn', mouth: 'smile', spots: true },
  // Aurora, the Frost Queen: icy body, crystal wings, icicle tiara, snowflakes instead of gold stars.
  { id: 'aurora', name: 'Aurora', rarity: 'legendary', body: 'round', color: '#9cc9f0', belly: '#f4fbff', eyes: 2, top: 'none', mouth: 'smile', spots: false,
    wings: 'crystal', tiara: true, chest: 'snowflake', lashes: true, gradient: ['#ffffff', '#d6f1ff', '#a8dcff', '#c9b8ff'],
    aura: { glow: '#8fdcff', star: '#5fb8ec', halo: '#bfeaff', snow: true } },
  { id: 'goldie', name: 'King Goldie', rarity: 'legendary', body: 'tall', color: '#f2b62e', belly: '#fff6d6', eyes: 2, top: 'none', mouth: 'smile', spots: false,
    royal: true, cape: true, gem: true, gradient: ['#fff4b0', '#ffd23f', '#e8a200', '#ffd96b'] },
];

export const creature = id => creatureSvg(CREATURES.find(c => c.id === id) || CREATURES[0]);

/** Not hatched yet: the same "?" egg for every creature, so its shape stays a surprise. */
export const mystery = () => `<svg class="art creature unknown" viewBox="0 -6 120 126" role="img" aria-label="Not found yet">
    <path d="M60 4C38 4 22 44 22 72c0 26 17 42 38 42s38-16 38-42C98 44 82 4 60 4z" fill="#e8e3f1"/>
    <text x="60" y="88" text-anchor="middle" font-size="52" font-weight="900" fill="#b4aac8">?</text>
  </svg>`;

/* ---------- Eggs ---------- */

export function eggSvg(cracks, need) {
  const lines = [
    'M36 52 L46 60 L40 68 L50 74',
    'M84 46 L74 56 L82 62 L72 70',
    'M44 92 L54 86 L60 94 L68 86 L78 92',
    'M58 30 L62 40 L56 46',
  ];
  const shown = Math.round((Math.min(cracks, need) / need) * lines.length);
  return `<svg class="art egg" viewBox="0 0 120 130" role="img" aria-label="Mystery egg">
    <ellipse cx="60" cy="122" rx="30" ry="5" fill="#000" opacity=".08"/>
    <path d="M60 8C36 8 20 50 20 78c0 26 18 42 40 42s40-16 40-42C100 50 84 8 60 8z" fill="#fff6e0"/>
    <circle cx="44" cy="44" r="8" fill="#ffb3c7"/><circle cx="78" cy="70" r="11" fill="#9fd8ff"/>
    <circle cx="46" cy="96" r="7" fill="#b7ef9f"/><circle cx="70" cy="28" r="5" fill="#ffd23f"/>
    <ellipse cx="42" cy="34" rx="6" ry="12" fill="#fff" opacity=".7" transform="rotate(20 42 34)"/>
    ${lines.slice(0, shown).map(d => `<path d="${d}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
  </svg>`;
}

/* ---------- Island bosses ---------- */

export const BOSSES = {
  pre_count: { name: 'Count Grumble', color: '#ff7a59', body: 'round', eyes: 3, top: 'horns', mouth: 'teeth' },
  pre_balloon: { name: 'Captain Pop', color: '#ff6fae', body: 'blob', eyes: 2, top: 'spikes', mouth: 'teeth' },
  pre_add: { name: 'Sir Plus', color: '#55c271', body: 'tall', eyes: 2, top: 'horns', mouth: 'teeth' },
  pre_shapes: { name: 'Shapey Sue', color: '#f2b705', body: 'pear', eyes: 2, top: 'spikes', mouth: 'teeth' },
  y5_speed: { name: 'Turbo Tock', color: '#8a6cff', body: 'tall', eyes: 3, top: 'antenna', mouth: 'teeth' },
  y5_rounding: { name: 'Round Rex', color: '#3fa7e0', body: 'round', eyes: 2, top: 'spikes', mouth: 'teeth' },
  y5_fractions: { name: 'Slice Lord', color: '#f08a3c', body: 'blob', eyes: 2, top: 'horns', mouth: 'teeth' },
  y5_money: { name: 'Coin Crusher', color: '#2fb39a', body: 'pear', eyes: 3, top: 'horns', mouth: 'teeth' },
  pre_compare: { name: 'Greedy Gus', color: '#b06fe0', body: 'blob', eyes: 2, top: 'tuft', mouth: 'teeth' },
  pre_coins: { name: 'Sen Snatcher', color: '#e0a83a', body: 'round', eyes: 2, top: 'antenna', mouth: 'teeth' },
  y5_time: { name: 'Tick Tyrant', color: '#d9534f', body: 'tall', eyes: 3, top: 'spikes', mouth: 'teeth' },
  y5_measure: { name: 'Mega Metre', color: '#4caf50', body: 'tall', eyes: 2, top: 'antenna', mouth: 'teeth' },
  pre_feed: { name: 'Grumble Gobbler', color: '#9b6bff', body: 'blob', eyes: 2, top: 'horns', mouth: 'teeth' },
  pre_pattern: { name: 'Loco Loop', color: '#6cc04a', body: 'round', eyes: 2, top: 'antenna', mouth: 'teeth' },
  y5_data: { name: 'Graph Goblin', color: '#5b7cfa', body: 'blob', eyes: 3, top: 'tuft', mouth: 'teeth' },
  y5_coords: { name: 'Captain Grid', color: '#8bbf3a', body: 'pear', eyes: 2, top: 'horns', mouth: 'teeth' },
  y5_number: { name: 'Digit Bandit', color: '#7b5cd6', body: 'round', eyes: 3, top: 'antenna', mouth: 'teeth' },
  y5_polygon: { name: 'Hexa Hulk', color: '#e0892b', body: 'blob', eyes: 2, top: 'horns', mouth: 'teeth' },
  y5_space: { name: 'Block Boss', color: '#c45bd6', body: 'round', eyes: 3, top: 'spikes', mouth: 'teeth' },
  pre_sci_living: { name: 'Rocky Rumble', color: '#7fae5a', body: 'round', eyes: 2, top: 'tuft', mouth: 'teeth' },
  pre_sci_senses: { name: 'Sniffle Snoot', color: '#b57cf0', body: 'pear', eyes: 3, top: 'antenna', mouth: 'teeth' },
  pre_sci_animals: { name: 'Wild Wally', color: '#e3934a', body: 'blob', eyes: 2, top: 'horns', mouth: 'teeth' },
  pre_sci_float: { name: 'Captain Splash', color: '#3fa7e0', body: 'blob', eyes: 2, top: 'spikes', mouth: 'teeth' },
  pre_sci_magnet: { name: 'Magno Max', color: '#e0525e', body: 'tall', eyes: 2, top: 'antenna', mouth: 'teeth' },
  pre_sci_weather: { name: 'Storm Stomper', color: '#6c7fb0', body: 'round', eyes: 3, top: 'spikes', mouth: 'teeth' },
  y5_sci_body: { name: 'Bony Baron', color: '#d9c39a', body: 'tall', eyes: 2, top: 'horns', mouth: 'teeth' },
  y5_sci_survival: { name: 'Jungle Jaws', color: '#5fa043', body: 'pear', eyes: 3, top: 'tuft', mouth: 'teeth' },
  y5_sci_seeds: { name: 'Thorny Thistle', color: '#3fb37a', body: 'round', eyes: 2, top: 'spikes', mouth: 'teeth' },
  y5_sci_circuit: { name: 'Volt Vandal', color: '#f2b705', body: 'blob', eyes: 2, top: 'antenna', mouth: 'teeth' },
  y5_sci_heat: { name: 'Blaze Brute', color: '#f0603c', body: 'tall', eyes: 3, top: 'horns', mouth: 'teeth' },
  y5_sci_matter: { name: 'Drip Dragon', color: '#4fb0e8', body: 'blob', eyes: 2, top: 'spikes', mouth: 'teeth' },
  y5_sci_rust: { name: 'Rusty Rex', color: '#b5622f', body: 'round', eyes: 3, top: 'horns', mouth: 'teeth' },
  y5_sci_space: { name: 'Lunar Lurker', color: '#6d5bd0', body: 'pear', eyes: 3, top: 'antenna', mouth: 'teeth' },
  y5_sci_machine: { name: 'Gear Grinder', color: '#7d8ea0', body: 'tall', eyes: 2, top: 'antenna', mouth: 'teeth' },
};

/* ---------- Boss injuries ---------- */
// Cartoon damage that builds up with each hit: lebam (bruises), plasters, a bump, a black eye,
// sweat, then dizzy eyes and circling stars. `hurt` is 0 to 7 marks; the newest one pops in.
const BRUISE = (x, y, rot = 0) => `<g transform="rotate(${rot} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="9" ry="6.5" fill="#7d55c7" opacity=".55"/><ellipse cx="${x - 1}" cy="${y}" rx="5.5" ry="3.8" fill="#9f7be0" opacity=".75"/><ellipse cx="${x + 3}" cy="${y + 2}" rx="2.5" ry="1.6" fill="#c3d86a" opacity=".6"/></g>`;
const PLASTER = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - 14}" y="${y - 5}" width="28" height="10" rx="5" fill="#ffd9a8"/><rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#f2be86"/>${[-10, 9].map(dx => `<circle cx="${x + dx}" cy="${y - 1.5}" r=".9" fill="#d9a06a"/><circle cx="${x + dx + 1.5}" cy="${y + 1.5}" r=".9" fill="#d9a06a"/>`).join('')}</g>`;
const CROSS_PLASTER = (x, y) => `${PLASTER(x, y, 40)}${PLASTER(x, y, -40)}`;
const BUMP = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#ff8f9e"/><circle cx="${x}" cy="${y + 1}" r="5" fill="#ff6b81"/><ellipse cx="${x - 3}" cy="${y - 4}" rx="2.5" ry="1.5" fill="#fff" opacity=".7"/>`;
const SWEAT = (x, y) => `<path d="M${x} ${y} q-5 8 0 11 q5 -3 0 -11z" fill="#7fd1ff"/><path d="M${x + 9} ${y + 8} q-3.5 6 0 8 q3.5 -2 0 -8z" fill="#7fd1ff"/>`;

export const bossSvg = (skillId, { hurt = 0, fresh = false, dizzy = false, ko = false } = {}) => {
  const b = BOSSES[skillId];
  const eyeY = b.body === 'tall' ? 50 : 56;
  const xs = b.eyes === 3 ? [40, 60, 80] : [46, 74];
  const top = b.body === 'tall' ? 22 : 28;
  const marks = [
    BRUISE(88, eyeY + 18, -15),                                    // lebam on the cheek
    PLASTER(64, top + 6, -18),                                     // plaster on the forehead
    BUMP(38, top + 2),                                             // a bump on the head
    `<circle cx="${xs[0]}" cy="${eyeY}" r="12" fill="none" stroke="#6b45b8" stroke-width="5" opacity=".6"/>`, // black eye
    CROSS_PLASTER(56, 96),                                         // plaster on the tummy
    BRUISE(24, 86, 20),                                            // lebam on the arm
    SWEAT(98, top + 6),                                            // sweating
  ];
  const n = Math.min(hurt, marks.length);
  const shown = marks.slice(0, n).map((m, i) => `<g class="${fresh && i === n - 1 ? 'mark-new' : ''}">${m}</g>`).join('');
  // Dizzy: swirly eyes and little stars going round the head.
  const swirl = (dizzy || ko) ? xs.map(x => `<circle cx="${x}" cy="${eyeY}" r="9.5" fill="#fff"/><path d="M${x} ${eyeY} m-1 0 a1.5 1.5 0 1 1 3 0 a3 3 0 1 1 -6 0 a4.5 4.5 0 1 1 9 0 a6 6 0 1 1 -12 0" stroke="${INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`).join('') : '';
  const stars = (dizzy || ko) ? `<g class="dizzy-stars">${[0, 120, 240].map(a => { const x = 60 + 26 * Math.cos(a * Math.PI / 180), y = top - 10 + 7 * Math.sin(a * Math.PI / 180); return `<path d="M${x} ${y - 5} l1.5 3.5 3.5 .5 -2.6 2.4 .7 3.6 -3.1 -1.8 -3.1 1.8 .7 -3.6 -2.6 -2.4 3.5 -.5z" fill="#ffd23f"/>`; }).join('')}</g>` : '';
  // The crown tips over a little more with each hit, and falls off when the boss is beaten.
  const tilt = Math.min(hurt, 7) * 4;
  const crown = ko
    ? '<g transform="translate(98 100) rotate(80)"><path d="M-20 10 L-16 -10 L-6 2 L0 -12 L6 2 L16 -10 L20 10Z" fill="#ffc83d"/><circle cx="0" cy="-2" r="3" fill="#ff5d5d"/></g>'
    : `<g transform="rotate(${tilt} 70 20) translate(${tilt / 3} 0)"><path d="M40 22 L44 2 L54 14 L60 0 L66 14 L76 2 L80 22Z" fill="#ffc83d"/><circle cx="60" cy="10" r="3" fill="#ff5d5d"/></g>`;
  const svg = creatureSvg({ ...b, id: skillId, belly: shade(b.color, 60), spots: true }, { angry: !ko, crown: false });
  return svg.replace(/<\/svg>\s*$/, `${shown}${swirl}${stars}${crown}</svg>`);
};

/* ---------- Munchy, the monster in Feed the Monster ---------- */
// The mouth and the two kinds of eyes are separate groups, so CSS can chew, smile and blink.
export function munchySvg() {
  return `<svg class="art munchy-svg" viewBox="0 0 200 200" role="img" aria-label="Munchy the monster">
    <ellipse cx="100" cy="190" rx="62" ry="7" fill="#000" opacity=".08"/>
    <path d="M58 42 L50 12 L74 32Z M142 42 L150 12 L126 32Z" fill="#fff3d6"/>
    <ellipse cx="70" cy="184" rx="20" ry="9" fill="#3f9e63"/><ellipse cx="130" cy="184" rx="20" ry="9" fill="#3f9e63"/>
    <ellipse cx="24" cy="120" rx="13" ry="22" fill="#3f9e63" transform="rotate(25 24 120)"/>
    <ellipse cx="176" cy="120" rx="13" ry="22" fill="#3f9e63" transform="rotate(-25 176 120)"/>
    <circle cx="100" cy="108" r="78" fill="#5cc982"/>
    <circle cx="44" cy="132" r="7" fill="#3f9e63" opacity=".5"/><circle cx="160" cy="92" r="6" fill="#3f9e63" opacity=".5"/>
    <g class="eyes-open">
      <circle cx="72" cy="64" r="17" fill="#fff"/><circle cx="128" cy="64" r="17" fill="#fff"/>
      <circle cx="74" cy="70" r="8" fill="#2d2a32"/><circle cx="126" cy="70" r="8" fill="#2d2a32"/>
      <circle cx="77" cy="67" r="3" fill="#fff"/><circle cx="129" cy="67" r="3" fill="#fff"/>
    </g>
    <g class="eyes-happy">
      <path d="M58 68 Q72 52 86 68 M114 68 Q128 52 142 68" stroke="#2d2a32" stroke-width="6" fill="none" stroke-linecap="round"/>
    </g>
    <circle cx="48" cy="96" r="9" fill="#ff9aa2" opacity=".55"/><circle cx="152" cy="96" r="9" fill="#ff9aa2" opacity=".55"/>
    <g class="mouth">
      <ellipse cx="100" cy="122" rx="48" ry="34" fill="#7a1f3d"/>
      <path d="M62 102 L72 116 L82 100 L92 115 L100 98 L108 115 L118 100 L128 116 L138 102 Q100 88 62 102Z" fill="#fff"/>
      <ellipse cx="100" cy="142" rx="24" ry="11" fill="#ff7a9c"/>
    </g>
    <path class="mouth-shut" d="M62 120 Q100 146 138 120" stroke="#2d2a32" stroke-width="6" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- Hatching egg ---------- */
// Drawn as two halves split along a zigzag, so the top can fly off when it opens.
// stage 0 to 3: more cracks with each tap. Light (CSS --glow) shines through the cracks.
const EGG_SHAPE = `<path d="M60 8C36 8 20 50 20 78c0 26 18 42 40 42s40-16 40-42C100 50 84 8 60 8z" fill="#fff6e0"/>
  <circle cx="44" cy="44" r="8" fill="#ffb3c7"/><circle cx="78" cy="88" r="11" fill="#9fd8ff"/>
  <circle cx="46" cy="100" r="7" fill="#b7ef9f"/><circle cx="72" cy="30" r="5" fill="#ffd23f"/>
  <ellipse cx="42" cy="34" rx="6" ry="12" fill="#fff" opacity=".7" transform="rotate(20 42 34)"/>`;
const ZIG = [[16, 72], [30, 64], [40, 74], [50, 64], [60, 74], [70, 64], [80, 74], [90, 64], [104, 72]];

export function hatchEggSvg(stage) {
  const zz = ZIG.map(p => p.join(',')).join(' ');
  const zzBack = [...ZIG].reverse().map(p => p.join(',')).join(' ');
  const cracks = [
    stage >= 1 ? 'M58 30 L62 40 L56 48 L62 56' : '',
    stage >= 2 ? 'M34 50 L44 58 L38 66' : '',
    stage >= 2 ? 'M86 46 L76 56 L84 62' : '',
    stage >= 3 ? `M${zz.replace(/ /g, ' L')}` : '',
  ].filter(Boolean);
  const lines = cracks.map(d => `<path class="crack-glow" d="${d}" stroke="var(--glow, #fff3a0)" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${d}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<svg class="art egg hatching" viewBox="0 -10 120 140" role="img" aria-label="Mystery egg">
    <defs>
      <clipPath id="eggTop"><polygon points="0,-30 120,-30 120,72 ${zzBack} 0,72"/></clipPath>
      <clipPath id="eggBottom"><polygon points="0,72 ${zz} 120,72 120,140 0,140"/></clipPath>
    </defs>
    <ellipse cx="60" cy="122" rx="30" ry="5" fill="#000" opacity=".08"/>
    <ellipse class="egg-light" cx="60" cy="70" rx="44" ry="50" fill="var(--glow, #fff3a0)"/>
    <g class="egg-bottom" clip-path="url(#eggBottom)">${EGG_SHAPE}${lines}</g>
    <g class="egg-top" clip-path="url(#eggTop)">${EGG_SHAPE}${lines}</g>
  </svg>`;
}
