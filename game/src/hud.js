// Emberwick Light — HUD: every panel the player reads while playing.
// Top bar (room / dawn clock / score / stars / feats / mode), inventory
// strip, objective panel, campaign mini-map, field-notes ticker, dialogue
// box, hotspot markers and toasts. All drawn on the same canvas.
import { VIEW_W, dawnClock, drawText, roundRect, wrapText } from './config.js';
import { ROOMS, ROOM_ORDER, roomById } from './rooms.js';
import { PUZZLES } from './puzzles.js';
import { puzzlesInRoom, roomStars } from './state.js';
import { FEATS } from './feats.js';
import { drawItemIcon, itemName } from './inventory.js';
import { currentDialogueLine } from './dialogue.js';
import { hotspotsInRoom } from './hotspots.js';

export const INVENTORY_SLOTS = { x: 16, y: 392, w: 52, h: 52, gap: 6, max: 8 };
export const INVENTORY_PREV = { x: 482, y: 392, w: 30, h: 52 };
export const INVENTORY_NEXT = { x: 518, y: 392, w: 30, h: 52 };
export const HINT_BUTTON = { x: 1150, y: 6, w: 118, h: 24 };

export function drawTopBar(ctx, state, meta) {
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, 0, VIEW_W, 36);
  ctx.fillStyle = '#f2b544';
  ctx.fillRect(0, 36, VIEW_W, 2);
  drawText(ctx, 'EMBERWICK LIGHT', 14, 24, 'bold 17px Georgia, serif', '#f2e3c2');
  const room = roomById(state.room);
  drawText(ctx, room.name.toUpperCase(), 250, 24, 'bold 14px Georgia, serif', '#9fb4d8');
  const clock = state.frozenClock || dawnClock(state.elapsed);
  drawText(ctx, `DAWN IN ${clock}`, 480, 24, 'bold 14px Georgia, serif', state.mode === 'rush' ? '#ff8a6a' : '#f2e3c2');
  drawText(ctx, `SCORE ${state.score}`, 640, 24, 'bold 14px Georgia, serif', '#f2e3c2');
  const stars = ROOM_ORDER.reduce((n, id) => n + roomStars(state, id, PUZZLES), 0);
  drawText(ctx, `★ ${stars}/15`, 770, 24, 'bold 14px Georgia, serif', '#f2b544');
  drawText(ctx, `FEATS ${state.featsUnlocked.length}/${FEATS.length}`, 850, 24, 'bold 14px Georgia, serif', '#57c8b0');
  drawText(ctx, state.mode === 'rush' ? 'FOG RUSH' : 'STORY', 960, 24, 'bold 12px Georgia, serif', '#e07840');
  void meta;
}

export function drawInventoryStrip(ctx, state) {
  const s = INVENTORY_SLOTS;
  ctx.fillStyle = 'rgba(20,16,12,0.92)';
  roundRect(ctx, 8, 372, 560, 100, 10); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
  drawText(ctx, `INVENTORY — ${state.inventory.length}/19`, 20, 390, 'bold 12px Georgia, serif', '#f2b544');
  drawText(ctx, state.selectedItem ? `Selected: ${itemName(state.selectedItem)} — click a hotspot to use it` : 'Click an item, then click a hotspot', 150, 390, '12px Georgia, serif', '#c9b896');
  const pages = Math.max(1, Math.ceil(state.inventory.length / s.max));
  const page = Math.min(state.inventoryPage || 0, pages - 1);
  const shown = state.inventory.slice(page * s.max, page * s.max + s.max);
  shown.forEach((id, i) => {
    const x = s.x + i * (s.w + s.gap);
    const y = s.y;
    ctx.fillStyle = state.selectedItem === id ? '#f2b544' : '#2c2118';
    roundRect(ctx, x, y, s.w, s.h, 8); ctx.fill();
    ctx.strokeStyle = state.selectedItem === id ? '#ffe9a8' : '#8a6a3a';
    ctx.lineWidth = state.selectedItem === id ? 3 : 1.5; ctx.stroke();
    drawItemIcon(ctx, id, x + s.w / 2, y + s.h / 2 - 4);
    drawText(ctx, itemName(id), x + s.w / 2, y + s.h - 6, '9px Georgia, serif', '#f2e3c2', 'center');
  });
  // Page arrows + page label.
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, INVENTORY_PREV.x, INVENTORY_PREV.y, INVENTORY_PREV.w, INVENTORY_PREV.h, 6); ctx.fill();
  roundRect(ctx, INVENTORY_NEXT.x, INVENTORY_NEXT.y, INVENTORY_NEXT.w, INVENTORY_NEXT.h, 6); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
  drawText(ctx, '‹', INVENTORY_PREV.x + 15, INVENTORY_PREV.y + 34, 'bold 20px Georgia, serif', page > 0 ? '#ffe9a8' : '#5a4a3a', 'center');
  drawText(ctx, '›', INVENTORY_NEXT.x + 15, INVENTORY_NEXT.y + 34, 'bold 20px Georgia, serif', page < pages - 1 ? '#ffe9a8' : '#5a4a3a', 'center');
  drawText(ctx, `page ${page + 1}/${pages}`, 515, 466, '10px Georgia, serif', '#c9b896', 'center');
  if (state.inventory.length === 0) {
    drawText(ctx, 'Empty — click glowing things in the scene to find items.', s.x + 8, s.y + 30, '12px Georgia, serif', '#c9b896');
  }
}

