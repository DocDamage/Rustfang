// A bot's hands: the same command a player's controller fills, with buttons that can be tapped or held for a while.
import { ACT, clearCommand, createCommand } from '../core/input/actions.js';
import { wrapAngle } from '../core/maths.js';

export const createHands = () => ({ cmd: createCommand(), until: {}, was: 0, taps: 0 });

/** Call before anything else each tick. Buttons whose time is up are let go. */
export function openHands(hands, now) {
  const { cmd, until } = hands;
  const { aimYaw, aimPitch } = cmd;
  clearCommand(cmd);
  cmd.aimYaw = aimYaw;
  cmd.aimPitch = aimPitch;
  hands.taps = 0;
  for (const name of Object.keys(until)) if (until[name] > now) cmd.held |= ACT[name];
}

export const tap = (hands, name) => {
  hands.taps |= ACT[name];
};

/** Keeps a button down for `seconds`. Asking again before it is released makes it last longer. */
export function hold(hands, name, seconds, now) {
  hands.until[name] = now + seconds;
  hands.cmd.held |= ACT[name];
}

/** Call last: works out which buttons were pressed and released this tick. */
export function closeHands(hands) {
  const { cmd } = hands;
  cmd.held |= hands.taps;
  cmd.pressed = (cmd.held & ~hands.was) | hands.taps;
  cmd.released = hands.was & ~cmd.held;
  hands.was = cmd.held & ~hands.taps;
}

/** Points the stick at a heading in the world, whatever way the bot is looking. */
export function push(cmd, yaw, amount = 1) {
  const off = wrapAngle(yaw - cmd.aimYaw);
  cmd.moveY = Math.cos(off) * amount;
  cmd.moveX = -Math.sin(off) * amount;
}
