import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectedLights, lightsCurrentlyOn } from '../src/lib/selected-lights.js';

test('only selected, valid and distinct light entities are used', () => {
  assert.deepEqual(selectedLights(['light.a', 'switch.b', 'light.a', null, 'light.c']), ['light.a', 'light.c']);
  assert.deepEqual(selectedLights(null), []);
});

test('bulk off targets only selected lights that report on', () => {
  const states = { 'light.a': { state: 'on' }, 'light.b': { state: 'off' }, 'light.c': { state: 'unavailable' }, 'light.other': { state: 'on' } };
  assert.deepEqual(lightsCurrentlyOn(['light.a', 'light.a', 'light.b', 'light.c', 'light.missing'], (id) => states[id]), ['light.a']);
});
