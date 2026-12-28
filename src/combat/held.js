import {scriptedContact} from './armor-contact.js';
// Letting go of things and hitting people with them. Everything here works the same for players and bots.
import { GRAB, HEAVY, PROP } from '../config/props.js';
import { castSegment } from '../physics/queries.js';
import { scoreHit } from './damage.js';
import { heldFoe } from './grip.js';
import { deliver, strikeSphere } from './hits.js';
import { seekTarget } from './targeting.js';
import { throwAt } from './thrown.js';
import { GRIPS, untie } from './tie.js';

/** Where something let go of ends up: in front of the robot, but never on the far side of a wall. */
function spotAhead(f, ahead, high) {
  const { x, y, z } = f.body;
  return { x: x + Math.sin(f.yaw) * ahead, y: y + high, z: z + Math.cos(f.yaw) * ahead };
}

export function setFree(f, t, ahead, world) {
  const { x, y, z } = f.body;
  const to = spotAhead(f, ahead, 0.6);
  const clear = castSegment(world.colliders, x, y + 1.6, z, to.x, to.y + 1, to.z) >= 1;
  Object.assign(t.body, clear ? to : { x, y: y + 0.6, z }, { vx: 0, vy: 0, vz: 0, grounded: false });
  t.grab.safe = world.time + GRAB.safe;
  t.letGo();
}

/** Lets go of everything without throwing it. Being hit, flipping and starting a super all end here. */
export function putDown(f, world) {
  const { item } = f.grab;
  const foe = heldFoe(f) ?? (GRIPS.includes(f.tie.kind) && f.tie.lead ? f.tie.with : null);
  if (item) {
    f.grab.item = null;
    const { x, y, z } = spotAhead(f, 1.4, item.spec.size >= HEAVY ? 3 : 1.4);
    Object.assign(item, { x, y, z });
    const push = 3;
    world.props.send(item, item.spec.size >= HEAVY ? 'thrown' : 'loose', Math.sin(f.yaw) * push, 2,
      Math.cos(f.yaw) * push, f);
  }
  if (!foe) return;
  untie(f);
  setFree(f, foe, 2.2, world);
}

/** One swing of whatever is in hand. Called when the blow should land. */
export function strikeHeld(f, move, world) {
  const a = f.attack;
  const { item } = f.grab;
  const foe = heldFoe(f);
  if (!item && !foe) return;
  const spec = item?.spec;
  const reach = spec?.reach ?? 3.4;
  const large = spec?.size >= HEAVY;
  const [x, z] = [f.body.x + a.dirX * reach * 0.75, f.body.z + a.dirZ * reach * 0.75];
  const blow = { damage: spec?.swing ?? GRAB.harm, heavy: true, stop: move.stop, kind: 'swing',
    knock: large ? PROP.bigSwingKnock : spec ? PROP.swingKnock : GRAB.knock };
  world.events.emit('propSwing', { by: f, item, foe, x, y: f.body.y, z, large });
  strikeSphere(world, f, a.hits, blow, x, f.body.y + 1.8, z, spec?.wide ?? 2.6);
  if (foe && heldFoe(f) === foe && scriptedContact(world,f,foe,{volume:'grip'})!==null) {
    foe.suffer(scoreHit(f, f.tie.harmed ? GRAB.again : GRAB.harm, world.time).dealt, f);
    f.tie.harmed = true;
    if (!foe.isDummy) world.events.emit('hurt', foe);
  }
  if (!item || f.grab.item !== item) return;
  item.left -= 1;
  if (item.left > 0) return;
  f.grab.item = null;
  Object.assign(item, { x, y: f.body.y + 1.6, z });
  world.props.smash(item);
}

/** Lets fly with whatever is in hand, at somebody if there is anybody to aim at. */
export function hurl(f, world) {
  const a = f.attack;
  const { item } = f.grab;
  const foe = heldFoe(f);
  if (foe) {
    untie(f);
    setFree(f, foe, 2.4, world);
    deliver(world, f, foe, { damage: GRAB.harm, heavy: true, stop: 0.12, kind: 'hurl', knock: GRAB.throwKnock },
      a.dirX, a.dirZ);
    world.events.emit('propThrow', { by: f, item: null, foe });
    return;
  }
  if (!item) return;
  f.grab.item = null;
  const from = { x: f.body.x + a.dirX * 1.6, y: f.body.y + 3.4, z: f.body.z + a.dirZ * 1.6 };
  if (castSegment(world.colliders, f.body.x, from.y, f.body.z, from.x, from.y, from.z) < 1) {
    Object.assign(from, { x: f.body.x, z: f.body.z });
  }
  const target = seekTarget(world, f, a.dirX, a.dirZ, PROP.tossRange);
  const { tossSpeed } = PROP;
  const { vx, vy, vz } = target ? throwAt(from, target, tossSpeed)
    : { vx: a.dirX * tossSpeed, vy: 6, vz: a.dirZ * tossSpeed };
  Object.assign(item, { x: from.x, y: from.y, z: from.z });
  world.props.send(item, 'thrown', vx, vy, vz, f);
  world.events.emit('propThrow', { by: f, item, foe: null });
}
