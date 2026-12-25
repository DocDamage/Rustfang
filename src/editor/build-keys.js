// Keyboard and controller in the arena editor. The mouse has its own file.
import { BUILD } from '../config/build.js';
import { PAD } from '../core/input/bindings.js';

const KEY_ACTIONS = {
  KeyQ: 'turnLeft', KeyE: 'turnRight', KeyR: 'raise', KeyF: 'lower', KeyC: 'copy', KeyX: 'remove', Delete: 'remove',
  Backspace: 'remove', KeyG: 'grid', KeyT: 'test', Enter: 'test', Escape: 'back',
};
const PAD_ACTIONS = {
  [PAD.A]: 'grab', [PAD.B]: 'back', [PAD.X]: 'copy', [PAD.Y]: 'remove', [PAD.LB]: 'turnLeft', [PAD.RB]: 'turnRight',
  [PAD.VIEW]: 'nextKind', [PAD.L3]: 'undo', [PAD.R3]: 'redo', [PAD.MENU]: 'menu',
};

export const KEY_HINTS = [['Move', 'Drag'], ['Turn', 'Q E'], ['Raise / lower', 'R F'], ['Copy', 'C'], ['Delete', 'X'],
  ['Look round', 'Right-drag'], ['Zoom', 'Wheel'], ['Slide view', 'WASD'], ['Undo', 'Ctrl Z'], ['Snap', 'G']];
export const PAD_HINTS = [['Pick up / put down', PAD.A], ['Next piece', PAD.VIEW], ['Turn', PAD.LB, PAD.RB],
  ['Copy', PAD.X], ['Delete', PAD.Y], ['Change sizes', 'D-pad'], ['Undo', PAD.L3], ['Menu', PAD.MENU]];

/** Calls `act[name]()` for each fresh press and moves the camera with whatever is held. */
export function readBuildKeys(input, camera, act, dt) {
  const { pad, keys } = input;
  const ctrl = keys.down.has('ControlLeft') || keys.down.has('ControlRight') || keys.down.has('MetaLeft');
  for (const code of keys.fresh) {
    if (ctrl) {
      if (code === 'KeyZ') act[keys.down.has('ShiftLeft') ? 'redo' : 'undo']();
      else if (code === 'KeyY') act.redo();
      else if (code === 'KeyS') act.save();
    } else if (KEY_ACTIONS[code]) act[KEY_ACTIONS[code]]();
  }
  const fresh = pad.buttons & ~pad.previous;
  for (const button of Object.keys(PAD_ACTIONS)) if (fresh & (1 << button)) act[PAD_ACTIONS[button]]();

  const down = (code) => (keys.down.has(code) && !ctrl ? 1 : 0);
  const pace = BUILD.slide * camera.now.distance * dt;
  const right = down('KeyD') - down('KeyA') + pad.left.x;
  const ahead = down('KeyW') - down('KeyS') + pad.left.y;
  if (right || ahead) camera.slide(right * pace, ahead * pace);
  if (pad.right.x || pad.right.y) {
    camera.turn(-pad.right.x * BUILD.turnPad * dt, pad.right.y * BUILD.turnPad * 0.6 * dt);
  }
  const zoom = pad.values[PAD.LT] - pad.values[PAD.RT];
  if (zoom) camera.zoom(BUILD.zoomPad ** (zoom * dt * 2));
}
