// Report only observed states; a lock's state does not establish whether a door is open.
export function saverStatus(entities, connected) {
  const all = [...entities];
  const lights = all.filter(e => e.entity_id?.startsWith('light.'));
  const doors = all.filter(e => (e.entity_id?.startsWith('binary_sensor.') && ['door', 'garage_door', 'opening'].includes(e.attributes?.device_class)) || (e.entity_id?.startsWith('cover.') && ['door', 'garage'].includes(e.attributes?.device_class)));
  const known = e => !['unknown', 'unavailable'].includes(e.state);
  const openDoors = connected ? doors.filter(e => e.entity_id.startsWith('binary_sensor.') ? e.state === 'on' : ['open', 'opening'].includes(e.state)) : [];
  // HA can expose both a cover and a door sensor for the same garage door.
  const doorName = e => {
    const name = e.attributes?.friendly_name || e.entity_id.split('.')[1].replaceAll('_', ' ');
    return name.replace(/\s+door open$/i, '').replace(/^(.*\bgarage door)\s+garage door$/i, '$1');
  };
  const openDoorNames = [...new Map(openDoors.map(e => { const name = doorName(e); return [name.toLocaleLowerCase(), name]; })).values()];
  const open = openDoors.length > 0;
  const doorStatus = !connected || !doors.length ? 'unknown' : open ? 'open' : doors.every(known) ? 'closed' : 'unknown';
  const climates = connected ? all.filter(e => e.entity_id?.startsWith('climate.') && ['heating', 'preheating', 'cooling', 'drying', 'fan'].includes(e.attributes?.hvac_action)) : [];
  const frontLock = all.find(e => e.entity_id === 'lock.front_door');
  const frontSensor = doors.some(e => /front_door/i.test(e.entity_id));
  const garageOnly = doors.length > 0 && doors.every(e => ['garage', 'garage_door'].includes(e.attributes?.device_class));
  return { frontLockState: connected && frontLock ? frontLock.state : null, lightsOn: connected && lights.some(known) ? lights.filter(e => e.state === 'on').length : null, doorStatus, openDoorNames, doorsUnknown: connected && doors.some(e => !known(e)), frontDoorUnknown: frontLock && !frontSensor, garageOnly, climates };
}
