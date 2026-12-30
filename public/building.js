// The pictures on the home page, one for each field. In all of them a paper is a circle, larger the longer it took and
// dashed while it is in progress, and red marks closed orbits and points where something concentrates.
// To add a paper: add its circle to the picture here, its title to that field in index.html (data-k is the circle's k),
// and an <article> with the same id in papers.html.
const $ = id => document.getElementById(id);
// On a phone each circle carries the letter of its paper in the list below the picture
const label = (k, x, y) => `<text x="${x}" y="${y + 9}">${document.querySelector(`article[data-k="${k}"]`).dataset.label}</text>`;
const link = (k, id, x, y, r) => `<a href="./papers.html#${id}" tabindex="-1" data-k="${k}"><circle cx="${x}" cy="${y}" r="${r}"/></a>`;
// A sphere shows its equator. The lines that make up the circle of paper k carry data-p="k".
const sphere = (k, x, y, r) => `<path class="hair" data-p="${k}" d="M${x - r} ${y}A${r} ${r * .24} 0 0 0 ${x + r} ${y}"/><path class="hair dot" data-p="${k}" d="M${x - r} ${y}A${r} ${r * .24} 0 0 1 ${x + r} ${y}"/>`;
const node = (x, y) => `<circle class="node" cx="${x}" cy="${y}" r="4"/>`;

// 1. Contact topology: a two-level holomorphic building between Reeb orbits. Papers are spheres that have bubbled off.
const NS = 44; // half the width of a cylinder
// k, id, in progress?, side, wall x, height, radius, neck size
const bubbles = [
  [1, 'pa', 0, 1, 324, 135, 94, 12],
  [0, 'my', 0, -1, 146, 400, 73, 14],
  [3, 'tq', 1, 1, 414, 385, 40, 10],
];
// Each wall runs straight down from y0 to y1 past its work in progress (places in the list above), then follows the tail
const walls = [
  [236, 36, 180, 'C236 256 146 232 146 290', []],
  [324, 36, 180, 'C324 256 414 232 414 290', []],
  [234, 290, 290, 'C234 212 326 212 326 290', []],
  [146, 336, 470, '', []],
  [234, 336, 470, '', []],
  [414, 336, 430, 'C414 498 326 498 326 430L326 336', [2]],
];
const orbit = (x, y, positive) => `<path class="orbit" d="M${x - NS} ${y}A${NS} 11 0 0 0 ${x + NS} ${y}"/><path class="orbit ${positive ? '' : 'dot'}" d="M${x - NS} ${y}A${NS} 11 0 0 1 ${x + NS} ${y}"/>`;
const matched = (x, a, b) => `<path class="hair dot" d="M${x - NS} ${a}V${b}M${x + NS} ${a}V${b}"/>` + orbit(x, a) + orbit(x, b, true);
$('level0').innerHTML = orbit(280, 36, true) + matched(190, 290, 336) + matched(370, 290, 336) + orbit(190, 470)
  + walls.map((w, i) => `<path id="w${i}"/><path data-p="${bubbles[w[4][0]]?.[0]}" id="d${i}" class="dash"/>`).join('')
  + bubbles.map(([k, id, wip, s, wx, y, r]) => (wip ? sphere(k, wx + s * r, y, r) : `<path data-p="${k}" id="b${k}"/><path data-p="${k}" class="hair" id="e${k}"/><path data-p="${k}" class="hair dot" id="f${k}"/>` + node(wx, y)) + link(k, id, wx + s * r, y, r) + label(k, wx + s * r, y - r * .62)).join('');

// A neck is two arcs tangent to the wall and to the bubble
function shape([x, y0, y1, tail, on], pinch) {
  let d = `M${x} ${y0}`, dashed = '';
  for (const k of on) {
    const [, , , s, , y, r, n] = bubbles[k], w = s < 0 ? 1 : 0, p = n * (1 - pinch) ** 2;
    const D = Math.sqrt(4 * r * p), cx = x + s * r, u = r / (r + p), tx = cx + (x + s * p - cx) * u, ty = D * u;
    dashed += `M${x} ${y - D}A${p} ${p} 0 0 ${w} ${tx} ${y - ty}A${r} ${r} 0 1 ${1 - w} ${tx} ${y + ty}A${p} ${p} 0 0 ${w} ${x} ${y + D}`;
    d += `L${x} ${y - D}M${x} ${y + D}`;
  }
  return [d + `L${x} ${y1}` + tail, dashed];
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
    return `<path data-p="${k}" class="${wip ? 'dash' : ''}" d="M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0"/>` + link(k, id, x, y, r) + label(k, ...out);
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
    return `<path class="hair dot" id="c${k}"/><path data-p="${k}" class="hair" id="e${k}"/><path data-p="${k}" class="hair dot" id="f${k}"/><path data-p="${k}" class="${wip ? 'dash' : ''}" id="b${k}"/>`
      + node(x, y) + link(k, id, x, h, r) + label(k, x, h - r * .62);
  }).join('');

