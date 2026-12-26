// The arena cast borrow the practice target's grab, throw and recoil interfaces. They have no player commands.
import { createDummy } from '../../combat/dummy.js';
import { SHOW, VISITORS } from '../../config/spectacle.js';
import { moveBody } from '../../physics/body.js';
import { castSegment, groundAt } from '../../physics/queries.js';
import { damageNode, impact } from './structures.js';

const ground = {};
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z, a.y - b.y);
const route = (a) => ['lane', 'race'].includes(a.spec.trait);
const extinct = (a) => !a.active || a.state === 'gone' || a.armor <= 0;
const ready = (a, phase, t) => {
  a.phase = phase;
  a.timer = t;
};

function spawnAt(world, show, i, kind) {
  const { course, rome } = world.place.show;
  const racing = VISITORS[kind].trait === 'race';
  for (let k = 0; k < 16; k++) {
    const index = (i * 8 + k) % course.length;
    const p = course[index];
    const lane = kind === 'lancer';
    const x = lane ? (i % 2 ? -7 : 7) : racing ? p.x : Math.sin((i + k) * 1.6) * 45;
    const z = lane ? (i % 2 ? -40 + k : 40 - k) : racing ? p.z : Math.cos((i + k) * 1.6) * 42;
    const y = groundAt(world.colliders, x, z, 100, 0, 2.5, ground).y;
    if (Math.abs(y - (rome && !racing ? 8 : 0)) > 0.2) continue;
    const spot = { x, y, z };
    if (world.fighters.some((f) => distance(f.body, spot) < 7)) continue;
    if (show.actors.some((a) => a.active && distance(a.body, spot) < 6)) continue;
    return { x, y, z, index };
  }
}

export function sendIn(world, show, kind, i) {
  const slot = show.actors.find((a) => !a.active);
  if (!slot) return;
  const home = spawnAt(world, show, i, kind);
  if (!home) return;
  const a = slot;
  const spec = VISITORS[kind];
  Object.assign(a, { active: true, state: 'stand', home, armor: spec.hp, spec, kind, target: null,
    side: i % 2 ? -1 : 1, panic: 0, step: home.index + 1, armed: true, phase: 'idle', timer: 0.5,
    hitAt: -1, wheel: true, dodge: 0, yaw: 0, blocked: 0, openUntil: -1, hurtAt: -1, from: null });
  Object.assign(a.body, { ...home, vx: 0, vy: 0, vz: 0, grounded: true, radius: kind === 'elephant' ? 2 : 0.9 });
  world.targets.push(a);
  return a;
}

export function actorPool(world) {
  return Array.from({ length: SHOW.cap }, (_, i) => {
    const a = createDummy(world, i + 100, { x: 0, y: 0, z: 0 });
    const take = a.takeHit;
    a.active = false;
    a.canBeHit = () => !extinct(a) && a.state !== 'held';
    a.guard = (hit) => {
      if (a.phase === 'dodge') return 'dodged';
      if (a.armed && a.phase === 'block' && !hit.heavy) {
        if (a.timer > 0.42 && !hit.shot && hit.from?.reel) hit.from.reel(0.25);
        return 'blocked';
      }
      return 'hit';
    };
    a.takeHit = (hit) => {
      take(hit);
      if (hit.heavy && a.armed && (a.spec.guard || route(a))) {
        a.armed = false;
        if (route(a)) a.wheel = false;
        a.dropped = world.props.spawn(a.kind === 'lancer' ? 'lamp' : 'sign', a.body.x, a.body.y, a.body.z, 3, 4, 1);
      }
      if (!extinct(a)) ready(a, 'hit', 0.35);
    };
    return a;
  });
}

export function retire(world, a) {
  if (!a.active || a.state === 'held') return;
  a.active = false;
  const i = world.targets.indexOf(a);
  if (i >= 0) world.targets.splice(i, 1);
  a.target = null;
}

function nearest(world, a, show) {
  if (a.spec.trait === 'duel' && a.target?.alive && distance(a.body, a.target.body) < 70) return a.target;
  let nearest = null;
  let range = 65;
  const b = a.body;
  for (const f of world.fighters) {
    if (!f.alive || f.state === 'held') continue;
    const d = distance(b, f.body);
    if (d < range) {
      nearest = f;
      range = d;
    }
  }
  for (const other of show.actors) {
    if (other === a || extinct(other) || distance(b, other.body) > 19) continue;
    if (other.kind === 'guard' && a.spec.guard && a.kind !== 'guard') return other;
    if (a.spec.trait === 'flee' && ['lion', 'wolf', 'tiger'].includes(other.kind)) a.panic = 1.2;
    if (a.spec.guard && route(other) && distance(b, other.body) < 7) a.dodge = 0.5;
  }
  return nearest;
}

function steer(a, dx, dz, speed, side = 0) {
  const d = Math.hypot(dx, dz) || 1;
  a.body.vx = (dx * speed + dz * side) / d;
  a.body.vz = (dz * speed - dx * side) / d;
  a.yaw = Math.atan2(dx, dz);
}

