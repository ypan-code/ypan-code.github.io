// The pictures on the home page, one for each field. In all of them a paper is a circle, larger the longer it took and
// dashed while it is in progress, and red marks closed orbits and points where something concentrates.
// To add a paper: add its circle to the picture here, its title to that field in index.html (data-k is the circle's k),
// and an <article> with the same id in papers.html.
const $ = id => document.getElementById(id);
// On a phone each circle carries the letter of its paper in the list below the picture
const label = (k, x, y) => `<text x="${x}" y="${y + 9}">${document.querySelector(`article[data-k="${k}"]`).dataset.label}</text>`;
const link = (k, id, x, y, r) => `<a href="./papers.html#${id}" tabindex="-1" data-k="${k}"><circle cx="${x}" cy="${y}" r="${r}"/></a>`;
// A sphere is its equator and one meridian, which turns
const turning = [];
const sphere = (x, y, r) => `<path class="hair" d="M${x - r} ${y}A${r} ${r * .24} 0 0 0 ${x + r} ${y}"/><path class="hair dot" d="M${x - r} ${y}A${r} ${r * .24} 0 0 1 ${x + r} ${y}"/><path class="hair" id="m${turning.push([x, y, r]) - 1}"/>`;
const node = (x, y) => `<circle class="node" cx="${x}" cy="${y}" r="4"/>`;

// 1. Contact topology: a two-level holomorphic building between Reeb orbits. Papers are spheres that have bubbled off.
const NS = 44; // half the width of a cylinder
// k, id, in progress?, side, wall x, height, radius, neck size
const bubbles = [
  [1, 'pa', 0, 1, 324, 135, 94, 12],
  [0, 'my', 0, -1, 146, 400, 73, 14],
  [3, 'tq', 1, 1, 414, 385, 40, 10],
];
// Each wall runs straight down from y0 to y1 past its bubbles (places in the list above), then follows the tail
const walls = [
  [236, 36, 180, 'C236 256 146 232 146 290', []],
  [324, 36, 180, 'C324 256 414 232 414 290', [0]],
  [234, 290, 290, 'C234 212 326 212 326 290', []],
  [146, 336, 470, '', [1]],
  [234, 336, 470, '', []],
  [414, 336, 430, 'C414 498 326 498 326 430L326 336', [2]],
];
const orbit = (x, y, positive) => `<path class="orbit" d="M${x - NS} ${y}A${NS} 11 0 0 0 ${x + NS} ${y}"/><path class="orbit ${positive ? '' : 'dot'}" d="M${x - NS} ${y}A${NS} 11 0 0 1 ${x + NS} ${y}"/>`;
const matched = (x, a, b) => `<path class="hair dot" d="M${x - NS} ${a}V${b}M${x + NS} ${a}V${b}"/>` + orbit(x, a) + orbit(x, b, true);
$('level0').innerHTML = orbit(280, 36, true) + matched(190, 290, 336) + matched(370, 290, 336) + orbit(190, 470)
  + walls.map((_, i) => `<path id="w${i}"/><path id="d${i}" class="dash"/>`).join('')
  + '<path class="sweep" id="sweep"/><path class="sweep dot" id="behind"/>'
  + bubbles.map(([k, id, wip, s, wx, y, r]) => sphere(wx + s * r, y, r) + (wip ? '' : node(wx, y)) + link(k, id, wx + s * r, y, r) + label(k, wx + s * r, y - r * .62)).join('');

// Necks are arcs tangent to the wall and to the bubble, so a node is where they shrink to nothing
function shape([x, y0, y1, tail, on], pinch) {
  let d = `M${x} ${y0}`, dashed = '';
  for (const k of on) {
    const [, , wip, s, , y, r, n] = bubbles[k], w = s < 0 ? 1 : 0, p = wip ? n * (1 - pinch) ** 2 : .02;
    const D = Math.sqrt(4 * r * p), cx = x + s * r, u = r / (r + p), tx = cx + (x + s * p - cx) * u, ty = D * u;
    const arc = `A${p} ${p} 0 0 ${w} ${tx} ${y - ty}A${r} ${r} 0 1 ${1 - w} ${tx} ${y + ty}A${p} ${p} 0 0 ${w} ${x} ${y + D}`;
    d += `L${x} ${y - D}`;
    if (wip) { dashed += `M${x} ${y - D}` + arc; d += `M${x} ${y + D}`; } else d += arc;
  }
  return [d + `L${x} ${y1}` + tail, dashed];
}

