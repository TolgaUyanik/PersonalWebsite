// Mobile nav toggle: flips .open on the link list and keeps aria-expanded in sync.
(function () {
  var btn = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (!btn || !links) return;

  function setOpen(open) {
    links.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  }

  btn.addEventListener('click', function () {
    setOpen(btn.getAttribute('aria-expanded') !== 'true');
  });
  function isOpen() { return links.classList.contains('open'); }
  // Close after choosing a link (same-page anchors), on a click outside the nav,
  // or on Escape (focus goes back to the toggle).
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', function (e) {
    if (isOpen() && !e.target.closest('.site-nav')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) { setOpen(false); btn.focus(); }
  });
})();

// Theme toggle. The inline <head> script already set data-theme before paint
// (saved choice, else the OS setting); this keeps it in sync afterwards.
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');
  var media = window.matchMedia('(prefers-color-scheme: dark)');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function saved() {
    try { return localStorage.getItem('theme'); } catch (e) { return null; }
  }

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#0f1114' : '#fafaf7');
    if (btn) {
      var next = theme === 'dark' ? 'light' : 'dark';
      // Turkish pages (lang="tr") get Turkish labels.
      var label = root.lang === 'tr'
        ? (next === 'dark' ? 'Koyu temaya geç' : 'Açık temaya geç')
        : 'Switch to ' + next + ' theme';
      btn.setAttribute('aria-label', label);
      btn.title = label;
    }
  }

  apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (btn) {
    btn.addEventListener('click', function () {
      var theme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(theme);
      try { localStorage.setItem('theme', theme); } catch (e) { /* private mode: choice lasts this page only */ }
    });
  }

  // Follow OS changes until the visitor makes an explicit choice.
  function onSystemChange(e) {
    var s = saved();
    if (s !== 'light' && s !== 'dark') apply(e.matches ? 'dark' : 'light');
  }
  // Safari < 14 only has the old addListener API.
  if (media.addEventListener) media.addEventListener('change', onSystemChange);
  else media.addListener(onSystemChange);
})();
