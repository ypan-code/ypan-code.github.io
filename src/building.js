// The holomorphic building on the home page. To add a paper: add a bubble here and an <article> with the same id in papers.html.
const $ = id => document.getElementById(id);
const NS = 44; // half the width of a cylinder

// id, label, in progress?, side, wall x, height, radius, neck size, label x, label y, label anchor
const bubbles = [
  ['my', 'Montgomery-Yang', 0, -1, 236, 130, 58, 14, 226, 58, 'end'],
  ['pa', 'Pseudo-Anosov', 0, 1, 324, 262, 48, 12, 336, 200, 'start'],
  ['vi', 'Viterbo', 0, 1, 414, 636, 64, 14, 426, 558, 'start'],
  ['tq', 'TQFT', 1, -1, 146, 628, 38, 10, 134, 578, 'end'],
  ['bf', 'Bauer-Furuta', 1, -1, 236, 1010, 50, 12, 226, 948, 'end'],
];
// section of papers.html, x, y, lines
const fields = [
  ['contact', 426, 74, ['Contact topology', 'and Reeb dynamics']],
  ['symplectic', 426, 800, ['Symplectic and', 'convex geometry']],
  ['gauge', 426, 1010, ['Gauge theory']],
];
// Each wall runs straight down from y0 to y1 past its bubbles, then follows the tail
const walls = [
  [236, 36, 330, 'C236 420 146 390 146 480', [0]],
  [324, 36, 330, 'C324 420 414 390 414 480', [1]],
  [234, 480, 480, 'C234 396 326 396 326 480', []],
  [146, 526, 714, 'C146 806 236 776 236 866', [3]],
  [414, 526, 714, 'C414 806 324 776 324 866', [2]],
  [234, 526, 680, 'C234 748 326 748 326 680L326 526', []],
  [236, 912, 1086, 'C236 1146 324 1146 324 1086L324 912', [4]],
];
const orbit = (x, y, positive) => `<path class="orbit" d="M${x - NS} ${y}A${NS} 11 0 0 0 ${x + NS} ${y}"/><path class="orbit ${positive ? '' : 'dot'}" d="M${x - NS} ${y}A${NS} 11 0 0 1 ${x + NS} ${y}"/>`;
const matched = (x, a, b) => `<path class="hair dot" d="M${x - NS} ${a}V${b}M${x + NS} ${a}V${b}"/>` + orbit(x, a) + orbit(x, b, true);
const pinch = bubbles.map(() => 0); // 0: smooth neck, 1: node

$('building').innerHTML = orbit(280, 36, true) + matched(190, 480, 526) + matched(370, 480, 526) + matched(280, 866, 912)
  + walls.map((_, i) => `<path id="w${i}"/><path id="d${i}" class="dash"/>`).join('')
  + fields.map(([id, x, y, t]) => `<a class="field" href="./papers.html#${id}"><text x="${x}" y="${y}">${t.map((s, i) => `<tspan x="${x}" dy="${i ? 30 : 0}">${s}</tspan>`).join('')}</text></a>`).join('')
  + bubbles.map(([id, name, , s, wx, y, r, , a, b, t], k) => {
    const x = wx + s * r, q = r * .24;
    return `<path class="hair" d="M${x - r} ${y}A${r} ${q} 0 0 0 ${x + r} ${y}"/><path class="hair dot" d="M${x - r} ${y}A${r} ${q} 0 0 1 ${x + r} ${y}"/><a href="./papers.html#${id}" data-k="${k}"><circle cx="${x}" cy="${y}" r="${r + 8}"/><text x="${a}" y="${b}" text-anchor="${t}">${name}</text></a><circle class="node" id="n${k}" cx="${wx}" cy="${y}" r="5" opacity="0"/>`;
  }).join('');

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
let sel = 0, held = false;
function draw() {
  walls.forEach((w, i) => { const [d, e] = shape(w); $('w' + i).setAttribute('d', d); $('d' + i).setAttribute('d', e); });
  pinch.forEach((v, k) => $('n' + k).setAttribute('opacity', Math.max(0, (v - .86) / .14)));
  // Energy density: a fixed background plus a bump whose scale goes to zero at the node
  const t = pinch[sel], l = .5 * (1 - t) ** 1.6 + .012, H = Math.min(40, 7 / l);
  let d = '';
  for (let i = 0; i <= 400; i++) { const u = (i / 200 - 1) * 2.2; d += (i ? 'L' : 'M') + i / 2 + ' ' + (55 - 13 / (1 + u * u * .9) ** 2 - H * (l * l / (l * l + u * u)) ** 2).toFixed(2); }
  $('curve').setAttribute('d', d);
}
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('#building a[data-k]').forEach(a => {
  const on = v => { held = v; if (v) sel = +a.dataset.k; if (still.matches) { pinch.fill(0); if (v) pinch[sel] = 1; draw(); } };
  a.onpointerenter = a.onfocus = () => on(true);
  a.onpointerleave = a.onblur = () => on(false);
});
// On a phone the profile fills the first screen. Only the top Reeb orbit shows below it, and the building draws itself downwards on scroll.
const narrow = matchMedia('(max-width: 820px)'), fig = $('building');
function reveal() {
  if (!narrow.matches || still.matches) { fig.style.clipPath = ''; return; }
  const b = fig.getBoundingClientRect(), vh = innerHeight, end = document.documentElement.scrollHeight - vh;
  const left = Math.max(0, end - scrollY), line = vh * (1 - .3 * Math.min(1, left / 220));
  const vhPeek = 104; // what shows below the profile before any scrolling
  const shown = Math.max(vhPeek, line - b.top);
  fig.style.clipPath = shown < b.height ? `inset(-40px -60px ${b.height - shown}px -60px)` : '';
  // With no pointer, the bubble in the middle of the screen is the one that splits off
  const mid = (vh * .45 - b.top) * 1140 / b.height + 14;
  let best = 0;
  bubbles.forEach((q, k) => { if (Math.abs(q[5] - mid) < Math.abs(bubbles[best][5] - mid)) best = k; });
  if (!held) sel = best;
}
addEventListener('scroll', reveal, { passive: true });
addEventListener('resize', reveal);
reveal();
let last = 0, phase = 0;
function tick(now) {
  const dt = Math.min(50, now - last); last = now;
  if (!still.matches) {
    if (!held) { phase += dt * .00013; if (!narrow.matches) sel = Math.floor(phase) % bubbles.length; }
    const u = phase % 1, w = held ? 1 : u < .25 ? 0 : u < .6 ? (u - .25) / .35 : u < .78 ? 1 : 1 - (u - .78) / .22, aim = w * w * (3 - 2 * w);
    pinch.forEach((v, k) => pinch[k] += ((k === sel ? aim : 0) - v) * (1 - Math.exp(-dt * .007)));
    draw();
  }
  requestAnimationFrame(tick);
}
draw();
requestAnimationFrame(tick);
