// Where the ball and the bat are, from what the clip says about them and where the hands ended up.
//   R L      in that palm            both     between the hands        tuckR tuckL  under the arm
//   bounceR  being dribbled          arc R L low|back  passed across the body, off the floor or round the back
//   fingerR  spinning on a finger    snap     back between the feet    none         nowhere to be seen
// Three more are only for showing a move on its own, with nobody at the other end. Metres from the driver and seconds:
//   fly x y z t   leaves the hands   come x y z t  arrives in them    drop x y z t  falls to them from above
import { Quaternion, Vector3 } from 'three';

const palmOut = new Vector3(), from = new Vector3(), to = new Vector3(), spin = new Quaternion();
const X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0), Z = new Vector3(0, 0, 1);

function inPalm(rig, i, radius, out) {
  const part = rig.athlete.sides[i];
  // The palm faces the body's midline when the arm hangs, and the ball sits against it.
  palmOut.set(i ? -0.35 : 0.35, -0.5, 0.8).normalize().applyQuaternion(part.palmQ);
  return out.copy(part.palm).addScaledVector(palmOut, radius * 0.92);
}

function under(rig, i, out) {
  const { sides, chestQ, chestAt, half } = rig.athlete, { shoulder } = sides[i];
  out.set((i ? 1 : -1) * (half + 0.07), shoulder.y - 0.31, 0.11).applyQuaternion(chestQ).add(chestAt);
  return out.lerp(sides[i].palm, 0.35);
}

/** How high a dribbled ball is between the floor (0) and the hand (1) at `beat`, which counts bounces. */
export const bounceAt = (beat) => {
  const u = ((beat % 1) + 1) % 1;
  return 1 - 4 * u * (1 - u) * 1;
};

const side = (letter) => (letter === 'L' ? 1 : 0);

/**
 * Puts `out.at` and `out.q` where the ball is, in the driver's own space, and returns whether it can be seen. `since`
 * is how long the ball has been at this place and `beat` counts dribbles.
 */
export function ballAt(rig, place, since, beat, spec, out, free = true) {
  const { at, q } = out, { radius } = spec, size = rig.athlete;
  const [kind, ...rest] = place.split(' ');
  q.copy(size.chestQ);
  if (kind === 'both') {
    at.copy(size.sides[0].palm).add(size.sides[1].palm).multiplyScalar(0.5);
    // Until the second hand arrives the ball stays in the better one.
    const gap = size.sides[0].palm.distanceTo(size.sides[1].palm) / radius;
    if (gap > 4) at.lerp(inPalm(rig, size.main, radius, from), Math.min(1, (gap - 4) / 1.5));
    if (spec.long) q.setFromUnitVectors(Z, to.copy(size.sides[0].palm).sub(size.sides[1].palm).normalize());
    return true;
  }
  if (/^[RL]$/.test(kind)) {
    inPalm(rig, side(kind), radius, at);
    if (spec.long) q.copy(size.sides[side(kind)].palmQ).multiply(spin.setFromAxisAngle(X, 1.1));
    return true;
  }
  if (kind.startsWith('tuck')) {
    under(rig, side(kind.at(-1)), at);
    if (spec.long) q.multiply(spin.setFromAxisAngle(X, 0.35));
    return true;
  }
  if (kind.startsWith('bounce')) {
    inPalm(rig, side(kind.at(-1)), radius, at);
    at.y = radius + Math.max(0, at.y - radius) * bounceAt(beat);
    q.setFromAxisAngle(X, beat * 5);
    return true;
  }
  if (kind.startsWith('finger')) {
    const part = size.sides[side(kind.at(-1))];
    at.copy(part.palm);
    at.y += radius + 0.1;
    q.setFromAxisAngle(Y, since * 16);
    return true;
  }
  if (kind === 'arc') {
    const [a, b, way] = rest, u = Math.min(1, since / 0.24);
    inPalm(rig, side(a), radius, from);
    inPalm(rig, side(b), radius, to);
    at.lerpVectors(from, to, u);
    if (way === 'low') at.y = radius + (at.y - radius) * bounceAt(u);
    else at.z -= Math.sin(u * Math.PI) * (0.3 + radius);
    return true;
  }
  if (kind === 'snap') {
    at.set(0, 0.16 + since * 1.2, 0.35 - since * 9);
    return since < 0.3;
  }
  if (!free || kind === 'none') return false;
  return onItsOwn(rig, kind, rest, since, spec, out);
}

/** The flights that show a move off by itself. */
function onItsOwn(rig, kind, rest, since, spec, { at, q, start }) {
  const low = rest[0] === 'bounce';
  const [x, y, z, time] = rest.slice(low ? 1 : 0).map(Number);
  const u = since / time;
  if (kind === 'fly') {
    from.copy(start);
    to.set(x, y, z);
    at.lerpVectors(from, to, u);
    if (low) {
      const v = Math.min(1, u / 0.64);
      at.y = u < 0.64 ? from.y + (spec.radius - from.y) * v * (0.35 + 0.65 * v) : spec.radius + (y - spec.radius)
        * Math.sin(Math.min(1, (u - 0.64) / 0.36) * Math.PI / 2);
    } else at.y += 4.9 * time * time * u * (1 - u);
    if (at.y < spec.radius) at.y = spec.radius;
    if (spec.long) q.setFromUnitVectors(Z, to.sub(from).normalize()).multiply(spin.setFromAxisAngle(Z, since * 38));
    else q.setFromAxisAngle(X, -since * 11);
    return u < 1.35;
  }
  const { palm } = rig.athlete.sides[0];
  to.copy(palm).lerp(rig.athlete.sides[1].palm, 0.5);
  if (u > 1) return false;
  from.set(x, y + (kind === 'drop' ? 0.9 : 0), z);
  at.lerpVectors(from, to, kind === 'drop' ? u * u : u);
  q.setFromAxisAngle(X, since * 9);
  return true;
}

/** Lays a bat (its handle at the origin, barrel up Y) through both hands, or in the better one alone. */
export function batAt(rig, firm, { at, q }) {
  const size = rig.athlete, hand = size.sides[size.main];
  q.copy(hand.palmQ).multiply(spin.setFromAxisAngle(X, 1.75));
  at.copy(hand.palm);
  if (rig.limbs?.[size.main]?.grip) {
    // Main hand is above the support hand. Keep it on the actual shaft
    // throughout the handoff, including when the second arm cannot reach.
    q.setFromUnitVectors(Y, size.aim);
    at.addScaledVector(size.aim, -.115 * firm);
    return;
  }
  if (firm < 0.02) return;
  spin.setFromUnitVectors(Y, size.aim);
  q.slerp(spin, firm);
  at.lerp(size.grip, firm);
}
