// Damage to buildings that stay up: glass breaks, signs drop, and holes open in the walls. It all lasts.
import { BufferAttribute, BufferGeometry, Mesh, Quaternion, Vector3 } from 'three';
import { LOOK } from '../../config/look.js';

const GLASS_REACH = 1.7;
const HOLE_POWER = 4;
const HOLE_MOST = 3.6;
const SIGN_STRENGTH = 4;
const LOOSE = 26; // most signs lying about at once
const GRAVITY = 30;
const turn = new Quaternion();
const face = { d: Infinity, nx: 0, ny: 0, nz: 0, x: 0, y: 0, z: 0 };

/** The wall or roof of a building closest to a point. */
function nearestFace(boxes, x, y, z) {
  face.d = Infinity;
  const offer = (d, nx, ny, nz, px, py, pz) => {
    if (d < face.d) Object.assign(face, { d, nx, ny, nz, x: px, y: py, z: pz });
  };
  for (const b of boxes) {
    if (b.kind !== 'building' || y > b.y1 + 2) continue;
    const inX = x > b.x0 - 1.5 && x < b.x1 + 1.5;
    const inZ = z > b.z0 - 1.5 && z < b.z1 + 1.5;
    const low = Math.min(Math.max(y, 0.9), b.y1 - 0.6);
    if (inZ) {
      const pz = Math.min(Math.max(z, b.z0 + 0.7), b.z1 - 0.7);
      offer(Math.abs(x - b.x0), -1, 0, 0, b.x0, low, pz);
      offer(Math.abs(x - b.x1), 1, 0, 0, b.x1, low, pz);
    }
    if (inX) {
      const px = Math.min(Math.max(x, b.x0 + 0.7), b.x1 - 0.7);
      offer(Math.abs(z - b.z0), 0, 0, -1, px, low, b.z0);
      offer(Math.abs(z - b.z1), 0, 0, 1, px, low, b.z1);
    }
    if (inX && inZ) offer(Math.abs(y - b.y1), 0, 1, 0, x, b.y1 + 0.04, z);
  }
  return face;
}

/** Remembers part of a building's geometry before it changes, so it can be put back for the next match. */
export function saveSlice(item, name, first, count) {
  const attribute = item.mesh.geometry.attributes[name];
  const size = attribute.itemSize;
  const at = first * size;
  (item.saved ??= []).push({ name, at, data: attribute.array.slice(at, at + count * size) });
  attribute.needsUpdate = true;
  return attribute;
}

/** `items` are the buildings on show, each with its { group, mesh }. */
export function createWallDamage(root, items, scars, material) {
  const loose = [];

  function breakGlass(item, mark) {
    mark.done = true;
    const uv = saveSlice(item, 'uv', mark.first, mark.count);
    const [u0, v0, u1, v1] = mark.broken;
    [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(([u, v], i) => uv.setXY(mark.first + i, u, v));
  }

  /** Cuts a sign out of its wall and lets it fall. */
  function drop(item, mark, push) {
    mark.done = true;
    const from = item.mesh.geometry;
    const { first, count } = mark;
    const geo = new BufferGeometry();
    for (const name of ['position', 'normal', 'color', 'uv']) {
      const { array, itemSize } = from.attributes[name];
      geo.setAttribute(name, new BufferAttribute(array.slice(first * itemSize, (first + count) * itemSize), itemSize));
    }
    geo.setIndex(Array.from({ length: (count / 4) * 6 }, (_, i) => Math.floor(i / 6) * 4 + [0, 1, 2, 0, 2, 3][i % 6]));
    geo.translate(-mark.x, -mark.y, -mark.z);
    const position = saveSlice(item, 'position', first, count);
    for (let i = 0; i < count; i++) position.setXYZ(first + i, mark.x, mark.y, mark.z);
    const mesh = new Mesh(geo, material);
    mesh.castShadow = true;
    mesh.position.set(mark.x, mark.y, mark.z);
    root.add(mesh);
    loose.push({ mesh, v: new Vector3(push.x * 3, 2, push.z * 3), axis: new Vector3(push.z, 0.3, -push.x).normalize(),
      rate: 2 + (mark.first % 5) * 0.4, still: false });
    if (loose.length > LOOSE) remove(loose.shift());
  }

  function remove({ mesh }) {
    root.remove(mesh);
    mesh.geometry.dispose();
  }

  return {
    /** `s` is a scar event: { x, y, z, radius, power }. */
    hit(s) {
      for (const item of items) {
        const { group } = item;
        const reach = s.radius + 2;
        if (item.gone || !group || s.x < group.minX - reach || s.x > group.maxX + reach || s.z < group.minZ - reach
          || s.z > group.maxZ + reach || s.y > group.maxY + reach) continue;
        const wall = nearestFace(group.boxes, s.x, s.y, s.z);
        if (wall.d > reach) continue;
        for (const mark of item.mesh.geometry.userData.marks) {
          if (mark.done) continue;
          const gap = Math.hypot(mark.x - s.x, mark.y - s.y, mark.z - s.z);
          if (mark.kind === 'glass') {
            if (gap < GLASS_REACH + s.radius * 0.6) breakGlass(item, mark);
          } else if (gap < s.radius + 1.6) {
            mark.harm = (mark.harm ?? 0) + s.power;
            if (mark.harm >= SIGN_STRENGTH) drop(item, mark, { x: wall.nx, z: wall.nz });
          }
        }
        if (s.power < HOLE_POWER) continue;
        const wide = Math.min(HOLE_MOST, 0.55 + s.power * 0.05 + s.radius * 0.22);
        if (scars.grow(wall.x, wall.y, wall.z, wide, HOLE_MOST)) continue;
        scars.add('crater', { ...wall, size: wide, roll: s.x * 3 + s.z, group: group.id,
          hex: LOOK.walls[group.style ?? 0] });
        if (item.show < 1) scars.show(group.id, false);
      }
    },
    update(dt) {
      for (const bit of loose) {
        if (bit.still) continue;
        const { mesh, v } = bit;
        v.y -= GRAVITY * dt;
        mesh.position.addScaledVector(v, dt);
        mesh.quaternion.premultiply(turn.setFromAxisAngle(bit.axis, bit.rate * dt));
        if (mesh.position.y > 0.45 || v.y > 0) continue;
        mesh.position.y = 0.45;
        v.multiplyScalar(0.4);
        v.y *= -0.7;
        bit.rate *= 0.4;
        bit.still = v.y < 1;
      }
    },
    /** The ground under some of the signs has gone. */
    forget(inside) {
      for (let i = loose.length - 1; i >= 0; i--) {
        const { x, z } = loose[i].mesh.position;
        if (inside(x, z)) loose.splice(i, 1).forEach(remove);
      }
    },
    /** Puts every window, sign and wall back. */
    reset() {
      loose.splice(0).forEach(remove);
      for (const item of items) {
        if (!item.saved) continue;
        const { attributes, userData } = item.mesh.geometry;
        for (const { name, at, data } of item.saved.reverse()) {
          attributes[name].array.set(data, at);
          attributes[name].needsUpdate = true;
        }
        item.saved = null;
        for (const mark of userData.marks) {
          mark.done = false;
          mark.harm = 0;
        }
      }
    },
  };
}
