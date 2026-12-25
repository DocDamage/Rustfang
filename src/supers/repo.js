// Repo Man: the hook goes out, somebody is on it, and the truck puts them down on the other side of where they were.
import { SUPERS } from '../config/supers.js';
import { putDown } from '../combat/held.js';
import { deliver, gapTo } from '../combat/hits.js';
import { seekTarget } from '../combat/targeting.js';
import { tieUp, untie } from '../combat/tie.js';
import { clamp01, turnToward, yawOf } from '../core/maths.js';
import { castSegment } from '../physics/queries.js';
import { castLine } from '../traversal/line.js';
import { seize } from '../ultimates/catch.js';
import { boom, nameIt } from './common.js';

const { repo } = SUPERS;
const spec = { damage: repo.damage, knock: repo.knock, stop: repo.stop, heavy: true, free: true, pierce: true,
  down: 0.7, kind: 'super' };

export function startRepo(f, world) {
  const { body: b } = f;
  const target = seekTarget(world, f, Math.sin(f.yaw), Math.cos(f.yaw), repo.seek);
  const yaw = target ? yawOf(target.body.x - b.x || 0.01, target.body.z - b.z) : f.yaw;
  Object.assign(f.super, { target, step: 0, time: repo.range / repo.speed, wind: 0, hits: yaw,
    x: b.x + Math.sin(yaw) * 2, y: b.y + 2.2, z: b.z + Math.cos(yaw) * 2 });
  world.events.emit('hookOut', f);
}

function end(f) {
  f.super.on = '';
}

/** The hook flies, and bends a little toward whoever it is meant for. */
function reach(f, dt, world) {
  const s = f.super;
  if (s.target?.canBeHit()) {
    s.hits = turnToward(s.hits, yawOf(s.target.body.x - s.x || 0.01, s.target.body.z - s.z), repo.turn * dt);
    s.y += (s.target.body.y + 1.8 - s.y) * Math.min(1, dt * 9);
  }
  const [x, z] = [s.x + Math.sin(s.hits) * repo.speed * dt, s.z + Math.cos(s.hits) * repo.speed * dt];
  const stopped = castSegment(world.colliders, s.x, s.y, s.z, x, s.y, z) < 1;
  Object.assign(s, { x, z });
  castLine(f, s.x, s.y, s.z, world);
  s.time -= dt;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || t.tie?.kind || gapTo(t, s.x, s.y, s.z) > repo.radius) continue;
    if (!seize(f, t, repo.haul + 0.3, world)) continue;
    tieUp(f, t, 'haul', repo.haul + 0.2, { fromX: t.body.x, fromY: t.body.y, fromZ: t.body.z }, world);
    Object.assign(s, { step: 1, time: repo.haul });
    f.yaw = yawOf(t.body.x - f.body.x || 0.01, t.body.z - f.body.z);
    world.events.emit('hooked', { by: f, target: t });
    return;
  }
  if (!stopped && s.time > 0) return;
  Object.assign(s, { step: 2, time: repo.miss });
}

function slam(f, t, world) {
  const { x, y, z } = t.body;
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  untie(f);
  t.letGo();
  deliver(world, f, t, spec, sin, cos);
  boom(world, f, x, y + 0.6, z, repo.blast, repo.wall, 'repo');
  nameIt(f, repo.name);
}

function haul(f, dt, world) {
  const s = f.super;
  const { with: t } = f.tie;
  if (f.tie.kind !== 'haul' || (t.state !== 'held' && !t.isDummy)) {
    if (f.tie.kind === 'haul') putDown(f, world);
    end(f);
    return;
  }
  s.time -= dt;
  const k = clamp01(1 - s.time / repo.haul);
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const { body: b } = f;
  const ease = k * k * (2 - k);
  const { fromX, fromY, fromZ } = f.tie;
  // In over the bonnet, up past the crane, and down.
  const near = Math.sin(Math.min(1, k * 1.15) * Math.PI);
  const [endX, endZ] = [b.x + sin * repo.ahead, b.z + cos * repo.ahead];
  t.body.x = fromX + (endX - fromX) * ease - sin * near * 2.4;
  t.body.y = fromY + (b.y + 0.1 - fromY) * ease + near * repo.high;
  t.body.z = fromZ + (endZ - fromZ) * ease - cos * near * 2.4;
  Object.assign(t.body, { vx: 0, vy: 0, vz: 0 });
  castLine(f, t.body.x, t.body.y + 2, t.body.z, world);
  if (s.time > 0) return;
  slam(f, t, world);
  end(f);
}

export function tickRepo(f, dt, world) {
  const s = f.super;
  f.body.vx *= 0.86;
  f.body.vz *= 0.86;
  if (s.step === 0) reach(f, dt, world);
  else if (s.step === 1) haul(f, dt, world);
  else {
    s.time -= dt;
    if (s.time <= 0) end(f);
  }
}
