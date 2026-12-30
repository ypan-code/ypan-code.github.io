// Papers page: a paper opened by its link, as from the home page, stands in the middle of the screen with everything else faint.
const root = document.documentElement;
function focus() {
  const e = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), on = !!e && e.matches('article');
  document.querySelectorAll('.t').forEach(x => x.classList.remove('t'));
  root.classList.toggle('focus', on);
  if (!on) return;
  e.classList.add('t');
  root.classList.add('room');
  e.scrollIntoView({ block: e.offsetHeight < innerHeight - 60 ? 'center' : 'start', behavior: 'instant' });
}
// A click anywhere else, or Escape, brings the whole page back
const leave = () => { if (root.classList.contains('focus')) { root.classList.remove('focus'); history.replaceState(null, '', location.pathname + location.search); } };
addEventListener('click', e => { if (!e.target.closest('.t, a')) leave(); });
addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
addEventListener('hashchange', focus);
focus();
document.fonts?.ready.then(focus);
