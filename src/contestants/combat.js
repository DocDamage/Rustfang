// The two contestants share Rustfang's target, damage, block and hit-stop rules.
import { deliver, gapTo } from '../combat/hits.js';
import { BOT } from '../core/fighter.js';
import { ACT, isHeld, wasPressed } from '../core/input/actions.js';
import { allied } from '../core/teams.js';
import { castSegment } from '../physics/queries.js';
import { carry, wish } from './travel.js';
import { ammo, chargeWeapons, cycleWeapon, equipped } from './weapons.js';

const HEAVY = new Set([
  'heavy', 'forward', 'back', 'airHeavy', 'slide', 'light3', 'super', 'ultimate', 'finish', 'guardHeavy', 'dashHeavy',
  'joint',
]);
const HIT = (outcome) => outcome === 'hit' || outcome === 'broken';

function selectMove(h, cmd, world) {
  if (wasPressed(cmd, ACT.finisher)) return 'finish';
  if (wasPressed(cmd, ACT.grab)) return h.body.grounded ? 'grab' : null;
  if (wasPressed(cmd, ACT.heavy)) {
    if (!h.body.grounded) return 'airHeavy';
    if (world.time < h.slideUntil) return 'slide';
    if (isHeld(cmd, ACT.shield)) return 'guardHeavy';
    if (world.time < h.dashUntil) return 'dashHeavy';
    if (cmd.moveY > 0.45) return 'forward';
    if (cmd.moveY < -0.45) return 'back';
    return 'heavy';
  }
  if (!wasPressed(cmd, ACT.light)) return null;
  if (!h.body.grounded) return 'air';
  if (h.spec.id === 'mara' && world.time < h.readUntil && world.time < h.evadeUntil + 0.21) return 'counter';
  if (isHeld(cmd, ACT.shield)) return 'guardLight';
  if (world.time < h.dashUntil) return 'dash';
  if (world.time < (h.chainUntil ?? 0)) {
    if (h.lastMove === 'light') return 'light2';
    if (h.lastMove === 'light2') return 'light3';
  }
  return 'light';
}

function targetInReach(h, world, reach, wide) {
  const b = h.body;
  const x = Math.sin(h.yaw), z = Math.cos(h.yaw);
  let best, distance = reach;
  for (const t of world.targets) {
    if (t === h || t === h.contestantOwner || !t.canBeHit() || allied(world, h, t)) continue;
    const dx = t.body.x - b.x, dz = t.body.z - b.z;
    const gap = gapTo(t, b.x, b.y + 0.88, b.z);
    if (gap > distance || dx * x + dz * z < (wide ? -0.3 : 0.28) * Math.hypot(dx, dz)) continue;
    const high = Math.max(t.body.y + 0.22, Math.min(b.y + 0.88, t.body.y + t.body.height));
    if (castSegment(world.colliders, b.x, b.y + 0.88, b.z, t.body.x, high, t.body.z) < 0.99) continue;
    best = t;
    distance = gap;
  }
  return best;
}

function begin(h, key, world, cmd, pass = 1) {
  const move = h.spec.moves[key] ?? h.armory.items[key];
  const direction = wish(cmd);
  const boosted = h.spec.id === 'luz' && world.time < h.carryUntil
    && (['dash', 'dashHeavy', 'airHeavy', 'forward', 'super'].includes(key) || move.type);
  if (boosted) h.carryUntil = -1;
  if (boosted || key === 'ultimate' || key === 'super' && h.spec.id === 'luz') {
    if (direction.size > 0.12) h.yaw = Math.atan2(direction.x, direction.z);
    if (key === 'super') h.yaw += direction.size > 0.12 ? 0 : Math.PI;
  } else if (move.type !== 'gun') {
    const target = targetInReach(h, world, move.reach + (key === 'grab' ? 0.25 : 0.65), false);
    if (target) h.yaw = Math.atan2(target.body.x - h.body.x, target.body.z - h.body.z);
  }
  if (move.type === 'gun') h.yaw = cmd.aimYaw;
  const [startup, active, recovery] = move.frames;
  const start = key === 'ultimate' && pass > 1 ? 8 : key === 'signalBuckler' && h.guardHeld ? 6 : startup;
  h.move = { key, move, frame: 0, start, active, recovery, pass, boosted, hit: false, contact: false, counterStep: 0 };
  h.guardHeld = false;
  h.buffered = null;
  h.perch = null;
  h.vault = null;
  h.wall = null;
  if (key === 'ultimate' && pass === 1) {
    world.events.emit('contestantUltimate', { human: h, name: move.name });
  }
  world.events.emit('contestantMove', { human: h, key, name: move.name, pass });
}

