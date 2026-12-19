import { app, layout, setView } from './config.svelte.js';
import { subscribe } from './ha.svelte.js';
import { attention } from './notify.svelte.js';
import { cameraEventMatches, eventImage } from './camera-event-match.js';

const recent = new Map();
function receive(type, event) {
  if (!app.config || app.editing || !event?.data) return;
  const data = event.data;
  const open = app.popup;
  // A continuous motion sensor keeps the camera open until it becomes clear.
  if (type === 'state_changed' && open?.eventCamera && open.motionEntity === data.entity_id && data.new_state?.state !== 'on') {
    open.motionActive = false;
    open.activityAt = Date.now();
  }
  const placed = new Set(Object.values(layout().zones || {}).flat().map((p) => p.card));
  for (const card of Object.values(app.config.cards)) {
    if (card.type !== 'camera-events' || !placed.has(card.id) || !cameraEventMatches(card, type, event.data)) continue;
    const now = Date.now();
    // Refresh the open window before applying the duplicate-opening cooldown.
    if (app.popup?.eventCamera && app.popup.eventCardId === card.id) {
      app.popup.activityAt = now;
      if (app.popup.motionEntity) app.popup.motionActive = true;
      const image = eventImage(event.data.event_screenshot);
      if (image) { app.popup.image = image; app.popup.eventAt = event.data.event_ts || now; }
      attention.at = now;
      break;
    }
    const settings = card.event_action;
    if (settings.action && settings.action !== 'fullscreen' && now - (recent.get(card.id) || 0) < 10000) continue;
    if (app.popup && !app.popup.eventCamera) continue;
    recent.set(card.id, now);
    attention.at = now;
    if (settings.action === 'navigate') { if (settings.view) setView(settings.view); }
    else if (settings.action === 'more-info') app.popup = { entity: card.props.entity };
    else {
      app.popup = { camera: card.props.entity, name: card.props.name, eventCamera: true, eventCardId: card.id, activityAt: now, motionEntity: settings.source.startsWith('binary:') ? settings.source.slice(7) : '', motionActive: settings.source.startsWith('binary:'), image: eventImage(event.data.event_screenshot), eventAt: event.data.event_ts || null, seconds: settings.seconds === undefined || settings.seconds === '' ? 120 : Math.max(0, Number(settings.seconds) || 0) };
    }
    break;
  }
}
subscribe({ type: 'subscribe_events', event_type: 'wyze_camera_event' }, (e) => receive('wyze_camera_event', e));
subscribe({ type: 'subscribe_events', event_type: 'state_changed' }, (e) => receive('state_changed', e));
