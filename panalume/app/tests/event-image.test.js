import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadEventImage } from '../src/lib/event-image.js';

test('retries a temporarily unavailable event image', async () => {
 let calls = 0; const waits = [];
 const blob = await loadEventImage('https://example.test/image', {
  fetcher: async () => ++calls < 3 ? new Response('', { status: 502 }) : new Response('image'),
  pause: async ms => waits.push(ms),
 });
 assert.equal(await blob.text(), 'image');
 assert.deepEqual(waits, [1000, 3000]);
});
test('fails after the bounded retries and stops when aborted', async () => {
 let calls = 0;
 await assert.rejects(loadEventImage('x', { fetcher: async () => { calls++; return new Response('', { status: 502 }); }, pause: async () => {} }));
 assert.equal(calls, 3);
 const controller = new AbortController(); controller.abort();
 await assert.rejects(loadEventImage('x', { signal: controller.signal }), { name: 'AbortError' });
});
