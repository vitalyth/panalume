import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screensaverKind, screensaverVisible, screensaverColor } from '../src/lib/screensaver-display.js';
const e = (id, state, attrs = {}) => ({ entity_id: id, state, attributes: attrs });

test('automatically shows open doors, unlocked locks, and positive light counts only', () => {
 const door = e('binary_sensor.door', 'on', { device_class: 'door' });
 assert.equal(screensaverVisible({}, door), true);
 assert.equal(screensaverColor({}, door), '#ff8a72');
 assert.equal(screensaverVisible({}, { ...door, state: 'off' }), false);
 assert.equal(screensaverVisible({}, e('cover.garage', 'closed', { device_class: 'garage' })), false);
 assert.equal(screensaverVisible({}, e('lock.front', 'locked')), false);
 assert.equal(screensaverVisible({}, e('lock.front', 'unlocked')), true);
 assert.equal(screensaverKind({}, e('sensor.lights_on', '2')), 'lights');
 assert.equal(screensaverVisible({}, e('sensor.lights_on', '0')), false);
 assert.equal(screensaverVisible({}, e('sensor.lights_on', '2')), true);
 assert.equal(screensaverColor({}, e('sensor.lights_on', '2')), '#ffc861');
});
test('thermostat colors follow actual action, and idle is hidden in automatic mode', () => {
 const climate = e('climate.room', 'heat', { hvac_action: 'cooling' });
 assert.equal(screensaverColor({}, climate), '#4fb4ff');
 assert.equal(screensaverVisible({}, climate), true);
 assert.equal(screensaverVisible({}, e('climate.room', 'heat', { hvac_action: 'idle' })), false);
 assert.equal(screensaverVisible({ condition: 'always' }, e('climate.room', 'heat', { hvac_action: 'idle' })), true);
});
test('supports custom conditions and colors without treating unknown as closed', () => {
 const sensor = e('sensor.level', '20');
 assert.equal(screensaverVisible({ condition: 'above', condition_value: 10 }, sensor), true);
 assert.equal(screensaverVisible({ condition: 'below', condition_value: 10 }, sensor), false);
 assert.equal(screensaverVisible({ condition: 'equals', condition_value: '20' }, sensor), true);
 assert.equal(screensaverColor({ color_mode: 'custom', active_color: '#123456' }, sensor), '#123456');
 const unknownDoor = e('binary_sensor.door', 'unavailable', { device_class: 'door' });
 assert.equal(screensaverVisible({}, unknownDoor), true);
 assert.equal(screensaverColor({}, unknownDoor), '#9ba6b8');
 assert.equal(screensaverVisible({ condition: 'inactive' }, unknownDoor), false);
});
