import { climateColor } from './climate-color.js';

export function screensaverKind(item, entity) {
  if (item.display && item.display !== 'auto') return item.display;
  const id = entity?.entity_id || item.ref || '';
  const domain = id.split('.')[0], deviceClass = entity?.attributes?.device_class;
  if (domain === 'climate') return 'thermostat';
  if (domain === 'lock') return 'lock';
  if ((domain === 'binary_sensor' && ['door', 'garage_door', 'opening'].includes(deviceClass)) || (domain === 'cover' && ['door', 'garage'].includes(deviceClass))) return 'door';
  if (domain === 'light' || (domain === 'sensor' && /(?:^|_)lights?_on(?:_count)?$/i.test(id.split('.')[1] || ''))) return 'lights';
  return 'simple';
}

export function screensaverActive(entity, kind) {
  if (!entity || ['unknown', 'unavailable', ''].includes(entity.state)) return null;
  const state = String(entity.state).toLowerCase();
  if (kind === 'thermostat') {
    const action = entity.attributes?.hvac_action;
    return action ? ['heating', 'preheating', 'cooling', 'drying', 'fan'].includes(action) : null;
  }
  if (kind === 'door') return ['on', 'open', 'opening', 'closing', 'stopped'].includes(state);
  if (kind === 'lock') return ['unlocked', 'unlocking', 'jammed', 'open'].includes(state);
  if (state === 'on' || state === 'open' || state === 'unlocked' || state === 'true') return true;
  if (state === 'off' || state === 'closed' || state === 'locked' || state === 'false') return false;
  const value = Number(state);
  return Number.isFinite(value) ? value > 0 : null;
}

export function screensaverVisible(item, entity, connected = true) {
  const condition = item.condition || 'auto';
  const kind = screensaverKind(item, entity);
  const active = connected ? screensaverActive(entity, kind) : null;
  if (condition === 'always') return true;
  if (condition === 'auto') return ['door', 'lock', 'lights', 'thermostat'].includes(kind) ? active !== false : true;
  if (condition === 'active') return active === true;
  if (condition === 'inactive') return active === false;
  if (!connected || !entity || ['unknown', 'unavailable', ''].includes(entity.state)) return false;
  if (condition === 'equals') return String(entity.state).toLowerCase() === String(item.condition_value ?? '').trim().toLowerCase();
  if (condition === 'above' || condition === 'below') {
    if (item.condition_value == null || item.condition_value === '') return false;
    const value = Number(entity.state), threshold = Number(item.condition_value);
    return Number.isFinite(value) && Number.isFinite(threshold) && (condition === 'above' ? value > threshold : value < threshold);
  }
  return true;
}

export function screensaverColor(item, entity, connected = true) {
  const kind = screensaverKind(item, entity);
  const active = connected ? screensaverActive(entity, kind) : null;
  if (active === null) return '#9ba6b8';
  if (item.color_mode === 'custom') {
    const value = active ? item.active_color : item.inactive_color;
    if (/^#[0-9a-f]{6}$/i.test(value || '')) return value;
  }
  if (kind === 'thermostat') return climateColor(entity.attributes?.hvac_action, entity.state);
  if (!active) return '#9ba6b8';
  if (kind === 'door' || kind === 'lock') return '#ff8a72';
  if (kind === 'lights') return '#ffc861';
  return '#7aa2ff';
}
