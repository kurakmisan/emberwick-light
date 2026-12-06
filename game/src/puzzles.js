// Emberwick Light — the 14 puzzles.
// A puzzle is solved from the story, never by combining everything with
// everything: each one names the item (or knowledge) it needs, and the
// hotspot that accepts it. Solving one always changes the world visibly
// (a flag the painter reads) and advances the objective line.
import { giveItem, takeItem, hasItem } from './inventory.js';
import { addFieldNote, setToast } from './state.js';

export const PUZZLES = [
  { id: 'search-drawer', room: 'cottage', name: 'Search the Desk Drawer', hint: 'The cottage desk has a drawer. Click it.' },
  { id: 'unlock-cabinet', room: 'stairs', name: 'Unlock the Keeper Cabinet', hint: 'The cabinet wants the brass key from the cottage.' },
  { id: 'oil-the-crank', room: 'lantern', name: 'Oil the Rusted Crank', hint: 'The crank is rusted solid. Oil can, from the stair cabinet.' },
  { id: 'light-the-pilot', room: 'lantern', name: 'Light the Pilot Candle', hint: 'The pilot light needs a candle and matches, both from the cottage.' },
  { id: 'feed-miso', room: 'cottage', name: 'Feed Miso the Cat', hint: 'Miso watches the pantry. A fish biscuit is in there.' },
  { id: 'mark-the-lens', room: 'lantern', name: 'Mark the Lens Alignment', hint: 'Blue chalk, from the mouse-hole Miso guards, on the lens.' },
  { id: 'fit-the-gear', room: 'workshop', name: 'Fit the Brass Gear', hint: 'The clock is missing a gear. One lies on the workbench.' },
  { id: 'wind-the-clock', room: 'workshop', name: 'Wind the Great Clock', hint: 'With the gear fitted, the clock still needs the small wrench.' },
  { id: 'learn-the-code', room: 'lantern', name: 'Learn the Tide Code', hint: 'The logbook on the lectern holds Aldous’s code. Read it.' },
  { id: 'open-tide-chest', room: 'beach', name: 'Open the Tide Chest', hint: 'Shell, starfish, anchor — the code from the logbook. Read it, then click the chest.' },
  { id: 'polish-the-lens', room: 'lantern', name: 'Polish the Great Lens', hint: 'The lens cloth is in the cottage linen chest. The lens must be marked first.' },
  { id: 'fill-the-reservoir', room: 'lantern', name: 'Fill the Oil Reservoir', hint: 'The reservoir drinks from the same oil can as the crank.' },
  { id: 'fit-the-wick', room: 'lantern', name: 'Fit a Fresh Wick', hint: 'A spare wick hangs on the workshop shelf. Bram knows where.' },
  { id: 'light-the-lantern', room: 'lantern', name: 'Light the Great Lantern', hint: 'Pilot lit, lens polished, wick fitted, reservoir full, lens turning — then strike a match.' },
];

export function puzzleById(id) {
  return PUZZLES.find((p) => p.id === id);
}

export function isSolved(state, id) {
  return state.puzzlesSolved.includes(id);
}

// Solve a puzzle for the first time: score, toast, objective, feat check.
// Fog Rush pays double: the same puzzle is worth 200 there, 100 in Story.
export function solvePuzzle(state, id, message) {
  if (isSolved(state, id)) return false;
  state.puzzlesSolved.push(id);
  state.score += state.mode === 'rush' ? 200 : 100;
  if (message) setToast(state, message, 3.5);
  updateObjective(state);
  return true;
}

export function updateObjective(state) {
  const next = PUZZLES.find((p) => !isSolved(state, p.id));
  if (!next) {
    state.objective = 'The lantern burns! Dawn is saved.';
    return;
  }
  const map = {
    'search-drawer': 'Search the cottage for a way into the stair cabinet.',
    'unlock-cabinet': 'Unlock the Keeper Cabinet on the stair.',
    'oil-the-crank': 'Oil the rusted crank in the Lantern Room.',
    'light-the-pilot': 'Light the pilot candle with a candle and matches.',
    'feed-miso': 'Miso the cat is hungry. Find her a fish biscuit.',
    'mark-the-lens': 'Mark the lens alignment with blue chalk.',
    'fit-the-gear': 'Fit a brass gear into Bram’s stopped clock.',
    'wind-the-clock': 'Wind the Great Clock with the small wrench.',
    'learn-the-code': 'Read the logbook on the lantern lectern.',
    'open-tide-chest': 'Open the tide chest on the beach.',
    'polish-the-lens': 'Polish the Great Lens with the lens cloth.',
    'fill-the-reservoir': 'Fill the oil reservoir in the Lantern Room.',
    'fit-the-wick': 'Fit a fresh wick into the lantern housing.',
    'light-the-lantern': 'Light the Great Lantern before dawn!',
  };
  state.objective = map[next.id] || next.name;
}

