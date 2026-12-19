import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validWyzeEventUrl, fetchWyzeEventImage } from '../server/wyze-event-image.js';
const url = 'https://prod-sight-safe-auth.wyze.com/resource/example?signature=example';
test('accepts only the expected HTTPS Wyze media endpoint', () => {
  assert.equal(validWyzeEventUrl(url), true);
  for (const bad of ['http://prod-sight-safe-auth.wyze.com/resource/x', 'https://prod-sight-safe-auth.wyze.com.evil.test/resource/x', 'https://user@prod-sight-safe-auth.wyze.com/resource/x', 'https://prod-sight-safe-auth.wyze.com:444/resource/x', 'https://prod-sight-safe-auth.wyze.com/other', 'http://127.0.0.1/resource/x']) assert.equal(validWyzeEventUrl(bad), false);
});
test('uses compatible client and returns bounded image content without redirects', async () => {
  const result = await fetchWyzeEventImage(url, async (u, options) => {
    assert.equal(u, url); assert.equal(options.headers['User-Agent'], 'okhttp/4.9.3'); assert.equal(options.redirect, 'error');
    return new Response(Buffer.from([255,216,255,217]), { status: 200, headers: { 'Content-Type': 'image/jpeg' } });
  });
  assert.equal(result.type, 'image/jpeg'); assert.equal(result.bytes.length, 4);
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('denied', { status: 401 })));
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('not an image', { headers: { 'Content-Type': 'text/html' } })));
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('x', { headers: { 'Content-Type': 'image/jpeg', 'Content-Length': '9000000' } })));
});
