// node tools/check-sculpted-drivers.mjs [hellblock skidrift-alt ...] defaults to every registered sculpt.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Box3 } from 'three';
import { ALL_IDS, FIGHTERS } from '../src/config/fighters.js';
import { createFighter } from '../src/core/fighter.js';
import { decodeFigure, figureRig } from '../src/drivers/figure.js';
import { loadout } from '../src/drivers/kit.js';
import { poseDriver } from '../src/drivers/motion.js';
import { suit } from '../src/drivers/roster.js';
import { decodeSculpted } from '../src/sculpted/file.js';
import { SCULPTED } from '../src/sculpted/switch.js';

function read(path) {
  const data = gunzipSync(readFileSync(new URL(`../assets/${path}`, import.meta.url)));
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.length);
}

// Read both the RF25 extended WebP canvas and the baker's opaque VP8 frame without an image library.
function size(bytes) {
  const data = Buffer.from(bytes);
  assert.equal(data.toString('ascii', 0, 4), 'RIFF');
  assert.equal(data.readUInt32LE(4) + 8, bytes.length, 'truncated WebP');
  const frame = data.toString('ascii', 8, 16);
  if (frame === 'WEBPVP8X') return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1];
  assert.equal(frame, 'WEBPVP8 ', 'unsupported WebP frame');
  assert.equal(data.toString('hex', 23, 26), '9d012a', 'missing WebP key frame');
  return [data.readUInt16LE(26) & 16383, data.readUInt16LE(28) & 16383];
}

// The library fit changes depth only. The subsequent sculpt can move points in all three axes.
function checkHead(after, before, sculpt) {
  assert.ok(sculpt && sculpt.vertices >= 3 && sculpt.vertices <= after.attributes.position.count,
    'missing individual face pass');
  assert.ok(sculpt.peak > 0.0001 && sculpt.peak <= .022, 'invalid sculpt displacement');
  const position = after.attributes.position.array, original = before.attributes.position.array;
  const normal = after.attributes.normal.array, prior = before.attributes.normal.array;
  const rounding = 0.00005;
  let moved = 0, peak = 0;
  for (let i = 0; i < position.length / 3; i++) {
    const p = 3 * i, n = 4 * i;
    if (Math.hypot(position[p] - original[p], position[p + 1] - original[p + 1]) > sculpt.peak + rounding) {
      throw Error(`face exceeds sculpt brush reach at vertex ${i}`);
    }
    const depth = Math.abs(position[p + 2] - original[p + 2]);
    peak = Math.max(peak, depth);
    if (depth > rounding) moved++;
    // A few untouched source vertices have no normal.
    if (depth <= rounding && normal[n] === prior[n] && normal[n + 1] === prior[n + 1]
      && normal[n + 2] === prior[n + 2]) continue;
    const length = Math.hypot(normal[n], normal[n + 1], normal[n + 2]) / 127;
    if (Math.abs(length - 1) > 0.02) throw Error(`invalid fitted normal at face vertex ${i}`);
  }
  assert.ok(moved >= 3 && peak > 0.00025, 'library head has no meaningful depth change');
  assert.ok(peak <= 0.014 + sculpt.peak, 'face depth exceeds combined fit and sculpt');
}

function checkBody(after, before) {
  const position = after.attributes.position.array, original = before.attributes.position.array;
  const normal = after.attributes.normal.array, prior = before.attributes.normal.array;
  let moved = 0, peak = 0;
  for (let i = 0; i < position.length / 3; i++) {
    const p = 3 * i, n = 4 * i;
    const dx = Math.abs(position[p] - original[p]);
    const dy = Math.abs(position[p + 1] - original[p + 1]);
    const dz = Math.abs(position[p + 2] - original[p + 2]);
    if (dx > 0.024 || dz > 0.024 || dy > 0.003) throw Error(`body fit exceeded limits at vertex ${i}`);
    peak = Math.max(peak, dx, dz);
    if (Math.max(dx, dz) > 0.00025) moved++;
    const length = Math.hypot(normal[n], normal[n + 1], normal[n + 2]) / 127;
    if (!length && !prior[n] && !prior[n + 1] && !prior[n + 2]) continue;
    if (Math.abs(length - 1) > 0.02) throw Error(`invalid fitted normal at body vertex ${i}`);
  }
  // The original fold pass alone displaces vertices by up to 1.70 mm across this roster.
  assert.ok(moved >= 3 && peak > 0.0018, 'library body has no meaningful width or depth change');
}

function checkTransfer(part, after, before, sculpt) {
  const same = (label, a, b) => {
    assert.ok(a.length === b.length && a.every((v, i) => v === b[i]), `${part} ${label} changed`);
  };
  same('indices', after.index.array, before.index.array);
  for (const key of ['uv', 'skinIndex', 'skinWeight']) {
    same(key, after.attributes[key].array, before.attributes[key].array);
  }
  if (part === 'face') checkHead(after, before, sculpt);
  else checkBody(after, before);
  for (const target of after.morphAttributes.position ?? []) {
    const prior = before.morphAttributes.position.find(t => t.name === target.name);
    same(target.name, target.array, prior.array);
  }
}

