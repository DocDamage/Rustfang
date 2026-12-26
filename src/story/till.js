// A moving weak point is the real combat target, so guns, aim assist and melee use the same coordinates.
import { tossCabin } from './toss.js';
import { deliver } from '../combat/hits.js';
import { ACT, clearCommand } from '../core/input/actions.js';
import { addBlock, removeShape, slideBlock } from '../physics/colliders.js';
import { rememberPrevious } from '../core/fighter.js';

export const TILL = {
  armor: 960, thresholds: [1, 0.76, 0.54, 0.29],
  names: ['Admission', 'Enjoy the Ride', 'The House Always Wins', 'One Last Ticket'],
  enter(world, e) {
    const s = e.state;
    const hero = world.hero;
    const blocks = [];
    const block = (spec) => {
      const shape = addBlock(world.colliders, spec);
      blocks.push(shape);
      return shape;
    };
    e.leave = () => { for (const shape of blocks) removeShape(world.colliders, shape); };
    s.start = e.boss.armor;
    s.posts = [];
    s.spent = new Set();
    e.memory ??= { car: 0, robot: 0, shots: 0, swings: 0 };
    if (e.phase === 1) {
      block({ x: 0, z: -12, hx: 4, hz: 7, y0: 0, y1: 6, wedge: true });
      block({ x: 0, z: -3.5, hx: 4, hz: 1.5, y0: 0, y1: 6 });
      for (let j = 0; j < 6; j++) {
        s.posts.push(block({ x: 0, z: 8, hx: 2.8, hz: 2.8, y0: 4, y1: 6, room: 13 }));
      }
    }
    if (e.phase === 2) {
      s.deck = block({ x: 0, z: 0, hx: 3.1, hz: 3.1, y0: 0, y1: 5, room: 44 });
      s.travel = 0;
    }
    if (e.phase > 0) {
      const start = [0, -23, -28, -9][e.phase];
      hero.halt();
      hero.state = 'ok';
      hero.hurt.safe = world.time + 1;
      Object.assign(hero.body, { x: 0, y: 0, z: start, vx: 0, vy: 0, vz: 0, grounded: true });
      hero.yaw = 0;
      rememberPrevious(hero);
      world.events.emit('back', hero);
    }
    if (e.phase === 3) {
      // The smaller duelist starts unscathed. Damage smoke belongs to the wreck.
      e.boss.def = { ...e.boss.def, armor: s.start };
      Object.assign(e.boss.body, { x: 0, y: 0, z: 8, vx: 0, vy: 0, vz: 0 });
      e.boss.yaw = Math.PI;
    } else {
      e.script = true;
      operate(world, e, 0);
    }
    rememberPrevious(e.boss);
  },
};

function strike(world, e, damage, high = false) {
  const h = world.hero.body;
  const b = e.boss.body;
  const a = Math.atan2(h.x - b.x, h.z - b.z);
  return deliver(world, e.boss, world.hero, { exact: true, damage, knock: high ? [11, 12] : [15, 4],
    kind: 'swing', stop: 0.08 }, Math.sin(a), Math.cos(a));
}

function focus(e, x, y, z, radius, height) {
  const f = e.boss;
  f.state = 'ok';
  f.hitstop = 0;
  Object.assign(f.body, { x, y, z, vx: 0, vy: 0, vz: 0, radius, height });
}

// A stamped gate on the moving platform, including the rider's displacement at the simulation rate.
function carry(h, p, x, y, z) {
  const dx = x - p.cx, dz = z - p.cz;
  if (Math.abs(h.x - p.cx) <= p.hx && Math.abs(h.z - p.cz) <= p.hz &&
      h.grounded && Math.abs(h.y - p.maxY) < 0.3) {
    h.x += dx;
    h.y += y - p.maxY;
    h.z += dz;
  }
  slideBlock(p, dx, dz);
  p.minY += y - p.maxY;
  p.maxY = y;
}

function admission(world, e, s, h) {
  const k = Math.floor(e.elapsed / 4.3);
  const time = e.elapsed - 4.3 * k;
  const sweep = k % 2;
  focus(e, s.broken ? 4 : -4, 0, 6, 2.5, 6);
  if (s.round !== k) {
    Object.assign(s, { round: k, x: h.x, z: h.z, landed: false });
  }
  if (time < 1.3) {
    s.x = h.x;
    s.z = h.z;
  }
  s.warning = time > 1.3 && time < 2.58;
  s.lift = Math.max(0, Math.min(1, (time - 1.3) * 2, (2.58 - time) * 6));
  s.sweep = sweep;
  e.hint = !s.warning ? 'Ram or shoot the lit knee' : sweep ? 'Jump the chain' : 'Dodge the stamp';
  if (s.landed || time < 2.58) return;
  s.landed = true;
  world.events.emit('slam', { x: s.x, y: 0, z: s.z, power: 0.85, by: e.boss });
  const inside = sweep ? Math.abs(h.z - s.z) < 4 : Math.hypot(h.x - s.x, h.z - s.z) < 7;
  if (!inside || h.y > 2) return;
  if (world.hero.attack.move && world.hero.attack.phase === 'active') e.boss.suffer(24, world.hero);
  else strike(world, e, sweep ? 17 : 23, true);
}

