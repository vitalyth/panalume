// Use conventional entity IDs only as a starting point; every choice is editable.
export function ovenAutofill(ids) {
  const all = new Set(ids);
  const upper = [...all].find(id => /^sensor\..*oven.*_upper_current_status$/i.test(id));
  const lower = [...all].find(id => /^sensor\..*oven.*_lower_current_status$/i.test(id));
  const match = (upper || lower)?.match(/^sensor\.(.+)_(upper|lower)_current_status$/i);
  if (!match) return {};
  const prefix = match[1];
  const pick = (domain, side, suffix) => {
    const id = `${domain}.${prefix}_${side}_${suffix}`;
    return all.has(id) ? id : '';
  };
  return Object.fromEntries(['upper', 'lower'].flatMap(side => [
    [`${side}_status`, pick('sensor', side, 'current_status')],
    [`${side}_temperature`, pick('number', side, 'temperature')],
    [`${side}_mode`, pick('select', side, 'cook_mode')],
    [`${side}_operation`, pick('select', side, 'operation')],
    [`${side}_remote`, pick('binary_sensor', side, 'remote_start')],
  ]));
}

export function ovenState(entity) {
  const state = entity?.state;
  if (!state || ['unknown', 'unavailable'].includes(state)) return 'Unknown';
  return ({ preheating: 'Preheating', cooking_in_progress: 'Cooking', done: 'Done', initial: 'Idle', cooling: 'Cooling' })[state]
    || state.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
}

export function ovenTemperature(entity) {
  if (!entity || ['unknown', 'unavailable', ''].includes(entity.state)) return null;
  const value = Number(entity.state);
  return Number.isFinite(value) ? value : null;
}
