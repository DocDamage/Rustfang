// The collector advances with a guarded front, commits to a marked line, then opens his vault.
// Time belongs to the encounter. A parry can stop a stroke, never stop the next recovery.
import { deliver } from '../combat/hits.js';
import { clearCommand } from '../core/input/actions.js';
import { clamp, clamp01, turnToward, wrapAngle, yawOf } from '../core/maths.js';

const RULES = [
  { chase: 2.7, count: 1, wind: 0.74, sweep: 0.36, between: 0, rest: 2.2, damage: 18 },
  { chase: 1.8, count: 2, wind: 1.2, sweep: 0.48, between: 0.47, rest: 2.4, damage: 19 },
  { chase: 1.9, count: 3, wind: 0.84, sweep: 0.36, between: 0.36, rest: 2.8, damage: 21 },
];

function armor(world, e) {
  const { boss, state: s } = e;
  // Only lost armor takes a spoke away. Re-entering a phase always starts with all three.
  const portion = (boss.armor - e.floor) / (s.startArmor - e.floor);
  s.spokes = Math.max(1, Math.ceil(portion * 3));
  s.cover = 0.33 + 0.27 * s.spokes;
  return s.guard ??= (hit) => {
    const from = hit.from?.body;
    if (!from || hit.pierce || boss.state !== 'ok') return false;
    const side = yawOf(from.x - boss.body.x, from.z - boss.body.z);
    if (Math.abs(wrapAngle(side - boss.yaw)) > s.cover) return false;
    if (world.time >= s.clang) {
      s.clang = world.time + 0.17;
      world.events.emit('blocked', { by: boss, from: hit.from });
    }
    return true;
  };
}

function approach(e, hero, cmd, dt) {
  const { boss, phase } = e;
  const dx = hero.x - boss.body.x;
  const dz = hero.z - boss.body.z;
  boss.yaw = turnToward(boss.yaw, yawOf(dx, dz), dt * (phase === 2 ? 2.6 : 1.7));
  if (!cmd || boss.state !== 'ok') return;
  // Leave the ordinary movement and collision solver in charge of the walk.
  e.frozen = false;
  cmd.aimYaw = boss.yaw;
  const gap = Math.hypot(dx, dz);
  cmd.moveY = clamp((gap - 3.25) / 7, 0, gap > 15 ? 1 : 0.67);
}

function mark(world, e, key, index, cycle) {
  const { boss, state: s, phase } = e;
  const b = boss.body;
  const hero = world.hero.body;
  s.key = key;
  s.spent = false;
  s.x = b.x;
  s.z = b.z;
  s.floor = b.y;
  s.sign = (index + cycle) % 2 ? -1 : 1;
  s.shutter = phase === 1;
  s.range = phase === 0 ? 12 : 13 + index * 2;
  s.arc = phase === 0 ? 1.44 : [1.19, 1.33, 1.65][index];
  s.yaw = boss.yaw;
  if (s.shutter) {
    // Lock a strip onto the player's current position. Both long edges remain unobstructed.
    s.length = 46;
    s.width = 6.7;
    s.yaw = yawOf(hero.x - b.x, hero.z - b.z) + s.sign * 0.58;
    s.x = hero.x;
    s.z = hero.z;
    s.arc = 0;
  } else if (phase === 2) {
    s.yaw += index === 2 ? 0 : s.sign * 0.39;
  }
  s.last = 0;
  b.vx = b.vz = 0;
  world.events.emit('billStrike', { by: boss, warning: true });
}

