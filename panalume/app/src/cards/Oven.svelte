<script module>
  import { states } from '../lib/ha.svelte.js';
  import { ovenAutofill } from '../lib/oven.js';
  const fieldsFor = (side, label) => [
    { key: `${side}_status`, label: `${label} status`, type: 'entity', domain: ['sensor', 'binary_sensor'] },
    { key: `${side}_temperature`, label: `${label} target temperature`, type: 'entity', domain: ['number', 'input_number', 'sensor'] },
    { key: `${side}_current`, label: `${label} current temperature (optional)`, type: 'entity', domain: 'sensor' },
    { key: `${side}_mode`, label: `${label} cooking mode (optional)`, type: 'entity', domain: 'select' },
    { key: `${side}_operation`, label: `${label} operation (optional)`, type: 'entity', domain: 'select' },
    { key: `${side}_remote`, label: `${label} remote start availability (optional)`, type: 'entity', domain: 'binary_sensor' },
  ];
  export const meta = {
    type: 'oven', name: 'Oven', icon: 'mdi:stove', category: 'Controls',
    size: { w: 380, h: 260 }, tap: 'none', hold: 'more-info',
    defaults: { name: '' },
    infoEntity: p => p.upper_status || p.lower_status || p.upper_temperature || p.lower_temperature,
    autofill: () => ovenAutofill(states.keys()),
    sections: [{ key: 'head', label: 'Title' }, { key: 'controls', label: 'Controls' }],
    fields: [
      { key: 'name', label: 'Name (blank = Oven)', type: 'text', section: 'head' },
      ...fieldsFor('upper', 'Upper oven'), ...fieldsFor('lower', 'Lower oven'),
    ],
  };
</script>

<script>
  import Icon from '../components/Icon.svelte';
  import { t, ent } from '../lib/tpl.js';
  import { domain } from '../lib/entity.js';
  import { callService } from '../lib/ha.svelte.js';
  import { ovenState, ovenTemperature } from '../lib/oven.js';
  let { props, w = 380 } = $props();
  const show = key => !props.hide?.[key];
  const sides = $derived(['upper', 'lower'].map(key => ({
    key, label: key === 'upper' ? 'Upper' : 'Lower',
    status: ent(props[`${key}_status`]), temp: ent(props[`${key}_temperature`]),
    current: ent(props[`${key}_current`]), mode: ent(props[`${key}_mode`]),
    operation: ent(props[`${key}_operation`]), remote: ent(props[`${key}_remote`]),
    configured: ['status', 'temperature', 'current', 'mode', 'operation', 'remote'].some(suffix => props[`${key}_${suffix}`]),
  })).filter(side => side.configured));
  const options = e => e?.state === 'unavailable' ? [] : (Array.isArray(e?.attributes?.options) ? e.attributes.options : []);
  const labelOption = value => value.replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
  const canSet = e => e && ['number', 'input_number'].includes(domain(e.entity_id)) && ovenTemperature(e) !== null;
  function nudge(e, direction) {
    if (!canSet(e)) return;
    const { min, max, step } = e.attributes;
    let value = ovenTemperature(e) + direction * (Number(step) || 1);
    if (min != null) value = Math.max(Number(min), value);
    if (max != null) value = Math.min(Number(max), value);
    value = Math.round(value * 100) / 100;
    return callService(domain(e.entity_id), 'set_value', { value }, { entity_id: e.entity_id });
  }
  function choose(e, option) {
    if (e && options(e).includes(option)) return callService('select', 'select_option', { option }, { entity_id: e.entity_id });
  }
</script>

