// The horn, the roar and the taunt. They change nothing about a fight except how it feels.
import { GESTURES } from '../config/gestures.js';
import { ACT, wasPressed } from './input/actions.js';

export function tickShout(f, cmd, world) {
  if (f.state !== 'ok' || f.tie.kind) return;
  for (const name of ['horn', 'taunt']) {
    if (!wasPressed(cmd, ACT[name]) || world.time - f.marks[name] < GESTURES.again) continue;
    f.marks[name] = world.time;
    world.events.emit(name, f);
  }
}
