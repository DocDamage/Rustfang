// Draws the people: in the street, on board, on the chain, and on their way to somebody.
import { Color, Euler, Group, Matrix4, Quaternion, Vector3 } from 'three';
import { MEAT } from '../../config/crowd.js';
import { FOLK } from '../../config/folk.js';
import { MARK } from '../../config/ink.js';
import { onChain } from '../../crowd/meat/flail.js';
import { clamp01, lerp, lerpAngle } from '../../core/maths.js';
import { createMachineMaterial } from '../machine-material.js';
import { actCharge, actDown, actFlail, actWalk, actWork } from './acting.js';
import { createFigures } from './figure.js';
import { actFight, actMob } from './fights/index.js';
import { createFolk } from './folk.js';
import { phaseOf } from './gait.js';
import { BATTER, SEATS } from './passengers.js';
import { createPose } from './pose.js';

const SEEN = 130; // metres from the camera
const FLAT = Math.PI / 2;
const LAID = { roundtrip: 1 }; // flat on their backs, whichever way it is going
const FLYING = { body: 1, sling: 1, snack: 1, tyre: 1,
  roundtrip: 1, skydiver: 1, spitfire: 1, nonstop: 1, conscript: 1 }; // the rest arrive in a box
const ROLL = 15; // how fast a tyre turns, and whoever is in it
const LOOK = { mark: MARK.props, lift: 0.8, line: 0.8 }; // how the ink treats them
const LEAP = 2; // metres in one go: somebody else's place rather than a step
const batter = new Color(BATTER);

