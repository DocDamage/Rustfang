// Thousand Cuts: up to four people are marked. He is behind every one of them, then behind them again, then standing
// still with his back turned. Nothing happens for half a second. Then all of it does.
import { gapTo } from '../combat/hits.js';
import { ULTIMATES } from '../config/ultimates.js';
import { yawOf } from '../core/maths.js';
import { scar } from '../city/scars.js';
import { hold, warp } from '../supers/common.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { cuts } = ULTIMATES;

const reachable = (f, t) => t !== f && t.canBeHit() && gapTo(t, f.body.x, f.body.y + 1.5, f.body.z) < cuts.seek;

export function startCuts(f, world) {
  const near = world.targets.filter((t) => reachable(f, t))
    .sort((a, b) => gapTo(a, f.body.x, f.body.y, f.body.z) - gapTo(b, f.body.x, f.body.y, f.body.z));
  Object.assign(f.super, { hits: near.slice(0, cuts.most), target: near[0] ?? null, step: 0, time: 0 });
}

export const windCuts = (f, dt) => hold(f, dt);

/** Past somebody, from whichever side he was on. */
function pass(f, t, world) {
  const { body: b } = f;
  const { body: to } = t;
  const [dx, dz] = [to.x - b.x, to.z - b.z];
  const gap = Math.hypot(dx, dz) || 1;
  const from = { x: b.x, y: b.y, z: b.z };
  warp(f, to.x, to.y, to.z, to.x + (dx / gap) * cuts.past, to.z + (dz / gap) * cuts.past, world);
  f.yaw = yawOf(dx || 0.01, dz);
  Object.assign(b, { vx: 0, vy: 0, vz: 0 });
  world.events.emit('flicker', { by: f, target: t, from, x: to.x, y: to.y + 1.6, z: to.z });
}

function letThemFall(f, world) {
  const s = f.super;
  for (const t of s.hits) {
    if (!t.canBeHit()) continue;
    const [dx, dz] = [t.body.x - f.body.x, t.body.z - f.body.z];
    const gap = Math.hypot(dx, dz) || 1;
    const answer = land(world, f, t, cuts.share, cuts.knock, cuts.stop, dx / gap, dz / gap);
    if (answer === 'hit' || answer === 'broken') countHit(f, shareOf(t, cuts.share), cuts.name);
    scar(world, t.body.x, t.body.y + 2, t.body.z, cuts.scar, cuts.wall, f);
  }
  f.hitstop = 0;
  world.events.emit('cutsLand', { by: f, targets: s.hits });
}

export function runCuts(f, cmd, dt, world) {
  const s = f.super;
  const count = s.hits.length;
  hold(f, dt, s.step < count * cuts.rounds ? 0 : 30);
  s.time -= dt;
  if (s.time > 0) return;
  if (!count) {
    if (s.missed) endUltimate(f, world);
    s.missed = true;
    s.time = cuts.miss;
    return;
  }
  if (s.step < count * cuts.rounds) {
    const t = s.hits[s.step % count];
    s.step += 1;
    s.time = cuts.step;
    if (t.canBeHit() && gapTo(t, f.body.x, f.body.y + 1.5, f.body.z) < cuts.seek * 1.5) pass(f, t, world);
    else s.time = 0;
    return;
  }
  if (s.step === count * cuts.rounds) {
    s.step += 1;
    s.time = cuts.hush;
    world.events.emit('sheathe', f);
    return;
  }
  letThemFall(f, world);
  endUltimate(f, world);
}
