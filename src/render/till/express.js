import { kit, joint, BLACK, IRON, RED, CREAM, GOLD, LAMP, FIRE, Q, PI } from './foundry.js';
import { face } from './face.js';
import { booth } from './fair.js';

function driver(parent, d) {
  const k = kit(parent, d * 3.2, 2.78, -1);
  k.node.rotation.y = Q * d;
  k.drum(BLACK, 0, 0, 0, 2.86, 2.86, 0.7, Q);
  k.ring(GOLD, 0, 0, 0.4, 2.7, 0.23);
  k.ring(RED, 0, 0, 0.48, 2.32, 0.16);
  for (let j = 0; j < 14; j++) {
    const a = 2 * PI * j / 14;
    k.rod(GOLD, [0, 0, 0.4], [2.4 * Math.cos(a), 2.4 * Math.sin(a), 0.4], 0.11);
    k.ball(LAMP, 2.74 * Math.cos(a), 2.74 * Math.sin(a), 0.64, 0.13);
  }
  k.drum(RED, 0, 0, 0.7, 0.77, 0.77, 0.4, Q);
  k.ball(GOLD, 0, 0, 0.95, 0.46);
  return k.bake();
}

function claw(parent, d, front) {
  const upper = kit(parent, 2.42 * d, 4, front * 4.62);
  upper.rod(RED, [0, 0, 0], [d * 2.1, -1.37, 2.1], 1.22, 0.96);
  upper.rod(CREAM, [d, 0.45, 0.1], [d * 2.77, -1.02, 2.22], 0.4);
  upper.ball(BLACK, d * 2.1, -1.37, 2.1, 1.15);
  upper.ball(GOLD, d * 3, -1.37, 2.1, 0.6);
  upper.ball(LAMP, d * 3.44, -1.37, 2.1, 0.32);
  const lower = kit(upper.node, d * 2.1, -1.37, 2.1);
  lower.rod(IRON, [0, 0, 0], [d * 0.3, -1.76, -1.34], 0.82, 0.65);
  lower.rod(GOLD, [d * 0.75, 0, 0], [d * 0.98, -1.76, -1.34], 0.24);
  lower.box(RED, d * 0.3, -1.94, -1.27, 2.39, 0.94, 2.33);
  for (let j = -1; j <= 1; j++) {
    const x = d * 0.3 + j * 0.83;
    lower.rod(CREAM, [x, -1.82, -0.38], [x, -2.62, 1.12], 0.55, 0.08);
  }
  return { hip: upper.bake(), foot: lower.bake(), offset: front * d > 0 ? PI : 0 };
}

export function locomotive(parent) {
  const k = kit(parent);
  k.box(BLACK, 0, 2.7, 0, 5.6, 2.47, 16);
  k.drum(RED, 0, 4.5, 0, 3.25, 3.25, 15.7, Q);
  for (let z = -7; z < 8; z += 2) {
    k.ring(z % 3 ? GOLD : IRON, 0, 4.5, z, 3.26, 0.15);
    for (const d of [-1, 1]) k.ball(LAMP, d * 2.86, 6.35, z, 0.24);
  }
  const mask = face(k.node, true, true);
  mask.position.set(0, 4.79, 7.89);
  mask.scale.setScalar(1.1);
  for (let j = -8; j <= 8; j++) {
    const x = j * 0.56;
    const z = 11.8 - Math.abs(x) * 0.47;
    k.rod(j % 2 ? RED : CREAM, [x * 0.68, 3.5, z - 2.3], [x, 0.47, z], 0.34, 0.18);
  }
  for (const side of [-1, 1]) {
    k.rod(RED, [0, 0.5, 11.8], [side * 4.7, 0.5, 9.6], 0.37);
    k.rod(GOLD, [side * 3.18, 4.68, -6], [side * 3.18, 4.68, 6], 0.28);
  }
  k.drum(BLACK, 0, 8.6, 6.18, 0.92, 0.67, 3.86);
  k.drum(GOLD, 0, 10.51, 6.18, 1.23, 1, 0.58);
  const cab = booth(k.node);
  cab.position.set(0, 7, -7.36);
  cab.rotation.y = PI;
  const axles = [-1, 1].map((d) => driver(k.node, d));
  const paws = [-1, 1].flatMap((d) => [-1, 1].map((end) => claw(k.node, d, end)));
  const cores = [4, 0, -4].map((z) => {
    const cell = kit(k.node, 0, 7.5, z);
    cell.drum(FIRE, 0, 0.75, 0, 1.35, 1.35, 2.27);
    for (const h of [0.1, 1.91]) cell.ring(GOLD, 0, h, 0, 1.39, 0.24, Q);
    for (let j = 0; j < 6; j++) {
      const a = j * PI / 3;
      cell.box(IRON, Math.cos(a) * 1.37, 0.94, Math.sin(a) * 1.37, 0.22, 1.77, 0.22);
    }
    cell.ball(LAMP, 0, 1.85, 0, 1.15, 0.53, 1.15);
    return cell.bake();
  });
  const exhaust = Array.from({ length: 10 }, (_, i) => {
    const puff = kit(k.node);
    puff.ball(i % 3 ? IRON : BLACK, 0, 0, 0, 1);
    return puff.bake();
  });
  return { node: k.bake(), update(s, time) {
    k.node.position.set(s.x, 0, s.z);
    k.node.rotation.y = Q - s.angle;
    axles.forEach((wheel, i) => { wheel.rotation.z = (i ? -1 : 1) * s.travel / 2.8; });
    for (const { hip, foot, offset } of paws) {
      const a = s.travel * 0.51 + offset;
      hip.rotation.x = Math.sin(a) * 0.48;
      foot.rotation.x = -0.19 + 0.5 * Math.cos(a);
    }
    cores.forEach((cell, j) => { cell.visible = j >= s.broken; });
    exhaust.forEach((p, i) => {
      const t = (i / 10 + time * 0.71) % 1;
      p.position.set(Math.sin(i * 14) * t, 10.8 + 6 * t, 6.18 - t * s.speed * 0.75);
      p.scale.setScalar((1 + 3 * t) * Math.min(1, (1 - t) * 4));
    });
  } };
}