export function drawObjectivePanel(ctx, state) {
  ctx.fillStyle = 'rgba(20,16,12,0.92)';
  roundRect(ctx, 576, 372, 340, 100, 10); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
  drawText(ctx, 'OBJECTIVE', 590, 390, 'bold 12px Georgia, serif', '#f2b544');
  drawText(ctx, `${state.puzzlesSolved.length}/14 puzzles solved`, 800, 390, '12px Georgia, serif', '#57c8b0');
  ctx.font = '13px Georgia, serif';
  const lines = wrapText(ctx, state.objective, 312);
  lines.slice(0, 3).forEach((line, i) => drawText(ctx, line, 590, 410 + i * 17, '13px Georgia, serif', '#f2e3c2'));
  // Progress bar.
  const pct = state.puzzlesSolved.length / 14;
  ctx.fillStyle = '#2c2118'; roundRect(ctx, 590, 452, 312, 10, 5); ctx.fill();
  ctx.fillStyle = '#f2b544'; roundRect(ctx, 590, 452, Math.max(10, 312 * pct), 10, 5); ctx.fill();
}

export function drawMiniMap(ctx, state) {
  ctx.fillStyle = 'rgba(20,16,12,0.92)';
  roundRect(ctx, 924, 372, 348, 100, 10); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
  drawText(ctx, 'CAMPAIGN MAP — 5 ROOMS', 938, 390, 'bold 12px Georgia, serif', '#f2b544');
  const w = 58;
  ROOM_ORDER.forEach((id, i) => {
    const x = 938 + i * (w + 8);
    const room = ROOMS[id];
    const visited = state.visitedRooms.includes(id);
    const stars = roomStars(state, id, PUZZLES);
    const current = state.room === id;
    // The current room's chip is gold, so its name and stars must be dark.
    const ink = current ? '#2c2118' : '#f2e3c2';
    const starInk = current ? '#2c2118' : '#f2b544';
    ctx.fillStyle = current ? '#f2b544' : visited ? '#3a2f5e' : '#241d33';
    roundRect(ctx, x, 398, w, 44, 6); ctx.fill();
    ctx.strokeStyle = current ? '#ffe9a8' : '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
    drawText(ctx, room.short, x + w / 2, 416, 'bold 11px Georgia, serif', ink, 'center');
    drawText(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), x + w / 2, 434, '11px Georgia, serif', starInk, 'center');
  });
  const done = ROOM_ORDER.reduce((n, id) => n + puzzlesInRoom(state, id, PUZZLES).solved, 0);
  drawText(ctx, `Rooms visited ${state.visitedRooms.length}/5 · Puzzles ${done}/14`, 938, 462, '11px Georgia, serif', '#c9b896');
}

export function drawFieldNotes(ctx, state) {
  if (state.fieldNotes.length === 0) return;
  const note = state.fieldNotes[0];
  ctx.fillStyle = 'rgba(20,16,12,0.85)';
  roundRect(ctx, 8, 340, 560, 26, 6); ctx.fill();
  drawText(ctx, 'FIELD NOTES — ' + note.text, 16, 357, '11px Georgia, serif', '#d8a24a', 'left', 544);
}

