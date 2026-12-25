// Shows the inside of every building that has been broken into, and the holes that lead there.
import { Mesh } from 'three';
import { ROOMS } from '../../config/rooms.js';
import { wallGrid } from '../../city/hull.js';
import { createQuadBuilder } from '../quad-builder.js';
import { cutHole } from './hole.js';
import { furnish } from './furnish.js';
import { createFurnitureView } from './furniture-view.js';
import { drawRoom } from './shell.js';

const OUT = 1.9; // how far signs and ledges stand out from a wall
const IN = 0.45;
const EDGE = 0.12; // the light indoors stops just short of the outside

/** The part of the outside that goes when bays of a wall break. */
function wallRegion({ storey: s, side, bays }) {
  const { box: b } = s.hull;
  const { from, each } = wallGrid(s.hull, side);
  const [a0, a1] = [from + bays[0] * each, from + (bays.at(-1) + 1) * each];
  const region = { y0: s.low - 0.02, y1: s.high };
  if (side === 'x+') return { ...region, x0: b.x1 - IN, x1: b.x1 + OUT, z0: a0, z1: a1 };
  if (side === 'x-') return { ...region, x0: b.x0 - OUT, x1: b.x0 + IN, z0: a0, z1: a1 };
  if (side === 'z+') return { ...region, x0: a0, x1: a1, z0: b.z1 - IN, z1: b.z1 + OUT };
  return { ...region, x0: a0, x1: a1, z0: b.z0 - OUT, z1: b.z0 + IN };
}

function roofRegions({ storey: s, squares }) {
  const { box: b, nx, nz } = s.hull;
  const w = (b.x1 - b.x0) / nx;
  const d = (b.z1 - b.z0) / nz;
  return squares.map((n) => {
    const [i, j] = [n % nx, Math.floor(n / nx)];
    return { x0: b.x0 + i * w, x1: b.x0 + (i + 1) * w, y0: s.high - 0.3, y1: s.high + 1.6, z0: b.z0 + j * d,
      z1: b.z0 + (j + 1) * d };
  });
}

/**
 * `itemOf(id)` finds a building's entry among the drawn ones, and `steady(id, change)` runs a change to its mesh with
 * the tower's sagging taken out of it.
 */
export function createRoomsView({ root, rootAt }, itemOf, steady, scars, solid, skins, world) {
  const shells = new Map(); // storey to { mesh, stale }
  const furniture = createFurnitureView(root, skins);
  const holes = [];
  const lit = []; // boxes of the rooms on show, nearest first

  function touch(s) {
    if (!shells.has(s)) shells.set(s, { mesh: null, stale: true });
    shells.get(s).stale = true;
  }

  function draw(s, shell) {
    const q = createQuadBuilder();
    drawRoom(q, s);
    if (shell.mesh) shell.mesh.geometry.dispose();
    else {
      shell.mesh = new Mesh(undefined, solid);
      shell.mesh.receiveShadow = true;
      const { box: b } = s.hull;
      rootAt((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2).add(shell.mesh);
    }
    shell.mesh.geometry = q.build();
    shell.stale = false;
  }

  function remove(s, { mesh }) {
    shells.delete(s);
    if (!mesh) return;
    mesh.parent.remove(mesh);
    mesh.geometry.dispose();
  }

  const on = {
    roomOpen(s) {
      touch(s);
      furniture.fill(s, furnish(s, Math.max(s.low, 0.17)));
    },
    breach(e) {
      touch(e.storey);
      holes.push({ id: e.storey.hull.group.id, regions: [wallRegion(e)] });
      if (!e.leaving) furniture.scatter(e.storey, e.x, e.y, e.z, 5.5, 20);
    },
    punch(e) {
      const { storey: s } = e;
      const { hull } = s;
      touch(s);
      const above = hull.storeys[s.k + 1];
      if (above) {
        if (shells.has(above)) touch(above);
      } else holes.push({ id: hull.group.id, regions: roofRegions(e) });
      furniture.unsettle(hull);
      furniture.scatter(s, e.x, e.y, e.z, 4.5, 14);
    },
    roomsGone(id) {
      furniture.empty(id);
      for (const [s, shell] of [...shells]) if (s.hull.group.id === id) remove(s, shell);
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  function cutAll() {
    for (const { id, regions } of holes.splice(0)) {
      const item = itemOf(id);
      if (!item || item.gone) continue;
      steady(id, () => {
        for (const region of regions) {
          cutHole(item, region);
          scars.rub(region);
        }
      });
    }
  }

  return {
    furniture, lit,
    /** `hero` is where the player is, `eye` where the camera is. */
    update(dt, eye, hero) {
      if (holes.length) cutAll();
      lit.length = 0;
      if (!shells.size) return;
      const at = world.ruin?.hulls.roomAt(hero.x, hero.y, hero.z);
      for (const [s, shell] of shells) {
        const { hull, k } = s;
        const { box: b } = hull;
        const far = Math.hypot(Math.max(b.x0 - eye.x, 0, eye.x - b.x1), Math.max(b.z0 - eye.z, 0, eye.z - b.z1));
        const mine = at?.hull === hull;
        const thin = itemOf(hull.group.id)?.show < 1;
        // Floors over the player's head would be in the camera's way.
        const over = mine && k > at.k && eye.y > at.high - 1.2;
        shell.shown = far < ROOMS.seen && (mine ? !over : !thin);
        if (shell.shown && !shell.sunk) lit.push({ far, x0: b.x0 + EDGE, x1: b.x1 - EDGE, y0: s.low - 0.1,
          y1: s.high - 0.05,
          z0: b.z0 + EDGE, z1: b.z1 - EDGE });
        if (shell.shown && shell.stale) draw(s, shell);
        if (shell.mesh) shell.mesh.visible = shell.shown;
      }
      lit.sort((p, q) => p.far - q.far);
      furniture.update(dt, (s) => shells.get(s)?.shown, bodies());
    },
    /** Buildings on their way down keep their rooms, but nothing in them moves any more. */
    forget(inside) {
      for (const [{ hull }, shell] of shells) {
        const { box: b } = hull;
        if (!inside((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2)) continue;
        shell.sunk = true;
        furniture.empty(hull.group.id);
      }
    },
    reset() {
      holes.length = 0;
      furniture.empty();
      for (const [s, shell] of [...shells]) remove(s, shell);
    },
  };

  /** Everything that can knock furniture over. */
  function bodies() {
    return [...world.fighters.filter((f) => f.alive), ...world.dummies.filter((d) => d.state === 'air')]
      .map((one) => one.body);
  }
}
