// Wyze's signed event URLs are served only to compatible clients. Do not send
// account credentials; accept only the exact event-media host and image bytes.
const HOST = 'prod-sight-safe-auth.wyze.com';
const MAX_BYTES = 6 * 1024 * 1024;
export function validWyzeEventUrl(value) {
  if (typeof value !== 'string' || value.length > 12000) return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' && u.hostname === HOST && !u.port && !u.username && !u.password && u.pathname.startsWith('/resource/');
  } catch { return false; }
}
export async function fetchWyzeEventImage(value, fetcher = fetch) {
  if (!validWyzeEventUrl(value)) throw new Error('invalid image URL');
  const options = { headers: { 'User-Agent': 'okhttp/4.9.3' }, redirect: 'manual', signal: AbortSignal.timeout(12000) };
  let response = await fetcher(value, options);
  if ([301, 302, 303, 307, 308].includes(response.status)) {
    const location = response.headers.get('location');
    let target;
    try { target = new URL(location, value); } catch { throw new Error('invalid image redirect'); }
    if (target.protocol !== 'https:' || target.hostname !== 'cp2usw2.blob.core.windows.net' || target.port || target.username || target.password) throw new Error('invalid image redirect');
    await response.body?.cancel();
    response = await fetcher(target.href, options);
  }
  const type = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!response.ok || !['image/jpeg', 'image/png', 'image/webp'].includes(type)) throw new Error('image unavailable');
  const length = Number(response.headers.get('content-length'));
  if (length > MAX_BYTES || !response.body) throw new Error('image too large');
  const reader = response.body.getReader(); const chunks = []; let size = 0;
  try {
    for (;;) {
      const { done, value: chunk } = await reader.read();
      if (done) break;
      size += chunk.byteLength;
      if (size > MAX_BYTES) throw new Error('image too large');
      chunks.push(chunk);
    }
  } finally { await reader.cancel().catch(() => {}); }
  if (!size) throw new Error('image unavailable');
  return { type, bytes: Buffer.concat(chunks, size) };
}
