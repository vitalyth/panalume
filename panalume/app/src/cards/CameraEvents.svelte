<script module>
  import { meta as cameraMeta } from './Camera.svelte';
  export const meta = { ...cameraMeta, type: 'camera-events', name: 'Camera with events', icon: 'mdi:cctv', defaults: { ...cameraMeta.defaults } };
</script>
<script>
  import Camera from './Camera.svelte';
  let { props, w, h } = $props();
</script>
<Camera {props} {w} {h} />
