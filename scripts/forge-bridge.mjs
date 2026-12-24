// Server-only. No URL, credential, calendar ID, recipient list or event body comes from chat.
export const maxHandoffBytes = 256 * 1024;
export function tooLarge(bytes, data) {
  return bytes > (data?.action === 'share' || (data?.action === 'confirm' && data.handoff)
    ? maxHandoffBytes : 32 * 1024);
}

const message = text => typeof text === 'string' && text.trim() && text.length <= 1200;
function validHandoff(value, booking) {
  return value?.consent === true && Object.keys(value).length === 2 &&
    Array.isArray(value.conversation) && (booking || value.conversation.length > 0) &&
    value.conversation.length <= 256 && value.conversation.every(turn =>
      message(turn?.question) && message(turn?.answer) && Object.keys(turn).length === 2);
}

export function validBooking(data) {
  if (data?.action === 'slots') return Object.keys(data).length === 1;
  if (typeof data?.name !== 'string' || !data.name.trim() || data.name.length > 100 ||
      /[<>\p{Cc}]/u.test(data.name) || typeof data.email !== 'string' || data.email.length > 254 ||
      /\p{Cc}/u.test(data.email) || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(data.email)) return false;
  if (data.action === 'share') return Object.keys(data).length === 4 && validHandoff(data.handoff, false);
  // Existing pages may still send the original calendar-only confirmation.
  return data.action === 'confirm' && data.confirmed === true &&
    (Object.hasOwn(data, 'handoff')
      ? Object.keys(data).length === 7 && validHandoff(data.handoff, true)
      : Object.keys(data).length === 6) &&
    Number.isSafeInteger(data.start) && typeof data.token === 'string' &&
    /^[a-f0-9-]{36}$/.test(data.token);
}

export async function forge(payload, request = fetch, env = process.env) {
  const origin = env.FORGE_CLIP_ORIGIN;
  const key = env.FORGE_CLIP_KEY;
  if (!origin || !key || key.length < 32) throw Error('Not connected');
  const url = new URL(origin);
  if (url.protocol !== 'https:' || !url.hostname.endsWith('.ts.net') || url.origin !== origin) {
    throw Error('Invalid connection');
  }
  const timeout = { match: 2000, replied: 1000, slots: 14500, share: 12000, confirm: 40000 }[payload.action];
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
  if (data.action === 'share') return { saved: result.saved === true };
  const status = ['taken', 'booked', 'unavailable'].includes(result.status) ? result.status : 'unknown';
  if (status === 'booked' && data.handoff) return { status, saved: result.saved === true };
  return { status };
}

export async function trainedReply(data, fallback, call = forge) {
  const { question, chat } = data;
  // Daniel's voice guide for the site's own reply. Without it the chat keeps its built-in wording rules.
  let voice = '';
  // Forge gets this question and the chat's random name, never history, drafts or contact fields.
  try {
    const found = await call({ action: 'match', question, ...(chat && { chat }) });
    const { answer } = found;
    if (typeof answer === 'string' && answer.trim() && answer.length <= 1200) return { answer, link: null };
    if (typeof found.voice === 'string' && found.voice.length <= 8000) voice = found.voice.trim();
  } catch { /* Calendar outages must not take down the catalog chat. */ }
  const result = await fallback(voice);
  // Forge keeps its own published answers. Only the site's go back, even after a failed match.
  if (chat) {
    try { await call({ action: 'replied', chat, question, answer: result.answer }); }
    catch { /* The visitor's reply never depends on this. */ }
  }
  return result;
}