function strike(world, a, target) {
  const { body: b, spec: s } = a;
  const t = target.body;
  if (distance(b, t) > s.reach + 1 || castSegment(world.colliders, b.x, b.y + 1, b.z, t.x, t.y + 1, t.z) < 1) return;
  if (target.isDummy) {
    target.armor -= s.hit;
    ready(target, 'hit', 0.4);
    return;
  }
  const hard = ['break', 'charge', 'swipe', 'lane', 'race'].includes(s.trait);
  if (!impact(world, target, t.x - b.x, t.z - b.z, s.hit, hard)) return;
  if (s.trait === 'snare') {
    t.vx *= 0.12;
    t.vz *= 0.12;
    target.reel(0.35);
  }
  world.events.emit('arenaHit', { by: a, target });
}

function race(world, a) {
  const { course } = world.place.show;
  const b = a.body;
  const p = course[a.step % course.length];
  if (!a.wheel) {
    ready(a, 'overturned', 1);
    steer(a, 0, 0, 0);
    return;
  }
  const joust = a.kind === 'lancer';
  if (joust) {
    if (Math.abs(b.z) > 44) a.side = Math.sign(b.z);
    steer(a, 0, -a.side, a.spec.speed);
  } else {
    if (distance(p, b) < 5 || a.blocked > 0.6) a.step++;
    steer(a, p.x - b.x, p.z - b.z, a.spec.speed);
  }
  a.phase = 'charge';
  for (const f of world.fighters) {
    if (!f.alive || distance(f.body, b) > a.spec.reach || a.hitAt > world.time) continue;
    if (Math.hypot(f.body.vx, f.body.vz) > 28) a.wheel = false;
    strike(world, a, f);
    a.hitAt = world.time + SHOW.reload;
  }
}

function hunt(world, a, show) {
  const { body: b, spec: s, phase } = a;
  if (!a.armed && s.guard) {
    const item = a.dropped;
    if (item && item.state !== 'gone' && item.state !== 'held' && distance(b, item) > 2) {
      steer(a, item.x - b.x, item.z - b.z, s.speed);
      return;
    }
    if (item?.state === 'lying') world.props.smash(item);
    a.armed = true;
  }
  if (a.timer <= 0 || !a.target?.canBeHit()) a.target = nearest(world, a, show);
  if (!a.target) {
    if (a.timer <= 0) ready(a, 'idle', 0.5);
    steer(a, -b.x, -b.z, 3);
    return;
  }
  const t = a.target.body;
  const dx = t.x - b.x;
  const dz = t.z - b.z;
  const d = distance(t, b);
  const trait = s.trait;
  if (phase === 'attack' && a.timer <= 0) {
    strike(world, a, a.target);
    ready(a, 'recover', trait === 'circle' ? 0.35 : 1.15);
  } else if (phase === 'threat' && a.timer <= 0) {
    ready(a, 'attack', trait === 'charge' ? 0.65 : 0.2);
    steer(a, dx, dz, trait === 'charge' ? 26 : 9);
    if (['ambush', 'stalk', 'circle'].includes(trait) && !s.guard) b.vy = 6;
  } else if (phase === 'attack') {
    if (d < s.reach) a.timer = 0;
  } else if (a.timer > 0 && ['recover', 'block', 'threat', 'dodge', 'flee'].includes(phase)) {
    const drift = phase === 'dodge' ? a.side * s.speed : 0;
    const away = phase === 'recover' || phase === 'flee';
    steer(a, dx, dz, away ? -s.speed * 0.55 : 0, drift);
  } else if (a.panic > 0 || (trait === 'flee' && d > 2.5 && d < 15)) {
    ready(a, 'flee', 0.75);
  } else if (a.dodge > 0 || (trait === 'circle' && d < 7 && a.hitAt < world.time)) {
    ready(a, 'dodge', 0.35);
    a.hitAt = world.time + 3;
  } else if (trait === 'block' && d < 7 && a.hitAt < world.time) {
    ready(a, 'block', 0.6);
    a.hitAt = world.time + 3;
  } else if (d < s.reach + (trait === 'charge' ? 12 : 1.5)) {
    ready(a, 'threat', 0.38);
  } else {
    const flank = ['pack', 'circle', 'stalk'].includes(trait) && d > 7;
    const speed = trait === 'stalk' && d > 14 ? 4 : s.speed;
    ready(a, 'alert', 0.25);
    steer(a, dx, dz, speed, flank || a.blocked > 0.1 ? a.side * speed : 0);
  }
}

export function tickActors(world, show, dt) {
  for (const a of show.actors) {
    if (!a.active || a.state === 'held') continue;
    if (!show.event || extinct(a)) {
      retire(world, a);
      continue;
    }
    const b = a.body;
    a.timer -= dt;
    a.panic -= dt;
    a.dodge -= dt;
    if (a.phase !== 'hit' || a.timer <= 0) {
      a.state = 'stand';
      if (route(a)) race(world, a);
      else hunt(world, a, show);
    }
    b.vy -= 32 * dt;
    moveBody(world.colliders, b, dt);
    a.blocked = b.wall.hit ? a.blocked + dt : 0;
    if (b.wall.hit && a.kind === 'elephant') {
      const node = world.place.show.nodes.find((n) => n.group === b.wall.shape?.group);
      if (node) damageNode(world, node, 70, null);
    }
  }
}
