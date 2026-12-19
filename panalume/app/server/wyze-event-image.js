// Wyze's signed event URLs are served only to compatible clients. Do not send
// account credentials; accept only the exact event-media host and image bytes.
const HOST = 'prod-sight-safe-auth.wyze.com';
const STORAGE_HOSTS = new Set(['cp2usw2.blob.core.windows.net', 'cp3usw2.blob.core.windows.net']);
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
    if (target.protocol !== 'https:' || !STORAGE_HOSTS.has(target.hostname) || target.port || target.username || target.password) throw new Error('invalid image redirect');
    await response.body?.cancel();
    response = await fetcher(target.href, options);
  }
  const contentType = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!response.ok || !['image/jpeg', 'image/png', 'image/webp', 'application/octet-stream'].includes(contentType)) throw new Error('image unavailable');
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
  const bytes = Buffer.concat(chunks, size);
  const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  const type = jpeg ? 'image/jpeg' : png ? 'image/png' : webp ? 'image/webp' : '';
  if (!type) throw new Error('image unavailable');
  return { type, bytes };
}
