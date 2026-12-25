// Every building with an inside: who is in which room, and what it takes to open a wall or a floor.
import { ROOMS } from '../config/rooms.js';
import { queryArea } from '../physics/colliders.js';
import { baysNear, createHull, reshape, SIDES, squaresNear } from './hull.js';

const near = [];
const inside = (b, x, z, pad = 0) => x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad;
const PLANES = { 'x+': (b, x) => x - b.x1, 'x-': (b, x) => x - b.x0, 'z+': (b, x, z) => z - b.z1,
  'z-': (b, x, z) => z - b.z0 };
const gapTo = (b, side, x, z) => Math.abs(PLANES[side](b, x, z));
const nearestSide = (b, x, z) => Object.keys(PLANES).reduce((a, c) => (gapTo(b, c, x, z) < gapTo(b, a, x, z) ? c : a));
const hasInside = (group) => group.name && !group.name.includes('/') && !group.name.startsWith('ring-');

export function createHulls(world) {
  let list = world.place.city.groups.filter(hasInside).flatMap((group) =>
    group.boxes.filter((b) => b.kind === 'building').map((b) => createHull(group, b)));

  /** The storey at a height, whether or not it is open. */
  const storeyAt = (hull, y) => hull.storeys.find((s) => y < s.high) ?? hull.storeys.at(-1);

  /** Is something else in the way right behind this wall? */
  function blocked(hull, x, y, z) {
    const n = queryArea(world.colliders, x - 0.6, z - 0.6, x + 0.6, z + 0.6, near);
    for (let i = 0; i < n; i++) {
      if (!hull.shapes.includes(near[i]) && near[i].minY < y + 1 && near[i].maxY > y - 1) return true;
    }
    return Math.max(Math.abs(x), Math.abs(z)) > world.colliders.limit - 1;
  }

  function open(s) {
    if (s.open) return;
    s.open = true;
    world.events.emit('roomOpen', s);
  }

  /** Opens the bays of one wall around a point. Returns false when they were open already. */
  function breakBays(s, side, along, detail) {
    const bays = baysNear(s.hull, side, along).filter((i) => !s.gone[side].has(i));
    open(s);
    if (!bays.length) return false;
    for (const i of bays) s.gone[side].add(i);
    reshape(world.colliders, s.hull);
    world.events.emit('breach', { storey: s, side, bays, ...detail });
    return true;
  }

  const hulls = {
    get list() { return list; },
    /** The open room around a point, or null. */
    roomAt(x, y, z) {
      for (const hull of list) {
        if (!inside(hull.box, x, z) || y < hull.box.y0 - 0.2 || y >= hull.box.y1 - 0.2) continue;
        const s = storeyAt(hull, y + 0.2);
        if (s.open) return s;
      }
      return null;
    },
    /** The four walls around somebody in a room. `shut` ones have something solid right behind them. */
    waysOut({ hull }, x, y, z) {
      const { box: b } = hull;
      return Object.keys(SIDES).map((side) => {
        const [nx, nz] = SIDES[side];
        const bx = nx ? (nx > 0 ? b.x1 : b.x0) + nx * 1.6 : x;
        const bz = nz ? (nz > 0 ? b.z1 : b.z0) + nz * 1.6 : z;
        return { side, nx, nz, gap: gapTo(b, side, x, z), shut: blocked(hull, bx, y + 2, bz) };
      });
    },
    /**
     * Breaks through the wall that `body` has just run into, either way. The body ends up at a height where it fits
     * through. Returns false when the wall holds.
     */
    burst(body, by) {
      const { wall } = body;
      const { nx, nz } = wall;
      if (!wall.shape || Math.abs(nx) + Math.abs(nz) > 1.01) return false;
      const reach = body.radius + body.axle + 0.3;
      const x = body.x - nx * reach;
      const z = body.z - nz * reach;
      const hull = list.find((h) => h.shapes.includes(wall.shape));
      if (!hull || !inside(hull.box, x, z, 0.3)) return false;
      const { box: b } = hull;
      const leaving = inside(b, body.x, body.z);
      const way = leaving ? -1 : 1;
      let side = Object.keys(SIDES).find((k) => SIDES[k][0] === nx * way && SIDES[k][1] === nz * way);
      // Clipping the edge of a hole: it is the wall with the hole in it that gives way.
      if (gapTo(b, side, body.x, body.z) > reach + ROOMS.wall) side = nearestSide(b, x, z);
      const s = storeyAt(hull, body.y + body.height * 0.5);
      const [ox, oz] = SIDES[side];
      const out = { x: ox ? (ox > 0 ? b.x1 : b.x0) : body.x, z: oz ? (oz > 0 ? b.z1 : b.z0) : body.z };
      const y = Math.max(s.low, Math.min(body.y, s.high - ROOMS.slab - body.height - 0.05));
      const detail = { x: out.x, y: y + 2.2, z: out.z, nx: ox, nz: oz, leaving, by };
      if (leaving) {
        const beyond = { x: out.x + ox * 1.6, z: out.z + oz * 1.6 };
        const next = list.find((h) => h !== hull && inside(h.box, beyond.x, beyond.z) && y >= h.box.y0 - 0.1
          && y < h.box.y1 - 4);
        // Buildings that share a wall open into each other.
        if (next) {
          const other = Object.keys(SIDES).find((k) => SIDES[k][0] === -ox && SIDES[k][1] === -oz);
          breakBays(storeyAt(next, y + 1), other, ox ? body.z : body.x, { ...detail, nx: -ox, nz: -oz, inner: true });
        } else if (blocked(hull, beyond.x, y + 2, beyond.z)) return false;
      }
      breakBays(s, side, ox ? body.z : body.x, detail);
      body.y = y;
      return true;
    },
    /** Opens the floor or roof somebody has just hit. Returns false when there is nothing underneath to fall into. */
    punch(x, y, z, by) {
      for (const hull of list) {
        if (!inside(hull.box, x, z)) continue;
        const s = hull.storeys.find((o) => Math.abs(o.high - y) < 0.3);
        if (!s) continue;
        const squares = squaresNear(hull, x, z).filter((i) => !s.holes.has(i));
        open(s);
        for (const i of squares) s.holes.add(i);
        reshape(world.colliders, hull);
        world.events.emit('punch', { storey: s, squares, x, y, z, by });
        return true;
      }
      return false;
    },
    /** An explosion against an outside wall. */
    blast(x, y, z, by) {
      for (const hull of list) {
        const { box: b } = hull;
        if (!inside(b, x, z, 1.4) || y < b.y0 || y > b.y1 - 1) continue;
        const side = nearestSide(b, x, z);
        if (gapTo(b, side, x, z) > 1.6) continue;
        const [nx, nz] = SIDES[side];
        const s = storeyAt(hull, y);
        if (!s.open && blocked(hull, x + nx * 1.4, y, z + nz * 1.4)) return false;
        return breakBays(s, side, nx ? z : x, { x, y, z, nx, nz, leaving: false, by });
      }
      return false;
    },
    /** Forgets every building whose block is going under. The rooms in them stay as they are. */
    abandon(inside) {
      list = list.filter(({ box: b }) => !inside((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2));
    },
    /** Forgets a building that is coming down. */
    drop(id) {
      list = list.filter((hull) => hull.group.id !== id);
      world.events.emit('roomsGone', id);
    },
  };
  return hulls;
}
