// Drawings for the Standard 5 science islands. Each returns an inline SVG.
const INK = '#2d2a32';
const BONE = '#f4ead9', BONE_LINE = '#c9b48f', HOT = '#ff9f40', HOT_LINE = '#e06a00';

/* ---------- Skeleton (front view) ---------- */
// Each bone is drawn by one entry; `hi` picks the bone to colour orange.
const both = (d, mirror = true) => (mirror ? [d, `<g transform="translate(120 0) scale(-1 1)">${d}</g>`] : [d]);
const BONES = {
  skull: () => [`<ellipse cx="60" cy="22" rx="15" ry="17"/><ellipse cx="54" cy="22" rx="4" ry="4.5" fill="${INK}" stroke="none"/><ellipse cx="66" cy="22" rx="4" ry="4.5" fill="${INK}" stroke="none"/><path d="M58 30 l2 -4 2 4z" fill="${INK}" stroke="none"/><path d="M50 34 Q60 44 70 34 V38 Q60 46 50 38Z"/>`],
  collarbone: () => both(`<path d="M42 55 Q50 51 58 53" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  ribs: () => [[62, 16], [69, 17], [76, 17], [83, 16], [90, 13], [96, 10]].map(([y, w]) => `<path d="M60 ${y} q-${w} 2 -${w - 2} ${w * 0.5} M60 ${y} q${w} 2 ${w - 2} ${w * 0.5}" stroke-width="3" fill="none"/>`),
  backbone: () => Array.from({ length: 12 }, (_, k) => `<rect x="56.5" y="${44 + k * 6.6}" width="7" height="5.2" rx="1.6"/>`),
  hip: () => [`<path d="M44 124 C40 112 52 114 58 120 H62 C68 114 80 112 76 124 C74 134 66 140 60 140 C54 140 46 134 44 124Z"/><circle cx="54" cy="128" r="3" fill="${INK}" stroke="none" opacity=".35"/><circle cx="66" cy="128" r="3" fill="${INK}" stroke="none" opacity=".35"/>`],
  upperarm: () => both(`<path d="M40 60 L32 98" stroke-width="5.5" stroke-linecap="round"/>`),
  lowerarm: () => both(`<path d="M31 103 L26 138 M34 103 L30 138" stroke-width="3" stroke-linecap="round"/>`),
  hand: () => both(`<path d="M27 141 l-4 12 M28 141 l-1 13 M29 141 l2 12 M30 141 l4 10" stroke-width="2.4" stroke-linecap="round"/>`),
  thigh: () => both(`<path d="M50 141 L46 183" stroke-width="7" stroke-linecap="round"/>`),
  kneecap: () => both(`<circle cx="46" cy="188" r="4"/>`),
  shin: () => both(`<path d="M45 193 L43 221 M49 193 L47 220" stroke-width="3.5" stroke-linecap="round"/>`),
  foot: () => both(`<path d="M44 224 L34 228 H48 Z" stroke-width="2" stroke-linejoin="round"/>`),
};
export const JOINTS = { neck: [60, 42], shoulder: [40, 58], elbow: [32, 100], wrist: [28, 140], hip: [51, 138], knee: [46, 188], ankle: [44, 222] };

export function skeleton({ hi = null, joint = null } = {}) {
  const body = Object.entries(BONES).map(([name, parts]) => {
    const on = name === hi;
    return `<g fill="${on ? HOT : BONE}" stroke="${on ? HOT_LINE : BONE_LINE}" stroke-width="2"${on ? ' class="hi-bone"' : ''}>${parts().join('')}</g>`;
  }).join('');
  const ring = joint ? `<circle cx="${JOINTS[joint][0]}" cy="${JOINTS[joint][1]}" r="8" fill="none" stroke="#ff3d6e" stroke-width="3" class="joint-ring"/>` : '';
  return `<svg class="skeleton" viewBox="0 -2 120 234" role="img" aria-label="A human skeleton${hi ? ' with one bone coloured orange' : ''}${joint ? ' with one joint circled' : ''}">${body}${ring}</svg>`;
}

/* ---------- Electric circuits ---------- */
// Drawn as a loop: cells on the bottom wire, bulbs on top (series) or on rungs (parallel).
const bulbSvg = (x, y, { lit = false, glow = 1, removed = false } = {}) => removed
  ? `<g><rect x="${x - 7}" y="${y + 6}" width="14" height="8" rx="2" fill="#9aa3ad"/><text x="${x}" y="${y}" text-anchor="middle" font-size="9" font-weight="800" fill="#c0392b">gone</text></g>`
  : `<g>${lit ? `<circle cx="${x}" cy="${y - 2}" r="${10 + glow * 5}" fill="#ffe066" opacity="${0.25 + glow * 0.2}"/>` : ''}
    <circle cx="${x}" cy="${y - 2}" r="9" fill="${lit ? '#fff3a3' : '#eef1f4'}" stroke="#7d8792" stroke-width="2"/>
    <path d="M${x - 4} ${y} q4 -7 8 0" stroke="${lit ? '#e0a400' : '#9aa3ad'}" stroke-width="1.6" fill="none"/>
    <rect x="${x - 5}" y="${y + 6}" width="10" height="7" rx="1.5" fill="#9aa3ad"/></g>`;
const cellSvg = (x, y) => `<g><rect x="${x - 14}" y="${y - 7}" width="28" height="14" rx="3" fill="#4d96ff"/><rect x="${x + 14}" y="${y - 3}" width="4" height="6" fill="#4d96ff"/><rect x="${x - 14}" y="${y - 7}" width="9" height="14" rx="3" fill="#2d3a4a"/><text x="${x + 4}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">+</text></g>`;
const switchSvg = (x, y, open) => `<g><circle cx="${x - 10}" cy="${y}" r="3" fill="${INK}"/><circle cx="${x + 10}" cy="${y}" r="3" fill="${INK}"/><path d="M${x - 10} ${y} L${x + 10} ${open ? y - 12 : y}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`;

/**
 * kind: 'series' | 'parallel'. bulbs: how many. cells: how many dry cells in a row.
 * gap: the wire is broken. open: the switch is open. removed: index of a missing bulb. lit: show which bulbs glow.
 */
export function circuit({ kind = 'series', bulbs = 1, cells = 1, gap = false, open = null, removed = -1, lit = false, label = '' } = {}) {
  const W = 220, top = 40, bot = 130, L = 20, R = W - 20;
  const wire = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#d9534f" stroke-width="3" stroke-linecap="round"/>`;
  let s = '';
  // Bottom: the dry cells, and maybe a switch.
  const cx0 = W / 2 - ((cells - 1) * 34) / 2;
  const cellXs = Array.from({ length: cells }, (_, k) => cx0 + k * 34);
  const sw = open === null ? null : { x: R - 30, y: bot };
  s += wire(L, bot, cellXs[0] - 16, bot) + wire(cellXs[cells - 1] + 18, bot, sw ? sw.x - 10 : R, bot);
  for (let k = 0; k < cells - 1; k++) s += wire(cellXs[k] + 18, bot, cellXs[k + 1] - 14, bot);
  if (sw) s += wire(sw.x + 10, bot, R, bot);
  s += wire(L, top, L, bot) + (gap ? wire(R, top, R, 72) + wire(R, 92, R, bot) + `<text x="${R + 2}" y="86" font-size="9" font-weight="800" fill="#c0392b">gap</text>` : wire(R, top, R, bot));
  const works = !gap && !open;
  if (kind === 'series') {
    const xs = Array.from({ length: bulbs }, (_, k) => L + ((k + 1) * (R - L)) / (bulbs + 1));
    let prev = L;
    xs.forEach(x => { s += wire(prev, top, x - 9, top); prev = x + 9; });
    s += wire(prev, top, R, top);
    const on = works && removed < 0 && lit;
    xs.forEach((x, k) => { s += bulbSvg(x, top, { lit: on, glow: cells / bulbs, removed: k === removed }); });
  } else {
    const ys = Array.from({ length: bulbs }, (_, k) => top + k * 26);
    s += wire(L, top, R, top);
    const rungs = ys.slice(1).map(y => wire(L, y, R, y)).join('');
    s += rungs;
    const on = works && lit;
    ys.forEach((y, k) => { s += bulbSvg(W / 2, y, { lit: on && k !== removed, glow: cells, removed: k === removed }); });
  }
  cellXs.forEach(x => { s += cellSvg(x, bot); });
  if (sw) s += switchSvg(sw.x, sw.y, open);
  return `<svg class="circuit" viewBox="0 0 ${W} 150" role="img" aria-label="${label || `${kind} circuit with ${bulbs} bulbs and ${cells} cells`}">${s}</svg>`;
}

/* ---------- Thermometer ---------- */
export function thermometer(temp, { max = 100, step = 10, label = '' } = {}) {
  const y0 = 220, y1 = 30, x = 60;
  const yOf = t => y0 - ((t + 0) / max) * (y0 - y1);
  const ticks = [];
  for (let t = 0; t <= max; t += step / 2) {
    const big = t % step === 0;
    ticks.push(`<line x1="${x + 10}" y1="${yOf(t)}" x2="${x + (big ? 22 : 17)}" y2="${yOf(t)}" stroke="${INK}" stroke-width="${big ? 2 : 1.2}"/>${big ? `<text x="${x + 26}" y="${yOf(t) + 4}" font-size="11" font-weight="700" fill="${INK}">${t}</text>` : ''}`);
  }
  return `<svg class="thermo" viewBox="0 0 120 260" role="img" aria-label="A thermometer${label}">
    <rect x="${x - 8}" y="${y1 - 10}" width="16" height="${y0 - y1 + 20}" rx="8" fill="#fff" stroke="#9aa3ad" stroke-width="2"/>
    <rect x="${x - 3.5}" y="${yOf(temp)}" width="7" height="${y0 - yOf(temp) + 10}" fill="#ff4d4d"/>
    <circle cx="${x}" cy="${y0 + 16}" r="13" fill="#ff4d4d" stroke="#d93636" stroke-width="2"/>
    ${ticks.join('')}<text x="${x + 26}" y="${y1 - 14}" font-size="11" font-weight="800" fill="${INK}">°C</text>
  </svg>`;
}

/* ---------- Moon phases ---------- */
// age 0 to 1 around the month: 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter (as seen in Malaysia, lit side on the right when waxing).
export function moon(age, size = 90) {
  const r = 40, c = 50;
  const lit = '#fff4b8', dark = '#3b3f58';
  const k = Math.cos(age * 2 * Math.PI); // 1 at new moon, -1 at full moon
  const waxing = age < 0.5;
  const crescent = k > 0;
  const rx = Math.max(0.01, Math.abs(k) * r);
  // Outer edge of the lit part from top to bottom (right side when waxing, left when waning),
  // then back up along the line between light and shadow (an ellipse).
  const outer = waxing ? 1 : 0;
  const inner = waxing ? (crescent ? 0 : 1) : (crescent ? 1 : 0);
  const d = `M${c} ${c - r} A${r} ${r} 0 0 ${outer} ${c} ${c + r} A${rx} ${r} 0 0 ${inner} ${c} ${c - r}Z`;
  return `<svg class="moon-phase" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
    <circle cx="${c}" cy="${c}" r="${r}" fill="${dark}"/>
    ${age === 0 ? '' : `<path d="${d}" fill="${lit}"/>`}
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="#9aa3d8" stroke-width="2"/>
  </svg>`;
}

/* ---------- Constellations ---------- */
// Star positions are a simple drawing of each pattern, not an exact star map.
export const CONSTELLATIONS = {
  orion: { name: 'Orion (Belantik)', stars: [[30, 14], [74, 18], [44, 52], [52, 50], [60, 48], [32, 88], [76, 86]], lines: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
  scorpius: { name: 'Scorpion (Kala Jengking)', stars: [[78, 10], [82, 22], [74, 30], [64, 38], [56, 50], [50, 62], [44, 74], [34, 82], [22, 80], [16, 70], [22, 62]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]] },
  crux: { name: 'Southern Cross (Pari)', stars: [[50, 10], [50, 88], [24, 46], [74, 40]], lines: [[0, 1], [2, 3]] },
  dipper: { name: 'Big Dipper (Biduk)', stars: [[10, 20], [26, 26], [40, 36], [52, 46], [56, 72], [84, 76], [86, 50]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
};
export function constellation(id) {
  const c = CONSTELLATIONS[id];
  const star = ([x, y], k) => `<circle cx="${x}" cy="${y}" r="${k % 3 === 0 ? 3.6 : 2.8}" fill="#fff6c2"/><circle cx="${x}" cy="${y}" r="7" fill="#fff6c2" opacity=".18"/>`;
  return `<svg class="stars-map" viewBox="0 0 100 100" role="img" aria-label="A star pattern">
    <rect width="100" height="100" rx="10" fill="#1d2140"/>
    ${c.lines.map(([a, b]) => `<line x1="${c.stars[a][0]}" y1="${c.stars[a][1]}" x2="${c.stars[b][0]}" y2="${c.stars[b][1]}" stroke="#7f8cff" stroke-width="1.2" stroke-dasharray="3 2"/>`).join('')}
    ${c.stars.map(star).join('')}
  </svg>`;
}

/* ---------- Rusting test tubes ---------- */
// Each tube: { label, water, oil, dry, rusty }
export function tubes(list) {
  const w = 70;
  return `<svg class="tubes" viewBox="0 0 ${list.length * w} 150" role="img" aria-label="Iron nails in test tubes">
    ${list.map((t, k) => {
      const x = k * w + w / 2;
      return `<g>
        <path d="M${x - 16} 20 V118 a16 16 0 0 0 32 0 V20" fill="#f4f8ff" stroke="#9aa3ad" stroke-width="2"/>
        ${t.water ? `<path d="M${x - 15} ${t.water} V118 a15 15 0 0 0 30 0 V${t.water}Z" fill="#9fd0ff" opacity=".8"/>` : ''}
        ${t.oil ? `<rect x="${x - 15}" y="${t.water - 10}" width="30" height="10" fill="#ffd166" opacity=".9"/>` : ''}
        ${t.dry ? `<g fill="#fff" stroke="#c9c2d6">${[[-7, 122], [0, 126], [7, 122], [-4, 116], [4, 116]].map(([dx, y]) => `<circle cx="${x + dx}" cy="${y}" r="4"/>`).join('')}</g>` : ''}
        ${t.cork ? `<rect x="${x - 18}" y="12" width="36" height="12" rx="3" fill="#c9965a"/>` : ''}
        <g transform="rotate(8 ${x} 70)"><rect x="${x - 2.5}" y="34" width="5" height="${t.dry ? 66 : 76}" fill="${t.rusty ? '#b5562a' : '#8794a1'}"/><rect x="${x - 7}" y="32" width="14" height="4" rx="2" fill="${t.rusty ? '#9a4520' : '#6f7b88'}"/>
        ${t.rusty ? `<circle cx="${x - 1}" cy="70" r="2.5" fill="#d9772f"/><circle cx="${x + 1}" cy="88" r="2" fill="#d9772f"/>` : ''}</g>
        <text x="${x}" y="146" text-anchor="middle" font-size="13" font-weight="900" fill="${INK}">${t.label}</text>
      </g>`;
    }).join('')}
  </svg>`;
}

/* ---------- Food chain ---------- */
export const chainVisual = (names, hide = -1, art = () => '') => `<div class="chain">${names.map((n, k) => `${k ? `<span class="chain-arrow" aria-hidden="true">→</span>` : ''}<span class="chain-link ${k === hide ? 'blank' : ''}">${k === hide ? '<span class="chain-q">?</span>' : `${art(n)}<small>${n}</small>`}</span>`).join('')}</div>`;

/* ---------- Data table ---------- */
export const dataTable = (head, rows) => `<div class="table-wrap sci-table"><table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
