// Event media can arrive a little later than the event itself.
export async function loadEventImage(url, { signal, fetcher = fetch, pause = delay } = {}) {
  const delays = [0, 1000, 3000];
  for (const ms of delays) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if (ms) await pause(ms, signal);
    try {
      const response = await fetcher('api/wyze-event-image', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }), signal,
      });
      if (response.ok) return await response.blob();
    } catch (err) {
      if (signal?.aborted) throw err;
    }
  }
  throw new Error('Event image unavailable');
}

function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const done = () => { signal?.removeEventListener('abort', abort); resolve(); };
    const timer = setTimeout(done, ms);
    const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted', 'AbortError')); };
    signal?.addEventListener('abort', abort, { once: true });
  });
}
