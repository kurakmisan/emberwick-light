// Emberwick Light — game state, campaign meta-progress and save handling.
// Meta-progress (stars per room, best times, unlocked feats) lives in
// localStorage so it survives between sessions; the run itself is in memory.
import { ROOM_ORDER } from './rooms.js';

export const META_KEY = 'emberwick-light-meta-v1';

export function blankMeta() {
  return {
    plays: 0,
    wins: 0,
    bestStorySeconds: null,
    bestRushSeconds: null,
    roomStars: { lantern: 0, stairs: 0, cottage: 0, beach: 0, workshop: 0 },
    feats: [],
    totalPuzzlesSolved: 0,
  };
}

export function loadMeta() {
  try {
    const raw = window.localStorage.getItem(META_KEY);
    if (!raw) return blankMeta();
    const parsed = JSON.parse(raw);
    const meta = blankMeta();
    if (parsed && typeof parsed === 'object') {
      if (typeof parsed.plays === 'number') meta.plays = parsed.plays;
      if (typeof parsed.wins === 'number') meta.wins = parsed.wins;
      if (typeof parsed.bestStorySeconds === 'number') meta.bestStorySeconds = parsed.bestStorySeconds;
      if (typeof parsed.bestRushSeconds === 'number') meta.bestRushSeconds = parsed.bestRushSeconds;
      if (parsed.roomStars) {
        for (const id of ROOM_ORDER) {
          if (typeof parsed.roomStars[id] === 'number') meta.roomStars[id] = parsed.roomStars[id];
        }
      }
      if (Array.isArray(parsed.feats)) meta.feats = parsed.feats.filter((f) => typeof f === 'string');
      if (typeof parsed.totalPuzzlesSolved === 'number') meta.totalPuzzlesSolved = parsed.totalPuzzlesSolved;
    }
    return meta;
  } catch {
    return blankMeta();
  }
}

export function saveMeta(meta) {
  try {
    window.localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    // Storage may be unavailable in a hosted frame; the run still works.
  }
}

export function createState(mode) {
  return {
    screen: 'title', // title | play | results
    mode: mode || 'story', // story | rush
    room: 'lantern',
    visitedRooms: ['lantern'],
    inventory: [],
    selectedItem: null,
    inventoryPage: 0, // inventory strip shows 8 items per page
    flags: {},
    puzzlesSolved: [],
    featsUnlocked: [],
    fieldNotes: [], // cause-and-effect log: every failed use, with counts
    wrongTries: 0,
    wrongByTarget: {},
    // Actual score deducted by wrong tries / hints so far. The results
    // screen displays THESE totals (not a recomputed formula), so its
    // breakdown always sums to TOTAL — even past 10 wrong tries, even
    // when a penalty hits the score floor of 0 and deducts nothing.
    wrongPenaltyTotal: 0,
    hintPenaltyTotal: 0,
    hintsUsed: 0,
    hintText: '',
    score: 0,
    elapsed: 0, // seconds of active play (story mode pauses in dialogue)
    startedAt: 0,
    dialogue: null, // { speaker, lines, index, npcId }
    toast: '',
    toastUntil: 0,
    objective: 'Find a way to relight the Great Lantern before dawn.',
    hoverHotspot: null,
    focusedHotspot: 0,
    lanternLit: false,
    won: false,
    lost: false,
    endReason: '',
    metaSaved: false,
    // Shot poses set these so a screenshot is a fixed, repeatable frame.
    shotPose: null,
    frozenClock: null,
  };
}

// Stars for a room: 0-3 from puzzles solved inside it.
export function roomStars(state, roomId, puzzles) {
  const inRoom = puzzles.filter((p) => p.room === roomId);
  const solved = inRoom.filter((p) => state.puzzlesSolved.includes(p.id)).length;
  if (solved >= inRoom.length) return 3;
  if (solved >= 2) return 2;
  if (solved >= 1) return 1;
  return 0;
}

export function puzzlesInRoom(state, roomId, puzzles) {
  const inRoom = puzzles.filter((p) => p.room === roomId);
  const solved = inRoom.filter((p) => state.puzzlesSolved.includes(p.id)).length;
  return { total: inRoom.length, solved };
}

export function addFieldNote(state, text) {
  state.fieldNotes.unshift({ text, at: Math.floor(state.elapsed) });
  if (state.fieldNotes.length > 24) state.fieldNotes.length = 24;
}

export function setToast(state, text, seconds) {
  state.toast = text;
  state.toastUntil = state.elapsed + (seconds || 3);
}
