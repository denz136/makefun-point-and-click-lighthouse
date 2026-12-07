// The screenshot scenes behind ?shot=start|play|end. Each one sets the real world into the
// named situation — jetty arrival, mid-game with a puzzle half-solved and a dialogue showing,
// and the lit ending — then paints twice and sets window.__shotReady for a screenshot.
import { createWorld } from './world.js';

export function stageShot(name, world) {
  // start: the jetty, storm, opening message
  if (name !== 'play' && name !== 'end') {
    world.message = 'The mail boat is gone. The lamp is dark. Somewhere below, the reef is patient.';
    return 'jetty';
  }
  if (name === 'play') {
    world.room = 'lamp';
    world.playerX = 700;
    world.inventory = ['Torn Letter'];
    world.wireBridged = true;
    world.message = 'Oil in, flame up, crank turning. The lens catches the light and throws it to the horizon.';
    world.messageBusy = true;
    return 'lamp';
  }
  // end
  world.room = 'lamp';
  world.playerX = 640;
  world.inventory = [];
  world.lampLit = true;
  world.endTimer = 2;
  world.endText = 'The lens drinks the oil, the wick takes the flame, and the crank turns true. Outside, the great light sweeps the sea — once, twice — and far out, a small boat answers with its own lamp. The mail boat saw. The keeper would have liked that.';
  return 'lamp';
}