// Level sets of the height function run down the building: one loop, then two after the pair of pants, the right one closing up in the cap
const bezier = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
// Half the gap between a pair of mirror curves at height y, given the first curve's control points and which half of it to use
function reach(y, xs, ys, middle, down) {
  let a = 0, b = down ? .5 : 1;
  for (let i = 0; i < 20; i++) { const t = (a + b) / 2; if (bezier(...ys, t) < y) a = t; else b = t; }
  return Math.abs(bezier(...xs, a) - middle);
}
function loops(y) {
  if (y < 180) return [[280, NS]];
  if (y < 290) {
    const out = reach(y, [324, 324, 414, 414], [180, 256, 232, 290], 280);
    if (y < 231.5) return [[280, out]];
    // The arch runs up and then down, so its first half is searched upside down
    const arch = reach(-y, [326, 326, 234, 234], [-290, -212, -212, -290], 280, true);
    return [[280 - (out + arch) / 2, (out - arch) / 2], [280 + (out + arch) / 2, (out - arch) / 2]];
  }
  const cap = y < 430 ? NS : y < 481 ? reach(y, [414, 414, 326, 326], [430, 498, 498, 430], 370, true) : 0;
  return y < 470 ? [[190, NS], [370, cap]] : [[370, cap]];
}

// 2. Quantitative symplectic geometry: billiards in a regular pentagon. The orbit through the midpoints belongs to a family of
// closed orbits with parallel sides, all of the same length once it is run twice, and the picture sways through that family.
// Papers sit where the orbit bounces.
const at5 = (radius, turn) => [270 + radius * Math.sin(turn * Math.PI / 5), 262 - radius * Math.cos(turn * Math.PI / 5)];
const R = 208, inner = R * Math.cos(Math.PI / 5), corners = [0, 2, 4, 6, 8].map(t => at5(R, t));
const closed = points => 'M' + points.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z';
// The ten bounces of the orbit that hits the sides at a distance alternately before and after their midpoints
const bounces = off => Array.from({ length: 10 }, (_, i) => {
  const [x, y] = at5(inner, 2 * i + 1), a = (2 * i + 1) * Math.PI / 5, d = i % 2 ? -off : off;
  return [x + d * Math.cos(a), y + d * Math.sin(a)];
});
// k, id, in progress?, bounce (0 to 4, clockwise from the upper right), radius
const hits = [
  [2, 'vi', 0, 0, 54],
];
$('level1').innerHTML = `<path d="${closed(corners)}"/><path class="orbit" id="orbit"/>`
  + hits.map(([k, id, wip, b, r]) => {
    const [x, y] = at5(inner, 2 * b + 1), out = at5(inner + r * .52, 2 * b + 1);
    return `<path class="${wip ? 'dash' : ''}" d="M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0"/>` + link(k, id, x, y, r) + label(k, ...out);
  }).join('') + '<circle class="node" id="ball" r="7"/>';

// 3. Gauge theory: instantons on a 4-manifold X. The curvature of each concentrates at a point, and a 4-sphere bubbles off there.
// k, id, in progress?, x and y of the point on X, height of the sphere, radius
const instantons = [
  [4, 'bf', 1, 196, 348, 146, 40],
];
const hole = (x, y) => `<path d="M${x - 38} ${y - 6}Q${x} ${y + 26} ${x + 38} ${y - 6}M${x - 27} ${y + 3}Q${x} ${y - 18} ${x + 27} ${y + 3}"/>`;
$('level2').innerHTML = '<path d="M60 362C60 300 130 276 200 284C262 291 290 282 344 272C424 258 486 296 486 352C486 416 418 440 344 428C290 419 262 434 200 440C120 448 60 424 60 362Z"/>'
  + hole(300, 366) + hole(400, 344)
  + instantons.map(([k, id, wip, x, y, h, r]) => {
    // The rays are the cone over the sphere's rim, seen from the point
    const d = y - h, c = r / d, tx = r * Math.sqrt(1 - c * c), ty = h + r * c;
    return `<path class="hair" id="f${k}"/><path class="hair dot" d="M${x - tx} ${ty}L${x} ${y}L${x + tx} ${ty}"/>` + sphere(x, h, r)
      + `<path class="${wip ? 'dash' : ''}" d="M${x - r} ${h}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0"/>` + node(x, y) + link(k, id, x, h, r) + label(k, x, h - r * .62);
  }).join('');

