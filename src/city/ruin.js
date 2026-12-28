import {createWorldRuin} from './world-ruin.js';
// Everything about the city that breaks for good: small buildings, and the towers that fall.
import { ROOMS } from '../config/rooms.js';
import { KNOCKS, SMALL } from '../config/ruin.js';
import { knock } from '../combat/victim.js';
import { isChasing } from '../combat/chase.js';
import { CAR } from '../core/fighter.js';
import { castSegment } from '../physics/queries.js';
import { createHulls } from './hulls.js';
import { scar } from './scars.js';
import { createSections } from './sections.js';
import { createTower } from './tower.js';

const REACH = 3.4; // metres a fist gets
const EDGE = 0.5; // counts points on the very edge of a small building as part of it

export function createRuin(world) {
  if (world.place.kind === 'world'||world.place.kind==='arena'&&!world.place.show) return createWorldRuin(world);
  if (world.place.kind !== 'city') return null;
  const sections = createSections(world);
  const standsOn = (x, z) => {
    for (const { box: b, down } of sections.byGroup.values()) {
      if (!down && x > b.x0 - EDGE && x < b.x1 + EDGE && z > b.z0 - EDGE && z < b.z1 + EDGE) return true;
    }
    return false;
  };
  const hulls = createHulls(world);
  const towers = world.place.plan.towers.map((name) => createTower(world, name, standsOn, spitOut));
  const hurtTowers = (...blow) => towers.forEach((tower) => tower.hurt(...blow));

  /** Whoever is still inside when the building starts to go is thrown out through the nearest wall. */
  function spitOut(id, b) {
    for (const f of world.fighters) {
      const { x, y, z } = f.body;
      if (!f.alive || x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1 || y > b.y1 - 1) continue;
      const gaps = [[b.x1 - x, 1, 0], [x - b.x0, -1, 0], [b.z1 - z, 0, 1], [z - b.z0, 0, -1]];
      const [gap, nx, nz] = gaps.reduce((a, c) => (c[0] < a[0] ? c : a));
      f.body.x += nx * (gap + 2);
      f.body.z += nz * (gap + 2);
      const [out, up] = ROOMS.spit;
      knock(f, { from: null, vx: nx * out, vy: up, vz: nz * out, heavy: true }, world);
    }
    hulls.drop(id);
  }

  return {
    sections, towers, hulls,
    shape: 0, // goes up whenever there is a new way through the city
    /** Ground that a falling tower is about to cover. */
    get dangers() { return towers.map((tower) => tower.danger).filter(Boolean); },
    /** A thrown body has hit a wall. Small buildings give way, big ones open up. Returns false when it holds. */
    burst(body, by) {
      if (world.bout?.mode?.rules.destructible === false) return false;
      const { wall, vx, vz } = body;
      const group = wall.shape?.group ?? -1;
      if (sections.smash(group, by, vx - wall.nx * wall.speed, vz - wall.nz * wall.speed)) {
        this.shape += 1;
        return true;
      }
      const { x, y, z, nx, nz } = { ...body, ...wall };
      if (!hulls.burst(body, by)) return false;
      hurtTowers(x - nx * 1.5, y + 2, z - nz * 1.5, 2, ROOMS.harm, by);
      return true;
    },
    /** Somebody has come down hard on a roof or an upper floor. */
    punch(body, by) {
      if (world.bout?.mode?.rules.destructible === false) return false;
      const group = body.y > 1 ? sections.under(body) : null;
      if (group && sections.smash(group.id, by)) {
        this.shape += 1;
        return true;
      }
      return hulls.punch(body.x, body.y, body.z, by);
    },
    hurt(x, y, z, radius, power, by) {
      if (world.bout?.mode?.rules.destructible === false) return;
      if (power >= ROOMS.blast) hulls.blast(x, y, z, by);
      if (sections.hurt(x, y, z, radius, power, by)) this.shape += 1;
      hurtTowers(x, y, z, radius, power, by);
    },
    /** Nothing in a block that is going under can be broken any more. */
    abandon(inside) {
      sections.abandon(inside);
      hulls.abandon(inside);
      for (const tower of towers) if (inside(tower.middle.x, tower.middle.z)) tower.abandon();
      this.shape += 1;
    },
    /** Small buildings under any of these blocks are gone. */
    flatten(blocks, by) {
      for (const [id, { box: b, down }] of sections.byGroup) {
        const hit = !down && blocks.some((k) =>
          k.y0 < b.y1 && k.x0 < b.x1 && k.x1 > b.x0 && k.z0 < b.z1 && k.z1 > b.z0);
        if (hit && sections.smash(id, by)) this.shape += 1;
      }
    },
    /** A car has just run into a wall at speed. Returns true when it goes straight through. */
    ram(f, wall, vx, vz) {
      if (world.bout?.mode?.rules.destructible === false) return false;
      const group = wall.shape?.group ?? -1;
      if (f.form !== CAR) return false;
      if (wall.speed >= SMALL.speed && sections.smash(group, f, vx, vz)) this.shape += 1;
      else {
        const { x, y, z } = f.body;
        const free = isChasing(f, world) || hulls.roomAt(x, y, z);
        const least = free || f.super.on === 'wheels' ? ROOMS.carOut : f.car.boosting ? ROOMS.carIn : Infinity;
        if (wall.speed < least || !hulls.burst(f.body, f)) return false;
      }
      f.body.vx = vx * SMALL.keep;
      f.body.vz = vz * SMALL.keep;
      wall.hit = false;
      return true;
    },
    tick: (dt) => towers.forEach((tower) => tower.tick(dt)),
  };
}

/** Knocks that hurt buildings without being shots. Called once, when the world is made. */
export function watchKnocks(world) {
  const { bullet, slam, stomp, crash, fist } = KNOCKS;
  const on = (name, fn) => world.events.on(name, fn);
  on('bullet', (s) => s.wall && scar(world, s.x, s.y, s.z, ...bullet, s.by));
  on('wallSlam', (s) => scar(world, s.x, s.y, s.z, ...slam, s.target.credit?.by ?? s.target.from));
  on('slam', (s) => scar(world, s.x, s.y + 0.5, s.z, stomp[0], stomp[1] * (s.power ?? 1), s.by));
  // A heavy blow that meets a wall instead of somebody.
  on('swung', (f) => {
    if (f.attack.landed || f.climb.active) return;
    const { x, y, z } = f.body;
    const [dx, dz] = [f.attack.dirX * REACH, f.attack.dirZ * REACH];
    const t = castSegment(world.colliders, x, y + 2.2, z, x + dx, y + 2.2, z + dz);
    if (t >= 1) return;
    const [wx, wz] = [x + dx * t, z + dz * t];
    if (world.ruin?.hulls.roomAt(x, y, z)) world.ruin.hulls.blast(wx, y + 2.2, wz, f); // out through the wall
    scar(world, wx, y + 2.2, wz, fist[0], fist[1] * f.attack.power, f);
  });
  on('crash', (f) => {
    const { x, y, z } = f.body;
    scar(world, x - f.impact.nx * 1.4, y + 1.2, z - f.impact.nz * 1.4, crash[0], f.impact.speed * crash[1], f);
  });
}
