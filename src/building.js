// The holomorphic building on the home page. To add a paper: add a bubble here, its title to that level in index.html (data-k is its place in this list) and an <article> with the same id in papers.html.
const $ = id => document.getElementById(id);
const NS = 44; // half the width of a cylinder

// id, level, in progress?, side, wall x, height, radius, neck size
const bubbles = [
  ['my', 0, 0, -1, 236, 130, 58, 14],
  ['pa', 0, 0, 1, 324, 262, 48, 12],
  ['vi', 1, 0, 1, 414, 636, 64, 14],
  ['tq', 1, 1, -1, 146, 628, 38, 10],
  ['bf', 2, 1, -1, 236, 1010, 50, 12],
];
// Each wall runs straight down from y0 to y1 past its bubbles, then follows the tail
const walls = [
  [236, 36, 330, 'C236 420 146 390 146 480', [0], 0],
  [324, 36, 330, 'C324 420 414 390 414 480', [1], 0],
  [234, 480, 480, 'C234 396 326 396 326 480', [], 0],
  [146, 526, 714, 'C146 806 236 776 236 866', [3], 1],
  [414, 526, 714, 'C414 806 324 776 324 866', [2], 1],
  [234, 526, 680, 'C234 748 326 748 326 680L326 526', [], 1],
  [236, 912, 1086, 'C236 1146 324 1146 324 1086L324 912', [4], 2],
];
const orbit = (x, y, positive) => `<path class="orbit" d="M${x - NS} ${y}A${NS} 11 0 0 0 ${x + NS} ${y}"/><path class="orbit ${positive ? '' : 'dot'}" d="M${x - NS} ${y}A${NS} 11 0 0 1 ${x + NS} ${y}"/>`;
// Matching ends of two levels are joined by dotted lines that run off the screen
const ends = (x, y, positive) => `<path class="hair dot" d="M${x - NS} ${y}v${positive ? -900 : 900}M${x + NS} ${y}v${positive ? -900 : 900}"/>` + orbit(x, y, positive);
const orbits = [
  orbit(280, 36, true) + ends(190, 480) + ends(370, 480),
  ends(190, 526, true) + ends(370, 526, true) + ends(280, 866),
  ends(280, 912, true),
];
const pinch = bubbles.map(() => 0); // 0: smooth neck, 1: node

orbits.forEach((o, level) => {
  $('level' + level).innerHTML = o + walls.map((w, i) => w[5] === level ? `<path id="w${i}"/><path id="d${i}" class="dash"/>` : '').join('')
    + bubbles.map(([id, l, , s, wx, y, r], k) => {
      if (l !== level) return '';
      const x = wx + s * r, q = r * .24;
      return `<path class="hair" d="M${x - r} ${y}A${r} ${q} 0 0 0 ${x + r} ${y}"/><path class="hair dot" d="M${x - r} ${y}A${r} ${q} 0 0 1 ${x + r} ${y}"/><a href="./papers.html#${id}" tabindex="-1" data-k="${k}"><circle cx="${x}" cy="${y}" r="${r + 8}"/></a><circle class="node" id="n${k}" cx="${wx}" cy="${y}" r="4" opacity="0"/>`;
    }).join('');
});

// Necks are arcs tangent to the wall and to the bubble, so a node is where they shrink to nothing
function shape([x, y0, y1, tail, on]) {
  let d = `M${x} ${y0}`, dashed = '';
  for (const k of on) {
    const [, , wip, s, , y, r, n] = bubbles[k], w = s < 0 ? 1 : 0, p = Math.max(.02, n * (1 - pinch[k]) ** 2);
    const D = Math.sqrt(4 * r * p), cx = x + s * r, u = r / (r + p), tx = cx + (x + s * p - cx) * u, ty = D * u;
    const arc = `A${p} ${p} 0 0 ${w} ${tx} ${y - ty}A${r} ${r} 0 1 ${1 - w} ${tx} ${y + ty}A${p} ${p} 0 0 ${w} ${x} ${y + D}`;
    d += `L${x} ${y - D}`;
    if (wip) { dashed += `M${x} ${y - D}` + arc; d += `M${x} ${y + D}`; } else d += arc;
  }
  return [d + `L${x} ${y1}` + tail, dashed];
}
let held = -1; // the bubble under the pointer
let curve = 0; // the bubble whose energy density is drawn
function draw() {
  walls.forEach((w, i) => { const [d, e] = shape(w); $('w' + i).setAttribute('d', d); $('d' + i).setAttribute('d', e); });
  pinch.forEach((v, k) => $('n' + k).setAttribute('opacity', Math.max(0, (v - .86) / .14)));
  // Energy density: a fixed background plus a bump whose scale goes to zero at the node
  const t = pinch[curve], l = .5 * (1 - t) ** 1.6 + .012, H = Math.min(40, 7 / l);
  let d = '';
  for (let i = 0; i <= 400; i++) { const u = (i / 200 - 1) * 2.2; d += (i ? 'L' : 'M') + i / 2 + ' ' + (55 - 13 / (1 + u * u * .9) ** 2 - H * (l * l / (l * l + u * u)) ** 2).toFixed(2); }
  $('curve').setAttribute('d', d);
}
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.home [data-k]').forEach(a => {
  const k = +a.dataset.k, text = document.querySelector(`article[data-k="${k}"]`);
  const on = v => { held = v ? k : -1; text.classList.toggle('on', v); if (v && k < 2) curve = k; if (still.matches) { pinch.fill(0); if (v) pinch[k] = 1; draw(); } };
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
let time = 0, size = 0, busy = 0;
home.addEventListener('wheel', e => {
  if (!paged.matches || e.ctrlKey) return;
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
  if (Math.abs(d) > 12) { go(at() + Math.sign(d)); from = null; }
}, { passive: true });
addEventListener('keydown', e => {
  if (!paged.matches || !home.clientHeight || e.ctrlKey || e.metaKey || e.altKey) return;
  const space = e.key === ' ' && !e.target.closest?.('a, button');
  const to = e.key === 'Home' ? 0 : e.key === 'End' ? 9 : at() + (['ArrowDown', 'PageDown'].includes(e.key) || (space && !e.shiftKey) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) || space ? -1 : NaN);
  if (!Number.isNaN(to)) { e.preventDefault(); go(to); }
});
let last = 0, phase = 0;
function tick(now) {
  const dt = Math.min(50, now - last); last = now;
  if (!still.matches) {
    phase += dt * .00013;
    // Each level pinches its own bubbles in turn
    const u = phase % 1, w = u < .25 ? 0 : u < .6 ? (u - .25) / .35 : u < .78 ? 1 : 1 - (u - .78) / .22, turn = Math.floor(phase) % 2;
    if (held < 0) curve = turn;
    pinch.forEach((v, k) => {
      const level = bubbles[k][1], mates = bubbles.map((_, i) => i).filter(i => bubbles[i][1] === level), aim = held >= 0 && bubbles[held][1] === level ? +(k === held) : k === mates[turn % mates.length] ? w * w * (3 - 2 * w) : 0;
      pinch[k] += (aim - v) * (1 - Math.exp(-dt * .007));
    });
    draw();
  }
  requestAnimationFrame(tick);
}
draw();
requestAnimationFrame(tick);
