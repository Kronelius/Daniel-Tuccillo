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

// Each project keeps its own selected screen, captions and input state.
document.querySelectorAll('.gallery .showcase').forEach(function (showcase) {
  'use strict';
  const track = showcase.querySelector('.screens');
  const shots = [...track.children];
  const desktop = showcase.querySelector('button.desktop');
  const scenes = showcase.querySelectorAll('.scene');
  const index = showcase.querySelector('.index');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(shots.length - 1, n));
  const width = () => shots[0].getBoundingClientRect().width;
  const number = n => String(n).padStart(2, '0');
  showcase.querySelector('.position span:last-child').textContent = number(shots.length);

  let current = 0;
  let target = null;
  let settle;
  function nearest() {
    const size = width();
    return size ? clamp(Math.round(track.scrollLeft / size)) : current;
  }
  function show(n) {
    if (current === n) return;
    if (shots.includes(document.activeElement)) {
      shots[n].setAttribute('aria-hidden', 'false');
      shots[n].focus({ preventScroll: true });
    }
    current = n;
    shots.forEach((shot, i) => {
      if (shot.matches('button')) shot.tabIndex = i === n ? 0 : -1;
      shot.setAttribute('aria-hidden', String(i !== n));
      scenes[i].setAttribute('aria-hidden', String(i !== n));
    });
    index.textContent = number(n + 1);
  }

  function snap(n) {
    clearTimeout(settle);
    target = null;
    track.scrollTo({ left: n * width(), behavior: 'instant' });
    show(n);
  }

  // Preserve the selected screen when the phone frame changes size.
  let lastWidth = width();
  function resize() {
    const nextWidth = width();
    if (!nextWidth || nextWidth === lastWidth) return;
    lastWidth = nextWidth;
    snap(target ?? current);
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(track);
  else window.addEventListener('resize', resize);

  // Native swipes and trackpad scrolling can end between two scroll events.
  function settleSoon() {
    clearTimeout(settle);
    settle = setTimeout(() => {
      target = null;
      show(nearest());
    }, 160);
  }
  track.addEventListener('scroll', () => {
    const n = nearest();
    if (target === null || target === n) show(n);
    settleSoon();
  }, { passive: true });

  function move(n) {
    const to = (n + shots.length) % shots.length;
    if (reduced.matches || Math.abs(to - current) > 1) {
      // Skip intermediate screenshots on wraparound and Home/End.
      if (!reduced.matches && track.animate) {
        track.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 210, easing: 'ease-out' });
      }
      snap(to);
    } else {
      target = to;
      track.scrollTo({ left: to * width(), behavior: 'smooth' });
      settleSoon();
    }
  }
  function step(direction) { move((target ?? current) + direction); }
  showcase.querySelector('.prev').addEventListener('click', () => step(-1));
  showcase.querySelector('.next').addEventListener('click', () => step(1));
  showcase.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key === 'Escape' && showcase.dataset.large) {
      const active = showcase.dataset.large === 'desktop' ? desktop : shots[current];
      expand(null);
      active.focus({ preventScroll: true });
    } else if (showcase.dataset.large === 'desktop') return;
    else if (event.key === 'ArrowRight') step(1);
    else if (event.key === 'ArrowLeft') step(-1);
    else if (event.key === 'Home') move(0);
    else if (event.key === 'End') move(shots.length - 1);
    else return;
    event.preventDefault();
  });

  // Touch uses the native scroller. Give a mouse drag the same one-screen step.
  let drag;
  track.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { x: event.clientX, left: track.scrollLeft, slide: current };
    track.setPointerCapture(event.pointerId);
    track.style.scrollSnapType = 'none';
  });
  track.addEventListener('pointermove', event => {
    if (drag && event.pointerType === 'mouse') track.scrollLeft = drag.left + drag.x - event.clientX;
  });
  function finishDrag(event) {
    if (!drag || event.pointerType !== 'mouse') return;
    const dx = drag.x - event.clientX;
    const advance = event.type === 'pointerup' && Math.abs(dx) > Math.min(44, width() * .18);
    const to = clamp(drag.slide + (advance ? Math.sign(dx) : 0));
    drag = null;
    track.style.removeProperty('scroll-snap-type');
    move(to);
  }
  track.addEventListener('pointerup', finishDrag);
  track.addEventListener('pointercancel', finishDrag);
  track.addEventListener('lostpointercapture', finishDrag);

  // One slide per vertical wheel gesture. Let the page scroll past either end.
  let momentum = 0, lastWheel = 0, locked = false;
  track.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
    const direction = Math.sign(event.deltaY);
    const now = performance.now();
    if (now - lastWheel > 180 || direction !== Math.sign(momentum)) {
      locked = false;
      momentum = 0;
    }
    lastWheel = now;
    if (!locked && clamp(current + direction) === current) return;
    event.preventDefault();
    if (locked) return;
    momentum += event.deltaY * (event.deltaMode ? 32 : 1);
    if (Math.abs(momentum) >= 24) {
      locked = true;
      step(direction);
    }
  }, { passive: false });

  // Only PolishPoint has buttons for enlarging the screenshots.
  if (!desktop) return;
  const buttons = [desktop, ...shots];
  const labels = buttons.map(button => button.getAttribute('aria-label'));
  function expand(mode) {
    if (mode) showcase.dataset.large = mode;
    else delete showcase.dataset.large;
    buttons.forEach((button, i) => {
      const enlarged = mode === (button === desktop ? 'desktop' : 'phone');
      button.setAttribute('aria-expanded', String(enlarged));
      button.setAttribute('aria-label', enlarged ? 'Return to both screens' : labels[i]);
    });
    if (mode !== 'desktop') snap(current);
    const area = mode ? showcase : showcase.closest('article');
    const bounds = area.getBoundingClientRect();
    if (bounds.top < 68 || bounds.bottom > window.innerHeight) {
      area.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
    }
  }
  desktop.addEventListener('click', () => expand(showcase.dataset.large ? null : 'desktop'));

  // Native swipes cancel the pointer. Mouse drags can still dispatch a click.
  let down;
  track.addEventListener('pointerdown', event => { down = { x: event.clientX, y: event.clientY }; });
  track.addEventListener('pointercancel', () => { down = null; });
  track.addEventListener('click', event => {
    if (event.detail && (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6)) return;
    down = null;
    expand(showcase.dataset.large ? null : 'phone');
  });
});
