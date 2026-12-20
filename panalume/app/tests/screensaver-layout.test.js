import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeScreensaverItems, showScreensaverClock, screensaverEntityIds } from '../src/lib/screensaver-layout.js';

test('places moving items inside the display and avoids occupied regions', () => {
 const vals = [0, 0, .8, .8, .5, .5]; let i = 0;
 const positions = placeScreensaverItems(1000, 600, [{ id: 'a', width: 200, height: 100 }, { id: 'b', width: 200, height: 100 }], [{ x: 0, y: 0, width: 300, height: 200 }], () => vals[i++ % vals.length]);
 assert.deepEqual(positions.a, { x: 640, y: 400 });
 assert.deepEqual(positions.b, { x: 400, y: 250 });
});
test('handles an item larger than the available screen', () => {
 assert.deepEqual(placeScreensaverItems(100, 100, [{ id: 'large', width: 200, height: 200 }], [], () => .5), { large: { x: 0, y: 0 } });
});
test('does not move through a fixed corner item', () => {
 const result = placeScreensaverItems(1000, 500, [{ id: 'group', width: 100, height: 100 }], [{ x: 400, y: 0, width: 200, height: 500 }], () => .9, { group: { x: 0, y: 0 } });
 assert.deepEqual(result.group, { x: 0, y: 0 });
});
test('shows the floating clock by default and preserves existing photo-only settings', () => {
 assert.equal(showScreensaverClock({}), true);
 assert.equal(showScreensaverClock({ saver_show_clock: false }), false);
 assert.equal(showScreensaverClock({ saver_photos: 'folder', saver_no_clock: true }), false);
 assert.equal(showScreensaverClock({ saver_photos: 'folder', saver_no_clock: true, saver_show_clock: true }), true);
});
test('watches entities that are used only by the screensaver', () => {
 assert.deepEqual(screensaverEntityIds({ saver_items: [{ kind: 'entity', ref: 'sensor.lights_on' }, { kind: 'entity', ref: 'climate.room' }, { kind: 'entity', ref: '' }, { kind: 'other', ref: 'sensor.skip' }] }), ['sensor.lights_on', 'climate.room']);
 assert.deepEqual(screensaverEntityIds(), []);
});
