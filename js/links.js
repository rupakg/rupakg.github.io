// Links to other sites open in a new tab; links within this blog stay in the same tab.
(function () {
  var blogHosts = [location.hostname, 'rupakganguly.com', 'www.rupakganguly.com'];
  var notice = '(opens in new tab)';

  document.querySelectorAll('a[href]').forEach(function (link) {
    // mailto:, tel: and the like are left to the browser.
    if (!(link instanceof HTMLAnchorElement) || !/^https?:$/.test(link.protocol)) return;

    if (blogHosts.indexOf(link.hostname) !== -1) {
      if (link.target === '_blank') link.removeAttribute('target');
      return;
    }

    link.target = '_blank';
    link.relList.add('noopener');

    // aria-label replaces the link's content, so the notice has to go inside it.
    var label = link.getAttribute('aria-label');
    if (label) {
      link.setAttribute('aria-label', label + ' ' + notice);
    } else {
      var hidden = document.createElement('span');
      hidden.className = 'visually-hidden';
      hidden.textContent = ' ' + notice;
      link.appendChild(hidden);
    }

    // Marks text links for the arrow icon; image links get none.
    if (!link.querySelector('img, svg')) link.classList.add('external-link');
  });
})();
