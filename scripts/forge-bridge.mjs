// Server-only. No URL, credential, calendar ID, recipient list or event body comes from chat.
export function validBooking(data) {
  if (data?.action === 'slots') return Object.keys(data).length === 1;
  return data?.action === 'confirm' && data.confirmed === true &&
    Object.keys(data).length === 6 &&
    Number.isSafeInteger(data.start) && typeof data.token === 'string' &&
    /^[a-f0-9-]{36}$/.test(data.token) &&
    typeof data.name === 'string' && data.name.trim().length > 0 && data.name.length <= 100 &&
    !/[<>\p{Cc}]/u.test(data.name) && typeof data.email === 'string' && data.email.length <= 254 &&
    /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email);
}

export async function forge(payload, request = fetch, env = process.env) {
  const origin = env.FORGE_CLIP_ORIGIN;
  const key = env.FORGE_CLIP_KEY;
  if (!origin || !key || key.length < 32) throw Error('Not connected');
  const url = new URL(origin);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.ts.net') || url.origin !== origin) {
    throw Error('Invalid connection');
  }
  const timeout = { match: 2000, slots: 14500, confirm: 40000 }[payload.action];
  if (!timeout) throw Error('Invalid operation');
  const result = await request(new URL('/website-assistant', url), {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(timeout),
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!result.ok) throw Error('Forge unavailable');
  return result.json();
}

export async function book(data, call = forge) {
  if (!validBooking(data)) throw Error('Invalid booking');
  const result = await call(data);
  if (data.action === 'slots') {
    if (!Array.isArray(result.slots)) throw Error('Unavailable');
    return { slots: result.slots.map(({ start, token }) => {
      if (!Number.isSafeInteger(start) || typeof token !== 'string' || !/^[a-f0-9-]{36}$/.test(token)) {
        throw Error('Invalid time');
      }
      return { start, token };
    }) };
  }
  const status = ['taken', 'booked', 'unavailable'].includes(result.status) ? result.status : 'unknown';
  return { status };
}

export async function trainedReply(data, fallback, call = forge) {
  // The trainer sees only this question for matching, never history, drafts or contact fields.
  try {
    const { answer } = await call({ action: 'match', question: data.question });
    if (typeof answer === 'string' && answer.trim() && answer.length <= 1200) return { answer, link: null };
  } catch { /* Calendar outages must not take down the catalog chat. */ }
  return fallback(data);
}
