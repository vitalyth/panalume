import { app, layout, setView } from './config.svelte.js';
import { subscribe } from './ha.svelte.js';
import { attention } from './notify.svelte.js';
import { cameraEventMatches, eventImage } from './camera-event-match.js';

const recent = new Map();
function receive(type, event) {
  if (!app.config || app.editing || !event?.data) return;
  const placed = new Set(Object.values(layout().zones || {}).flat().map((p) => p.card));
  for (const card of Object.values(app.config.cards)) {
    if (card.type !== 'camera-events' || !placed.has(card.id) || !cameraEventMatches(card, type, event.data)) continue;
    const now = Date.now();
    if (now - (recent.get(card.id) || 0) < 10000) continue;
    if (app.popup && !app.popup.eventCamera) continue;
    recent.set(card.id, now);
    const settings = card.event_action;
    attention.at = now;
    if (settings.action === 'navigate') { if (settings.view) setView(settings.view); }
    else if (settings.action === 'more-info') app.popup = { entity: card.props.entity };
    else {
      app.popup = { camera: card.props.entity, name: card.props.name, eventCamera: true, image: eventImage(event.data.event_screenshot), eventAt: event.data.event_ts || null, seconds: settings.seconds === undefined || settings.seconds === '' ? 30 : Math.max(0, Number(settings.seconds) || 0) };
    }
    break;
  }
}
subscribe({ type: 'subscribe_events', event_type: 'wyze_camera_event' }, (e) => receive('wyze_camera_event', e));
subscribe({ type: 'subscribe_events', event_type: 'state_changed' }, (e) => receive('state_changed', e));
