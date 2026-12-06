// Emberwick Light — deterministic screenshot poses.
// ?shot=cover | title | workshop | results sets a fixed, repeatable game
// state (fixed clock, fixed score, fixed dialogue line) so the four
// screenshots are real renders of the game, not composites, and identical
// every time they are taken.
import { openDialogue } from './dialogue.js';
import { PUZZLES } from './puzzles.js';

function setSolved(state, ids) {
  state.puzzlesSolved = ids.slice();
}

export function applyShot(state, meta, pose) {
  state.shotPose = pose;
  if (pose === 'cover') {
    state.screen = 'play';
    state.mode = 'story';
    state.room = 'lantern';
    state.visitedRooms = ['lantern', 'stairs', 'cottage', 'beach', 'workshop'];
    // 13/14 solved: everything is ready — only the final strike is left.
    // The wick IS fitted here: without it the lit lens would be impossible.
    setSolved(state, PUZZLES.map((p) => p.id).filter((id) => id !== 'light-the-lantern'));
    state.inventory = ['oilCan', 'lensCloth', 'matches', 'compass', 'seaGlass'];
    state.selectedItem = 'matches';
    state.flags = {
      pilotLit: true, lensTurning: true, clockFixed: true, catFed: true,
      tideCodeKnown: true, tideChestOpen: true, bramWarmed: true, metBram: true, metWren: true,
    };
    state.lanternLit = true; // peak moment: the beam is on, Mara strikes the match
    state.score = 1465; // 13 puzzles x100 + 4 feats x50 - 1 hint x25 - 1 wrong x10
    state.elapsed = 277;
    state.frozenClock = '55:23';
    state.hintsUsed = 1;
    state.hintPenaltyTotal = 25; // the 1 hint actually deducted 25
    state.wrongTries = 1;
    state.wrongPenaltyTotal = 10; // the 1 wrong try actually deducted 10
    state.featsUnlocked = ['cat-whisperer', 'gear-master', 'tide-scholar', 'old-friend'];
    state.fieldNotes = [{ text: 'Why it failed: The matches do not work on the Great Lens (1st wrong try here).', at: 120 }];
    state.objective = 'Light the Great Lantern before dawn!';
    openDialogue(state, 'mara');
    state.dialogue.index = 0; // "One match left. One lantern. One dawn."
    return;
  }
  if (pose === 'title') {
    state.screen = 'title';
    state.mode = 'story';
    meta.roomStars = { lantern: 3, stairs: 2, cottage: 3, beach: 1, workshop: 2 };
    meta.bestStorySeconds = 512;
    meta.bestRushSeconds = 588;
    meta.feats = ['cat-whisperer', 'gear-master', 'tide-scholar', 'old-friend'];
    meta.plays = 7;
    meta.wins = 3;
    return;
  }
  if (pose === 'workshop') {
    state.screen = 'play';
    state.mode = 'story';
    state.room = 'workshop';
    state.visitedRooms = ['lantern', 'stairs', 'cottage', 'beach', 'workshop'];
    setSolved(state, ['search-drawer', 'unlock-cabinet', 'feed-miso', 'fit-the-gear', 'learn-the-code', 'oil-the-crank']);
    state.inventory = ['gear', 'wrench', 'compass', 'tea', 'rope'];
    state.selectedItem = 'wrench';
    state.flags = { metBram: true, catFed: true, tideCodeKnown: true, gearFitted: true };
    state.score = 650;
    state.elapsed = 372;
    state.frozenClock = '53:48';
    state.hintsUsed = 0;
    state.wrongTries = 0;
    state.featsUnlocked = ['cat-whisperer'];
    state.objective = 'Wind the Great Clock with the small wrench.';
    openDialogue(state, 'bram');
    state.dialogue.index = 0;
    return;
  }
  if (pose === 'results') {
    state.screen = 'results';
    state.mode = 'story';
    state.room = 'lantern';
    state.visitedRooms = ['lantern', 'stairs', 'cottage', 'beach', 'workshop'];
    setSolved(state, PUZZLES.map((p) => p.id));
    state.inventory = ['oilCan', 'lensCloth', 'matches', 'compass', 'seaGlass', 'shell', 'mapFragment', 'feather', 'rope', 'bucket', 'logbook', 'chalk'];
    state.flags = {
      pilotLit: true, lensTurning: true, clockFixed: true, catFed: true,
      tideCodeKnown: true, tideChestOpen: true, bramWarmed: true, metBram: true, metWren: true,
    };
    state.lanternLit = true;
    state.won = true;
    state.endReason = 'The Great Lantern burns again over Emberwick.';
    state.score = 1705; // 14 puzzles x100 + 7 feats x50 - 1 hint x25 - 2 wrong x10
    state.elapsed = 493;
    state.frozenClock = '51:47';
    state.hintsUsed = 1;
    state.hintPenaltyTotal = 25; // the 1 hint actually deducted 25
    state.wrongTries = 2;
    state.wrongPenaltyTotal = 20; // the 2 wrong tries actually deducted 20
    state.featsUnlocked = ['first-light', 'cat-whisperer', 'gear-master', 'tide-scholar', 'speed-keeper', 'collector', 'old-friend'];
    state.fieldNotes = [
      { text: 'Why it failed: The matches do not work on the Great Lens (1st wrong try here).', at: 120 },
      { text: 'Why it failed: The brass key does not work on the tide chest (2nd wrong try here).', at: 301 },
    ];
    meta.bestStorySeconds = 493;
    meta.bestRushSeconds = 588; // same campaign meta as the title pose: a best time never disappears
    meta.roomStars = { lantern: 3, stairs: 3, cottage: 3, beach: 3, workshop: 3 };
    meta.feats = state.featsUnlocked.slice();
    return;
  }
}
