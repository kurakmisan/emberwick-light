// Emberwick Light — bootstrap and game loop.
// Canvas 1280x480, scaled by CSS to the window. One requestAnimationFrame
// loop renders the current screen; the clock only advances while playing
// (never in dialogue, title or results). Winning or losing writes the
// campaign meta (stars, best times, feats) back to localStorage.
import { VIEW_W, VIEW_H } from './config.js';
import { createState, loadMeta, saveMeta, roomStars } from './state.js';
import { PUZZLES } from './puzzles.js';
import { renderFrame } from './render.js';
import { handleClick, handleHover, handleKey, cursorFor } from './input.js';
import { applyShot } from './shots.js';
import { playClick, playSolve, playFeat, playWin, playWrong } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const meta = loadMeta();
let state = createState('story');
let lastFrame = performance.now();
let displayTime = 0; // seconds, for pulsing markers and fire flicker
let shotMode = null;

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun(mode) {
  const fresh = createState(mode);
  fresh.screen = 'play';
  fresh.startedAt = performance.now();
  state = fresh;
  meta.plays += 1;
  saveMeta(meta);
  setStatus(`Playing Emberwick Light, ${mode} mode. ${state.objective}`);
}

function finishRun() {
  if (state.metaSaved) return;
  state.metaSaved = true;
  // Campaign meta: stars per room, best times, feats.
  for (const roomId of ['lantern', 'stairs', 'cottage', 'beach', 'workshop']) {
    const stars = roomStars(state, roomId, PUZZLES);
    if (stars > (meta.roomStars[roomId] || 0)) meta.roomStars[roomId] = stars;
  }
  for (const id of state.featsUnlocked) {
    if (!meta.feats.includes(id)) meta.feats.push(id);
  }
  meta.totalPuzzlesSolved += state.puzzlesSolved.length;
  if (state.won) {
    meta.wins += 1;
    if (state.mode === 'story') {
      if (meta.bestStorySeconds === null || state.elapsed < meta.bestStorySeconds) meta.bestStorySeconds = Math.floor(state.elapsed);
    } else if (meta.bestRushSeconds === null || state.elapsed < meta.bestRushSeconds) meta.bestRushSeconds = Math.floor(state.elapsed);
  }
  saveMeta(meta);
}

function endRun(won, reason) {
  state.won = won;
  state.lost = !won;
  state.screen = 'results';
  state.endReason = reason;
  if (won) playWin();
  finishRun();
  setStatus(`Game over. ${reason} Score ${state.score}.`);
}

function toViewCoords(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
  return { x, y };
}

canvas.addEventListener('click', (event) => {
  const { x, y } = toViewCoords(event);
  const before = state.puzzlesSolved.length;
  const wrongBefore = state.wrongTries;
  const featsBefore = state.featsUnlocked.length;
  const result = handleClick(state, x, y);
  if (result === 'start') {
    playClick();
    startRun(state.mode);
  } else if (result === 'again-story') {
    playClick();
    startRun('story');
  } else if (result === 'again-rush') {
    playClick();
    startRun('rush');
  } else if (result === 'title') {
    playClick();
    state = createState(state.mode);
    state.screen = 'title';
  } else if (result === 'hotspot' || result === 'select-item' || result === 'read-logbook') {
    if (state.wrongTries > wrongBefore) playWrong();
    else if (state.featsUnlocked.length > featsBefore) playFeat();
    else if (state.puzzlesSolved.length > before) playSolve();
    else playClick();
    // The final puzzle flips straight to the results screen; persist the
    // campaign meta exactly once.
    if (state.screen === 'results' && state.won) finishRun();
  } else if (result === 'walk') {
    playClick();
  } else if (result === 'hint') {
    playClick();
  }
});

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toViewCoords(event);
  handleHover(state, x, y);
  canvas.style.cursor = cursorFor(state, x, y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') event.preventDefault();
  const result = handleKey(state, event.key);
  if (result === 'start') startRun(state.mode);
  else if (result === 'again-story') startRun('story');
  else if (result === 'title') { state = createState(state.mode); state.screen = 'title'; }
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  displayTime += dt;
  if (state.screen === 'play' && !state.dialogue && !shotMode) {
    state.elapsed += dt;
    if (state.mode === 'rush' && state.elapsed >= 3600) {
      endRun(false, 'Dawn broke over a dark lighthouse. The fog fleet sailed past unseen.');
    }
  }
  renderFrame(ctx, state, meta, shotMode ? 2.5 : displayTime);
  if (shotMode && document.title !== 'shot-ready') document.title = 'shot-ready';
  requestAnimationFrame(frame);
}

// Screenshot poses (?shot=cover|title|workshop|results): fixed state, fixed
// display time, no clock advance — the same pixels every run.
const params = new URLSearchParams(window.location.search);
const pose = params.get('shot');
if (pose) {
  shotMode = pose;
  applyShot(state, meta, pose);
  if (pose === 'results') state.screen = 'results';
  setStatus(`Screenshot pose: ${pose}.`);
} else {
  setStatus('Emberwick Light. Click a mode, then click anywhere to begin.');
}

requestAnimationFrame(frame);

// Playtest hook: the automated playtest drives the real click handlers
// through this handle, and reads real state back. It is the game's own
// input path, not a shortcut around it. Exposed only with ?debug, so the
// shipped build carries no DevTools handle into the game.
if (new URLSearchParams(window.location.search).has('debug')) {
  window.__emberwick = {
    get state() { return state; },
    get meta() { return meta; },
    clickAt(x, y) { return handleClick(state, x, y); },
    key(k) { return handleKey(state, k); },
    start(mode) { startRun(mode || 'story'); },
  };
}
