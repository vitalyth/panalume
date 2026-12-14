<script>
  import CardFrame from './CardFrame.svelte';
  import { app } from '../lib/config.svelte.js';
  import { fitLightTile } from '../lib/selected-lights.js';
  let { id, parentId, availableHeight = 0, layout = '', iconName = '', name = '', editing = false } = $props();
  let width = $state(0);
  const fit = $derived(fitLightTile(width, availableHeight, layout, Number(app.config.theme.cardScale) || 100, iconName));
  const lightCard = $derived({
    id: `${parentId}-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
    type: 'light',
    props: { entity: id, name, layout, icon_name: iconName },
    style: { scale: fit.scale },
  });
</script>

<div class="nested-light" style:height={`${fit.height}px`} bind:clientWidth={width}>
  {#if width > 0 && fit.height > 0}<CardFrame card={lightCard} w={width} h={fit.height} {editing} />{/if}
</div>

<style>
  .nested-light { position: relative; min-width: 0; }
</style>
