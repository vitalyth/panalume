// Report only observed states; a lock's state does not establish whether a door is open.
export function saverStatus(entities, connected) {
  const all = [...entities];
  const lights = all.filter(e => e.entity_id?.startsWith('light.'));
  const doors = all.filter(e => (e.entity_id?.startsWith('binary_sensor.') && ['door', 'garage_door', 'opening'].includes(e.attributes?.device_class)) || (e.entity_id?.startsWith('cover.') && ['door', 'garage'].includes(e.attributes?.device_class)));
  const known = e => !['unknown', 'unavailable'].includes(e.state);
  const open = doors.some(e => e.entity_id.startsWith('binary_sensor.') ? e.state === 'on' : ['open', 'opening'].includes(e.state));
  const doorStatus = !connected || !doors.length ? 'unknown' : open ? 'open' : doors.every(known) ? 'closed' : 'unknown';
  const climates = connected ? all.filter(e => e.entity_id?.startsWith('climate.') && ['heating', 'cooling', 'drying', 'fan'].includes(e.attributes?.hvac_action)) : [];
  return { lightsOn: connected && lights.some(known) ? lights.filter(e => e.state === 'on').length : null, doorStatus, climates };
}
