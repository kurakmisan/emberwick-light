// Emberwick Light — dialogue trees.
// Every NPC remembers what Mara has done: lines change after their puzzle
// is solved, after an item is shown, and after the lantern is lit. The
// dialogue box always shows one line at a time with the speaker's name.
export const NPCS = {
  bram: { name: 'Old Bram', role: 'Clockmaker', color: '#d8a24a' },
  miso: { name: 'Miso', role: 'The lighthouse cat', color: '#e07840' },
  wren: { name: 'Wren', role: 'Fisher-girl', color: '#57c8b0' },
  aldous: { name: 'Keeper Aldous', role: 'A voice in the logbook', color: '#9fb4d8' },
  mara: { name: 'Mara', role: 'Keeper’s apprentice', color: '#f2b544' },
};

// Returns the ordered lines for an NPC in the current state. Each line is
// { who, text }. The NPC's memory is read from state.flags.
export function dialogueFor(npcId, state) {
  if (npcId === 'bram') {
    if (state.flags.clockFixed) {
      return [
        { who: 'bram', text: 'Listen to her tick! Thirty years silent, and now she sings again.' },
        { who: 'bram', text: 'Take my compass, Mara. North is the one thing fog cannot steal.' },
        { who: 'bram', text: 'The lantern needs a steady hand, not a fast one. Go gently.' },
      ];
    }
    if (state.flags.gearFitted) {
      return [
        { who: 'bram', text: 'The gear is in! I can feel her wanting to turn. She only needs winding now.' },
        { who: 'bram', text: 'The small wrench, Mara — Aldous’s wrench, in the tool drawer. Wind her gently.' },
      ];
    }
    if (state.flags.metBram) {
      return [
        { who: 'bram', text: 'Still here? My clock lost a gear in the storm. A brass gear, mind you.' },
        { who: 'bram', text: 'Fix her, and I will tell you what the logbook left out.' },
      ];
    }
    return [
      { who: 'bram', text: 'Mara! The fog fleet sails at dawn, and the Great Lens is dark!' },
      { who: 'bram', text: 'My clock stopped the night Aldous vanished. Coincidence? I think not.' },
      { who: 'bram', text: 'If you find a brass gear, bring it here. And mind the cat.' },
    ];
  }
  if (npcId === 'miso') {
    if (state.flags.catFed) {
      return [
        { who: 'miso', text: 'Mrrp. (Miso butts your hand, then pads to the mouse-hole by the hearth.)' },
        { who: 'miso', text: 'Mrrp! (Something blue glints in the dark. Miso has done her part.)' },
      ];
    }
    return [
      { who: 'miso', text: 'Mrrp. (Miso stares at you, then at the pantry, then at you again.)' },
      { who: 'miso', text: '(She is hungry. A fish biscuit would change her mind about everything.)' },
    ];
  }
  if (npcId === 'wren') {
    if (state.flags.tideChestOpen) {
      return [
        { who: 'wren', text: 'You opened it! The sea glass was my grandmother’s. She hid it there.' },
        { who: 'wren', text: 'Hold it up to the lens, Mara. Green light is the colour the fog fears.' },
      ];
    }
    if (state.flags.metWren) {
      return [
        { who: 'wren', text: 'The tide chest only opens to the old code. Shell, starfish, anchor — Aldous wrote it down.' },
        { who: 'wren', text: 'I found a feather for you. The gull drops them where the wreck sleeps.' },
      ];
    }
    return [
      { who: 'wren', text: 'You are the keeper’s girl! I saw the wreck move last night. It moved, Mara.' },
      { who: 'wren', text: 'The gull knows the tide. Watch where it lands — that is where things wash up.' },
    ];
  }
  if (npcId === 'aldous') {
    return [
      { who: 'aldous', text: '"If the lens ever goes dark: shell, starfish, anchor. The sea keeps its promises." — Aldous' },
      { who: 'aldous', text: '"The crank drinks oil before it turns. The wick drinks flame before it burns." — Aldous' },
    ];
  }
  if (npcId === 'mara') {
    return [
      { who: 'mara', text: 'One match left. One lantern. One dawn. Light it, Mara. Light it now.' },
    ];
  }
  return [{ who: npcId, text: '...' }];
}

// The line the dialogue box shows for the current dialogue state.
export function currentDialogueLine(state) {
  if (!state.dialogue) return null;
  const lines = state.dialogue.lines;
  const line = lines[Math.min(state.dialogue.index, lines.length - 1)];
  const npc = NPCS[line.who] || { name: line.who, color: '#f2e3c2' };
  return { speaker: npc.name, color: npc.color, text: line.text, index: state.dialogue.index, total: lines.length };
}

export function openDialogue(state, npcId) {
  state.dialogue = { npcId, lines: dialogueFor(npcId, state), index: 0 };
  if (npcId === 'bram') state.flags.metBram = true;
  if (npcId === 'wren') state.flags.metWren = true;
}

export function advanceDialogue(state) {
  if (!state.dialogue) return;
  state.dialogue.index += 1;
  if (state.dialogue.index >= state.dialogue.lines.length) state.dialogue = null;
}
