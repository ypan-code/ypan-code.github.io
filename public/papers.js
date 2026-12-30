const ball = (wip, sphere) => `<svg viewBox="-50 -50 100 100"><path class="${wip ? 'dash' : ''}" d="M-50 0a50 50 0 1 1 100 0a50 50 0 1 1 -100 0"/>${sphere ? '<path class="hair" d="M-50 0A50 12 0 0 0 50 0"/><path class="hair dot" d="M-50 0A50 12 0 0 1 50 0"/>' : ''}</svg>`;
// Papers page: a paper opened by its link, as from the home page, stands in the middle of the screen with everything else
// faint. A bar above its title leads back to the picture, and shows or fades the other papers.
const root = document.documentElement;
const bar = Object.assign(document.createElement('div'), { className: 'bar', innerHTML: '<a>← Back</a><button type="button"></button>' });
const [back, other] = bar.children;
const fade = on => { root.classList.toggle('focus', on); other.textContent = on ? 'Show all papers' : 'Show only this paper'; };
function focus() {
  const e = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), on = !!e && e.matches('article');
  document.querySelectorAll('.t').forEach(x => x.classList.remove('t'));
  fade(on);
  if (!on) return bar.remove();
  e.classList.add('t');
  e.prepend(bar);
  back.href = './#from-' + e.closest('section').id;
  root.classList.add('room');
  // The margin puts it in the middle, also when the browser itself goes to the paper; a long one starts at its title
  e.style.scrollMarginTop = Math.max(84, (innerHeight - e.offsetHeight) / 2) + 'px';
  e.scrollIntoView({ block: 'start', behavior: 'instant' });
}
// The same names on this page: the title, and a circle around it that shows only on the way
function catchTitle() {
  const h = document.querySelector('.t h3');
  if (!h) return () => {};
  const ring = Object.assign(document.createElement('i'), { className: 'ring', innerHTML: ball(!h.closest('.t').querySelector('.ax'), h.closest('.t').id !== 'vi') }), text = document.createRange();
  text.selectNodeContents(h);
  const box = text.getBoundingClientRect(), t = h.closest('.t').getBoundingClientRect();
  Object.assign(ring.style, { left: (box.left - t.left + box.width / 2 - 150) + 'px', top: (box.top - t.top + box.height / 2) + 'px' });
  h.after(ring);
  h.style.viewTransitionName = 'title';
  return () => { ring.remove(); h.style.viewTransitionName = ''; };
}
other.onclick = () => fade(!root.classList.contains('focus'));
// A click anywhere else, or Escape, shows the other papers too
addEventListener('click', e => { if (bar.isConnected && !e.target.closest('.t, a')) fade(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.isConnected) fade(false); });
addEventListener('hashchange', focus);
focus();
document.fonts?.ready.then(focus);
const during = (e, start) => { const end = start(); e.viewTransition.finished.finally(end); addEventListener('pagehide', end, { once: true }); };
const isHome = url => url && /\/(index\.html)?$/.test(new URL(url).pathname);
addEventListener('pageswap', e => { if (e.viewTransition && isHome(e.activation?.entry.url)) during(e, catchTitle); });
addEventListener('pagereveal', e => { if (e.viewTransition && isHome(window.navigation?.activation?.from?.url)) during(e, catchTitle); });
// The address is put together only when someone presses it, so that crawlers do not find it in the page
document.querySelectorAll('.mail').forEach(a => a.onclick = e => { e.preventDefault(); location.href = 'mai' + 'lto:' + ['yijiepan', ['usc', 'edu'].join('.')].join(String.fromCharCode(64)); });
