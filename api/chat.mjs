import { reply, validChat } from '../scripts/pan-pal.mjs';

import { book, validBooking, trainedReply, maxHandoffBytes, tooLarge } from '../scripts/forge-bridge.mjs';

const hosts = new Set(['https://workwithdanielt.com', 'https://workwithdanielt.vercel.app']);
const pages = 'https://kronelius.github.io';

// Each warm instance keeps only timestamps and a count, never conversation text.
export function createHandler(ask, now = Date.now, booking = book) {
  let active = 0;
  let starts = [];
  return async function handle(request) {
    const origin = request.headers.get('origin');
    const site = new URL(request.url).origin;
    const headers = new Headers({
      'Cache-Control': 'no-store', 'Vary': 'Origin', 'X-Content-Type-Options': 'nosniff'
    });
    const empty = status => new Response(null, { status, headers });
    if (!hosts.has(site) || (origin !== site && origin !== pages)) return empty(403);
    if (origin === pages) {
      headers.set('Access-Control-Allow-Origin', pages);
      headers.set('Access-Control-Allow-Methods', 'POST');
      headers.set('Access-Control-Allow-Headers', 'Content-Type');
      if (request.method === 'OPTIONS') return empty(204);
    }
    if (request.method !== 'POST') return empty(405);
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return empty(415);
    if (Number(request.headers.get('content-length')) > maxHandoffBytes) return empty(413);
    let data;
    try {
      const body = await request.arrayBuffer();
      if (body.byteLength > maxHandoffBytes) return empty(413);
      data = JSON.parse(new TextDecoder().decode(body));
      if (tooLarge(body.byteLength, data)) return empty(413);
    } catch { return empty(400); }
    const isBooking = data?.action !== undefined;
    if (isBooking ? !validBooking(data) : !validChat(data)) return empty(400);

    const time = now();
    starts = starts.filter(start => start > time - 3600000);
    if (active >= 2 || starts.length >= 60 || starts.at(-12) > time - 60000) return empty(429);
    starts.push(time);
    active++;
    try {
      return Response.json(await (isBooking ? booking(data) : ask(data)), { headers });
    } catch {
      return empty(502);
    } finally {
      active--;
    }
  };
}

export default {
  fetch: createHandler(data => trainedReply(data, async voice => {
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) throw new Error('Chat unavailable');
    return reply(data, key, fetch, voice);
  }))
};
