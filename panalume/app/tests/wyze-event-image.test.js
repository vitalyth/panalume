import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validWyzeEventUrl, fetchWyzeEventImage } from '../server/wyze-event-image.js';
const url = 'https://prod-sight-safe-auth.wyze.com/resource/example?signature=example';
test('accepts only the expected HTTPS Wyze media endpoint', () => {
  assert.equal(validWyzeEventUrl(url), true);
  for (const bad of ['http://prod-sight-safe-auth.wyze.com/resource/x', 'https://prod-sight-safe-auth.wyze.com.evil.test/resource/x', 'https://user@prod-sight-safe-auth.wyze.com/resource/x', 'https://prod-sight-safe-auth.wyze.com:444/resource/x', 'https://prod-sight-safe-auth.wyze.com/other', 'http://127.0.0.1/resource/x']) assert.equal(validWyzeEventUrl(bad), false);
});
test('uses compatible client and returns bounded image content', async () => {
  const result = await fetchWyzeEventImage(url, async (u, options) => {
    assert.equal(u, url); assert.equal(options.headers['User-Agent'], 'okhttp/4.9.3'); assert.equal(options.redirect, 'manual');
    return new Response(Buffer.from([255,216,255,217]), { status: 200, headers: { 'Content-Type': 'image/jpeg' } });
  });
  assert.equal(result.type, 'image/jpeg'); assert.equal(result.bytes.length, 4);
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('denied', { status: 401 })));
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('not an image', { headers: { 'Content-Type': 'text/html' } })));
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('x', { headers: { 'Content-Type': 'image/jpeg', 'Content-Length': '9000000' } })));
});

test('follows only the verified Wyze storage redirect', async () => {
  const destination = 'https://cp2usw2.blob.core.windows.net/test/photo.jpg?signature=x';
  let calls = 0;
  const image = await fetchWyzeEventImage(url, async (value) => {
    calls++;
    if (calls === 1) return new Response(null, { status: 301, headers: { Location: destination } });
    assert.equal(value, destination);
    return new Response(Buffer.from([255, 216, 255]), { headers: { 'Content-Type': 'image/jpeg' } });
  });
  assert.equal(calls, 2); assert.equal(image.bytes.length, 3);
  for (const bad of ['http://cp2usw2.blob.core.windows.net/x', 'https://example.com/x', 'https://cp2usw2.blob.core.windows.net.evil.test/x']) {
    let count = 0;
    await assert.rejects(fetchWyzeEventImage(url, async () => { count++; return new Response(null, { status: 302, headers: { Location: bad } }); }));
    assert.equal(count, 1);
  }
});

test('accepts JPEG delivered as octet-stream from the second verified storage host', async () => {
  let calls = 0;
  const result = await fetchWyzeEventImage(url, async () => {
    if (++calls === 1) return new Response(null, { status: 301, headers: { Location: 'https://cp3usw2.blob.core.windows.net/test/image' } });
    return new Response(Buffer.from([255, 216, 255, 217]), { headers: { 'Content-Type': 'application/octet-stream' } });
  });
  assert.equal(result.type, 'image/jpeg');
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('not-image', { headers: { 'Content-Type': 'application/octet-stream' } })));
  await assert.rejects(fetchWyzeEventImage(url, async () => new Response('not-image', { headers: { 'Content-Type': 'image/jpeg' } })));
});
