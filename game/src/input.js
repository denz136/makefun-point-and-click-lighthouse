// Keyboard and pointer input mapped onto game verbs: click = walk or use, click a hotspot while
// an item is selected = use item on it, Escape or I = clear the selection, arrow keys = room exits.
export const ACTION_NONE = 0;
export const ACTION_EXIT_LEFT = 1;
export const ACTION_EXIT_RIGHT = 2;

export function createInput(canvas) {
  const clicks = [];
  let exitAction = ACTION_NONE;
  let pointer = { x: -100, y: -100, inside: false };

  canvas.addEventListener('pointermove', (e) => {
    pointer = { x: e.offsetX, y: e.offsetY, inside: true };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', (e) => {
    clicks.push({ x: e.offsetX, y: e.offsetY });
    if (clicks.length > 8) clicks.shift();
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') exitAction |= ACTION_EXIT_LEFT;
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') exitAction |= ACTION_EXIT_RIGHT;
    else return;
    event.preventDefault();
  });

  return {
    /** The clicks since the last call, oldest first, in canvas (untransformed) coordinates. */
    takeClicks() {
      const taken = clicks.splice(0, clicks.length);
      return taken;
    },
    takeExitAction() {
      const a = exitAction;
      exitAction = ACTION_NONE;
      return a;
    },
    pointer,
  };
}
