// Exercise the driver update path on a tiny weighted accessory and two legacy links.
import assert from 'node:assert/strict';
import { BufferGeometry, Float32BufferAttribute, Group, Quaternion, Skeleton, SkinnedMesh,
  Uint16BufferAttribute, Vector3 } from 'three';
import { growBones } from '../src/drivers/skin.js';
import { secondary } from '../src/drivers/secondary.js';
import { playPhysicsClip } from '../src/drivers/physics-motion.js';

const identity = new Quaternion();
const up = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), Math.PI / 2);
const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b);
const settings = { bone: 'tag', tip: [.2, 0, 0], mass: 1, stiffness: 75, damping: 12, gravity: 5,
  inertia: 1, radius: 0, angle: .6 };
const clips = [{ name: 'take', fps: 10, tracks: [{ bone: 'tag', rotations: [identity.toArray(), up.toArray()] }] },
  { name: 'other', fps: 24, tracks: [{ bone: 'tag', rotations: [up.toArray()] }] }];

function make(springs = [settings]) {
  const root = new Group();
  const { bones, order } = growBones(root, [
    ['hips', null, [0, .9, 0]], ['chest', 'hips', [0, 1.3, 0]],
    ['neck', 'chest', [0, 1.55, 0]], ['face', 'neck', [0, 1.65, 0]],
    ['tag', 'chest', [.12, 1.4, 0]], ['hair', 'face', [0, 1.65, -.15]],
    ['coat', 'hips', [.15, .95, 0]], ['leg0', 'hips', [.1, .85, 0]], ['shin0', 'leg0', [.1, .42, 0]],
  ]);
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute([.32, 1.4, 0], 3));
  geo.setAttribute('skinIndex', new Uint16BufferAttribute([4, 0, 0, 0], 4));
  geo.setAttribute('skinWeight', new Float32BufferAttribute([1, 0, 0, 0], 4));
  const body = new SkinnedMesh(geo);
  root.add(body);
  root.updateMatrixWorld(true);
  body.bind(new Skeleton(order));
  return { root, bones, body, chains: [
    { kind: 'hair', bones: ['hair'], side: -1, soft: 1, tip: new Vector3(.14, -.15, 0) },
    { kind: 'cloth', bones: ['coat'], side: -1, soft: 1, tip: new Vector3(.015, -.15, 0) },
  ], physics: { version: 1, springs, clips } };
}
const vertex = rig => rig.body.getVertexPosition(0, new Vector3());
function run(rig, count = 90, fps = 60) {
  for (let i = 0; i < count; i++) secondary(rig, 1 / fps, i / fps);
  return rig.bones.tag.quaternion.angleTo(identity);
}

for (const quality of ['low', 'medium', 'high', 'ultra']) for (const fps of [30, 60, 120]) {
  const rig = make();
  rig.physicsQuality = quality;
  const angle = run(rig, fps, fps);
  assert.ok(angle > .1 && angle <= settings.angle + .00001);
  assert.ok(vertex(rig).y < 1.39);
  for (const chain of rig.dynamics.chains) for (const link of chain.links) {
    close(link.p.distanceTo(link.goal), link.len);
  }
  rig.root.position.z = 35;
  secondary(rig, .25, 1.25);
  assert.ok(vertex(rig).toArray().every(Number.isFinite));
  rig.reducedMotion = true;
  secondary(rig, 0, 1.25);
  close(vertex(rig).y, 1.4);
}

const paused = make();
paused.physicsControls = { gravity: 0 };
close(run(paused), 0);
const light = make([{ ...settings, mass: .5 }]);
const heavy = make([{ ...settings, mass: 2 }]);
assert.ok(run(heavy) > run(light));
const stiff = make();
stiff.physicsControls = { stiffness: 2 };
assert.ok(run(stiff) < run(make()));
const damped = make();
damped.physicsControls = { damping: 2 };
assert.ok(run(damped, 5) < run(make(), 5));
const fixed = make();
fixed.physicsControls = { elasticity: 0 };
close(run(fixed), 0);

for (const inertia of [0, 1]) {
  const rig = make([{ ...settings, gravity: 0, inertia }]);
  secondary(rig, 1/60, 0);
  rig.root.position.z = .05;
  secondary(rig, 1/60, 1/60);
  assert.equal(rig.bones.tag.quaternion.angleTo(identity) > .1, inertia === 1);
}

const worn = make(['hair', 'coat'].map(bone => ({ bone, angle: 0 })));
run(worn);
for (const key of ['hair', 'coat']) close(worn.bones[key].quaternion.angleTo(identity), 0);
const legacy = make();
delete legacy.physics;
run(legacy);
for (const key of ['hair', 'coat']) assert.ok(legacy.bones[key].quaternion.angleTo(identity) > .01);
const clear = make();
clear.physicsControls = { collision: 0 };
run(clear);
assert.ok(clear.bones.coat.quaternion.angleTo(legacy.bones.coat.quaternion) > .01);

const replay = make();
assert.ok(playPhysicsClip(replay, 'take', 0));
secondary(replay, .05, .05);
close(replay.bones.tag.quaternion.angleTo(identity), Math.PI / 4);
close(vertex(replay).y, 1.4 + Math.SQRT2 * .1);
secondary(replay, .05, .1);
close(replay.bones.tag.quaternion.angleTo(up), 0);
secondary(replay, .1, .2);
assert.equal(replay.physicsPlayback, null);
assert.ok(vertex(replay).y < 1.4);
replay.physicsClipName = 'take';
secondary(replay, 0, .2);
secondary(replay, .05, .45);
close(replay.bones.tag.quaternion.angleTo(identity), Math.PI / 4);
replay.physicsClipName = 'other';
secondary(replay, 0, .45);
close(replay.bones.tag.quaternion.angleTo(up), 0);
replay.physicsClipName = '';
secondary(replay, 0, .45);
assert.equal(replay.physicsPlayback, null);
assert.ok(vertex(replay).y < 1.401);
assert.equal(playPhysicsClip(replay, 'absent', 1), false);
console.log('PASS weighted springs, controls, quality, legacy chains, collision, clip interpolation and release');
