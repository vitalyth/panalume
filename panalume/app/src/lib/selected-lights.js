export function selectedLights(input) {
  return [...new Set((Array.isArray(input) ? input : []).filter((id) => typeof id === 'string' && id.startsWith('light.')))];
}

export function lightsCurrentlyOn(ids, getState) {
  return selectedLights(ids).filter((id) => getState(id)?.state === 'on');
}

// Keep the complete native light card inside the space provided by its parent.
export function fitLightTile(width, availableHeight, layout, themeScale = 100) {
  const naturalHeight = layout ? 90 : 170;
  if (width <= 0 || availableHeight <= 0) return { height: 0, scale: 100 };
  const height = Math.min(naturalHeight, availableHeight);
  const scale = Math.min(1, width / 220, height / naturalHeight);
  return { height, scale: 100 * scale / (Math.max(1, themeScale) / 100) };
}
