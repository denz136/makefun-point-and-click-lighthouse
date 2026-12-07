// Painted background scenes: each room's backdrop drawn with canvas primitives, one function per
// room. Deterministic, allocation-light; every shape is placed by hand so the islands read as one
// place. The player character and props are drawn by actor.js on top of these.
import { PALETTE as P } from './config.js';

function sky(ctx, storm) {
  const g = ctx.createLinearGradient(0, 0, 0, 500);
  g.addColorStop(0, P.skyTop);
  g.addColorStop(1, storm ? '#3d4a63' : P.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 520);
  // storm clouds
  ctx.fillStyle = storm ? 'rgba(20,26,38,0.85)' : 'rgba(56,66,88,0.6)';
  for (const [x, y, w, h] of storm
    ? [[60, 60, 420, 70], [380, 110, 520, 90], [820, 50, 380, 80], [1040, 150, 300, 70], [200, 170, 360, 60]]
    : [[140, 80, 380, 60], [760, 110, 420, 70], [980, 60, 260, 50]]) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sea(ctx, horizon, stormy) {
  const g = ctx.createLinearGradient(0, horizon, 0, 720);
  g.addColorStop(0, P.seaLight);
  g.addColorStop(1, P.sea);
  ctx.fillStyle = g;
  ctx.fillRect(0, horizon, 1280, 720 - horizon);
  // wave strokes
  ctx.strokeStyle = stormy ? 'rgba(190,205,225,0.35)' : 'rgba(150,175,205,0.3)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row += 1) {
    const y = horizon + 18 + row * 30;
    ctx.beginPath();
    for (let x = -40 + (row % 2) * 30; x < 1320; x += 90) {
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 22, y - 6, x + 46, y);
    }
    ctx.stroke();
  }
}

function rocks(ctx, pts, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

function lighthouseTower(ctx, x, baseY, scale) {
  const h = 300 * scale;
  const wBase = 66 * scale;
  const wTop = 46 * scale;
  ctx.fillStyle = P.lighthouse;
  ctx.beginPath();
  ctx.moveTo(x - wBase / 2, baseY);
  ctx.lineTo(x - wTop / 2, baseY - h);
  ctx.lineTo(x + wTop / 2, baseY - h);
  ctx.lineTo(x + wBase / 2, baseY);
  ctx.closePath();
  ctx.fill();
  // red stripes
  ctx.save();
  ctx.clip();
  ctx.fillStyle = P.stripe;
  for (let i = 0; i < 3; i += 1) {
    const yy = baseY - h * (0.25 + i * 0.28);
    ctx.fillRect(x - wBase, yy, wBase * 2, h * 0.12);
  }
  ctx.restore();
  // gallery + lamp room
  const gy = baseY - h;
  ctx.fillStyle = P.rockDark;
  ctx.fillRect(x - wTop / 2 - 10 * scale, gy - 8 * scale, wTop + 20 * scale, 8 * scale);
  ctx.fillStyle = '#2a3140';
  ctx.fillRect(x - wTop / 2 + 4 * scale, gy - 52 * scale, wTop - 8 * scale, 44 * scale);
  ctx.fillStyle = P.lamp;
  ctx.fillRect(x - wTop / 2 + 12 * scale, gy - 46 * scale, wTop - 24 * scale, 32 * scale);
  // dome
  ctx.fillStyle = P.stripe;
  ctx.beginPath();
  ctx.moveTo(x - wTop / 2 - 6 * scale, gy - 52 * scale);
  ctx.quadraticCurveTo(x, gy - 92 * scale, x + wTop / 2 + 6 * scale, gy - 52 * scale);
  ctx.closePath();
  ctx.fill();
  // door
  ctx.fillStyle = P.door;
  ctx.fillRect(x - 15 * scale, baseY - 46 * scale, 30 * scale, 46 * scale);
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(x - 15 * scale, baseY - 46 * scale, 30 * scale, 6 * scale);
}

function rain(ctx, drops) {
  ctx.strokeStyle = 'rgba(200,215,235,0.30)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < drops.length; i += 2) {
    const x = drops[i], y = drops[i + 1];
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 14);
  }
  ctx.stroke();
}

