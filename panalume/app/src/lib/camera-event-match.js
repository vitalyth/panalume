export function cameraEventMatches(card, type, data) {
  const camera = card?.props?.entity;
  const source = card?.event_action?.source;
  if (!camera || !source || card.event_action.camera !== camera || !data) return false;
  if (source === 'wyze' && type === 'wyze_camera_event') {
    const id = /^camera\.wyzeapi_([0-9a-f]+)$/i.exec(camera)?.[1]?.toLowerCase();
    const mac = String(data.device_mac || '').replace(/[^a-f0-9]/gi, '').toLowerCase();
    return !!id && mac === id;
  }
  if (type !== 'state_changed') return false;
  const next = data.new_state, prev = data.old_state;
  if (!next || !prev || next.state === prev.state) return false;
  if (source.startsWith('binary:')) return data.entity_id === source.slice(7) && next.state === 'on' && prev.state === 'off';
  if (source.startsWith('event:')) {
    const [, entity, kind] = source.split(':');
    return data.entity_id === entity && next.attributes?.event_type === kind;
  }
  return false;
}
export function eventImage(value) {
  if (typeof value !== 'string') return '';
  try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; }
}
