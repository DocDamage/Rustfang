// One player of a team match as they are drawn. The rules say where they are 60 times a second and when they do
// something; from that come a smooth path, the way they face and the sports move they are in the middle of.
import { Vector3 } from 'three';
import { clamp, damp, lerp, turnToward, wrapAngle, yawOf } from '../../core/maths.js';
import { at } from '../../stages/sports/grounds.js';
import { createActor } from '../../sports/animate.js';
import { clipOf } from '../../sports/book.js';
import { advance, createMan, stop } from '../../sports/play/men.js';
import { AT, sampleClip, SIZE } from '../../sports/pose.js';

const { hypot, sin, cos, abs, PI, exp } = Math, pose = new Float32Array(SIZE);
const TURN = 11, LEAP = 1.2; // a player further than this from where they were has been put there, and did not run

/**
 * `man` is what the moves in src/sports work on, with these for the match:
 *   at, v        where he is drawn on the field and how fast that moves        look    what he faces while he can
 *   off, want    how far that is from where the rules have him, and should be   slide   how fast he goes unturned
 */
export function createAthlete(rig, p, m, index, root) {
  const { driver } = p, f = { def: { id: driver.id }, variant: driver.alt, driver: { height: driver.height ?? 2.1 },
    yaw: 0, body: { x: 0, y: 0, z: 0, vx: 0, vz: 0, grounded: true } };
  const man = createMan(f, index, m.kind), { athlete: a, body } = man, { site } = m;
  const actor = createActor(rig, root), base = { x: p.x, y: p.y }, carry = { x: 0, y: 0 }, motion = { moved: 0 };
  Object.assign(man, { p, rig, actor, team: p.t, slot: p.i, at: { x: p.x, y: p.y }, v: { x: 0, y: 0 }, speed: 0,
    off: { x: 0, y: 0 }, want: null, look: null, slide: 1.2, gazeUntil: 0, glide: null, fresh: true, running: false,
    count: p.count, cue: '', beat: 0, hand: 'R', got: 0, trickAt: 0, mood: null, bat: 0 });

  /** A yaw in the world for a direction on the field. */
  man.yawTo = (x, y) => site.yaw + yawOf(x, y);
  /** How far a point is ahead of him and to his left. */
  man.seen = ({ x, y }) => {
    const turn = f.yaw - site.yaw, dx = x - man.at.x, dy = y - man.at.y;
    return { ahead: dx * sin(turn) + dy * cos(turn), left: dx * cos(turn) - dy * sin(turn) };
  };
  man.clipFor = (name) => clipOf(man.id, name, man.alt);

  /** Follows the rules to `alpha` of the way through their last tick. In a dead ball everybody runs on a little. */
  man.follow = (alpha, now, dt, dead) => {
    const x = lerp(p.px ?? p.x, p.x, alpha), y = lerp(p.py ?? p.y, p.y, alpha), { off } = man;
    if (man.fresh || hypot(x - base.x, y - base.y) > LEAP + 14 * dt) {
      stop(man);
      Object.assign(man, { fresh: true, glide: null, mood: null, gazeUntil: 0, running: false, speed: 0 });
      off.x = off.y = 0;
      carry.x = carry.y = man.v.x = man.v.y = 0;
      f.yaw = man.face = site.yaw + PI / 2 - p.face;
    } else if (dt > 0) {
      const vx = (x - base.x) / dt, vy = (y - base.y) / dt, k = damp(18, dt), { clip, glide } = man;
      const fixed = clip && !clip.upper && !a.free && !a.idle;
      if (!dead) {
        carry.x += (vx - carry.x) * k;
        carry.y += (vy - carry.y) * k;
      } else {
        // A move that carries him somewhere takes over from the run before it.
        const slow = exp(-(fixed ? 16 : 4.2) * dt);
        carry.x *= slow;
        carry.y *= slow;
        off.x += carry.x * dt;
        off.y += carry.y * dt;
        if (fixed && !a.until) {
          sampleClip(clip, man.clock, pose);
          const share = a.rate * dt * Math.max(0, 1 - hypot(carry.x, carry.y) / 9);
          const go = pose[AT.go] * share, slip = pose[AT.slip] * share * (a.lefty ? -1 : 1);
          const turn = f.yaw - site.yaw;
          off.x += sin(turn) * go + cos(turn) * slip;
          off.y += cos(turn) * go - sin(turn) * slip;
        }
      }
      if (glide) {
        const share = Math.min(1, dt / Math.max(dt, glide.by - now));
        off.x += (glide.x - x - off.x) * share;
        off.y += (glide.y - y - off.y) * share;
        if (now >= glide.by) man.glide = null;
      } else if (!dead || man.want) {
        const share = damp(man.want ? 9 : 4, dt), to = man.want ?? { x: 0, y: 0 };
        off.x += (to.x - off.x) * share;
        off.y += (to.y - off.y) * share;
      }
    }
    base.x = x;
    base.y = y;
    const nextX = x + off.x, nextY = y + off.y;
    if (dt > 0 && !man.fresh) {
      man.v.x = (nextX - man.at.x) / dt;
      man.v.y = (nextY - man.at.y) / dt;
    }
    man.at.x = nextX;
    man.at.y = nextY;
    man.speed += (hypot(man.v.x, man.v.y) - man.speed) * (man.fresh ? 1 : damp(16, dt));
    man.pace = dead ? 0 : man.speed;
    // Somebody the rules want elsewhere does not lie about.
    if (man.down && !dead && man.speed > 3 && man.clock > 0.8) stop(man);
  };

  /** Somebody who has just been put where he is starts out where he is wanted. */
  man.arrive = () => {
    if (!man.fresh || !man.want) return;
    Object.assign(man.off, man.want);
    Object.assign(man.at, { x: base.x + man.off.x, y: base.y + man.off.y });
  };
  /** Ends up a little short of a point `after` seconds from now, with whatever he is doing there within reach. */
  man.reach = (point, now, after, short = 0.35, most = 2.6) => {
    const x = point.x - man.at.x, y = point.y - man.at.y, far = hypot(x, y), k = Math.max(0, far - short) / (far || 1);
    if (far < most) man.glide = { x: man.at.x + x * k, y: man.at.y + y * k, by: now + after };
  };
  /** Looks at a point on the field for so many seconds, however fast he runs. */
  man.gaze = ({ x, y }, now, long) => { Object.assign(man, { gazeAt: { x, y }, gazeUntil: now + long }); };

  man.draw = (ground, now, dt) => {
    const { clip, v, at: spot } = man, gazing = now < man.gazeUntil, look = gazing ? man.gazeAt : man.look;
    advance(man, now, dt);
    man.running = man.speed > man.slide + (man.running ? -0.4 : 0.4);
    const fixed = clip && !clip.upper && !a.free && !a.idle;
    if (!fixed || gazing) {
      if (look && (gazing || !man.running)) {
        if (hypot(look.x - spot.x, look.y - spot.y) > 0.3) man.face = man.yawTo(look.x - spot.x, look.y - spot.y);
      } else if (man.speed > 0.6) man.face = man.yawTo(v.x, v.y);
      const rest = abs(wrapAngle(man.face - f.yaw));
      const step = Math.min(rest * damp(TURN * 1.6, dt) * 1.5, TURN * dt);
      f.yaw = man.fresh ? man.face : turnToward(f.yaw, man.face, step);
    }
    const c = cos(site.yaw), s = sin(site.yaw);
    body.vx = c * v.x + s * v.y;
    body.vz = c * v.y - s * v.x;
    a.look = 0;
    if (man.look) {
      const { ahead, left } = man.seen(man.look), side = Math.atan2(left, ahead) * 180 / PI;
      if (abs(side) < 110) a.look = clamp(side, -58, 58);
    }
    const [X, Z] = at(site, spot.x, spot.y + (m.bags ? site.plate ?? 0 : 0));
    Object.assign(motion, { x: X, y: ground, z: Z, yaw: f.yaw });
    actor.update(f, motion, now, man.fresh ? 0 : dt);
    man.fresh = false;
  };

  /** The middle of what he holds, in the world, and how it lies. */
  man.holds = (out, q) => {
    const { root: own } = rig, { sides } = rig.athlete;
    if (actor.seen) {
      own.localToWorld(out.copy(actor.ball.at));
      q.copy(own.quaternion).multiply(actor.ball.q);
    } else own.localToWorld(out.copy(sides[0].palm).add(sides[1].palm).multiplyScalar(0.5));
    return out;
  };
  const spot = new Vector3();
  /** Where the move he is in strikes the ball, from his own feet: `x` to his left, `z` ahead. */
  man.sweet = (name = a.way || a.move) => spot.copy(actor.spotOf(man.clipFor(name), a.lefty, m.kind));
  man.contact = (out) => rig.root.localToWorld(out.copy(man.sweet()));
  man.dispose = () => {
    actor.dispose();
    rig.release();
  };
  return man;
}