/** With `half` they are painted at half the size, for phones. */
export function createCrowdView(scene, world, skins, half = false) {
  const root = new Group();
  scene.add(root);
  const material = createMachineMaterial(skins.map);
  const plain = createFigures(root, material, skins); // until the others have been fetched
  const folk = createFolk(root, world.cast.map((who) => FOLK[who]), BATTER, LOOK, { material, skins }, half);
  let figures = plain;
  const pose = createPose();
  const frame = new Matrix4();
  const local = new Matrix4();
  const spot = new Vector3();
  const quat = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const one = new Vector3(1, 1, 1);
  const at = { x: 0, y: 0, z: 0, yaw: 0 };
  const paths = []; // how everybody is getting along: where they were, which way they faced and which foot is next
  let last = 0;

  const flail = (now, id, amount = 1) => actFlail(pose, now + id * 2.3, amount);

  /** Follows somebody's feet. Returns how fast they are going and how far round their stride is. */
  function follow(p, x, z, dt) {
    const path = paths[p.id] ??= { x, z, yaw: p.yaw, beat: p.id * 1.7, speed: 0 };
    const ahead = (x - path.x) * Math.sin(p.yaw) + (z - path.z) * Math.cos(p.yaw);
    if (Math.abs(ahead) > LEAP) Object.assign(path, { yaw: p.yaw, speed: 0 });
    else if (dt > 0) {
      path.speed = lerp(path.speed, ahead / dt, Math.min(1, dt * 9));
      path.beat += phaseOf(ahead, Math.abs(path.speed));
    }
    path.yaw = lerpAngle(path.yaw, p.yaw, Math.min(1, dt * 12));
    return Object.assign(path, { x, z });
  }

  function onFoot(p, x, y, z, now, dt) {
    const path = follow(p, x, z, dt);
    if (p.prey && p.squared >= 0) actMob(pose, p, now);
    else if (p.prey) actCharge(pose, path.beat, Math.abs(path.speed), now + p.id);
    else if (p.foe && p.squared >= 0) actFight(pose, p, now);
    else if (p.work) actWork(pose, p.who, now - p.since);
    else actWalk(pose, p.who, path.beat, Math.abs(path.speed), now + p.id * 3.1, p.state === 'flee');
    const [s, c] = [Math.sin(path.yaw), Math.cos(path.yaw)];
    const { ahead, aside, rise, turn, pitch, roll } = pose;
    figures.at(p.id, x + s * ahead + c * aside, y + rise, z + c * ahead - s * aside, path.yaw + turn, pitch, roll,
      pose);
  }

  function inTheStreet(p, alpha, now, dt) {
    const [x, y, z] = [lerp(p.px, p.x, alpha), lerp(p.py, p.y, alpha), lerp(p.pz, p.z, alpha)];
    if (p.state === 'fly') {
      const since = now - p.at;
      flail(now, p.id);
      figures.at(p.id, x, y, z, p.yaw, since * p.spin, since * p.spin * 0.3, pose);
    } else if (p.state === 'down') {
      actDown(pose);
      const gone = clamp01(p.wait * 1.4); // sinks out of sight at the end
      figures.at(p.id, x, y - 0.74 - (1 - gone) * 0.5, z, p.yaw, p.id % 2 ? FLAT : -FLAT, 0, pose);
    } else onFoot(p, x, y, z, now, dt);
  }

  function onBoard(view, now) {
    const { fighter: f } = view;
    const { cargo, whirl } = f.meat;
    if (whirl > 0) {
      cargo.forEach((id, i) => {
        const { x, y, z, yaw } = onChain(f, i, cargo.length, at);
        flail(now, id);
        figures.at(id, x, y - 0.9, z, yaw, FLAT, now * 5 + i, pose, null, 1.15);
      });
      return;
    }
    if (f.flip.p > 0.5) return; // folded away inside
    view.frameOf('', frame);
    const fried = f.def.id === 'greasetrap';
    cargo.forEach((id, i) => {
      const seat = SEATS[f.def.id][i];
      if (!seat) return;
      flail(now * 0.7, id, 0.5);
      const shake = Math.sin(now * 13 + i * 2) * 0.05;
      local.compose(spot.set(seat.x, seat.y + shake * 0.6, seat.z), quat.setFromEuler(euler.set(seat.pitch + shake,
        seat.yaw, seat.roll + shake)), one).premultiply(frame);
      figures.on(id, local, pose, fried ? batter : null, seat.scale);
    });
  }

  function inFlight(s, alpha, now) {
    const [x, y, z] = [lerp(s.px, s.x, alpha), lerp(s.py, s.y, alpha), lerp(s.pz, s.z, alpha)];
    flail(now, s.look);
    const fried = s.kind === 'snack';
    // Head first, except for the ones going round and round.
    const pitch = LAID[s.kind] ? FLAT : fried ? s.age * 7 : s.kind === 'tyre' ? s.age * ROLL
      : s.kind === 'sling' ? s.age * 16
      : FLAT - Math.atan2(s.vy, Math.hypot(s.vx, s.vz));
    figures.at(s.look, x, y - 0.9, z, LAID[s.kind] ? s.yaw : Math.atan2(s.vx, s.vz), pitch,
      s.kind === 'body' ? s.age * 9 : 0, pose,
      fried ? batter : null, fried ? 1.45 : 1.25);
  }

  return {
    root, folk,
    /** `eye` is where the camera is. */
    update(alpha, now, views, eye) {
      const people = world.crowd?.people ?? [];
      const dt = Math.min(0.1, Math.max(0, now - last));
      last = now;
      if (people.length || world.flyers.some((s) => s.life > 0) || views.some((v) => v.fighter.meat.cargo.length)) {
        folk.prepare();
      }
      figures = folk.ready ? folk : plain;
      for (const all of [plain, folk]) all.begin(eye, now);
      for (const p of people) {
        if (p.state === 'gone' || Math.abs(p.x - eye.x) > SEEN || Math.abs(p.z - eye.z) > SEEN) continue;
        inTheStreet(p, alpha, now, dt);
      }
      for (const view of views) if (view.fighter.alive && MEAT[view.fighter.def.id]) onBoard(view, now);
      for (const s of world.flyers) if (s.life > 0 && FLYING[s.kind]) inFlight(s, alpha, now);
      for (const all of [plain, folk]) all.end();
    },
  };
}
