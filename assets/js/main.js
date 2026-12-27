/* Navigation and project galleries. */
(function () {
  'use strict';
  var header = document.querySelector('.site-header');

  // Footer year
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Keep the link to #contact as a fallback when scripts are unavailable.
  const link = header.querySelector('.reach');
  const contact = document.createElement('button');
  const card = document.getElementById('contact-card');
  const guard = document.querySelector('.contact-guard');
  const close = card.querySelector('.contact-close');

  contact.type = 'button';
  contact.className = 'reach';
  contact.setAttribute('aria-expanded', 'false');
  contact.setAttribute('aria-controls', card.id);
  contact.setAttribute('aria-label', 'Contact');
  contact.append(...link.childNodes);
  link.replaceWith(contact);

  // Keep the pointer centered on Contact even when the card meets the window edge.
  function placeContact() {
    const rect = contact.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const width = card.offsetWidth;
    const maxLeft = document.documentElement.clientWidth - width - 12;
    const left = Math.max(12, Math.min(center - width / 2, maxLeft));
    card.style.setProperty('--card-left', left + 'px');
    card.style.setProperty('--card-top', rect.bottom + 12 + 'px');
    card.style.setProperty('--point', center - left + 'px');
  }

  function showContact(open, restoreFocus = true) {
    if (open) {
      placeContact();
      card.querySelector('.contact-body').scrollTop = 0;
    }
    contact.setAttribute('aria-expanded', String(open));
    header.classList.toggle('contact-open', open);
    guard.hidden = !open;
    card.inert = !open;
    if (open) close.focus({ preventScroll: true });
    else if (restoreFocus) contact.focus({ preventScroll: true });
  }

  contact.addEventListener('click', () => showContact(card.inert));
  guard.addEventListener('click', () => showContact(false));
  card.addEventListener('click', function (event) {
    if (event.target.closest('a, .contact-close')) showContact(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !card.inert) showContact(false);
  });
  document.addEventListener('focusin', function (event) {
    if (!card.inert && !card.contains(event.target) && event.target !== contact) {
      showContact(false, false);
    }
  });
  function reposition() { if (!card.inert) placeContact(); }
  window.addEventListener('resize', reposition);
  document.fonts.ready.then(reposition);

  // The arrow beside Work opens Games, Agents and Workflow Automations. Work itself still goes to the apps.
  const more = header.querySelector('.work-more');
  const workMenu = document.getElementById('work-menu');
  function showWork(open) {
    more.setAttribute('aria-expanded', String(open));
    workMenu.inert = !open;
  }
  more.addEventListener('click', () => showWork(workMenu.inert));
  document.addEventListener('click', event => {
    if (!workMenu.inert && !more.contains(event.target)) showWork(false);
  });
  document.addEventListener('focusin', event => {
    if (!workMenu.inert && !more.parentElement.contains(event.target)) showWork(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || workMenu.inert) return;
    showWork(false);
    more.focus({ preventScroll: true });
  });
  // Closed before the browser keeps the page for Back.
  window.addEventListener('pagehide', () => showWork(false));

  // On phones the bar stays usable above the menu. Leave the splash and desktop alone.
  const phone = matchMedia('(max-width: 700px), (orientation: landscape) and (max-height: 500px) and (max-width: 960px) and (any-pointer: coarse)');
  const toggle = header.querySelector('.menu-trigger');
  const menu = document.getElementById('phone-menu');
  const background = document.querySelectorAll('main, .footer, #clip-launch, #clip-hello');
  toggle.hidden = false;

  function showMenu(open, restoreFocus = false) {
    if (open === !menu.inert || (open && !toggle.getClientRects().length)) return;
    if (!card.inert) showContact(false, false);
    if (open) menu.scrollTop = 0;
    menu.inert = !open;
    for (const part of background) part.inert = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => showMenu(menu.inert));
  header.querySelector('.brand').addEventListener('click', () => showMenu(false));
  menu.addEventListener('click', event => showMenu(false, !event.target.closest('a')));
  document.addEventListener('keydown', event => {
    if (menu.inert) return;
    // Escape dismisses the contact card first when it sits over the menu.
    if (event.key === 'Escape' && card.inert) {
      event.preventDefault();
      showMenu(false, true);
    } else if (event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey) {
      // Mobile Safari can skip every link on Tab. Cycle within the topmost panel.
      const controls = card.inert
        ? [...header.querySelectorAll('a.brand, button'), ...menu.querySelectorAll('a')]
        : [...card.querySelectorAll('button, a')];
      const current = controls.indexOf(document.activeElement);
      const next = event.shiftKey ? current - 1 : current + 1;
      event.preventDefault();
      if (current < 0) controls.at(event.shiftKey ? -1 : 0).focus();
      else controls.at(next % controls.length).focus();
    }
  }, { capture: true });

  // Unlock the document on rotation and before the browser caches it for Back.
  phone.addEventListener('change', () => { if (!phone.matches) showMenu(false); });
  window.addEventListener('pagehide', () => showMenu(false));
  window.addEventListener('hashchange', () => showMenu(false));

  // Header turns solid once you leave the top
  function onScrollHeader() { if (header) header.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();
})();

// Each display owns its own navigation, even in a project with two galleries.
document.querySelectorAll('.deck').forEach(function (deck) {
  'use strict';
  const track = deck.querySelector('.screens');
  const shots = [...track.children];
  if (shots.length < 2) return;
  const showcase = deck.closest('.showcase');
  const detail = track.querySelector('.session-detail');
  const isPhone = !!deck.querySelector('.glass');
  const kind = isPhone ? 'phone' : 'desktop';
  const scenes = isPhone && showcase ? showcase.querySelectorAll('.scene') : [];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(shots.length - 1, n));
  // A tilted phone's bounding box includes part of its height. Use the unrotated slide width.
  const width = deck.closest('.handset')
    ? () => track.scrollWidth / shots.length
    : () => shots[0].getBoundingClientRect().width;
  const number = n => String(n).padStart(2, '0');

  function arrow(next) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = next ? 'next' : 'prev';
    button.setAttribute('aria-controls', track.id);
    button.setAttribute('aria-label', (next ? 'Next ' : 'Previous ') + kind + ' screen');
    button.innerHTML = '<span class="lens"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">'
      + '<path d="' + (next ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7') + '"/></svg>'
      + '<svg aria-hidden="true" class="point" viewBox="0 0 44 64"><path d="M13 4 30 32 13 60"/></svg></span>';
    button.addEventListener('click', () => step(next ? 1 : -1));
    return button;
  }

  const nav = document.createElement('div');
  nav.className = 'slide-nav';
  const count = document.createElement('div');
  count.className = 'count';
  count.setAttribute('aria-live', 'polite');
  count.setAttribute('aria-atomic', 'true');
  count.innerHTML = '<span class="index">01</span><i aria-hidden="true"></i><span class="sr"> of </span><span>'
    + number(shots.length) + '</span>';
  const index = count.firstElementChild;
  nav.append(arrow(false), count, arrow(true));
  deck.append(nav);

  // Start the idle clock again only on a real pointer movement, including over an arrow.
  let idle;
  function hideArrows() {
    clearTimeout(idle);
    deck.classList.remove('is-active');
  }
  function revealArrows(event) {
    if (event.pointerType === 'touch') return;
    clearTimeout(idle);
    deck.classList.add('is-active');
    idle = setTimeout(hideArrows, 2000);
  }
  deck.addEventListener('pointerenter', revealArrows);
  deck.addEventListener('pointermove', revealArrows);
  deck.addEventListener('pointerleave', hideArrows);
  deck.addEventListener('pointercancel', hideArrows);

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
      const nextFocus = shots[n].matches('button') ? shots[n] : track;
      nextFocus.focus({ preventScroll: true });
    }
    current = n;
    shots.forEach((shot, i) => {
      if (shot.matches('button')) shot.tabIndex = i === n ? 0 : -1;
      shot.setAttribute('aria-hidden', String(i !== n));
    });
    scenes.forEach((scene, i) => {
      const slide = Number(scene.dataset.slide || i + 1);
      scene.setAttribute('aria-hidden', String(slide !== n + 1));
    });
    index.textContent = number(n + 1);
  }

  function snap(n) {
    clearTimeout(settle);
    target = null;
    track.scrollTo({ left: n * width(), behavior: 'instant' });
    show(n);
  }

  // Preserve the selected screen when the display changes size.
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
  deck.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key === 'Escape' && shots[current] === detail && detail.hasAttribute('data-full')) {
      toggleDetail();
    } else if (event.key === 'Escape' && showcase?.dataset.large) {
      const active = shots[current];
      expand(null);
      active.focus({ preventScroll: true });
    } else if (event.key === 'ArrowRight') step(1);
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

  // One phone slide per vertical wheel gesture. Let the page scroll past either end.
  let momentum = 0, lastWheel = 0, locked = false;
  track.addEventListener('wheel', event => {
    if (!isPhone || event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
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

  // Keep the in-place Sessions toggle on phones and the existing PolishPoint zoom.
  const viewer = track.dataset.viewer && document.getElementById(track.dataset.viewer);
  const openViewer = viewer && desktopViewer(viewer, shots, snap);
  if (!detail && !shots[0].matches('button')) return;
  function toggleDetail() {
    const full = detail.toggleAttribute('data-full');
    detail.setAttribute('aria-label', full ? 'Show close-up of Forge Sessions' : 'Show full Forge Sessions window');
  }
  const labels = shots.map(button => button.getAttribute('aria-label'));
  function expand(mode) {
    if (mode) showcase.dataset.large = mode;
    else delete showcase.dataset.large;
    shots.forEach((button, i) => {
      button.setAttribute('aria-expanded', String(!!mode));
      button.setAttribute('aria-label', mode ? 'Return to both screens' : labels[i]);
    });
    snap(current);
    const area = mode ? showcase : showcase.closest('article');
    const bounds = area.getBoundingClientRect();
    if (bounds.top < 68 || bounds.bottom > window.innerHeight) {
      area.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
    }
  }
  let down;
  track.addEventListener('pointerdown', event => { down = { x: event.clientX, y: event.clientY }; });
  track.addEventListener('pointercancel', () => { down = null; });
  track.addEventListener('click', event => {
    if (event.detail && (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6)) return;
    down = null;
    if (openViewer && openViewer(current)) return;
    if (detail) {
      if (shots[current] === detail) toggleDetail();
    } else {
      expand(showcase.dataset.large ? null : kind);
    }
  });
});

// The full-size gallery uses the same images and order as the compact one.
function desktopViewer(dialog, shots, select) {
  const desktop = matchMedia('(min-width: 576px)');
  const stage = dialog.querySelector('.viewer-shots');
  const title = dialog.querySelector('.viewer-title');
  const count = dialog.querySelector('.viewer-count');
  const images = shots.map(shot => {
    const img = shot.querySelector('img').cloneNode();
    img.loading = 'eager';
    return img;
  });
  const framing = dialog.querySelector('.viewer-framing');
  const closeButton = dialog.querySelector('.viewer-close');
  const detailIndex = shots.findIndex(shot => shot.classList.contains('session-detail'));
  let active = 0;
  let start;

  // Opening the close-up should enlarge the same part of the original screenshot.
  function frameDetail(full) {
    images[detailIndex].classList.toggle('detail-crop', !full);
    framing.textContent = full ? 'Close-up' : 'Full window';
  }
  framing.addEventListener('click', () => frameDetail(images[detailIndex].classList.contains('detail-crop')));

  function show(n) {
    active = (n + images.length) % images.length;
    images.forEach((image, i) => image.setAttribute('aria-hidden', String(i !== active)));
    if (active !== detailIndex && document.activeElement === framing) {
      closeButton.focus({ preventScroll: true });
    }
    framing.hidden = active !== detailIndex;
    title.textContent = shots[active].dataset.title;
    count.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(images.length).padStart(2, '0');
  }

  function open(n) {
    if (!desktop.matches) return false;
    if (detailIndex !== -1) frameDetail(false);
    show(n);
    if (!stage.childElementCount) stage.append(...images);
    dialog.showModal();
    closeButton.focus({ preventScroll: true });
    // Start at the current scale even when the entrance is interrupted.
    dialog.getBoundingClientRect();
    dialog.classList.add('is-shown');
    return true;
  }

  async function close() {
    if (!dialog.open || !dialog.classList.contains('is-shown')) return;
    start = null;
    dialog.classList.remove('is-shown');
    await Promise.allSettled(dialog.querySelector('.viewer-panel').getAnimations().map(animation => animation.finished));
    if (dialog.classList.contains('is-shown')) return;
    dialog.close();
    select(active);
    if (desktop.matches) shots[active].focus({ preventScroll: true });
  }

  closeButton.addEventListener('click', close);
  dialog.querySelector('.viewer-prev').addEventListener('click', () => show(active - 1));
  dialog.querySelector('.viewer-next').addEventListener('click', () => show(active + 1));
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft') show(active - 1);
    else if (event.key === 'ArrowRight') show(active + 1);
    else if (event.key === 'Home') show(0);
    else if (event.key === 'End') show(images.length - 1);
    else return;
    event.preventDefault();
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    start = { x: event.clientX, y: event.clientY };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener('pointercancel', () => { start = null; });
  stage.addEventListener('pointerup', event => {
    if (!start || !event.isPrimary) return;
    const dx = start.x - event.clientX;
    const dy = start.y - event.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) show(active + Math.sign(dx));
  });

  function syncMode() {
    const wide = desktop.matches;
    if (!wide) close();
    shots.forEach(shot => {
      const detail = shot.classList.contains('session-detail');
      // Keep the screenshot descriptions available to screen readers on phones.
      shot.disabled = !wide && !detail;
      if (wide) {
        shot.removeAttribute('data-full');
        shot.setAttribute('aria-haspopup', 'dialog');
        shot.setAttribute('aria-label', 'Enlarge Forge ' + shot.dataset.title);
      } else {
        shot.removeAttribute('aria-haspopup');
        shot.setAttribute('aria-label', detail ? 'Show full Forge Sessions window' : shot.querySelector('img').alt);
      }
    });
  }
  desktop.addEventListener('change', syncMode);
  syncMode();
  return open;
}

