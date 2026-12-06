// Emberwick Light — input: mouse and keyboard.
// The cursor answers at once: hovering a hotspot shows its verb and label;
// clicking uses the selected item or examines. Keyboard play is complete:
// Tab cycles hotspots, Enter uses, 1-8 picks an inventory item, H hints.
import { hotspotAt, hotspotsInRoom, examineHotspot, useOnHotspot, walkTo, readLogbook, hotspotById } from './hotspots.js';
import { selectItem, hasItem } from './inventory.js';
import { advanceDialogue } from './dialogue.js';
import { checkFeats } from './feats.js';
import { useHint, HINT_BUTTON, INVENTORY_SLOTS, INVENTORY_PREV, INVENTORY_NEXT } from './hud.js';
import { setToast } from './state.js';

export function inventorySlotAt(state, x, y) {
  const s = INVENTORY_SLOTS;
  const count = state.inventory.length;
  if (y < s.y || y > s.y + s.h) return -1;
  const page = Math.min(state.inventoryPage || 0, Math.max(0, Math.ceil(count / s.max) - 1));
  const shown = Math.min(s.max, count - page * s.max);
  for (let i = 0; i < shown; i++) {
    const sx = s.x + i * (s.w + s.gap);
    if (x >= sx && x <= sx + s.w) return page * s.max + i;
  }
  return -1;
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function afterAction(state) {
  const newly = checkFeats(state);
  if (newly.length > 0) {
    setToast(state, `FEAT UNLOCKED: ${newly.map((f) => f.name).join(', ')}!`, 4);
  }
}

export function handleClick(state, x, y) {
  if (state.screen === 'title') {
    // Mode buttons.
    if (y >= 268 && y <= 332) {
      if (x >= 424 && x <= 724) state.mode = 'story';
      else if (x >= 744 && x <= 1044) state.mode = 'rush';
      return 'mode';
    }
    return 'start';
  }
  if (state.screen === 'results') {
    if (y >= 436 && y <= 470) {
      if (x >= 40 && x <= 320) return 'again-story';
      if (x >= 340 && x <= 620) return 'again-rush';
      if (x >= 640 && x <= 920) return 'title';
    }
    return null;
  }
  // Play screen.
  if (state.dialogue) {
    advanceDialogue(state);
    return 'dialogue';
  }
  // Hint button.
  if (x >= HINT_BUTTON.x && x <= HINT_BUTTON.x + HINT_BUTTON.w && y >= HINT_BUTTON.y && y <= HINT_BUTTON.y + HINT_BUTTON.h) {
    useHint(state);
    return 'hint';
  }
  // Inventory strip: page arrows first, then slots.
  const pages = Math.max(1, Math.ceil(state.inventory.length / INVENTORY_SLOTS.max));
  if (inRect(x, y, INVENTORY_PREV)) {
    state.inventoryPage = Math.max(0, (state.inventoryPage || 0) - 1);
    return 'inventory-page';
  }
  if (inRect(x, y, INVENTORY_NEXT)) {
    state.inventoryPage = Math.min(pages - 1, (state.inventoryPage || 0) + 1);
    return 'inventory-page';
  }
  const slot = inventorySlotAt(state, x, y);
  if (slot >= 0) {
    const id = state.inventory[slot];
    if (id === 'logbook') {
      const msg = readLogbook(state);
      setToast(state, msg, 3);
      afterAction(state);
      return 'read-logbook';
    }
    selectItem(state, id);
    return 'select-item';
  }
  // Hotspot.
  const hotspot = hotspotAt(state.room, x, y);
  if (!hotspot) return null;
  if (hotspot.kind === 'walk') {
    walkTo(state, hotspot.target);
    return 'walk';
  }
  let message;
  if (state.selectedItem) {
    message = useOnHotspot(state, state.selectedItem, hotspot);
  } else {
    message = examineHotspot(state, hotspot);
  }
  if (message) setToast(state, message, 3.5);
  afterAction(state);
  return 'hotspot';
}

export function handleHover(state, x, y) {
  if (state.screen !== 'play') { state.hoverHotspot = null; return; }
  const hotspot = hotspotAt(state.room, x, y);
  state.hoverHotspot = hotspot ? hotspot.id : null;
}

export function cursorFor(state, x, y) {
  if (state.screen !== 'play') return 'pointer';
  if (x >= HINT_BUTTON.x && x <= HINT_BUTTON.x + HINT_BUTTON.w && y >= HINT_BUTTON.y && y <= HINT_BUTTON.y + HINT_BUTTON.h) return 'help';
  if (inRect(x, y, INVENTORY_PREV) || inRect(x, y, INVENTORY_NEXT)) return 'pointer';
  if (inventorySlotAt(state, x, y) >= 0) return 'pointer';
  const hotspot = hotspotAt(state.room, x, y);
  if (!hotspot) return 'default';
  if (hotspot.kind === 'walk') return 'cell';
  if (hotspot.verb === 'Talk') return 'pointer';
  return state.selectedItem ? 'copy' : 'pointer';
}

export function handleKey(state, key) {
  if (state.screen === 'title') {
    if (key === 'Enter' || key === ' ') return 'start';
    if (key === '1') state.mode = 'story';
    if (key === '2') state.mode = 'rush';
    return null;
  }
  if (state.screen === 'results') {
    if (key === 'Enter') return 'again-story';
    if (key === 'Escape') return 'title';
    return null;
  }
  if (state.dialogue) {
    if (key === 'Enter' || key === ' ') { advanceDialogue(state); return 'dialogue'; }
    return null;
  }
  if (key === 'Tab') {
    const list = hotspotsInRoom(state.room);
    if (list.length > 0) state.focusedHotspot = (state.focusedHotspot + 1) % list.length;
    return 'focus';
  }
  if (key === 'Enter' || key === ' ') {
    const list = hotspotsInRoom(state.room);
    const hotspot = list[state.focusedHotspot];
    if (!hotspot) return null;
    if (hotspot.kind === 'walk') { walkTo(state, hotspot.target); return 'walk'; }
    let message;
    if (state.selectedItem) message = useOnHotspot(state, state.selectedItem, hotspot);
    else message = examineHotspot(state, hotspot);
    if (message) setToast(state, message, 3.5);
    afterAction(state);
    return 'hotspot';
  }
  if (key === 'h' || key === 'H') { useHint(state); return 'hint'; }
  if (key >= '1' && key <= '8') {
    const page = Math.min(state.inventoryPage || 0, Math.max(0, Math.ceil(state.inventory.length / INVENTORY_SLOTS.max) - 1));
    const idx = page * INVENTORY_SLOTS.max + (Number(key) - 1);
    if (idx < state.inventory.length) {
      const id = state.inventory[idx];
      if (id === 'logbook') {
        const msg = readLogbook(state);
        setToast(state, msg, 3);
        afterAction(state);
        return 'read-logbook';
      }
      selectItem(state, id);
      return 'select-item';
    }
  }
  if (key === 'Escape') { state.selectedItem = null; return 'deselect'; }
  return null;
}

// Expose the hotspot a keyboard player is focused on, for the playtest.
export function focusedHotspot(state) {
  const list = hotspotsInRoom(state.room);
  return list[state.focusedHotspot] || null;
}

export { hotspotById, hasItem };
