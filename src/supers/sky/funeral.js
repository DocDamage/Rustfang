// Sky Funeral: three runs along three lines. Each line is on the road before he is over it, and stays where it is.
import { DRIVE } from '../../config/drive.js';
import { SUPERS } from '../../config/supers.js';
import { deliver } from '../../combat/hits.js';
import { seekTarget } from '../../combat/targeting.js';
import { clamp01, turnToward, yawOf } from '../../core/maths.js';
import { castSegment } from '../../physics/queries.js';
import { boom, landed, nameIt } from '../common.js';
import { floorAt, hang, mark, standing, wayTo } from './marks.js';

const { funeral } = SUPERS;
const EYE = 2; // metres over the road at which a wall ends a line
const spec = (last) => ({ damage: funeral.damage, knock: last ? funeral.last : funeral.knock, stop: funeral.stop,
  heavy: true, free: true, kind: 'super' });

/** How far a line gets one way before there is a building in it. */
function open(world, { x, y, z }, sin, cos) {
  const long = funeral.long / 2;
  return long * castSegment(world.colliders, x, y + EYE, z, x + sin * long, y + EYE, z + cos * long);
}

/** Draws the next line through whoever it is about. `s.x, s.y, s.z` is its middle, and `s.stuck` which way it runs. */
function draw(f, world, yaw) {
  const s = f.super;
  const { target: t } = s;
  const { body: b } = f;
  if (t?.canBeHit()) {
    Object.assign(s, { x: t.body.x + t.body.vx * funeral.lead, z: t.body.z + t.body.vz * funeral.lead,
      y: floorAt(world, t.body.x, t.body.y, t.body.z) });
  }
  s.stuck = yaw ?? yawOf(s.x - b.x || 0.01, s.z - b.z);
  const [sin, cos] = [Math.sin(s.stuck), Math.cos(s.stuck)];
  const [ahead, behind] = [open(world, s, sin, cos), open(world, s, -sin, -cos)];
  const mid = (ahead - behind) / 2;
  Object.assign(s, { x: s.x + sin * mid, z: s.z + cos * mid, line: ahead + behind, hits: [], bombs: 0,
    time: s.step ? funeral.aim : funeral.first });
  mark(world, f, s, funeral.radius, s.time + funeral.run, { look: 3, long: s.line, yaw: s.stuck });
}

export function startFuneral(f, world) {
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  const { x, y, z } = f.body;
  Object.assign(f.super, { step: 0, wind: 0, target: seekTarget(world, f, sin, cos, funeral.seek),
    x: x + sin * funeral.ahead, y, z: z + cos * funeral.ahead });
  draw(f, world);
}

/** Flies so as to be over a point of the line in `left` seconds. */
function flyTo(f, k, left, dt) {
  const s = f.super;
  const { body: b } = f;
  const along = (k - 0.5) * s.line;
  const [dx, dz] = [s.x + Math.sin(s.stuck) * along - b.x, s.z + Math.cos(s.stuck) * along - b.z];
  const far = Math.hypot(dx, dz) || 1;
  const speed = Math.min(funeral.fastest, far / Math.max(dt, left));
  Object.assign(b, { vx: (dx / far) * speed, vz: (dz / far) * speed });
  hang(b, s.y, funeral.high, 30, dt, DRIVE.gravity);
  return far;
}

/** One stick of whatever it is he drops. Everybody is hit once a run, however long they stand there. */
function drop(f, k, world) {
  const s = f.super;
  const along = (k - 0.5) * s.line;
  const [x, z] = [s.x + Math.sin(s.stuck) * along, s.z + Math.cos(s.stuck) * along];
  if (Math.hypot(f.body.x - x, f.body.z - z) > funeral.stray) return; // something got in his way
  for (const t of standing(world, f, x, s.y, z, funeral.radius, funeral.tall)) {
    if (s.hits.includes(t)) continue;
    s.hits.push(t);
    if (landed(deliver(world, f, t, spec(s.step === funeral.passes * 2 - 1), ...wayTo(f, t, x, z)))) {
      nameIt(f, funeral.name);
    }
  }
  f.hitstop = 0;
  boom(world, f, x, s.y + 0.6, z, funeral.blast, funeral.wall, 'skyBolt');
}

export function tickFuneral(f, dt, world) {
  const s = f.super;
  s.time -= dt;
  if (s.step % 2 === 0) {
    flyTo(f, 0, s.time, dt);
    f.yaw = turnToward(f.yaw, s.stuck, 9 * dt);
    if (s.time > 0) return;
    Object.assign(s, { step: s.step + 1, time: funeral.run });
    world.events.emit('skyPass', f);
    return;
  }
  const k = clamp01(1 - s.time / funeral.run);
  f.yaw = turnToward(f.yaw, s.stuck, 14 * dt);
  flyTo(f, Math.min(1, k + 0.08), funeral.run * 0.08, dt);
  while (s.bombs < funeral.bombs && k * funeral.bombs >= s.bombs + 0.5) {
    s.bombs += 1;
    drop(f, (s.bombs - 0.5) / funeral.bombs, world);
  }
  if (s.time > 0) return;
  s.step += 1;
  if (s.step < funeral.passes * 2) draw(f, world, s.stuck + funeral.turn);
  else s.on = '';
}
