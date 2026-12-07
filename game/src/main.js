// Boot and the one loop: input is polled every frame, the world advances in fixed 1/60 s steps,
// and the renderer paints what is there. Clicks resolve to walk-then-act; hotspots are hit-tested
// in screen space against the room's table.
import { FIELD, ROOMS, WALK_SPEED, CLICK_RADIUS, STEP } from './config.js';
import { createInput, ACTION_EXIT_LEFT, ACTION_EXIT_RIGHT } from './input.js';
import { createWorld, hotspotsFor, interact, stepWorld } from './world.js';
import { createRenderer, ROOM_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;

const canvas = document.getElementById('game');
const world = createWorld();
const renderer = createRenderer(canvas);
const input = createInput(canvas);

let hoverId = null;
let hovered = false;
let pendingAction = null;   // { id, item } to run once the walk completes
let exitCooldown = 0;

function screenPoint(x, y) {
  // inverse of the renderer's letterbox transform
  const rect = canvas.getBoundingClientRect();
  const cx = (x - rect.left) * (canvas.width / rect.width);
  const cy = (y - rect.top) * (canvas.height / rect.height);
  return { x: (cx - renderer.view.x) / renderer.view.scale, y: (cy - renderer.view.y) / renderer.view.scale };
}

function hitHotspot(pt) {
  let best = null;
  let bestD = CLICK_RADIUS;
  for (const h of hotspotsFor(world.room)) {
    const d = Math.hypot(h.x - pt.x, h.y - 14 - pt.y);
    if (d < bestD) { bestD = d; best = h; }
  }
  return best;
}

function walkTo(x, then) {
  world.walkTarget = Math.max(90, Math.min(1190, x));
  pendingAction = then;
}

function say(text, busy) {
  world.message = text;
  world.messageBusy = busy === true;
}

function moveRoom(dir) {
  if (exitCooldown > 0) return;
  exitCooldown = 0.3;
  const order = ROOMS;
  const i = order.indexOf(world.room);
  const next = dir === 'left' ? i - 1 : i + 1;
  if (next < 0 || next >= order.length) return;
  world.room = order[next];
  world.playerX = dir === 'left' ? 1150 : 130;
  world.walkTarget = dir === 'left' ? 980 : 240;
  say(ROOM_TITLE[world.room] + '.');
}

function inventorySlotAt(pt) {
  const slots = Math.max(2, world.inventory.length);
  const slotW = 128;
  const stripX = FIELD.width - 24 - slots * (slotW + 12);
  if (pt.y < 616 || pt.y > 672) return null;
  for (let i = 0; i < slots; i += 1) {
    const x = stripX + i * (slotW + 12);
    if (pt.x >= x && pt.x <= x + slotW) return i;
  }
  return null;
}

function handleClick(pt) {
  // inventory strip first: selecting or deselecting an item
  const slot = inventorySlotAt(pt);
  if (slot !== null && slot < world.inventory.length) {
    const name = world.inventory[slot];
    world.selected = world.selected === name ? null : name;
    say(world.selected ? `${name} in hand.` : 'Hands free.');
    return;
  }
  const exit = pt.x < 70 ? 'left' : pt.x > FIELD.width - 70 ? 'right' : null;
  if (exit) { moveRoom(exit); return; }
  const h = hitHotspot(pt);
  if (h) {
    walkTo(h.x + (h.x > world.playerX ? -70 : 70), { id: h.id, item: world.selected ?? null });
  } else {
    walkTo(pt.x, null);
  }
}

function runPending() {
  if (!pendingAction) return;
  const action = pendingAction;
  pendingAction = null;
  const { events, message } = interact(world, action.id, action.item,
    (name) => { world.inventory.push(name); say(`Taken: ${name}.`, false); },
    (name) => { const i = world.inventory.indexOf(name); if (i >= 0) world.inventory.splice(i, 1); world.selected = null; });
  if (message) say(message, (events & 16) !== 0);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    // hover
    if (input.pointer.inside) {
      const pt = screenPoint(input.pointer.x, input.pointer.y);
      const h = hitHotspot(pt);
      hoverId = h ? h.id : null;
      hovered = h !== null;
    } else {
      hovered = false;
      hoverId = null;
    }

    const exits = input.takeExitAction();
    if (exits & ACTION_EXIT_LEFT) moveRoom('left');
    else if (exits & ACTION_EXIT_RIGHT) moveRoom('right');

    for (const click of input.takeClicks()) handleClick(screenPoint(click.x, click.y));

    while (accumulator >= STEP) {
      stepWorld(world, STEP, WALK_SPEED);
      accumulator -= STEP;
      if (exitCooldown > 0) exitCooldown -= STEP;
      if (world.walkTarget === null && pendingAction) runPending();
    }
    renderer.draw(world, now / 1000, hoverId, hovered);
  }
  say(world.message);
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(shot, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, seed, null, false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  runGame();
}