// Project pages use ordinary sections so they also work without animation or JS.
(function () {
  const page = document.querySelector('.journey[data-project]');
  if (!page) return;
  const popup = document.getElementById('feature-pop');
  const image = popup.querySelector('img');
  const caption = popup.querySelector('.shot-choice span');
  const rows = [...page.querySelectorAll('.feature-layout')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)');
  const moving = new Map();
  let arrivals;

  function finishEntry(element) {
    arrivals?.unobserve(element);
    element.classList.remove('arriving');
    moving.get(element)?.finish();
  }

  for (const row of rows) {
    const trigger = row.querySelector('.enlarge');
    trigger.addEventListener('click', () => {
      const original = trigger.querySelector('img');
      image.src = original.src;
      image.alt = original.alt;
      caption.textContent = row.querySelector('.feature-kind').textContent.split(' · ')[1];
      popup.showModal();
    });
    row.addEventListener('focusin', () => {
      for (const part of row.children) finishEntry(part);
    });
  }
  popup.querySelector('button').addEventListener('click', () => popup.close());
  popup.addEventListener('click', event => {
    if (event.target === popup) popup.close();
  });

  // A direct link from the chat can point to a screen on another page.
  function showTarget() {
    const row = document.getElementById(location.hash.slice(1));
    if (!rows.includes(row)) return;
    row.scrollIntoView({ block: 'center', behavior: 'instant' });
    row.querySelector('.enlarge').focus({ preventScroll: true });
  }
  // Wait for native fragment navigation to finish before assigning keyboard focus.
  window.addEventListener('pageshow', event => {
    if (location.hash && !event.persisted) {
      document.fonts.ready.then(() => requestAnimationFrame(showTarget));
    }
  });
  window.addEventListener('hashchange', showTarget);

  if (reduced.matches || !window.IntersectionObserver || !Element.prototype.animate) return;
  arrivals = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.classList.contains('arriving')) continue;
      arrivals.unobserve(target);
      target.classList.remove('arriving');
      if (reduced.matches || target.matches(':focus-within')) continue;

      const x = getComputedStyle(target).getPropertyValue('--from-x').trim() || '0px';
      const y = small.matches ? 24 : 15;
      const animation = target.animate([
        { opacity: 0, transform: 'translate(' + x + ', ' + y + 'px)' },
        { opacity: 1, transform: 'translate(0, 0)' }
      ], {
        duration: small.matches ? 450 : 560,
        delay: !small.matches && target.matches('.feature-copy') ? 65 : 0,
        easing: 'cubic-bezier(.21,.72,.24,1)',
        fill: 'backwards'
      });
      moving.set(target, animation);
      animation.oncancel = animation.onfinish = () => moving.delete(target);
    }
  }, { rootMargin: '0px 0px -32px 0px' });
  for (const part of page.querySelectorAll('.stage, .feature-copy')) {
    part.classList.add('arriving');
    arrivals.observe(part);
  }
  reduced.addEventListener('change', () => {
    arrivals.disconnect();
    page.querySelectorAll('.arriving').forEach(finishEntry);
    for (const animation of moving.values()) animation.finish();
  }, { once: true });
})();
