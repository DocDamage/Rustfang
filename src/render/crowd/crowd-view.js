// Draws the people: in the street, on board, on the chain, and on their way to somebody.
import { Color, Euler, Group, Matrix4, Quaternion, Vector3 } from 'three';
import { MEAT } from '../../config/crowd.js';
import { onChain } from '../../crowd/meat/flail.js';
import { clamp01, lerp, lerpAngle } from '../../core/maths.js';
import { createMachineMaterial } from '../machine-material.js';
import { createFigures, createPose } from './figure.js';
import { BATTER, SEATS } from './passengers.js';

const SEEN = 130; // metres from the camera
const FLAT = Math.PI / 2;
const LAID = { roundtrip: 1 }; // flat on their backs, whichever way it is going
const FLYING = { body: 1, sling: 1, snack: 1, tyre: 1,
  roundtrip: 1, skydiver: 1, spitfire: 1, nonstop: 1, conscript: 1 }; // the rest arrive in a box
const ROLL = 15; // how fast a tyre turns, and whoever is in it
const batter = new Color(BATTER);

export function createCrowdView(scene, world, skins) {
  const root = new Group();
  scene.add(root);
  const figures = createFigures(root, createMachineMaterial(skins.map), skins);
  const pose = createPose();
  const frame = new Matrix4();
  const local = new Matrix4();
  const spot = new Vector3();
  const quat = new Quaternion();
  const euler = new Euler(0, 0, 0, 'YXZ');
  const one = new Vector3(1, 1, 1);
  const at = { x: 0, y: 0, z: 0, yaw: 0 };
  const yaws = [];

  /** Arms and legs all over the place. */
  function flail(now, id, amount = 1) {
    const beat = now * 17 + id * 2.3;
    Object.assign(pose, { armL: 2.2 + Math.sin(beat) * 0.9 * amount, armR: 2.2 + Math.cos(beat * 1.1) * 0.9 * amount,
      legL: Math.sin(beat * 0.9) * 0.9 * amount, legR: Math.cos(beat) * 0.9 * amount, out: 0.6, apart: 0.25,
      lean: 0, nod: -0.3 });
  }

  /** One step for every 1.5 metres or so, longer when running. */
  function stride(p, now) {
    const fast = clamp01((p.speed - 2) / 3);
    const beat = now * lerp(6.2, 14, fast) + p.id * 1.7;
    const wide = clamp01(p.speed / 1.2) * lerp(0.5, 1, fast);
    const swing = Math.sin(beat) * wide;
    Object.assign(pose, { legL: swing, legR: -swing, out: 0.08 + fast * 0.35, apart: 0, lean: fast * 0.24,
      nod: -fast * 0.2, armL: fast > 0.3 ? 2.6 + Math.sin(beat * 1.3) * 0.4 : -swing * 0.8,
      armR: fast > 0.3 ? 2.6 - Math.sin(beat * 1.3) * 0.4 : swing * 0.8 });
    return Math.abs(Math.cos(beat)) * lerp(0.03, 0.1, fast);
  }

  function inTheStreet(p, alpha, now) {
    const [x, y, z] = [lerp(p.px, p.x, alpha), lerp(p.py, p.y, alpha), lerp(p.pz, p.z, alpha)];
    if (p.state === 'fly') {
      const since = now - p.at;
      flail(now, p.id);
      figures.at(p.id, x, y, z, p.yaw, since * p.spin, since * p.spin * 0.3, pose);
    } else if (p.state === 'down') {
      Object.assign(pose, { armL: 2.4, armR: 0.5, legL: 0.3, legR: -0.2, out: 0.7, apart: 0.3, lean: 0, nod: 0.2 });
      const gone = clamp01(p.wait * 1.4); // sinks out of sight at the end
      figures.at(p.id, x, y - 0.74 - (1 - gone) * 0.5, z, p.yaw, p.id % 2 ? FLAT : -FLAT, 0, pose);
    } else {
      yaws[p.id] = lerpAngle(yaws[p.id] ?? p.yaw, p.yaw, 0.2);
      figures.at(p.id, x, y + stride(p, now), z, yaws[p.id], 0, 0, pose);
    }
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
    root,
    /** `eye` is where the camera is. */
    update(alpha, now, views, eye) {
      figures.begin();
      const people = world.crowd?.people ?? [];
      for (const p of people) {
        if (p.state === 'gone' || Math.abs(p.x - eye.x) > SEEN || Math.abs(p.z - eye.z) > SEEN) continue;
        inTheStreet(p, alpha, now);
      }
      for (const view of views) if (view.fighter.alive && MEAT[view.fighter.def.id]) onBoard(view, now);
      for (const s of world.flyers) if (s.life > 0 && FLYING[s.kind]) inFlight(s, alpha, now);
      figures.end();
    },
  };
}
