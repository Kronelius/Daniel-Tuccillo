// Local guide and sample answers. Nothing typed here leaves the current page.
(function () {
  'use strict';

  const launch = document.getElementById('clip-launch');
  const dialog = document.getElementById('clip');
  if (!dialog?.showModal || typeof portfolioProjects === 'undefined') return;
  const content = dialog.querySelector('.clip-content');
  const form = dialog.querySelector('form');
  const input = form.querySelector('input');
  const switches = [...dialog.querySelectorAll('.clip-switch button')];
  const current = portfolioProjects.find(p => p.slug === document.querySelector('.journey')?.dataset.project);
  const rows = [...document.querySelectorAll('.feature-layout')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const conversations = new Map();
  let project, conversation, step, tour;
  let closing = false;

  function context() {
    if (current) return current;
    const middle = innerHeight * 0.5;
    return portfolioProjects.find(p => {
      const box = document.getElementById(p.slug).getBoundingClientRect();
      return box.top <= middle && box.bottom >= middle;
    }) || portfolioProjects[0];
  }

  function nearestFeature() {
    let best = 0, distance = Infinity;
    rows.forEach((row, index) => {
      const box = row.getBoundingClientRect();
      const d = Math.abs((box.top + box.bottom) / 2 - innerHeight * 0.52);
      if (d < distance) {
        distance = d;
        best = index;
      }
    });
    return best;
  }

  function viewport() {
    if (!dialog.open) return;
    const v = window.visualViewport;
    dialog.style.setProperty('--view-h', (v?.height || innerHeight) + 'px');
    dialog.style.setProperty('--view-y', (v?.offsetTop || 0) + 'px');
  }

  function animate(reverse) {
    if (reduced.matches || !dialog.animate) return;
    return dialog.animate([
      { opacity: 0, transform: 'translateY(14px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 160, easing: 'ease-out', direction: reverse ? 'reverse' : 'normal' }).finished.catch(() => {});
  }

  async function close() {
    if (closing || !dialog.open) return;
    closing = true;
    await animate(true);
    dialog.close();
    launch.focus({ preventScroll: true });
    closing = false;
  }

  async function showFeature() {
    const index = step;
    const slug = project.slug;
    await close();
    if (!current) {
      const link = document.getElementById(slug).querySelector('.case-link');
      location.assign(link.href + '#feature-' + (index + 1));
      return;
    }
    const row = rows[index];
    row.scrollIntoView({ block: 'center', behavior: 'instant' });
    row.querySelector('.enlarge').focus({ preventScroll: true });
  }

  function sampleAnswer(question, match) {
    if (question.toLowerCase().replaceAll('?', '') === project.question.toLowerCase().replaceAll('?', '')) {
      return project.answer;
    }
    if (match) return match.text;
    if (/this (screen|feature)|show me|looking at|what('s| is) here/i.test(question)) return project.features[step].text;
    if (/backend|server|database|built with|stack|language|typescript|node|api|websocket/i.test(question)) return project.technical;
    if (/super clip|orchestrat|delegat|organize/i.test(question)) {
      return 'Super Clip gives each agent a task and the context it needs, then checks the reports against the original request. Open Sessions in Forge to see which agents need your input.';
    }
    if (/who built|who is daniel|contact|hire|email daniel/i.test(question)) {
      return 'Daniel Tuccillo built this portfolio. The Contact button at the top of the site has his email and LinkedIn.';
    }
    if (/what does .*do|who is .*for|purpose/i.test(question)) return project.intro;
    return 'This preview has sample replies. Try “' + project.question + '” or ask about the backend. Live AI is off.';
  }

  function ask(value) {
    const question = value.trim();
    if (!question) return;
    const match = [...project.features].sort((a, b) => b.tag.length - a.tag.length)
      .find(f => question.toLowerCase().includes(f.tag.toLowerCase()));
    const target = match || (project.slug === 'forge' && /\bsessions?\b/i.test(question) && project.features[0]);
    conversation.draft = '';
    input.value = '';
    if (target && /show|open|take me|see /i.test(question)) {
      step = project.features.indexOf(target);
      showFeature();
      return;
    }
    conversation.turns.push({ question, answer: sampleAnswer(question, match) });
    render();
    if (!dialog.contains(document.activeElement)) input.focus({ preventScroll: true });
  }

  function add(tag, text, className = '', parent = content) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    parent.append(el);
    return el;
  }

  function renderGuide() {
    const feature = project.features[step];
    const last = step === project.features.length - 1;
    add('p', feature.tag + ' · ' + (step + 1) + ' of ' + project.features.length, 'kicker');
    add('h3', feature.heading);
    add('p', feature.text);
    const bar = add('div', '', 'guide-bar');
    const back = add('button', 'Back', '', bar);
    back.disabled = step === 0;
    back.onclick = () => move(-1);
    const next = add('button', last ? 'Ask a question' : 'Next feature', 'blue', bar);
    next.onclick = () => move(1);
    const link = add('div', '', 'context');
    add('button', 'Show ' + feature.tag + ' in ' + project.title + ' →', '', link).onclick = showFeature;
    content.scrollTop = 0;

    function move(delta) {
      if (last && delta > 0) tour = false;
      else step += delta;
      render();
      const focus = tour ? content.querySelector('.guide-bar .blue') : content.querySelector('.ask-row') || input;
      focus.focus({ preventScroll: true });
    }
  }

  function renderChat() {
    add('p', 'Preview only. These replies use examples from the portfolio. Live AI is off.', 'prompt-note');
    if (!conversation.turns.length) {
      add('h3', project.features[step].tag + ' in ' + project.title);
      for (const q of ['What does this screen show?', project.question, 'What’s the backend?']) {
        add('button', q, 'ask-row').onclick = () => ask(q);
      }
    }
    for (const { question, answer } of conversation.turns) {
      add('p', question, 'line-msg me');
      add('p', answer, 'line-msg reply');
    }
    input.value = conversation.draft;
    content.scrollTop = conversation.turns.length ? content.scrollHeight : 0;
  }

  function render() {
    dialog.querySelector('.clip-sub').textContent = project.title + (tour ? ' · Guided demo' : ' · Sample answers');
    switches.forEach((button, index) => button.setAttribute('aria-pressed', String(index === Number(!tour))));
    form.hidden = tour;
    content.replaceChildren();
    if (tour) renderGuide();
    else renderChat();
  }

  launch.hidden = false;
  launch.onclick = () => {
    project = context();
    step = nearestFeature();
    tour = true;
    if (!conversations.has(project.slug)) conversations.set(project.slug, { turns: [], draft: '' });
    conversation = conversations.get(project.slug);
    dialog.showModal();
    viewport();
    render();
    animate(false);
  };
  switches.forEach((button, index) => {
    button.onclick = () => {
      tour = index === 0;
      render();
    };
  });
  input.oninput = () => { conversation.draft = input.value; };
  form.onsubmit = event => {
    event.preventDefault();
    ask(input.value);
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
