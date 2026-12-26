// Extinction Protocol, from the air: he hangs over the road and marks it, six times. One mark goes where they will be,
// and four round it where they might have thought of going. In between there is always room.
import { DRIVE } from '../config/drive.js';
import { ULTIMATES } from '../config/ultimates.js';
import { boom, landed } from '../supers/common.js';
import { floorAt, hang, mark, standing, wayTo } from '../supers/sky/marks.js';
import { placeSpot } from './catch.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { protocol } = ULTIMATES;

export function startProtocol(f, world) {
  placeSpot(f, protocol.seek, protocol.ahead, world);
  Object.assign(f.super, { step: 0, time: 0, hits: [], stuck: f.body.y }); // everyone hit so far, once for each volley
}

function drift(f, dt) {
  f.body.vx *= 0.95;
  f.body.vz *= 0.95;
  hang(f.body, f.super.stuck, protocol.high, protocol.climb, dt, DRIVE.gravity);
}

export const windProtocol = drift;

/** `volley` is who this one has hit already: standing in two circles is no worse than standing in one. */
function strike(f, volley, all) {
  return (s, world) => {
    for (const t of standing(world, f, s.x, s.y, s.z, protocol.radius, protocol.high - 3)) {
      if (volley.includes(t) || all.filter((one) => one === t).length >= protocol.most) continue;
      volley.push(t);
      all.push(t);
      const answer = land(world, f, t, protocol.part, protocol.knock, protocol.stop, ...wayTo(f, t, s.x, s.z));
      if (landed(answer)) countHit(f, shareOf(t, protocol.part), protocol.name);
    }
    boom(world, f, s.x, s.y + 0.5, s.z, protocol.blast, protocol.wall, 'protocol');
  };
}

function fire(f, world) {
  const s = f.super;
  const { target: t } = s;
  if (t?.canBeHit()) {
    Object.assign(s, { x: t.body.x + t.body.vx * protocol.lead, z: t.body.z + t.body.vz * protocol.lead,
      y: floorAt(world, t.body.x, t.body.y, t.body.z) });
  }
  const falls = strike(f, [], s.hits);
  const turn = world.rng.next() * Math.PI;
  mark(world, f, s, protocol.radius, protocol.flight, { look: 2, falls });
  for (let i = 0; i < protocol.ring; i++) {
    const yaw = turn + (i / protocol.ring) * Math.PI * 2;
    mark(world, f, { x: s.x + Math.sin(yaw) * protocol.out, y: s.y, z: s.z + Math.cos(yaw) * protocol.out },
      protocol.radius, protocol.flight, { look: 2, falls });
  }
  world.events.emit('skySalvo', { by: f, x: f.body.x, y: f.body.y + 1.5, z: f.body.z });
}

export function runProtocol(f, cmd, dt, world) {
  const s = f.super;
  s.time -= dt;
  f.yaw -= cmd.moveX * protocol.steer * dt;
  const push = (cmd.throttle - cmd.brake) * f.def.topSpeed * protocol.pace * dt;
  f.body.vx += Math.sin(f.yaw) * push * 3;
  f.body.vz += Math.cos(f.yaw) * push * 3;
  drift(f, dt);
  if (s.time > 0) return;
  if (s.step >= protocol.rounds) {
    endUltimate(f, world);
    return;
  }
  fire(f, world);
  s.step += 1;
  s.time = s.step < protocol.rounds ? protocol.gap : protocol.flight;
}
