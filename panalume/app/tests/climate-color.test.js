import { test } from 'node:test';
import assert from 'node:assert/strict';
import { climateColor } from '../src/lib/climate-color.js';

test('uses the active thermostat action and falls back to the selected mode', () => {
 assert.equal(climateColor('heating', 'cool'), '#ff8a4c');
 assert.equal(climateColor('cooling', 'heat'), '#4fb4ff');
 assert.equal(climateColor('drying', 'dry'), '#ffc861');
 assert.equal(climateColor('fan', 'fan_only'), '#5bd88f');
 assert.equal(climateColor('idle', 'heat_cool'), '#b48cff');
});
