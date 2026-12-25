// What machines bleed: thick red goo, oil, and paper confetti for those who would rather not. It flies, sticks to
// walls, streets and whoever is standing near, and the rain washes it off.
import { DoubleSide, IcosahedronGeometry, MeshBasicMaterial, PlaneGeometry } from 'three';
import { MARK } from '../config/ink.js';
import { GORE, WEAR } from '../config/marks.js';
import { castSegment, wallBehind } from '../physics/queries.js';
import { inked } from '../render/ink/shared.js';
import { GOO } from '../render/machine-material.js';
import { createPool } from './pool.js';
import { createSplats } from './splats.js';

const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function createGore(scene, world, kit, { viewOf, options, isThin }) {
  const { rng } = kit;
  const splats = createSplats(scene, world, isThin);
  const pending = []; // goo on its way to a wall
  const look = (extra) => inked(new MeshBasicMaterial(extra), { mark: MARK.effects });
  const rule = () => GORE[options.gore] ?? GORE.full;
  const isParty = () => options.gore === 'confetti';

  const blobs = createPool(new IcosahedronGeometry(0.5, 1), look({}), GORE.drops, { aim: 'way',
    shape(k, b, s) {
      const fast = Math.hypot(b.vx, b.vy, b.vz);
      const wide = b.size * Math.min(1, k * 4);
      s.set(wide, wide, wide * (1 + fast * 0.07));
    },
    onFloor(b) {
      b.life = 0;
      if (rng.next() < 0.4 * rule().splats) splats.floor(b.x, b.floor - 0.1, b.z, b.size * rng.range(1.8, 3.6), b.hex);
    } });
  const paper = createPool(new PlaneGeometry(1, 0.7), look({ side: DoubleSide }), GORE.drops, { aim: 'spin', hold: 0.05,
    shape: (k, b, s) => s.setScalar(b.size * Math.min(1, k * 3)) });
  scene.add(blobs.mesh, paper.mesh);

  /** Throws one wall splat for later: it lands when goo would have got there. */
  function reach(x, y, z, dx, dy, dz, wide, hex) {
    const far = GORE.far;
    const t = castSegment(world.colliders, x, y, z, x + dx * far, y + dy * far, z + dz * far);
    if (t >= 1 || t <= 0) return;
    const [hx, hy, hz] = [x + dx * far * t, y + dy * far * t, z + dz * far * t];
    let best = null;
    let most = 0.2;
    for (const side of SIDES) {
      const head = -(side[0] * dx + side[1] * dz);
      if (head <= most) continue;
      if (!wallBehind(world.colliders, hx + side[0] * 0.05, hy, hz + side[1] * 0.05, side[0], side[1], 0.3)) continue;
      best = side;
      most = head;
    }
    if (best) pending.push({ wait: (far * t) / 30, x: hx, y: hy, z: hz, nx: best[0], nz: best[1], wide, hex });
  }

  const gore = {
    /** `n` drops flying from a point. `dx, dz` push them one way; `hex` colours pick goo or oil. */
    spill(n, x, y, z, speed, floor, { oil = false, dx = 0, dz = 0 } = {}) {
      const { drops, size } = rule();
      const party = isParty();
      const colors = party ? GORE.confettiColors : oil ? GORE.oil : GORE.goo;
      const amount = n * drops;
      for (let i = Math.floor(amount) + (rng.next() < amount % 1 ? 1 : 0); i > 0; i--) {
        const hex = rng.pick(colors);
        const b = (party ? paper : blobs).take(hex, x, y, z, rng.range(0.13, 0.44) * (party ? 1.1 : size),
          party ? rng.range(1.2, 2.6) : rng.range(0.7, 1.6));
        const out = speed * rng.range(0.4, 1.2);
        const a = rng.range(0, Math.PI * 2);
        Object.assign(b, { hex, vx: Math.sin(a) * out * 0.7 + dx * speed, vz: Math.cos(a) * out * 0.7 + dz * speed,
          vy: rng.range(0.3, 1.2) * speed * 0.8, gravity: party ? 9 : 34, drag: party ? 2.4 : 0.2, floor: floor + 0.1,
          spin: rng.range(6, 16), ax: rng.range(-1, 1), ay: rng.range(-1, 1), az: rng.range(-1, 1) });
      }
    },
    /** A heavy blow: goo on the walls behind it, on the street, and on everybody close. */
    burst(x, y, z, dx, dz, power, floor) {
      const { splats: share, size } = rule();
      gore.spill(8 * power, x, y, z, 11, floor, { dx: dx * 0.7, dz: dz * 0.7 });
      for (let i = 0; i < GORE.spray * power * share; i++) {
        const turn = rng.range(-0.8, 0.8);
        const [sin, cos] = [Math.sin(turn), Math.cos(turn)];
        const level = rng.range(-0.25, 0.4);
        reach(x, y, z, (dx * cos - dz * sin) * 0.95, level, (dz * cos + dx * sin) * 0.95,
          rng.range(1.2, 3.4) * size * (0.6 + power * 0.4), rng.pick(GORE.goo));
      }
      for (let i = 0; i < 2 * share; i++) {
        const [far, turn] = [rng.range(0.5, 4), rng.range(-0.6, 0.6)];
        splats.floor(x + (dx * Math.cos(turn) - dz * Math.sin(turn)) * far, floor,
          z + (dz * Math.cos(turn) + dx * Math.sin(turn)) * far, rng.range(1.4, 3.6) * size * (0.6 + power * 0.4),
          rng.pick(GORE.goo));
      }
      for (const f of world.fighters) {
        const gap = Math.hypot(f.body.x - x, f.body.y + 1.5 - y, f.body.z - z);
        if (f.alive && gap < 5) viewOf(f)?.marks.splash(x, y, z, WEAR.goo * power * size * (1 - gap / 7));
      }
    },
    /** One perfectly straight line, from the street to as high as it will go, on the first wall that way. */
    line(x, y, z, dx, dz, floor) {
      const { splats: share, size } = rule();
      const hex = rng.pick(GORE.goo);
      const lean = rng.range(-0.05, 0.05);
      const count = Math.round(GORE.line * share);
      for (let i = 0; i < count; i++) {
        const up = (i / count) * 0.62 - 0.12;
        reach(x, y, z, dx - dz * lean * i * 0.2, up, dz + dx * lean * i * 0.2, (1.5 - i * 0.07) * size, hex);
      }
      for (let i = 1; i < 4 * share; i++) splats.floor(x + dx * i * 1.3, floor, z + dz * i * 1.3, 1.5 * size, hex);
    },
    update(dt, camera) {
      GOO.gooParty.value = isParty() ? 1 : 0;
      for (let i = pending.length - 1; i >= 0; i--) {
        const p = pending[i];
        p.wait -= dt;
        if (p.wait > 0) continue;
        pending.splice(i, 1);
        splats.wall(p.x, p.y, p.z, p.nx, p.nz, p.wide, p.hex);
      }
      blobs.update(dt, camera);
      paper.update(dt, camera);
      splats.update(dt);
    },
  };
  return gore;
}
