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
  e.scrollIntoView({ block: e.offsetHeight < innerHeight - 130 ? 'center' : 'start', behavior: 'instant' });
}
other.onclick = () => fade(!root.classList.contains('focus'));
// A click anywhere else, or Escape, shows the other papers too
addEventListener('click', e => { if (bar.isConnected && !e.target.closest('.t, a')) fade(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && bar.isConnected) fade(false); });
addEventListener('hashchange', focus);
focus();
document.fonts?.ready.then(focus);
// The address is put together only when someone presses it, so that crawlers do not find it in the page
document.querySelectorAll('.mail').forEach(a => a.onclick = e => { e.preventDefault(); location.href = 'mai' + 'lto:' + ['yijiepan', ['usc', 'edu'].join('.')].join(String.fromCharCode(64)); });
