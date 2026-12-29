// A fixed set of flying bits drawn in one call. Nothing is allocated while playing.
import {
  Color, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, Quaternion, Vector3,
} from 'three';
import { clamp01 } from '../core/maths.js';

const matrix = new Matrix4();
const pos = new Vector3();
const scale = new Vector3();
const quat = new Quaternion();
const roll = new Quaternion();
const axis = new Vector3();
const color = new Color();
const AHEAD = new Vector3(0, 0, 1);

const CLOSE = [1.5, 5]; // metres from the camera: bits shrink away between these, so nothing ever fills the view

/** Turns a bit: `eye` faces the camera, `way` points where it is flying, and `spin` tumbles. */
const AIMS = {
  spin: (b) => quat.setFromAxisAngle(axis.set(b.ax, b.ay, b.az), b.turn),
  eye: (b, camera) => b.driverPlume
    ? quat.setFromUnitVectors(AHEAD,axis.set(b.vx,b.vy,b.vz).normalize())
    : quat.copy(camera.quaternion).multiply(roll.setFromAxisAngle(AHEAD, b.turn)),
  way: (b) => quat.setFromUnitVectors(AHEAD, axis.set(b.vx, b.vy + 0.001, b.vz).normalize()),
};

/**
 * `shape(k, bit, scale)` sets the scale for a bit at life fraction k (1 fresh, 0 gone). `hold` is how long each drawing
 * stays up, in seconds, for animation that is choppy on purpose. `cell(k, bit)` picks the drawing from a sheet, and
 * `shy` bits get out of the camera's way.
 */
export function createPool(geometry, material, count, { shape, aim = 'spin', hold = 0, cell = null, onFloor = null,
  shy = true }) {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.count = 0;
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2; // in front of the sound words
  const cells = cell && new InstancedBufferAttribute(new Float32Array(count), 1);
  if (cells) geometry.setAttribute('cell', cells);
  const bits = Array.from({ length: count }, (_, i) => ({
    i, slot: -1, tint: 0xffffff, life: 0, span: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
      size: 0, gravity: 0, drag: 0, floor: -1e9,
    ax: 1, ay: 0, az: 0, turn: 0, spin: 0, fresh: false, frame: 0, kind: 0,
  }));
  for (let i = 0; i < count; i++) {
    mesh.setMatrixAt(i, matrix.makeScale(0, 0, 0));
    mesh.setColorAt(i, color.setHex(0xffffff));
  }
  const turned = AIMS[aim];
  let next = 0;
  let recolored = false;
  let wait = 0;

  function draw(b, camera) {
    const i = b.slot;
    const k = b.life / b.span;
    shape(k, b, scale);
    const eye = camera.position;
    const gap = shy ? Math.hypot(b.x - eye.x, b.y - eye.y, b.z - eye.z) - b.size : CLOSE[1];
    if (gap < CLOSE[1]) scale.multiplyScalar(clamp01((gap - CLOSE[0]) / (CLOSE[1] - CLOSE[0])));
    turned(b, camera);
    mesh.setMatrixAt(i, matrix.compose(pos.set(b.x, b.y, b.z), quat, scale));
    if (cells) cells.array[i] = cell(k, b);
    b.frame += 1;
  }

  return {
    mesh,
    /** Takes the oldest bit and returns it for the caller to aim. */
    take(hex, x, y, z, size, span) {
      const bit = bits[next];
      next = (next + 1) % count;
      Object.assign(bit, { life: span, span, x, y, z, vx: 0, vy: 0, vz: 0, size, gravity: 0, drag: 0, floor: -1e9,
        fresh: true, frame: bit.i });
      bit.tint = hex;
      recolored = true;
      return bit;
    },
    update(dt, camera) {
      wait -= dt;
      const redraw = wait <= 0;
      if (redraw) wait = Math.max(0, hold + Math.max(wait, -hold));
      if (!mesh.count && !recolored) return;
      let moved = false;
      let live = 0;
      for (const b of bits) {
        if (b.life <= 0) continue;
        b.life -= dt;
        const slow = Math.max(0, 1 - b.drag * dt);
        b.vx *= slow;
        b.vz *= slow;
        b.vy = b.vy * slow - b.gravity * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        if (b.y < b.floor && b.life > 0) {
          b.y = b.floor;
          onFloor?.(b);
          b.vy *= -(b.restitution??.42);
          b.vx *= 0.7;
          b.vz *= 0.7;
          b.spin *= b.restitution ? .28 : .6;
        }
        b.turn += b.spin * dt;
        if (b.life <= 0) { moved = true; continue; }
        // Pack live particles at the front, retaining held frames when a slot is unchanged.
        const old = b.slot;
        b.slot = live++;
        if (old !== b.slot || b.fresh) {
          mesh.setColorAt(b.slot, color.setHex(b.tint));
          recolored = moved = true;
        }
        if (!redraw && !b.fresh && old === b.slot) continue;
        b.fresh = false;
        moved = true;
        draw(b, camera);
      }
      mesh.count = live;
      if (!moved) return;
      mesh.instanceMatrix.needsUpdate = true;
      if (cells) cells.needsUpdate = true;
      if (recolored) mesh.instanceColor.needsUpdate = true;
      recolored = false;
    },
  };
}
