import { rand, pick, shuffle, fmtNum, withDistractors, unitChoices } from './util.js';
import { A as timeline } from '../anim.js';

// Polygon Lab (KSSR Year 5, topic 6 Space): regular polygons up to 8 sides, their sides, vertices,
// lines of symmetry, diagonals and angles; perimeter of combined regular polygons; area of
// combined shapes; volume of combined cubes and cuboids.
// Levels: 1 names and sides, 2 symmetry, 3 diagonals, 4 angles, 5 perimeter of one polygon and of two joined,
// 6 area of combined shapes, 7 volume of combined cuboids, 8 to 10 the same with harder numbers and working backwards.

export const POLYS = {
  3: { name: 'equilateral triangle', angle: 60 },
  4: { name: 'square', angle: 90 },
  5: { name: 'regular pentagon', angle: 108 },
  6: { name: 'regular hexagon', angle: 120 },
  7: { name: 'regular heptagon', angle: null }, // about 128.6°, not a whole number, so never asked
  8: { name: 'regular octagon', angle: 135 },
};
const diagonals = n => (n * (n - 3)) / 2;
const FILL = '#ffe8b8', STROKE = '#c47a1a', INK = '#3d4650';

/** Corners of a regular n sided polygon, flat edge at the bottom, in a 200 wide box. */
function corners(n, cx = 100, cy = 100, r = 72) {
  const start = Math.PI / 2 + Math.PI / n;
  return Array.from({ length: n }, (_, i) => [cx + r * Math.cos(start + (i * 2 * Math.PI) / n), cy + r * Math.sin(start + (i * 2 * Math.PI) / n)]);
}
const pts = list => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** A regular polygon. Options: mark one angle with an arc, label one side. */
export function polygonSvg(n, { angle = false, side = null } = {}) {
  const c = corners(n);
  let extra = '';
  if (angle) {
    const [vx, vy] = c[0], [ax, ay] = c[1], [bx, by] = c[n - 1];
    const a1 = Math.atan2(ay - vy, ax - vx), a2 = Math.atan2(by - vy, bx - vx);
    const r = 18;
    extra += `<path d="M${(vx + r * Math.cos(a1)).toFixed(1)},${(vy + r * Math.sin(a1)).toFixed(1)} A${r},${r} 0 0 ${a2 > a1 ? 1 : 0} ${(vx + r * Math.cos(a2)).toFixed(1)},${(vy + r * Math.sin(a2)).toFixed(1)}" fill="none" stroke="#e8384f" stroke-width="3"/>`;
  }
  if (side) {
    const [x1, y1] = c[0], [x2, y2] = c[n - 1];
    extra += `<text x="${((x1 + x2) / 2).toFixed(1)}" y="${(Math.max(y1, y2) + 20).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="800" fill="${INK}">${side} cm</text>`;
  }
  return `<svg class="figure polygon" viewBox="0 0 200 ${side ? 205 : 190}" role="img" aria-label="A ${POLYS[n].name}${side ? ` with sides of ${side} cm` : ''}${angle ? ', one angle marked' : ''}">
    <polygon points="${pts(c)}" fill="${FILL}" stroke="${STROKE}" stroke-width="4" stroke-linejoin="round"/>${extra}</svg>`;
}

