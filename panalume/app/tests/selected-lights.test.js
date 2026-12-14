import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectedLights, lightsCurrentlyOn, fitLightTile } from '../src/lib/selected-lights.js';

test('only selected, valid and distinct light entities are used', () => {
  assert.deepEqual(selectedLights(['light.a', 'switch.b', 'light.a', null, 'light.c']), ['light.a', 'light.c']);
  assert.deepEqual(selectedLights(null), []);
});

test('nested light preserves content size while the frame resizes', () => {
  assert.deepEqual(fitLightTile(440, 170, '', 100), { height: 170, scale: 100 });
  assert.deepEqual(fitLightTile(220, 85, '', 100), { height: 130, scale: 100 });
  assert.deepEqual(fitLightTile(110, 170, '', 100), { height: 170, scale: 100 });
  assert.deepEqual(fitLightTile(220, 85, '', 200), { height: 130, scale: 50 });
  assert.equal(fitLightTile(0, 100, '', 100).height, 0);
  assert.equal(fitLightTile(220, 70, 'icon', 100, 'below').height, 110);
});

test('bulk off targets only selected lights that report on', () => {
  const states = { 'light.a': { state: 'on' }, 'light.b': { state: 'off' }, 'light.c': { state: 'unavailable' }, 'light.other': { state: 'on' } };
  assert.deepEqual(lightsCurrentlyOn(['light.a', 'light.a', 'light.b', 'light.c', 'light.missing'], (id) => states[id]), ['light.a']);
});
