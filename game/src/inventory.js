// Emberwick Light — the 18 collectable items.
// Each item knows its name, its short description and how to draw its own
// icon on a canvas, so the inventory strip never needs an image file.
export const ITEMS = {
  brassKey: { name: 'Brass Key', desc: 'Heavy, warm, stamped with a tiny lighthouse.' },
  oilCan: { name: 'Oil Can', desc: 'Whale oil. Smells of the sea and old work.' },
  matches: { name: 'Matches', desc: 'A damp box, but the heads are still dry.' },
  candle: { name: 'Pilot Candle', desc: 'A stub of tallow candle for the pilot light.' },
  biscuit: { name: 'Fish Biscuit', desc: 'Hard as a roof tile. Miso the cat loves them.' },
  chalk: { name: 'Blue Chalk', desc: 'For marking the lens alignment on the glass.' },
  gear: { name: 'Brass Gear', desc: 'One tooth chipped. It fits a clock, not a door.' },
  wrench: { name: 'Small Wrench', desc: 'Keeper Aldous engraved his initials on it.' },
  compass: { name: 'Old Compass', desc: 'Its needle still finds north, even in fog.' },
  logbook: { name: 'Logbook', desc: "Aldous's handwriting. The tide code is inside." },
  seaGlass: { name: 'Sea Glass', desc: 'A green shard, polished smooth by the tide.' },
  lensCloth: { name: 'Lens Cloth', desc: 'Soft linen, kept for the Great Lens only.' },
  lanternWick: { name: 'Lantern Wick', desc: 'A fresh wick, still smelling of the chandler.' },
  rope: { name: 'Coiled Rope', desc: 'Salt-stiff, but strong. Good for hauling.' },
  bucket: { name: 'Tin Bucket', desc: 'Dented. Holds water, or anything else.' },
  shell: { name: 'Spiral Shell', desc: 'It hums faintly when you hold it to your ear.' },
  mapFragment: { name: 'Map Fragment', desc: 'A torn corner showing the cove and a cross.' },
  feather: { name: 'Gull Feather', desc: 'White with a grey tip. The gull dropped it.' },
  tea: { name: 'Cold Tea', desc: 'Bram brewed it hours ago. Still drinkable.' },
};

export const ITEM_ORDER = Object.keys(ITEMS);

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    return true;
  }
  return false;
}

export function takeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at >= 0) state.inventory.splice(at, 1);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function selectItem(state, id) {
  state.selectedItem = state.selectedItem === id ? null : id;
}

