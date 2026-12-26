// Small lives of their own: wheels that roll, bars that steer, cloth and chains that swing, brushes that spin.
//   axle 'front' or 'rear' with `radius`: rolls with the road; front wheels steer too
//   tracked: an axle that carries a track instead, and so neither rolls nor steers itself
//   rolls: a drum or a road wheel on a track unit, of this radius
//   crawl [x, y, z, pitch]: track pads that slide this way and start again after `pitch` metres
//   turret: turns with the turret; 'gun' tips up and down with it as well (see rig/turret.js)
//   recoils: slides back this far when the gun goes off
//   steers: turns with the front wheel
//   sway: swings from its own origin on the robot, and with `loose` on the vehicle too
//   gapes: opens this far, in radians, as a mouth does
//   wiggle [how far, how fast, how late]: dances from side to side
//   whirl [axis, turns per second]: spins, faster at speed and when attacking
import { Euler, Matrix4, Vector3 } from 'three';
import { CAR } from '../core/fighter.js';
import { clamp, damp } from '../core/maths.js';
import { gapeOf } from './rig/gape.js';
import { createTurret } from './rig/turret.js';

const euler = new Euler(0, 0, 0, 'YXZ');
const turn = new Matrix4();
const AXES = { x: new Vector3(1, 0, 0), y: new Vector3(0, 1, 0), z: new Vector3(0, 0, 1) };

/** Tracks run under a vehicle, and under a robot that is sliding along on them instead of walking. */
const onTracks = (f) => f.form === CAR || Boolean(f.attack.move?.tracks);

/** `turret` is where a turret turns, for whoever has one. */
export function createHabits(own, turret) {
  const aim = turret && createTurret(turret);
  let parts = own;
  let run = 0;
  let time = 0;
  let spun = 0;
  let swing = 0;
  let swingSpeed = 0;
  let lastRise = 0;
  let open = 0;

  return {
    /** From now on there are these parts. */
    follow(next) { parts = next; },
    /** Moves the loose parts on. `s` is this frame's motion. */
    update(s, f, dt, now, world) {
      time += dt;
      if (onTracks(f)) run += s.forward * dt;
      aim?.update(f, world, dt);
      const busy = f.super.on ? 4.5 : f.attack.move || f.car.boosting ? 2.6 : 0;
      open += (gapeOf(f, now) - open) * damp(22, dt);
      spun += dt * (0.5 + Math.min(1.5, s.speed / 14) + busy) * Math.PI * 2;
      // Cloth trails behind the body and lifts when it drops.
      const lift = clamp(-f.body.vy * 0.03, -0.3, 1.1);
      const goal = clamp(s.forward * 0.045 + lift, -0.5, 1.3);
      swingSpeed += ((goal - swing) * 70 - swingSpeed * 9 + (lift - lastRise) * 6) * Math.min(dt, 0.033);
      lastRise = lift;
      swing += swingSpeed * dt;
      swing += (goal - swing) * damp(0.5, dt);
    },
    /** Where a part sits on the vehicle right now. */
    onCar(out, i, frame, home, car, still, replaced) {
      const part = parts[i];
      out.copy(frame);
      if (part.turret) aim.turn(out, part.turret === 'gun');
      out.multiply(home);
      if (part.hovers && !still && !replaced) return out.multiply(turn.makeRotationY(spun * part.side));
      if (part.flap) {
        out.multiply(turn.makeRotationZ(part.side * (0.04 * Math.sin(time * 8) + 0.22 * Math.abs(car.steer))));
      }
      if (!part.axle && !part.steers) return out;
      const roll = part.axle && !still ? car.rolled / (part.radius ?? 0.45) : 0;
      euler.set(roll, (part.axle === 'front' && !part.tracked) || part.steers ? car.steer : 0, 0);
      return out.multiply(turn.makeRotationFromEuler(euler));
    },
    /** Track pads and the wheels among them, once they are on their unit. `pitch` is after how far it repeats. */
    crawl(out, { crawl: [x, y, z, pitch] }, far = run) {
      const along = ((far % pitch) + pitch) % pitch;
      out.multiply(turn.makeTranslation(x * along, y * along, z * along));
    },
    /** Adds loose movement on top; `t` is 0 on the vehicle and 1 on the robot. */
    move(out, i, t) {
      const part = parts[i];
      if (part.sway) {
        const flutter = Math.sin(time * (5 + (i % 3)) + i * 1.7) * 0.05 * (1 + Math.abs(swing) * 3);
        out.multiply(turn.makeRotationX((swing + flutter) * part.sway * (part.loose ? 1 : t)));
      }
      if (part.rolls) out.multiply(turn.makeRotationX(run / part.rolls));
      if (part.recoils) out.multiply(turn.makeTranslation(0, 0, -part.recoils * aim.kick));
      if (part.gapes) out.multiply(turn.makeRotationX(open * part.gapes));
      if (part.wiggle) {
        const [far, fast, late] = part.wiggle;
        const beat = time * fast - late;
        out.multiply(turn.makeRotationFromEuler(euler.set(Math.sin(beat * 2) * far * 0.3, Math.sin(beat * 0.5) * 0.5,
          Math.sin(beat) * far)));
      }
      if (part.whirl) out.multiply(turn.makeRotationAxis(AXES[part.whirl[0]], spun * part.whirl[1]));
    },
  };
}
