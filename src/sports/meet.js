// Where a foot, a bat, a racquet or a head meets the ball, and the places a ball can be on its way there. A driver's
// own limbs decide where that is, so a toss comes down on the strings of the shortest and the tallest alike.
//   rest             on the grass, where the kick will find it      toeR kneeR chest head   sitting on that part
//   toss up t        out of the hand, over the spot and down to it
//   pop toeL up t    off one part and onto another
//   meet x y z t     from there to the spot; `meet bounce x y z t` comes up off the ground first
import { Vector3 } from 'three';
import { applyPose } from './body.js';
import { hitOf } from './book.js';
import { batAt } from './carry.js';
import { drawClip } from './frames.js';
import { AT, mirror, SIZE } from './pose.js';
import { clamp01 } from '../core/maths.js';

const aim = new Vector3(), flat = new Vector3(), side = new Vector3(), from = new Vector3(), to = new Vector3();
const X = new Vector3(1, 0, 0);
const HEAD = { racquet: 0.47, paddle: 0.24 }; // from the hand to the middle of the strings or the face
const OWN = { bat: 'bat', racquet: 'racquet', paddle: 'racquet', basketball: 'handR' };
const PLACES = /^(rest|toss|pop|meet|toe[RL]|knee[RL]|chest$|head$)/;
export const isMeeting = (place) => PLACES.test(place);

/** Lays a racquet through the hand, or both, pointing the way the pose says with its face to the front. */
export function racquetAt(rig, pose, { at, q }, turn) {
  const size = rig.athlete, firm = pose[AT.w];
  at.copy(size.sides[size.main].palm);
  if (!rig.limbs?.[size.main]?.grip && firm > 0.02) at.lerp(size.grip, firm);
  aim.set(pose[AT.a], pose[AT.a + 1], pose[AT.a + 2]).normalize().applyQuaternion(size.chestQ);
  if (rig.limbs?.[size.main]?.grip && size.aim.lengthSq() > .9) aim.copy(size.aim);
  flat.set(size.main ? -0.25 : 0.25, 0.35, 1).addScaledVector(aim, -flat.dot(aim)).normalize();
  side.crossVectors(aim, flat);
  q.setFromRotationMatrix(turn.makeBasis(side, aim, flat));
}

/** The middle of a ball that touches a part of the body, in the driver's own space. */
function partAt(rig, name, radius, out) {
  const { root, bones: b, limbs, athlete: size, face } = rig, i = name.at(-1) === 'L' ? 1 : 0;
  if (name.startsWith('hand')) return out.copy(size.sides[i].palm).add(to.set(0, radius * 0.5, radius * 0.8));
  if (name === 'chest') {
    const deep = Math.max(0.13, size.girth.deep[13]);
    return out.set(0, 0.26, deep + radius).applyQuaternion(size.chestQ).add(size.chestAt);
  }
  if (name === 'head') (b?.face ?? face).localToWorld(out.set(0, 0.17, 0.13 + radius));
  else if (name.startsWith('knee')) (b ? b['shin' + i] : limbs[i].shin).getWorldPosition(out);
  else if (b) b['foot' + i].localToWorld(out.set(0, -0.02, 0.13));
  else limbs[i].shin.localToWorld(out.set(0, -0.36 * rig.d.legs, 0.13));
  root.worldToLocal(out);
  if (name.startsWith('knee')) out.add(to.set(0, radius + 0.08, 0.05));
  else if (name.startsWith('toe')) out.y += radius + 0.04;
  else if (name.startsWith('foot')) out.z += radius * 0.9;
  out.y = Math.max(radius, out.y);
  return out;
}

const struck = new Float32Array(SIZE), known = new WeakMap();
const tool = { at: new Vector3(), q: null };
/**
 * Where a clip strikes the ball, in the driver's own space. Finding out poses the rig, so `again` has to put it back as
 * it was; that happens once for each clip.
 */
export function sweetOf(rig, clip, lefty, spec, again, turn) {
  if (!known.has(rig)) known.set(rig, new Map());
  const mine = known.get(rig), key = clip.name + (lefty ? ' left' : '');
  if (mine.has(key)) return mine.get(key);
  const size = rig.athlete, spot = new Vector3(), bends = size.sides.map((part) => part.bend.clone());
  const what = clip.source.info.meets ?? OWN[clip.prop] ?? 'footR';
  drawClip(clip, hitOf(clip), struck);
  if (lefty) mirror(struck);
  size.main = lefty ? 1 : 0;
  const stick = what === 'bat' || what === 'racquet', hold = { bat: stick, radius: spec.radius, top: size.main };
  if (what === 'racquet') hold.top = 1 - size.main;
  applyPose(rig, struck, hold, 0);
  rig.root.updateMatrixWorld(true);
  tool.q ??= rig.root.quaternion.clone();
  if (what === 'bat') {
    batAt(rig, struck[AT.w], tool);
    spot.set(0, 0.66, 0).applyQuaternion(tool.q).add(tool.at);
  } else if (what === 'racquet') {
    racquetAt(rig, struck, tool, turn);
    spot.set(0, HEAD[clip.prop] ?? HEAD.racquet, spec.radius).applyQuaternion(tool.q).add(tool.at);
  } else {
    const mirrored = lefty ? what.replace(/[RL]$/, (s) => (s === 'R' ? 'L' : 'R')) : what;
    partAt(rig, mirrored, spec.radius, spot);
  }
  size.sides.forEach((part, i) => part.bend.copy(bends[i]));
  mine.set(key, spot);
  again();
  return spot;
}

/**
 * Puts `out.at` and `out.q` where the ball is and returns whether it can be seen. `spot()` is where it will be struck
 * and `gone()` how far the driver still has to travel until then.
 */
export function meetAt(rig, place, since, spec, out, { spot, gone, alone }) {
  const { at, q, start } = out, { radius } = spec, [kind, ...rest] = place.split(' ');
  q.setFromAxisAngle(X, kind === 'rest' ? 0 : -since * 8);
  if (kind === 'rest') {
    const left = gone();
    at.copy(spot()).add(to.set(left.left, 0, left.ahead));
    at.y = radius;
    return alone;
  }
  if (kind === 'toss' || kind === 'pop') {
    const [up, time] = rest.slice(-2).map(Number), u = Math.min(1, since / time);
    if (kind === 'toss') to.copy(spot());
    else to.copy(partAt(rig, rest[0], radius, from));
    at.lerpVectors(start, to, u);
    at.y = Math.max(radius, at.y + 4 * up * u * (1 - u));
    return true;
  }
  if (kind === 'meet') {
    const low = rest[0] === 'bounce', [x, y, z, time] = rest.slice(low ? 1 : 0).map(Number), u = since / time;
    if (u > 1.02 || !alone) return false;
    to.copy(spot());
    at.lerpVectors(from.set(x, y, z), to, clamp01(u));
    const down = 0.68, v = u / down, w = (u - down) / (1 - down);
    if (low) at.y = u < down ? y + (radius - y) * v * (0.3 + 0.7 * v) : radius + (to.y - radius) * w * (1.7 - 0.7 * w);
    else at.y += 1.2 * time * time * 4 * u * (1 - u);
    return true;
  }
  partAt(rig, kind, radius, at);
  return true;
}