function strike(h, run, world) {
  const { key, move, boosted } = run;
  if (move.type === 'gun') return shoot(h, run, world);
  const target = targetInReach(h, world, move.reach + (boosted ? 0.8 : 0),
    move.kind === 'sweep' || key === 'bumperBar');
  if (!target || key === 'finish' && target.armor > 18) return false;
  if (key === 'grab' && target.form === BOT && !target.contestantOwner) {
    h.boardGrip = { target, until: world.time + 0.65 };
    h.mode = 'grip';
    return true;
  }
  const reading = h.spec.id === 'mara' && world.time < h.readUntil
    && ['heavy', 'super', 'ropeMitts', 'bellClapper', 'joint'].includes(key);
  const chassis = !target.isDummy && !target.contestantOwner;
  const directionTo = Math.atan2(h.body.x - target.body.x, h.body.z - target.body.z);
  const flank = Math.cos(directionTo - target.yaw) < 0.35;
  const exposed = h.exposed?.target === target && world.time < h.exposed.until;
  const collider = chassis && (flank || exposed) ? move.machine ?? 1.15 : chassis ? 0.75 : 1;
  const heavy = (HEAVY.has(key) || move.type === 'melee') && (!chassis || flank || exposed);
  if (chassis && (key === 'joint' || key === 'grab' || key === 'hairpinHook' || key === 'bellClapper')) {
    h.exposed = { target, until: world.time + 2.4 };
  }
  const direction = Math.atan2(target.body.x - h.body.x, target.body.z - h.body.z);
  const hit = deliver(world, h, target, {
    damage: move.damage * collider + (reading ? 6 : 0) + (key === 'ultimate' && run.pass === 3 ? 6 : 0),
    knock: [key === 'grab' ? 7 : 4.5, chassis ? Math.min(2.5, move.lift) : move.lift],
    kind: 'contestant', stop: 0.045, heavy, pierce: key === 'grab', exact: true,
  }, Math.sin(direction), Math.cos(direction));
  if (!HIT(hit)) return false;
  if (reading) h.readUntil = -1;
  if (key === 'grab' && h.spec.id === 'luz') {
    const b = h.body, x = target.body.x - Math.cos(direction) * 0.88, z = target.body.z + Math.sin(direction) * 0.88;
    if (castSegment(world.colliders, b.x, b.y + 0.5, b.z, x, b.y + 0.5, z) >= 0.99) Object.assign(b, { x, z });
  }
  world.events.emit('contestantHit', { human: h, target, key, move: move.name, pass: run.pass });
  return true;
}

function shoot(h, run, world) {
  const { move, key } = run;
  const b = h.body, dx = Math.sin(h.yaw), dz = Math.cos(h.yaw);
  // Hitscan uses the same scenery occlusion and damage checks as melee.
  const at = b.y + 1.16;
  let limit = move.reach * castSegment(world.colliders, b.x, at, b.z, b.x + dx * move.reach, at, b.z + dz * move.reach);
  let target = null;
  for (const t of world.targets) {
    if (t === h || t === h.contestantOwner || !t.canBeHit() || allied(world, h, t)) continue;
    const body = t.body;
    if (at < body.y - 0.3 || at > body.y + body.height + 0.2) continue;
    const x = body.x - b.x, z = body.z - b.z;
    const front = x * dx + z * dz;
    const cross = Math.abs(x * dz - z * dx);
    const radius = body.radius + (key === 'lastCall' ? front * 0.14 : 0.18);
    if (front < 0 || front >= limit || cross > radius) continue;
    if (castSegment(world.colliders, b.x, at, b.z, body.x, at, body.z) < 0.98) continue;
    target = t;
    limit = front;
  }
  h.tracer = { x: b.x, y: at, z: b.z, dx, dz, length: limit, color: move.color, until: world.time + 0.09 };
  world.events.emit('contestantShot', { human: h, key, target });
  if (!target) return false;
  const chassis = !target.isDummy && !target.contestantOwner;
  const behind = Math.cos(h.yaw - target.yaw) > -0.25;
  const exposed = h.exposed?.target === target && h.exposed.until > world.time;
  const modifier = chassis ? exposed || behind ? move.machine : 0.55 : 1;
  const outcome = deliver(world, h, target, { damage: move.damage * modifier, knock: [2.2, move.lift],
    kind: 'contestant', shot: true, exact: true, stop: 0.035, light: move.damage < 13 }, dx, dz);
  if (HIT(outcome)) world.events.emit('contestantHit', { human: h, target, key, move: move.name, pass: 1 });
  return HIT(outcome);
}

