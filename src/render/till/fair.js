import { kit, joint, BLACK, IRON, RED, CREAM, GOLD, LAMP, Q, PI } from './foundry.js';
import { face } from './face.js';

export function booth(parent) {
  const k = kit(parent);
  k.box(BLACK, 0, 0, 0, 4.45, 3.65, 1.9);
  for (let i = -4; i <= 4; i++) k.box(i % 2 ? CREAM : RED, i * 0.5, -1.13, 1, 0.5, 1.3, 0.6);
  for (const y of [-1.77, -0.48, 1.46]) k.box(GOLD, 0, y, 1, 4.6, 0.17, 0.95);
  for (const side of [-1, 1]) {
    k.box(GOLD, 2.06 * side, 0.45, 0.99, 0.2, 2.25, 0.3);
    k.drum(GOLD, 2.7 * side, 0.5, 0.6, 0.4, 0.31, 1);
    k.drum(LAMP, 2.7 * side, 0.52, 0.6, 0.42, 0.33, 0.72);
  }
  for (let i = -5; i <= 5; i++) {
    k.ball(i % 2 ? RED : CREAM, 0.43 * i, 1.32, 1.38, 0.252, 0.31, 0.22);
  }
  k.box(CREAM, 0, 1.92, 1, 3.5, 0.85, 0.5);
  const letters = [[7, 2, 2, 2, 2], [7, 2, 2, 2, 7], [7, 4, 4, 4, 7], [5, 5, 6, 5, 5],
    [7, 4, 6, 4, 7], [7, 2, 2, 2, 2], [7, 4, 7, 1, 7]];
  letters.forEach((glyph, i) => glyph.forEach((bits, row) => {
    for (let j = 0; j < 3; j++) {
      if (bits & (4 >> j)) k.box(RED, (i * 4 + j - 13) * 0.115, 2.2 - row * 0.14, 1.27, 0.12, 0.14, 0.06);
    }
  }));
  const clerk = face(k.node, false);
  clerk.scale.setScalar(0.18);
  clerk.position.set(0, 0.4, 0.95);
  for (const d of [-1, 1]) k.ball(CREAM, 0.48 * d, -0.32, 1.4, 0.22);
  return k.bake();
}

function cabin(parent, lit) {
  const k = kit(parent);
  k.rod(IRON, [0, 0, 0], [0, -1.45, 0], 0.12);
  k.drum(RED, 0, -1.46, 0, 0.38, 1.22, 0.6);
  k.drum(lit ? LAMP : 0xb76434, 0, -2.39, 0, 1, 1, 1.32);
  k.drum(RED, 0, -3.28, 0, 1.1, 0.72, 0.5);
  for (const y of [-1.8, -3.04]) k.ring(GOLD, 0, y, 0, 1.04, 0.11, Q);
  for (const i of [-1, 0, 1]) k.box(BLACK, i * 0.97, -2.36, i ? 0.35 : 1, 0.09, 1.32, 0.09);
  for (const i of [-1, 1]) {
    k.ball(BLACK, i * 0.45, -2.43, 0.96, 0.23);
    k.ball(BLACK, i * 0.45, -2.88, 0.95, 0.32, 0.36, 0.18);
  }
  return k.bake();
}

export function wheel(parent) {
  const k = kit(parent);
  const cars = [];
  const r = 14.9;
  for (const z of [0, 1]) {
    k.ring(RED, 0, 0, z, r, 0.27);
    k.ring(GOLD, 0, 0, z, r - 0.72, 0.13);
    k.ring(IRON, 0, 0, z, r * 0.6, 0.14);
    for (let i = 0; i < 24; i++) {
      const a = i * PI / 12;
      k.rod(IRON, [0, 0, z], [r * Math.sin(a), r * Math.cos(a), z], 0.135);
      k.rod(GOLD, [r * Math.sin(a), r * Math.cos(a), z],
        [r * 0.6 * Math.sin(a + 0.26), r * 0.6 * Math.cos(a + 0.26), z], 0.077);
    }
  }
  for (let i = 0; i < 96; i++) {
    const a = i * PI / 48;
    const x = r * Math.sin(a), y = r * Math.cos(a);
    k.ball(LAMP, x, y, 1.18, 0.21);
    if (i % 6 === 0) {
      const car = cabin(k.node, i % 12 === 0);
      car.position.set(x, y, 1.5);
      cars.push(car);
    }
  }
  const node = k.bake();
  return { node, turn(a) {
    node.rotation.z = a;
    for (const car of cars) car.rotation.z = -a;
  } };
}

