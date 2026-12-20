<script>
  import EntityPicker from './EntityPicker.svelte';
  import Icon from './Icon.svelte';
  import { changed } from '../lib/config.svelte.js';
  import { states, conn } from '../lib/ha.svelte.js';
  import { name } from '../lib/entity.js';
  import ScreensaverItem from './ScreensaverItem.svelte';
  import { screensaverKind, screensaverVisible } from '../lib/screensaver-display.js';
  import { showScreensaverClock } from '../lib/screensaver-layout.js';

  let expanded = $state(null);
  let { layout } = $props();
  const positions = [
    { value: 'moving', label: 'Move around the screen' },
    { value: 'top-right', label: 'Top right' },
    { value: 'top-left', label: 'Top left' },
    { value: 'bottom-right', label: 'Bottom right' },
    { value: 'bottom-left', label: 'Bottom left' },
  ];
  const conditions = [
    { value: 'auto', label: 'Auto' },
    { value: 'always', label: 'Always' },
    { value: 'active', label: 'When on / open / active' },
    { value: 'inactive', label: 'When off / closed / inactive' },
    { value: 'above', label: 'When value is above…' },
    { value: 'below', label: 'When value is below…' },
    { value: 'equals', label: 'When state equals…' },
  ];
  let adding = $state(false);
  function add(ref) {
    adding = false;
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    expanded = id;
    (layout.saver_items ??= []).push({ id, kind: 'entity', ref, position: 'moving' });
    changed();
  }
  function update(item, key, value) {
    item[key] = value;
    if (key === 'color_mode' && value === 'custom') {
      item.active_color ||= '#ff8a72';
      item.inactive_color ||= '#9ba6b8';
    }
    changed();
  }
  function remove(index, title) {
    if (!confirm(`Delete “${title}” from the screensaver?`)) return;
    if (expanded === layout.saver_items[index].id) expanded = null;
    layout.saver_items.splice(index, 1);
    changed();
  }
  const formats = { simple: 'Simple status', lights: 'Lights', door: 'Door', lock: 'Lock', thermostat: 'Thermostat dial' };
  function rule(item, kind) {
    const count = kind === 'lights' && item.ref?.startsWith('sensor.');
    const active = {
      lights: count ? 'Above 0' : 'When on',
      thermostat: 'When running',
      door: 'While open or moving',
      lock: 'When unlocked or jammed',
    };
    const inactive = {
      lights: count ? 'At or below 0' : 'When off',
      thermostat: 'When idle or off',
      door: 'When closed',
      lock: 'When locked',
    };
    switch (item.condition) {
      case 'always':
        return 'Always';
      case 'active':
        return active[kind] || 'When active';
      case 'inactive':
        return inactive[kind] || 'When inactive';
      case 'above':
      case 'below':
      case 'equals':
        return item.condition_value == null || item.condition_value === ''
          ? 'Set a value'
          : { above: 'Above', below: 'Below', equals: 'State equals' }[item.condition] + ' ' + item.condition_value;
      default:
        return active[kind] || 'Always';
    }
  }
</script>

