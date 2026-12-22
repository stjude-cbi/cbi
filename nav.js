// Overflow navigation: links that do not fit in the header move into a "More" drop-down.
(function () {
  var nav = document.getElementById('site-nav');
  var more = document.getElementById('more');
  var menu = document.getElementById('moreMenu');
  if (!nav || !more || !menu) return;
  var btn = more.querySelector('button');
  var label = more.querySelector('.more-label');
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));

  function layout() {
    links.forEach(function (a) { a.classList.remove('hid'); });
    more.classList.remove('on', 'open', 'act');
    menu.innerHTML = '';
    btn.setAttribute('aria-expanded', 'false');
    if (nav.scrollWidth <= nav.clientWidth + 1) return;
    more.classList.add('on');
    for (var i = links.length - 1; i >= 0 && nav.scrollWidth > nav.clientWidth + 1; i--) links[i].classList.add('hid');
    var hidden = links.filter(function (a) { return a.classList.contains('hid'); });
    hidden.forEach(function (a) {
      var c = a.cloneNode(true);
      c.classList.remove('hid');
      menu.appendChild(c);
    });
    label.textContent = hidden.length === links.length ? 'Menu' : 'More';
    if (hidden.some(function (a) { return a.getAttribute('aria-current') === 'page'; })) more.classList.add('act');
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    btn.setAttribute('aria-expanded', more.classList.toggle('open'));
  });
  function close() { more.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  menu.addEventListener('click', close);
  document.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', layout);
  layout();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
})();
