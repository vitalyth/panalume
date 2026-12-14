<script module>
  import { states } from '../lib/ha.svelte.js';
  export const meta = {
    type: 'selected-lights', name: 'Selected lights', icon: 'mdi:lightbulb-group-outline', category: 'Controls',
    size: { w: 520, h: 220 }, tap: 'none', hold: 'none',
    defaults: { title: 'Lights', entities: [], only_on: true, light_layout: '' },
    autofill: () => {
      const entities = [...states.keys()].filter((id) => id.startsWith('light.')).sort();
      return { entities, initial_lights_pending: entities.length === 0 };
    },
    fields: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'entities', label: 'Lights', type: 'entities', domain: 'light', names: true, hint: 'All lights are selected when the card is added. Remove or add lights here; All off only affects these lights.' },
      { key: 'only_on', label: 'Show only lights that are on', type: 'bool', hint: 'When disabled, every selected light is shown.' },
      { key: 'tile_width', label: 'Light tile width (px)', type: 'number', hint: 'Minimum width of each light tile. Tiles expand to fill the row and fit narrow screens.' },
      { key: 'scroll_direction', label: 'Scroll direction', type: 'select', options: [
        { value: 'vertical', label: 'Vertical' }, { value: 'horizontal', label: 'Horizontal' },
      ], hint: 'Horizontal displays the lights in a single scrollable row.' },
      { key: 'light_layout', label: 'Light card layout', type: 'select', options: [
        { value: '', label: 'Full light card' }, { value: 'horizontal', label: 'Horizontal' },
        { value: 'vertical', label: 'Vertical' }, { value: 'icon', label: 'Icon' },
      ] },
      { key: 'icon_name', label: 'Name with the Icon layout', type: 'select', options: [
        { value: '', label: 'Hidden' }, { value: 'below', label: 'Below the icon' }, { value: 'above', label: 'Above the icon' },
      ], hint: 'Applies when the light card layout is Icon.' },
    ],
  };
</script>

<script>
  import Icon from '../components/Icon.svelte';
  import SelectedLightTile from '../components/SelectedLightTile.svelte';
  import { t } from '../lib/tpl.js';
  import { callService } from '../lib/ha.svelte.js';
  import { changed } from '../lib/config.svelte.js';
  import { selectedLights, lightsCurrentlyOn } from '../lib/selected-lights.js';
  let { props, card, editing = false } = $props();
  let availableHeight = $state(0);
  $effect(() => {
    if (!props.initial_lights_pending) return;
    const initial = [...states.keys()].filter((id) => id.startsWith('light.')).sort();
    if (!initial.length) return;
    if (!(props.entities || []).length) props.entities = initial;
    props.initial_lights_pending = false;
    changed();
  });
  const ids = $derived(selectedLights(props.entities));
  const lights = $derived(ids.map((id) => ({ id, entity: states.get(id) })));
  const onIds = $derived(lightsCurrentlyOn(ids, (id) => states.get(id)));
  const on = $derived(lights.filter(({ id }) => onIds.includes(id)));
  const visible = $derived(props.only_on === false ? lights : on);
  const tileWidth = $derived(Math.max(120, Math.min(1000, Number(props.tile_width) || 220)));
  function allOff() {
    if (editing || !on.length) return;
    callService('light', 'turn_off', {}, { entity_id: onIds });
  }
</script>

<div class="lights">
  <div class="head">
    <div class="heading"><span class="title">{t(props.title) || 'Lights'}</span><span class="count">{on.length} on</span></div>
    <button class="all" type="button" data-stop disabled={!on.length || editing} onclick={allOff} aria-label="Turn off selected lights" title="Turn off selected lights"><Icon icon="mdi:lightbulb-group-off-outline" size="1.25em" /><span>All off</span></button>
  </div>
  <div class="tiles" class:horizontal={props.scroll_direction === 'horizontal'} style:--tile-width={`${tileWidth}px`} bind:clientHeight={availableHeight}>
    {#each visible as { id } (id)}
      <SelectedLightTile {id} parentId={card?.id || 'lights'} {availableHeight} layout={props.light_layout || ''} iconName={props.icon_name || ''} name={props.names?.[id] || ''} {editing} />
    {/each}
    {#if !ids.length}<div class="empty">Choose lights in the card settings.</div>{:else if !visible.length}<div class="empty">No lights on</div>{/if}
  </div>
</div>

<style>
  .lights { height: 100%; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
  .head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .heading { display: flex; align-items: baseline; gap: 9px; min-width: 0; }
  .title { font-size: 1.1em; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .count { font-size: .8em; color: var(--muted); white-space: nowrap; }
  button { font: inherit; color: inherit; border: 0; cursor: pointer; }
  button:disabled { cursor: default; opacity: .45; }
  .all { display: inline-flex; align-items: center; gap: 5px; padding: 7px 10px; border-radius: 10px; background: rgba(255,255,255,.09); white-space: nowrap; }
  .tiles { flex: 1; display: grid; grid-template-columns: repeat(auto-fill,minmax(min(var(--tile-width),100%),1fr)); grid-auto-rows: min-content; align-content: start; gap: 8px; overflow: auto; min-height: 0; }
  .tiles.horizontal { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: min(var(--tile-width),100%); grid-auto-rows: min-content; justify-content: start; }
  .empty { padding: 8px 0; color: var(--muted); font-size: .85em; }
</style>
