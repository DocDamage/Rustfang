import {volumeContact} from '../combat/armor-contact.js';
// Wrecking Ball: he pulls the corner off a building, and then there is a corner of a building going round him.
import { ULTIMATES } from '../config/ultimates.js';
import { scar } from '../city/scars.js';
import { gapTo } from '../combat/hits.js';
import { clamp01, lerp } from '../core/maths.js';
import { hold, landed } from '../supers/common.js';
import { castLine } from '../traversal/line.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { wrecking } = ULTIMATES;

/** `x, y, z` is where the lump is and `step` how far round it has gone. */
export function startWrecking(f) {
  const { x, y, z } = f.body;
  Object.assign(f.super, { step: 0, time: wrecking.time, hits: [], stuck: 0, x: x - Math.sin(f.yaw) * 5, y: y + 8,
    z: z - Math.cos(f.yaw) * 5 });
}

export function windWrecking(f, dt, cmd, world) {
  const s = f.super;
  const { x, y, z } = f.body;
  hold(f, dt);
  const near = Math.min(1, dt * 7);
  s.x += (x - Math.sin(f.yaw) * wrecking.out[0] - s.x) * near;
  s.y += (y + wrecking.high - s.y) * near;
  s.z += (z - Math.cos(f.yaw) * wrecking.out[0] - s.z) * near;
  castLine(f, s.x, s.y, s.z, world);
}

const timesHit = (s, t) => s.hits.reduce((n, hit) => n + (hit.t === t ? 1 : 0), 0);
const lately = (s, t, now) => s.hits.some((hit) => hit.t === t && now - hit.at < wrecking.again);

export function runWrecking(f, cmd, dt, world) {
  const s = f.super;
  const { body: b } = f;
  s.time -= dt;
  const k = clamp01(1 - s.time / wrecking.time);
  // He can walk while it goes round, slowly.
  b.vx = -Math.cos(cmd.aimYaw) * cmd.moveX * 7 + Math.sin(cmd.aimYaw) * cmd.moveY * 7;
  b.vz = Math.sin(cmd.aimYaw) * cmd.moveX * 7 + Math.cos(cmd.aimYaw) * cmd.moveY * 7;
  if (!b.grounded) b.vy -= 30 * dt;
  f.yaw += wrecking.rate * Math.min(1, 0.4 + k * 2) * dt;
  const out = lerp(wrecking.out[0], wrecking.out[1], Math.min(1, k * 2.6));
  const [sin, cos] = [Math.sin(f.yaw), Math.cos(f.yaw)];
  Object.assign(s, { x: b.x - sin * out, y: b.y + wrecking.high, z: b.z - cos * out });
  castLine(f, s.x, s.y, s.z, world);
  const [dirX, dirZ] = [-cos, sin]; // the way it is travelling
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || timesHit(s, t) > 1 || lately(s, t, world.time)) continue;
    if (gapTo(t, s.x, s.y, s.z) > wrecking.radius && gapTo(t, b.x - sin * out * 0.5, s.y,
      b.z - cos * out * 0.5) > 2.4) {
      continue;
    }
    const contact=volumeContact(world,t,s.x,s.y,s.z,wrecking.radius)??
      volumeContact(world,t,b.x-sin*out*.5,s.y,b.z-cos*out*.5,2.4);
    if(contact===null)continue;
    const second = timesHit(s, t) === 1;
    s.hits.push({ t, at: world.time });
    // The first one only stands them up for the second.
    const answer = land(world, f, t, wrecking.part, second ? wrecking.last : wrecking.knock, wrecking.stop,
      second ? dirX : sin, second ? dirZ : cos, contact);
    if (landed(answer)) countHit(f, shareOf(t, wrecking.part), wrecking.name);
    f.hitstop = 0;
  }
  s.stuck -= dt;
  if (s.stuck <= 0) {
    s.stuck = wrecking.gap;
    scar(world, s.x, s.y, s.z, wrecking.scar, wrecking.wall, f);
  }
  if (s.time > 0) return;
  world.events.emit('blast', { x: s.x, y: s.y, z: s.z, size: wrecking.blast, id: 'wrecking', by: f });
  scar(world, s.x, s.y, s.z, wrecking.blast * 0.6, wrecking.wall * 3, f);
  endUltimate(f, world);
}
