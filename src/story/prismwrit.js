// The Margin. All damage follows the real body, never a lane marking or a recorded pose.
import { deliver } from '../combat/hits.js';
import { moveBody } from '../physics/body.js';

const HALF_WIDTH = 2.72;
const SWEEP_RADIUS = 8.2;
export const HALF_ARC = 1.48;
const OPEN = [2, 2.5, 3];
const WARN = [0.82, 1.05, 0.83];
const FROM = [0, 2, 1, 2, 0, 1];
const RULES = ['Solid', 'Dashed', 'Dotted'];
const TELL = [
  'Sidestep the bright trail. Punish the stop.',
  'Move outside the double lines.',
  'Dodge across the dash. Get behind the blade.',
];

function expose(e) {
  const { boss, state: s } = e;
  s.mode = 'open';
  s.left = OPEN[e.phase];
  s.live = null;
  s.attack = 0;
  s.round++;
  boss.tour.tokens = 0;
  e.hint = 'Ring down. Strike now!';
  // Only a perfect parry launches the attacker. A late parry should stop the dash within counter range.
  if (boss.state !== 'air') boss.body.vx = boss.body.vz = 0;
}

function draw(world, e) {
  const { boss, phase, state: s } = e;
  const b = boss.body;
  const target = world.hero.body;
  const dx = target.x - b.x;
  const dz = target.z - b.z;
  const distance = Math.hypot(dx, dz);
  const angle = distance > 0.01 ? Math.atan2(dx, dz) : boss.yaw;
  const sweep = phase === 2 && s.attack === 1;
  const lane = phase === 1 ? FROM[(s.round * 2 + s.attack) % FROM.length] : 1;
  // Aim once and commit. The decoy lanes are parallel to the locked line.
  s.live = {
    x: b.x, y: b.y, z: b.z, angle, vx: Math.sin(angle), vz: Math.cos(angle), sweep, lane,
    range: sweep ? SWEEP_RADIUS : Math.min(54, Math.max(distance + 2, 7.5)),
    width: HALF_WIDTH, halfArc: HALF_ARC, remaining: 0, spent: false,
  };
  s.live.remaining = s.live.range;
  s.mode = 'draw';
  s.left = s.warn = WARN[phase];
  boss.yaw = b.yaw = angle;
  b.vx = b.vz = 0;
  if (s.attack === 0) boss.tour.tokens = 2;
  world.events.emit('billStrike', { by: boss, warning: true });
}

function cut(world, e, dt) {
  const { boss, state: s, phase } = e;
  const b = boss.body;
  const a = s.live;
  const target = world.hero;
  const t = target.body;
  const step = a.sweep ? 0 : Math.min(a.remaining, (44 + phase * 5) * dt);
  const x = b.x;
  const z = b.z;
  b.vx = a.vx * step / dt;
  b.vz = a.vz * step / dt;
  a.remaining -= step;
  moveBody(world.colliders, b, dt);
  if (b.wall.hit) a.remaining = 0;
  if (a.sweep) a.remaining = 0;
  if (a.spent || !target.canBeHit() || t.y > b.y + 3.6 || t.y + t.height < b.y) return;
  // A sword sector at the stop, or the capsule swept by this tick's actual movement.
  const dx = t.x - x;
  const dz = t.z - z;
  const reach = Math.hypot(dx, dz) || 0.0001;
  const ahead = dx * a.vx + dz * a.vz;
  if (a.sweep) {
    if (reach > a.range || ahead < Math.cos(a.halfArc) * reach) return;
  } else {
    const along = Math.min(Math.hypot(b.x - x, b.z - z), Math.max(0, ahead));
    if (Math.hypot(dx - along * a.vx, dz - along * a.vz) > a.width) return;
  }
  // One guard, dodge or parry consumes this attack just as a clean hit does.
  a.spent = true;
  // The first thrust in the final combo should leave a stationary target inside the following arc.
  const knock = a.sweep ? 10 : phase === 2 && s.attack === 0 ? 7 : 11;
  const spec = { damage: a.sweep ? 22 : 14 + 2 * phase, knock: [knock, 4], exact: true, stop: 0.055 };
  const answer = deliver(world, boss, target, spec, a.sweep ? dx / reach : a.vx, a.sweep ? dz / reach : a.vz);
  if (answer === 'parried') a.remaining = 0;
}

function record(world, boss, s) {
  // The view can read two real samples from this circular, 0.8 second buffer. Nothing is rewound.
  const index = world.tick % 48;
  const p = s.path[index] ??= {};
  const { x, y, z } = boss.body;
  Object.assign(p, { tick: world.tick, x, y, z, yaw: boss.yaw, form: boss.form });
}

export function pattern(world, e, dt) {
  const { boss, phase, state: s } = e;
  if (!s.path) Object.assign(s, { mode: 'start', left: 0, round: 0, attack: 0, path: [], lastCut: -10 });
  record(world, boss, s);
  e.frozen = true;
  // A genuine knockback or tie runs through the usual recovery logic and cancels the volley.
  if (boss.state !== 'ok' || boss.tie.kind || !boss.body.grounded) {
    if (s.mode !== 'open') expose(e);
    e.hint = 'The ring is down. Strike the real machine.';
    return;
  }
  e.script = true;
  boss.hitstop = Math.max(0, boss.hitstop - dt);
  s.left -= dt;
  if (s.mode === 'open') {
    boss.body.vx = boss.body.vz = 0;
    e.hint = 'Ring down. Strike now!';
    if (s.left > 0) return;
    s.mode = 'start';
  }
  if (s.mode === 'pause') {
    e.hint = 'Another stroke is coming.';
    if (s.left > 0) return;
    s.mode = 'start';
  }
  if (s.mode === 'start') draw(world, e);
  const a = s.live;
  // A ram may have driven the physical machine off its preview. Never strike from that stale origin.
  if (s.mode === 'draw' && Math.hypot(boss.body.x - a.x, boss.body.z - a.z) > 1.2) {
    expose(e);
    e.hint = 'Line broken. Strike now!';
    return;
  }
  e.hint = a.sweep ? 'Behind the arc or jump!' : phase === 1 ? RULES[a.lane] + ' lane! ' + TELL[1] : TELL[phase];
  if (s.mode === 'draw') {
    if (s.left > 0 || e.elapsed < s.lastCut + 1.3) return;
    s.mode = 'cut';
    s.lastCut = e.elapsed;
    s.left = 1.48;
    boss.tour.tokens = Math.max(0, boss.tour.tokens - 1);
    world.events.emit('dash', boss);
  }
  boss.marks.dash = world.time;
  cut(world, e, dt);
  if (a.remaining > 0 && s.left > 0) return;
  s.attack++;
  if (s.attack > phase || boss.state !== 'ok') {
    expose(e);
  } else {
    boss.body.vx = boss.body.vz = 0;
    s.mode = 'pause';
    s.left = 0.46;
    if (a.sweep) s.stroke = { x: a.x, y: a.y, z: a.z, angle: a.angle, range: a.range, at: e.elapsed };
    s.live = null;
  }
}
