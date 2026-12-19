import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cameraEventMatches, eventImage } from '../src/lib/camera-event-match.js';
const card = { props: { entity: 'camera.wyzeapi_aabbccddeeff' }, event_action: { source: 'wyze', camera: 'camera.wyzeapi_aabbccddeeff' } };
test('Wyze events open only the matching camera', () => {
  assert.equal(cameraEventMatches(card, 'wyze_camera_event', { device_mac: 'AA:BB:CC:DD:EE:FF' }), true);
  assert.equal(cameraEventMatches(card, 'wyze_camera_event', { device_mac: '11:22:33:44:55:66' }), false);
  assert.equal(cameraEventMatches(card, 'wyze_camera_event', {}), false);
  assert.equal(cameraEventMatches({ ...card, props: { entity: 'camera.wyzeapi_112233445566' } }, 'wyze_camera_event', { device_mac: '11:22:33:44:55:66' }), false);
});
test('only selected device event types and genuine sensor activations match', () => {
  const e = { props: { entity: 'camera.keypad' }, event_action: { source: 'event:event.keypad:ring', camera: 'camera.keypad' } };
  const change = { entity_id: 'event.keypad', old_state: { state: 'a' }, new_state: { state: 'b', attributes: { event_type: 'ring' } } };
  assert.equal(cameraEventMatches(e, 'state_changed', change), true);
  assert.equal(cameraEventMatches(e, 'state_changed', { ...change, new_state: { state: 'b', attributes: { event_type: 'other' } } }), false);
  e.event_action.source = 'binary:binary_sensor.motion';
  assert.equal(cameraEventMatches(e, 'state_changed', { entity_id: 'binary_sensor.motion', old_state: { state: 'off' }, new_state: { state: 'on' } }), true);
  assert.equal(cameraEventMatches(e, 'state_changed', { entity_id: 'binary_sensor.motion', old_state: { state: 'unavailable' }, new_state: { state: 'on' } }), false);
});
test('only absolute HTTPS event images are accepted', () => {
  assert.equal(eventImage('javascript:alert(1)'), '');
  assert.equal(eventImage('/local/foo.jpg'), '');
  assert.equal(eventImage('https://example.com/a.jpg'), 'https://example.com/a.jpg');
});
