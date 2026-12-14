import { test } from 'node:test';
import assert from 'node:assert/strict';
import { saverStatus } from '../src/lib/saver-status.js';
const e = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes });
test('reports lights and open doors without treating an unlocked lock as an open door', () => {
 const all = [e('light.a','on'), e('light.b','off'), e('lock.door','unlocked'), e('binary_sensor.garage','off',{device_class:'garage_door'})];
 assert.equal(saverStatus(all,true).lightsOn,1);
 assert.equal(saverStatus(all,true).doorStatus,'closed');
 assert.equal(saverStatus(all,true).garageOnly,true);
 const withFront = saverStatus([...all,e('lock.front_door','unlocked',{door_open:false})],true);
 assert.equal(withFront.frontDoorUnknown,true);
 assert.equal(withFront.frontLockState,'unlocked');
 assert.equal(saverStatus(all,false).frontLockState,null);
 all[3].state='on'; assert.equal(saverStatus(all,true).doorStatus,'open');
 all[3].state='unavailable'; assert.equal(saverStatus(all,true).doorStatus,'unknown');
 assert.equal(saverStatus(all,false).lightsOn,null);
});
test('shows only actively running thermostats', () => {
 const all = [e('climate.a','heat',{hvac_action:'idle'}),e('climate.b','heat',{hvac_action:'heating'})];
 assert.deepEqual(saverStatus(all,true).climates.map(x=>x.entity_id),['climate.b']);
 assert.equal(saverStatus(all,false).climates.length,0);
});
