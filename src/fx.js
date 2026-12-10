// Kiko the cat mascot (with outfits from the closet) and the confetti burst.
const INK = '#2d2a32';

/* ---------- Kiko, drawn from parts ---------- */
// Head centre is (60,62). Fur and face styles change the parts; everything else is drawn on top.

// Fur colours. `pattern` adds patches on the head; dark fur gets light eyes and whiskers.
export const FURS = {
  orange: { body: '#f6a04d', ear: '#ffd1dc', muzzle: '#fff3e0' },
  grey: { body: '#9aa5b1', ear: '#ffd1dc', muzzle: '#eef1f4' },
  white: { body: '#f5f2fa', ear: '#ffc2d1', muzzle: '#ffffff' },
  black: { body: '#3b3742', ear: '#8a6e86', muzzle: '#56505f', dark: true },
  calico: { body: '#fbf6ef', ear: '#ffd1dc', muzzle: '#ffffff', pattern: '<path d="M18 50 Q20 26 46 24 Q50 40 40 54 Q28 60 18 50Z" fill="#f6a04d"/><path d="M74 24 Q100 28 102 52 Q90 46 80 40 Q72 34 74 24Z" fill="#3b3742"/><path d="M84 84 Q98 78 102 70 Q100 90 88 96Z" fill="#f6a04d"/>' },
  tuxedo: { body: '#2f2c36', ear: '#8a6e86', muzzle: '#ffffff', dark: true, pattern: '<path d="M60 40 L52 70 L68 70Z" fill="#ffffff"/>' },
  rainbow: { body: 'url(#kRainbow)', ear: '#fff', muzzle: '#fff7fb', defs: '<linearGradient id="kRainbow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8fab"/><stop offset=".3" stop-color="#ffd23f"/><stop offset=".55" stop-color="#8fe08a"/><stop offset=".8" stop-color="#7fd1ff"/><stop offset="1" stop-color="#b98cff"/></linearGradient>' },
  galaxy: { body: 'url(#kGalaxy)', ear: '#c9b8ff', muzzle: '#4b3f8f', dark: true, defs: '<radialGradient id="kGalaxy" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#7b5cff"/><stop offset=".6" stop-color="#3a2a85"/><stop offset="1" stop-color="#1d1640"/></radialGradient>', pattern: [[30, 44], [44, 34], [82, 36], [92, 56], [26, 66], [70, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('') + '<path d="M86 46 l1.5 3.5 3.5 .5 -2.6 2.4 .7 3.6 -3.1 -1.8 -3.1 1.8 .7 -3.6 -2.6 -2.4 3.5 -.5z" fill="#ffd23f"/>' },
};

const INK_LIGHT = '#fff3d6';
const defaultEyes = dark => dark
  ? `<ellipse cx="44" cy="56" rx="6.5" ry="8.5" fill="#d9f55a"/><ellipse cx="76" cy="56" rx="6.5" ry="8.5" fill="#d9f55a"/>
     <ellipse cx="44" cy="57" rx="2.6" ry="6.5" fill="${INK}"/><ellipse cx="76" cy="57" rx="2.6" ry="6.5" fill="${INK}"/>`
  : `<ellipse cx="44" cy="56" rx="6" ry="8" fill="${INK}"/><ellipse cx="76" cy="56" rx="6" ry="8" fill="${INK}"/>
     <circle cx="46" cy="53" r="2" fill="#fff"/><circle cx="78" cy="53" r="2" fill="#fff"/>`;

function catSvg(fur, face) {
  const line = fur.dark ? INK_LIGHT : INK;
  const eyes = face?.eyes ? face.eyes(fur) : defaultEyes(fur.dark);
  const blush = face?.noBlush ? '' : '<circle cx="34" cy="70" r="6" fill="#ff9aa2" opacity=".6"/><circle cx="86" cy="70" r="6" fill="#ff9aa2" opacity=".6"/>';
  return `
  <polygon points="22,38 30,8 50,30" fill="${fur.body}"/><polygon points="98,38 90,8 70,30" fill="${fur.body}"/>
  <polygon points="27,32 31,16 43,29" fill="${fur.ear}"/><polygon points="93,32 89,16 77,29" fill="${fur.ear}"/>
  <ellipse cx="60" cy="62" rx="44" ry="40" fill="${fur.body}"/>
  ${fur.pattern || ''}
  <ellipse cx="60" cy="78" rx="26" ry="20" fill="${fur.muzzle}"/>
  <g class="eyes">${eyes}</g>
  <polygon points="56,70 64,70 60,75" fill="#e8607a"/>
  <path d="M60 75 q-6 7 -12 2 M60 75 q6 7 12 2" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  ${blush}
  <path d="M20 66 h-14 M20 72 h-12 M100 66 h14 M100 72 h12" stroke="${line}" stroke-width="2" stroke-linecap="round"/>
  ${face?.svg || ''}`;
}

// Small round paws, used by held items so Kiko looks like it is holding them.
const paw = (x, y, fur) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="${fur.body}"/><path d="M${x - 4} ${y - 4} v3 M${x} ${y - 5} v3 M${x + 4} ${y - 4} v3" stroke="${fur.dark ? INK_LIGHT : INK}" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>`;

const star5 = (x, y, r, fill) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
    return `${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${pts}" fill="${fill}"/>`;
};

// Backgrounds are clipped to the circle behind Kiko.
const scene = inner => `<clipPath id="kBg"><circle cx="60" cy="62" r="64"/></clipPath><g clip-path="url(#kBg)">${inner}</g>`;

/* ---------- Kiko's closet ---------- */
// Each item is drawn in Kiko's own coordinates. Items with price 0 are free and always owned.

export const OUTFITS = [
  // Fur colours
  { id: 'fur_orange', slot: 'fur', name: 'Orange', price: 0, fur: 'orange' },
  { id: 'fur_grey', slot: 'fur', name: 'Grey', price: 20, fur: 'grey' },
  { id: 'fur_white', slot: 'fur', name: 'Snowy white', price: 20, fur: 'white' },
  { id: 'fur_black', slot: 'fur', name: 'Midnight black', price: 25, fur: 'black' },
  { id: 'fur_calico', slot: 'fur', name: 'Calico', price: 35, fur: 'calico' },
  { id: 'fur_tuxedo', slot: 'fur', name: 'Tuxedo', price: 35, fur: 'tuxedo' },
  { id: 'fur_rainbow', slot: 'fur', name: 'Rainbow', price: 80, fur: 'rainbow' },
  { id: 'fur_galaxy', slot: 'fur', name: 'Galaxy', price: 100, fur: 'galaxy' },
  // Face styles
  { id: 'face_sparkle', slot: 'face', name: 'Sparkly eyes', price: 20, eyes: () => `<ellipse cx="44" cy="56" rx="8" ry="10" fill="${INK}"/><ellipse cx="76" cy="56" rx="8" ry="10" fill="${INK}"/><circle cx="47" cy="52" r="3.2" fill="#fff"/><circle cx="79" cy="52" r="3.2" fill="#fff"/><circle cx="41" cy="60" r="1.6" fill="#fff"/><circle cx="73" cy="60" r="1.6" fill="#fff"/>${star5(52, 44, 3.5, '#ffd23f')}` },
  { id: 'face_sleepy', slot: 'face', name: 'Sleepy eyes', price: 15, eyes: fur => `<path d="M36 57 Q44 62 52 57 M68 57 Q76 62 84 57" stroke="${fur.dark ? INK_LIGHT : INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><text x="92" y="36" font-size="12" font-weight="900" fill="#7b8fd8" font-family="sans-serif">z</text><text x="100" y="26" font-size="9" font-weight="900" fill="#7b8fd8" font-family="sans-serif">z</text>` },
  { id: 'face_hearts', slot: 'face', name: 'Heart cheeks', price: 15, noBlush: true, svg: '<path d="M34 75 l-6 -6 a3.5 3.5 0 0 1 6 -4 a3.5 3.5 0 0 1 6 4z M86 75 l-6 -6 a3.5 3.5 0 0 1 6 -4 a3.5 3.5 0 0 1 6 4z" fill="#ff6b8b"/>' },
  { id: 'face_star', slot: 'face', name: 'Star face paint', price: 15, svg: `${star5(30, 66, 8, '#7b5cff')}${star5(30, 66, 4, '#c9b8ff')}` },
  { id: 'face_freckles', slot: 'face', name: 'Freckles', price: 10, svg: [[30, 64], [36, 68], [30, 72], [84, 64], [90, 68], [84, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#b5651d" opacity=".7"/>`).join('') },
  { id: 'face_stache', slot: 'face', name: 'Moustache', price: 25, svg: `<path d="M60 76 C54 70 42 70 36 78 C44 76 52 80 60 78 C68 80 76 76 84 78 C78 70 66 70 60 76Z" fill="${INK}"/>` },

  // Backgrounds sit behind Kiko
  { id: 'bg_sky', slot: 'bg', name: 'Sky', price: 15, svg: '<circle cx="60" cy="62" r="64" fill="#bfe6ff"/><circle cx="24" cy="30" r="10" fill="#fff"/><circle cx="34" cy="26" r="12" fill="#fff"/><circle cx="96" cy="100" r="9" fill="#fff"/>' },
  { id: 'bg_rainbow', slot: 'bg', name: 'Rainbow', price: 30, svg: '<circle cx="60" cy="62" r="64" fill="#ff8fab"/><circle cx="60" cy="62" r="56" fill="#ffd23f"/><circle cx="60" cy="62" r="48" fill="#8fe08a"/><circle cx="60" cy="62" r="40" fill="#7fd1ff"/>' },
  { id: 'bg_space', slot: 'bg', name: 'Space', price: 40, svg: `<circle cx="60" cy="62" r="64" fill="#2e2a5c"/>${[[18, 30], [100, 24], [26, 100], [96, 96], [60, 0], [8, 64], [112, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join('')}<circle cx="102" cy="36" r="8" fill="#ffd23f"/>` },
  { id: 'bg_sunset', slot: 'bg', name: 'Sunset', price: 25, svg: '<circle cx="60" cy="62" r="64" fill="#ffb38a"/><path d="M-4 70 A64 64 0 0 0 124 70Z" fill="#ff7a8a"/>' },
  // Hats
  { id: 'hat_party', slot: 'hat', name: 'Party hat', price: 15, svg: '<polygon points="60,-24 42,22 78,22" fill="#7fd1ff"/><path d="M52 2 L68 6 M48 12 L72 16" stroke="#ff8fab" stroke-width="5"/><circle cx="60" cy="-24" r="7" fill="#ffd23f"/>' },
  { id: 'hat_crown', slot: 'hat', name: 'Crown', price: 40, svg: '<path d="M36 24 L38 -6 L50 10 L60 -12 L70 10 L82 -6 L84 24Z" fill="#ffc83d"/><rect x="36" y="18" width="48" height="8" rx="3" fill="#e9a400"/><circle cx="60" cy="8" r="4" fill="#ff5d5d"/><circle cx="46" cy="12" r="3" fill="#4d96ff"/><circle cx="74" cy="12" r="3" fill="#6bcb77"/>' },
  { id: 'hat_cap', slot: 'hat', name: 'Cap', price: 20, svg: '<path d="M32 26 C32 0 88 0 88 26Z" fill="#ff5d5d"/><path d="M82 24 C96 22 110 24 112 28 L84 30Z" fill="#d94444"/><circle cx="60" cy="4" r="4" fill="#fff"/>' },
  { id: 'hat_wizard', slot: 'hat', name: 'Wizard hat', price: 35, svg: '<path d="M60 -28 C70 -10 80 6 88 24 L32 24 C40 6 50 -10 60 -28Z" fill="#7b5cff"/><rect x="26" y="18" width="68" height="8" rx="4" fill="#5a3fd6"/><path d="M56 -2 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0z" fill="#ffd23f"/><circle cx="70" cy="10" r="2.5" fill="#ffd23f"/>' },
  { id: 'hat_bow', slot: 'hat', name: 'Bow', price: 15, svg: '<path d="M84 22 L70 12 L72 32Z M84 22 L98 12 L96 32Z" fill="#ff6fae"/><circle cx="84" cy="22" r="5" fill="#e0408a"/>' },
  // Glasses
  { id: 'gl_round', slot: 'glasses', name: 'Round glasses', price: 15, svg: `<circle cx="44" cy="56" r="12" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="3"/><circle cx="76" cy="56" r="12" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="3"/><path d="M56 56 Q60 52 64 56" stroke="${INK}" stroke-width="3" fill="none"/>` },
  { id: 'gl_sun', slot: 'glasses', name: 'Sunglasses', price: 25, svg: `<path d="M28 48 H58 V58 Q58 68 46 68 H40 Q28 68 28 58Z M62 48 H92 V58 Q92 68 80 68 H74 Q62 68 62 58Z" fill="${INK}"/><path d="M58 52 H62" stroke="${INK}" stroke-width="3"/><path d="M33 52 L40 52" stroke="#fff" stroke-width="2.5" opacity=".6" stroke-linecap="round"/>` },
  { id: 'gl_star', slot: 'glasses', name: 'Star glasses', price: 30, svg: [44, 76].map(x => `<path d="M${x} 42 l4 9 10 1 -7.5 6.5 2.5 10 -9 -5.5 -9 5.5 2.5 -10 -7.5 -6.5 10 -1z" fill="#ff6fae" fill-opacity=".85" stroke="#e0408a" stroke-width="2" stroke-linejoin="round"/>`).join('') + '<path d="M54 56 H66" stroke="#e0408a" stroke-width="3"/>' },
  // Neck
  { id: 'nk_bowtie', slot: 'neck', name: 'Bow tie', price: 15, svg: '<path d="M60 104 L44 96 L44 112Z M60 104 L76 96 L76 112Z" fill="#ff5d5d"/><circle cx="60" cy="104" r="5" fill="#d94444"/>' },
  { id: 'nk_scarf', slot: 'neck', name: 'Scarf', price: 20, svg: '<path d="M28 94 Q60 112 92 94 L94 104 Q60 122 26 104Z" fill="#4d96ff"/><path d="M74 108 L80 128 L90 126 L84 106Z" fill="#3a7be0"/><path d="M36 100 L40 108 M50 104 L52 112 M66 104 L66 112" stroke="#fff" stroke-width="3" opacity=".6"/>' },
  { id: 'nk_medal', slot: 'neck', name: 'Gold medal', price: 35, svg: '<path d="M46 96 L56 116 M74 96 L64 116" stroke="#4d96ff" stroke-width="6"/><circle cx="60" cy="118" r="9" fill="#ffc83d"/><path d="M60 113 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6 -1.9 -3.6 1.9 .7 -4 -2.9 -2.8 4 -.6z" fill="#e9a400"/>' },
  // More hats
  { id: 'hat_chef', slot: 'hat', name: 'Chef hat', price: 25, svg: '<circle cx="46" cy="4" r="13" fill="#fff"/><circle cx="74" cy="4" r="13" fill="#fff"/><circle cx="60" cy="-4" r="15" fill="#fff"/><rect x="38" y="6" width="44" height="18" rx="4" fill="#fff"/><rect x="38" y="18" width="44" height="7" rx="3" fill="#e9e4f3"/>' },
  { id: 'hat_astro', slot: 'hat', name: 'Space helmet', price: 45, svg: '<circle cx="60" cy="60" r="56" fill="#bfe6ff" fill-opacity=".22" stroke="#e3e8ef" stroke-width="6"/><path d="M26 34 Q38 14 62 10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/><rect x="34" y="108" width="52" height="12" rx="6" fill="#cfd6e0"/><circle cx="46" cy="114" r="3" fill="#ff5d5d"/><circle cx="58" cy="114" r="3" fill="#4d96ff"/>' },
  { id: 'hat_flowers', slot: 'hat', name: 'Flower crown', price: 20, svg: `<path d="M24 32 Q60 12 96 32" stroke="#4fb35f" stroke-width="4" fill="none"/>${[[28, 30, '#ff8fab'], [42, 22, '#ffd23f'], [60, 18, '#ff6b81'], [78, 22, '#b98cff'], [92, 30, '#7fd1ff']].map(([x, y, c]) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 5 * Math.sin(a * Math.PI / 180)).toFixed(1)}" cy="${(y - 5 * Math.cos(a * Math.PI / 180)).toFixed(1)}" r="4" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="3" fill="#fff6cc"/>`).join('')}` },
  { id: 'hat_cowboy', slot: 'hat', name: 'Cowboy hat', price: 30, svg: '<ellipse cx="60" cy="24" rx="54" ry="10" fill="#a0703f"/><path d="M36 24 C34 4 44 -4 52 2 Q60 6 68 2 C76 -4 86 4 84 24Z" fill="#b98352"/><rect x="36" y="16" width="48" height="6" fill="#6b4226"/>' },
  { id: 'hat_pirate', slot: 'hat', name: 'Pirate hat', price: 35, svg: `<path d="M18 26 Q60 -24 102 26 Q60 12 18 26Z" fill="${INK}"/><path d="M22 25 Q60 13 98 25" stroke="#ffc83d" stroke-width="3" fill="none"/><circle cx="60" cy="6" r="6" fill="#fff"/><circle cx="58" cy="5" r="1.3" fill="${INK}"/><circle cx="62" cy="5" r="1.3" fill="${INK}"/><path d="M52 14 L68 20 M68 14 L52 20" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` },
  { id: 'hat_songkok', slot: 'hat', name: 'Songkok', price: 25, svg: '<path d="M36 26 L38 0 Q60 -6 82 0 L84 26 Q60 20 36 26Z" fill="#2b2930"/><path d="M38 0 Q60 -6 82 0 Q60 4 38 0Z" fill="#45414d"/><path d="M42 6 L42 22" stroke="#fff" stroke-width="2" opacity=".15"/>' },
  // Held items (with paws)
  { id: 'held_lolly', slot: 'held', name: 'Lollipop', price: 15, draw: fur => `<path d="M96 116 L110 84" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="112" cy="78" r="13" fill="#ff8fab"/><path d="M112 78 m-8 0 a8 8 0 0 1 16 0 a5 5 0 0 1 -10 0 a2.5 2.5 0 0 1 5 0" stroke="#fff" stroke-width="2.5" fill="none"/>${paw(96, 114, fur)}` },
  { id: 'held_wand', slot: 'held', name: 'Magic wand', price: 30, draw: fur => `<path d="M94 118 L114 80" stroke="#5a3fd6" stroke-width="5" stroke-linecap="round"/>${star5(116, 74, 12, '#ffd23f')}<circle cx="104" cy="66" r="2" fill="#ffd23f"/><circle cx="126" cy="86" r="1.6" fill="#ffd23f"/>${paw(95, 115, fur)}` },
  { id: 'held_balloon', slot: 'held', name: 'Balloon', price: 15, draw: fur => `<path d="M100 114 Q108 80 112 52" stroke="#8f86aa" stroke-width="1.5" fill="none"/><ellipse cx="114" cy="36" rx="14" ry="17" fill="#ff5d5d"/><path d="M110 52 l4 4 4 -4z" fill="#ff5d5d"/><ellipse cx="109" cy="30" rx="3" ry="5" fill="#fff" opacity=".5"/>${paw(98, 114, fur)}` },
  { id: 'held_book', slot: 'held', name: 'Story book', price: 20, draw: fur => `<path d="M36 102 L60 106 L84 102 L84 124 L60 128 L36 124Z" fill="#4d96ff"/><path d="M60 106 V128" stroke="#2f6fd6" stroke-width="2"/><path d="M42 108 L56 110 M42 113 L56 115 M64 110 L78 108 M64 115 L78 113" stroke="#fff" stroke-width="1.6" opacity=".8"/>${paw(36, 112, fur)}${paw(84, 112, fur)}` },
  { id: 'held_icecream', slot: 'held', name: 'Ice cream', price: 20, draw: fur => `<path d="M100 116 L92 88 L112 88Z" fill="#e0a96d"/><path d="M94 94 L110 94 M96 100 L108 100" stroke="#c8894a" stroke-width="1.5"/><circle cx="102" cy="82" r="11" fill="#ff9ec4"/><circle cx="96" cy="76" r="7" fill="#fff6cc"/><circle cx="104" cy="74" r="2" fill="#ff5d5d"/>${paw(100, 114, fur)}` },
  // More backgrounds
  { id: 'bg_beach', slot: 'bg', name: 'Beach', price: 25, svg: scene('<rect x="-10" y="-10" width="140" height="80" fill="#9fe3ff"/><rect x="-10" y="70" width="140" height="22" fill="#4dbbe8"/><path d="M-10 74 q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/><rect x="-10" y="92" width="140" height="40" fill="#ffe0a3"/><circle cx="100" cy="22" r="10" fill="#ffd23f"/>') },
  { id: 'bg_sea', slot: 'bg', name: 'Under the sea', price: 30, svg: scene(`<rect x="-10" y="-10" width="140" height="150" fill="#2f8fd8"/><rect x="-10" y="70" width="140" height="70" fill="#1f6fb8"/><path d="M10 130 Q4 110 12 96 Q20 84 12 70 M108 130 Q116 112 106 98 Q98 86 108 72" stroke="#4fb35f" stroke-width="6" fill="none" stroke-linecap="round"/>${[[24, 40, 4], [30, 26, 2.5], [96, 34, 3.5], [104, 18, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#bfe6ff" stroke-width="1.5"/>`).join('')}`) },
  { id: 'bg_jungle', slot: 'bg', name: 'Jungle', price: 25, svg: scene(`<rect x="-10" y="-10" width="140" height="150" fill="#8fd98a"/>${[[0, 20, 30], [110, 30, -30], [-4, 96, 20], [116, 100, -20], [30, -6, 70], [90, -4, 110]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="26" ry="10" fill="#3f9e63" transform="rotate(${r} ${x} ${y})"/>`).join('')}`) },
  { id: 'bg_city', slot: 'bg', name: 'City at night', price: 35, svg: scene(`<rect x="-10" y="-10" width="140" height="150" fill="#1f2a5c"/><circle cx="96" cy="18" r="9" fill="#fff6cc"/>${[[-6, 70, 20, 62], [14, 52, 18, 80], [32, 80, 16, 52], [70, 60, 18, 72], [88, 44, 16, 88], [104, 74, 20, 58]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2e3b7a"/>` + Array.from({ length: Math.floor(h / 12) }, (_, i) => `<rect x="${x + 4}" y="${y + 6 + i * 12}" width="4" height="5" fill="#ffd23f" opacity=".8"/><rect x="${x + w - 8}" y="${y + 6 + i * 12}" width="4" height="5" fill="#ffd23f" opacity=".5"/>`).join('')).join('')}`) },
  { id: 'bg_kampung', slot: 'bg', name: 'Kampung sunset', price: 35, svg: scene('<rect x="-10" y="-10" width="140" height="80" fill="#ffb38a"/><rect x="-10" y="30" width="140" height="50" fill="#ff8a7a"/><circle cx="60" cy="76" r="18" fill="#ffd23f"/><rect x="-10" y="84" width="140" height="50" fill="#5a3b4f"/><path d="M84 84 V66 M84 66 L74 74 M84 66 L96 72 M84 66 L78 62 M84 66 L92 60" stroke="#3b2638" stroke-width="3" stroke-linecap="round"/><path d="M6 84 L6 70 L2 70 L16 58 L30 70 L26 70 L26 84Z" fill="#3b2638"/><path d="M8 84 v8 M24 84 v8" stroke="#3b2638" stroke-width="2"/>') },
  { id: 'bg_party', slot: 'bg', name: 'Party', price: 25, svg: scene(`<rect x="-10" y="-10" width="140" height="150" fill="#ffd6e6"/><path d="M-4 10 Q60 34 124 10" stroke="#8f86aa" stroke-width="1.5" fill="none"/>${[6, 22, 38, 54, 70, 86, 102].map((x, i) => `<polygon points="${x},${12 + Math.sin(i) * 4 + i * 0.5} ${x + 12},${14 + i * 0.6} ${x + 6},${26 + i * 0.5}" fill="${['#ff6b81', '#ffd23f', '#4d96ff', '#6bcb77'][i % 4]}"/>`).join('')}${[[14, 60, '#4d96ff'], [104, 54, '#ffd23f'], [20, 100, '#6bcb77'], [100, 104, '#ff6b81'], [6, 80, '#b98cff']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="5" height="8" rx="1" fill="${c}" transform="rotate(25 ${x} ${y})"/>`).join('')}`) },
  // Sparkle effects (animated in styles.css)
  { id: 'fx_hearts', slot: 'effect', name: 'Floating hearts', price: 30, svg: [[6, 90, 0], [112, 80, 0.8], [0, 40, 1.6], [116, 30, 2.4]].map(([x, y, d]) => `<path class="fx-float" style="animation-delay:${d}s" d="M${x} ${y + 6} l-7 -7 a4 4 0 0 1 7 -5 a4 4 0 0 1 7 5z" fill="#ff6b8b"/>`).join('') },
  { id: 'fx_stars', slot: 'effect', name: 'Twinkle stars', price: 30, svg: [[4, 20, 0], [114, 14, 0.5], [118, 70, 1], [0, 76, 1.5], [60, -24, 0.8]].map(([x, y, d]) => `<g class="fx-twinkle" style="animation-delay:${d}s">${star5(x, y, 7, '#ffd23f')}</g>`).join('') },
  { id: 'fx_bubbles', slot: 'effect', name: 'Bubbles', price: 25, svg: [[2, 100, 5, 0], [116, 96, 4, 1], [10, 60, 3, 2], [110, 50, 6, 0.5], [-4, 20, 4, 1.5]].map(([x, y, r, d]) => `<circle class="fx-float" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="${r}" fill="#bfe6ff" fill-opacity=".4" stroke="#7fd1ff" stroke-width="1.5"/>`).join('') },
  { id: 'fx_sparkles', slot: 'effect', name: 'Sparkles', price: 35, svg: [[0, 30, 0], [118, 36, 0.6], [112, 96, 1.2], [4, 98, 1.8], [96, -10, 0.9], [22, -14, 1.5]].map(([x, y, d]) => `<path class="fx-twinkle" style="animation-delay:${d}s" d="M${x} ${y - 8} Q${x + 1.5} ${y - 1.5} ${x + 8} ${y} Q${x + 1.5} ${y + 1.5} ${x} ${y + 8} Q${x - 1.5} ${y + 1.5} ${x - 8} ${y} Q${x - 1.5} ${y - 1.5} ${x} ${y - 8}Z" fill="#c9b8ff"/>`).join('') },
];

export const SLOTS = [
  { id: 'fur', name: 'Fur' },
  { id: 'face', name: 'Face' },
  { id: 'hat', name: 'Hats' },
  { id: 'glasses', name: 'Glasses' },
  { id: 'neck', name: 'Neck' },
  { id: 'held', name: 'Hold' },
  { id: 'bg', name: 'Backgrounds' },
  { id: 'effect', name: 'Effects' },
  { id: 'sidekick', name: 'Sidekick' },
];

let currentOutfit = {};
/** Set what Kiko is wearing for the active player. */
export const setOutfit = o => { currentOutfit = o || {}; };

const find = id => OUTFITS.find(x => x.id === id);
const part = id => find(id)?.svg || '';
let sidekickArt = () => '';
/** creatures.js is imported by main; it hands over its drawing function here to avoid an import loop. */
export const setSidekickArt = fn => { sidekickArt = fn; };

/** Kiko with an outfit: background, sidekick, Kiko, then neck, glasses, hat, held item and effects. */
export const kikoSvg = (outfit = currentOutfit) => {
  const fur = FURS[find(outfit.fur)?.fur] || FURS.orange;
  const face = find(outfit.face);
  const held = find(outfit.held);
  const side = outfit.sidekick ? sidekickArt(outfit.sidekick) : '';
  return `<svg viewBox="-14 -34 148 170" aria-hidden="true"><defs>${fur.defs || ''}</defs>${part(outfit.bg)}${side}${catSvg(fur, face)}${part(outfit.neck)}${part(outfit.glasses)}${part(outfit.hat)}${held ? held.draw(fur) : ''}${part(outfit.effect)}</svg>`;
};

export const mascot = (text, cls = '') =>
  `<div class="mascot ${cls}"><div class="kiko">${kikoSvg()}</div><div class="bubble" aria-live="polite">${text}</div></div>`;

export function mascotSay(text, mood) {
  const m = document.querySelector('.mascot');
  if (!m) return;
  m.querySelector('.bubble').innerHTML = text;
  const k = m.querySelector('.kiko');
  k.classList.remove('happy', 'oops', 'dance');
  void k.offsetWidth; // restart the animation
  if (mood) k.classList.add(mood);
}

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function confetti() {
  if (reduced()) return;
  const c = document.createElement('canvas');
  c.className = 'confetti';
  c.width = innerWidth;
  c.height = innerHeight;
  document.body.appendChild(c);
  const g = c.getContext('2d');
  const cols = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f1c'];
  const ps = Array.from({ length: 150 }, () => ({
    x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5,
    vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4,
    r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
    w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
    col: cols[Math.floor(Math.random() * cols.length)],
  }));
  const start = performance.now();
  (function frame(t) {
    g.clearRect(0, 0, c.width, c.height);
    for (const p of ps) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r);
      g.fillStyle = p.col; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.restore();
    }
    if (t - start < 3200 && c.isConnected) requestAnimationFrame(frame); else c.remove();
  })(start);
}
