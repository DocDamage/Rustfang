// Ingress, reverse view on exit and free look beside each doorway, with the live chase rig.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PerspectiveCamera, Vector3 } from 'three';
import { CAMERA } from '../src/config/camera.js';
import { addFighter, createWorld } from '../src/core/sim.js';
import { castSegment } from '../src/physics/queries.js';
import { createCameraRig } from '../src/render/camera-rig.js';
import { elmWorld, loadElmWorld } from '../src/stages/elm-city/world-data.js';

const prior = globalThis.fetch;
globalThis.fetch = async url => new Response(await readFile(url));
try { await loadElmWorld(); } finally { globalThis.fetch = prior; }
const world = createWorld(123, elmWorld('York Street'));
const f = addFighter(world, 'hellblock');
const { colliders } = world;
const depth = { spot: 9, pepe: 9, zeneli: 8, sally: 7, toads: 15, yorkside: 15 };
assert.deepEqual(colliders.venues.map(r => r.id).sort(), Object.keys(depth).sort());
let samples = 0;
for (const r of colliders.venues) {
  const camera = new PerspectiveCamera(CAMERA.car.fov, 16 / 9, .3, 700);
  const rig = createCameraRig(camera, f);
  const a = r.point(r.door, 0, 1), b = r.point(r.door, 0, 0);
  const yaw = Math.atan2(a[0] - b[0], a[2] - b[2]);
  const look = { yaw, pitch: CAMERA.restPitch, back: false };
  const previous = new Vector3();
  const before = samples;

  function pose(v, first, sweep = false) {
    const [x, y, z] = r.point(r.door, .01, v);
    Object.assign(f.body, { x, y, z, grounded: true });
    if (first) rig.snap(f.body);
    rig.update(f.body, look, world, 1 / 60, world.time);
    world.time += 1 / 60;
    const eye = camera.position, [, d] = r.local(eye.x, eye.z);
    const h = eye.y - r.y;
    const at = r.id + ' at ' + v + ' m, yaw ' + look.yaw.toFixed(2) + (look.back ? ' reverse' : '');
    assert(eye.toArray().every(Number.isFinite) && camera.quaternion.toArray().every(Number.isFinite), at);
    assert.equal(castSegment(colliders, x, y + 1.45, z, eye.x, eye.y, eye.z), 1, at + ' blocked view');
    if (v > 0) assert(h > 1.58, at + ' camera in car');
    if (d > 0 && d < r.D) assert(h < r.H - .25, at + ' camera in ceiling');
    if (Math.abs(d) < .3) assert(h < r.clear - .12, at + ' camera in lintel');
    if (!first && !sweep) assert(previous.distanceTo(eye) < .65, at + ' abrupt cut');
    previous.copy(eye);
    samples++;
  }

  // Sample the approach at 12 m/s. Keep looking back until the eye has cleared the awning.
  for (let i = -50; i <= depth[r.id] * 5; i++) pose(i / 5, i === -50);
  look.back = true;
  const start = Math.min(66, depth[r.id] * 5);
  for (let i = start; i >= -75; i--) pose(i / 5, i === start);
  look.back = false;
  for (const v of [-1, .1, 1.2, 4, 6]) for (let i = 0; i < 180; i++) {
    look.yaw = yaw + Math.PI * i / 90;
    pose(v, i === 0, true);
  }
  console.log(r.id, samples - before, 'camera samples');
}
console.log(samples, 'unobstructed chase views');