function contact(world, e, rule) {
  const { boss, state: s } = e;
  const target = world.hero;
  const h = target.body;
  if (s.spent || !target.canBeHit() || h.y > s.floor + 2.6 || boss.state !== 'ok') return;
  const dx = h.x - s.x;
  const dz = h.z - s.z;
  const distance = Math.hypot(dx, dz);
  const margin = h.radius * 0.65;
  const angle = distance < 0.01 ? s.yaw : yawOf(dx, dz);
  let incoming = angle;
  if (s.shutter) {
    const along = (dx * Math.sin(s.yaw) + dz * Math.cos(s.yaw)) * s.sign;
    const across = dx * Math.cos(s.yaw) - dz * Math.sin(s.yaw);
    if (Math.abs(across) > s.width / 2 + margin) return;
    if (along < (s.last - 0.5) * s.length - margin || along > (s.cut - 0.5) * s.length + margin) return;
    incoming = s.yaw + (s.sign < 0 ? Math.PI : 0);
  } else {
    const offset = wrapAngle(angle - s.yaw) * s.sign;
    const pad = Math.atan2(margin, distance);
    if (distance > s.range + margin || offset < (2 * s.last - 1) * s.arc - pad
      || offset > (2 * s.cut - 1) * s.arc + pad) return;
  }
  s.spent = true;
  const strike = {
    exact: true, damage: rule.damage, knock: [17, 4], stop: 0.076, kind: 'swing', shot: s.shutter,
  };
  deliver(world, boss, target, strike, Math.sin(incoming), Math.cos(incoming));
}

export function pattern(world, e, dt, cmd) {
  const { boss, phase, state: s, elapsed } = e;
  if (cmd) clearCommand(cmd);
  if (s.startArmor === undefined) {
    s.startArmor = boss.armor;
    s.clang = -1;
  }
  const rule = RULES[phase];
  const interval = rule.wind + rule.sweep + rule.between;
  const close = rule.chase + interval * rule.count - rule.between;
  const period = close + rule.rest;
  const cycle = Math.floor(elapsed / period);
  const at = elapsed - cycle * period;
  const index = Math.floor((at - rule.chase) / interval);
  const beat = at - rule.chase - index * interval;
  const key = cycle * rule.count + index;
  const active = index >= 0 && at < close && beat < rule.wind + rule.sweep;
  const displaced = active && s.key === key && !s.shutter && Math.hypot(boss.body.x - s.x, boss.body.z - s.z) > 1.2;
  const stunned = boss.state !== 'ok' || boss.tie.kind || !boss.body.grounded;
  // Interrupted attacks cannot resume without a full new warning, even if a stun ends mid-cut.
  if (active && (stunned || displaced)) s.cancelled = key;
  const recovery = at >= close || stunned || (active && key === s.cancelled);
  e.frozen = true;
  e.guard = recovery ? null : armor(world, e);
  if (recovery) {
    s.mode = 'open';
    const last = index === rule.count - 1;
    const left = at >= close || last ? period - at : active ? rule.wind + rule.sweep - beat : boss.hurt.time;
    s.remaining = clamp01(left / rule.rest);
    e.hint = 'Vault open! Strike the chest';
    return;
  }

  if (!active) {
    s.mode = 'advance';
    approach(e, world.hero.body, cmd, dt);
    e.hint = phase === 1 ? 'Keep moving between shutters' : 'Get behind the gold shields';
    return;
  }

  if (s.key !== key) mark(world, e, key, index, cycle);
  s.mode = beat < rule.wind ? 'warn' : 'swing';
  s.wind = clamp01(beat / rule.wind);
  const end = beat + dt >= rule.wind + rule.sweep;
  s.cut = end ? 1 : clamp01((beat - rule.wind) / rule.sweep);
  // Drive the cleaver wind-up and follow-through through his existing boast pose.
  boss.marks.horn = world.time - 0.15 * s.wind - 0.31 * s.cut;
  e.hint = s.shutter ? 'Leave the striped lane!' : 'Jump or parry the sweep!';
  if (rule.count > 1) e.hint += '  ' + (index + 1) + '/' + rule.count;
  if (s.mode === 'swing') {
    if (s.last === 0) world.events.emit('billStrike', { by: boss });
    contact(world, e, rule);
    s.last = s.cut;
  }
}
