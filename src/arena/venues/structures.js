import { SHOW } from '../../config/spectacle.js';
import { covers, removeShape } from '../../physics/colliders.js';
import { leaveCurve } from '../../physics/ride.js';

export function impact(world, f, dx, dz, damage, hard = false) {
  if (!f.alive || !f.canBeHit()) return false;
  const force = (hard ? 21 : 10) / (Math.hypot(dx, dz) || 1);
  const hit = { time: world.time, from: null, damage, heavy: hard, stop: 0.07,
    vx: dx * force, vy: hard ? 9 : 3, vz: dz * force };
  const answer = f.guard(hit);
  if (answer !== 'hit' && answer !== 'broken') return false;
  f.takeHit(hit);
  return true;
}

export function breakNode(world, node, by) {
  if (!node?.active) return;
  const { colliders, place, fighters, events } = world;
  const { x, y, z } = node.part.piece;
  node.active = false;
  place.show.revision++;
  for (const f of fighters) {
    const b = f.body;
    if (b.ride.on && node.part.curves.includes(b.ride.curve)) {
      leaveCurve(b);
      b.grounded = false;
    }
    if (f.climb.active && node.shapes.includes(f.climb.shape)) f.climb.active = false;
    if (node.role === 'fuel' && Math.hypot(x - b.x, z - b.z, y - b.y) < SHOW.blast) {
      impact(world, f, b.x - x, b.z - z, 18, true);
    }
  }
  for (const shape of node.shapes) removeShape(colliders, shape);
  colliders.curves = colliders.curves.filter((c) => c.group !== node.group);
  events.emit('arenaBreak', { x, y, z, by, role: node.role });
  world.props.spawn(node.role === 'wreck' ? 'wheel' : 'chunk', x, y + 2, z, 2, 5, 3);
}

export function damageNode(world, node, amount, by) {
  if (!node?.active || node.role === 'lift' || node.pending) return;
  node.hp -= amount;
  if (node.role === 'gate' && node.hp > 0) node.jammed = true;
  if (node.hp > 0) return;
  if (['fuel', 'column', 'stand', 'scoreboard', 'loop'].includes(node.role)) {
    node.pending = world.time + SHOW.warning;
    node.by = by;
    world.events.emit('arenaWarning', { label: node.role.toUpperCase() + ' • GET CLEAR', node });
  } else breakNode(world, node, by);
}

function shift(node, amount, world) {
  if (node.offset === amount) return;
  const dy = amount - node.offset;
  const s = node.shapes[0];
  for (const f of world.fighters) {
    const b = f.body;
    if (!covers(s, b.x, b.z, b.radius)) continue;
    if (node.role === 'gate' && dy < 0 && b.y < s.minY && b.y + b.height > s.minY + dy) return;
    if (Math.abs(b.y - s.maxY) < 0.22 && b.grounded) b.y += dy;
    else if (node.role === 'lift' && dy > 0 && b.y < s.maxY && b.y + b.height >= s.minY) return;
  }
  s.minY += dy;
  s.maxY += dy;
  node.offset = amount;
}

export function structures(world, dt, show) {
  const { nodes } = world.place.show;
  const cycle = show.clock % SHOW.period;
  for (const node of nodes) {
    if (!node.active) continue;
    const p = node.part.piece;
    if (node.pending && world.time >= node.pending) {
      for (const f of world.fighters) {
        const b = f.body;
        if (node.role !== 'fuel' && Math.hypot(b.x - p.x, b.z - p.z) < 8 && Math.abs(p.y - b.y) < 8) {
          impact(world, f, b.x - p.x, b.z - p.z, 14, true);
        }
      }
      breakNode(world, node, node.by);
      continue;
    }
    if (node.role === 'lift') shift(node, -7.95 * (0.5 - 0.5 * Math.cos(cycle * Math.PI / 6)), world);
    if (node.role === 'gate' && !node.jammed) {
      const open = show.event || show.warning;
      shift(node, Math.max(0, Math.min(10, node.offset + (open ? 1 : -1) * dt * 8)), world);
      if ((node.offset >= 7) !== Boolean(node.open)) {
        node.open = node.offset >= 7;
        world.place.show.revision++;
      }
    }
    for (const f of world.fighters) {
      if (!f.alive) continue;
      const { wall } = f.body;
      if (wall.hit && wall.shape?.group === node.group && wall.speed > SHOW.impact) {
        damageNode(world, node, wall.speed * f.def.mass, f);
      }
    }
  }
}
