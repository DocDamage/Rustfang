// The ball of a team match. In the rules it leaves the moment a button is pressed. Here it stays in the hands, or on
// its way to the bat, until the move lets go of it, and makes that up in the air: it lands exactly when they say.
import { Quaternion, Vector3 } from 'three';
import { clamp01, damp, lerp } from '../../core/maths.js';
import { BALLS } from '../../sports/balls.js';
import { dropGear, gear } from '../../sports/gear.js';
import { at } from '../../stages/sports/grounds.js';
import { shadow } from './gear.js';

const G = 9.81, FAR = 9, Z = new Vector3(0, 0, 1), Y = new Vector3(0, 1, 0);

export function createMatchBall(root, m) {
  const mesh = gear(m.kind), shade = shadow(root, 0.173), spec = BALLS[m.kind], { radius } = spec;
  const drawn = new Vector3(), spot = new Vector3(), off = new Vector3(), v = new Vector3(), old = new Vector3(),
    way = new Vector3();
  const lie = new Quaternion(), roll = new Quaternion(), held = new Quaternion();
  let source = '', fresh = true, loose = null, hop = 0, fall = 0, trips = 0, turned = 0;
  root.add(mesh);

  const ball = {
    drawn, trip: null, landed: null,
    /** What the players see: where the ball is on the field. */
    at: { x: m.ball.x, y: m.ball.y, z: m.ball.z },
    /** Is there a new flight? `trip` tells how it is shown: `lead` seconds with `by`, in their `hand` or on its way. */
    watch() {
      const f = m.flight, { trip } = ball;
      ball.launched = false;
      ball.landed = null;
      if (f === (trip?.f ?? null)) return;
      ball.landed = trip;
      ball.trip = null;
      if (!f) return;
      const { age, from } = f, vz = f.vz + G * age;
      ball.trip = { f, vz, high: f.y0 - vz * age + G * age * age / 2, lead: 0, by: null, hand: false, n: ++trips,
        start: drawn.clone(), last: null, push: null, from, before: trip };
      ball.launched = true;
    },
    /** How long until this flight is over. */
    left: (lag) => (ball.trip ? ball.trip.f.time - ball.trip.f.age + lag : Infinity),
    update(s, lag, dt, camera) {
      const { trip } = ball, { holder } = s;
      old.copy(drawn);
      if (s.restart) fresh = true; // everybody has just been put in their places, and so is the ball
      let from = 'rest';
      if (trip) from = flying(trip, Math.max(0, trip.f.age - lag));
      else if (holder) from = kept(holder, dt);
      else if (s.dead) from = rolling(s, dt);
      else resting(dt);
      if (!s.dead || trip || holder) loose = null;
      if (from !== source) {
        off.copy(drawn).sub(spot);
        if (fresh || off.length() > FAR) off.set(0, 0, 0);
        source = from;
      }
      off.multiplyScalar(1 - damp(off.length() > 2 ? 8 : 13, dt));
      drawn.copy(spot).add(off);
      if (dt > 0 && !fresh) v.lerp(old.subVectors(drawn, old).divideScalar(dt), damp(30, dt));
      lies(from, dt);
      mesh.position.copy(drawn);
      mesh.quaternion.copy(lie);
      // Keep a distant ball legible without changing what it collides with.
      const far = drawn.distanceTo(camera.position);
      mesh.scale.setScalar(Math.max(radius, Math.min(0.21, far * 0.008)) / radius);
      shade.position.set(drawn.x, floorAt() + 0.035, drawn.z);
      fresh = false;
    },
    dispose() {
      dropGear(mesh);
    },
  };

  const world = (x, y, high) => {
    const [X, W] = at(m.site, x, y + (m.bags ? m.site.plate ?? 0 : 0));
    return spot.set(X, high, W);
  };
  const local = () => {
    const c = Math.cos(m.site.yaw), n = Math.sin(m.site.yaw), x = drawn.x - m.site.x, z = drawn.z - m.site.z;
    return { x: x * c - z * n, y: x * n + z * c - (m.bags ? m.site.plate ?? 0 : 0) };
  };
  const floorAt = () => {
    const { x, y } = local(), base = m.ground(x, y);
    Object.assign(ball.at, { x, y, z: drawn.y - base });
    return base;
  };
  const path = ({ f, high, vz }, t) => world(f.from.x + f.vx * t, f.from.y + f.vy * t, high + vz * t - G * t * t / 2);

  drawn.copy(world(m.ball.x, m.ball.y, m.ground(m.ball.x, m.ball.y) + m.ball.z));

  function flying(trip, age) {
    const { f, lead, by } = trip;
    if (age < lead) {
      if (!trip.hand) {
        by.contact(way);
        // A ball that lies still for a kick is there long before the foot.
        spot.lerpVectors(trip.start, way, clamp01(age / (lead * (trip.early ?? 1))));
      } else if (by.actor.seen || !trip.last) by.holds(spot, held);
      else spot.copy(trip.last);
      (trip.last ??= new Vector3()).copy(spot);
      return trip.hand ? 'with' + trip.n : 'trip' + trip.n;
    }
    const u = clamp01((age - lead) / Math.max(0.01, f.time - lead));
    if (!trip.push) {
      way.copy(trip.last ?? trip.start);
      trip.push = path(trip, 0).clone().sub(way).negate();
      if (trip.push.length() > FAR) trip.push.set(0, 0, 0);
    }
    path(trip, u * f.time).addScaledVector(trip.push, (1 - u) ** 2);
    return 'trip' + trip.n;
  }

  function kept(man, dt) {
    if (m.kind !== 'soccer' || man.keeper) {
      man.holds(spot, held);
      return (man.actor.seen ? 'with ' : 'with hands ') + man.index; // his hands close on it a moment later
    }
    // Pushed ahead of the feet and caught up with again.
    man.beat += (man.speed * dt) / 3.1;
    const run = clamp01(man.speed / 5), push = 0.5 - 0.5 * Math.cos(man.beat * Math.PI * 2);
    man.rig.root.localToWorld(spot.set(0.07 * Math.sin(man.beat * Math.PI), radius, 0.36 + run * (0.1 + 0.62 * push)));
    return 'feet ' + man.index;
  }

  /** It lies where the rules have it, once it has stopped bouncing. */
  function resting(dt) {
    if (source !== 'rest') {
      hop = Math.max(0, ball.at.z - radius);
      fall = hop > 0.15 ? 0 : Math.min(6, Math.abs(v.y)) * spec.bounce;
    }
    fall -= G * dt;
    hop += fall * dt;
    if (hop < 0) {
      hop = 0;
      fall = fall < -0.7 ? -fall * spec.bounce : 0;
    }
    world(m.ball.x, m.ball.y, m.ground(m.ball.x, m.ball.y) + radius + hop);
  }

  /** Nobody has it and nobody wants it: it bounces and rolls on until the next play. */
  function rolling(s, dt) {
    if (!loose) {
      loose = { p: drawn.clone(), v: v.clone() };
      const net = m.kind === 'basketball' ? 0.06 : m.kind === 'soccer' ? 0.2 : /net/i.test(m.note) ? 0.12 : 0.75;
      loose.v.x *= net;
      loose.v.z *= net;
      if (m.kind === 'basketball') loose.v.y = Math.max(-3, loose.v.y * 0.4);
    }
    const { p, v: speed } = loose, ground = p.y - ball.at.z;
    speed.y -= G * dt;
    p.addScaledVector(speed, dt);
    if (p.y < ground + radius) {
      p.y = ground + radius;
      speed.y = speed.y < -0.8 ? -speed.y * spec.bounce : 0;
      const slow = 1 - damp(speed.y ? 5 : 1.4, dt * (speed.y ? 4 : 1));
      speed.x *= slow;
      speed.z *= slow;
    }
    spot.copy(p);
    return 'loose';
  }

  function lies(from, dt) {
    if (from.startsWith('with')) return void lie.copy(held);
    const speed = v.length();
    turned = (turned + dt * 26) % (Math.PI * 2);
    if (spec.long && speed > 4) {
      lie.setFromUnitVectors(Z, way.copy(v).divideScalar(speed));
      lie.multiply(roll.setFromAxisAngle(Z, turned));
    } else if (speed > 0.2 && dt > 0) {
      way.crossVectors(Y, v);
      if (way.lengthSq() > 1e-6) {
        lie.premultiply(roll.setFromAxisAngle(way.normalize(), Math.min(0.5, (speed * dt) / (radius * lerp(1, 4,
          clamp01(ball.at.z))))));
      }
    }
  }
  return ball;
}
