import { icon } from './icons.js';
import { ITEMS } from './art.js';
import { moon as moonPic } from './sci5art.js';

/*
 * Teaching animations. They play in the tip after a mistake and on learning level lesson cards only,
 * never on ordinary questions. The rules, kept here so every animation follows them:
 *  - 2 seconds or less (longer timelines are squeezed to fit)
 *  - tap the animation to jump to the finished picture
 *  - after a child has seen the same kind 3 times it plays twice as fast
 *  - "Show me again" replays it
 *  - Reduce Motion: still plays (it is the lesson) but a little slower, eased, with no spinning
 *  - only movement, size and fading, and only a few pieces moving at once, so cheap tablets stay smooth
 * Each drawing below is written in its finished state; elements with data-a get a timeline
 * { k: keyframes, t: start ms, d: length ms, e: easing } that the player runs with the Web Animations API.
 */

const INK = '#3d4650', RED = '#ff5d5d', BLUE = '#4d96ff', GOOD = '#2fb36d', HI = '#e8384f';
const SEEN_KEY = 'mathbuddy:anim-seen';
const MAX_MS = 2000;
let seen = {};
try { seen = JSON.parse(globalThis.localStorage?.getItem(SEEN_KEY) || '{}') || {}; } catch { seen = {}; }
const calm = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A timeline for one element. */
export const A = (k, t = 0, d = 400, e = 'ease-out') => ` data-a="${JSON.stringify({ k, t, d, e }).replace(/"/g, '&quot;')}"`;
const fadeIn = (t, d = 300) => A([{ opacity: 0 }, { opacity: 1 }], t, d);
const rise = (t, d = 300) => A([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], t, d);
const svg = (w, h, body, label) => `<svg class="anim-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
const txt = (x, y, s, extra = '', size = 14, anchor = 'middle', fill = INK) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="800" fill="${fill}"${extra}>${s}</text>`;
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/* ---------- 1. Counting along, one at a time (or in tens past 20) ---------- */
function count({ groups, from = 0 }) {
  const total = groups.reduce((a, g) => a + g.n, 0);
  if (groups.length === 1 && !groups[0].item && groups[0].n > 20) return countTens(groups[0].n);
  const cols = from + total <= 10 ? 5 : 10, cell = cols === 5 ? 44 : 30;
  const step = Math.min(260, 1700 / total);
  let body = '', row = 0, t = 0;
  const thing = (item, x, y, size, color = RED) => item
    ? `<svg x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" viewBox="0 0 64 64">${ITEMS[item].svg}</svg>`
    : `<circle cx="${x}" cy="${y}" r="${size * 0.36}" fill="${color}"/>`;
  groups.forEach((g, gi) => {
    const start = gi === 0 ? from : 0;
    for (let i = 0; i < start + g.n; i++) {
      const x = 10 + cell / 2 + (i % cols) * cell, y = 8 + cell / 2 + (row + Math.floor(i / cols)) * (cell + 14);
      if (i < start) { body += `<g opacity=".95">${thing(g.item, x, y, cell * 0.8)}</g>`; continue; }
      body += `<g${A([{ opacity: 0.2, transform: 'scale(.8)' }, { opacity: 1, transform: 'scale(1)' }], t, 220)}>${thing(g.item, x, y, cell * 0.8, from ? BLUE : RED)}</g>`;
      body += txt(x, y + cell / 2 + 11, i + 1, rise(t + 60, 200), 12, 'middle', '#7a4fd6');
      t += step;
    }
    row += Math.ceil((start + g.n) / cols);
  });
  const h = 8 + row * (cell + 14) + 6;
  return svg(10 + cols * cell + 10, h, body, `Counting ${total}${from ? ` on from ${from}` : ''}`);
}
function countTens(n) {
  const tens = Math.floor(n / 10), ones = n % 10, r = 7, gap = 18;
  const rows = tens + (ones ? 1 : 0);
  const step = Math.min(240, 1700 / (tens + ones));
  let body = '', t = 0;
  for (let k = 0; k < tens; k++) {
    const y = 14 + k * 22;
    body += `<g${A([{ opacity: 0.2 }, { opacity: 1 }], t, 200)}>${Array.from({ length: 10 }, (_, i) => `<circle cx="${14 + i * gap}" cy="${y}" r="${r}" fill="${RED}"/>`).join('')}</g>`;
    body += txt(200, y + 5, (k + 1) * 10, rise(t + 80, 200), 14, 'start', '#7a4fd6');
    t += step;
  }
  for (let i = 0; i < ones; i++) {
    const y = 14 + tens * 22;
    body += `<circle cx="${14 + i * gap}" cy="${y}" r="${r}" fill="${RED}"${A([{ opacity: 0.2 }, { opacity: 1 }], t, 180)}/>`;
    if (i === ones - 1) body += txt(200, y + 5, n, rise(t + 80, 200), 14, 'start', '#7a4fd6');
    t += step;
  }
  return svg(240, 14 + rows * 22, body, `Counting ${n} in tens`);
}

