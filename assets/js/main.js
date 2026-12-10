/* Daniel Tuccillo: site interactions. Vanilla JS, no dependencies.
   Motion is transform and opacity only, and all of it stands down for reduced motion. */
(function () {
  'use strict';
  var root = document.documentElement;
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Mobile menu
  function setMenu(open) {
    if (!toggle || !header) return;
    header.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (toggle) toggle.addEventListener('click', function () { setMenu(!header.classList.contains('nav-open')); });
  if (nav) nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });

  // Header turns solid once you leave the top
  function onScrollHeader() { if (header) header.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // Hero name: split into letters for the entrance
  var name = document.querySelector('.hero-name');
  if (name && !reduce) {
    var i = 0;
    name.querySelectorAll('.w').forEach(function (word) {
      var text = word.textContent;
      word.textContent = '';
      Array.prototype.forEach.call(text, function (ch) {
        var s = document.createElement('span');
        s.className = 'l'; s.style.setProperty('--i', String(i++)); s.setAttribute('aria-hidden', 'true');
        s.textContent = ch; word.appendChild(s);
      });
    });
  }

  // Flow line: the travelling dot needs the line's real width
  function sizeFlow() {
    var flow = document.querySelector('.flow');
    if (flow) flow.style.setProperty('--flow-w', Math.max(0, flow.clientWidth - 38) + 'px');
  }
  sizeFlow();
  window.addEventListener('resize', sizeFlow);

  if (reduce || !('IntersectionObserver' in window)) {
    root.classList.add('go-in');
    document.querySelectorAll('.rise, .rule, .flow').forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  // Entrance
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('go-in'); }); });

  // Reveals on scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  document.querySelectorAll('.rise, .rule, .flow').forEach(function (el) { io.observe(el); });

  // Hero parallax: each window drifts at its own depth while the hero is on screen
  var stage = document.querySelector('.stage.parallax');
  if (stage) {
    var layers = Array.prototype.slice.call(stage.querySelectorAll('[data-depth]'));
    var ticking = false, visible = true;
    setTimeout(function () { stage.classList.add('settled'); }, 2200);
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0 }).observe(stage);
    var update = function () {
      ticking = false;
      if (!visible) return;
      var y = window.scrollY;
      layers.forEach(function (el) { el.style.setProperty('--py', (y * parseFloat(el.dataset.depth || '0') * -1).toFixed(1) + 'px'); });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  }
})();