// Draw one item icon inside a 44x44 box centred at (cx, cy).
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#2a1c10';
  ctx.fillStyle = '#f2e3c2';
  switch (id) {
    case 'brassKey': {
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath(); ctx.arc(-6, -4, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(-2, -6, 20, 5);
      ctx.fillRect(12, -1, 4, 8); ctx.fillRect(18, -1, 4, 6);
      break;
    }
    case 'oilCan': {
      ctx.fillStyle = '#7a8a99';
      ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(-12, -4); ctx.lineTo(-4, -12); ctx.lineTo(8, -12); ctx.lineTo(12, -4); ctx.lineTo(12, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(16, -16); ctx.lineTo(18, -10); ctx.lineTo(10, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'matches': {
      ctx.fillStyle = '#b0492f';
      ctx.fillRect(-12, -8, 24, 16); ctx.strokeRect(-12, -8, 24, 16);
      ctx.fillStyle = '#f2e3c2';
      for (let i = 0; i < 3; i++) { ctx.fillRect(-9 + i * 8, -4, 3, 10); ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(-7.5 + i * 8, -5, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#f2e3c2'; }
      break;
    }
    case 'candle': {
      ctx.fillStyle = '#f2e3c2'; ctx.fillRect(-4, -6, 8, 18); ctx.strokeRect(-4, -6, 8, 18);
      ctx.fillStyle = '#f2b544'; ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(5, -9, 0, -6); ctx.quadraticCurveTo(-5, -9, 0, -16); ctx.fill();
      break;
    }
    case 'biscuit': {
      ctx.fillStyle = '#c98a4b'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8a5a28'; ctx.beginPath(); ctx.arc(-4, -3, 1.8, 0, Math.PI * 2); ctx.arc(4, 2, 1.8, 0, Math.PI * 2); ctx.arc(-1, 5, 1.8, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'chalk': {
      ctx.fillStyle = '#7fb8e8'; ctx.save(); ctx.rotate(-0.5); ctx.fillRect(-12, -4, 24, 8); ctx.strokeRect(-12, -4, 24, 8); ctx.restore();
      break;
    }
    case 'gear': {
      ctx.fillStyle = '#e8b64c';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
        ctx.lineTo(Math.cos(a + 0.2) * 9, Math.sin(a + 0.2) * 9);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2a1c10'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'wrench': {
      ctx.fillStyle = '#9aa5ad'; ctx.save(); ctx.rotate(-0.7);
      ctx.fillRect(-3, -6, 6, 24);
      ctx.beginPath(); ctx.arc(0, -8, 7, 0.4, Math.PI * 2 - 0.4); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }
    case 'compass': {
      ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f7efdc'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b0492f'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(5, -6); ctx.stroke();
      ctx.strokeStyle = '#2a1c10'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, 5); ctx.stroke();
      break;
    }
    case 'logbook': {
      ctx.fillStyle = '#7a4a2e'; ctx.fillRect(-11, -13, 22, 26); ctx.strokeRect(-11, -13, 22, 26);
      ctx.fillStyle = '#f2e3c2'; ctx.fillRect(-8, -10, 16, 20);
      ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-5, -6 + i * 5); ctx.lineTo(5, -6 + i * 5); ctx.stroke(); }
      break;
    }
    case 'seaGlass': {
      ctx.fillStyle = '#57c8b0';
      ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-4, -10); ctx.lineTo(8, -8); ctx.lineTo(11, 4); ctx.lineTo(2, 11); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#eafaf4'; ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(2, -6); ctx.stroke();
      break;
    }
    case 'lensCloth': {
      ctx.fillStyle = '#e8e0f2';
      ctx.beginPath(); ctx.moveTo(-12, -8); ctx.quadraticCurveTo(0, -14, 12, -8); ctx.quadraticCurveTo(14, 0, 10, 8); ctx.quadraticCurveTo(0, 13, -10, 8); ctx.quadraticCurveTo(-14, 0, -12, -8); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#b0492f'; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
      break;
    }
    case 'lanternWick': {
      ctx.strokeStyle = '#f2e3c2'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(0, -12, 8, 8); ctx.stroke();
      ctx.strokeStyle = '#2a1c10'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-8, 10); ctx.quadraticCurveTo(0, -12, 8, 8); ctx.stroke();
      break;
    }
    case 'rope': {
      ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'bucket': {
      ctx.fillStyle = '#8a97a3';
      ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(11, -8); ctx.lineTo(8, 10); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#2a1c10'; ctx.beginPath(); ctx.arc(0, -8, 9, Math.PI, 0); ctx.stroke();
      break;
    }
    case 'shell': {
      ctx.fillStyle = '#f2c9a0';
      ctx.beginPath(); ctx.arc(0, 2, 11, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#b0492f'; ctx.lineWidth = 1.5;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 4, -8); ctx.lineTo(i * 2, 2); ctx.stroke(); }
      break;
    }
    case 'mapFragment': {
      ctx.fillStyle = '#e8d9a8'; ctx.fillRect(-11, -13, 22, 26); ctx.strokeRect(-11, -13, 22, 26);
      ctx.strokeStyle = '#7a4a2e'; ctx.beginPath(); ctx.moveTo(-8, 8); ctx.quadraticCurveTo(0, -6, 9, 4); ctx.stroke();
      ctx.fillStyle = '#b0492f'; ctx.beginPath(); ctx.moveTo(4, -8); ctx.lineTo(6, -3); ctx.lineTo(1, -3); ctx.closePath(); ctx.fill();
      break;
    }
    case 'feather': {
      ctx.fillStyle = '#f7f7f2';
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 13, 0.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8a97a3'; ctx.beginPath(); ctx.moveTo(-6, 10); ctx.lineTo(8, -10); ctx.stroke();
      break;
    }
    case 'tea': {
      ctx.fillStyle = '#f2e3c2'; ctx.fillRect(-9, -6, 18, 14); ctx.strokeRect(-9, -6, 18, 14);
      ctx.strokeStyle = '#2a1c10'; ctx.beginPath(); ctx.arc(10, 1, 5, -1.2, 1.2); ctx.stroke();
      ctx.fillStyle = '#8a5a28'; ctx.fillRect(-7, -4, 14, 3);
      break;
    }
    default: {
      ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}
