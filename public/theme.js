// Light or dark: follows the system until the button is pressed; pressing back to what the system has follows it again
(() => {
  const html = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  const show = t => {
    t ? html.dataset.theme = t : delete html.dataset.theme;
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.content = (t || (m.media.includes('dark') ? 'dark' : 'light')) === 'dark' ? '#121214' : '#ffffff');
  };
  show(saved());
  addEventListener('pageshow', e => e.persisted && show(saved()));
  addEventListener('storage', e => e.key === 'theme' && show(e.newValue));
  document.addEventListener('click', e => {
    if (!e.target.closest?.('.theme')) return;
    const system = dark.matches ? 'dark' : 'light', next = (html.dataset.theme || system) === 'dark' ? 'light' : 'dark', t = next === system ? null : next;
    try { t ? localStorage.setItem('theme', t) : localStorage.removeItem('theme'); } catch {}
    show(t);
  });
})();
