import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ovenAutofill, ovenState, ovenTemperature } from '../src/lib/oven.js';

test('detects matching oven entities without mixing devices', () => {
 const ids = ['sensor.kitchen_oven_upper_current_status', 'sensor.kitchen_oven_lower_current_status', 'number.kitchen_oven_upper_temperature', 'select.kitchen_oven_lower_cook_mode', 'number.other_oven_lower_temperature'];
 const found = ovenAutofill(ids);
 assert.equal(found.upper_temperature, ids[2]);
 assert.equal(found.lower_mode, ids[3]);
 assert.equal(found.lower_temperature, '');
 assert.deepEqual(ovenAutofill(['sensor.unrelated']), {});
});
test('distinguishes unknown state and target temperature from zero', () => {
 assert.equal(ovenState({state: 'cooking_in_progress'}), 'Cooking');
 assert.equal(ovenState({state: 'unavailable'}), 'Unknown');
 assert.equal(ovenTemperature({state: 'unknown'}), null);
 assert.equal(ovenTemperature({state: '0'}), 0);
});
