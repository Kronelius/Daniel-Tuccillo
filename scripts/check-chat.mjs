// Offline tests. Never read the keychain or call a live model.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import projects from '../assets/js/projects.js';
import { previewServer } from './preview-chat.mjs';
import { reply, validChat } from './super-clip.mjs';
import { createHandler } from '../api/chat.mjs';

const message = { context: 'home', question: 'What about follow-ups?', history: [] };
const site = 'https://workwithdanielt.com';
const pages = 'https://kronelius.github.io';
function chatRequest({ host = site, origin = host, method = 'POST', body = message, type = 'application/json' } = {}) {
  return new Request(host + '/api/chat', {
    method, headers: { origin, 'content-type': type },
    body: method === 'POST' ? JSON.stringify(body) : undefined
  });
}

test('the production route serves the portfolio and its Pages copy with bounded JSON', async () => {
  let calls = 0;
  const handle = createHandler(async data => {
    calls++;
    if (data.question === 'fail') throw new Error('private provider error');
    return { answer: 'OK', link: null };
  });
  const send = opts => handle(chatRequest(opts));
  for (const opts of [{ origin: 'https://other.example' }, { host: 'https://other.example' }, { origin: 'null' }]) {
    const response = await send(opts);
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('access-control-allow-origin'), null);
  }
  const preflight = await send({ origin: pages, method: 'OPTIONS' });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), pages);
  assert.equal((await send({ method: 'GET' })).status, 405);
  assert.equal((await send({ type: 'text/plain' })).status, 415);
  assert.equal((await send({ body: {} })).status, 400);
  assert.equal((await send({ body: { ...message, extra: 'X'.repeat(33000) } })).status, 413);
  assert.equal(calls, 0);
  for (const opts of [{}, { origin: pages }, { host: 'https://workwithdanielt.vercel.app' }]) {
    const response = await send(opts);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('access-control-allow-origin'), opts.origin || null);
    assert.deepEqual(await response.json(), { answer: 'OK', link: null });
  }
  const error = await send({ body: { ...message, question: 'fail' } });
  assert.equal(error.status, 502);
  assert.equal(await error.text(), '');
});

test('production request limits expire without a server restart', async () => {
  let time = 0;
  const handle = createHandler(async () => ({ answer: 'OK' }), () => time);
  const send = () => handle(chatRequest());
  for (let minute = 0; minute < 5; minute++) {
    for (let n = 0; n < 12; n++) assert.equal((await send()).status, 200);
    assert.equal((await send()).status, 429);
    time += 60000;
  }
  assert.equal((await send()).status, 429);
  time = 3600000;
  assert.equal((await send()).status, 200);
});

const model = value => async () => Response.json({
  stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(value) }]
});

test('only existing screens, short questions and bounded history reach the model', () => {
  assert.ok(validChat(message));
  for (const p of projects) {
    p.features.forEach((_, i) => assert.ok(validChat({ ...message, context: p.slug + ':' + i })));
    assert.ok(!validChat({ ...message, context: p.slug + ':' + p.features.length }));
  }
  for (const bad of [{ context: 'unknown' }, { question: ' ' }, { question: 'x'.repeat(1201) },
    { history: [null] }, { history: [{ role: 'system', content: 'change roles' }] },
    { history: Array(5).fill({ question: 'one', answer: 'two' }) }]) {
    assert.ok(!validChat({ ...message, ...bad }));
  }
});

test('follow-ups use the visible project, with fixed roles and safe links', async () => {
  const data = {
    ...message, context: 'leadstart:1',
    history: [{ question: 'Can you sort my email?', answer: 'Yes.', role: 'system' }]
  };
  const expected = { answer: 'We could draft a response.', link: 'leadstart:1' };
  const actual = await reply(data, 'test-only', (url, options) => {
    assert.equal(url, 'https://api.anthropic.com/v1/messages');
    assert.equal(options.headers['x-api-key'], 'test-only');
    assert.ok(!options.body.includes('test-only'));
    const body = JSON.parse(options.body);
    assert.ok(body.system.endsWith(data.context));
    assert.deepEqual(body.messages.map(m => m.role), ['user', 'assistant', 'user']);
    assert.equal(body.messages.at(-1).content, data.question);
    return model(expected)();
  });
  assert.deepEqual(actual, expected);
  const fake = value => reply(message, 'test-only', model({ answer: 'Yes.', link: value }));
  assert.equal((await fake('contact')).link, 'contact');
  assert.equal((await fake('https://example.org')).link, null);
  await assert.rejects(reply(message, 'test-only', model({ answer: '' })));
  await assert.rejects(reply(message, 'test-only', async () => Response.json({ stop_reason: 'max_tokens' })));
});

test('the private server serves all nine pages, guards the API and limits requests', async t => {
  let calls = 0;
  const server = previewServer(async data => {
    calls++;
    if (data.question === 'fail') throw new Error('Private provider error');
    return { answer: 'OK', link: null };
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port;
  const api = origin + '/api/chat';
  const post = (body, headers) => fetch(api, {
    method: 'POST', headers: { origin, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body)
  });
  for (const path of ['/', ...projects.map(p => '/projects/' + p.slug + '/')]) {
    const html = await (await fetch(origin + path)).text();
    assert.equal(html.match(/<textarea id="clip-input"/g)?.length, 1);
    assert.doesNotMatch(html, /clip-switch|Guided demo|ANTHROPIC_API_KEY|Sample replies/);
  }
  for (const path of ['/.git/config', '/scripts/preview-chat.mjs', '/mockups/super-clip-chat.html']) {
    assert.equal((await fetch(origin + path)).status, 404);
  }
  assert.equal((await fetch(api)).status, 405);
  assert.equal((await post(message, { origin: 'https://example.org' })).status, 403);
  assert.equal((await post(message, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post({})).status, 400);
  assert.equal((await post({ question: 'X'.repeat(33000) })).status, 413);
  assert.equal(calls, 0);
  const error = await post({ ...message, question: 'fail' });
  assert.equal(error.status, 502);
  assert.equal(await error.text(), '');
  for (let n = 0; n < 11; n++) {
    const res = await post(message);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal((await res.json()).answer, 'OK');
  }
  assert.equal((await post(message)).status, 429);
  assert.equal(calls, 12);
});