/** Midpoints of the outside edges of two joined polygons (the shared edge is edge 0 of each). */
function outerEdges(a, b) {
  const all = [...a, ...b];
  const cx = all.reduce((t, p) => t + p[0], 0) / all.length, cy = all.reduce((t, p) => t + p[1], 0) / all.length;
  const mids = poly => poly.slice(1).map((p, i) => { const q = poly[(i + 2) % poly.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; });
  return [...mids(a), ...mids(b)].map(([x, y]) => { const d = Math.hypot(x - cx, y - cy) || 1; return [x + ((x - cx) / d) * 4, y + ((y - cy) / d) * 4]; });
}

/** Two regular polygons with the same side, joined along one edge. */
function joinedSvg(n1, n2, s, anim = false) {
  const k = 46; // drawing units per side
  // First polygon: start at the bottom left, walk round anticlockwise (screen coordinates).
  const walk = (p, q, n, dir) => {
    const out = [p, q];
    let [x, y] = q, ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (let i = 0; i < n - 2; i++) { ang += dir * (2 * Math.PI) / n; x += k * Math.cos(ang); y += k * Math.sin(ang); out.push([x, y]); }
    return out;
  };
  const A = walk([0, 0], [k, 0], n1, -1);
  // Second polygon on A's first edge, on the other side.
  const B = walk([k, 0], [0, 0], n2, -1);
  const all = [...A, ...B];
  const minX = Math.min(...all.map(p => p[0])), minY = Math.min(...all.map(p => p[1]));
  const maxX = Math.max(...all.map(p => p[0])), maxY = Math.max(...all.map(p => p[1]));
  const sh = list => list.map(([x, y]) => [x - minX + 20, y - minY + 20]);
  const W = maxX - minX + 40, H = maxY - minY + 52;
  const a = sh(A), b = sh(B);
  const [lx1, ly1] = a[1], [lx2, ly2] = a[2];
  return `<svg class="figure polygon" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="${cap(aName(n1))} and ${aName(n2)} joined along one side. Every side is ${s} cm.">
    <polygon points="${pts(a)}" fill="${FILL}" stroke="${STROKE}" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="${pts(b)}" fill="#cfe8ff" stroke="#3a7bd5" stroke-width="4" stroke-linejoin="round"/>
    ${anim
    ? `<line x1="${a[0][0].toFixed(1)}" y1="${a[0][1].toFixed(1)}" x2="${a[1][0].toFixed(1)}" y2="${a[1][1].toFixed(1)}" stroke="#e8384f" stroke-width="5" stroke-linecap="round"${timeline([{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], 100, 900)}/>${outerEdges(a, b).map(([x, y], k, all) => `<g${timeline([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], 1000 + k * (900 / all.length), 200)} style="transform-box:fill-box;transform-origin:center"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#2fb36d"/><text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="900" fill="#fff">${k + 1}</text></g>`).join('')}`
    : `<line x1="${a[0][0].toFixed(1)}" y1="${a[0][1].toFixed(1)}" x2="${a[1][0].toFixed(1)}" y2="${a[1][1].toFixed(1)}" stroke="#fff" stroke-width="3" stroke-dasharray="5 4"/>`}
    <text x="${((lx1 + lx2) / 2 + 14).toFixed(1)}" y="${((ly1 + ly2) / 2).toFixed(1)}" font-size="14" font-weight="800" fill="${INK}">${s} cm</text>
    <text x="${(W / 2).toFixed(0)}" y="${(H - 8).toFixed(0)}" text-anchor="middle" font-size="12" font-weight="700" fill="${INK}"${anim ? timeline([{ opacity: 0 }, { opacity: 1 }], 1900, 200) : ''}>${anim ? `${n1 + n2 - 2} sides on the outside` : `All sides are ${s} cm`}</text></svg>`;
}

/** A rectangle with a triangle on top (like a house), for combined area. */
function houseSvg(w, h, th) {
  const k = Math.min(160 / w, 120 / (h + th));
  const W = w * k, H = h * k, T = th * k, x = 30, y = 20 + T;
  return `<svg class="figure polygon" viewBox="0 0 ${(W + 140).toFixed(0)} ${(H + T + 50).toFixed(0)}" role="img" aria-label="A rectangle ${w} cm by ${h} cm with a triangle on top, base ${w} cm and height ${th} cm">
    <polygon points="${x},${y} ${x + W},${y} ${x + W},${y + H} ${x},${y + H}" fill="${FILL}" stroke="${STROKE}" stroke-width="3"/>
    <polygon points="${x},${y} ${x + W / 2},${y - T} ${x + W},${y}" fill="#cfe8ff" stroke="#3a7bd5" stroke-width="3"/>
    <line x1="${x + W / 2}" y1="${y - T}" x2="${x + W / 2}" y2="${y}" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/>
    <g font-size="14" font-weight="800" fill="${INK}"><text x="${x + W / 2}" y="${y + H + 20}" text-anchor="middle">${w} cm</text>
    <text x="${x + W + 6}" y="${y + H / 2 + 5}">${h} cm</text><text x="${x + W + 6}" y="${y - T / 2 + 5}">${th} cm (height)</text></g></svg>`;
}

/** Two cuboids side by side, touching, drawn at an angle, with their sizes. */
function twoBlocksSvg(a, b) {
  const k = Math.min(200 / (a.l + b.l + 0.45 * Math.max(a.w, b.w)), 120 / (Math.max(a.h, b.h) + 0.25 * Math.max(a.w, b.w)));
  const face = (p, fill) => `<polygon points="${pts(p)}" fill="${fill}" stroke="#3a7bd5" stroke-width="2.5" stroke-linejoin="round"/>`;
  const block = (x0, c) => {
    const L = c.l * k, H = c.h * k, dx = 0.45 * c.w * k, dy = 0.25 * c.w * k, base = 160;
    return face([[x0, base - H], [x0 + L, base - H], [x0 + L, base], [x0, base]], '#cfe8ff')
      + face([[x0, base - H], [x0 + dx, base - H - dy], [x0 + L + dx, base - H - dy], [x0 + L, base - H]], '#e8f4ff')
      + face([[x0 + L, base - H], [x0 + L + dx, base - H - dy], [x0 + L + dx, base - dy], [x0 + L, base]], '#a9d1ff');
  };
  const xA = 20, xB = 20 + a.l * k;
  const lab = (x, y, t, anchor = 'middle') => `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" text-anchor="${anchor}" font-size="13" font-weight="800" fill="${INK}">${t}</text>`;
  return `<svg class="figure polygon" viewBox="0 0 300 228" role="img" aria-label="Two cuboids side by side. Cuboid A is ${a.l} by ${a.w} by ${a.h} cm. Cuboid B is ${b.l} by ${b.w} by ${b.h} cm.">
    ${a.h >= b.h ? block(xB, b) + block(xA, a) : block(xA, a) + block(xB, b)}
    ${lab(xA + (a.l * k) / 2, 176, 'A')}${lab(xB + (b.l * k) / 2, 176, 'B')}${lab(150, 200, `A: ${a.l} cm × ${a.w} cm × ${a.h} cm`)}${lab(150, 220, `B: ${b.l} cm × ${b.w} cm × ${b.h} cm`)}</svg>`;
}

const cap = t => t[0].toUpperCase() + t.slice(1);
const opt = v => ({ html: fmtNum(v), value: v });
const choose = (ans, wrong) => withDistractors(opt(ans), shuffle(wrong.filter(x => Number.isInteger(x) && x >= 0 && x !== ans)).map(opt), 4, x => String(x.value));
const nameOf = n => POLYS[n].name;
const aName = n => `${/^[aeiou]/.test(nameOf(n)) ? 'an' : 'a'} ${nameOf(n)}`;

const KINDS = {
  name() {
    const n = rand(3, 8);
    if (Math.random() < 0.5) {
      return {
        prompt: 'What is the name of this shape?',
        visual: polygonSvg(n),
        answer: nameOf(n),
        choices: shuffle([n, ...shuffle([3, 4, 5, 6, 7, 8].filter(x => x !== n)).slice(0, 3)]).map(x => ({ html: nameOf(x), value: nameOf(x) })),
        choiceClass: 'words two',
        explanation: `It has ${n} equal sides and ${n} equal angles, so it is ${aName(n)}.`,
      };
    }
    const what = pick(['sides', 'vertices (corners)']);
    return {
      prompt: `How many ${what} does ${aName(n)} have?`,
      visual: polygonSvg(n),
      answer: n,
      choices: choose(n, [n - 1, n + 1, n + 2, n * 2, n - 2]),
      choiceClass: 'big',
      explanation: `${cap(aName(n))} has ${n} sides and ${n} vertices.`,
    };
  },
  symmetry() {
    const n = rand(3, 8);
    return {
      prompt: `How many lines of symmetry does ${aName(n)} have?`,
      visual: polygonSvg(n),
      answer: n,
      choices: choose(n, [1, 2, n - 1, n + 1, n * 2, Math.floor(n / 2)]),
      choiceClass: 'big',
      explanation: `A regular polygon has as many lines of symmetry as sides. ${n} sides means ${n} lines of symmetry.`,
    };
  },
  diagonals() {
    const n = rand(3, 8);
    const d = diagonals(n);
    return {
      prompt: `How many diagonals does ${aName(n)} have?`,
      visual: polygonSvg(n),
      answer: d,
      choices: choose(d, [n, n - 3, d + 1, d - 1, n * (n - 3), d + n]),
      choiceClass: 'big',
      explanation: `From each corner you can draw ${n - 3} diagonal${n - 3 === 1 ? '' : 's'} (not to itself or its two neighbours). ${n} × ${n - 3} ÷ 2 = ${d}, because each diagonal joins two corners.${n === 3 ? ' A triangle has none.' : ''}`,
    };
  },
  angle() {
    const n = pick([3, 4, 5, 6, 8]);
    const a = POLYS[n].angle;
    return {
      prompt: `What is the size of the marked angle in this ${nameOf(n)}?`,
      visual: polygonSvg(n, { angle: true }),
      answer: a,
      choices: [60, 90, 108, 120, 135].filter(x => x !== a).sort(() => Math.random() - 0.5).slice(0, 3).concat(a).sort((x, y) => x - y).map(v => ({ html: `${v}°`, value: v })),
      choiceClass: 'big',
      explanation: `Each angle of ${aName(n)} is ${a}°. The angles get bigger as the number of sides goes up: 60°, 90°, 108°, 120°, 135° for 3, 4, 5, 6 and 8 sides.`,
    };
  },
  perimeter(hard = false) {
    if (Math.random() < 0.4 && !hard) {
      const n = rand(3, 8), s = rand(3, 15);
      const p = n * s;
      return {
        prompt: `What is the perimeter of this ${nameOf(n)}?`,
        visual: polygonSvg(n, { side: s }),
        answer: p,
        choices: unitChoices(p, [s * (n - 1), s * (n + 1), s + n, s * 4], 'cm'),
        explanation: `All ${n} sides are ${s} cm. ${n} × ${s} = ${p} cm.`,
      };
    }
    const n1 = pick([4, 5, 6, 8]), n2 = pick([3, 4, 5, 6].filter(x => x !== n1));
    const s = rand(3, hard ? 20 : 12);
    const sides = n1 + n2 - 2;
    const p = sides * s;
    if (hard && Math.random() < 0.5) {
      return {
        prompt: `${cap(aName(n1))} and ${aName(n2)} with equal sides are joined along one side. The perimeter of the new shape is ${p} cm. How long is each side?`,
        visual: joinedSvg(n1, n2, '?'),
        answer: s,
        choices: unitChoices(s, [p / (n1 + n2), s + 1, s - 1, s * 2].filter(Number.isInteger), 'cm'),
        anim: { kind: 'svg', svg: joinedSvg(n1, n2, '?', true) },
        explanation: `The joined side is inside the shape, so the outline has ${n1} + ${n2} − 2 = ${sides} sides. ${p} ÷ ${sides} = ${s} cm.`,
      };
    }
    return {
      prompt: `${cap(aName(n1))} and ${aName(n2)} are joined along one side. What is the perimeter of the new shape?`,
      visual: joinedSvg(n1, n2, s),
      answer: p,
      choices: unitChoices(p, [(n1 + n2) * s, (n1 + n2 - 1) * s, (sides - 1) * s, p + s], 'cm'),
      anim: { kind: 'svg', svg: joinedSvg(n1, n2, s, true) },
      explanation: `The side where they join (dashed) is inside, so it does not count. ${n1} + ${n2} − 2 = ${sides} sides on the outside. ${sides} × ${s} = ${p} cm.`,
    };
  },
  area(hard = false) {
    const w = 2 * rand(2, hard ? 12 : 7), h = rand(3, hard ? 15 : 9), th = rand(2, hard ? 10 : 6);
    const rect = w * h, tri = (w * th) / 2, total = rect + tri;
    return {
      prompt: 'What is the area of this shape?',
      visual: houseSvg(w, h, th),
      answer: total,
      choices: unitChoices(total, [rect + w * th, rect, rect - tri, total + w, 2 * (w + h)], 'cm²'),
      explanation: `Rectangle: ${w} × ${h} = ${rect} cm². Triangle: ½ × ${w} × ${th} = ${tri} cm². Together: ${rect} + ${tri} = ${total} cm².`,
    };
  },
  volume(hard = false) {
    const a = { l: rand(2, hard ? 9 : 6), w: rand(2, hard ? 8 : 5), h: rand(2, hard ? 10 : 6) };
    const b = { l: rand(2, hard ? 9 : 6), w: a.w, h: rand(2, hard ? 10 : 6) };
    const va = a.l * a.w * a.h, vb = b.l * b.w * b.h, v = va + vb;
    if (hard && Math.random() < 0.4) {
      return {
        prompt: `Two cuboids together have a volume of ${v} cm³. Cuboid A is ${a.l} cm × ${a.w} cm × ${a.h} cm. What is the volume of cuboid B?`,
        answer: vb,
        choices: unitChoices(vb, [v - va + a.l, va, v, vb + a.w], 'cm³'),
        explanation: `Cuboid A: ${a.l} × ${a.w} × ${a.h} = ${va} cm³. Cuboid B: ${v} − ${va} = ${vb} cm³.`,
      };
    }
    return {
      prompt: 'What is the total volume of the two cuboids?',
      visual: twoBlocksSvg(a, b),
      answer: v,
      choices: unitChoices(v, [va, vb, (a.l + b.l) * a.w * Math.max(a.h, b.h), v + a.w, va * 2], 'cm³'),
      explanation: `A: ${a.l} × ${a.w} × ${a.h} = ${va} cm³. B: ${b.l} × ${b.w} × ${b.h} = ${vb} cm³. Total: ${va} + ${vb} = ${v} cm³.`,
    };
  },
};

const BY_LEVEL = {
  1: () => KINDS.name(),
  2: () => KINDS.symmetry(),
  3: () => KINDS.diagonals(),
  4: () => KINDS.angle(),
  5: () => KINDS.perimeter(),
  6: () => KINDS.area(),
  7: () => KINDS.volume(),
  8: () => pick([KINDS.diagonals, KINDS.angle, KINDS.symmetry])(),
  9: () => (Math.random() < 0.5 ? KINDS.perimeter(true) : KINDS.area(true)),
  10: () => (Math.random() < 0.5 ? KINDS.volume(true) : KINDS.perimeter(true)),
};

// Read aloud: "cm²" -> "square centimetres".
const say = t => t.replace(/cm²/g, 'square centimetres').replace(/cm³/g, 'cubic centimetres').replace(/(\d) cm\b/g, '$1 centimetres');

export default {
  id: 'y5_polygon',
  mode: 'y5',
  name: 'Polygon Lab',
  topic: 'Polygons, angles & combined shapes',
  icon: 'hexagon',
  hue: 30,
  gameType: 'choice',
  generate(level) {
    const lv = level > 1 && Math.random() < 0.35 ? rand(1, level - 1) : level;
    const q = BY_LEVEL[lv]();
    return { ...q, speak: q.speak || say(q.prompt) };
  },
};