/* ---------- 2. Adding joins two groups; taking away sends some off ---------- */
function join({ a, b, op = '+' }) {
  const cols = 10, gap = 22, r = 8.5;
  const n = op === '+' ? a + b : a;
  const rows = Math.ceil(n / cols);
  const at = i => [16 + (i % cols) * gap, 16 + Math.floor(i / cols) * gap];
  const dot = (i, c) => { const [x, y] = at(i); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`; };
  let body = '';
  const yTxt = 16 + rows * gap + 14;
  if (op === '+') {
    body += Array.from({ length: a }, (_, i) => dot(i, RED)).join('');
    body += `<g${A([{ transform: 'translateX(60px)', opacity: 0.6 }, { transform: 'translateX(0)', opacity: 1 }], 200, 900, 'ease-in-out')}>${Array.from({ length: b }, (_, i) => dot(a + i, BLUE)).join('')}</g>`;
    body += txt(120, yTxt, `${a} + ${b} = ${a + b}`, rise(1300), 16);
  } else {
    body += Array.from({ length: a - b }, (_, i) => dot(i, RED)).join('');
    const step = Math.min(160, 1100 / b);
    for (let i = 0; i < b; i++) {
      body += `<g${A([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-14px)', opacity: 0 }], 200 + (b - 1 - i) * step, 420)}>${dot(a - b + i, RED)}</g>`;
    }
    body += txt(120, yTxt, `${a} − ${b} = ${a - b}`, rise(200 + b * step + 200), 16);
  }
  return svg(250, yTxt + 8, body, op === '+' ? `${a} and ${b} join to make ${a + b}` : `${a} take away ${b} leaves ${a - b}`);
}

/* ---------- 3. Magnets pull iron and steel ---------- */
function magnet({ pic, sticks }) {
  const mag = `<svg viewBox="0 0 60 60" class="am-magnet" aria-hidden="true"><path d="M14 8 V34 A16 16 0 0 0 46 34 V8 H36 V34 A6 6 0 0 1 24 34 V8Z" fill="${HI}"/><rect x="14" y="8" width="10" height="9" fill="#c9d6e8"/><rect x="36" y="8" width="10" height="9" fill="#c9d6e8"/></svg>`;
  return `<div class="am-row" role="img" aria-label="${sticks ? 'The magnet pulls it close' : 'The magnet does not pull it'}">
    <span class="am-mag"${sticks ? '' : A([{ transform: 'translateX(0)' }, { transform: 'translateX(46px)', offset: 0.5 }, { transform: 'translateX(0)' }], 200, 1200, 'ease-in-out')}>${mag}</span>
    <span class="am-thing"${sticks ? A([{ transform: 'translateX(0)' }, { transform: 'translateX(-74px)' }], 400, 600, 'ease-in') : ''}>${pic}</span>
  </div><p class="am-say ${sticks ? 'yes' : 'no'}"${rise(sticks ? 1100 : 1300)}>${sticks ? 'Pulled! It is iron or steel.' : 'Not pulled. It is not iron or steel.'}</p>`;
}

/* ---------- 4. Rounding on a number line: the rocket goes to the nearer end ---------- */
function round({ lo, hi, n, labels, up }) {
  const X = v => 48 + (204 * (v - lo)) / (hi - lo);
  const xn = X(n), xt = up ? 252 : 48;
  const body = `<line x1="48" y1="80" x2="252" y2="80" stroke="${INK}" stroke-width="3"/>
    <line x1="48" y1="70" x2="48" y2="90" stroke="${INK}" stroke-width="3"/><line x1="252" y1="70" x2="252" y2="90" stroke="${INK}" stroke-width="3"/>
    <g${A([{ opacity: 0.25 }, { opacity: 1 }], 100, 400)}><line x1="150" y1="72" x2="150" y2="88" stroke="#9aa3ad" stroke-width="2" stroke-dasharray="3 2"/>${txt(150, 106, 'halfway', '', 11, 'middle', '#7d8792')}</g>
    <rect x="${xt - 42}" y="93" width="84" height="21" rx="10" fill="#c9f5dd"${fadeIn(1500)}/>
    ${txt(48, 108, labels[0], '', 12)}${txt(252, 108, labels[1], '', 12)}
    <g${A([{ transform: 'translateX(0)' }, { transform: `translateX(${(xt - xn).toFixed(1)}px)` }], 700, 800, 'ease-in-out')}>
      <path d="M${xn} 74 l-8 -14 h16z" fill="${HI}"/><rect x="${xn - 5}" y="40" width="10" height="20" rx="4" fill="#ffb703"/>
      ${txt(xn, 32, labels[2], '', 14)}</g>`;
  return svg(300, 120, body, `${labels[2]} is nearer to ${up ? labels[1] : labels[0]}, so it rounds ${up ? 'up' : 'down'}`);
}

/* ---------- 5. Pizza fractions: shaded slices lift out; equal fractions are cut again ---------- */
function pizza({ n, d, k = 0, each = 0 }) {
  const cx = 70, cy = 70, r = 56;
  const step = Math.min(260, 1000 / n);
  let body = '';
  for (let i = 0; i < d; i++) {
    const a1 = (i / d) * 2 * Math.PI - Math.PI / 2, a2 = ((i + 1) / d) * 2 * Math.PI - Math.PI / 2, mid = (a1 + a2) / 2;
    const p = `<path d="M${cx},${cy} L${(cx + r * Math.cos(a1)).toFixed(1)},${(cy + r * Math.sin(a1)).toFixed(1)} A${r},${r} 0 0 1 ${(cx + r * Math.cos(a2)).toFixed(1)},${(cy + r * Math.sin(a2)).toFixed(1)} Z" fill="${i < n ? '#f4a261' : '#fdebd0'}" stroke="#b5651d" stroke-width="2"/>`;
    if (i >= n) { body += p; continue; }
    const dx = (8 * Math.cos(mid)).toFixed(1), dy = (8 * Math.sin(mid)).toFixed(1);
    const lx = cx + r * 0.62 * Math.cos(mid), ly = cy + r * 0.62 * Math.sin(mid) + 5;
    body += `<g${A([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,${dy}px)` }], 150 + i * step, 280)}>${p}${txt(lx.toFixed(1), ly.toFixed(1), each || i + 1, fadeIn(250 + i * step, 200), each ? 11 : 14, 'middle', '#fff')}</g>`;
  }
  const end = 200 + n * step;
  let note;
  if (k) {
    for (let i = 0; i < d; i++) for (let j = 1; j < k; j++) {
      const a = ((i + j / k) / d) * 2 * Math.PI - Math.PI / 2;
      body += `<line x1="${cx}" y1="${cy}" x2="${(cx + r * Math.cos(a)).toFixed(1)}" y2="${(cy + r * Math.sin(a)).toFixed(1)}" stroke="#b5651d" stroke-width="1.5" stroke-dasharray="3 2"${fadeIn(end, 400)}/>`;
    }
    note = [`${n}/${d}`, `= ${n * k}/${d * k}`];
  } else if (each) note = [`${n} ${n === 1 ? 'slice' : 'slices'} of ${each}`, `${n} × ${each} = ${n * each}`];
  else note = [`${n} out of ${d}`, `= ${n}/${d}`];
  body += txt(205, 62, note[0], rise(end), 16) + txt(205, 88, note[1], rise(end + 300), 16, 'middle', GOOD);
  return svg(270, 140, body, `${note[0]} ${note[1]}`);
}

/* ---------- 6. Column sums: the answer appears right to left, carries hop up ---------- */
function carry({ a, b, op }) {
  const A1 = String(a), B1 = String(b);
  const ans = op === 'add' ? a + b : a - b;
  const len = Math.max(A1.length, B1.length, String(ans).length);
  const w = 26, x0 = 30;
  const X = col => x0 + (len - col) * w; // col 0 is the ones
  const da = A1.padStart(len, ' '), db = B1.padStart(len, ' '), dn = String(ans).padStart(len, ' ');
  const step = Math.min(380, 1500 / len);
  let body = '';
  for (let c = 0; c < len; c++) {
    const i = len - 1 - c;
    body += txt(X(c), 56, da[i].trim(), '', 20) + txt(X(c), 86, db[i].trim(), '', 20);
    body += txt(X(c), 126, dn[i].trim(), rise(200 + c * step, 240), 20, 'middle', GOOD);
  }
  body += txt(x0 - 8 + 0 * w - 2, 86, op === 'add' ? '+' : '−', '', 20);
  body += `<line x1="${x0 - 20}" y1="96" x2="${X(0) + 14}" y2="96" stroke="${INK}" stroke-width="2.5"/>`;
  // Carries (adding) or borrows (taking away), worked column by column.
  let cin = 0;
  const digit = (s, c) => Number(s[len - 1 - c]) || 0;
  for (let c = 0; c < len - 1; c++) {
    const t = 200 + c * step + step * 0.45;
    if (op === 'add') {
      const s = digit(da, c) + digit(db, c) + cin;
      cin = s >= 10 ? 1 : 0;
      if (cin) body += txt(X(c + 1), 26, '1', A([{ opacity: 0, transform: 'translateY(96px)' }, { opacity: 1, transform: 'translateY(0)' }], t, 360, 'ease-in-out'), 14, 'middle', HI);
    } else {
      const top = digit(da, c) - cin;
      cin = top < digit(db, c) ? 1 : 0;
      if (cin) body += txt(X(c), 26, '+10', rise(t - step * 0.4, 260), 12, 'middle', HI) + txt(X(c + 1), 26, '−1', rise(t - step * 0.4, 260), 12, 'middle', HI);
    }
  }
  return svg(X(0) + 30, 140, body, `${a} ${op === 'add' ? 'plus' : 'minus'} ${b} equals ${ans}, worked column by column`);
}

/* ---------- 7. Perimeter, area and volume ---------- */
function perimeter({ l, w }) {
  const k = Math.min(170 / l, 80 / w), L = l * k, H = w * k, x = 40, y = 26;
  const P = 2 * (l + w), segs = [L, H, L, H], total = 2 * (L + H);
  let acc = 0;
  const frames = [{ transform: 'translate(0px,0px)', offset: 0 }];
  const pts = [[L, 0], [L, H], [0, H], [0, 0]];
  segs.forEach((s, i) => { acc += s; frames.push({ transform: `translate(${pts[i][0].toFixed(1)}px,${pts[i][1].toFixed(1)}px)`, offset: +(acc / total).toFixed(3) }); });
  const T = 1500, at = i => (segs.slice(0, i + 1).reduce((a, b) => a + b, 0) / total) * T;
  const body = `<rect x="${x}" y="${y}" width="${L.toFixed(1)}" height="${H.toFixed(1)}" fill="#cfe8ff" stroke="#3a7bd5" stroke-width="3"/>
    ${txt(x + L / 2, y - 7, `${l} cm`, fadeIn(at(0)), 13)}${txt(x + L + 6, y + H / 2 + 5, `${w} cm`, fadeIn(at(1)), 13, 'start')}
    ${txt(x + L / 2, y + H + 18, `${l} cm`, fadeIn(at(2)), 13)}${txt(x - 6, y + H / 2 + 5, `${w} cm`, fadeIn(at(3)), 13, 'end')}
    <g${A(frames, 0, T, 'linear')}><circle cx="${x}" cy="${y}" r="7" fill="${HI}"/><circle cx="${x + 3}" cy="${y - 2}" r="2" fill="#fff"/></g>
    ${txt(150, y + H + 44, `${l} + ${w} + ${l} + ${w} = ${P} cm`, rise(T + 100), 15, 'middle', GOOD)}`;
  return svg(300, y + H + 54, body, `Walking round the shape: ${l} + ${w} + ${l} + ${w} = ${P} cm`);
}
function area({ l, w }) {
  const c = Math.min(26, 200 / l, 120 / w), x = 20, y = 10;
  const step = Math.min(300, 1300 / w);
  let body = '';
  for (let r = 0; r < w; r++) {
    body += `<g${A([{ opacity: 0, transform: 'translateX(-12px)' }, { opacity: 1, transform: 'translateX(0)' }], r * step, 260)}>${Array.from({ length: l }, (_, i) => `<rect x="${(x + i * c).toFixed(1)}" y="${(y + r * c).toFixed(1)}" width="${c.toFixed(1)}" height="${c.toFixed(1)}" fill="#ffe8b8" stroke="#c47a1a" stroke-width="1.5"/>`).join('')}${txt(x + l * c + 8, y + r * c + c / 2 + 5, `${l}`, '', 12, 'start', '#c47a1a')}</g>`;
  }
  const W = Math.max(240, x + l * c + 40);
  body += txt(W / 2, y + w * c + 24, `${w} rows of ${l} = ${l * w} cm²`, rise(w * step + 150), 15, 'middle', GOOD);
  return svg(W, y + w * c + 34, body, `${w} rows of ${l} squares make ${l * w} square centimetres`);
}
function volume({ l, w, h }) {
  const u = Math.min(16, 170 / (l + w * 0.5), 120 / (h + w * 0.35));
  const L = l * u, dx = w * u * 0.5, dy = w * u * 0.35, x = 16, base = 12 + dy + h * u;
  const step = Math.min(260, 1300 / h);
  let body = '';
  for (let i = 0; i < h; i++) {
    const yb = base - i * u, yt = yb - u;
    const lines = Array.from({ length: l - 1 }, (_, j) => `<line x1="${(x + (j + 1) * u).toFixed(1)}" y1="${yt.toFixed(1)}" x2="${(x + (j + 1) * u).toFixed(1)}" y2="${yb.toFixed(1)}" stroke="#7fb2ea" stroke-width="1"/>`).join('');
    body += `<g${A([{ opacity: 0, transform: 'translateY(-26px)' }, { opacity: 1, transform: 'translateY(0)' }], i * step, 280, 'ease-in')}>
      <polygon points="${x},${yt} ${x + dx},${yt - dy} ${x + L + dx},${yt - dy} ${x + L},${yt}" fill="#e8f4ff" stroke="#3a7bd5" stroke-width="1.5"/>
      <polygon points="${x + L},${yt} ${x + L + dx},${yt - dy} ${x + L + dx},${yb - dy} ${x + L},${yb}" fill="#a9d1ff" stroke="#3a7bd5" stroke-width="1.5"/>
      <rect x="${x}" y="${yt.toFixed(1)}" width="${L.toFixed(1)}" height="${u.toFixed(1)}" fill="#cfe8ff" stroke="#3a7bd5" stroke-width="1.5"/>${lines}</g>`;
  }
  const tx = x + L + dx + 12;
  body += txt(tx, 40, `1 layer: ${l} × ${w}`, rise(step), 13, 'start') + txt(tx, 58, `= ${l * w} cubes`, rise(step + 100), 13, 'start');
  body += txt(tx, 90, `${h} layers:`, rise(h * step + 100), 13, 'start') + txt(tx, 110, `${l * w} × ${h} = ${l * w * h}`, rise(h * step + 250), 14, 'start', GOOD);
  return svg(Math.max(280, tx + 120), base + 10, body, `${h} layers of ${l * w} cubes make ${l * w * h} cubic centimetres`);
}

/* ---------- 8. Charts: bars grow, pie slices appear, the mean levels the bars ---------- */
const BAR_FILL = ['#5b7cfa', '#ffb703', '#2fb36d', '#ff7a59', '#9b5de5', '#00b4d8', '#f15bb5', '#8ac926'];
function bars({ names, values }) {
  const max = Math.max(...values), n = values.length, bw = Math.min(38, 220 / n - 8), H = 110, base = 130;
  const step = Math.min(260, 1400 / n);
  let body = `<line x1="24" y1="${base}" x2="290" y2="${base}" stroke="${INK}" stroke-width="2"/>`;
  values.forEach((v, i) => {
    const x = 34 + i * (bw + 8) + (220 - n * (bw + 8)) / 2, hh = (v / max) * H;
    body += `<rect x="${x.toFixed(1)}" y="${(base - hh).toFixed(1)}" width="${bw.toFixed(1)}" height="${hh.toFixed(1)}" rx="3" fill="${BAR_FILL[i % 8]}" style="transform-box:fill-box;transform-origin:50% 100%"${A([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], i * step, 400)}/>`;
    body += txt(x + bw / 2, base - hh - 5, v, fadeIn(i * step + 300, 200), 12);
    body += txt(x + bw / 2, base + 15, names[i].length > 7 ? `${names[i].slice(0, 6)}.` : names[i], '', 10);
  });
  return svg(300, 150, body, `Bar chart: ${names.map((x, i) => `${x} ${values[i]}`).join(', ')}`);
}
function mean({ values }) {
  const n = values.length, m = values.reduce((a, b) => a + b, 0) / n, max = Math.max(...values);
  const bw = Math.min(30, 230 / n - 6), H = 100, base = 120;
  const y = v => base - (v / max) * H;
  let body = `<line x1="20" y1="${base}" x2="290" y2="${base}" stroke="${INK}" stroke-width="2"/>`;
  values.forEach((v, i) => {
    const x = 30 + i * (bw + 6);
    body += `<rect x="${x}" y="${y(v).toFixed(1)}" width="${bw}" height="${(base - y(v)).toFixed(1)}" rx="3" fill="${v > m ? '#ff7a59' : v < m ? '#5b7cfa' : '#2fb36d'}" style="transform-box:fill-box;transform-origin:50% 100%"${A([{ transform: 'scaleY(1)' }, { transform: `scaleY(${(m / v).toFixed(3)})` }], 700, 900, 'ease-in-out')}/>`;
    body += txt(x + bw / 2, base + 14, v, '', 11);
  });
  body += `<line x1="22" y1="${y(m).toFixed(1)}" x2="${30 + n * (bw + 6)}" y2="${y(m).toFixed(1)}" stroke="${GOOD}" stroke-width="2.5" stroke-dasharray="6 4"${fadeIn(200, 400)}/>`;
  body += txt(150, 146, `Share them out evenly: mean = ${m}`, rise(1600), 14, 'middle', GOOD);
  return svg(300, 154, body, `The bars share out until they are all ${m}: the mean is ${m}`);
}
function pie({ names, pcts }) {
  const cx = 80, cy = 80, r = 64;
  let a0 = -Math.PI / 2, body = '';
  const step = Math.min(350, 1500 / pcts.length);
  pcts.forEach((p, i) => {
    const a1 = a0 + (p / 100) * 2 * Math.PI, mid = (a0 + a1) / 2;
    body += `<g style="transform-box:view-box;transform-origin:${cx}px ${cy}px"${A([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)' }], i * step, 350)}>
      <path d="M${cx},${cy} L${(cx + r * Math.cos(a0)).toFixed(1)},${(cy + r * Math.sin(a0)).toFixed(1)} A${r},${r} 0 ${p > 50 ? 1 : 0} 1 ${(cx + r * Math.cos(a1)).toFixed(1)},${(cy + r * Math.sin(a1)).toFixed(1)} Z" fill="${BAR_FILL[i % 8]}" stroke="#fff" stroke-width="2"/>
      ${txt((cx + r * 0.62 * Math.cos(mid)).toFixed(1), (cy + r * 0.62 * Math.sin(mid) + 5).toFixed(1), `${p}%`, '', 12, 'middle', '#fff')}</g>`;
    body += `<g${fadeIn(i * step + 150)}><rect x="166" y="${30 + i * 26}" width="14" height="14" rx="3" fill="${BAR_FILL[i % 8]}"/>${txt(186, 42 + i * 26, names[i], '', 12, 'start')}</g>`;
    a0 = a1;
  });
  body += txt(220, 30 + pcts.length * 26 + 16, 'All together: 100%', rise(pcts.length * step + 100), 13, 'middle', GOOD);
  return svg(300, 165, body, `Pie chart: ${names.map((x, i) => `${x} ${pcts[i]} percent`).join(', ')}, 100 percent together`);
}

/* ---------- 9. Clock hands sweep forward ---------- */
function clock({ start, mins }) {
  const cx = 66, cy = 66, R = 56;
  const ma = (start % 60) * 6, ha = ((Math.floor(start / 60) % 12) + (start % 60) / 60) * 30;
  const t12 = m => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} p.m.`;
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i * 30 * Math.PI) / 180; return `<line x1="${(cx + 48 * Math.sin(a)).toFixed(1)}" y1="${(cy - 48 * Math.cos(a)).toFixed(1)}" x2="${(cx + 53 * Math.sin(a)).toFixed(1)}" y2="${(cy - 53 * Math.cos(a)).toFixed(1)}" stroke="${INK}" stroke-width="${i % 3 ? 2 : 3.5}"/>`; }).join('');
  const hand = (len, wdt, a0, a1, color) => `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - len}" stroke="${color}" stroke-width="${wdt}" stroke-linecap="round" data-spin style="transform-box:view-box;transform-origin:${cx}px ${cy}px;transform:rotate(${a1}deg)"${A([{ transform: `rotate(${a0}deg)` }, { transform: `rotate(${a1}deg)` }], 200, 1500, 'ease-in-out')}/>`;
  const h = mins >= 60 ? `${Math.floor(mins / 60)} h ${mins % 60} min` : `${mins} min`;
  const body = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff" stroke="${INK}" stroke-width="3"/>${ticks}
    ${hand(30, 5, ha, ha + mins / 2, INK)}${hand(44, 3.5, ma, ma + mins * 6, HI)}<circle cx="${cx}" cy="${cy}" r="4" fill="${INK}"/>
    ${txt(200, 44, t12(start), A([{ opacity: 1 }, { opacity: 0.35 }], 1500, 300), 15)}
    ${txt(200, 70, `+ ${h}`, '', 13, 'middle', '#7d8792')}
    ${txt(200, 98, t12(start + mins), rise(1650), 17, 'middle', GOOD)}`;
  return svg(270, 134, body, `${t12(start)} plus ${h} is ${t12(start + mins)}`);
}

/* ---------- 10. Coordinates: across first, then up ---------- */
function walk({ x, y, n = 5 }) {
  const c = Math.min(24, 120 / n), ox = 26, oy = 14 + n * c;
  let grid = '';
  for (let i = 0; i <= n; i++) {
    grid += `<line x1="${ox + i * c}" y1="${oy}" x2="${ox + i * c}" y2="${oy - n * c}" stroke="#d7dee8"/><line x1="${ox}" y1="${oy - i * c}" x2="${ox + n * c}" y2="${oy - i * c}" stroke="#d7dee8"/>`;
    grid += txt(ox + i * c, oy + 14, i, '', 10, 'middle', '#7d8792') + txt(ox - 8, oy - i * c + 4, i, '', 10, 'end', '#7d8792');
  }
  const body = `${grid}
    <line x1="${ox}" y1="${oy}" x2="${ox + x * c}" y2="${oy}" stroke="${BLUE}" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:0 50%"${A([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 100, 700, 'linear')}/>
    <line x1="${ox + x * c}" y1="${oy}" x2="${ox + x * c}" y2="${oy - y * c}" stroke="${RED}" stroke-width="4" stroke-linecap="round" style="transform-box:fill-box;transform-origin:50% 100%"${A([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 850, 700, 'linear')}/>
    ${txt(ox + n * c + 14, oy - n * c + 20, `across ${x}`, fadeIn(500), 13, 'start', BLUE)}${txt(ox + n * c + 14, oy - n * c + 40, `then up ${y}`, fadeIn(1300), 13, 'start', RED)}
    ${txt(ox + n * c + 14, oy - n * c + 68, `(${x}, ${y})`, rise(1650), 16, 'start', GOOD)}
    <g${A([{ transform: 'translate(0px,0px)' }, { transform: `translate(${x * c}px,0px)`, offset: 0.48 }, { transform: `translate(${x * c}px,${-y * c}px)` }], 100, 1450, 'linear')}><circle cx="${ox}" cy="${oy}" r="7" fill="${INK}"/><circle cx="${ox}" cy="${oy - 2}" r="2.5" fill="#fff"/></g>`;
  return svg(ox + n * c + 100, oy + 22, body, `Go across ${x}, then up ${y}: (${x}, ${y})`);
}

/* ---------- 11. Circuits: electricity flows round a complete circuit ---------- */
function circuit({ closed }) {
  const path = 'M40 64 V28 H220 V122 H40 V88';
  const body = `<path d="${closed ? path : 'M40 64 V28 H220 V122 H142 M118 122 H40 V88'}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="28" y="64" width="24" height="24" fill="#fff"/><line x1="28" y1="66" x2="52" y2="66" stroke="${INK}" stroke-width="4"/><line x1="34" y1="86" x2="46" y2="86" stroke="${INK}" stroke-width="7"/>
    ${txt(64, 80, '+', '', 12, 'start', HI)}
    <circle cx="130" cy="28" r="26" fill="#fff59d"${closed ? A([{ opacity: 0 }, { opacity: 0.9 }], 500, 500) : ' opacity="0"'}/>
    <circle cx="130" cy="28" r="13" fill="${closed ? '#ffe14d' : '#eef1f6'}" stroke="${INK}" stroke-width="3"/>
    ${closed
    ? `<path d="${path}" fill="none" stroke="#ffb703" stroke-width="4" stroke-dasharray="5 13" stroke-linecap="round"${A([{ strokeDashoffset: 0 }, { strokeDashoffset: -180 }], 0, 1900, 'linear')}/>`
    : `<path d="M40 64 V28 H220 V122 H142" fill="none" stroke="#ffb703" stroke-width="4" stroke-dasharray="5 13" stroke-linecap="round" opacity=".35"/>${txt(130, 128, '✗', A([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], 400, 1100), 22, 'middle', HI)}`}
    ${txt(130, 150, closed ? 'Complete circuit: it flows, the bulb lights' : 'A gap: nothing flows, no light', rise(1200), 13, 'middle', closed ? GOOD : HI)}`;
  return svg(260, 158, body, closed ? 'Electricity flows all the way round, so the bulb lights' : 'There is a gap, so no electricity flows and the bulb stays dark');
}

/* ---------- 12. Thermometer: the red liquid rises to the reading ---------- */
function thermo({ to, max = 100, step = 10 }) {
  const top = 16, bot = 156, Y = v => bot - ((bot - top) * v) / max;
  let ticks = '';
  for (let v = 0; v <= max; v += step) ticks += `<line x1="78" y1="${Y(v)}" x2="90" y2="${Y(v)}" stroke="${INK}" stroke-width="2"/>${txt(96, Y(v) + 4, v, '', 11, 'start')}`;
  for (let v = step / 2; v < max; v += step) ticks += `<line x1="78" y1="${Y(v)}" x2="84" y2="${Y(v)}" stroke="${INK}" stroke-width="1.5"/>`;
  const body = `<rect x="58" y="${top - 6}" width="18" height="${bot - top + 12}" rx="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="67" cy="${bot + 14}" r="14" fill="${RED}" stroke="${INK}" stroke-width="2.5"/>
    <rect x="62" y="${Y(to)}" width="10" height="${bot - Y(to) + 4}" fill="${RED}" style="transform-box:fill-box;transform-origin:50% 100%"${A([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 200, 1200, 'ease-out')}/>
    ${ticks}<path d="M124 ${Y(to)} h14" stroke="${GOOD}" stroke-width="3"${fadeIn(1400)}/>${txt(142, Y(to) + 5, `${to} °C`, rise(1450), 16, 'start', GOOD)}`;
  return svg(220, bot + 32, body, `The red liquid rises to ${to} degrees`);
}

/* ---------- 13. Moon phases, new to full ---------- */
function moon({ ages, names, hi = -1 }) {
  const step = Math.min(300, 1400 / ages.length);
  return `<div class="am-moons" role="img" aria-label="The moon grows: ${names.join(', ')}">${ages.map((a, i) => `<figure class="${i === hi ? 'hi' : ''}"${rise(i * step, 280)}>${moonPic(a, 38)}<figcaption>${names[i]}</figcaption></figure>`).join('')}</div>`;
}

/* ---------- 14. Food chains: each arrow passes the food on ---------- */
function chain({ names, pics }) {
  const step = Math.min(420, 1500 / names.length);
  return `<div class="am-chain" role="img" aria-label="${names.join(' is eaten by ')}">${names.map((n, i) => `${i ? `<span class="am-arrow"${A([{ opacity: 0.15, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'translateX(0)' }], i * step, 320)}>→</span>` : ''}<span class="am-link"${A([{ opacity: 0.35 }, { opacity: 1 }], i * step + (i ? 200 : 0), 260)}>${pics[i]}<small>${n}</small></span>`).join('')}</div>
    <p class="am-say yes"${rise(names.length * step + 100)}>Each one is eaten by the next one along the arrow.</p>`;
}

const RENDER = { count, join, magnet, round, pizza, carry, perimeter, area, volume, bars, mean, pie, clock, walk, circuit, thermo, moon, chain, svg: s => s.svg };

/** Markup for a teaching animation, or '' if there is none. */
export function animHtml(spec) {
  const r = spec && RENDER[spec.kind];
  if (!r) return '';
  const body = r(spec);
  if (!body) return '';
  return `<div class="anim" data-kind="${spec.kind}">${body}<button class="anim-again" type="button" hidden>${icon('arrow-counter-clockwise')} Show me again</button></div>`;
}

/** Start every animation inside root. */
export function playAnims(root) {
  root?.querySelectorAll('.anim').forEach(stage => play(stage, true));
}

function play(stage, first) {
  const els = [...stage.querySelectorAll('[data-a]')];
  if (!els.length || !els[0].animate) return;
  const kind = stage.dataset.kind;
  const quiet = calm();
  const tl = els.map(el => JSON.parse(el.dataset.a));
  const total = Math.max(...tl.map(a => a.t + a.d));
  let s = Math.min(1, MAX_MS / total);
  if ((seen[kind] || 0) >= 3) s *= 0.5;
  if (quiet) s *= 1.25;
  if (first) {
    seen[kind] = (seen[kind] || 0) + 1;
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch { /* private mode */ }
  }
  stage._anims?.forEach(x => x.cancel());
  const anims = els.map((el, i) => {
    let k = tl[i].k;
    // Reduce Motion: no spinning or tilting (clock hands keep turning: telling the time is the point).
    if (quiet && !el.hasAttribute('data-spin')) k = k.map(f => (f.transform ? { ...f, transform: f.transform.replace(/rotate\([^)]*\)/g, '').trim() || 'none' } : f));
    return el.animate(k, { delay: tl[i].t * s, duration: Math.max(1, tl[i].d * s), fill: 'both', easing: quiet ? 'ease-in-out' : tl[i].e });
  });
  stage._anims = anims;
  const again = stage.querySelector('.anim-again');
  again.hidden = true;
  Promise.all(anims.map(x => x.finished)).then(() => { if (stage._anims === anims) again.hidden = false; }, () => {});
  // Tap to jump to the finished picture.
  stage.onclick = e => {
    if (e.target.closest('.anim-again')) return;
    anims.forEach(x => { try { x.finish(); } catch { /* already done */ } });
  };
  again.onclick = e => { e.stopPropagation(); play(stage, false); };
}
