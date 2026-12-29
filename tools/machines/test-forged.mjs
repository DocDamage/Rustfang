// Checks every rebuilt machine: its file, how it stands, folds and loses parts, and that the garage fits.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Matrix4, Vector3 } from 'three';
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
import { variantLook } from '../../src/vehicles/boss-variants.js';
import { prepareForged } from '../../src/vehicles/forged.js';
import { FORGED } from '../../src/vehicles/forged/index.js';
import { loadLook } from '../../src/vehicles/roster.js';

import { SCULPTED } from '../../src/sculpted/switch.js';

const sculpt = process.argv.includes('--sculpt');
SCULPTED.on = sculpt;
const MOST_TRIANGLES = sculpt ? 160000 : 90000;
const MOST_LAYERS = 8;
globalThis.RUSTFANG_MACHINES = {};
const directory = sculpt ? 'sculpted' : 'machines';

/** The smallest a bolted piece can get: its own size times that of everything it hangs from. */
function smallest(all, i) {
  const { fold = 1, rolled = fold, host } = all[i];
  return Math.min(1, fold, rolled) * (host === undefined ? 1 : smallest(all, host));
}

// Every machine by default, or the ones named on the command line.
const wanted = process.argv.slice(2).filter(id => id !== '--sculpt');
for (const id of wanted.length ? wanted : Object.keys(FORGED)) {
  const base = id.replace(/-alt$/, '');
  for (const key of [base, base + '-alt']) {
    const source = FORGED[key]?.file ?? key;
    if (!FORGED[key] || globalThis.RUSTFANG_MACHINES[source]) continue;
    if (sculpt) assert.ok(SCULPTED.machines.includes(source), 'missing sculpt ' + source);
    const url = new URL(`../../assets/${directory}/${source}.rfm`, import.meta.url);
    globalThis.RUSTFANG_MACHINES[source] = readFileSync(url).toString('base64');
  }
  const alt = id !== base;
  const native = await loadLook(base);
  await prepareForged(id);
  const look = withBlenderArmor(base, alt ? variantLook(base, native) : native, alt);
  if (alt) {
    assert.notEqual(look.model.parts, withBlenderArmor(base, native, false).model.parts, 'An alternate of its own');
  }
  const { model: { parts, colors, decals }, style } = look;
  assert.ok(parts[0].mounts, `${id} was not loaded`);
  const wheel = parts.findIndex(p => p.handwheel);
  if (['scent-trail', 'ranger', 'blue-note', 'baker-street', 'baker-street-alt'].includes(id)) {
    assert(wheel >= 0, id+' needs a steering wheel');
    const part = parts[wheel];
    assert(part.host >= 0 && part.host < wheel);
    const [x, y, z] = part.car.p;
    assert(part.car.r[0] > 0 && part.car.r[0] < .8, 'The column should aim down toward the hood');
    if (id === 'scent-trail' || id === 'ranger') {
      assert.equal(x,.30);
      assert(y > 1.49 && y < 1.63 && z > .02 && z < .15);
    }
  }
  const names = new Set(parts.map((part) => part.name));
  assert.equal(names.size, parts.length, 'Two parts share a name');
  for (const name of Object.values(MOUNTS[base].lostWheels).flat()) assert.ok(names.has(name), name);
  const pages = Object.keys(decals).filter((name) => name.startsWith(`${id}-sheet-`)).length;
  const mapped = parts.some(part => part.shape.some(piece => piece.relief));
  if (sculpt) assert.ok(mapped, 'No relief-mapped panels on ' + id);
  assert.ok(sculpt ? pages === 0 : pages > 0 && pages <= MOST_LAYERS, `${pages} pages of paint`);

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
  assert.ok(triangles <= MOST_TRIANGLES, `${triangles} triangles`);
  assert.equal([...used].filter((name) => name.startsWith(`${id}-sheet-`)).length, pages, 'A page nobody uses');

  let poses = 0;
  const sets = [{}, ...[0, 1, 2, 3].map((n) => {
    const slots = [...new Set(PART_IDS.map((part) => PARTS[part].slot))];
    return Object.fromEntries(slots.map((slot) => [slot, PART_IDS.filter((part) => PARTS[part].slot === slot)[n]]));
  })];
  for (const fit of sets) {
    const kit = fitKit(base, parts, fit, 'skull');
    const all = [...parts, ...kit.pieces];
    for (const name of kit.hides) {
      const stem = [...kit.hides].find((other) => name === `${other}L` || name === `${other}R`) ?? name;
      assert.ok(['', 'L', 'R'].some(end => names.has(stem + end)), `${id} hides missing part ${stem}`);
    }
    const bones = all.map(() => ({ matrixWorld: new Matrix4() }));
    const placer = createPlacer(parts, { bones, marks: { tint() {} } }, style.rig, MOUNTS[base].lostWheels);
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
          car.steer = damaged ? .4 : -.4;
          placer.place(new Matrix4(), new Matrix4(), skeleton,
            { car, shown, gear: shown, loss, drawn: pose, boosting: false, work });
          if (wheel >= 0) {
            const { host, at, handwheel } = parts[wheel];
            const relative = bones[host].matrixWorld.clone().invert().multiply(bones[wheel].matrixWorld);
            const pivot = new Vector3().setFromMatrixPosition(relative);
            assert(pivot.distanceTo(new Vector3(...at.p)) < 1e-6, 'Wheel left the column');
            if (!shown) {
              const top = new Vector3(0,1,0).transformDirection(relative);
              assert(Math.abs(top.x+Math.sin(car.steer*handwheel)) < 1e-6, 'Wheel failed to turn');
            }
          }
          bones.forEach(({ matrixWorld }, i) => {
            assert.ok(matrixWorld.elements.every(Number.isFinite), all[i].name);
            const size = Math.cbrt(Math.abs(matrixWorld.determinant()));
            // Rebuilt parts say how big they are on the car, on the robot and rolled up. The rest stay near their size.
            const { fold, rolled = fold } = all[i];
            // What is bolted to another part takes on its size as well.
            const [least, most] = fold && !all[i].on
              ? [Math.min(1, fold, rolled) - 0.01, Math.max(1, fold, rolled) + 0.01]
              : [Math.min(0.25, smallest(all, i) - 0.01), 1.6];
            const right = placer.gone[i] ? size < 0.01 : size > least && size < most;
            assert.ok(right, `${all[i].name} is ${size} big`);
          });
          poses++;
        }
      }
    }
  }
  const art = mapped ? 'colour + relief' : pages + ' pages of paint';
  console.log('PASS', id, parts.length, 'parts,', triangles, 'triangles,', art, poses, 'poses');
}
