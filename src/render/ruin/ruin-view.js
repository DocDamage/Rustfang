// Listens to the city breaking and keeps the picture in step: walls, sections of small buildings, and the towers.
import { Mesh } from 'three';
import { LOOK } from '../../config/look.js';
import { createRng } from '../../core/rng.js';
import { createQuadBuilder } from '../quad-builder.js';
import { forgetHoles } from '../rooms/hole.js';
import { createRoomsView } from '../rooms/rooms-view.js';
import { heap } from './debris.js';
import { createScarsView } from './scars-view.js';
import { createTowerView } from './tower-view.js';
import { createWallDamage } from './wall-damage.js';

const FLOOR = 0.12; // rubble lies on the pavement

/**
 * `rootAt(x, z)` is the node that carries the block at a point. `buildings` is the city view's list of things that can
 * thin out. Stumps and wrecks join it while they stand.
 */
export function createRuinView({ root, rootAt, blockAt }, buildings, atlas, solid, skins, world) {
  const whole = [...buildings];
  const byGroup = new Map(whole.map((item) => [item.group.id, item]));
  const scars = createScarsView(root);
  const walls = createWallDamage(root, whole, scars, solid);
  const towers = new Map(world.place.plan.towers.map((name) => {
    const item = whole.find((one) => one.group.name === name);
    return [item.group.id, createTowerView({ rootAt, blockAt }, item, buildings, scars, atlas, solid)];
  }));
  const heaps = new Map();
  const itemOf = (id) => byGroup.get(id);
  const steady = (id, change) => (towers.has(id) ? towers.get(id).steady(change) : change());
  const rooms = createRoomsView({ root, rootAt }, itemOf, steady, scars, solid, skins, world);

  function hide(id) {
    const item = byGroup.get(id);
    if (!item) return;
    item.gone = true;
    item.mesh.visible = false;
    item.outline.visible = false;
    scars.show(id, false);
  }

  /** What stays on the ground where a section stood. Kept for the next match once it has been built. */
  function pileUp(group, b) {
    if (!heaps.has(group.id)) {
      const q = createQuadBuilder();
      if (!b.round) heap(q, b, LOOK.walls[b.style], createRng(group.id * 131 + 7), FLOOR);
      const mesh = new Mesh(q.build(), solid);
      mesh.receiveShadow = true;
      rootAt((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2).add(mesh);
      heaps.set(group.id, mesh);
    }
    heaps.get(group.id).visible = true;
  }

  const on = {
    scar: (s) => !(world.sinking?.at(s.x, s.z)?.drop > 0) && walls.hit(s),
    smashed({ group, box }) {
      hide(group.id);
      pileUp(group, box);
    },
    fell: ({ group }) => hide(group),
    towerHurt: (t) => towers.get(t.group.id).hurt(t),
    towerGroans: (t) => towers.get(t.group.id).groan(t),
    blockFalls({ i }) {
      const inside = (x, z) => blockAt(x, z) === i;
      walls.forget(inside);
      rooms.forget(inside);
    },
  };
  for (const [name, fn] of Object.entries(on)) world.events.on(name, fn);

  return {
    /** A building has thinned out, or come back. */
    onFade: (id, shown) => scars.show(id, shown),
    rooms,
    update(dt, eye, points) {
      walls.update(dt);
      for (const tower of towers.values()) tower.update(dt, eye, points);
      rooms.update(dt, eye, points[0]);
    },
    /** Block `i` has gone down by another `step` metres. */
    lower: (i, step) => scars.lower((x, z) => blockAt(x, z) === i, step),
    /** Puts the whole city back as it was. */
    reset() {
      rooms.reset();
      walls.reset();
      for (const tower of towers.values()) tower.reset();
      scars.clear();
      for (const mesh of heaps.values()) mesh.visible = false;
      buildings.splice(0, buildings.length, ...whole);
      for (const item of whole) {
        forgetHoles(item);
        item.gone = false;
        item.show = 1;
        item.mesh.material = item.solid;
        item.mesh.visible = true;
        item.outline.visible = false;
      }
    },
  };
}
