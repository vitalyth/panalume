const intersects = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

// Preserve existing photo-only layouts until the new setting is explicitly set.
export function showScreensaverClock(layout = {}) {
  if (typeof layout.saver_show_clock === 'boolean') return layout.saver_show_clock;
  return !(layout.saver_photos && layout.saver_no_clock);
}

// Screensaver entities need live updates even when no dashboard card uses them.
export function screensaverEntityIds(layout = {}) {
  return (Array.isArray(layout?.saver_items) ? layout.saver_items : [])
    .filter(item => item?.kind === 'entity' && typeof item.ref === 'string' && item.ref)
    .map(item => item.ref);
}

// Keep each item inside the viewport and avoid already placed elements when possible.
export function placeScreensaverItems(width, height, items, reserved = [], random = Math.random, previous = {}) {
  const placed = reserved.map(r => ({ ...r }));
  const result = {};
  for (const item of items) {
    const w = Math.min(width, item.width), h = Math.min(height, item.height);
    const old = previous[item.id];
    const origin = old && { x: old.x, y: old.y, width: w, height: h };
    const canAvoidPath = origin && !placed.some(other => intersects(origin, other));
    let candidate = null;
    for (let attempt = 0; attempt < 80; attempt++) {
      const x = Math.round(random() * Math.max(0, width - w));
      const y = Math.round(random() * Math.max(0, height - h));
      const next = { x, y, width: w, height: h };
      const swept = origin && { x: Math.min(origin.x, x), y: Math.min(origin.y, y), width: w + Math.abs(origin.x - x), height: h + Math.abs(origin.y - y) };
      if (!placed.some(other => intersects(next, other) || (canAvoidPath && intersects(swept, other)))) { candidate = next; break; }
    }
    // A crowded screen may have no safe path. Keep the old position, or scan for
    // a free initial position when random candidates happened to miss one.
    if (!candidate && canAvoidPath) candidate = origin;
    if (!candidate) {
      const maxX = Math.max(0, width - w), maxY = Math.max(0, height - h);
      for (let y = 0; y <= maxY && !candidate; y += Math.max(1, Math.min(40, maxY || 1))) {
        for (let x = 0; x <= maxX; x += Math.max(1, Math.min(40, maxX || 1))) {
          const next = { x, y, width: w, height: h };
          if (!placed.some(other => intersects(next, other))) { candidate = next; break; }
        }
      }
    }
    if (!candidate) candidate = { x: Math.min(Math.max(0, old?.x || 0), Math.max(0, width - w)), y: Math.min(Math.max(0, old?.y || 0), Math.max(0, height - h)), width: w, height: h };
    result[item.id] = { x: candidate.x, y: candidate.y };
    placed.push(candidate);
  }
  return result;
}
