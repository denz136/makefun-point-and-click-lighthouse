// The game's rules and state, no drawing and no browser: rooms, the player, hotspots,
// inventory, dialogue and the puzzle chain. Every interaction goes through interact(),
// so the renderer and input never touch game rules.
export const EVENT_NONE = 0;
export const EVENT_MESSAGE = 1;
export const EVENT_TAKE = 2;
export const EVENT_WIRE = 4;
export const EVENT_OIL = 8;
export const EVENT_LIT = 16;

const HOTSPOTS = [
  { id: 'jetty-boat', room: 'jetty', x: 170, y: 520, label: 'old ferry boat',
    look: 'The supply boat that left me here. The skipper said he would come back for the keeper. He did not say when.' },
  { id: 'jetty-planks', room: 'jetty', x: 430, y: 508, label: 'weathered jetty',
    look: 'Planks older than the keeper. Half of them are holding the other half up.' },
  { id: 'jetty-grass', room: 'jetty', x: 770, y: 472, label: 'wind-bent grass',
    look: 'Everything on this island leans away from the sea.' },
  { id: 'village-well', room: 'village', x: 660, y: 548, label: 'village well',
    look: 'A well, a bucket and a wish. The wish is mine: get the light working before the mail boat finds the reef.',
    useWith: { 'Torn Letter': 'I lower the letter down the well. The dark keeps it. I need my hands for the light, not for mourning.' } },
  { id: 'village-cottage', room: 'village', x: 595, y: 405, label: 'keeper\'s cottage',
    look: 'The keeper\'s cottage. His kettle is still warm, which means he left in a hurry — or was carried off.' },
  { id: 'village-door', room: 'village', x: 612, y: 440, label: 'cottage door',
    look: 'Locked from the inside. Through the window I can see a stove, a chair, and another chair lying on its back.' },
  { id: 'cliff-spool', room: 'cliff', x: 345, y: 505, label: 'wrecked wire spool',
    look: 'The cable winch, torn loose in the storm. Wire still glints on the drum. Enough to lash a broken thing together.',
    take: 'Spool Wire', takeText: 'I take a long coil of the wire. Heavy, but it bends the way I ask.' },
  { id: 'cliff-cabin', room: 'cliff', x: 992, y: 424, label: 'hanging cable-car',
    look: 'A maintenance cabin swinging on the wire above the rocks. One good pull and it falls into the sea. Or it becomes a bridge. Depends on the rope.',
    useWith: { 'Spool Wire': 'WIRE' } },
  { id: 'cliff-sign', room: 'cliff', x: 564, y: 488, label: 'danger sign',
    look: '"DANGER — cliff edge unsafe since the storm." The paint is newer than the warning.' },
  { id: 'lamp-lens', room: 'lamp', x: 640, y: 330, label: 'the great lens',
    look: 'A lens like an eye of brass and glass. Dry as a bone. It needs oil before it will turn, and turning before it can burn.',
    useWith: { 'Tin of Oil': 'OIL' } },
  { id: 'lamp-crank', room: 'lamp', x: 960, y: 470, label: 'rotation crank',
    look: 'The crank that turns the lens. Stiff. Stiff is fixable; seized is not.' },
  { id: 'lamp-drum', room: 'lamp', x: 225, y: 405, label: 'empty oil drum',
    look: 'Empty as a promise. The keeper used the last of it. Whatever oil is left on this island is in my tin.' },
];

const HOTSPOT_INDEX = {};
for (const h of HOTSPOTS) (HOTSPOT_INDEX[h.room] = HOTSPOT_INDEX[h.room] ?? []).push(h);

export function hotspotsFor(room) {
  return HOTSPOT_INDEX[room] ?? [];
}

export function hotspotById(id) {
  for (const h of HOTSPOTS) if (h.id === id) return h;
  return null;
}

export function createWorld() {
  return {
    room: 'jetty',
    playerX: 520,
    walkTarget: null,
    inventory: ['Tin of Oil', 'Torn Letter'],
    oilUsed: false,
    wireBridged: false,
    lampLit: false,
    message: 'The mail boat is gone. The lamp is dark. Somewhere below, the reef is patient.',
    endText: null,
    endTimer: 0,
    steps: 0,
  };
}

export function resetWorld(w) {
  const fresh = createWorld();
  Object.assign(w, fresh);
}

/** Walk one fixed step toward the walk target, if any. */
export function stepWorld(w, dt, speed) {
  w.steps += 1;
  if (w.walkTarget !== null) {
    const d = w.walkTarget - w.playerX;
    const move = speed * dt;
    if (Math.abs(d) <= move) {
      w.playerX = w.walkTarget;
      w.walkTarget = null;
    } else {
      w.playerX += Math.sign(d) * move;
    }
  }
  if (w.lampLit && w.endText !== null) {
    w.endTimer += dt;
  }
}

/** Attempt to use `item` (null = bare hand) on hotspot `id`. Returns {events, message}. */
export function interact(w, id, item, inventoryAdd, takeItem) {
  const h = hotspotById(id);
  if (!h) return { events: 0, message: null };
  if (item === null) {
    if (h.take && !w.inventory.includes(h.take)) {
      inventoryAdd(h.take);
      return { events: EVENT_TAKE, message: h.takeText };
    }
    return { events: 0, message: h.look };
  }
  const outcome = h.useWith?.[item];
  if (!outcome) {
    return { events: 0, message: `The ${item.toLowerCase()} does nothing for the ${h.label}.` };
  }
  if (outcome === 'WIRE') {
    w.wireBridged = true;
    takeItem(item);
    return { events: EVENT_WIRE, message: 'I lash the wire to the cabin and let it swing until it kisses the tower gallery. It holds. From the village side the drop looks like a footbridge now. The halyard and the crank are both within reach.' };
  }
  if (outcome === 'OIL') {
    if (!w.wireBridged) {
      return { events: 0, message: 'I pour the oil into the lens\'s cup, but the crank on this side is beyond reach — the gallery walkway is half gone and I cannot cross. I need a way around to the crank.' };
    }
    w.oilUsed = true;
    w.lampLit = true;
    takeItem(item);
    w.endText = 'The lens drinks the oil, the wick takes the flame, and the crank turns true. Outside, the great light sweeps the sea — once, twice — and far out, a small boat answers with its own lamp. The mail boat saw. The keeper would have liked that. Somewhere above the storm, the sky is starting to pale.';
    return { events: EVENT_OIL | EVENT_LIT, message: 'Oil in, flame up, crank turning. The lens catches the light and throws it to the horizon.' };
  }
  w.used = w.used ?? {};
  w.used[id] = true;
  return { events: 0, message: outcome };
}

/** The door between rooms: exit to the left/right edge, or null. */
export function exitAt(w, screenX) {
  if (screenX < 60) return { dir: 'left' };
  if (screenX > 1220) return { dir: 'right' };
  return null;
}
