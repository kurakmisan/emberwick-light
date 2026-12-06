// Emberwick Light — painted scenes and characters.
// Every background is drawn with canvas shapes (no image files): layered
// gradients, silhouettes and a clear focal point per room, in one consistent
// flat-painterly voice. All texture uses a room-seeded generator, so the
// same room always paints the same pixels.
import { VIEW_W, makeRng, hashString } from './config.js';
import { ROOMS } from './rooms.js';

const FLOOR_Y = 336;

function skyGradient(ctx, room) {
  const g = ctx.createLinearGradient(0, 36, 0, 360);
  g.addColorStop(0, room.palette.sky);
  g.addColorStop(0.7, room.palette.skyLow);
  g.addColorStop(1, room.palette.floor);
  return g;
}

function paintStars(ctx, rng, count, yMax) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x = rng() * VIEW_W;
    const y = 40 + rng() * yMax;
    const r = 0.6 + rng() * 1.4;
    ctx.globalAlpha = 0.35 + rng() * 0.55;
    ctx.fillStyle = '#f7efdc';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function paintFog(ctx, rng, yBase, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 7; i++) {
    const y = yBase + rng() * 40;
    const h = 14 + rng() * 18;
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(220,228,240,0)');
    g.addColorStop(0.5, 'rgba(220,228,240,0.16)');
    g.addColorStop(1, 'rgba(220,228,240,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, VIEW_W, h);
  }
  ctx.restore();
}

function paintFloor(ctx, room, y0) {
  ctx.fillStyle = room.palette.floor;
  ctx.fillRect(0, y0, VIEW_W, 360 - y0);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, y0, VIEW_W, 4);
}

// ---- Mara, the hero: big, red-cloaked, readable by silhouette ----
export function drawMara(ctx, x, feetY, scale, opts) {
  const o = opts || {};
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(scale, scale);
  // Lantern glow behind her hand.
  if (o.lantern !== false) {
    const glow = ctx.createRadialGradient(28, -86, 4, 28, -86, 46);
    glow.addColorStop(0, 'rgba(242,181,68,0.55)');
    glow.addColorStop(1, 'rgba(242,181,68,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(28, -86, 46, 0, Math.PI * 2); ctx.fill();
  }
  // Cloak.
  ctx.fillStyle = '#a32e26';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-34, -90, -16, -132);
  ctx.lineTo(14, -132);
  ctx.quadraticCurveTo(32, -90, 26, 0);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5e150f'; ctx.lineWidth = 2.5; ctx.stroke();
  // Cloak fold lines.
  ctx.strokeStyle = 'rgba(94,21,15,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-8, -128); ctx.quadraticCurveTo(-12, -70, -8, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -128); ctx.quadraticCurveTo(12, -70, 8, -6); ctx.stroke();
  // Hood and face.
  ctx.fillStyle = '#a32e26';
  ctx.beginPath(); ctx.arc(0, -146, 20, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5e150f'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(2, -144, 12, -0.4, Math.PI + 0.4); ctx.fill();
  // Eyes.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath(); ctx.arc(-2, -146, 1.8, 0, Math.PI * 2); ctx.arc(8, -146, 1.8, 0, Math.PI * 2); ctx.fill();
  // Scarf.
  ctx.fillStyle = '#f2b544';
  ctx.fillRect(-14, -130, 28, 7);
  ctx.fillRect(10, -130, 8, 22);
  // Arm + lantern.
  if (o.lantern !== false) {
    ctx.strokeStyle = '#a32e26'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, -116); ctx.lineTo(28, -92); ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    ctx.fillRect(22, -100, 13, 18);
    ctx.fillStyle = '#f2b544';
    ctx.fillRect(24, -97, 9, 12);
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 1.5; ctx.strokeRect(22, -100, 13, 18);
  }
  // Boots.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-18, -8, 13, 8);
  ctx.fillRect(5, -8, 13, 8);
  ctx.restore();
}

function drawBram(ctx, x, feetY) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.fillStyle = '#4a3419';
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.quadraticCurveTo(-30, -70, -14, -104); ctx.lineTo(12, -104); ctx.quadraticCurveTo(28, -70, 22, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -118, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.arc(0, -126, 15, Math.PI, 0); ctx.fill(); // white hair
  ctx.fillStyle = '#1c1410'; ctx.beginPath(); ctx.arc(-5, -120, 1.8, 0, Math.PI * 2); ctx.arc(5, -120, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f2c9a0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -110); ctx.quadraticCurveTo(0, -106, 6, -110); ctx.stroke(); // beard
  ctx.fillStyle = '#d8a24a'; ctx.fillRect(-12, -104, 24, 6); // collar
  ctx.restore();
}

