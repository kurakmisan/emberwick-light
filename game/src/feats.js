// Emberwick Light — the 9 feats (medals).
// Feats are checked after every action; unlocking one adds score and a
// toast, and the results screen lists them. They reward speed, care,
// curiosity and kindness — not grinding.
export const FEATS = [
  { id: 'first-light', name: 'First Light', desc: 'Relight the Great Lantern.', check: (s) => s.lanternLit },
  { id: 'cat-whisperer', name: 'Cat Whisperer', desc: 'Feed Miso and earn her trust.', check: (s) => s.flags.catFed === true },
  { id: 'gear-master', name: 'Gear Master', desc: 'Fix Bram’s Great Clock.', check: (s) => s.flags.clockFixed === true },
  { id: 'tide-scholar', name: 'Tide Scholar', desc: 'Open the tide chest with the old code.', check: (s) => s.flags.tideChestOpen === true },
  { id: 'speed-keeper', name: 'Speed Keeper', desc: 'Light the lantern in under 8 minutes.', check: (s) => s.lanternLit && s.elapsed < 480 },
  { id: 'no-hint-run', name: 'No Hint Run', desc: 'Win without asking for a single hint.', check: (s) => s.lanternLit && s.hintsUsed === 0 },
  { id: 'collector', name: 'Collector', desc: 'Hold 12 different items at once.', check: (s) => s.inventory.length >= 12 },
  { id: 'sharp-eyes', name: 'Sharp Eyes', desc: 'Solve 5 puzzles with zero wrong tries.', check: (s) => s.puzzlesSolved.length >= 5 && s.wrongTries === 0 },
  { id: 'old-friend', name: 'Old Friend', desc: 'Warm Bram with a cup of tea.', check: (s) => s.flags.bramWarmed === true },
];

export function featById(id) {
  return FEATS.find((f) => f.id === id);
}

// Check every feat; unlock the newly earned ones. Returns the new ones.
export function checkFeats(state) {
  const newly = [];
  for (const feat of FEATS) {
    if (state.featsUnlocked.includes(feat.id)) continue;
    let earned = false;
    try {
      earned = feat.check(state);
    } catch {
      earned = false;
    }
    if (earned) {
      state.featsUnlocked.push(feat.id);
      state.score += state.mode === 'rush' ? 100 : 50;
      newly.push(feat);
    }
  }
  return newly;
}

export function featCount(state) {
  return state.featsUnlocked.length;
}
