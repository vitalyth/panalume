export function selectedLights(input) {
  return [...new Set((Array.isArray(input) ? input : []).filter((id) => typeof id === 'string' && id.startsWith('light.')))];
}

export function lightsCurrentlyOn(ids, getState) {
  return selectedLights(ids).filter((id) => getState(id)?.state === 'on');
}

// Resize the frame, retaining the native content size and enough room for its controls.
export function fitLightTile(width, availableHeight, layout, themeScale = 100, iconName = '') {
  const naturalHeight = layout === 'icon' && iconName ? 110 : layout ? 90 : 170;
  if (width <= 0 || availableHeight <= 0) return { height: 0, scale: 100 };
  const minHeight = layout === 'icon' && iconName ? 110 : layout ? 90 : 130;
  const height = Math.max(minHeight, Math.min(naturalHeight, availableHeight));
  return { height, scale: 10000 / Math.max(1, themeScale) };
}
