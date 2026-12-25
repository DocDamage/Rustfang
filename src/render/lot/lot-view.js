// The back lot on screen: whatever there is to drive at, everything round it, and Mister Till in his booth.
import { LOT } from '../../config/lot.js';
import { createArenaView } from '../arena/arena-view.js';
import { createBooth } from './booth.js';
import { createTurntable } from './turntable.js';
import { drawSurround } from './surround.js';

export function createLotView(place, skins, world) {
  const view = createArenaView(place, skins, world, drawSurround);
  const booth = createBooth(skins, LOT.booth);
  const table = createTurntable(skins, LOT.stand);
  view.root.add(booth.root, table.root);
  return {
    ...view,
    /** Mister Till has something to say, and moves as he says it. */
    speak: booth.speak,
    turn: table.turn,
    update(eye, points, dt, now, ridden) {
      view.update(eye, points, dt, now, ridden);
      booth.update(dt, now);
    },
  };
}