// A sphere gives a little for five seconds, then rests for nine
const give = t => { const u = Math.min(1, (t + 28) % 14 / 5); return .06 * Math.sin(Math.PI * u) ** 2 * Math.sin(2 * Math.PI * u); };
// Everything that moves, at a time in seconds
function draw(time) {
  // The necks of work in progress tighten and relax, and never close
  walls.forEach((w, i) => { const [d, e] = shape(w, .3 - .3 * Math.cos(time * 1.4)); $('w' + i).setAttribute('d', d); $('d' + i).setAttribute('d', e); });
  // Finished spheres take turns to give a little, and keep touching the wall at the node
  bubbles.filter(b => !b[2]).forEach(([k, , , s, wx, y, r], i) => {
    const e = give(time - 5 * i);
    const a = r * (1 + e), b = r * (1 - e), left = wx + s * a - a;
    $('b' + k).setAttribute('d', `M${left} ${y}a${a} ${b} 0 1 1 ${2 * a} 0a${a} ${b} 0 1 1 ${-2 * a} 0`);
    $('e' + k).setAttribute('d', `M${left} ${y}a${a} ${r * .24} 0 0 0 ${2 * a} 0`);
    $('f' + k).setAttribute('d', `M${left} ${y}a${a} ${r * .24} 0 0 1 ${2 * a} 0`);
  });

  // The ball runs at constant speed while the orbit sways
  const path = bounces(42 * Math.sin(time * .2)), sides = path.map((q, i) => Math.hypot(path[(i + 1) % 10][0] - q[0], path[(i + 1) % 10][1] - q[1]));
  $('orbit').setAttribute('d', closed(path));
  let left = (time / 22 % 1) * sides.reduce((a, b) => a + b), i = 0;
  while (i < 9 && left > sides[i]) left -= sides[i++];
  const u = Math.min(1, left / sides[i]), a = path[i], b = path[(i + 1) % 10];
  $('ball').setAttribute('cx', a[0] + (b[0] - a[0]) * u); $('ball').setAttribute('cy', a[1] + (b[1] - a[1]) * u);

  // The sphere that bubbles off gives a little too. The rays are the cone over its rim, seen from the point.
  instantons.forEach(([k, , , x, y, h, r]) => {
    const e = give(time), a = r * (1 + e), b = r * (1 - e), c = b / (y - h), tx = a * Math.sqrt(1 - c * c), ty = h + b * c;
    $('c' + k).setAttribute('d', `M${x - tx} ${ty}L${x} ${y}L${x + tx} ${ty}`);
    $('b' + k).setAttribute('d', `M${x - a} ${h}a${a} ${b} 0 1 1 ${2 * a} 0a${a} ${b} 0 1 1 ${-2 * a} 0`);
    $('e' + k).setAttribute('d', `M${x - a} ${h}a${a} ${r * .24} 0 0 0 ${2 * a} 0`);
    $('f' + k).setAttribute('d', `M${x - a} ${h}a${a} ${r * .24} 0 0 1 ${2 * a} 0`);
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
// Coming back from a paper, as #from-contact, opens on the screen of its field
const land = () => { const i = ['contact', 'symplectic', 'gauge'].indexOf(location.hash.slice(6)); home.scrollTo({ top: i < 0 ? 0 : paged.matches ? (i + 1) * home.clientHeight : 0, behavior: 'instant' }); if (i >= 0 && !paged.matches) document.querySelectorAll('.level')[i].scrollIntoView(); };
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
// Opening a paper and coming back. Gives the circle of a paper and its title the names that the transition follows, and
// returns what takes them off again.
function lift(id) {
  still.matches || draw(clock);
  const a = document.querySelector(`.part a[href$="#${id}"]`);
  if (!a) return () => {};
  const k = a.dataset.k, title = document.querySelector(`.level article[data-k="${k}"] h3`), hidden = [...document.querySelectorAll(`[data-p="${k}"]`)];
  const circle = a.querySelector('circle'), at0 = circle.getBoundingClientRect(), width = at0.width, svg = a.closest('svg').getBoundingClientRect(), [x, y, r] = ['cx', 'cy', 'r'].map(n => +circle.getAttribute(n));
  // On whole pixels, where the browser also puts the picture, so that the circle does not shift by a hair when it lands
  const left = at0.left - svg.left + Math.round(svg.left), top = at0.top - svg.top + Math.round(svg.top);
  const X = Math.floor(left), Y = Math.floor(top), size = Math.ceil(width) + 1, u = 2 * r / width;
  const fly = Object.assign(document.createElement('div'), { className: 'fly', innerHTML: `<svg viewBox="${x - r - (left - X) * u} ${y - r - (top - Y) * u} ${size * u} ${size * u}">${hidden.map(e => `<path class="${e.getAttribute('class') || ''}" d="${e.getAttribute('d')}"/>`).join('')}</svg>` });
  Object.assign(fly.style, { left: X + 'px', top: Y + 'px', width: size + 'px', height: size + 'px' });
  document.body.append(fly);
  hidden.forEach(e => e.style.visibility = 'hidden');
  title.style.viewTransitionName = 'title';
  return () => { fly.remove(); hidden.forEach(e => e.style.visibility = ''); title.style.viewTransitionName = ''; };
}
// The pictures rest while a circle is on its way, and a circle that comes back finds its place at rest
let clock = 1, last = 0;
const rest = () => { clock = 11; };
draw(clock);
if (!still.matches) requestAnimationFrame(function tick(now) { if (!document.querySelector('.fly')) draw(clock += Math.min(.1, (now - last) / 1000)); last = now; requestAnimationFrame(tick); });
if (location.hash) land();
const idIn = url => /papers\.html#(\w+)$/.exec(url || '')?.[1];
const during = (e, start) => { const end = start(); e.viewTransition.finished.finally(end); addEventListener('pagehide', end, { once: true }); };
addEventListener('pageswap', e => { const id = idIn(e.activation?.entry.url); if (e.viewTransition && id) during(e, () => lift(id)); });
addEventListener('pagereveal', e => { const id = idIn(window.navigation?.activation?.from?.url); if (e.viewTransition && id) { rest(); during(e, () => lift(id)); } });
// The address is put together only when someone presses it, so that crawlers do not find it in the page
document.querySelectorAll('.mail').forEach(a => a.onclick = e => { e.preventDefault(); location.href = 'mai' + 'lto:' + ['yijiepan', ['usc', 'edu'].join('.')].join(String.fromCharCode(64)); });