function glove(k, open) {
  k.drum(GOLD, 0, -7.4, 0, 1.63, 1.74, 0.58);
  k.ball(CREAM, 0, -8.7, 0.4, 1.95, 1.55, 1.13);
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.89;
    const z = open ? 2.85 - Math.abs(x) * 0.46 : 0.88;
    k.rod(CREAM, [x, -9.1, 0], [x, -10.3, z], 0.48, 0.39);
    k.ball(IRON, x, -10.3, z, 0.44);
    k.ball(CREAM, x, -10.5, z + 0.38, 0.44, 0.55, 0.56);
    k.ball(GOLD, x, -10.75, z + 0.81, 0.26);
  }
  k.rod(CREAM, [-1.3, -8.45, 0.4], [-2.4, -9, 2], 0.72, 0.48);
  if (!open) for (let j = 0; j < 9; j++) {
    k.ring(IRON, 0, -10.77 - j * 0.93, 1, 0.59, 0.14, 0, j % 2 ? 1.1 : 0);
  }
}

function arm(parent, d) {
  const pivot = joint(parent, 6.7 * d, 0, 0);
  const k = kit(pivot);
  k.canopy(0, 0.67, 0, 3.48, 0.31, 2.18, 18);
  k.ball(GOLD, 0, 2, 0, 0.43);
  k.ball(BLACK, 0, -1, 0, 2.44);
  for (let j = 0; j < 7; j++) {
    const a = j * PI * 2 / 7;
    k.rod(IRON, [1.7 * Math.sin(a), -1, 1.7 * Math.cos(a)],
      [1.26 * Math.sin(a + 1), -7.43, 1.26 * Math.cos(a + 1)], 0.32);
  }
  for (let i = 0; i < 22; i++) {
    const at = (a) => [2.25 * Math.sin(a * 0.34), -i * 0.28 - 1.34, 2.25 * Math.cos(a * 0.34)];
    const end = at(i + 1);
    end[1] -= 0.28;
    k.rod(i % 2 ? RED : GOLD, at(i), end, 0.24);
  }
  glove(k, d === 1);
  k.bake();
  pivot.rotation.z = d * 0.34;
  return pivot;
}

export function giant(parent) {
  const k = kit(parent);
  k.drum(RED, 0, -2.8, 0, 6.54, 4.5, 6.8);
  k.drum(BLACK, 0, 0.4, 0, 3.8, 6.2, 1.63);
  k.drum(RED, 0, -7, 0, 4.37, 7.15, 3);
  for (const [y, r] of [[-5.68, 4.87], [-8.5, 7.15], [0.55, 6.25]]) k.ring(GOLD, 0, y, 0, r, 0.23, Q);
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8;
    const x = Math.sin(a), z = Math.cos(a);
    k.rod(GOLD, [4.4 * x, -5.6, 4.4 * z], [7.1 * x, -8.46, 7.1 * z], 0.12);
    k.ball(LAMP, 7.15 * x, -8.38, 7.15 * z, 0.23);
    if (i % 2) continue;
    const horse = kit(k.node, 6.42 * x, -7.07, 6.42 * z);
    horse.node.rotation.y = a;
    horse.ball(CREAM, 0, 0, 0, 0.88, 0.38, 0.32, 0.19);
    horse.rod(CREAM, [0.5, 0.03, 0], [0.82, 0.92, 0], 0.35, 0.17);
    horse.ball(CREAM, 1, 0.82, 0, 0.5, 0.2, 0.22, -0.3);
    horse.ball(RED, 0, 0.22, 0, 0.38, 0.27, 0.4);
    for (const d of [-1, 1]) horse.rod(CREAM, [d * 0.48, 0, 0], [d * 1, -0.65, 0], 0.18, 0.09);
    horse.bake();
  }
  booth(k.node).position.set(0, -3.46, 5.96);
  for (const d of [-1, 1]) k.box(RED, d * 1.25, -0.11, 6.11, 2.18, 1.17, 0.92, 0, 0, 0.24 * d);
  k.box(GOLD, 0, 0, 6.29, 0.81, 0.85, 0.95);
  const faces = [face(k.node, false), face(k.node, true)];
  for (const head of faces) {
    head.position.set(0, 3.91, 2.5);
    head.scale.setScalar(1.24);
  }
  const arms = [-1, 1].map((d) => arm(k.node, d));
  return { body: k.bake(), arms, faces };
}

export function leg(parent, d) {
  const k = kit(parent, d * 4, 0, 0);
  k.drum(IRON, 0, 5.6, 0, 2.28, 1.86, 10.6);
  k.canopy(0, 3.21, 0, 2.58, 1.91, 2.65, 16);
  k.box(BLACK, 0, 1, 1.03, 4.7, 2.2, 6.6);
  k.box(GOLD, 0, 0.44, 1.09, 4.84, 0.53, 6.7);
  for (let i = -3; i <= 3; i++) k.box(IRON, i * 0.62, 1.48, 4.37, 0.3, 1, 0.28);
  k.ball(BLACK, 0, 5.83, 1.29, 2.28);
  k.ring(GOLD, 0, 5.83, 3.08, 1.68, 0.29);
  return k.bake();
}
