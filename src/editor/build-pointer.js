// The mouse in the arena editor: pick and drag pieces, slide the view, turn it and zoom.
import { BUILD } from '../config/build.js';

/**
 * `act` receives press(x, y, again), drag(x, y), drop(), slide(dx, dy), turn(dx, dy), zoom(steps) and hover(x, y).
 * Points run from -1 to 1 across the screen; distances are pixels. `press` returns true when it took hold of something.
 */
export function createBuildPointer(canvas, act) {
  let on = false;
  let mode = '';
  let lastX = 0;
  let lastY = 0;
  let travelled = 0;

  const place = (e, use) => {
    const box = canvas.getBoundingClientRect();
    return use(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!on) return;
    canvas.setPointerCapture(e.pointerId);
    lastX = e.clientX;
    lastY = e.clientY;
    travelled = 0;
    if (e.button !== 0) mode = 'turn';
    else mode = place(e, (x, y) => act.press(x, y, e.shiftKey)) ? 'drag' : 'slide';
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!on) return;
    place(e, act.hover);
    if (!mode) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    travelled += Math.abs(dx) + Math.abs(dy);
    if (travelled < BUILD.dragStart) return;
    if (mode === 'drag') place(e, act.drag);
    else act[mode](dx, dy);
  });
  const end = () => {
    if (mode === 'drag') act.drop();
    mode = '';
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('wheel', (e) => {
    if (on) act.zoom(Math.sign(e.deltaY));
  }, { passive: true });

  return {
    use(next) {
      on = next;
      mode = '';
    },
  };
}
