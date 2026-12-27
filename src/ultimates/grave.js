import {volumeContact} from '../combat/armor-contact.js';
// Mass Grave: the ground opens, hands come out of it, and nobody who is standing there gets to leave before the scythe
// comes down.
import { ULTIMATES } from '../config/ultimates.js';
import { gapTo } from '../combat/hits.js';
import { boom, hold } from '../supers/common.js';
import { placeSpot, seize } from './catch.js';
import { countHit, endUltimate, land, shareOf } from './share.js';

const { grave } = ULTIMATES;

export function startGrave(f, world) {
  placeSpot(f, grave.seek, grave.ahead, world);
  Object.assign(f.super, { step: 0, time: 0, hits: [] });
}

export const windGrave = (f, dt) => hold(f, dt);

function open(f, world) {
  const s = f.super;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || t.tie?.kind || Math.abs(t.body.y - s.y) > grave.high) continue;
    if (gapTo(t, s.x, t.body.y, s.z) > grave.radius) continue;
    const contact=volumeContact(world,t,s.x, t.body.y, s.z,grave.radius);
    if(contact===null)continue;
    if (seize(f, t, grave.hold + 0.2, world, false, contact)) s.hits.push(t);
  }
  s.missed = !s.hits.length;
  s.time = s.missed ? grave.miss : grave.hold;
  world.events.emit('graveOpen', { by: f, targets: s.hits, x: s.x, y: s.y, z: s.z });
}

/** They are only free to be hit once the hands let go, and that is the same moment. */
function reap(f, world) {
  const s = f.super;
  for (const t of s.hits) {
    if (t.state !== 'held' && !t.isDummy) continue;
    t.letGo();
    const [dx, dz] = [t.body.x - s.x, t.body.z - s.z];
    const gap = Math.hypot(dx, dz) || 1;
    const result=land(world, f, t, grave.part, grave.knock, grave.stop, dx / gap, dz / gap);
    if(result==='hit'||result==='broken')countHit(f, shareOf(t, grave.part), grave.name);
  }
  f.hitstop = 0;
  boom(world, f, s.x, s.y + 1.5, s.z, grave.blast, grave.wall, 'grave');
  world.events.emit('graveCut', { by: f, x: s.x, y: s.y, z: s.z });
}

export function runGrave(f, cmd, dt, world) {
  const s = f.super;
  hold(f, dt);
  if (s.step === 0) {
    s.step = 1;
    open(f, world);
    return;
  }
  s.time -= dt;
  if (s.time > 0) {
    for (const t of s.hits) if (t.state === 'held') Object.assign(t.body, { vx: 0, vy: 0, vz: 0 });
    return;
  }
  if (!s.missed) reap(f, world);
  endUltimate(f, world);
}