function checkSkin(geometry, count) {
  const { skinIndex, skinWeight, position } = geometry.attributes;
  assert.ok(position.count && position.array.every(Number.isFinite), 'invalid positions');
  assert.ok(geometry.index.count && geometry.index.count % 3 === 0, 'invalid triangle count');
  assert.ok(skinIndex.array.every(i => i < count), 'invalid bone index');
  const w = skinWeight.array;
  for (let i = 0; i < w.length; i += 4) {
    if (w[i] + w[i + 1] + w[i + 2] + w[i + 3] !== 255) throw Error(`bad weights at vertex ${i / 4}`);
  }
}

function checkRig(name, info, parts, source) {
  // Hellblock was sculpted by hand, with his own rest pose and grips.
  const handmade = name === 'hellblock';
  const hierarchy = bones => bones.map(([joint, parent]) => [joint, parent]);
  assert.deepEqual(hierarchy(info.bones), hierarchy(source.bones), 'bone hierarchy changed');
  if (!handmade) {
    for (const field of ['bones', 'stand', 'grip', 'chains']) {
      assert.deepEqual(info[field], source[field], `${field} changed`);
    }
  }
  const id = source.driver;
  const fighter = createFighter(FIGHTERS[id], 0, 0, 0, 0);
  fighter.driver = loadout(id, 0);
  Object.defineProperty(parts, 'figure', { value: info });
  const rig = figureRig(suit(id, name.endsWith('-alt')), parts, () => []);
  for (const speed of [0, 8]) {
    fighter.body.grounded = true;
    fighter.body.vz = speed;
    poseDriver(rig, fighter, { x: 0, y: 0, z: 0, yaw: 0, moved: speed / 60 }, 1, 1 / 60);
    rig.root.updateMatrixWorld(true);
    rig.skeleton.update();
    assert.ok(rig.skeleton.boneMatrices.every(Number.isFinite), 'nonfinite pose');
    assert.ok(rig.expression.morphTargetInfluences.every(Number.isFinite), 'nonfinite expression');
  }
}

function check(name) {
  assert.match(name, /^[a-z0-9-]+$/);
  const original = decodeFigure(read(`drivers/${name}.rfm`));
  const { info, parts, pictures } = decodeSculpted(read(`sculpted/${name}.rfs`));
  assert.equal(info.id, name);
  if (name !== 'hellblock') {
    for (const field of ['headSource', 'bodySource']) {
      assert.ok(typeof info[field] === 'string' && info[field].trim(), `missing library ${field}`);
    }
  }
  assert.equal(info.driver, original.figure.driver);
  assert.deepEqual(info.parts.map(p => p.name).sort(), ['body', 'face']);
  assert.equal(pictures.length, 2);
  const resolution = size(original.figure.paint);
  pictures.forEach((image, i) => {
    assert.equal(image.length, info.images[i]);
    assert.deepEqual(size(image), resolution, 'atlas resolution changed');
  });
  for (const [part, geo] of Object.entries(parts)) {
    checkSkin(geo, info.bones.length);
    if (name !== 'hellblock') checkTransfer(part, geo, original[part], info.faceSculpt);
    const before = new Box3().setFromBufferAttribute(original[part].attributes.position);
    const after = new Box3().setFromBufferAttribute(geo.attributes.position);
    const tolerance = name === 'hellblock' ? 0.11 : part === 'body' ? 0.035 : 0.015;
    for (const edge of ['min', 'max']) {
      assert.ok(before[edge].distanceTo(after[edge]) < tolerance, `${part} ${edge} exceeds bounds tolerance`);
    }
  }
  const targets = parts.face.morphAttributes.position;
  assert.deepEqual(targets.map(t => t.name).sort(), ['Blink', 'Focus', 'Look', 'Shout', 'Surprise']);
  const old = original.face.morphAttributes.position;
  for (const target of targets) {
    // Some masked drivers have no visible mouth motion, even in the source.
    if (old.find(t => t.name === target.name).array.some(Boolean)) {
      assert.ok(target.array.some(Boolean), `lost ${target.name} motion`);
    }
  }
  checkRig(name, info, parts, original.figure);
  const triangles = info.parts.reduce((sum, p) => sum + p.indices / 3, 0);
  console.log(`PASS ${name} — ${triangles} triangles, ${info.bones.length} bones, two ${resolution.join('x')} maps`);
}

const names = process.argv.slice(2);
if (!names.length) {
  const roster = ALL_IDS.flatMap(id => [id, `${id}-alt`]);
  assert.deepEqual([...SCULPTED.drivers].sort(), roster.sort(), 'expected every driver and alternate exactly once');
}
for (const name of names.length ? names : SCULPTED.drivers) {
  try {
    check(name);
  } catch (error) {
    console.error(`FAILED ${name}: ${error.message}`);
    process.exitCode = 1;
  }
}