// Everything that moves, at a time in seconds
function draw(time) {
  turning.forEach(([x, y, r], i) => {
    // Meridians cross the front from left to right, one after the other
    const w = r * -Math.cos((time * .35 + i * .3) % 1 * Math.PI);
    $('m' + i).setAttribute('d', `M${x} ${y - r}A${Math.abs(w)} ${r} 0 0 ${w > 0 ? 1 : 0} ${x} ${y + r}`);
  });

  // The necks of work in progress tighten and relax, and never close
  walls.forEach((w, i) => { const [d, e] = shape(w, .3 - .3 * Math.cos(time * 1.4)); $('w' + i).setAttribute('d', d); $('d' + i).setAttribute('d', e); });
  let front = '', back = '';
  for (const start of [0, .5]) {
    const y = 36 + 445 * ((time / 6 + start) % 1);
    for (const [x, w] of loops(y)) if (w > .5) { front += `M${x - w} ${y}A${w} ${w / 4} 0 0 0 ${x + w} ${y}`; back += `M${x - w} ${y}A${w} ${w / 4} 0 0 1 ${x + w} ${y}`; }
  }
  $('sweep').setAttribute('d', front); $('behind').setAttribute('d', back);

  // The ball runs at constant speed while the orbit sways
  const path = bounces(42 * Math.sin(time * .5)), sides = path.map((q, i) => Math.hypot(path[(i + 1) % 10][0] - q[0], path[(i + 1) % 10][1] - q[1]));
  $('orbit').setAttribute('d', closed(path));
  let left = (time / 9 % 1) * sides.reduce((a, b) => a + b), i = 0;
  while (i < 9 && left > sides[i]) left -= sides[i++];
  const u = Math.min(1, left / sides[i]), a = path[i], b = path[(i + 1) % 10];
  $('ball').setAttribute('cx', a[0] + (b[0] - a[0]) * u); $('ball').setAttribute('cy', a[1] + (b[1] - a[1]) * u);

  // Curvature runs into the point, and up the cone into the sphere that bubbles off
  instantons.forEach(([k, , , x, y, h, r]) => {
    let d = '';
    for (let n = 0; n < 5; n++) {
      const v = (time / 7 + n / 5) % 1, up = Math.max(0, v - .5) * 2, q = v < .5 ? 60 * (1 - 2 * v) : r * up, cy = y - (y - h) * up;
      if (q > .5) d += `M${x - q} ${cy}a${q} ${q * (v < .5 ? .42 : .42 - .18 * up)} 0 1 0 ${2 * q} 0a${q} ${q * (v < .5 ? .42 : .42 - .18 * up)} 0 1 0 ${-2 * q} 0`;
    }
    $('f' + k).setAttribute('d', d);
  });
}
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.home [data-k]').forEach(a => {
  const k = +a.dataset.k, text = document.querySelector(`article[data-k="${k}"]`);
  const on = v => text.classList.toggle('on', v);
  a.addEventListener('pointerenter', e => e.pointerType !== 'touch' && on(true));
  a.addEventListener('pointerleave', () => on(false));
  a.addEventListener('focusin', () => on(true));
  a.addEventListener('focusout', () => on(false));
});
// The home page is a stack of screens. Any scroll, swipe or key moves one whole screen at once.
const home = $('top'), paged = matchMedia('(min-height: 560px)');
const at = () => Math.round(home.scrollTop / home.clientHeight);
const go = i => home.scrollTo({ top: i * home.clientHeight, behavior: still.matches ? 'auto' : 'smooth' });
document.querySelector('.next').onclick = () => paged.matches ? go(1) : document.querySelector('.level').scrollIntoView();
// A trackpad keeps sending events after the fingers lift: only a new push counts
// A list too long for its place scrolls by itself first
const inList = (e, d) => { const l = e.target.closest?.('.list'); return l && l.scrollHeight > l.clientHeight + 1 && (d > 0 ? l.scrollTop + l.clientHeight < l.scrollHeight - 1 : l.scrollTop > 0); };
let time = 0, size = 0, busy = 0;
home.addEventListener('wheel', e => {
  if (!paged.matches || e.ctrlKey || inList(e, e.deltaY)) return;
  e.preventDefault();
  const now = performance.now(), a = Math.abs(e.deltaY), push = now - time > 150 || a > size + 4 || (a >= 50 && a >= size);
  time = now; size = a;
  if (a < 4 || !push || now < busy) return;
  busy = now + 750;
  go(at() + Math.sign(e.deltaY));
}, { passive: false });
let from = null;
home.addEventListener('touchstart', e => { from = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
home.addEventListener('touchmove', e => {
  if (from === null || !paged.matches) return;
  const d = from - e.touches[0].clientY;
  if (Math.abs(d) > 12 && inList(e, d)) from = null;
  else if (Math.abs(d) > 12) { go(at() + Math.sign(d)); from = null; }
}, { passive: true });
addEventListener('keydown', e => {
  if (!paged.matches || !home.clientHeight || e.ctrlKey || e.metaKey || e.altKey) return;
  const space = e.key === ' ' && !e.target.closest?.('a, button');
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? 9 : at() + (['ArrowDown', 'PageDown'].includes(e.key) || (space && !e.shiftKey) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) || space ? -1 : NaN);
  if (!Number.isNaN(to)) { e.preventDefault(); go(to); }
});
draw(1);
if (!still.matches) requestAnimationFrame(function tick(now) { draw(now / 1000); requestAnimationFrame(tick); });
