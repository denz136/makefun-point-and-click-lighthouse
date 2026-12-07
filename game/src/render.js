// Drawing only: world state in, pixels out. Paints the room's backdrop, the actor, hotspot
// highlights on hover, the dialogue bar, the inventory strip and the room name. The 1280x720
// playfield is scaled to fit the window.
import { FIELD, PALETTE as P, FONT, ROOMS } from './config.js';
import { hotspotsFor } from './world.js';
import { drawActor } from './actor.js';
import { paintJetty, paintVillage, paintCliff, paintLampRoom } from './paint.js';

export const ROOM_TITLE = {
  jetty: 'The Jetty',
  village: 'Keeper\'s Village',
  cliff: 'Wire Cliff',
  lamp: 'The Lamp Room',
};

const GROUND_Y = { jetty: 560, village: 600, cliff: 580, lamp: 610 };

const PAINTERS = { jetty: paintJetty, village: paintVillage, cliff: paintCliff, lamp: paintLampRoom };

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function text(value, x, y, size, color, align = 'left', weight = '') {
    ctx.font = `${weight} ${size}px ${FONT}`.trim();
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  }

  function wrap(value, maxWidth, size) {
    ctx.font = `${size}px ${FONT}`;
    const words = value.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const candidate = line === '' ? word : `${line} ${word}`;
      if (ctx.measureText(candidate).width > maxWidth && line !== '') {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }

  function drawHotspotLabel(h, hovered) {
    if (!hovered) return;
    ctx.strokeStyle = 'rgba(255,215,122,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y - 14, 30, 0, Math.PI * 2);
    ctx.stroke();
    text(h.label, h.x, h.y - 56, 18, P.highlight, 'center', 'bold ');
  }

  function draw(w, t, hoverId, hovered) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = P.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    PAINTERS[w.room](ctx, t);
    const ground = GROUND_Y[w.room];
    const facing = w.walkTarget === null ? 1 : Math.sign(w.walkTarget - w.playerX) || 1;

    // hotspot hover rings
    for (const h of hotspotsFor(w.room)) drawHotspotLabel(h, hovered && hoverId === h.id);

    drawActor(ctx, w.playerX, ground, facing, w.steps, w.messageBusy === true);

    // exit arrows
    ctx.fillStyle = 'rgba(238,241,245,0.55)';
    if (w.room !== 'jetty') {
      ctx.beginPath(); ctx.moveTo(34, 360); ctx.lineTo(58, 344); ctx.lineTo(58, 376); ctx.closePath(); ctx.fill();
    }
    if (w.room !== 'lamp') {
      ctx.beginPath(); ctx.moveTo(1246, 360); ctx.lineTo(1222, 344); ctx.lineTo(1222, 376); ctx.closePath(); ctx.fill();
    }

    // room title
    ctx.font = `bold 26px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(20,26,38,0.6)';
    ctx.fillRect(24, 20, ctx.measureText(ROOM_TITLE[w.room]).width + 28, 40);
    text(ROOM_TITLE[w.room], 38, 47, 24, P.text, 'left', 'bold ');

    // dialogue bar
    if (w.message) {
      const lines = wrap(w.message, 1050, 21);
      const boxH = 34 + lines.length * 27;
      ctx.fillStyle = 'rgba(20,26,38,0.88)';
      ctx.fillRect(70, 720 - boxH - 132, 1140, boxH);
      ctx.strokeStyle = P.panelEdge;
      ctx.lineWidth = 2;
      ctx.strokeRect(70, 720 - boxH - 132, 1140, boxH);
      ctx.textAlign = 'left';
      ctx.font = `21px ${FONT}`;
      ctx.fillStyle = P.text;
      for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], 92, 720 - boxH - 132 + 32 + i * 27);
    }

    // inventory strip: two slots visible minimum, up to four
    const slots = Math.max(2, w.inventory.length);
    const slotW = 128, slotH = 56;
    const stripX = 1280 - 24 - slots * (slotW + 12);
    ctx.fillStyle = 'rgba(20,26,38,0.82)';
    ctx.fillRect(stripX - 12, 606, slots * (slotW + 12) + 16, slotH + 22);
    ctx.strokeStyle = P.panelEdge;
    ctx.strokeRect(stripX - 12, 606, slots * (slotW + 12) + 16, slotH + 22);
    for (let i = 0; i < slots; i += 1) {
      const x = stripX + i * (slotW + 12);
      ctx.strokeStyle = w.selected === w.inventory[i] ? P.highlight : P.panelEdge;
      ctx.lineWidth = w.selected === w.inventory[i] ? 3 : 1.5;
      ctx.strokeRect(x, 616, slotW, slotH);
      if (w.inventory[i]) {
        drawItemIcon(ctx, w.inventory[i], x + slotW / 2, 644);
        ctx.font = `13px ${FONT}`;
        ctx.fillStyle = P.muted;
        ctx.textAlign = 'center';
        ctx.fillText(w.inventory[i], x + slotW / 2, 652);
      }
    }

    // lamp-lit ending vignette
    if (w.lampLit) {
      const a = Math.min(0.55, w.endTimer * 0.2);
      ctx.fillStyle = `rgba(255,215,122,${a})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      if (w.endText) {
        const lines = wrap(w.endText, 900, 26);
        const boxH = 60 + lines.length * 36;
        ctx.fillStyle = 'rgba(12,15,22,0.92)';
        ctx.fillRect((1280 - 960) / 2, (720 - boxH) / 2, 960, boxH);
        ctx.strokeStyle = P.highlight;
        ctx.lineWidth = 2;
        ctx.strokeRect((1280 - 960) / 2, (720 - boxH) / 2, 960, boxH);
        ctx.textAlign = 'center';
        ctx.font = `26px ${FONT}`;
        ctx.fillStyle = P.text;
        for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], 640, (720 - boxH) / 2 + 52 + i * 36);
        text('THE LIGHT BURNS  —  thanks for playing', 640, (720 - boxH) / 2 + boxH - 18, 20, P.highlight, 'center', 'bold ');
      }
    }
  }

  function drawItemIcon(ctx2, name, cx, cy) {
    ctx2.save();
    ctx2.translate(cx, cy);
    if (name === 'Tin of Oil') {
      ctx2.fillStyle = '#8a8f9c';
      ctx2.fillRect(-14, -16, 28, 32);
      ctx2.fillStyle = '#5c626e';
      ctx2.fillRect(-14, -16, 28, 6);
      ctx2.fillStyle = '#c9a13a';
      ctx2.fillRect(-8, -2, 16, 12);
    } else if (name === 'Torn Letter') {
      ctx2.fillStyle = '#e8e3d5';
      ctx2.beginPath();
      ctx2.moveTo(-16, -12); ctx2.lineTo(16, -8); ctx2.lineTo(14, 12); ctx2.lineTo(-14, 14);
      ctx2.closePath(); ctx2.fill();
      ctx2.strokeStyle = '#7a7568'; ctx2.lineWidth = 1;
      ctx2.beginPath(); ctx2.moveTo(-10, -2); ctx2.lineTo(10, 0); ctx2.moveTo(-9, 6); ctx2.lineTo(9, 8); ctx2.stroke();
    } else if (name === 'Spool Wire') {
      ctx2.strokeStyle = '#8a8f9c';
      ctx2.lineWidth = 4;
      ctx2.beginPath(); ctx2.arc(0, 0, 14, 0, Math.PI * 2); ctx2.stroke();
      ctx2.beginPath(); ctx2.arc(0, 0, 7, 0, Math.PI * 2); ctx2.stroke();
    }
    ctx2.restore();
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
