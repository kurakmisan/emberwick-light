// Emberwick Light — hotspots: everything clickable in a room.
// A hotspot has a rectangle in the 1280x480 view, a label, a cursor verb,
// and a kind: 'examine' (look / take / talk), 'use' (takes an item),
// 'walk' (changes room). Bare clicks examine; clicks with a selected item
// try to use it. Every hotspot answers — nothing in the scene is dead.
import { giveItem, hasItem, takeItem } from './inventory.js';
import { openDialogue } from './dialogue.js';
import { isSolved, solvePuzzle, useItemOn, recordWrong } from './puzzles.js';
import { setToast, addFieldNote } from './state.js';

// Rectangles are in view coordinates (1280x480). The scene runs y 36..360.
export const HOTSPOTS = [
  // ---- Lantern Room ----
  { id: 'lens', room: 'lantern', x: 520, y: 52, w: 240, h: 190, label: 'Great Lens', verb: 'Use' },
  { id: 'crank', room: 'lantern', x: 800, y: 238, w: 110, h: 84, label: 'Rusted Crank', verb: 'Use' },
  { id: 'pilot', room: 'lantern', x: 380, y: 252, w: 90, h: 70, label: 'Pilot Light', verb: 'Use' },
  { id: 'reservoir', room: 'lantern', x: 170, y: 268, w: 110, h: 66, label: 'Oil Reservoir', verb: 'Use' },
  { id: 'wickHousing', room: 'lantern', x: 690, y: 250, w: 90, h: 72, label: 'Wick Housing', verb: 'Use' },
  { id: 'lectern', room: 'lantern', x: 90, y: 180, w: 110, h: 110, label: 'Logbook Lectern', verb: 'Read' },
  { id: 'walk-stairs', room: 'lantern', x: 20, y: 300, w: 90, h: 56, label: 'Down the Stair', verb: 'Walk', kind: 'walk', target: 'stairs' },
  // ---- Lighthouse Stair ----
  { id: 'cabinet', room: 'stairs', x: 500, y: 110, w: 200, h: 190, label: 'Keeper Cabinet', verb: 'Use' },
  { id: 'portraits', room: 'stairs', x: 130, y: 70, w: 220, h: 110, label: 'Keeper Portraits', verb: 'Look' },
  { id: 'stairRail', room: 'stairs', x: 820, y: 200, w: 180, h: 120, label: 'Winding Stair', verb: 'Look' },
  { id: 'walk-lantern', room: 'stairs', x: 20, y: 300, w: 100, h: 56, label: 'Up to the Lantern', verb: 'Walk', kind: 'walk', target: 'lantern' },
  { id: 'walk-cottage', room: 'stairs', x: 1160, y: 300, w: 100, h: 56, label: 'Down to the Cottage', verb: 'Walk', kind: 'walk', target: 'cottage' },
  // ---- Keeper's Cottage ----
  { id: 'desk', room: 'cottage', x: 120, y: 190, w: 210, h: 130, label: 'Writing Desk', verb: 'Search' },
  { id: 'pantry', room: 'cottage', x: 700, y: 130, w: 130, h: 140, label: 'Pantry', verb: 'Search' },
  { id: 'hearth', room: 'cottage', x: 900, y: 110, w: 210, h: 190, label: 'Hearth & Mantel', verb: 'Look' },
  { id: 'miso', room: 'cottage', x: 430, y: 292, w: 110, h: 60, label: 'Miso the Cat', verb: 'Talk' },
  { id: 'linenChest', room: 'cottage', x: 150, y: 300, w: 120, h: 56, label: 'Linen Chest', verb: 'Search' },
  { id: 'teaTable', room: 'cottage', x: 600, y: 280, w: 100, h: 60, label: 'Tea Table', verb: 'Take' },
  { id: 'walk-stairs2', room: 'cottage', x: 20, y: 300, w: 100, h: 56, label: 'Up the Stair', verb: 'Walk', kind: 'walk', target: 'stairs' },
  { id: 'walk-beach', room: 'cottage', x: 1160, y: 300, w: 100, h: 56, label: 'Out to the Beach', verb: 'Walk', kind: 'walk', target: 'beach' },
  // ---- Tidepool Beach ----
  { id: 'tideChest', room: 'beach', x: 470, y: 230, w: 150, h: 100, label: 'Tide Chest', verb: 'Use' },
  { id: 'tidepool', room: 'beach', x: 130, y: 300, w: 170, h: 56, label: 'Tidepool', verb: 'Search' },
  { id: 'wreck', room: 'beach', x: 800, y: 150, w: 300, h: 150, label: 'Wreck of the Gullwing', verb: 'Look' },
  { id: 'gull', room: 'beach', x: 950, y: 80, w: 90, h: 60, label: 'The Gull', verb: 'Talk' },
  { id: 'rowboat', room: 'beach', x: 250, y: 210, w: 160, h: 90, label: 'Rowboat', verb: 'Search' },
  { id: 'wren', room: 'beach', x: 640, y: 190, w: 90, h: 130, label: 'Wren', verb: 'Talk' },
  { id: 'walk-cottage2', room: 'beach', x: 20, y: 300, w: 100, h: 56, label: 'Back to the Cottage', verb: 'Walk', kind: 'walk', target: 'cottage' },
  { id: 'walk-workshop', room: 'beach', x: 1160, y: 300, w: 100, h: 56, label: 'To the Workshop', verb: 'Walk', kind: 'walk', target: 'workshop' },
  // ---- Clockmaker's Workshop ----
  { id: 'clock', room: 'workshop', x: 470, y: 60, w: 220, h: 220, label: 'Great Clock', verb: 'Use' },
  { id: 'workbench', room: 'workshop', x: 140, y: 260, w: 210, h: 70, label: 'Workbench', verb: 'Search' },
  { id: 'shelf', room: 'workshop', x: 850, y: 110, w: 160, h: 110, label: 'Spare Parts Shelf', verb: 'Search' },
  { id: 'toolDrawer', room: 'workshop', x: 360, y: 280, w: 110, h: 56, label: 'Tool Drawer', verb: 'Search' },
  { id: 'bram', room: 'workshop', x: 1130, y: 180, w: 110, h: 140, label: 'Old Bram', verb: 'Talk' },
  { id: 'walk-beach2', room: 'workshop', x: 20, y: 300, w: 100, h: 56, label: 'Out to the Beach', verb: 'Walk', kind: 'walk', target: 'beach' },
];