<div class="oven">
  {#if show('head')}<div class="title"><Icon icon="mdi:stove" size="1.2em" /> {t(props.name) || 'Oven'}</div>{/if}
  {#if !sides.length}<div class="empty">Choose oven entities in the card settings</div>
  {:else}<div class="sides" class:narrow={w < 280}>
    {#each sides as side (side.key)}
      {@const temp = ovenTemperature(side.temp)}
      {@const current = ovenTemperature(side.current)}
      {@const unit = side.temp?.attributes?.unit_of_measurement || side.current?.attributes?.unit_of_measurement || ''}
      {@const active = ['preheating', 'cooking_in_progress', 'heating', 'cooking', 'on'].includes(side.status?.state)}
      <div class="side" class:active>
        <div class="side-head"><span>{side.label}</span><span class="status" class:active>{ovenState(side.status)}</span></div>
        <div class="temperature" data-stop>
          {#if canSet(side.temp) && show('controls')}<button aria-label={`${side.label} lower target temperature`} onclick={() => nudge(side.temp, -1)}><Icon icon="mdi:minus" size="1em" /></button>{/if}
          <div class="value"><strong>{temp === null ? '—' : temp}<small>{unit}</small></strong><span>Target</span></div>
          {#if canSet(side.temp) && show('controls')}<button aria-label={`${side.label} raise target temperature`} onclick={() => nudge(side.temp, 1)}><Icon icon="mdi:plus" size="1em" /></button>{/if}
        </div>
        {#if current !== null}<div class="current">Now {current}{side.current?.attributes?.unit_of_measurement || unit}</div>{/if}
        {#if side.remote}<div class="remote">Remote start: {side.remote.state === 'on' ? 'available' : side.remote.state === 'off' ? 'off' : 'unknown'}</div>{/if}
        {#if show('controls') && (options(side.mode).length || options(side.operation).length)}
          <div class="controls" data-stop>
            {#if options(side.mode).length}<select aria-label={`${side.label} cooking mode`} value={options(side.mode).includes(side.mode.state) ? side.mode.state : ''} onchange={e => choose(side.mode, e.currentTarget.value)}><option value="" disabled>Cooking mode</option>{#each options(side.mode) as option}<option value={option}>{labelOption(option)}</option>{/each}</select>{/if}
            {#if options(side.operation).length}<select aria-label={`${side.label} operation`} value="" onchange={e => { choose(side.operation, e.currentTarget.value); e.currentTarget.value = ''; }}><option value="" disabled>Action</option>{#each options(side.operation) as option}<option value={option} disabled={side.remote?.state === 'off' && ['start', 'preheating'].includes(option)}>{labelOption(option)}</option>{/each}</select>{/if}
          </div>
        {/if}
      </div>
    {/each}
  </div>{/if}
</div>

<style>
  .oven { height:100%; min-height:0; display:flex; flex-direction:column; gap:10px; }
  .title { display:flex; align-items:center; gap:7px; font-weight:600; }
  .title :global(svg) { color:#ff9a57; }
  .empty { flex:1; display:grid; place-items:center; color:var(--muted); text-align:center; font-size:.9em; }
  .sides { display:flex; gap:10px; flex:1; min-height:0; }
  .sides.narrow { flex-direction:column; overflow:auto; }
  .side { flex:1; min-width:0; min-height:0; overflow:auto; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; padding:10px; border-radius:14px; background:rgba(255,255,255,.045); }
  .side.active { background:rgba(255,139,68,.12); }
  .side-head { width:100%; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:4px; font-size:.82em; font-weight:600; }
  .status { color:var(--muted); font-size:.85em; } .status.active { color:#ffad72; }
  .temperature { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; }
  .temperature button { flex:none; border:0; border-radius:10px; width:32px; height:32px; color:inherit; background:rgba(255,255,255,.08); display:grid; place-items:center; }
  .value { text-align:center; min-width:0; display:flex; flex-direction:column; }.value strong { font-size:1.7em; line-height:1; }.value small { font-size:.48em; }.value span,.current,.remote { color:var(--muted); font-size:.72em; }
  .controls { width:100%; display:flex; flex-wrap:wrap; gap:4px; }.controls select { flex:1; min-width:70px; max-width:100%; border:0; border-radius:8px; padding:5px; background:var(--card-bg, #222631); color:inherit; font:inherit; font-size:.7em; }
</style>