<div class="settings">
  <strong>Screensaver items</strong>
  {#if !layout.saver_items}
    <div class="hint">Showing lights, doors and active thermostats. Add an item to replace these defaults with your own list.</div>
    <div class="actions">
      <button
        type="button"
        onclick={() => {
          layout.saver_items = [];
          changed();
        }}
      >
        Hide home status
      </button>
    </div>
  {:else if !layout.saver_items.length}
    <div class="hint">No home status items selected.</div>
    <div class="actions">
      <button
        type="button"
        onclick={() => {
          delete layout.saver_items;
          changed();
        }}
      >
        Restore default home status
      </button>
    </div>
  {/if}
  {#each layout.saver_items || [] as item, i (item.id)}
    {@const entity = states.get(item.ref)}
    {@const title = entity ? name(entity) : item.ref || 'New item'}
    {@const kind = screensaverKind(item, entity)}
    {@const visible = screensaverVisible(item, entity, conn.connected)}
    {@const open = expanded === item.id || !item.ref}
    {@const position = positions.find((p) => p.value === item.position)}
    <div class="item">
      {#if item.ref}
        <button type="button" class="summary" aria-expanded={open} onclick={() => (expanded = open ? null : item.id)}>
          <strong>{title}</strong>
          <Icon icon={open ? 'mdi:chevron-up' : 'mdi:chevron-down'} size="19px" />
          <span class="location">
            {position && position.value !== 'moving'
              ? position.label
              : showScreensaverClock(layout)
                ? 'Moves with clock'
                : 'Moves around screen'}
            · {rule(item, kind)}
          </span>
          <span class="preview">
            <span class="badge" class:visible>{visible ? 'Shown now' : 'Hidden now'}</span>
            <ScreensaverItem {item} />
          </span>
        </button>
      {/if}
      {#if open}
        <div class="controls">
          {#if item.ref}<span class="hint">{item.ref}</span>{/if}
          <EntityPicker inline placeholder={item.ref ? 'Change entity…' : 'Choose an entity…'} onpick={(id) => update(item, 'ref', id)} />
          {#if item.ref}
            <label for={`saver-position-${item.id}`}>Position</label><select
              id={`saver-position-${item.id}`}
              value={item.position || 'moving'}
              onchange={(e) => update(item, 'position', e.currentTarget.value)}
            >
              {#each positions as p}<option value={p.value}>{p.label}</option>{/each}
            </select>
            <label for={`saver-condition-${item.id}`}>Show when</label><select
              id={`saver-condition-${item.id}`}
              value={item.condition || 'auto'}
              onchange={(e) => update(item, 'condition', e.currentTarget.value)}
            >
              {#each conditions as option}<option value={option.value}>
                  {option.value === 'auto' ? 'Auto · ' + rule({ ref: item.ref }, kind) : option.label}
                </option>{/each}
            </select>
            {#if ['above', 'below', 'equals'].includes(item.condition)}<input
                aria-label="Condition value"
                type={item.condition === 'equals' ? 'text' : 'number'}
                value={item.condition_value ?? ''}
                placeholder="Value"
                oninput={(e) => update(item, 'condition_value', e.currentTarget.value)}
              />{/if}
            <label for={`saver-display-${item.id}`}>Display as</label><select
              id={`saver-display-${item.id}`}
              value={item.display || 'auto'}
              onchange={(e) => update(item, 'display', e.currentTarget.value)}
            >
              <option value="auto">Auto · {formats[screensaverKind({ ref: item.ref }, entity)]}</option><option value="simple">
                Simple status
              </option><option value="lights">Lights</option><option value="door">Door</option><option value="lock">Lock</option><option
                value="thermostat"
              >
                Thermostat dial
              </option>
            </select>
            <label for={`saver-colors-${item.id}`}>Colors</label><select
              id={`saver-colors-${item.id}`}
              value={item.color_mode || 'auto'}
              onchange={(e) => update(item, 'color_mode', e.currentTarget.value)}
            >
              <option value="auto">Automatic by state</option><option value="custom">Custom active and inactive colors</option>
            </select>
            {#if item.color_mode === 'custom'}
              <div class="colors">
                <label>
                  Active <input
                    aria-label="Active color"
                    type="color"
                    value={item.active_color || '#ff8a72'}
                    oninput={(e) => update(item, 'active_color', e.currentTarget.value)}
                  />
                </label><label>
                  Inactive <input
                    aria-label="Inactive color"
                    type="color"
                    value={item.inactive_color || '#9ba6b8'}
                    oninput={(e) => update(item, 'inactive_color', e.currentTarget.value)}
                  />
                </label>
              </div>
            {/if}
          {/if}
        </div>
      {/if}
      <div class="item-actions">
        {#if item.ref}
          <button type="button" class="edit" aria-expanded={open} aria-label={`${open ? 'Done editing' : 'Edit'} ${title}`}
            onclick={() => (expanded = open ? null : item.id)}>
            <Icon icon={open ? 'mdi:check' : 'mdi:pencil-outline'} size="19px" />
            {open ? 'Done' : 'Edit'}
          </button>
        {/if}
        <button type="button" class="remove" aria-label={`Delete ${title} from screensaver`} onclick={() => remove(i, title)}>
          <Icon icon="mdi:delete-outline" size="20px" />
          Delete
        </button>
      </div>
    </div>
  {/each}
  {#if adding}
    <EntityPicker inline placeholder="Choose an entity…" onpick={add} />
    <div class="actions"><button type="button" onclick={() => (adding = false)}>Cancel</button></div>
  {:else}
    <div class="actions"><button type="button" onclick={() => (adding = true)}>+ Add item</button></div>
  {/if}
</div>

<style>
  .settings,
  .controls {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    font-size: 13px;
    overflow-wrap: anywhere;
  }
  .hint,
  .location,
  label {
    color: var(--muted);
    font-size: 12px;
    line-height: 1.45;
  }
  .item {
    background: rgba(255, 255, 255, 0.045);
    border: 1px solid rgba(255, 255, 255, 0.07);
    border-radius: 12px;
  }
  button {
    color: inherit;
    border: 0;
    background: none;
  }
  .summary {
    width: 100%;
    text-align: left;
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    padding: 12px;
    gap: 4px 8px;
  }
  .location,
  .preview {
    grid-column: 1/-1;
  }
  .preview {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: #090c12;
    border-radius: 8px;
    padding: 10px;
    margin-top: 6px;
    --dial-size: 82px;
    --temp-size: 23px;
  }
  .badge {
    font-size: 11px;
    color: #bac3d4;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .badge::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    border: 1px solid currentColor;
  }
  .visible {
    color: #85dba7;
  }
  .visible::before {
    background: currentColor;
  }
  .controls {
    padding: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }
  .colors,
  .actions {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;
  }
  .colors label {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .colors input {
    width: 34px;
    height: 30px;
    padding: 0;
  }
  .actions button {
    border-radius: 8px;
    padding: 10px 12px;
    background: rgba(255, 255, 255, 0.08);
  }
  .item-actions {
    display: flex;
    gap: 8px;
    padding: 0 12px 12px;
  }
  .item-actions button {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 44px;
    border-radius: 8px;
    font-weight: 600;
  }
  .edit {
    color: #a9ceff;
    background: rgba(102, 166, 255, 0.14);
  }
  .remove {
    color: #ffaaa5;
    background: rgba(255, 110, 105, 0.11);
  }
  .item-actions button:hover {
    filter: brightness(1.2);
  }
</style>
