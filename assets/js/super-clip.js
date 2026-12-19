// One conversation per document. Only submitted messages go to the private server.
(function () {
  'use strict';

  const launch = document.getElementById('clip-launch');
  const dialog = document.getElementById('clip');
  if (!dialog?.showModal || typeof portfolioProjects === 'undefined') return;
  const root = new URL('../../', document.currentScript.src);
  // Pages hosts the same static files but cannot run the chat function.
  const onPages = root.href === 'https://kronelius.github.io/Daniel-Tuccillo/';
  const chatURL = new URL('api/chat', onPages ? 'https://workwithdanielt.com/' : root);
  const content = dialog.querySelector('.clip-content');
  const form = dialog.querySelector('form');
  const input = form.querySelector('textarea');
  const send = form.querySelector('button');
  const current = document.querySelector('.journey')?.dataset.project;
  const rows = [...document.querySelectorAll('.feature-layout')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const history = [];
  let closing = false;
  let pending = false;
  let pinned = true;
  let context;

  // Snapshot before opening the keyboard changes the visible part of the page.
  function screen() {
    if (current) {
      const distances = rows.map(row => {
        const { top, bottom } = row.getBoundingClientRect();
        return Math.abs((top + bottom) / 2 - innerHeight / 2);
      });
      return current + ':' + distances.indexOf(Math.min(...distances));
    }
    const project = portfolioProjects.find(({ slug }) => {
      const box = document.getElementById(slug)?.getBoundingClientRect();
      return box && box.top <= innerHeight / 2 && box.bottom >= innerHeight / 2;
    });
    return project ? project.slug + ':0' : 'home';
  }

  function layout() {
    send.disabled = pending || !input.value.trim();
    if (!dialog.open) return;
    input.style.height = 'auto';
    input.style.height = Math.max(44, input.scrollHeight) + 'px';
    if (pinned) content.scrollTop = content.scrollHeight;
  }

  function viewport() {
    if (!dialog.open) return;
    const v = window.visualViewport;
    dialog.classList.toggle('compact-keyboard', !!v && v.height < 220 && v.height < innerHeight - 80);
    dialog.style.setProperty('--view-h', (v?.height || innerHeight) + 'px');
    dialog.style.setProperty('--view-y', (v?.offsetTop || 0) + 'px');
    layout();
  }

  function animate(reverse) {
    if (reduced.matches || !dialog.animate) return;
    return dialog.animate([
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 165, easing: 'ease-out', direction: reverse ? 'reverse' : 'normal' }).finished.catch(() => {});
  }

  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    await animate(true);
    dialog.close();
    launch.focus({ preventScroll: true });
    closing = false;
  }

  function line(type, text) {
    const el = document.createElement('p');
    el.className = 'line-msg ' + type;
    el.textContent = text;
    content.append(el);
    return el;
  }

  // Build links from the site's own project list. Never render model HTML or URLs.
  function linkTo(target) {
    if (!target) return;
    const link = document.createElement('a');
    if (target === 'contact') {
      link.textContent = 'Contact Daniel';
      link.href = '#contact';
      link.onclick = async event => {
        event.preventDefault();
        await close();
        document.querySelector('#nav .reach').click();
      };
    } else {
      const [slug, index] = target.split(':');
      const project = portfolioProjects.find(p => p.slug === slug);
      const feature = project?.features[index];
      if (!feature?.tag) return;
      link.textContent = project.title + ' · ' + feature.tag;
      const anchor = '#feature-' + (Number(index) + 1);
      link.href = current === slug ? anchor : new URL('projects/' + slug + '/index.html' + anchor, root);
      if (current === slug) {
        link.onclick = async event => {
          event.preventDefault();
          await close();
          rows[index].scrollIntoView({ block: 'center', behavior: 'instant' });
          rows[index].querySelector('.enlarge').focus({ preventScroll: true });
        };
      }
    }
    content.append(link);
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || pending) return;
    pending = pinned = true;
    input.value = '';
    line('me', question);
    const progress = line('pending', 'Thinking…');
    layout();
    input.focus({ preventScroll: true });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    try {
      const response = await fetch(chatURL, {
        method: 'POST',
        mode: onPages ? 'cors' : 'same-origin',
        credentials: 'omit',
        // Without this override WebKit sends a null Origin under a no-referrer policy.
        referrerPolicy: onPages ? 'strict-origin-when-cross-origin' : 'same-origin',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context, question, history }),
        signal: controller.signal
      });
      if (!response.ok) throw new Error('Chat unavailable');
      const { answer, link } = await response.json();
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('No reply');
      progress.remove();
      line('reply', answer);
      if (typeof link === 'string') linkTo(link);
      history.push({ question, answer });
      if (history.length > 4) history.shift();
    } catch {
      progress.remove();
      if (!input.value) input.value = question;
      line('reply', 'I couldn’t get a reply. Please try again in a moment or contact Daniel.');
      linkTo('contact');
    } finally {
      clearTimeout(timeout);
      pending = false;
      layout();
    }
  };

  content.addEventListener('scroll', () => {
    pinned = content.scrollHeight - content.clientHeight - content.scrollTop < 24;
  }, { passive: true });
  if (matchMedia('(hover: hover)').matches) {
    for (const box of [content, input]) {
      let timer;
      const hide = () => box.classList.remove('scroll-active');
      function reveal() {
        box.classList.add('scroll-active');
        clearTimeout(timer);
        timer = setTimeout(hide, 2000);
      }
      box.addEventListener('pointermove', reveal);
      box.addEventListener('wheel', reveal, { passive: true });
      box.addEventListener('pointerleave', hide);
    }
  }
  input.oninput = layout;
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!send.disabled) form.requestSubmit();
    }
  };
  launch.hidden = false;
  launch.onclick = () => {
    context = screen();
    pinned = true;
    dialog.showModal();
    viewport();
    input.focus({ preventScroll: true });
    animate(false);
  };
  dialog.querySelector('.clip-head button').onclick = close;
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.x < r.left || event.x > r.right || event.y < r.top || event.y > r.bottom) close();
  });

  let edge;
  dialog.addEventListener('touchstart', event => {
    const point = event.touches[0];
    edge = point.clientX < 30 ? point : null;
  }, { passive: true });
  dialog.addEventListener('touchend', event => {
    const point = event.changedTouches[0];
    if (edge && point.clientX - edge.clientX > 74 && Math.abs(point.clientY - edge.clientY) < 55) close();
    edge = null;
  }, { passive: true });
  window.visualViewport?.addEventListener('resize', viewport);
  window.visualViewport?.addEventListener('scroll', viewport);
})();
