// Post and glossary pages: table of contents and scrollable boxes.
(function () {
  // Code and tables wider than the column can be scrolled by keyboard too.
  var boxes = document.querySelectorAll('.post pre code, .post .table-scroll');
  function markScrollable() {
    boxes.forEach(function (box) {
      if (box.scrollWidth > box.clientWidth) {
        box.tabIndex = 0;
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', box.tagName === 'CODE' ? 'Code' : 'Table');
      } else {
        box.removeAttribute('tabindex');
        box.removeAttribute('role');
        box.removeAttribute('aria-label');
      }
    });
  }
  // After the highlighter and the fonts, which both change widths.
  window.addEventListener('load', markScrollable);
  window.addEventListener('resize', markScrollable);

  var toc = document.querySelector('.toc');
  if (!toc) return;

  // Open beside the article on wide screens, collapsed above it otherwise.
  var wide = window.matchMedia('(min-width: 80em)');
  var summary = toc.querySelector('summary');
  function placeToc() {
    toc.open = wide.matches;
    if (wide.matches) summary.tabIndex = -1;
    else summary.removeAttribute('tabindex');
  }
  wide.addListener(placeToc);
  placeToc();

  var links = Array.prototype.slice.call(toc.querySelectorAll('a'));
  var headings = links.map(function (link) {
    return document.getElementById(decodeURIComponent(link.hash.slice(1)));
  });

  function mark(current) {
    links.forEach(function (link) {
      if (link === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  if (window.CSS && CSS.supports('scroll-target-group: auto')) {
    // CSS tracks the section; copy it to aria-current for screen readers.
    var queued = false;
    var sync = function () {
      queued = false;
      mark(toc.querySelector('a:target-current'));
    };
    window.addEventListener('scroll', function () {
      // The next task after a frame: :target-current is up to date by then.
      if (!queued) { queued = true; requestAnimationFrame(function () { setTimeout(sync); }); }
    }, { passive: true });
    window.addEventListener('scrollend', sync);
    window.addEventListener('load', sync);
  } else if ('IntersectionObserver' in window) {
    // The current section is the last heading above a line 30% down the screen.
    // The tall top margin keeps passed headings "intersecting", so a jump
    // past several of them is still noticed.
    var passed = [];
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        passed[headings.indexOf(entry.target)] = entry.isIntersecting;
      });
      mark(links[passed.lastIndexOf(true)]);
    }, { rootMargin: '1000000px 0px -70% 0px' });
    headings.forEach(function (heading) { if (heading) observer.observe(heading); });
  }
})();
