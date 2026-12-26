import { kit, BLACK, IRON, RED, CREAM, GOLD, LAMP, COOL, FIRE, Q, PI } from './foundry.js';

// Each curl narrows down to a sharp tip. The little operator has the same face and cap.
function curl(k, side, x, y, z, size) {
  const at = (t) => [side * (x + size * t), y + size * (1.65 * t * t - 1.36 * t), z - 0.5 * t * t];
  const width = (t) => size * (0.018 + (1 - t) * (0.17 + 0.36 * t));
  for (let i = 0; i < 8; i++) {
    const t = i / 8, next = t + 0.125;
    k.rod(CREAM, at(t), at(next), width(t), width(next), 10);
  }
}

export function face(parent, cracked, engine = false) {
  const k = kit(parent);
  k.ball(BLACK, 0, 0, 0, 3.17, 2.93, 2.4);
  k.drum(GOLD, 0, 0, 1.34, 2.68, 2.68, 1.2, Q);
  k.drum(0xb16a41, 0, 0, 1.97, 2.48, 2.48, 0.22, Q);
  k.ball(BLACK, 0, -1.26, 2.13, 0.8, 0.59, 0.2);
  k.ball(RED, 0, -1.48, 2.33, 0.46, 0.24, 0.1);
  for (const side of [-1, 1]) {
    const x = side * 1.28;
    k.drum(IRON, 3 * side, -0.1, 0, 0.82, 0.82, 1.5, Q);
    k.ring(GOLD, 3 * side, -0.1, 0.8, 0.72, 0.15);
    if (!engine) for (const y of [0.6, 1.15]) curl(k, side, 2.4, y, 0.86, 1.46);
    k.drum(BLACK, x, 0.48, 2.29, 1.18, 1.18, 0.46, Q);
    k.ring(GOLD, x, 0.48, 2.58, 0.98, 0.088);
    const broken = cracked && side === 1;
    k.ball(broken ? IRON : COOL, x, 0.48, 2.58, 0.87, 0.87, 0.25);
    if (broken) {
      for (let i = 0; i < 8; i++) {
        const a = i * PI / 4;
        k.box(GOLD, x + 0.6 * Math.cos(a), 0.48 + 0.6 * Math.sin(a), 2.83, 0.35, 0.17, 0.13, 0, 0, a);
      }
      k.ring(FIRE, x, 0.48, 2.88, 0.4, 0.13);
      k.ball(LAMP, x, 0.48, 2.91, 0.24);
      k.rod(BLACK, [x + 0.25, 0.67, 3], [x + 0.85, 1.3, 3], 0.058);
      k.rod(BLACK, [x + 0.6, 1.02, 3], [x + 0.51, 1.29, 3], 0.044);
    } else {
      for (let i = -2; i < 2; i++) {
        const eye = (j) => [x + j * 0.23, 0.6 - 0.09 * j * j, 2.85];
        k.rod(BLACK, eye(i), eye(i + 1), 0.102);
      }
      k.rod(CREAM, [x - 0.57, 0.67, 2.87], [x - 0.2, 1.13, 2.87], 0.085);
    }
    curl(k, side, 0.24, -0.76, 2.79, 3.14);
    curl(k, side, 0.17, -0.52, 2.98, 3.01);
  }
  k.ball(0xe6381b, 0, -0.12, 3, 0.8, 0.73, 0.73);
  k.ball(LAMP, -0.22, 0.16, 3.64, 0.12);
  k.drum(BLACK, 0, 2.04, 0, 3.1, 2.96, 0.9);
  k.drum(GOLD, 0, 2.14, 0, 3.13, 3.11, 0.27);
  k.ball(BLACK, 0, 1.75, 2, 2.94, 0.18, 1.6);
  k.drum(RED, 0, 2.92, 0, 3.87, 3, 1.09);
  k.ring(GOLD, 0, 3.44, 0, 3.8, 0.12, Q);
  k.box(GOLD, 0, 2.72, 3.64, 1.18, 1.18, 0.31, 0, 0, PI / 4);
  k.box(RED, 0, 2.72, 3.84, 0.71, 0.71, 0.1, 0, 0, PI / 4);
  return k.bake();
}
