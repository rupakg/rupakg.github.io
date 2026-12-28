// Sun/moon switch. The page follows the system setting until the reader picks the
// other mode; the choice is then kept in localStorage. Picking the system's own
// mode clears it, so the page follows the system again. The head applies a stored
// choice before the page paints.
(function () {
  var button = document.querySelector('.theme-switch');
  // Without light-dark() the stylesheet stays light, so there is nothing to switch
  if (!button || !window.CSS || !CSS.supports('color', 'light-dark(#000, #fff)')) return;

  var root = document.documentElement;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  var colors = { light: '#ffffff', dark: '#14181b' };

  function current() {
    return root.getAttribute('data-theme') || (system.matches ? 'dark' : 'light');
  }

  function show() {
    var choice = root.getAttribute('data-theme');
    button.setAttribute('aria-checked', current() === 'dark');
    Array.prototype.forEach.call(metas, function (meta) {
      var own = meta.media.indexOf('dark') > -1 ? 'dark' : 'light';
      meta.content = colors[choice || own];
    });
  }

  function apply(choice) {
    var before = current();
    if (choice === 'light' || choice === 'dark') root.setAttribute('data-theme', choice);
    else root.removeAttribute('data-theme');
    show();
    // Disqus picks its colors when it loads
    if (current() !== before && window.DISQUS) window.DISQUS.reset({ reload: true });
  }

  button.addEventListener('click', function () {
    var target = current() === 'dark' ? 'light' : 'dark';
    var choice = target === (system.matches ? 'dark' : 'light') ? null : target;
    try {
      if (choice) localStorage.setItem('theme', choice);
      else localStorage.removeItem('theme');
    } catch (e) {}
    apply(choice);
  });

  // Another tab changed the choice
  window.addEventListener('storage', function (event) {
    if (event.key === 'theme' || event.key === null) apply(event.newValue);
  });

  var changed = function () {
    show();
    if (!root.getAttribute('data-theme') && window.DISQUS) window.DISQUS.reset({ reload: true });
  };
  if (system.addEventListener) system.addEventListener('change', changed);
  else system.addListener(changed);

  show();
  button.hidden = false;
})();