function drawWren(ctx, x, feetY) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.fillStyle = '#2e6b62';
  ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(-24, -60, -10, -88); ctx.lineTo(10, -88); ctx.quadraticCurveTo(24, -60, 18, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(0, -100, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a18'; ctx.beginPath(); ctx.arc(0, -106, 13, Math.PI, 0); ctx.fill(); // hair
  ctx.fillStyle = '#1c1410'; ctx.beginPath(); ctx.arc(-4, -101, 1.6, 0, Math.PI * 2); ctx.arc(4, -101, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2b544'; ctx.fillRect(-10, -88, 20, 5); // yellow scarf
  ctx.restore();
}

function drawMiso(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(24, -8, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, -16); ctx.lineTo(21, -26); ctx.lineTo(26, -17); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, -17); ctx.lineTo(31, -26); ctx.lineTo(34, -15); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c96a2e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-24, -2); ctx.quadraticCurveTo(-38, -14, -30, -26); ctx.stroke();
  ctx.fillStyle = '#1c1410'; ctx.beginPath(); ctx.arc(27, -10, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawGull(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f7f7f2';
  ctx.beginPath(); ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(16, -6, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.moveTo(22, -7); ctx.lineTo(30, -4); ctx.lineTo(22, -2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1c1410'; ctx.beginPath(); ctx.arc(17, -8, 1.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a97a3'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(-4, 16); ctx.moveTo(4, 8); ctx.lineTo(4, 16); ctx.stroke();
  ctx.restore();
}

// ---- The five rooms ----
function paintLanternRoom(ctx, state, t) {
  const room = ROOMS.lantern;
  const rng = makeRng(hashString('lantern-room'));
  ctx.fillStyle = skyGradient(ctx, room);
  ctx.fillRect(0, 36, VIEW_W, 324);
  paintStars(ctx, rng, 46, 130);
  // Distant sea + fog.
  ctx.fillStyle = '#22384a';
  ctx.fillRect(0, 250, VIEW_W, 86);
  paintFog(ctx, rng, 240, 0.8);
  // Round windows.
  for (const wx of [150, 1130]) {
    ctx.fillStyle = '#0e1626';
    ctx.beginPath(); ctx.arc(wx, 120, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx - 42, 120); ctx.lineTo(wx + 42, 120); ctx.moveTo(wx, 78); ctx.lineTo(wx, 162); ctx.stroke();
    ctx.fillStyle = 'rgba(180,200,230,0.25)';
    ctx.beginPath(); ctx.arc(wx - 12, 108, 20, 0, Math.PI * 2); ctx.fill();
  }
  paintFloor(ctx, room, FLOOR_Y);
  // The Great Lens — the focal point, centre stage.
  const cx = 640, cy = 150;
  const lit = state.lanternLit;
  const turning = state.flags.lensTurning;
  const beamAngle = turning ? (t * 0.25) % (Math.PI * 2) : -0.5;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
    glow.addColorStop(0, 'rgba(255,220,120,0.85)');
    glow.addColorStop(0.4, 'rgba(242,181,68,0.28)');
    glow.addColorStop(1, 'rgba(242,181,68,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 190, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(beamAngle);
    const beam = ctx.createLinearGradient(0, 0, 420, 0);
    beam.addColorStop(0, 'rgba(255,230,150,0.38)');
    beam.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(420, -90); ctx.lineTo(420, 90); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Lens housing + pedestal.
  ctx.fillStyle = '#2c2118'; ctx.fillRect(cx - 26, 226, 52, 110);
  ctx.fillStyle = '#4a3419'; ctx.fillRect(cx - 60, 226, 120, 12);
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(cx - 70, 330, 140, 8);
  // Lens glass: concentric rings.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = lit ? '#ffe9a8' : '#7d8aa0';
  ctx.beginPath(); ctx.arc(0, 0, 76, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = lit ? '#c98a2e' : 'rgba(240,240,255,0.35)'; ctx.lineWidth = 3;
  for (const r of [58, 40, 22]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-76, 0); ctx.lineTo(76, 0); ctx.moveTo(0, -76); ctx.lineTo(0, 76); ctx.stroke();
  if (state.puzzlesSolved && state.puzzlesSolved.includes('mark-the-lens')) {
    ctx.strokeStyle = '#57b8e8'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-10, -58); ctx.lineTo(10, -58); ctx.moveTo(0, -68); ctx.lineTo(0, -48); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-24, -30, 16, 8, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Crank (right), pilot light (left), reservoir (far left), lectern.
  ctx.fillStyle = '#6a5a44';
  ctx.beginPath(); ctx.arc(855, 280, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(855, 280); ctx.lineTo(885, 258); ctx.stroke();
  ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(885, 258, 6, 0, Math.PI * 2); ctx.fill();
  // Pilot candle flame.
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(418, 296, 14, 26);
  ctx.fillStyle = '#f2e3c2'; ctx.fillRect(420, 282, 10, 16);
  if (state.flags.pilotLit) {
    ctx.fillStyle = '#f2b544';
    ctx.beginPath(); ctx.moveTo(425, 262); ctx.quadraticCurveTo(431, 272, 425, 280); ctx.quadraticCurveTo(419, 272, 425, 262); ctx.fill();
  }
  // Reservoir tank.
  ctx.fillStyle = '#7a8a99'; ctx.fillRect(180, 290, 90, 44);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 3; ctx.strokeRect(180, 290, 90, 44);
  if (state.puzzlesSolved && state.puzzlesSolved.includes('fill-the-reservoir')) {
    ctx.fillStyle = '#e8b64c'; ctx.fillRect(184, 306, 82, 24);
  }
  // Lectern with logbook.
  ctx.fillStyle = '#4a3419';
  ctx.beginPath(); ctx.moveTo(110, 250); ctx.lineTo(180, 250); ctx.lineTo(168, 290); ctx.lineTo(122, 290); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2e3c2'; ctx.fillRect(118, 236, 54, 16);
  ctx.strokeStyle = '#7a4a2e'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(124, 242); ctx.lineTo(166, 242); ctx.moveTo(124, 248); ctx.lineTo(160, 248); ctx.stroke();
  drawMara(ctx, 1060, 336, 1.05, {});
}

function paintStairRoom(ctx, state) {
  const room = ROOMS.stairs;
  const rng = makeRng(hashString('stair-room'));
  ctx.fillStyle = skyGradient(ctx, room);
  ctx.fillRect(0, 36, VIEW_W, 324);
  // Stone wall blocks.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
  for (let y = 60; y < 330; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
    for (let x = (y % 68 === 0 ? 0 : 60); x < VIEW_W; x += 120) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.stroke();
    }
  }
  paintFloor(ctx, room, FLOOR_Y);
  // Portraits.
  const keepers = ['#7a4a2e', '#4a5a7a', '#5a7a4a', '#8a6a3a', '#6a4a6a'];
  for (let i = 0; i < 5; i++) {
    const x = 150 + i * 46;
    ctx.fillStyle = keepers[i];
    ctx.fillRect(x, 82, 38, 52);
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3; ctx.strokeRect(x, 82, 38, 52);
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(x + 19, 104, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2118'; ctx.beginPath(); ctx.arc(x + 19, 96, 9, Math.PI, 0); ctx.fill();
  }
  // Winding stair (right side).
  ctx.fillStyle = '#3a2a18';
  for (let i = 0; i < 7; i++) {
    ctx.fillRect(880 + i * 46, 300 - i * 34, 46, 12);
  }
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(880, 300); ctx.lineTo(1200, 74); ctx.stroke();
  // Keeper cabinet — focal point.
  const open = state.puzzlesSolved && state.puzzlesSolved.includes('unlock-cabinet');
  ctx.fillStyle = '#4a3419'; ctx.fillRect(520, 120, 180, 190);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 4; ctx.strokeRect(520, 120, 180, 190);
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(610, 120); ctx.lineTo(610, 310); ctx.stroke();
  if (open) {
    ctx.fillStyle = '#1c1410'; ctx.fillRect(530, 130, 70, 170);
    ctx.fillStyle = '#f2b544'; ctx.beginPath(); ctx.arc(565, 200, 8, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(600, 215, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2e3c2'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('LOCKED', 610, 155);
  }
  ctx.fillStyle = '#c9a86a'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('KEEPER CABINET', 610, 106);
  drawMara(ctx, 1060, 336, 1.0, {});
  void rng;
}

function paintCottageRoom(ctx, state) {
  const room = ROOMS.cottage;
  const rng = makeRng(hashString('cottage-room'));
  ctx.fillStyle = skyGradient(ctx, room);
  ctx.fillRect(0, 36, VIEW_W, 324);
  // Timber beams.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 60, VIEW_W, 12);
  for (const x of [300, 640, 980]) ctx.fillRect(x, 36, 12, 300);
  // Hearth with fire (right).
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(920, 140, 180, 196);
  ctx.fillStyle = '#1c1410'; ctx.fillRect(950, 220, 120, 116);
  const flick = 0.85 + 0.15 * Math.sin((state.elapsed || 0) * 2.4);
  ctx.fillStyle = '#e07840';
  ctx.beginPath(); ctx.moveTo(975, 336); ctx.quadraticCurveTo(960, 290, 985, 262); ctx.quadraticCurveTo(1000, 290, 1020, 262); ctx.quadraticCurveTo(1045, 290, 1030, 336); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(242,181,68,${0.75 * flick})`;
  ctx.beginPath(); ctx.moveTo(990, 336); ctx.quadraticCurveTo(985, 300, 1005, 282); ctx.quadraticCurveTo(1020, 305, 1015, 336); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(940, 330, 140, 8);
  // Mantel + candle.
  ctx.fillStyle = '#4a3419'; ctx.fillRect(910, 128, 200, 14);
  ctx.fillStyle = '#f2e3c2'; ctx.fillRect(940, 108, 8, 20);
  // Desk (left) with drawer.
  ctx.fillStyle = '#4a3419'; ctx.fillRect(130, 240, 200, 96);
  ctx.fillStyle = '#6a4a2e'; ctx.fillRect(130, 240, 200, 12);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 3; ctx.strokeRect(170, 262, 120, 40);
  ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(230, 282, 5, 0, Math.PI * 2); ctx.fill();
  // Pantry (middle-right).
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(700, 130, 130, 170);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 4; ctx.strokeRect(700, 130, 130, 170);
  ctx.fillStyle = '#c9a86a'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('PANTRY', 765, 118);
  // Tea table.
  ctx.fillStyle = '#4a3419'; ctx.beginPath(); ctx.ellipse(650, 320, 60, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(646, 320, 8, 16);
  ctx.fillStyle = '#f2e3c2'; ctx.fillRect(630, 296, 18, 14);
  // Linen chest.
  ctx.fillStyle = '#7a4a6a'; ctx.fillRect(160, 306, 110, 30);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 3; ctx.strokeRect(160, 306, 110, 30);
  paintFloor(ctx, room, FLOOR_Y);
  drawMiso(ctx, 480, 330, 1.0);
  drawMara(ctx, 1150, 336, 1.0, {});
  void rng;
}

function paintBeachRoom(ctx, state) {
  const room = ROOMS.beach;
  const rng = makeRng(hashString('beach-room'));
  ctx.fillStyle = skyGradient(ctx, room);
  ctx.fillRect(0, 36, VIEW_W, 324);
  paintStars(ctx, rng, 30, 90);
  // Moon.
  ctx.fillStyle = '#f7efdc'; ctx.beginPath(); ctx.arc(180, 90, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(247,239,220,0.25)'; ctx.beginPath(); ctx.arc(180, 90, 40, 0, Math.PI * 2); ctx.fill();
  // Sea.
  ctx.fillStyle = '#1f4d4a'; ctx.fillRect(0, 220, VIEW_W, 116);
  ctx.strokeStyle = 'rgba(220,240,235,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 232 + i * 16;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, y + Math.sin(x / 90 + i) * 3);
    ctx.stroke();
  }
  // Sand.
  ctx.fillStyle = '#3d3323'; ctx.fillRect(0, 300, VIEW_W, 60);
  paintFog(ctx, rng, 210, 0.6);
  // Wreck of the Gullwing (right) — focal point.
  ctx.save();
  ctx.translate(950, 250); ctx.rotate(0.12);
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(0, 46, 150, -6); ctx.lineTo(130, -26); ctx.lineTo(-130, -22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#6a4a2e'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-60, -22); ctx.lineTo(40, -120); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, -120); ctx.lineTo(120, -70); ctx.stroke();
  ctx.fillStyle = '#8a97a3'; ctx.beginPath(); ctx.moveTo(40, -120); ctx.lineTo(120, -70); ctx.lineTo(60, -40); ctx.closePath(); ctx.fill();
  ctx.restore();
  // Tide chest.
  ctx.fillStyle = '#6a4a2e'; ctx.fillRect(480, 250, 130, 70);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 4; ctx.strokeRect(480, 250, 130, 70);
  ctx.fillStyle = '#c9a86a'; ctx.fillRect(480, 250, 130, 14);
  if (state.flags.tideChestOpen) {
    ctx.fillStyle = '#1c1410'; ctx.fillRect(490, 262, 110, 50);
  } else {
    ctx.fillStyle = '#e8b64c';
    for (const x of [510, 545, 580]) { ctx.beginPath(); ctx.arc(x, 300, 9, 0, Math.PI * 2); ctx.fill(); }
  }
  // Tidepool.
  ctx.fillStyle = '#2e6b62'; ctx.beginPath(); ctx.ellipse(215, 322, 90, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#57c8b0'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#e07840'; ctx.beginPath(); ctx.arc(190, 318, 6, 0, Math.PI * 2); ctx.arc(240, 326, 5, 0, Math.PI * 2); ctx.fill();
  // Rowboat.
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.moveTo(280, 260); ctx.quadraticCurveTo(330, 292, 400, 258); ctx.lineTo(380, 244); ctx.lineTo(300, 246); ctx.closePath(); ctx.fill();
  drawGull(ctx, 990, 96, 1.0);
  drawWren(ctx, 690, 336, 1.0);
  drawMara(ctx, 1060, 336, 1.0, {});
}

function paintWorkshopRoom(ctx, state) {
  const room = ROOMS.workshop;
  const rng = makeRng(hashString('workshop-room'));
  ctx.fillStyle = skyGradient(ctx, room);
  ctx.fillRect(0, 36, VIEW_W, 324);
  // Pegboard wall.
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  for (let y = 70; y < 320; y += 26) for (let x = 20; x < VIEW_W; x += 26) { ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fill(); }
  // Great Clock — focal point.
  const cx = 580, cy = 170;
  ctx.fillStyle = '#4a3419'; ctx.fillRect(cx - 100, 60, 200, 240);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 5; ctx.strokeRect(cx - 100, 60, 200, 240);
  ctx.fillStyle = '#f7efdc'; ctx.beginPath(); ctx.arc(cx, cy, 72, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#1c1410'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(i), cx + Math.cos(a) * 58, cy + Math.sin(a) * 58 + 5);
  }
  const fixed = state.flags.clockFixed;
  const hourA = fixed ? -1.2 : -0.4;
  const minA = fixed ? 0.9 : 2.6;
  ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 34, cy + Math.sin(hourA) * 34); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * 52, cy + Math.sin(minA) * 52); ctx.stroke();
  ctx.fillStyle = '#b0492f'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a86a'; ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(fixed ? 'TICKING AGAIN' : 'STOPPED AT 4:13', cx, 316);
  // Workbench (left), lit by a hanging lamp.
  ctx.fillStyle = '#7a5a34'; ctx.fillRect(140, 280, 210, 56);
  ctx.fillStyle = '#a87c44'; ctx.fillRect(140, 280, 210, 10);
  ctx.fillStyle = '#e8b64c'; ctx.beginPath(); ctx.arc(200, 268, 12, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(200, 268, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(245, 60); ctx.lineTo(245, 92); ctx.stroke();
  ctx.fillStyle = '#f2b544';
  ctx.beginPath(); ctx.moveTo(232, 92); ctx.lineTo(258, 92); ctx.lineTo(250, 108); ctx.lineTo(240, 108); ctx.closePath(); ctx.fill();
  const lampGlow = ctx.createRadialGradient(245, 100, 4, 245, 100, 90);
  lampGlow.addColorStop(0, 'rgba(242,181,68,0.30)');
  lampGlow.addColorStop(1, 'rgba(242,181,68,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath(); ctx.arc(245, 100, 90, 0, Math.PI * 2); ctx.fill();
  // Shelf (right).
  ctx.fillStyle = '#4a3419'; ctx.fillRect(850, 120, 160, 10);
  ctx.fillRect(850, 180, 160, 10);
  ctx.fillStyle = '#7a8a99'; ctx.fillRect(870, 92, 26, 28);
  ctx.fillStyle = '#b0492f'; ctx.fillRect(910, 96, 22, 24);
  ctx.fillStyle = '#f2e3c2'; ctx.fillRect(950, 92, 10, 28); // spare wick
  // Tool drawer.
  ctx.fillStyle = '#5a3a22'; ctx.fillRect(360, 290, 110, 46);
  ctx.strokeStyle = '#2c2118'; ctx.lineWidth = 3; ctx.strokeRect(360, 290, 110, 46);
  paintFloor(ctx, room, FLOOR_Y);
  drawBram(ctx, 1185, 336);
  drawMara(ctx, 1010, 336, 0.92, {});
  void rng;
}

// Paint the current room. `t` is a fixed display time for poses (seconds).
export function paintRoom(ctx, state, t) {
  ctx.save();
  ctx.clearRect(0, 0, VIEW_W, 480);
  switch (state.room) {
    case 'lantern': paintLanternRoom(ctx, state, t); break;
    case 'stairs': paintStairRoom(ctx, state); break;
    case 'cottage': paintCottageRoom(ctx, state); break;
    case 'beach': paintBeachRoom(ctx, state); break;
    case 'workshop': paintWorkshopRoom(ctx, state); break;
    default: paintLanternRoom(ctx, state, t);
  }
  ctx.restore();
}

export { FLOOR_Y };