function climb(world, e, s, h) {
  s.angle = e.elapsed * 0.36;
  s.posts.forEach((p, i) => {
    if (s.spent.has(i)) return;
    const a = s.angle + i * Math.PI / 3;
    carry(h, p, Math.sin(a) * 7, 6.3 + Math.sin(a * 2) * 1.05, 8 - Math.cos(a) * 7);
  });
  const p = s.posts[s.broken * 2];
  focus(e, p.cx, p.maxY, p.cz, 1.9, 3.4);
  const beat = Math.floor(e.elapsed / 5);
  s.warning = e.elapsed % 5 >= 3.6;
  if (!s.warning) s.x = h.x;
  e.hint = s.warning ? 'Leave the red stripe' : h.y < 4 ? 'Ride the ramp • aim for the gold light'
    : 'Leap between cabins • break all three lights';
  if (beat && s.last !== beat && Math.abs(h.x - s.mark) < 3.3 && h.y < 9) strike(world, e, 16);
  s.last = beat;
  s.mark = s.x;
  // A broken drive belt periodically pulls a stranded car back to the foot of the ramp.
  s.off = h.y < 1 && (h.z > -5 || Math.abs(h.x) > 10) ? (s.off ?? 0) + 1 : 0;
  if (s.off > 360) {
    Object.assign(h, { x: 0, y: 0, z: -22, vx: 0, vz: 10 });
    world.hero.yaw = 0;
    world.events.emit('back', world.hero);
    s.off = 0;
  }
}

function express(world, e, s, h, dt) {
  const beat = e.elapsed % 8;
  s.speed = beat < 4.8 ? 15 : beat < 6.4 ? 0 : 26;
  s.travel += s.speed * dt;
  s.angle = s.travel / 22;
  const c = Math.cos(s.angle), t = Math.sin(s.angle);
  s.x = t * 22;
  s.z = 8 - c * 22;
  const offset = 4 - s.broken * 4;
  carry(h, s.deck, s.x + offset * c, 7.7, s.z + offset * t);
  focus(e, s.deck.cx, 5.55, s.deck.cz, 2.7, 4.12);
  if (!s.warning && beat >= 4.8 && beat < 6.4) world.events.emit('horn', e.boss);
  s.warning = beat >= 4.8 && beat < 6.4;
  const dx = h.x - s.x, dz = h.z - s.z;
  const along = dx * c + dz * t, across = dx * t - dz * c;
  if (along < -4 && along > -14 && Math.abs(across) < 4 && h.y < 2 && e.elapsed > (s.launch ?? 0)) {
    Object.assign(h, { vy: 23, vx: c * (s.speed + 11), vz: t * (s.speed + 11), grounded: false });
    s.launch = e.elapsed + 1.4;
  }
  e.hint = s.warning ? 'Whistle • stand clear of the nose'
    : 'Board from behind or shoot the three boilers';
  if (along > 6 && along < 13 && Math.abs(across) < 5 && h.y < 4 && s.speed && e.elapsed > (s.hit ?? 0)) {
    strike(world, e, 24, true);
    s.hit = e.elapsed + 1.4;
  }
}

function operate(world, e, dt) {
  const { state: s, phase, boss } = e;
  const count = phase ? 3 : 2;
  s.broken ??= 0;
  if (e.gate != null && boss.armor <= e.gate && s.broken < count - 1) {
    s.broken++;
    const { x, y, z } = boss.body;
    world.events.emit('slam', { x, y, z, power: 0.64, by: boss });
  }
  e.gate = s.start - Math.round((s.start - e.floor) * (s.broken + 1) / count);
  [admission, climb, express][phase](world, e, s, world.hero.body, dt);
}

export function pattern(world, e, dt, cmd, heroCmd) {
  const { boss, memory: m, state: s } = e;
  const hero = world.hero;
  m[hero.form] += dt;
  if (e.phase < 3) {
    e.script = true;
    e.guard = (hit) => {
      if (hit.from === hero) m[hit.shot ? 'shots' : 'swings']++;
      return false;
    };
    operate(world, e, dt);
    if (e.phase === 1) tossCabin(world, e, heroCmd, dt);
    return;
  }
  // Till reads the earlier bouts with his machine. He only counters the player's favoured approach.
  if (e.elapsed < 1.1) {
    e.hint = 'One last ticket';
    e.frozen = true;
    boss.yaw = Math.atan2(hero.body.x - boss.body.x, hero.body.z - boss.body.z);
    return;
  }
  const range = Math.hypot(hero.body.x - boss.body.x, hero.body.z - boss.body.z);
  const ranged = m.shots > m.swings;
  const clock = e.elapsed % 5.8;
  const ready = clock > 2 && clock < 3.25 && boss.state === 'ok';
  cmd.held &= ~ACT.transform;
  cmd.pressed &= ~ACT.transform;
  e.hint = ready ? ranged ? 'Cane raised • shots will be returned' : 'Cane raised • wait for his cut'
    : clock > 3.25 && clock < 4.6 ? 'His guard is down' : 'Watch the cane • punish the pause';
  s.parry = ready;
  if (ready) {
    clearCommand(cmd);
    boss.yaw = Math.atan2(hero.body.x - boss.body.x, hero.body.z - boss.body.z);
    e.guard = (hit) => {
      if (hit.from !== hero || ranged !== hit.shot || s.counter > world.time) return false;
      s.counter = world.time + 1.25;
      world.events.emit('blocked', { by: boss, from: hero });
      if (ranged || range < 6) hero.suffer(11, boss);
      return true;
    };
  } else if (clock > 3.25 && clock < 4.6) e.frozen = true;
  else if (range < 4 && m.car > m.robot) cmd.pressed |= ACT.grab;
}
