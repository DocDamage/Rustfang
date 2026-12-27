import {volumeContact} from '../combat/armor-contact.js';
// Some dashes hurt whoever they go through.
import { deliver, gapTo } from '../combat/hits.js';
import { DASHES, TRAVERSAL } from '../config/traversal.js';

/** Called every tick of a dash. Each one touches a target once. */
export function cutThrough(f, world) {
  const { cut } = DASHES[TRAVERSAL[f.def.id].dash];
  if (!cut || f.dash.time <= 0) return;
  const { body: b, dash: d } = f;
  for (const t of world.targets) {
    if (t === f || !t.canBeHit() || d.hits.includes(t) || f.hold.target === t) continue;
    if (gapTo(t, b.x + d.x * cut.reach, b.y + 1.8, b.z + d.z * cut.reach) > cut.radius) continue;
    const contact=volumeContact(world,t,b.x+d.x*cut.reach,b.y+1.8,b.z+d.z*cut.reach,cut.radius);
    if(contact===null)continue;
    d.hits.push(t);
    const answer = deliver(world, f, t, cut, d.x, d.z,1,contact);
    if (answer === 'hit' || answer === 'broken') {
      world.events.emit('dashCut', { by: f, target: t, dirX: d.x, dirZ: d.z });
    }
  }
}