// A wrong use: recorded in the field-notes log with a running count, so the
// player (and the results screen) can see exactly why it failed — and it
// costs 10 score, exactly what the results screen's breakdown shows.
export function recordWrong(state, targetLabel, itemId) {
  state.wrongTries += 1;
  // Deduct exactly 10 — or whatever score is left at the floor of 0 —
  // and record the ACTUAL amount deducted, so the results breakdown sums.
  const deducted = Math.min(10, state.score);
  state.score -= deducted;
  state.wrongPenaltyTotal = (state.wrongPenaltyTotal || 0) + deducted;
  const key = targetLabel;
  state.wrongByTarget[key] = (state.wrongByTarget[key] || 0) + 1;
  const n = state.wrongByTarget[key];
  // "The matches" is plural; every other item name is singular.
  const verb = itemId === 'matches' ? 'do not work' : 'does not work';
  const itemLabel = readableItem(itemId);
  addFieldNote(
    state,
    `Why it failed: ${itemLabel} ${verb} on ${targetLabel} (${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} wrong try here).`,
  );
  setToast(state, `${itemLabel} ${verb} on ${targetLabel}.`, 2.5);
}

// The heart of the game: using an item on a hotspot. Returns a message for
// the dialogue box. Every branch either solves a puzzle, gives an item,
// opens dialogue, or records a real, counted failure.
export function useItemOn(state, itemId, hotspotId) {
  const done = (id, msg) => { solvePuzzle(state, id, msg); return msg; };
  switch (hotspotId) {
    case 'cabinet': {
      if (itemId !== 'brassKey') return fail(state, 'the Keeper Cabinet', itemId);
      if (isSolved(state, 'unlock-cabinet')) return 'The cabinet stands open, its shelves bare now.';
      giveItem(state, 'oilCan');
      giveItem(state, 'rope');
      return done('unlock-cabinet', 'The cabinet clicks open: an oil can and a coil of rope!');
    }
    case 'crank': {
      if (itemId !== 'oilCan') return fail(state, 'the rusted crank', itemId);
      if (isSolved(state, 'oil-the-crank')) return 'The crank is already oiled and smooth.';
      return done('oil-the-crank', 'Oil sinks into the rust. The crank turns a finger’s width!');
    }
    case 'pilot': {
      if (itemId !== 'matches') return fail(state, 'the pilot light', itemId);
      if (!hasItem(state, 'candle')) return 'You need a pilot candle first — one sits on the cottage mantel.';
      if (isSolved(state, 'light-the-pilot')) return 'The pilot candle already burns, small and steady.';
      state.flags.pilotLit = true;
      return done('light-the-pilot', 'The match catches. The pilot candle burns!');
    }
    case 'miso': {
      if (itemId !== 'biscuit') return fail(state, 'Miso the cat', itemId);
      if (isSolved(state, 'feed-miso')) return 'Miso is full and purring. She has done her part.';
      takeItem(state, 'biscuit');
      state.flags.catFed = true;
      giveItem(state, 'chalk');
      return done('feed-miso', 'Miso crunches the biscuit, then drags a blue chalk from the mouse-hole!');
    }
    case 'lens': {
      if (itemId === 'chalk') {
        if (isSolved(state, 'mark-the-lens')) return 'The alignment marks are already chalked on the glass.';
        return done('mark-the-lens', 'Blue marks bloom on the lens: up, down, true north.');
      }
      if (itemId === 'lensCloth') {
        if (!isSolved(state, 'mark-the-lens')) return 'Mark the alignment first — polish would wipe the chalk away.';
        if (isSolved(state, 'polish-the-lens')) return 'The lens already shines like a second moon.';
        return done('polish-the-lens', 'The cloth sweeps the fog-grease away. The lens gleams!');
      }
      if (itemId === 'matches') {
        return lightTheLantern(state);
      }
      return fail(state, 'the Great Lens', itemId);
    }
    case 'clock': {
      if (itemId === 'gear') {
        if (isSolved(state, 'fit-the-gear')) return 'The gear is already seated in the clock.';
        state.flags.gearFitted = true;
        return done('fit-the-gear', 'The brass gear clicks home. The clock shudders — but will not wind.');
      }
      if (itemId === 'wrench') {
        if (!isSolved(state, 'fit-the-gear')) return 'The clock is missing a gear. It cannot be wound yet.';
        if (isSolved(state, 'wind-the-clock')) return 'The clock ticks happily. Bram is already smiling.';
        state.flags.clockFixed = true;
        giveItem(state, 'compass');
        return done('wind-the-clock', 'The clock ticks! Bram presses his old compass into your hand.');
      }
      return fail(state, 'the Great Clock', itemId);
    }
    case 'tideChest': {
      if (itemId !== 'logbook') return fail(state, 'the tide chest', itemId);
      if (!state.flags.tideCodeKnown) return 'The chest has three dials: shell, starfish, anchor. You need the code.';
      if (isSolved(state, 'open-tide-chest')) return 'The tide chest stands open and empty.';
      state.flags.tideChestOpen = true;
      giveItem(state, 'seaGlass');
      giveItem(state, 'mapFragment');
      return done('open-tide-chest', 'Shell, starfish, anchor — the lid swings open: sea glass and a map fragment!');
    }
    case 'reservoir': {
      if (itemId !== 'oilCan') return fail(state, 'the oil reservoir', itemId);
      if (isSolved(state, 'fill-the-reservoir')) return 'The reservoir is already full to the brim.';
      return done('fill-the-reservoir', 'Oil glugs into the reservoir until it shines at the brim.');
    }
    case 'wickHousing': {
      if (itemId !== 'lanternWick') return fail(state, 'the wick housing', itemId);
      if (isSolved(state, 'fit-the-wick')) return 'A fresh wick is already fitted.';
      return done('fit-the-wick', 'The fresh wick slides in and seats with a soft click.');
    }
    case 'bram': {
      if (itemId === 'tea') {
        if (state.flags.bramWarmed) return 'Bram sips his tea, content. The workshop is warm now.';
        takeItem(state, 'tea');
        state.flags.bramWarmed = true;
        return 'Bram wraps both hands around the tea. "The spare wick hangs on my shelf, child. Take it."';
      }
      return fail(state, 'Old Bram', itemId);
    }
    case 'gull': {
      if (itemId === 'biscuit') return 'The gull eyes the biscuit, then Miso, then you — and keeps its distance.';
      return fail(state, 'the gull', itemId);
    }
    default:
      return fail(state, 'that', itemId);
  }
}