function runAttack(h, cmd, world) {
  const run = h.move;
  const { key, move, start, active, recovery } = run;
  run.frame++;
  const f = run.frame;
  h.mode = 'attack';
  const request = selectMove(h, cmd, world);
  if (request && run.hit && (key === 'light' || key === 'light2')) h.buffered = request;
  const counter = key === 'super' && h.spec.id === 'mara';
  if (counter && f === start) {
    h.counterUntil = world.time + active / 60;
    h.counterFrom = null;
  }
  if (counter && h.counterFrom && !run.counterStep) {
    h.yaw = Math.atan2(h.counterFrom.body.x - h.body.x, h.counterFrom.body.z - h.body.z);
    run.counterStep = f;
    h.counterUntil = -1;
  }
  const drive = f >= start - 2 && f < start + active && !counter ? move.drive : 0;
  const speed = drive * (run.boosted ? 1.19 : 1);
  if (h.body.grounded || drive) {
    h.body.vx = Math.sin(h.yaw) * speed;
    h.body.vz = Math.cos(h.yaw) * speed;
  }
  if (key === 'airHeavy' && move.kind === 'drop' && f === start) h.body.vy = -11;
  if (counter) {
    const answer = f - run.counterStep;
    if (run.counterStep && [2, 8, 14].includes(answer)) run.hit = strike(h, run, world) || run.hit;
  } else if (f >= start && f < start + active && !run.contact) {
    run.hit = strike(h, run, world);
    run.contact = run.hit || move.type === 'gun';
  }
  if (f >= start + active && f < start + active + 5 && h.buffered) {
    h.lastMove = key;
    h.chainUntil = world.time + 0.25;
    const next = h.buffered === 'light' || h.buffered === 'light2'
      ? key === 'light' ? 'light2' : 'light3' : h.buffered;
    begin(h, next, world, cmd);
    return;
  }
  if (f < Math.max(start + active, run.counterStep ? run.counterStep + 14 : 0) + recovery) return;
  if (key === 'ultimate' && run.pass < 3 && (run.hit || h.spec.id === 'luz')) {
    begin(h, key, world, cmd, run.pass + 1);
    return;
  }
  h.move = null;
  h.lastMove = key;
  h.chainUntil = run.hit && (key === 'light' || key === 'light2') ? world.time + 0.24 : 0;
}

export function tickCombat(h, machine, cmd, world, dt) {
  const body = h.body;
  chargeWeapons(h, world);
  if (!h.move && (wasPressed(cmd, ACT.weaponPrev) || wasPressed(cmd, ACT.weaponNext))) {
    cycleWeapon(h, wasPressed(cmd, ACT.weaponPrev) ? -1 : 1);
  }
  if (h.boardGrip) {
    const grip = h.boardGrip, t = grip.target;
    if (!t.canBeHit() || world.time >= grip.until || Math.hypot(body.x - t.body.x, body.z - t.body.z) > 4
      || wasPressed(cmd, ACT.jump) || wasPressed(cmd, ACT.light)) {
      h.boardGrip = null;
      body.vy = h.spec.jump * 0.68;
      body.grounded = false;
      if (h.spec.id === 'luz') carry(h, world, t);
      if (wasPressed(cmd, ACT.light)) {
        h.exposed = { target: t, until: world.time + 2.4 };
        begin(h, 'joint', world, cmd);
      }
    } else {
      h.mode = 'grip';
      h.yaw = Math.atan2(t.body.x - body.x, t.body.z - body.z);
      if (h.spec.id === 'luz') {
        body.vx = Math.cos(h.yaw) * 6;
        body.vz = -Math.sin(h.yaw) * 6;
      }
      body.vy = 3;
      return;
    }
  }
  if (h.move) return runAttack(h, cmd, world);
  h.guardHeld = isHeld(cmd, ACT.shield);
  if (wasPressed(cmd, ACT.shield) && Math.hypot(cmd.moveX, cmd.moveY) > 0.35 && world.time >= (h.guardRest ?? 0)) {
    const direction = wish(cmd);
    h.evadeUntil = world.time + (h.spec.id === 'mara' ? 5 : 4) / 60;
    h.guardRest = world.time + 0.33;
    h.dashUntil = world.time + (h.spec.id === 'mara' ? 0.11 : 0.18);
    body.vx = direction.x * 9;
    body.vz = direction.z * 9;
    h.guardHeld = false;
  }
  if (h.perch || h.wall || h.vault) return;
  if (wasPressed(cmd, ACT.ultimate) && machine.rage >= 100) {
    machine.rage = 0;
    begin(h, 'ultimate', world, cmd);
    return;
  }
  if (wasPressed(cmd, ACT.super) && machine.super.charge >= 1) {
    machine.super.charge = 0;
    begin(h, 'super', world, cmd);
    return;
  }
  if (wasPressed(cmd, ACT.gun) || wasPressed(cmd, ACT.fire)) {
    const selected = equipped(h) ?? h.armory.ids.find((key) => h.armory.items[key].type === 'gun');
    if (selected && ammo(h, selected, world)) {
      begin(h, selected, world, cmd);
    } else if (selected) world.events.emit('contestantDry', { human: h, key: selected });
    return;
  }
  const action = selectMove(h, cmd, world);
  if (action) begin(h, action, world, cmd);
}
