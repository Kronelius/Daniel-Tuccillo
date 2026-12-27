// One Pan Pal per tab across the entire portfolio. Only submitted messages go to the private server.
(function () {
  'use strict';

  const launch = document.getElementById('clip-launch');
  const dialog = document.getElementById('clip');
  const book = document.getElementById('book');
  // Start a chat, on the Agents page.
  const start = document.getElementById('pal-chat');
  if (!dialog?.showModal || typeof portfolioProjects === 'undefined') return book?.remove();
  const root = new URL('../../', document.currentScript.src);
  // Pages hosts the same static files but cannot run the chat function.
  const onPages = root.href === 'https://kronelius.github.io/Daniel-Tuccillo/';
  const chatURL = new URL('api/chat', onPages ? 'https://workwithdanielt.com/' : root);
  const content = dialog.querySelector('.clip-content');
  const form = dialog.querySelector('.composer');
  const sheet = dialog.querySelector('.sheet');
  const input = form.querySelector('textarea');
  const send = form.querySelector('button');
  const intro = content.firstElementChild;
  const asks = content.querySelector('.clip-starters');
  const current = document.querySelector('.journey')?.dataset.project;
  const rows = [...document.querySelectorAll('.feature-layout')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Phones get the whole screen, and the keyboard waits until the visitor taps the box.
  const phone = matchMedia('(max-width: 700px) and (pointer: coarse)');
  const memory = 'workwithdanielt:clip:v1';
  const named = 'workwithdanielt:clip:chat:v1';
  let greeted = false;
  let thread = [];
  let chatId;
  // Only successful exchanges follow links in this tab. No booking details or unsent drafts.
  function restore() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(memory));
      if (Array.isArray(saved) && saved.every(t => typeof t?.question === 'string' && typeof t.answer === 'string')) {
        greeted = true;
        thread = saved;
      }
    } catch { /* Private browsing may only allow in-memory chat. */ }
    content.replaceChildren(intro);
    if (!thread.length) content.append(asks);
    for (const turn of thread) {
      line('me', turn.question);
      line('reply', turn.answer);
      if (typeof turn.link === 'string') linkTo(turn.link);
    }
  }
  // One random name per tab, made with its first message, so Forge can tell two visitors' chats apart.
  // Read again each time: Back can show a page kept from before another page made it.
  function chatName() {
    try { chatId = sessionStorage.getItem(named) || chatId; } catch { /* In-memory only. */ }
    if (!/^[a-f0-9-]{36}$/.test(chatId)) chatId = crypto.randomUUID?.();
    try { if (chatId) sessionStorage.setItem(named, chatId); } catch { /* In-memory only. */ }
    return chatId;
  }
  let closing = false;
  let opener;
  let raised = false;
  let gliding = false;
  let glideEnds = 0;
  let glideTimer;
  let keyboardRoom = .53;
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

  // With a very short keyboard viewport, scroll the actions with the messages.
  // Stop on the last bubble while typing. Both actions stay reachable directly after it.
  function followReply() {
    if (!pinned || !content.querySelector('.me')) return;
    if (dialog.classList.contains('compact-keyboard')) {
      flow.scrollTop = content.offsetHeight - flow.clientHeight;
    } else content.scrollTop = content.scrollHeight;
  }

  function layout() {
    times.disabled = pending;
    send.disabled = pending || !input.value.trim();
    if (!dialog.open || form.hidden) return;
    input.style.height = 'auto';
    input.style.height = Math.max(44, input.scrollHeight) + 'px';
    // On a short keyboard viewport, read the greeting from its first line.
    followReply();
  }

  function revealContact() {
    const email = sheet.querySelector('input[name=email]');
    if (!email || document.activeElement !== email) return;
    const bounds = sheet.getBoundingClientRect();
    const bottom = sheet.querySelector('.slot-actions').getBoundingClientRect().bottom;
    const room = email.parentElement.getBoundingClientRect().top - bounds.top;
    // Scroll only the sheet. Keep the email label above the keyboard with its submit action.
    sheet.scrollTop += Math.max(0, Math.min(room, bottom + 12 - bounds.bottom));
  }

  function viewport() {
    if (!dialog.open) return;
    const v = window.visualViewport;
    const up = !!v && v.height < innerHeight - 120;
    // iOS reports the keyboard once it has moved. Until then the chat keeps the size it's gliding to.
    if (performance.now() < glideEnds && up !== gliding) return;
    if (up && document.activeElement === input) keyboardRoom = v.height / innerHeight;
    // Android can put the keyboard away and leave the cursor in the box.
    if (up !== raised) {
      raised = up;
      typing(up && document.activeElement === input);
    }
    dialog.classList.toggle('compact-keyboard', !!v && v.height < 320 && v.height < innerHeight - 80);
    dialog.style.setProperty('--view-h', (v?.height || innerHeight) + 'px');
    dialog.style.setProperty('--view-y', (v?.offsetTop || 0) + 'px');
    layout();
    if (!sheet.hidden) revealContact();
  }

  // Only the message box stays above a phone's keyboard. Booking comes back when the keyboard goes.
  function typing(on) {
    dialog.classList.toggle('typing', on && phone.matches);
    followReply();
  }
  // Start with the keyboard, sized for its last height (about half the screen the first time).
  function glide(up) {
    if (!phone.matches || !dialog.open || form.hidden) return;
    gliding = up;
    glideEnds = performance.now() + 700;
    dialog.classList.toggle('rising', up);
    dialog.classList.toggle('falling', !up);
    dialog.style.setProperty('--view-h', Math.round(innerHeight * (up ? keyboardRoom : 1)) + 'px');
    clearTimeout(glideTimer);
    // With no keyboard on the screen, go back to the real size.
    glideTimer = setTimeout(viewport, 720);
  }

  function animate(reverse) {
    if (reduced.matches || !dialog.animate) return;
    return dialog.animate([
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'none' }
    ], { duration: 165, easing: 'ease-out', direction: reverse ? 'reverse' : 'normal' }).finished.catch(() => {});
  }

  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    await animate(true);
    dialog.close();
    (opener || launch).focus({ preventScroll: true });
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
    progress.setAttribute('aria-label', 'Pan Pal is thinking');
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
      followReply();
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

  async function ask(question) {
    if (!question || pending) return;
    pending = pinned = true;
    asks.remove();
    line('me', question);
    const progress = thinking();
    layout();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 35000);
    const earliestReply = performance.now() + 2000;
    try {
      const { answer, link } = await post({
        context, question, history: thread.slice(-4).map(({ question, answer }) => ({ question, answer })),
        chat: chatName()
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
  }

  form.onsubmit = event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || pending) return;
    input.value = '';
    ask(question);
    input.focus({ preventScroll: true });
  };
  for (const button of asks.children) {
    button.onclick = () => {
      ask(button.textContent);
      // The pressed question is gone, so the cursor moves on. On a phone the keyboard stays down.
      settle();
    };
  }

  content.addEventListener('scroll', () => {
    if (!dialog.classList.contains('compact-keyboard')) {
      pinned = content.scrollHeight - content.clientHeight - content.scrollTop < 24;
    }
  }, { passive: true });
  if (matchMedia('(hover: hover)').matches) {
    for (const box of [content, input, sheet, book].filter(Boolean)) {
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
  // Left to a tap, iOS slides the whole page to the box. Focused from here, nothing but the box moves.
  input.addEventListener('touchend', event => {
    if (!phone.matches || document.activeElement === input) return;
    event.preventDefault();
    input.focus({ preventScroll: true });
  });
  input.onfocus = () => { typing(true); glide(true); };
  input.onblur = () => { typing(false); glide(false); };
  dialog.addEventListener('transitionend', followReply);
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!send.disabled) form.requestSubmit();
    }
  };
  const bookActions = dialog.querySelector('.book-actions');
  const flow = document.createElement('div');
  flow.className = 'clip-flow';
  content.before(flow);
  flow.append(content, bookActions);
  flow.addEventListener('scroll', () => {
    if (dialog.classList.contains('compact-keyboard')) {
      pinned = content.offsetHeight - flow.clientHeight - flow.scrollTop < 24;
    }
  }, { passive: true });
  const times = document.getElementById('clip-times');
  restore();
  layout();
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    restore();
    layout();
    if (greeted) dismiss();
    else greet();
  });
  const hello = document.getElementById('clip-hello');
  const days = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', weekday: 'long', month: 'long', day: 'numeric'
  });
  const brief = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', weekday: 'short', month: 'short', day: 'numeric'
  });
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit'
  });
  const wave = launch.querySelector('.waving');
  const rest = 30000;
  let nextWave = 0;
  let waveTimer;
  // While the greeting is up he waves, then sits for 30 seconds before the next one. The clip waits for the
  // page, and shows from its first drawn frame.
  function greet() {
    clearTimeout(waveTimer);
    if (hello.hidden || document.hidden) return;
    if (reduced.matches) return holdPaw();
    const wait = nextWave - performance.now();
    if (wait > 0) {
      launch.classList.remove('held');
      waveTimer = setTimeout(greet, wait);
      return;
    }
    wave.play().then(() => {
      const show = () => {
        if (hello.hidden || reduced.matches) return;
        launch.classList.remove('held');
        launch.classList.add('moving');
      };
      wave.requestVideoFrameCallback ? wave.requestVideoFrameCallback(show) : show();
    }, holdPaw);
  }
  wave.onended = () => {
    nextWave = performance.now() + rest;
    launch.classList.remove('moving');
    greet();
  };
  // Reduce Motion, or a phone saving power that refuses the clip: his paw stays up instead.
  function holdPaw() {
    const still = launch.querySelector('.still');
    wave.pause();
    still.loading = 'eager';
    still.decode().then(() => {
      if (hello.hidden) return;
      launch.classList.remove('moving');
      launch.classList.add('held');
    }, () => { /* He sits, as he does after the greeting. */ });
  }
  function dismiss() {
    hello.hidden = true;
    clearTimeout(waveTimer);
    launch.classList.remove('moving', 'held');
    setTimeout(() => wave.pause(), 200);
    if (greeted) return;
    greeted = true;
    // An empty conversation marks an explicit open or dismissal, never a page view.
    try { sessionStorage.setItem(memory, '[]'); } catch { /* In-memory only. */ }
  }
  function chat() {
    inChat.leave();
    sheet.hidden = true;
    content.hidden = form.hidden = bookActions.hidden = false;
    viewport();
    settle();
  }
  function settle() {
    (phone.matches ? dialog : input).focus({ preventScroll: true });
  }
  function openClip(event) {
    opener = event.currentTarget === start ? start : launch;
    dismiss();
    context = screen();
    pinned = true;
    chat();
    dialog.showModal();
    viewport();
    settle();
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
    return b;
  }
  const lost = 'That time was just taken. Pick another opening.';
  // One booking per page, whether it's made in the chat or in the box on Contact. Each shows what the other did.
  let booking;
  const bookers = [];
  function booker(box, onPage) {
    let generation = 0;
    let step;
    function page(title, back = true, quiet = false) {
      if (!onPage) {
        sheet.hidden = false;
        content.hidden = form.hidden = bookActions.hidden = true;
      }
      step = '';
      box.replaceChildren();
      if (back && !onPage) button(box, 'backchat', '← Back to chat', chat);
      const h = add(box, 'h3', '', title);
      h.tabIndex = -1;
      // Times that load by themselves never take the cursor from the visitor.
      if (!quiet) h.focus({ preventScroll: true });
      box.scrollTop = 0;
      return h;
    }
    function note(text) { add(box, 'p', 'small', text); }
    // The box on Contact stands right over the page's own Email Daniel.
    function emailDaniel() {
      if (!onPage) add(box, 'a', 'alt', 'Email Daniel').href = 'mailto:daniel@workwithdanielt.com';
    }
    function summary(slot) {
      const value = add(box, 'div', 'summary', '');
      add(value, 'strong', '', days.format(slot.start) + ' at ' + clock.format(slot.start) + ' PT');
      add(value, 'span', 'small', '30 minutes · Google Meet');
    }
    function unavailable(empty, quiet) {
      page(empty ? 'No open times right now.' : 'I can’t check the calendar right now.', true, quiet);
      note('Nothing has been booked. You can reach Daniel by email.');
      emailDaniel();
    }
    async function listTimes(taken = false, quiet = false) {
      if (booking) return receipt(quiet);
      const id = ++generation;
      page('Book a call with Daniel', true, quiet);
      note(taken && onPage ? lost : '30 minutes · Google Meet · Pacific time');
      if (taken && !onPage) add(box, 'div', 'summary', lost);
      const loading = add(box, 'p', 'small', 'Checking open times…');
      try {
        const { slots } = await post({ action: 'slots' }, AbortSignal.timeout(18000));
        if (id !== generation || box.hidden) return;
        if (!Array.isArray(slots)) return unavailable(false, quiet);
        if (!slots.length) return unavailable(true, quiet);
        loading.remove();
        step = 'times';
        const listed = Date.now();
        let last, group;
        for (const slot of slots) {
          const day = days.format(slot.start);
          if (last !== day) {
            last = day;
            add(box, 'div', 'step', day);
            group = add(box, 'div', 'slots', '');
          }
          button(group, 'time', clock.format(slot.start), () => contactForm({ ...slot, listed }));
        }
      } catch {
        if (id === generation && !box.hidden) unavailable(false, quiet);
      }
    }
    function contactForm(slot) {
      if (booking) return receipt();
      const id = ++generation;
      // The box on Contact says it sends a name and email, so a chat in this tab stays out of it.
      const conversation = onPage ? [] : thread.map(({ question, answer }) => ({ question, answer }));
      // Leave room for the name, email and calendar token inside the request limit.
      const tooLong = conversation.length > 256 || new Blob([JSON.stringify(conversation)]).size > 254 * 1024;
      const title = page(onPage ? brief.format(slot.start) + ' at ' + clock.format(slot.start) + ' PT' : 'Book a call with Daniel');
      if (onPage) note('30 minutes · Google Meet');
      else summary(slot);
      if (tooLong) {
        note('This conversation is too long to share in full. You can email Daniel instead.');
        emailDaniel();
      }
      const handoff = { consent: true, conversation: tooLong ? [] : conversation };
      const details = add(box, 'form', 'details', '');
      for (const key of ['name', 'email']) {
        const label = add(details, 'label', '', key === 'name' ? 'Your name' : 'Invite email');
        const field = add(label, 'input', '', '');
        field.name = field.autocomplete = key;
        field.type = key === 'name' ? 'text' : 'email';
        field.maxLength = key === 'name' ? 100 : 254;
        field.required = true;
        field.oninput = () => field.setCustomValidity('');
        if (key === 'email' && !onPage) field.onfocus = () => requestAnimationFrame(revealContact);
      }
      const info = handoff.conversation.length ? 'name, email and this conversation' : 'name and email';
      add(details, 'p', 'small warning', 'When you confirm, Daniel gets your ' + info + ' along with the appointment.');
      const actions = add(details, 'div', 'slot-actions', '');
      const submit = add(actions, 'button', 'primary', 'Confirm booking');
      submit.type = 'submit';
      button(actions, 'minor', 'Change time', () => listTimes());
      if (onPage && matchMedia('(hover: hover)').matches) {
        // With a mouse the cursor goes straight in the first box. A phone's keyboard waits for a tap.
        title.id = 'book-time';
        const first = details.elements.namedItem('name');
        first.setAttribute('aria-describedby', title.id);
        first.focus({ preventScroll: true });
      }
      details.onsubmit = async event => {
        event.preventDefault();
        if (submit.disabled || booking || id !== generation) return;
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
        const contact = { name: name.value.trim(), email: email.value, handoff };
        booking = { slot, email: contact.email, status: 'checking', chat: !onPage && thread.length > 0 };
        receipt();
        let status, saved;
        try {
          const token = onPage ? await offer(slot) : slot.token;
          if (!token) status = 'taken';
          else {
            // Only this form can confirm. Never infer permission from a chat message.
            const result = await post({
              action: 'confirm', confirmed: true, token, start: slot.start,
              ...contact
            }, AbortSignal.timeout(45000));
            ({ status, saved } = result);
          }
        } catch (error) {
          status = error === unasked ? 'unavailable' : 'unknown';
        }
        if (status === 'taken' || status === 'unavailable') booking = undefined;
        else {
          booking.partial = saved !== true;
          booking.status = status === 'booked' ? 'booked' : 'unknown';
        }
        for (const other of bookers) if (other !== me) other.update();
        if (id !== generation) return;
        if (status === 'taken') return listTimes(true);
        if (status === 'unavailable') return unavailable(false);
        receipt();
      };
    }
    function receipt(quiet) {
      const { slot, status, email } = booking;
      if (status === 'checking') {
        page('Checking this time again…', false, quiet);
        summary(slot);
      } else if (status === 'booked') {
        page('Your call is booked.', true, quiet);
        summary(slot);
        add(box, 'p', 'done', 'The Google Meet invitation goes to ' + email + '.');
        if (booking.partial) {
          if (booking.chat) add(box, 'p', 'small warning', 'Your call is confirmed, but I couldn’t save the chat. You can email Daniel anything he should know first.');
          emailDaniel();
        }
      } else {
        page('I couldn’t verify your booking.', true, quiet);
        note('Check your inbox before trying again. If there’s no invitation, contact Daniel to confirm the time.');
        summary(slot);
        emailDaniel();
      }
      step = 'receipt';
    }
    const me = {
      list: listTimes,
      leave() { ++generation; step = ''; },
      // The other place booked, or its try fell through.
      update() { if (!box.hidden && (onPage && booking || step === 'receipt')) listTimes(false, true); },
      stale: () => step === 'times'
    };
    bookers.push(me);
    return me;
  }
  // Forge holds an offered time for 10 minutes. The box on Contact loads its times by itself, so renew one that's
  // been up longer, or an open time would be called taken. Nothing has been sent yet if this fails.
  const unasked = new Error('Calendar unavailable');
  async function offer(slot) {
    if (Date.now() - slot.listed < 8 * 60000) return slot.token;
    try {
      const { slots } = await post({ action: 'slots' }, AbortSignal.timeout(18000));
      return slots.find(({ start }) => start === slot.start)?.token;
    } catch { throw unasked; }
  }
  const inChat = booker(sheet, false);
  if (book) {
    const onContact = booker(book, true);
    // The homepage asks for the times once Contact is close, not on every visit.
    const near = new IntersectionObserver(seen => {
      if (!seen.at(-1).isIntersecting) return;
      near.disconnect();
      onContact.list(false, true);
    }, { rootMargin: '300px' });
    near.observe(book);
    // Back in a tab left open: don't leave old times up.
    let away = 0;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) away = Date.now();
      else if (away && Date.now() - away > 10 * 60000 && onContact.stale()) onContact.list(false, true);
    });
  }
  launch.hidden = false;
  launch.onclick = hello.querySelector('.prompt').onclick = openClip;
  if (start) {
    start.hidden = false;
    start.onclick = openClip;
  }
  times.onclick = () => inChat.list();
  hello.querySelector('.skip').onclick = () => { dismiss(); launch.focus({ preventScroll: true }); };
  if (!greeted && !location.hash && !document.querySelector('dialog[open]')) {
    hello.hidden = false;
    // The phone's opening page has no chat, so the clip only loads once he's on the screen.
    const watch = () => new IntersectionObserver(seen => {
      if (seen.at(-1).isIntersecting) return greet();
      clearTimeout(waveTimer);
      wave.pause();
    }).observe(launch);
    if (document.readyState === 'complete') watch();
    else window.addEventListener('load', watch, { once: true });
    reduced.addEventListener('change', greet);
    // A phone stops the clip while its tab is away.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) greet(); });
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
