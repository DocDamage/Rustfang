// A wrecked machine comes apart into its own pieces, which bounce, settle and lie where they fell. Whoever finished it
// may have had other ideas: those are in the wrecks folder.
import { Matrix4, Quaternion, Vector3 } from 'three';
import { createRng } from '../core/rng.js';
import { groundAt } from '../physics/queries.js';
import { WAYS } from './wrecks/ways.js';

const GRAVITY = 34;
const REST = 6; // seconds before what is left sinks away
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3();
const turn = new Quaternion();
const axis = new Vector3();
const ground = { y: 0, slopeX: 0, slopeZ: 0 };

/** `own` counts the bones that belong to the machine itself; after those come parts from the garage. */
export function createWreck(bones, world, own) {
  const rng = createRng(bones.length * 7 + 1);
  const bits = bones.map(() => ({ p: new Vector3(), q: new Quaternion(), s: new Vector3(), v: new Vector3(),
    axis: new Vector3(), rate: 0, floor: 0, still: false }));
  let time = 0;
  let way = null;

  /** One loose piece falls, bounces and stops. */
  function drop(bit, dt) {
    if (bit.still) return;
    bit.v.y -= GRAVITY * dt;
    bit.p.addScaledVector(bit.v, dt);
    bit.q.premultiply(turn.setFromAxisAngle(axis.copy(bit.axis), bit.rate * dt));
    if (bit.p.y >= bit.floor + 0.3 || bit.v.y >= 0) return;
    bit.floor = groundAt(world.colliders, bit.p.x, bit.p.z, bit.floor + 0.5, 0, 0.2, ground).y;
    bit.p.y = Math.max(bit.p.y, bit.floor + 0.3);
    bit.v.y *= -0.34;
    bit.v.x *= 0.55;
    bit.v.z *= 0.55;
    bit.rate *= 0.45;
    bit.still = bit.v.y < 1.2 && bit.p.y < bit.floor + 0.4;
  }

  const wreck = {
    on: false,
    /** `middle` is the machine's own place and heading, and `killer` the picture of whoever did this, if anyone. */
    burst(f, middle, killer = null) {
      wreck.on = true;
      time = 0;
      const { vx, vz } = f.body;
      bones.forEach((bone, i) => {
        const bit = bits[i];
        bone.matrixWorld.decompose(bit.p, bit.q, bit.s);
        bit.v.set(bit.p.x - middle.x, 0, bit.p.z - middle.z);
        const away = bit.v.length() || 1;
        bit.v.multiplyScalar(rng.range(5, 14) / away);
        bit.v.x += vx * 0.45 + rng.range(-4, 4);
        bit.v.z += vz * 0.45 + rng.range(-4, 4);
        bit.v.y = rng.range(6, 21);
        bit.axis.set(rng.range(-1, 1), rng.range(-1, 1), rng.range(-1, 1)).normalize();
        bit.rate = rng.range(3, 13);
        bit.floor = groundAt(world.colliders, bit.p.x, bit.p.z, bit.p.y + 1, 0, 0.2, ground).y;
        bit.still = false;
      });
      const begin = killer && WAYS[f.fate?.way];
      way = begin ? begin({ bits, bones, own, middle, killer, rng, drop, floor: f.body.y }) : null;
    },
    clear() {
      wreck.on = false;
      way = null;
    },
    update(dt) {
      time += dt;
      if (way) {
        way.update(dt, time);
        return;
      }
      const sink = Math.max(0, time - REST) * 0.6;
      bits.forEach((bit, i) => {
        drop(bit, dt);
        pos.copy(bit.p).y -= sink;
        bones[i].matrixWorld.copy(matrix.compose(pos, bit.q, size.copy(bit.s)));
      });
    },
    get gone() { return way ? way.gone?.(time) ?? false : time > REST + 3; },
  };
  return wreck;
}