// Dialogue box with speaker name, line, and "click to continue".
// Fully opaque (no scene text ghosts through it), sized to its lines and
// bottom-anchored at y 356. Narrow (x 300–1020) so the left-side hotspots
// — walk, lectern, reservoir, workbench — stay visible while talking.
export function drawDialogueBox(ctx, state) {
  const line = currentDialogueLine(state);
  if (!line) return;
  ctx.font = '16px Georgia, serif';
  const lines = wrapText(ctx, line.text, 672);
  const shown = lines.slice(0, 3);
  const height = 22 + shown.length * 21 + 8;
  const y = 356 - height;
  ctx.fillStyle = '#100c08';
  roundRect(ctx, 300, y, 720, height, 10); ctx.fill();
  ctx.strokeStyle = line.color; ctx.lineWidth = 2.5; ctx.stroke();
  drawText(ctx, line.speaker.toUpperCase(), 324, y + 22, 'bold 14px Georgia, serif', line.color);
  drawText(ctx, `(${line.index + 1}/${line.total})  —  click to continue`, 1000, y + 22, '11px Georgia, serif', '#c9b896', 'right');
  shown.forEach((l, i) => drawText(ctx, l, 324, y + 44 + i * 21, '16px Georgia, serif', '#f7efdc'));
}

// Pulsing hotspot markers + hover label. The marker is the cursor's answer:
// gold ring = usable, green = talk, blue = walk.
export function drawHotspotMarkers(ctx, state, t) {
  const list = hotspotsInRoom(state.room);
  const pulse = 0.5 + 0.5 * Math.sin(t * 3);
  for (const h of list) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const isHover = state.hoverHotspot === h.id;
    const isFocus = list[state.focusedHotspot] && list[state.focusedHotspot].id === h.id;
    const color = h.kind === 'walk' ? '#57b8e8' : h.verb === 'Talk' ? '#57c8b0' : '#f2b544';
    const r = 12 + pulse * 4;
    const lw = isHover || isFocus ? 3 : 2;
    ctx.save();
    // Dark underlay so the ring reads on any background (gold on gold).
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#14100c';
    ctx.lineWidth = lw + 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#14100c';
    ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.55 + 0.35 * pulse;
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if ((isHover || isFocus) && !state.dialogue) {
      ctx.fillStyle = 'rgba(16,12,8,0.92)';
      const label = `${h.verb} — ${h.label}`;
      ctx.font = 'bold 13px Georgia, serif';
      const tw = ctx.measureText(label).width + 16;
      const lx = Math.min(Math.max(cx - tw / 2, 8), VIEW_W - tw - 8);
      // Near the top bar the label would cover the HUD: put it below instead.
      const ly = h.y - 26 < 42 ? h.y + h.h + 6 : h.y - 26;
      roundRect(ctx, lx, ly, tw, 22, 6); ctx.fill();
      drawText(ctx, label, Math.min(Math.max(cx, tw / 2 + 8), VIEW_W - tw / 2 - 8), ly + 15, 'bold 13px Georgia, serif', '#ffe9a8', 'center');
    }
  }
}

export function drawToast(ctx, state) {
  if (!state.toast || state.elapsed > state.toastUntil) return;
  ctx.font = 'bold 15px Georgia, serif';
  const tw = ctx.measureText(state.toast).width + 28;
  ctx.fillStyle = 'rgba(16,12,8,0.92)';
  roundRect(ctx, (VIEW_W - tw) / 2, 44, tw, 30, 8); ctx.fill();
  ctx.strokeStyle = '#f2b544'; ctx.lineWidth = 1.5; ctx.stroke();
  drawText(ctx, state.toast, VIEW_W / 2, 64, 'bold 15px Georgia, serif', '#ffe9a8', 'center');
}

export function drawHintButton(ctx, state) {
  const b = HINT_BUTTON;
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
  drawText(ctx, `HINT (${state.hintsUsed} used)`, b.x + b.w / 2, b.y + 17, 'bold 12px Georgia, serif', '#f2b544', 'center');
}

export function hintFor(state) {
  const next = PUZZLES.find((p) => !state.puzzlesSolved.includes(p.id));
  return next ? next.hint : 'The lantern burns! Dawn is saved.';
}

export function useHint(state) {
  // Fog Rush gives no hints: the fog shows no mercy.
  if (state.mode === 'rush') {
    state.toast = 'No hints in Fog Rush — the fog shows no mercy.';
    state.toastUntil = state.elapsed + 4;
    return;
  }
  state.hintsUsed += 1;
  // Deduct exactly 25 — or whatever score is left — and record the ACTUAL
  // amount, so the results breakdown always sums to TOTAL.
  const deducted = Math.min(25, state.score);
  state.score -= deducted;
  state.hintPenaltyTotal = (state.hintPenaltyTotal || 0) + deducted;
  state.hintText = hintFor(state);
  state.toast = `HINT: ${state.hintText}`;
  state.toastUntil = state.elapsed + 5;
}