export function paintJetty(ctx, t) {
  sky(ctx, true);
  sea(ctx, 300, true);
  // island mass
  rocks(ctx, [[0, 720], [0, 470], [180, 430], [420, 455], [680, 430], [900, 465], [1100, 440], [1280, 480], [1280, 720]], P.rock);
  rocks(ctx, [[0, 720], [0, 520], [220, 500], [520, 520], [860, 505], [1280, 530], [1280, 720]], P.rockDark);
  lighthouseTower(ctx, 1000, 445, 0.9);
  // jetty planks
  ctx.fillStyle = P.wood;
  ctx.fillRect(240, 500, 380, 16);
  ctx.fillStyle = P.woodDark;
  for (let i = 0; i < 12; i += 1) ctx.fillRect(250 + i * 30, 500, 6, 16 + (i % 3) * 2);
  // posts
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(260, 470, 10, 60);
  ctx.fillRect(560, 472, 10, 58);
  // boat
  ctx.fillStyle = P.woodDark;
  ctx.beginPath();
  ctx.moveTo(90, 520);
  ctx.quadraticCurveTo(160, 556, 250, 520);
  ctx.lineTo(240, 508);
  ctx.lineTo(100, 508);
  ctx.closePath();
  ctx.fill();
  // grass tufts
  ctx.strokeStyle = P.grass;
  ctx.lineWidth = 3;
  for (let i = 0; i < 22; i += 1) {
    const x = 620 + i * 28, y = 470 + (i % 4) * 12;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 4, y - 12, x + 2, y - 20); ctx.stroke();
  }
  rain(ctx, precomputedRain(t));
}

