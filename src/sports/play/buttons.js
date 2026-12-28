// What a player's buttons mean in a ball game. The same five do everything, and the game says what each is for now.
import { ACT } from '../../core/input/actions.js';

export const BUTTONS = {
  act: ACT.gun | ACT.heavy, assist: ACT.light | ACT.fire, flair: ACT.transform, leap: ACT.jump, guard: ACT.shield,
  extra: ACT.grab, show: ACT.taunt,
};
/** Which action's key to draw for each of them. */
export const ICONS = { act: 'gun', assist: 'light', flair: 'transform', leap: 'jump', guard: 'shield', extra: 'grab',
  show: 'taunt', run: 'dash', move: 'move' };

export const createPad = () => ({ on: true, x: 0, z: 0, push: 0, run: false, down: {}, held: {}, up: {}, since: {} });

/** `forward` is 1 when up on the stick runs away from the camera toward -Z. */
export function readPad(pad, cmd, now, forward = 1) {
  pad.x = cmd.moveX * forward;
  pad.z = -cmd.moveY * forward;
  pad.push = Math.min(1, Math.hypot(pad.x, pad.z));
  pad.run = Boolean(cmd.held & (ACT.dash | ACT.boost));
  for (const [name, bits] of Object.entries(BUTTONS)) {
    pad.down[name] = Boolean(cmd.pressed & bits);
    pad.up[name] = Boolean(cmd.released & bits) && !(cmd.held & bits);
    pad.held[name] = Boolean(cmd.held & bits);
    if (pad.down[name]) pad.since[name] = now;
  }
  return pad;
}
export const heldFor = (pad, name, now) => (pad.held[name] ? now - (pad.since[name] ?? now) : 0);