export function hotspotsInRoom(roomId) {
  return HOTSPOTS.filter((h) => h.room === roomId);
}

export function hotspotAt(roomId, x, y) {
  const list = hotspotsInRoom(roomId);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id);
}

// Read the logbook anywhere: it is the one item that opens dialogue itself.
export function readLogbook(state) {
  if (!hasItem(state, 'logbook')) return 'You do not carry the logbook.';
  if (!isSolved(state, 'learn-the-code')) {
    state.flags.tideCodeKnown = true;
    solvePuzzle(state, 'learn-the-code', 'The code! Shell, starfish, anchor — Aldous wrote it down.');
    openDialogue(state, 'aldous');
    return 'Shell, starfish, anchor — the tide code!';
  }
  openDialogue(state, 'aldous');
  return 'Aldous’s notes, read once more.';
}

// Bare click (no item selected) on a hotspot.
export function examineHotspot(state, hotspot) {
  const id = hotspot.id;
  switch (id) {
    case 'lens':
      if (state.lanternLit) return 'The Great Lens blazes, turning slowly, throwing light over the fog.';
      if (state.flags.lensTurning) return 'The lens turns — but it is dark. It needs flame, and a polished face.';
      return 'The Great Lens, dark and fogged. It has not turned in days.';
    case 'crank': {
      if (state.flags.lensTurning) return 'The lens is turning now, slow and steady.';
      if (!isSolved(state, 'oil-the-crank')) return 'The crank is rusted solid. It will not move without oil.';
      if (!isSolved(state, 'fill-the-reservoir')) {
        return 'The crank turns a little, then sticks. The reservoir is dry — fill it first.';
      }
      state.flags.lensTurning = true;
      setToast(state, 'The lens begins to turn!', 3);
      return 'With a groan, the crank turns — and the great lens begins to turn!';
    }
    case 'pilot':
      return state.flags.pilotLit
        ? 'The pilot candle burns, small and steady, waiting for its moment.'
        : 'The pilot light is cold. It needs a candle and a match.';
    case 'reservoir':
      return isSolved(state, 'fill-the-reservoir')
        ? 'The reservoir is full to the brim with whale oil.'
        : 'The oil reservoir is empty. It drinks from an oil can.';
    case 'wickHousing':
      return isSolved(state, 'fit-the-wick')
        ? 'A fresh wick is fitted and ready.'
        : 'The wick housing holds a burnt, blackened wick. It needs a fresh one.';
    case 'lectern': {
      if (!hasItem(state, 'logbook')) {
        giveItem(state, 'logbook');
        return 'Aldous’s logbook, left open on the lectern. You take it.';
      }
      return readLogbook(state);
    }
    case 'cabinet':
      if (!isSolved(state, 'unlock-cabinet')) return 'The Keeper Cabinet is locked. The key must be somewhere in the cottage.';
      return 'The cabinet stands open. Its shelves are bare now.';
    case 'portraits':
      return 'Five keepers, five stern faces. Aldous, the last, is painted with the lantern lit behind him.';
    case 'stairRail':
      return 'One hundred and twelve steps, worn smooth in the middle by a century of boots.';
    case 'desk': {
      if (!isSolved(state, 'search-drawer')) {
        giveItem(state, 'brassKey');
        solvePuzzle(state, 'search-drawer', 'In the drawer: a heavy brass key, stamped with a lighthouse!');
        return 'In the drawer: a heavy brass key, stamped with a lighthouse!';
      }
      return 'The desk drawer is empty now, except for a dried sprig of lavender.';
    }
    case 'pantry': {
      const got = [];
      if (!hasItem(state, 'matches')) { giveItem(state, 'matches'); got.push('matches'); }
      if (!hasItem(state, 'biscuit')) { giveItem(state, 'biscuit'); got.push('a fish biscuit'); }
      if (got.length === 0) return 'The pantry holds only jars of pickled herring now.';
      return `In the pantry: ${got.join(' and ')}. Miso watches from the doorway.`;
    }
    case 'hearth': {
      if (!hasItem(state, 'candle')) {
        giveItem(state, 'candle');
        return 'On the mantel: a stub of tallow candle. You take it for the pilot light.';
      }
      return 'The hearth crackles. The fire is the only warm thing in Emberwick tonight.';
    }
    case 'miso':
      openDialogue(state, 'miso');
      return 'Miso looks up at you.';
    case 'linenChest': {
      if (!hasItem(state, 'lensCloth')) {
        giveItem(state, 'lensCloth');
        return 'Folded in lavender: the soft lens cloth, kept for the Great Lens only.';
      }
      return 'The linen chest holds folded sheets and the smell of lavender.';
    }
    case 'teaTable': {
      if (!hasItem(state, 'tea')) {
        giveItem(state, 'tea');
        return 'A cup of cold tea, brewed hours ago. Someone might still want it.';
      }
      return 'The tea table is bare now.';
    }
    case 'tideChest': {
      if (isSolved(state, 'open-tide-chest')) return 'The tide chest stands open and empty.';
      if (!state.flags.tideCodeKnown) return 'Three dials: shell, starfish, anchor. The chest wants its code.';
      state.flags.tideChestOpen = true;
      giveItem(state, 'seaGlass');
      giveItem(state, 'mapFragment');
      solvePuzzle(state, 'open-tide-chest', 'Shell, starfish, anchor — the lid swings open: sea glass and a map fragment!');
      return 'Shell, starfish, anchor — the lid swings open: sea glass and a map fragment!';
    }
    case 'tidepool': {
      if (!hasItem(state, 'shell')) {
        giveItem(state, 'shell');
        return 'In the tidepool: a spiral shell, humming faintly when you lift it.';
      }
      return 'Anemones open and close in the tidepool, slow as breathing.';
    }
    case 'wreck':
      return 'The Gullwing lies on her side, her mast pointing at the lighthouse like an accusation.';
    case 'gull': {
      if (!hasItem(state, 'feather')) {
        giveItem(state, 'feather');
        return 'The gull drops a white feather at your feet, as if paying a toll.';
      }
      openDialogue(state, 'wren');
      return 'The gull watches the wreck, then you, then the wreck again.';
    }
    case 'rowboat': {
      if (!hasItem(state, 'bucket')) {
        giveItem(state, 'bucket');
        return 'Under the rowboat’s seat: a dented tin bucket.';
      }
      return 'The rowboat is beached until the tide returns.';
    }
    case 'wren':
      openDialogue(state, 'wren');
      return 'Wren waves at you.';
    case 'clock':
      if (state.flags.clockFixed) return 'The Great Clock ticks, steady as a heartbeat, for the first time in years.';
      if (!isSolved(state, 'fit-the-gear')) return 'The clock is stopped, its face missing a gear. Bram sighs behind you.';
      return 'The gear is fitted, but the clock will not wind. It needs a wrench.';
    case 'workbench': {
      if (!hasItem(state, 'gear')) {
        giveItem(state, 'gear');
        return 'On the workbench: a brass gear, one tooth chipped. It fits a clock, not a door.';
      }
      return 'The workbench is covered in clock oil, spare hands, and Bram’s sketches.';
    }
    case 'shelf': {
      if (!state.flags.bramWarmed) return 'A spare lantern wick hangs here. Bram has not offered it yet — perhaps ask him, or warm him first.';
      if (!hasItem(state, 'lanternWick')) {
        giveItem(state, 'lanternWick');
        return 'Bram nods. You take the spare wick from the shelf.';
      }
      return 'The shelf holds jars of gears, springs, and clock hands.';
    }
    case 'toolDrawer': {
      if (!hasItem(state, 'wrench')) {
        giveItem(state, 'wrench');
        return 'In the tool drawer: a small wrench, Aldous’s initials engraved on it.';
      }
      return 'The tool drawer holds screwdrivers, pliers, and a tin of tacks.';
    }
    case 'bram':
      openDialogue(state, 'bram');
      return 'Old Bram looks up from his bench.';
    default:
      return `You look at ${hotspot.label}.`;
  }
}

// Click a hotspot while an item is selected.
export function useOnHotspot(state, itemId, hotspot) {
  const message = useItemOn(state, itemId, hotspot.id);
  state.selectedItem = null;
  return message;
}

// Walk to another room through a walk hotspot.
export function walkTo(state, roomId) {
  state.room = roomId;
  if (!state.visitedRooms.includes(roomId)) state.visitedRooms.push(roomId);
  state.dialogue = null;
  state.selectedItem = null;
  state.focusedHotspot = 0;
}