export function paintVillage(ctx, t) {
  sky(ctx, false);
  sea(ctx, 340, false);
  rocks(ctx, [[0, 720], [0, 460], [300, 430], [700, 450], [1000, 430], [1280, 470], [1280, 720]], P.rock);
  rocks(ctx, [[0, 720], [0, 520], [400, 505], [900, 515], [1280, 525], [1280, 720]], P.rockDark);
  // cottages
  cottage(ctx, 180, 470, 1);
  cottage(ctx, 520, 452, 1.25);
  cottage(ctx, 860, 468, 0.9);
  // well in the square
  ctx.fillStyle = P.rockDark;
  ctx.beginPath(); ctx.ellipse(660, 560, 46, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = P.wood;
  ctx.fillRect(630, 512, 8, 44);
  ctx.fillRect(682, 512, 8, 44);
  ctx.fillStyle = P.stripe;
  ctx.beginPath(); ctx.moveTo(618, 512); ctx.lineTo(660, 486); ctx.lineTo(702, 512); ctx.closePath(); ctx.fill();
  // path
  ctx.fillStyle = '#4a4f5e';
  ctx.beginPath(); ctx.moveTo(560, 720); ctx.quadraticCurveTo(640, 620, 660, 566); ctx.quadraticCurveTo(700, 620, 800, 720); ctx.closePath(); ctx.fill();
  rain(ctx, precomputedRain(t));
}

function cottage(ctx, x, y, s) {
  const w = 150 * s, h = 90 * s;
  ctx.fillStyle = '#6b7280';
  ctx.fillRect(x, y - h, w, h);
  ctx.fillStyle = P.stripe;
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - h);
  ctx.lineTo(x + w / 2, y - h - 46 * s);
  ctx.lineTo(x + w + 12 * s, y - h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.lamp;
  ctx.fillRect(x + w * 0.2, y - h * 0.62, 24 * s, 26 * s);
  ctx.fillStyle = P.door;
  ctx.fillRect(x + w * 0.62, y - 52 * s, 30 * s, 52 * s);
}

export function paintCliff(ctx, t) {
  sky(ctx, true);
  sea(ctx, 320, true);
  rocks(ctx, [[0, 720], [0, 440], [260, 410], [540, 440], [820, 400], [1080, 445], [1280, 420], [1280, 720]], P.rock);
  // sheer cliff face
  rocks(ctx, [[640, 720], [660, 470], [700, 430], [760, 445], [800, 500], [820, 720]], P.rockDark);
  // crashed cable-car cabin hanging from a wire
  ctx.strokeStyle = '#555c6b';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(700, 430); ctx.quadraticCurveTo(900, 360, 1180, 410); ctx.stroke();
  ctx.fillStyle = P.stripe;
  ctx.fillRect(960, 402, 64, 44);
  ctx.fillStyle = '#7a2620';
  ctx.fillRect(960, 440, 64, 8);
  // wrecked wire spool
  ctx.fillStyle = P.wood;
  ctx.fillRect(300, 520, 90, 26);
  ctx.fillStyle = P.woodDark;
  ctx.beginPath(); ctx.arc(345, 512, 26, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = '#8a8f9c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(345, 512, 18, 0, Math.PI * 2); ctx.stroke();
  // warning sign
  ctx.fillStyle = P.woodDark;
  ctx.fillRect(560, 500, 8, 56);
  ctx.fillStyle = P.lamp;
  ctx.fillRect(528, 470, 72, 34);
  ctx.fillStyle = '#3a2c1e';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('DANGER', 536, 493);
  rain(ctx, precomputedRain(t));
}

export function paintLampRoom(ctx, t) {
  // interior: the lamp room at the top of the tower
  ctx.fillStyle = '#1a1f2c';
  ctx.fillRect(0, 0, 1280, 720);
  // window panes showing storm outside
  ctx.fillStyle = '#243048';
  ctx.fillRect(90, 90, 440, 340);
  ctx.fillStyle = '#2c3a52';
  ctx.fillRect(750, 90, 440, 340);
  ctx.fillStyle = P.lamp;
  ctx.globalAlpha = 0.5;
  for (const [x, y] of [[160, 160], [220, 250], [850, 200], [980, 140], [1080, 300]]) {
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#0d1119';
  ctx.lineWidth = 10;
  for (const x of [90, 310, 530, 750, 970, 1190]) {
    ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, 430); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(90, 90); ctx.lineTo(1190, 90); ctx.moveTo(90, 430); ctx.lineTo(1190, 430); ctx.stroke();
  // floor
  ctx.fillStyle = '#31394a';
  ctx.fillRect(0, 430, 1280, 290);
  ctx.strokeStyle = '#242b39';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath(); ctx.moveTo(80 * i, 430); ctx.lineTo(40 * i - 120, 720); ctx.stroke();
  }
  // the great lens
  ctx.fillStyle = '#2a3140';
  ctx.fillRect(520, 260, 240, 200);
  ctx.fillStyle = P.lamp;
  ctx.beginPath(); ctx.arc(640, 330, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,215,122,0.25)';
  ctx.beginPath(); ctx.arc(640, 330, 96, 0, Math.PI * 2); ctx.fill();
  // lens brass frame
  ctx.strokeStyle = '#b08a3e';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(640, 330, 66, 0, Math.PI * 2); ctx.stroke();
  // oil drum + crank
  ctx.fillStyle = P.stripe;
  ctx.fillRect(180, 350, 90, 120);
  ctx.fillStyle = '#8a2020';
  ctx.fillRect(180, 350, 90, 14);
  ctx.fillStyle = '#b08a3e';
  ctx.beginPath(); ctx.arc(960, 480, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b5424';
  ctx.fillRect(950, 400, 12, 60);
  ctx.fillRect(930, 396, 52, 10);
}

// deterministic rain: a fixed pattern scrolled by time, same every run for the same t step
function precomputedRain(t) {
  const drops = [];
  for (let i = 0; i < 60; i += 1) {
    const seedX = (i * 127) % 1280;
    const seedY = (i * 211 + Math.floor(t * 240) * (7 + (i % 5))) % 760;
    drops.push(seedX, seedY);
  }
  return drops;
}
