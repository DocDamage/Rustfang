// Mister Till's ticket booth, and Mister Till. He waves, he claps, and he leans out for a better look at bad ideas.
import { Group, Mesh } from 'three';
import { damp } from '../../core/maths.js';
import { createMachineMaterial } from '../machine-material.js';
import { buildPieces } from '../shapes.js';
import { BOOTH, BOOTH_COLORS } from './booth-model.js';
import { TILL } from './till-model.js';

const TALL = 1.32; // everything in the lot is made for large customers, and so is he

export function createBooth(skins, { x, z, yaw }) {
  const material = createMachineMaterial(skins.map);
  const mesh = (pieces) => {
    const made = new Mesh(buildPieces(pieces.flat(4), BOOTH_COLORS, skins.layerOf), material);
    Object.assign(made, { castShadow: true, receiveShadow: true });
    return made;
  };
  const root = new Group();
  root.position.set(x, 0, z);
  root.rotation.y = yaw;
  const body = new Group();
  const head = new Group();
  const jaw = mesh(TILL.jaw);
  const arms = [new Group(), new Group()];
  const hands = [new Group(), new Group()];
  head.add(mesh(TILL.head), jaw);
  arms.forEach((arm, i) => {
    arm.add(mesh(TILL.upper), hands[i]);
    hands[i].add(mesh(TILL.lower));
    hands[i].position.set(0, -0.34, 0);
    arm.position.set(i ? -0.31 : 0.31, 0.52, 0.02);
  });
  body.add(mesh(TILL.body), head, ...arms);
  head.position.set(0, 0.66, 0.03);
  body.position.set(0, 1.42, 0.2);
  body.scale.setScalar(TALL);
  root.add(mesh(BOOTH), body);
  let talking = 0;
  let mood = 'nod';
  const now = { lean: 0, nod: 0, tilt: 0, upL: 0, upR: 0, bendL: -1.35, bendR: -1.35, out: 0.12 };
  const goal = { ...now };

  function pose(time) {
    const beat = Math.sin(time * 7);
    const breath = Math.sin(time * 1.4);
    Object.assign(goal, { lean: 0.04 + breath * 0.012, nod: 0.05 + breath * 0.02, tilt: Math.sin(time * 0.6) * 0.07,
      upL: -0.75, upR: -0.75, bendL: -1.05, bendR: -1.05, out: 0.16 });
    if (talking <= 0) return;
    goal.nod = 0.05 + beat * 0.09;
    goal.tilt = Math.sin(time * 2.3) * 0.14;
    if (mood === 'clap') {
      const apart = Math.max(0, Math.sin(time * 15));
      Object.assign(goal, { upL: -1.15, upR: -1.15, bendL: -0.8, bendR: -0.8, out: -0.28 + apart * 0.34, lean: 0.1 });
    } else if (mood === 'wave') {
      Object.assign(goal, { upR: -2.75, bendR: -0.35 + beat * 0.5, lean: 0.12 });
    } else {
      Object.assign(goal, { lean: 0.24, upL: -1.0, bendL: -1.5 + beat * 0.14 });
    }
  }

  return {
    root,
    /** `how` is nod, clap or wave. */
    speak(seconds, how = 'nod') {
      talking = seconds;
      mood = how;
    },
    update(dt) {
      const time = performance.now() / 1000;
      talking -= dt;
      pose(time);
      const k = damp(mood === 'clap' && talking > 0 ? 40 : 9, dt);
      for (const key in goal) now[key] += (goal[key] - now[key]) * k;
      body.rotation.x = now.lean;
      head.rotation.set(now.nod, Math.sin(time * 0.37) * 0.22, now.tilt);
      jaw.position.y = talking > 0 ? -Math.abs(Math.sin(time * 11) + Math.sin(time * 17.3)) * 0.022 : 0;
      arms[0].rotation.set(now.upL, 0, now.out);
      arms[1].rotation.set(now.upR, 0, -now.out);
      hands[0].rotation.x = now.bendL;
      hands[1].rotation.x = now.bendR;
    },
  };
}
