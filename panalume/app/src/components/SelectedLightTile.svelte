<script>
  import CardFrame from './CardFrame.svelte';
  let { id, parentId, layout = '', name = '', editing = false } = $props();
  let width = $state(0);
  const height = $derived(layout === '' ? 170 : 90);
  const lightCard = $derived({
    id: `${parentId}-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`,
    type: 'light',
    props: { entity: id, name, layout },
  });
</script>

<div class="nested-light" style:height={`${height}px`} bind:clientWidth={width}>
  {#if width > 0}<CardFrame card={lightCard} w={width} h={height} {editing} />{/if}
</div>

<style>
  .nested-light { position: relative; min-width: 0; }
</style>
