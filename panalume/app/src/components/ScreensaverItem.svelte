<script>
  import Icon from './Icon.svelte';
  import { states, conn } from '../lib/ha.svelte.js';
  import { name, entityIcon, stateText } from '../lib/entity.js';
  import { screensaverKind, screensaverColor } from '../lib/screensaver-display.js';

  let { item } = $props();
  const entity = $derived(states.get(item.ref));
  const kind = $derived(screensaverKind(item, entity));
  const color = $derived(screensaverColor(item, entity, conn.connected));
  const available = $derived(conn.connected && entity && !['unknown', 'unavailable'].includes(entity.state));

  function text() {
    if (!available) return `${entity ? name(entity) : item.ref}: Unavailable`;
    if (kind === 'lights' && entity.entity_id.startsWith('sensor.') && Number.isFinite(Number(entity.state))) {
      const n = Number(entity.state);
      return `${n} ${n === 1 ? 'light' : 'lights'} on`;
    }
    if (kind === 'door') {
      const status =
        entity.state === 'on' ? 'Open' : entity.state === 'off' ? 'Closed' : String(entity.state).replace(/^./, (c) => c.toUpperCase());
      return `${name(entity)}: ${status}`;
    }
    return `${name(entity)}: ${stateText(entity)}`;
  }
</script>

{#if kind === 'thermostat'}
  <span class="dial" style:--climate-color={color} title={entity ? name(entity) : item.ref}>
    <span class="dial-action">{available ? entity.attributes?.hvac_action || entity.state : 'Unavailable'}</span>
    <span class="dial-temp">{available ? (entity.attributes?.temperature ?? entity.attributes?.current_temperature ?? '—') : '—'}°</span>
    {#if available && entity.attributes?.current_temperature != null}<span class="dial-current">
        Now {entity.attributes.current_temperature}°
      </span>{/if}
  </span>
{:else}
  <span class="status-item" style:color><Icon icon={entity ? entityIcon(entity) : 'mdi:help-circle-outline'} size="1.1em" /> {text()}</span>
{/if}

<style>
  .status-item {
    display: inline-flex;
    align-items: center;
    gap: 0.35em;
    font-size: clamp(12px, 1.25vw, 18px);
    font-weight: 500;
  }
  .status-item :global(svg) {
    flex: none;
  }
  .dial {
    box-sizing: border-box;
    flex: none;
    width: var(--dial-size, clamp(72px, 12vmin, 130px));
    aspect-ratio: 1;
    border: 3px solid color-mix(in srgb, var(--climate-color) 70%, transparent);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: var(--climate-color);
    background: color-mix(in srgb, var(--climate-color) 12%, #101218);
  }
  .dial-action {
    font-size: clamp(9px, 1vmin, 12px);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .dial-temp {
    font-size: var(--temp-size, clamp(23px, 4vmin, 42px));
    line-height: 1.1;
    font-weight: 400;
  }
  .dial-current {
    font-size: clamp(9px, 1vmin, 12px);
    color: rgba(255, 255, 255, 0.7);
  }
</style>
