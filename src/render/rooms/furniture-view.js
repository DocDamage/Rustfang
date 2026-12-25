// Draws the furniture of every room that has been broken into, and sends it flying. For show only, like the street's.
import { InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { CLUTTER } from '../../config/clutter.js';
import { ROOMS } from '../../config/rooms.js';
import { createRng } from '../../core/rng.js';
import { COLORS } from '../clutter/colors.js';
import { createMachineMaterial } from '../machine-material.js';
import { buildPieces } from '../shapes.js';
import { FURNITURE } from './furnish.js';
import * as flat from './furniture/flat.js';
import * as office from './furniture/office.js';
import * as shop from './furniture/shop.js';

const MODELS = { ...office, ...shop, ...flat };
const POOL = 70; // of each kind, drawn at once
const matrix = new Matrix4();
const pos = new Vector3();
const size = new Vector3(1, 1, 1);
const spin = new Quaternion();
const UP = new Vector3(0, 1, 0);

export function createFurnitureView(root, skins) {
  const rng = createRng(901);
  const material = createMachineMaterial(skins.map);
  const items = [];
  const meshes = Object.fromEntries(FURNITURE.map((kind) => {
    const mesh = new InstancedMesh(buildPieces(MODELS[kind].flat(4), COLORS, skins.layerOf), material, POOL);
    Object.assign(mesh, { count: 0, castShadow: true, receiveShadow: true, frustumCulled: false });
    root.add(mesh);
    return [kind, mesh];
  }));
  let sortWait = 0;

  function put(item) {
    if (item.slot < 0) return;
    const mesh = meshes[item.kind];
    mesh.setMatrixAt(item.slot, matrix.compose(pos.set(item.x, item.y, item.z), item.turn, size));
    mesh.instanceMatrix.needsUpdate = true;
  }

  /** Only rooms on show hold slots in the meshes. */
  function sort(isShown) {
    for (const mesh of Object.values(meshes)) mesh.count = 0;
    for (const item of items) {
      const mesh = meshes[item.kind];
      item.slot = isShown(item.room) && mesh.count < POOL ? mesh.count++ : -1;
      put(item);
    }
  }

  /** Whatever floor is left under an item: holes let things through to the storey below. */
  function floorUnder({ room, x, z }) {
    const { hull } = room;
    const { box: b, nx, nz, storeys } = hull;
    if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) return b.y0 > 1 ? b.y0 : 0.12;
    const square = Math.min(nx - 1, Math.floor(((x - b.x0) / (b.x1 - b.x0)) * nx))
      + Math.min(nz - 1, Math.floor(((z - b.z0) / (b.z1 - b.z0)) * nz)) * nx;
    let { k } = room;
    while (k > 0 && storeys[k - 1].holes.has(square)) k -= 1;
    return Math.max(storeys[k].low, 0.17);
  }

  function throwIt(item, vx, vy, vz, view) {
    const speed = Math.hypot(vx, vz);
    Object.assign(item, { vx: vx + rng.range(-3, 3), vy, vz: vz + rng.range(-3, 3), rate: 2.5 + speed * 0.2,
      loose: true, still: false });
    item.axis.set(vz + 0.01, rng.range(-3, 3), -vx).normalize();
    view.onKnock?.(item, speed);
  }

  function fly(item, dt) {
    const { box: b } = item.room.hull;
    const { gravity, bounce } = CLUTTER;
    item.vy -= gravity * dt;
    const [x, z] = [item.x + item.vx * dt, item.z + item.vz * dt];
    const inside = item.x > b.x0 && item.x < b.x1 && item.z > b.z0 && item.z < b.z1;
    // Walls keep it in, except where they are gone.
    if (inside && (x < b.x0 + 1 || x > b.x1 - 1) && !wayOut(item.room, x < b.x0 + 1 ? 'x-' : 'x+', z)) item.vx *= -0.4;
    else item.x = x;
    if (inside && (z < b.z0 + 1 || z > b.z1 - 1) && !wayOut(item.room, z < b.z0 + 1 ? 'z-' : 'z+', x)) item.vz *= -0.4;
    else item.z = z;
    item.y += item.vy * dt;
    item.turn.premultiply(spin.setFromAxisAngle(item.axis, item.rate * dt));
    const floor = floorUnder(item) + 0.3;
    if (item.y < floor && item.vy < 0) {
      item.y = floor;
      item.vy *= -bounce;
      item.vx *= 0.6;
      item.vz *= 0.6;
      item.rate *= 0.5;
      if (item.vy < 1.6) item.still = true;
    }
    put(item);
  }

  function wayOut({ hull, gone }, side, along) {
    const { box: b, nx, nz } = hull;
    const [from, long, count] = side[0] === 'x' ? [b.z0, b.z1 - b.z0, nz] : [b.x0, b.x1 - b.x0, nx];
    return gone[side].has(Math.floor(((along - from) / long) * count));
  }

  const hits = (item, b) => (b.x - item.x) ** 2 + (b.z - item.z) ** 2 < 1.9 && Math.abs(b.y - item.y) < 2.4
    && Math.hypot(b.vx, b.vy, b.vz) > CLUTTER.least;

  const view = {
    onKnock: null,
    /** Fills a room that has just been opened. */
    fill(room, places) {
      for (const p of places.slice(0, Math.max(0, ROOMS.furniture - items.length))) {
        items.push({ ...p, room, slot: -1, vx: 0, vy: 0, vz: 0, rate: 0, loose: false, still: true,
          turn: new Quaternion().setFromAxisAngle(UP, p.yaw), axis: new Vector3(1, 0, 0) });
      }
      sortWait = 0;
    },
    /** Blows everything near a point away from it. */
    scatter(room, x, y, z, reach, push) {
      for (const item of items) {
        if (item.room !== room) continue;
        const [dx, dz] = [item.x - x, item.z - z];
        const gap = Math.hypot(dx, dz) || 1;
        if (gap > reach) continue;
        const power = push * (1 - gap / (reach * 1.4));
        throwIt(item, (dx / gap) * power, 5 + power * 0.35, (dz / gap) * power, view);
      }
    },
    /** Lets whatever stood on a floor that has gone fall through it. */
    unsettle(hull) {
      for (const item of items) {
        if (item.room.hull !== hull || item.y <= floorUnder(item) + 0.5) continue;
        if (!item.loose || item.still) throwIt(item, rng.range(-2, 2), 2, rng.range(-2, 2), view);
      }
    },
    /** Clears a building, or all of them. */
    empty(id) {
      const kept = id === undefined ? [] : items.filter((item) => item.room.hull.group.id !== id);
      items.splice(0, items.length, ...kept);
      sortWait = 0;
      if (!kept.length) for (const mesh of Object.values(meshes)) mesh.count = 0;
    },
    update(dt, isShown, bodies) {
      if (!items.length) return;
      sortWait -= dt;
      if (sortWait <= 0) {
        sortWait = CLUTTER.sort;
        sort(isShown);
      }
      for (const item of items) {
        for (const b of bodies) {
          if (hits(item, b) && (item.still || !item.loose)) {
            throwIt(item, b.vx * 0.9, 5 + Math.hypot(b.vx, b.vz) * rng.range(0.08, 0.22), b.vz * 0.9, view);
          }
        }
        if (item.loose && !item.still) fly(item, dt);
      }
    },
  };
  return view;
}
