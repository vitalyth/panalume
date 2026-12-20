export const ACTION_COLORS = { heating: '#ff8a4c', preheating: '#ff8a4c', cooling: '#4fb4ff', drying: '#ffc861', fan: '#5bd88f', idle: '#7aa2ff', off: '#8a94a8' };
export const MODE_COLORS = { heat: '#ff8a4c', cool: '#4fb4ff', heat_cool: '#b48cff', auto: '#5bd88f', dry: '#ffc861', fan_only: '#5bd88f', off: '#8a94a8' };

export function climateColor(action, mode) {
  return ACTION_COLORS[action] && action !== 'idle' ? ACTION_COLORS[action] : MODE_COLORS[mode] || '#7aa2ff';
}