function fail(state, targetLabel, itemId) {
  recordWrong(state, targetLabel, itemId);
  const verb = itemId === 'matches' ? 'do not work' : 'does not work';
  return `${readableItem(itemId)} ${verb} on ${targetLabel}.`;
}

function readableItem(itemId) {
  const names = {
    brassKey: 'The brass key', oilCan: 'The oil can', matches: 'The matches',
    candle: 'The candle', biscuit: 'The fish biscuit', chalk: 'The blue chalk',
    gear: 'The brass gear', wrench: 'The small wrench', compass: 'The compass',
    logbook: 'The logbook', seaGlass: 'The sea glass', lensCloth: 'The lens cloth',
    lanternWick: 'The lantern wick', rope: 'The rope', bucket: 'The tin bucket',
    shell: 'The spiral shell', mapFragment: 'The map fragment', feather: 'The gull feather',
    tea: 'The cold tea',
  };
  return names[itemId] || itemId;
}

// The final puzzle: everything must be ready, or the game says exactly why not.
export function lightTheLantern(state) {
  const missing = [];
  if (!isSolved(state, 'light-the-pilot')) missing.push('the pilot candle is unlit');
  if (!isSolved(state, 'polish-the-lens')) missing.push('the lens is still fogged');
  if (!isSolved(state, 'fit-the-wick')) missing.push('no fresh wick is fitted');
  if (!isSolved(state, 'fill-the-reservoir')) missing.push('the reservoir is empty');
  if (!state.flags.lensTurning) missing.push('the lens is not turning yet — turn the crank');
  if (missing.length > 0) {
    addFieldNote(state, `Why it failed: the lantern will not catch — ${missing.join('; ')}.`);
    return `The match sputters out. ${missing[0][0].toUpperCase()}${missing[0].slice(1)}.`;
  }
  state.lanternLit = true;
  state.won = true;
  state.screen = 'results';
  state.endReason = 'The Great Lantern burns again over Emberwick.';
  solvePuzzle(state, 'light-the-lantern', 'LIGHT! The Great Lantern blazes over the fog!');
  return 'LIGHT! The Great Lantern blazes over the fog!';
}
