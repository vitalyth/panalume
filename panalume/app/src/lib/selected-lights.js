export function selectedLights(input) {
  return [...new Set((Array.isArray(input) ? input : []).filter((id) => typeof id === 'string' && id.startsWith('light.')))];
}

export function lightsCurrentlyOn(ids, getState) {
  return selectedLights(ids).filter((id) => getState(id)?.state === 'on');
}
