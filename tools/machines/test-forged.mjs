// Checks every rebuilt machine: its file, how it stands, folds and loses parts, and that the garage fits.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Matrix4 } from 'three';
import { createLoss } from '../../src/build/dress.js';
import { PART_IDS, PARTS } from '../../src/config/parts.js';
import { SOCKETS } from '../../src/config/signature.js';
import { COLORS } from '../../src/garage/colors.js';
import { fitKit } from '../../src/garage/fit.js';
import { MOUNTS } from '../../src/garage/mounts.js';
import { createPlacer } from '../../src/render/rig/placer.js';
import { createSkeleton, solveSkeleton } from '../../src/render/rig/skeleton.js';
import { buildEach } from '../../src/render/shapes.js';
import { withBlenderArmor } from '../../src/vehicles/blender-meshes.js';
import { createCarMotion } from '../../src/vehicles/car-motion.js';
import { FORGED } from '../../src/vehicles/forged/index.js';
import { loadLook } from '../../src/vehicles/roster.js';

const MOST_TRIANGLES = 90000;
const MOST_LAYERS = 8;
// Machines the garage has been fitted to. The others only list the names it still looks for.
const FITTED = new Set(['hellblock']);
globalThis.RUSTFANG_MACHINES = Object.fromEntries(Object.keys(FORGED).map((id) => [id,
  readFileSync(new URL(`../../assets/machines/${id}.rfm`, import.meta.url)).toString('base64')]));

for (const id of Object.keys(FORGED)) {
  const source = await loadLook(id);
  const look = withBlenderArmor(id, source, false);
  assert.notEqual(withBlenderArmor(id, source, true).model, look.model, 'The alternate keeps its own model');
  const { model: { parts, colors, decals }, style } = look;
  assert.ok(parts[0].mounts, `${id} was not loaded`);
  const names = new Set(parts.map((part) => part.name));
  assert.equal(names.size, parts.length, 'Two parts share a name');
  for (const name of Object.values(MOUNTS[id].lostWheels).flat()) assert.ok(names.has(name), name);
  const pages = Object.keys(decals).filter((name) => name.startsWith(`${id}-sheet-`)).length;
  assert.ok(pages > 0 && pages <= MOST_LAYERS, `${pages} pages of paint`);

  let triangles = 0;
  const used = new Set();
  const layers = new Map();
  const layerOf = (name) => {
    used.add(name);
    if (!layers.has(name)) layers.set(name, layers.size + 1);
    return layers.get(name);
  };
  for (const part of parts) {
    const pieces = part.shape.flat(4);
    for (const { color } of pieces) assert.ok(colors[color] ?? COLORS[color], `${part.name} has no colour ${color}`);
    for (const geo of buildEach(pieces, { ...COLORS, ...colors }, layerOf, part.side < 0)) {
      for (const [name, { array }] of Object.entries(geo.attributes)) {
        assert.ok(array.every(Number.isFinite), `${part.name} ${name}`);
      }
      const normal = geo.attributes.normal.array;
      for (let i = 0; i < normal.length; i += 3) {
        assert.ok(Math.abs(Math.hypot(normal[i], normal[i + 1], normal[i + 2]) - 1) < 0.03, `${part.name} normal`);
      }
      triangles += geo.attributes.position.count / 3;
      geo.dispose();
    }
  }
  assert.ok(triangles < MOST_TRIANGLES, `${triangles} triangles`);
  assert.equal([...used].filter((name) => name.startsWith(`${id}-sheet-`)).length, pages, 'A page nobody uses');

  let poses = 0;
  const toFit = new Set();
  const sets = [{}, ...[0, 1, 2, 3].map((n) => {
    const slots = [...new Set(PART_IDS.map((part) => PARTS[part].slot))];
    return Object.fromEntries(slots.map((slot) => [slot, PART_IDS.filter((part) => PARTS[part].slot === slot)[n]]));
  })];
  for (const fit of sets) {
    const kit = fitKit(id, parts, fit, 'skull');
    const all = [...parts, ...kit.pieces];
    for (const name of kit.hides) {
      const base = [...kit.hides].find((other) => name === `${other}L` || name === `${other}R`) ?? name;
      if (['', 'L', 'R'].some((end) => names.has(base + end))) continue;
      assert.ok(!FITTED.has(id), `Hides ${base}, which is not there`);
      toFit.add(base);
    }
    const bones = all.map(() => ({ matrixWorld: new Matrix4() }));
    const placer = createPlacer(parts, { bones, marks: { tint() {} } }, style.rig, MOUNTS[id].lostWheels);
    placer.wear(kit);
    const skeleton = createSkeleton();
    const loss = createLoss();
    const car = createCarMotion();
    for (const [name, pose] of Object.entries(style.base)) {
      if (!ArrayBuffer.isView(pose)) continue;
      assert.ok(pose.every(Number.isFinite), name);
      solveSkeleton(skeleton, pose, style.rig, ...style.rig.stance.map((foot) => ({ ...foot, y: 0, pitch: 0 })));
      for (const damaged of [false, true]) {
        Object.assign(loss, { arm: damaged, wheel: damaged, side: 1 });
        loss.sign = Object.fromEntries(SOCKETS.map((socket) => [socket, damaged]));
        for (let shown = 0; shown <= 1; shown += 0.125) {
          const work = Object.fromEntries(SOCKETS.map((socket) => [socket, damaged ? 0 : shown]));
          placer.place(new Matrix4(), new Matrix4(), skeleton,
            { car, shown, gear: shown, loss, drawn: pose, boosting: false, work });
          bones.forEach(({ matrixWorld }, i) => {
            assert.ok(matrixWorld.elements.every(Number.isFinite), all[i].name);
            const size = Math.cbrt(Math.abs(matrixWorld.determinant()));
            // Rebuilt parts say how big they are on the car, on the robot and rolled up. The rest stay near their size.
            const { fold, rolled = fold } = all[i];
            // What is bolted to another part takes on its size as well.
            const [least, most] = fold && !all[i].on
              ? [Math.min(1, fold, rolled) - 0.01, Math.max(1, fold, rolled) + 0.01] : [0.25, 1.6];
            const right = placer.gone[i] ? size < 0.01 : size > least && size < most;
            assert.ok(right, `${all[i].name} is ${size} big`);
          });
          poses++;
        }
      }
    }
  }
  console.log('PASS', id, parts.length, 'parts,', triangles, 'triangles,', pages, 'pages of paint,', poses, 'poses');
  if (toFit.size) console.log('  garage still to fit:', ...toFit);
}
