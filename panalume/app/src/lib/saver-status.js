// Report only observed states; a lock's state does not establish whether a door is open.
export function saverStatus(entities, connected) {
  const all = [...entities];
  const lights = all.filter(e => e.entity_id?.startsWith('light.'));
  const doors = all.filter(e => (e.entity_id?.startsWith('binary_sensor.') && ['door', 'garage_door', 'opening'].includes(e.attributes?.device_class)) || (e.entity_id?.startsWith('cover.') && ['door', 'garage'].includes(e.attributes?.device_class)));
  const known = e => !['unknown', 'unavailable'].includes(e.state);
  const open = doors.some(e => e.entity_id.startsWith('binary_sensor.') ? e.state === 'on' : ['open', 'opening'].includes(e.state));
  const doorStatus = !connected || !doors.length ? 'unknown' : open ? 'open' : doors.every(known) ? 'closed' : 'unknown';
  const climates = connected ? all.filter(e => e.entity_id?.startsWith('climate.') && ['heating', 'cooling', 'drying', 'fan'].includes(e.attributes?.hvac_action)) : [];
  const frontLock = all.find(e => e.entity_id === 'lock.front_door');
  const frontSensor = doors.some(e => /front_door/i.test(e.entity_id));
  const garageOnly = doors.length > 0 && doors.every(e => ['garage', 'garage_door'].includes(e.attributes?.device_class));
  return { frontLockState: connected && frontLock ? frontLock.state : null, lightsOn: connected && lights.some(known) ? lights.filter(e => e.state === 'on').length : null, doorStatus, frontDoorUnknown: frontLock && !frontSensor, garageOnly, climates };
}
