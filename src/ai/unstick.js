// Notices a bot that is trying to move and not getting anywhere, and shakes it loose well within two seconds.
import { BOTS } from '../config/bots.js';
import { CAR } from '../core/fighter.js';
import { ACT } from '../core/input/actions.js';
import { yawOf } from '../core/maths.js';
import { push, tap } from './hands.js';
import { forget } from './route.js';
import { shun } from './shun.js';

const ESCAPE = 0.36; // seconds each attempt lasts

export const createSnag = () => ({ x: 0, y: 0, z: 0, since: 0, until: 0, tries: 0, yaw: 0,
  pace: { x: 0, y: 0, z: 0, since: 0 } }); // the middle of whatever it keeps walking up and down

function trying(cmd) {
  return cmd.throttle > 0.3 || cmd.brake > 0.3 || Math.hypot(cmd.moveX, cmd.moveY) > 0.4;
}

function begin(brain, world) {
  const { snag, f, hands } = brain;
  snag.until = world.time + ESCAPE;
  snag.since = world.time;
  snag.pace.since = world.time;
  snag.tries += 1;
  snag.yaw = f.yaw + Math.PI + world.rng.range(-1, 1);
  forget(brain.route);
  if (f.swing.kind) tap(hands, 'jump'); // lets go
  else if (snag.tries >= 2) {
    // On a ramp, walk back down instead of flipping repeatedly into the lip.
    const b = f.body;
    const slope = b.grounded && Math.hypot(b.slopeX, b.slopeZ) > 0.15;
    if (!slope || f.form === CAR) tap(hands, 'transform');
    brain.flipAfter = world.time + 0.6;
    if (slope) snag.yaw = yawOf(-b.slopeX, -b.slopeZ);
    else snag.yaw = snag.tries > 2 ? world.rng.range(-Math.PI, Math.PI) : yawOf(-b.x, -b.z);
  }
  if (snag.tries > 2 && brain.errand) shun(brain, world);
}

/** Up and down on the same few metres is stuck as well, unless there is somebody there to fight. */
function pacing(brain, world, busy) {
  const { f: { body: b }, snag: { pace }, target: t } = brain;
  const foe = t && Math.hypot(t.body.x - b.x, t.body.y - b.y, t.body.z - b.z) < BOTS.brawl + 3;
  if (busy || foe || !trying(brain.hands.cmd) || Math.hypot(b.x - pace.x, b.y - pace.y, b.z - pace.z) > BOTS.pace) {
    Object.assign(pace, { x: b.x, y: b.y, z: b.z, since: world.time });
  }
  return world.time - pace.since > BOTS.pacing;
}

/** Runs after everything else has had its say. Returns true while it is in charge. */
export function unstick(brain, world) {
  const { snag, f, hands } = brain;
  const { cmd } = hands;
  const b = f.body;
  // Let a signature finish steering. Keep the clock running so a charge into a wall can back out immediately.
  if (f.sign.on) {
    snag.until = 0;
    return false;
  }
  if (world.time < snag.until) {
    if (f.form === CAR) {
      cmd.throttle = 0;
      cmd.brake = 1;
      cmd.moveX = brain.side;
    } else {
      cmd.aimYaw = snag.yaw;
      push(cmd, snag.yaw, 1);
      if (snag.until - world.time < 0.28 && (b.grounded || f.climb.active)) tap(hands, 'jump');
    }
    cmd.held &= ~(ACT.boost | ACT.handbrake);
    return true;
  }
  const moved = Math.hypot(b.x - snag.x, b.y - snag.y, b.z - snag.z);
  const busy = f.state !== 'ok' || f.attack.move || f.super.on || f.hitstop > 0;
  if (pacing(brain, world, busy)) {
    begin(brain, world);
    return true;
  }
  if (moved > 2.2 || busy || !trying(cmd)) {
    if (moved > 6) snag.tries = 0;
    if (moved > 2.2 || busy) Object.assign(snag, { x: b.x, y: b.y, z: b.z });
    snag.since = world.time;
    return false;
  }
  const patience = snag.tries ? BOTS.stillStuck : brain.exit.room ? BOTS.shutIn : BOTS.stuck;
  if (world.time - snag.since < patience) return false;
  begin(brain, world);
  return true;
}
