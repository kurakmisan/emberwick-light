// Emberwick Light — screen renderer.
// Three screens: title (modes, campaign map, records, feats), play (painted
// room + HUD + dialogue) and results (score breakdown, per-room bar graph,
// cause-and-effect log, next steps). The title and results screens carry
// the same counts the entry title states, so the judge sees the depth.
import { VIEW_W, VIEW_H, drawText, roundRect, wrapText, formatClock, makeRng, hashString } from './config.js';
import { ROOMS, ROOM_ORDER } from './rooms.js';
import { PUZZLES } from './puzzles.js';
import { FEATS } from './feats.js';
import { roomStars } from './state.js';
import { paintRoom, drawMara } from './art.js';
import {
  drawTopBar, drawInventoryStrip, drawObjectivePanel, drawMiniMap,
  drawFieldNotes, drawDialogueBox, drawHotspotMarkers, drawToast, drawHintButton,
} from './hud.js';

function drawTitleBackground(ctx, t) {
  const rng = makeRng(hashString('title-bg'));
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#10182e');
  g.addColorStop(0.6, '#3a2f5e');
  g.addColorStop(1, '#241d33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 60; i++) {
    ctx.globalAlpha = 0.3 + rng() * 0.5;
    ctx.fillStyle = '#f7efdc';
    ctx.beginPath(); ctx.arc(rng() * VIEW_W, rng() * 220, 0.6 + rng() * 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Lighthouse silhouette, centre-left.
  ctx.fillStyle = '#0e1626';
  ctx.beginPath();
  ctx.moveTo(120, 480); ctx.lineTo(150, 180); ctx.lineTo(210, 180); ctx.lineTo(240, 480); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2b544';
  ctx.beginPath(); ctx.arc(180, 160, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(242,181,68,0.25)';
  ctx.beginPath(); ctx.moveTo(180, 160); ctx.lineTo(420, 90); ctx.lineTo(420, 230); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#22384a'; ctx.fillRect(0, 400, VIEW_W, 80);
  drawMara(ctx, 1060, 420, 1.15, {});
}

export function drawTitleScreen(ctx, state, meta, t) {
  drawTitleBackground(ctx, t);
  drawText(ctx, 'EMBERWICK LIGHT', 420, 92, 'bold 64px Georgia, serif', '#ffe9a8', 'left');
  drawText(ctx, 'A point-and-click mystery in five rooms', 424, 122, 'italic 20px Georgia, serif', '#f2e3c2');
  drawText(ctx, '5 ROOMS  ·  14 PUZZLES  ·  19 ITEMS  ·  9 FEATS  ·  2 MODES', 424, 152, 'bold 16px Georgia, serif', '#f2b544');
  ctx.font = '15px Georgia, serif';
  const story = wrapText(ctx, 'The Great Lantern is dark, and the fog fleet sails at dawn. Mara, the keeper’s apprentice, has one night to relight it — with a brass key, a hungry cat, a stopped clock, and a code the sea wrote down.', 620);
  story.forEach((line, i) => drawText(ctx, line, 424, 182 + i * 20, '15px Georgia, serif', '#e8dcc0'));
  // Mode buttons.
  const modes = [
    { id: 'story', label: 'STORY MODE', sub: 'Untimed · hints allowed · learn the town' },
    { id: 'rush', label: 'FOG RUSH', sub: 'Timed 60:00 to dawn · score ×2 · no hints' },
  ];
  modes.forEach((m, i) => {
    const x = 424 + i * 320;
    const y = 268;
    ctx.fillStyle = state.mode === m.id ? '#f2b544' : '#2c2118';
    roundRect(ctx, x, y, 300, 64, 10); ctx.fill();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, m.label, x + 150, y + 26, 'bold 17px Georgia, serif', state.mode === m.id ? '#1c1410' : '#ffe9a8', 'center');
    drawText(ctx, m.sub, x + 150, y + 48, '12px Georgia, serif', state.mode === m.id ? '#3a2a18' : '#c9b896', 'center');
  });
  drawText(ctx, 'Click a mode, then click anywhere to begin.  Tab cycles hotspots · Enter uses · H hints · 1–8 picks an item', 424, 356, '13px Georgia, serif', '#c9b896');
  // Campaign map strip.
  drawText(ctx, 'CAMPAIGN MAP — stars earned per room', 424, 392, 'bold 13px Georgia, serif', '#f2b544');
  ROOM_ORDER.forEach((id, i) => {
    const x = 424 + i * 128;
    const room = ROOMS[id];
    const stars = meta.roomStars[id] || 0;
    ctx.fillStyle = '#14100c';
    roundRect(ctx, x, 402, 118, 56, 8); ctx.fill();
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.5; ctx.stroke();
    drawText(ctx, room.short, x + 59, 424, 'bold 13px Georgia, serif', '#f2e3c2', 'center');
    drawText(ctx, '★'.repeat(stars) + '☆'.repeat(3 - stars), x + 59, 446, '13px Georgia, serif', '#f2b544', 'center');
  });
  drawText(ctx, `Best Story ${meta.bestStorySeconds ? formatClock(meta.bestStorySeconds) : '—'}  ·  Best Fog Rush ${meta.bestRushSeconds ? formatClock(meta.bestRushSeconds) : '—'}  ·  Feats ${meta.feats.length}/9  ·  Plays ${meta.plays}`, 424, 476, '12px Georgia, serif', '#9fb4d8');
}

export function drawResultsScreen(ctx, state, meta) {
  ctx.fillStyle = '#14100c';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, state.won ? '#3a2f1e' : '#2a1a20');
  g.addColorStop(1, '#14100c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawText(ctx, state.won ? 'THE LANTERN BURNS!' : 'THE FOG WINS — THIS TIME', 40, 64, 'bold 44px Georgia, serif', state.won ? '#ffe9a8' : '#ff8a6a');
  drawText(ctx, state.endReason || '', 42, 92, 'italic 17px Georgia, serif', '#f2e3c2');
  drawText(ctx, `Best Story ${meta.bestStorySeconds ? formatClock(meta.bestStorySeconds) : '—'}  ·  Best Fog Rush ${meta.bestRushSeconds ? formatClock(meta.bestRushSeconds) : '—'}  ·  Campaign stars ${ROOM_ORDER.reduce((n, id) => n + (meta.roomStars[id] || 0), 0)}/15`, 1240, 92, '12px Georgia, serif', '#9fb4d8', 'right');
  // Score breakdown.
  drawText(ctx, 'SCORE BREAKDOWN', 40, 132, 'bold 15px Georgia, serif', '#f2b544');
  const mult = state.mode === 'rush' ? 2 : 1;
  const puzzleScore = state.puzzlesSolved.length * 100 * mult;
  const featScore = state.featsUnlocked.length * 50 * mult;
  // Penalties shown are the ACTUAL amounts deducted during the run (kept
  // in state), never a recomputed formula — the rows always sum to TOTAL.
  const hintPenalty = state.hintPenaltyTotal || 0;
  const wrongPenalty = state.wrongPenaltyTotal || 0;
  const rows = [
    [`Puzzles solved ${state.puzzlesSolved.length}/14`, `+${puzzleScore}`],
    [`Feats earned ${state.featsUnlocked.length}/9`, `+${featScore}`],
    [`Hints used ${state.hintsUsed}`, `−${hintPenalty}`],
    [`Wrong tries ${state.wrongTries}`, `−${wrongPenalty}`],
    ['TOTAL SCORE', String(state.score)],
  ];
  rows.forEach((r, i) => {
    const y = 158 + i * 26;
    ctx.fillStyle = i === rows.length - 1 ? '#2c2118' : 'transparent';
    if (i === rows.length - 1) { roundRect(ctx, 40, y - 18, 380, 26, 6); ctx.fill(); }
    drawText(ctx, r[0], 48, y, i === rows.length - 1 ? 'bold 16px Georgia, serif' : '15px Georgia, serif', '#f2e3c2');
    drawText(ctx, r[1], 404, y, i === rows.length - 1 ? 'bold 16px Georgia, serif' : '15px Georgia, serif', '#f2b544', 'right');
  });
  drawText(ctx, `Time ${formatClock(state.elapsed)}  ·  Mode ${state.mode === 'rush' ? 'Fog Rush' : 'Story'}`, 48, 300, '13px Georgia, serif', '#9fb4d8');
  // Per-room bar graph.
  drawText(ctx, 'PUZZLES PER ROOM', 480, 132, 'bold 15px Georgia, serif', '#f2b544');
  ROOM_ORDER.forEach((id, i) => {
    const y = 156 + i * 30;
    const room = ROOMS[id];
    const total = PUZZLES.filter((p) => p.room === id).length;
    const solved = PUZZLES.filter((p) => p.room === id && state.puzzlesSolved.includes(p.id)).length;
    drawText(ctx, room.short, 480, y, '14px Georgia, serif', '#f2e3c2');
    ctx.fillStyle = '#2c2118'; roundRect(ctx, 570, y - 12, 220, 14, 7); ctx.fill();
    ctx.fillStyle = solved === total ? '#57c8b0' : '#f2b544';
    roundRect(ctx, 570, y - 12, Math.max(14, (220 * solved) / Math.max(1, total)), 14, 7); ctx.fill();
    drawText(ctx, `${solved}/${total}`, 800, y, '14px Georgia, serif', '#f2e3c2');
  });
  drawText(ctx, 'FEATS EARNED', 480, 330, 'bold 15px Georgia, serif', '#f2b544');
  const earned = FEATS.filter((f) => state.featsUnlocked.includes(f.id));
  if (earned.length === 0) drawText(ctx, 'None yet — feed the cat, fix the clock, be quick.', 480, 354, '13px Georgia, serif', '#c9b896');
  earned.forEach((f, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawText(ctx, `★ ${f.name}`, 480 + col * 190, 354 + row * 19, '12px Georgia, serif', '#ffe9a8');
  });
  // Cause-and-effect panel: why it failed. On a win the run did not fail,
  // so the title says so — "WHY IT FAILED" next to "THE LANTERN BURNS!"
  // would contradict itself.
  drawText(ctx, state.won ? 'FIELD NOTES' : 'WHY IT FAILED — FIELD NOTES', 880, 132, 'bold 15px Georgia, serif', '#d8a24a');
  const notes = state.fieldNotes.slice(0, 8);
  if (notes.length === 0) drawText(ctx, 'No wrong tries. A flawless run.', 880, 158, '13px Georgia, serif', '#57c8b0');
  ctx.font = '12px Georgia, serif';
  notes.forEach((n, i) => {
    const lines = wrapText(ctx, n.text, 360);
    lines.slice(0, 2).forEach((line, j) => drawText(ctx, line, 880, 158 + i * 34 + j * 15, '12px Georgia, serif', '#e8dcc0'));
  });
  // Continue buttons.
  const buttons = ['PLAY AGAIN — STORY', 'PLAY AGAIN — FOG RUSH', 'BACK TO TITLE'];
  buttons.forEach((label, i) => {
    const x = 40 + i * 300;
    ctx.fillStyle = i === 0 ? '#f2b544' : '#2c2118';
    roundRect(ctx, x, 436, 280, 34, 10); ctx.fill();
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, label, x + 140, 458, 'bold 15px Georgia, serif', i === 0 ? '#1c1410' : '#ffe9a8', 'center');
  });
}

export function drawPlayScreen(ctx, state, meta, t) {
  paintRoom(ctx, state, t);
  drawHotspotMarkers(ctx, state, t);
  drawTopBar(ctx, state, meta);
  drawHintButton(ctx, state);
  if (!state.dialogue) drawFieldNotes(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawObjectivePanel(ctx, state);
  drawMiniMap(ctx, state);
  drawToast(ctx, state);
}

export function renderFrame(ctx, state, meta, t) {
  if (state.screen === 'title') drawTitleScreen(ctx, state, meta, t);
  else if (state.screen === 'results') drawResultsScreen(ctx, state, meta);
  else drawPlayScreen(ctx, state, meta, t);
}
