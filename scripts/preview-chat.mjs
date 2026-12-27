// Private development server only. Production uses api/chat.mjs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname } from 'node:path';
import { reply, validChat } from './pan-pal.mjs';
import { validBooking, maxHandoffBytes, tooLarge } from './forge-bridge.mjs';
import projects from '../assets/js/projects.js';
import { pages as morePages } from './more-work.mjs';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.mov': 'video/quicktime', '.webm': 'video/webm'
};
const pages = new Set(['/index.html', '/work.html', '/about.html', '/contact.html',
  ...morePages.map(p => '/' + p.file),
  ...projects.map(p => '/projects/' + p.slug + '/index.html')]);
const root = new URL('../', import.meta.url);

async function payload(req) {
  let size = 0;
  const parts = [];
  for await (const part of req) {
    size += part.length;
    if (size > maxHandoffBytes) return null;
    parts.push(part);
  }
  try { return { data: JSON.parse(Buffer.concat(parts).toString()), size }; }
  catch { return null; }
}

// A preview cannot book real events. Tests inject a simulated calendar.
export function previewServer(ask, booking = async () => ({ status: 'unavailable' })) {
  // A small test budget shared by all pages, reset only by restarting this private process.
  let active = 0;
  let total = 0;
  let recent = [];
  return createServer({ requestTimeout: 15000 }, async (req, res) => {
    function finish(status, body = '', type = 'text/plain') {
      res.writeHead(status, { 'Content-Type': type });
      res.end(body);
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host)) return finish(403);
    const path = req.url.split('?')[0];
    if (path === '/api/chat') {
      if (req.method !== 'POST') return finish(405);
      if (req.headers.origin !== 'http://' + req.headers.host) return finish(403);
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return finish(415);
      if (+req.headers['content-length'] > maxHandoffBytes) return finish(413);
      const { data, size } = await payload(req).catch(() => null) ?? {};
      if (tooLarge(size, data)) return finish(413);
      const isBooking = data?.action !== undefined;
      if (isBooking ? !validBooking(data) : !validChat(data)) return finish(400);
      recent = recent.filter(t => t > Date.now() - 60000);
      if (active >= 2 || recent.length >= 12 || total >= 60) return finish(429);
      recent.push(Date.now());
      active++;
      total++;
      try {
        const answer = await (isBooking ? booking(data) : ask(data));
        return finish(200, JSON.stringify(answer), 'application/json');
      } catch {
        // Keep provider errors, credentials and conversation data out of logs and responses.
        return finish(502);
      } finally { active--; }
    }
    if (!['GET', 'HEAD'].includes(req.method)) return finish(405);
    const file = path.endsWith('/') ? path + 'index.html' : path;
    const type = types[extname(file)];
    if (!pages.has(file) && !(type && /^\/assets\/(css|js|fonts|img)\/[\w/-]+\.[a-z0-9]+$/.test(file))) {
      return finish(404);
    }
    try {
      const body = await readFile(new URL(file.slice(1), root));
      // Safari only plays a clip it can ask for in parts, as both live hosts allow.
      const part = type.startsWith('video/') && /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '');
      if (!part) return finish(200, body, type);
      const from = +part[1];
      const to = Math.min(part[2] ? +part[2] : Infinity, body.length - 1);
      if (from > to) return finish(416);
      res.setHeader('Content-Range', `bytes ${from}-${to}/${body.length}`);
      return finish(206, body.subarray(from, to + 1), type);
    } catch { return finish(404); }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const key = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('Missing private Anthropic credential');
  const server = previewServer(data => reply(data, key));
  server.listen(Number(process.env.PORT || 0), '127.0.0.1', () => {
    console.log('Private Pan Pal preview at http://127.0.0.1:' + server.address().port + '/');
  });
}
