// Headlights knocked out one at a time, like teeth. They bounce away, and the socket stays empty.
import { Color, Float32BufferAttribute, LatheGeometry, MeshLambertMaterial, Vector2, Vector3 } from 'three';
import { EFFECTS } from '../config/effects.js';
import { MARK } from '../config/ink.js';
import { TEETH } from '../config/marks.js';
import { inked } from '../render/ink/shared.js';
import { createPool } from './pool.js';

const spot = new Vector3();

/** A round lamp with its chrome rim still on. */
function tooth() {
  const geo = new LatheGeometry([[0, 0.24], [0.28, 0.19], [0.44, 0.06], [0.5, 0.06], [0.5, -0.1], [0.3, -0.34],
    [0, -0.4]].map(([x, y]) => new Vector2(x, y)), 12);
  const at = geo.attributes.position;
  const glass = new Color(TEETH.glass);
  const chrome = new Color(TEETH.chrome);
  const colors = [];
  for (let i = 0; i < at.count; i++) {
    const lit = at.getY(i) > 0.05 && Math.hypot(at.getX(i), at.getZ(i)) < 0.46;
    colors.push(...(lit ? glass : chrome).toArray());
  }
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geo;
}

export function createTeethEffects(scene, world, kit, { rings }, viewOf) {
  const { rng, sparks, chunks } = kit;
  const pool = createPool(tooth(), inked(new MeshLambertMaterial({ vertexColors: true }), { mark: MARK.effects }),
    TEETH.pool, { shape: (k, b, s) => s.setScalar(b.size * Math.min(1, k * 8)) });
  pool.mesh.castShadow = true;
  scene.add(pool.mesh);

  /** Every lamp a machine has: the part it sits in, and which one of that part's it is. */
  const lampsOf = ({ parts }) => parts.flatMap((part, i) => (part.teeth ?? []).map((lamp, n) => ({ i, n, lamp })));

  function knock(target, dirX, dirZ) {
    const view = viewOf(target);
    if (!view?.marks || !target.alive) return;
    const lamps = lampsOf(view).filter(({ i, n }) => !view.marks.isOut(i, n));
    if (!lamps.length) return;
    const { i, n, lamp: [x, r] } = rng.pick(lamps);
    view.marks.knockOut(i, n);
    spot.set(x, 0, 0.12).applyMatrix4(view.bones[i].matrixWorld);
    const b = pool.take(0xffffff, spot.x, spot.y, spot.z, r * 2.6, TEETH.life);
    const [side, on] = [rng.range(-4, 4), rng.range(4, 9)];
    Object.assign(b, { vx: dirX * on + dirZ * side, vy: rng.range(9, 14), vz: dirZ * on - dirX * side, gravity: 34,
      floor: target.body.y + r, spin: rng.range(9, 20), ax: rng.range(-1, 1), ay: 0.3, az: rng.range(-1, 1) });
    chunks(5, spot.x, spot.y, spot.z, EFFECTS.glass, 8, target.body.y);
    sparks(8, spot.x, spot.y, spot.z, dirX, 0.4, dirZ, 9, EFFECTS.hotSpark, 0.2);
    rings.star(spot.x, spot.y, spot.z, 1.8, 0.12, EFFECTS.hotSpark, 0);
    world.events.emit('tooth', { f: target, x: spot.x, y: spot.y, z: spot.z });
  }

  world.events.on('hit', ({ target, heavy, shot, dirX, dirZ }) => {
    if (target.isDummy || shot) return;
    const view = viewOf(target);
    const all = view ? lampsOf(view) : [];
    if (!all.length) return;
    const out = all.filter(({ i, n }) => view.marks.isOut(i, n)).length;
    const due = (1 - target.armor / target.def.armor) * (all.length + 1);
    if (due > out + (heavy ? 0.3 : 1)) knock(target, dirX ?? 0, dirZ ?? 0);
  });
  world.events.on('finishBlow', ({ by, target }) => {
    if (!target.isDummy) knock(target, Math.sin(by.yaw + 1.2), Math.cos(by.yaw + 1.2));
  });

  return (dt, camera) => pool.update(dt, camera);
}
