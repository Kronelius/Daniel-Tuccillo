// One Super Clip per tab across the entire portfolio. Only submitted messages go to the private server.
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
  const form = dialog.querySelector('.composer');
  const sheet = dialog.querySelector('.sheet');
  const input = form.querySelector('textarea');
  const send = form.querySelector('button');
  const current = document.querySelector('.journey')?.dataset.project;
  const rows = [...document.querySelectorAll('.feature-layout')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const memory = 'workwithdanielt:clip:v1';
  let visited = false;
  let thread = [];
  // Only successful exchanges follow links in this tab. No booking details or unsent drafts.
  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(memory));
      visited = !!saved;
      if (Array.isArray(saved) && saved.every(t => typeof t?.question === 'string' && typeof t.answer === 'string')) {
        thread = saved.slice(-24);
      }
      sessionStorage.setItem(memory, JSON.stringify(thread));
    } catch { /* Private browsing may only allow in-memory chat. */ }
    content.replaceChildren(content.firstElementChild);
    for (const turn of thread) {
      line('me', turn.question);
      line('reply', turn.answer);
      if (typeof turn.link === 'string') linkTo(turn.link);
    }
  }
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
    if (!dialog.open || form.hidden) return;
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

  function thinking() {
    const progress = line('pending', '');
    progress.setAttribute('role', 'status');
    progress.setAttribute('aria-label', 'Super Clip is thinking');
    for (let n = 0; n < 3; n++) {
      const dot = document.createElement('i');
      dot.setAttribute('aria-hidden', 'true');
      progress.append(dot);
    }
    return progress;
  }

  const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

  async function typeReply(progress, answer) {
    // Only the finished line goes into the accessible log. Keep the animation local to this turn.
    const animateText = () => !reduced.matches && !document.hidden && dialog.open && !form.hidden;
    if (!animateText()) return;
    const letters = typeof Intl.Segmenter === 'function'
      ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(answer), s => s.segment)
      : Array.from(answer);
    const text = document.createTextNode('');
    progress.setAttribute('aria-hidden', 'true');
    progress.removeAttribute('role');
    progress.removeAttribute('aria-label');
    progress.className = 'line-msg reply typing';
    progress.replaceChildren(text);

    // About 50 characters per second, capped at 4.2 seconds even for a long answer.
    const step = Math.min(20, 4200 / letters.length);
    const start = performance.now();
    let cursor = 0;
    while (progress.isConnected && animateText()) {
      const end = Math.min(letters.length, Math.floor((performance.now() - start) / step) + 1);
      text.appendData(letters.slice(cursor, end).join(''));
      cursor = end;
      if (cursor === letters.length) break;
      // Reserve the rest of the current word so it doesn't jump to the next line mid-word.
      // Let long unbroken strings wrap normally without creating blank lines below the text.
      const word = letters.slice(cursor, cursor + 25).join('').split(/\s/, 1)[0];
      progress.dataset.tail = /\s/.test(letters[cursor - 1]) || word.length > 24 ? '' : word;
      if (pinned) content.scrollTop = content.scrollHeight;
      await pause(34);
    }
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

  async function post(data, signal) {
    const response = await fetch(chatURL, {
      method: 'POST',
      mode: onPages ? 'cors' : 'same-origin',
      credentials: 'omit',
      // Without this override WebKit sends a null Origin under a no-referrer policy.
      referrerPolicy: onPages ? 'strict-origin-when-cross-origin' : 'same-origin',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal
    });
    if (!response.ok) throw new Error('Chat unavailable');
    return response.json();
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || pending) return;
    pending = pinned = true;
    input.value = '';
    line('me', question);
    const progress = thinking();
    layout();
    input.focus({ preventScroll: true });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    const earliestReply = performance.now() + 2000;
    try {
      const { answer, link } = await post({
        context, question, history: thread.slice(-4).map(({ question, answer }) => ({ question, answer }))
      }, controller.signal).finally(async () => {
        // The request and the dots run together. A slow reply needs no extra delay.
        clearTimeout(timeout);
        const remaining = earliestReply - performance.now();
        if (remaining > 0) await pause(Math.ceil(remaining));
      });
      if (!progress.isConnected) return;
      if (typeof answer !== 'string' || !answer.trim()) throw new Error('No reply');
      // Save the complete exchange before typing so navigation never restores half a reply.
      thread.push({ question, answer, link });
      thread = thread.slice(-24);
      try { sessionStorage.setItem(memory, JSON.stringify(thread)); } catch { /* In-memory only. */ }
      await typeReply(progress, answer);
      if (!progress.isConnected) return;
      progress.remove();
      line('reply', answer);
      if (typeof link === 'string') linkTo(link);
    } catch {
      if (!progress.isConnected) return;
      progress.remove();
      if (!input.value) input.value = question;
      line('reply', 'I couldn’t get a reply. Please try again in a moment or contact Daniel.');
      linkTo('contact');
    } finally {
      pending = false;
      layout();
    }
  };

  content.addEventListener('scroll', () => {
    pinned = content.scrollHeight - content.clientHeight - content.scrollTop < 24;
  }, { passive: true });
  if (matchMedia('(hover: hover)').matches) {
    for (const box of [content, input, sheet]) {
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
  restore();
  window.addEventListener('pageshow', event => {
    if (event.persisted) { dismiss(); restore(); }
  });
  const hello = document.getElementById('clip-hello');
  const bookActions = dialog.querySelector('.book-actions');
  const days = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', weekday: 'long', month: 'long', day: 'numeric'
  });
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit'
  });
  function dismiss() {
    hello.hidden = true;
    launch.classList.remove('hello');
  }
  function chat() {
    sheet.hidden = true;
    content.hidden = form.hidden = bookActions.hidden = false;
    viewport();
    input.focus({ preventScroll: true });
  }
  function openClip(book) {
    dismiss();
    context = screen();
    pinned = true;
    if (book) listTimes();
    else chat();
    dialog.showModal();
    viewport();
    if (!book) input.focus({ preventScroll: true });
    animate(false);
  }
  function add(parent, tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, cls, text, action) {
    const b = add(parent, 'button', cls, text);
    b.type = 'button';
    b.onclick = action;
  }
  function page(title, back = true) {
    sheet.hidden = false;
    content.hidden = form.hidden = bookActions.hidden = true;
    sheet.replaceChildren();
    if (back) button(sheet, 'backchat', '← Back to chat', chat);
    const h = add(sheet, 'h3', '', title);
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
    sheet.scrollTop = 0;
  }
  function note(text) { add(sheet, 'p', 'small', text); }
  function emailDaniel() {
    add(sheet, 'a', 'alt', 'Email Daniel').href = 'mailto:daniel@workwithdanielt.com';
  }
  function summary(slot) {
    const value = add(sheet, 'div', 'summary', '');
    add(value, 'strong', '', days.format(slot.start) + ' at ' + clock.format(slot.start) + ' PT');
    add(value, 'span', 'small', '30 minutes · Google Meet');
  }
  function unavailable(empty) {
    page(empty ? 'No open times right now.' : 'I can’t check the calendar right now.');
    note('Nothing has been booked. You can reach Daniel by email.');
    emailDaniel();
  }
  let booking;
  let generation = 0;
  async function listTimes(taken = false) {
    if (booking) return receipt();
    const id = ++generation;
    page('Book a call with Daniel');
    note('30 minutes · Google Meet · Pacific time');
    if (taken) add(sheet, 'div', 'summary', 'That time was just taken. Pick another opening.');
    const loading = add(sheet, 'p', 'small', 'Checking open times…');
    try {
      const { slots } = await post({ action: 'slots' }, AbortSignal.timeout(18000));
      if (id !== generation || sheet.hidden) return;
      if (!Array.isArray(slots)) return unavailable(false);
      if (!slots.length) return unavailable(true);
      loading.remove();
      let last, group;
      for (const slot of slots) {
        const day = days.format(slot.start);
        if (last !== day) {
          last = day;
          add(sheet, 'div', 'step', day);
          group = add(sheet, 'div', 'slots', '');
        }
        button(group, 'time', clock.format(slot.start), () => confirmSlot(slot));
      }
    } catch {
      if (id === generation && !sheet.hidden) unavailable(false);
    }
  }
  function confirmSlot(slot) {
    page('Confirm your call');
    summary(slot);
    const details = add(sheet, 'form', 'details', '');
    for (const key of ['name', 'email']) {
      const label = add(details, 'label', '', key === 'name' ? 'Your name' : 'Invite email');
      const field = add(label, 'input', '', '');
      field.name = field.autocomplete = key;
      field.type = key === 'name' ? 'text' : 'email';
      field.maxLength = key === 'name' ? 100 : 254;
      field.required = true;
      field.oninput = () => field.setCustomValidity('');
    }
    const actions = add(details, 'div', 'slot-actions', '');
    add(actions, 'button', 'primary', 'Confirm booking').type = 'submit';
    button(actions, 'minor', 'Change time', () => listTimes());
    details.onsubmit = async event => {
      event.preventDefault();
      if (booking) return;
      const name = details.elements.namedItem('name');
      const email = details.elements.namedItem('email');
      if (!name.value.trim() || /[<>]/.test(name.value)) {
        name.setCustomValidity('Enter your name.');
        return name.reportValidity();
      }
      if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email.value)) {
        email.setCustomValidity('Enter your email address.');
        return email.reportValidity();
      }
      booking = { slot, email: email.value, status: 'checking' };
      receipt();
      try {
        // Only this form can confirm. Never infer permission from a chat message.
        const result = await post({
          action: 'confirm', confirmed: true, token: slot.token, start: slot.start,
          name: name.value.trim(), email: email.value
        }, AbortSignal.timeout(45000));
        if (result.status === 'taken' || result.status === 'unavailable') {
          booking = undefined;
          if (result.status === 'taken') return listTimes(true);
          return unavailable(false);
        }
        booking.status = result.status === 'booked' ? 'booked' : 'unknown';
      } catch {
        booking.status = 'unknown';
      }
      receipt();
    };
  }
  function receipt() {
    const { slot, status, email } = booking;
    if (status === 'checking') {
      page('Checking this time again…', false);
      return summary(slot);
    }
    if (status === 'booked') {
      page('Your call is booked.');
      summary(slot);
      add(sheet, 'p', 'done', 'The Google Meet invitation goes to ' + email + '.');
      return;
    }
    page('I couldn’t verify your booking.');
    note('Check your inbox before trying again. If there’s no invitation, contact Daniel to confirm the time.');
    summary(slot);
    emailDaniel();
  }
  launch.hidden = false;
  launch.onclick = hello.querySelector('.prompt').onclick =
    document.getElementById('clip-ask').onclick = () => openClip(false);
  document.getElementById('clip-book').onclick = () => openClip(true);
  document.getElementById('clip-times').onclick = () => listTimes();
  hello.querySelector('.skip').onclick = () => { dismiss(); launch.focus({ preventScroll: true }); };
  if (!visited && !location.hash && !document.querySelector('dialog[open]')) {
    launch.classList.add('hello');
    hello.hidden = false;
    const fade = () => {
      if (hello.hidden) return;
      if (hello.matches(':focus-within,:hover')) setTimeout(fade, 1500);
      else dismiss();
    };
    setTimeout(fade, 12500);
    window.addEventListener('scroll', dismiss, { once: true, passive: true });
  }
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
