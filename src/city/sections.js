// Small buildings: a row of sections, each of which a car can smash through or missiles can knock down.
import { SMALL } from '../config/ruin.js';
import { removeShape } from '../physics/colliders.js';

const TOUCH = 0.4;

const nameOf = (group) => group.name.split('/')[0];
export const isSection = (group) => group.name.includes('/');

export function createSections(world) {
  const { city } = world.place;
  const byGroup = new Map();
  for (const group of city.groups) {
    if (isSection(group)) byGroup.set(group.id, { group, box: group.boxes[0], strength: SMALL.strength, down: false });
  }

  /** Ropes tied under a bridge go with it. */
  function dropRopes(s) {
    const { ropes } = world.perches;
    const kept = ropes.filter((r) => r.x < s.minX || r.x > s.maxX || r.z < s.minZ || r.z > s.maxZ);
    if (kept.length === ropes.length) return;
    for (const f of world.fighters) if (f.swing.kind === 'rope' && !kept.includes(f.swing.bar)) f.swing.kind = '';
    world.perches = { ...world.perches, ropes: kept };
    world.events.emit('perches', world.perches);
  }

  /** Whatever stood on the section, or hung from its wall, comes down with it. */
  function clearAway(section) {
    const { box: b } = section;
    const over = (s) => s.minX < b.x1 - TOUCH && s.maxX > b.x0 + TOUCH && s.minZ < b.z1 - TOUCH && s.maxZ > b.z0 + TOUCH
      && s.minY > b.y1 - TOUCH;
    const hung = (s) => s.minY > 5 && s.maxY <= b.y1 + 1 && city.groups[s.group]?.boxes[0]?.kind === 'bridge'
      && s.minX < b.x1 + TOUCH && s.maxX > b.x0 - TOUCH && s.minZ < b.z1 + TOUCH && s.maxZ > b.z0 - TOUCH;
    for (const s of [...world.colliders.list]) {
      if (s.group === section.group.id) removeShape(world.colliders, s);
      else if (over(s) || hung(s)) {
        removeShape(world.colliders, s);
        dropRopes(s);
        world.events.emit('fell', { group: s.group, shape: s, bridge: !over(s) });
      }
    }
  }

  return {
    byGroup,
    /** The small building whose roof is right under a body, if any. */
    under(b) {
      for (const { group, box, down } of byGroup.values()) {
        if (!down && Math.abs(b.y - box.y1) < 0.4 && b.x > box.x0 && b.x < box.x1 && b.z > box.z0 && b.z < box.z1) {
          return group;
        }
      }
      return null;
    },
    /** Brings a section down. Returns false when it already is. */
    smash(id, by, vx = 0, vz = 0) {
      const section = byGroup.get(id);
      if (!section || section.down) return false;
      section.down = true;
      clearAway(section);
      world.events.emit('smashed', { group: section.group, name: nameOf(section.group), box: section.box, by, vx, vz });
      return true;
    },
    /** Forgets every small building whose block is going under. */
    abandon(inside) {
      for (const [id, { box: b }] of [...byGroup]) if (inside((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2)) byGroup.delete(id);
    },
    hurt(x, y, z, radius, power, by) {
      let fell = false;
      for (const [id, section] of byGroup) {
        const { box: b } = section;
        if (section.down || x < b.x0 - radius || x > b.x1 + radius || z < b.z0 - radius || z > b.z1 + radius
          || y > b.y1 + radius) continue;
        section.strength -= power;
        if (section.strength <= 0) fell = this.smash(id, by) || fell;
      }
      return fell;
    },
  };
}
