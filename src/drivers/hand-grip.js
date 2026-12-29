// Grip fitting happens once in the bind pose. Every weapon, the hand surface
// and its sleeve then follow the same animated wrist. Metres, local +Z shaft.
import { Bone, BufferGeometry, Quaternion, Vector3 } from 'three';
import { centroid, digitRings, wristIslands } from './hand-topology.js';

const fitted = new WeakMap();
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function dimensions(name, wrist, target, side) {
  const center = new Vector3().fromArray(target).sub(wrist);
  const length = Math.abs(center.y);
  let radius = .19 * length, halfLength = .38 * length;
  // Solid boxing gloves, a pincer and a pair of hooks have different contact
  // surfaces. Seat the shaft against the mitt or between the opposing tines.
  if (name === 'punchline') {
    center.set(-side * .127, -.205, .061);
    radius = .041;
    halfLength = .139;
  } else if (name === 'tall-order-alt') {
    center.set(0, -.338, .014);
    radius = .061;
    halfLength = .035;
  } else if (name === 'dock-brawler-alt') {
    center.set(side * .016, -.336, .041);
    radius = side < 0 ? .067 : .057;
    halfLength = .104;
  } else if (name === 'hellblock') {
    center.set(-side * .010, -.151, .017);
    radius = .017;
    halfLength = .080;
  } else center.y -= .055 * length;
  return { center, radius, halfLength, length };
}

// Each joint stores an absolute bind pivot. The geometry can be cached
// between instances, but bone transforms and curl are always per driver.
function segment(hand, finger, point, open) {
  const chain = hand.digits[finger] ??= [];
  const id = hand.next++;
  chain.push({ id, point, open, name: 'digit'+hand.i+'_'+finger+'_'+chain.length });
  return id;
}

function skin(hand, node, first, second = first, amount = 0) {
  const { skinIndex, skinWeight, position } = hand.geometry.attributes;
  const w = Math.round(255 * Math.max(0, Math.min(1, amount)));
  for (const j of node.copies) {
    position.setXYZ(j, ...node.point);
    skinIndex.setXYZW(j, first, second, 0, 0);
    skinWeight.array.set([255-w, w, 0, 0], j*4);
  }
}

function fitTube(hand, rings, finger) {
  const { side, center, length, radius, wrist } = hand;
  const thumb = finger === 4;
  const pivots = thumb ? [1, 6] : [1, 6, 11];
  const angles = thumb ? [-.31, -.48] : [.32, 1.24, 1.2];
  const ids = [], before = rings.map(centroid);
  for (const [row, ring] of rings.entries()) {
    const t = (Math.max(1, Math.min(row, rings.length-2))-1) / (rings.length-3);
    const middle = centroid(ring);
    const x = middle.x - center.x, y = middle.y - center.y;
    if (thumb) {
      // Bring the pad opposite the index finger. Keep the root on the palm.
      middle.x -= side * .24 * length * smooth(.17, .94, t);
    } else {
      const angle = Math.atan2(y, x) - side * .13 * smooth(.6, 1, t);
      const thickness = Math.max(...ring.map(n => Math.abs(n.point.z - middle.z)));
      const distance = radius + thickness * .96;
      const blend = smooth(0, .24, t);
      middle.x += (Math.cos(angle)*distance - x) * blend;
      middle.y += (Math.sin(angle)*distance - y) * blend;
    }
    const shift = middle.clone().sub(centroid(ring));
    for (const node of ring) node.point.add(shift);
  }
  // Rotate the painted surface normals with the new centreline. Keep
  // authored smoothing across the seam and the original fourth component.
  const after = rings.map(centroid);
  const tangent = (rows, i) => rows[Math.min(i+1,rows.length-2)].clone().sub(rows[Math.max(i-1,1)]).normalize();
  const rotations = rings.map((_, i) => {
    const k = Math.min(rings.length-2, Math.max(1,i));
    return new Quaternion().setFromUnitVectors(tangent(before,k), tangent(after,k));
  });
  for (const [k, pivot] of pivots.entries()) {
    ids.push(segment(hand, finger, centroid(rings[pivot]), side * angles[k]));
  }
  for (const [row, ring] of rings.entries()) {
    let a = wrist, b = ids[0], amount = smooth(0, 3, row);
    for (let k = 1; k < ids.length; k++) if (row >= pivots[k]-2) {
      a = ids[k-1];
      b = ids[k];
      amount = smooth(pivots[k]-2, pivots[k]+2, row);
    }
    for (const node of ring) {
      turnNormal(hand, node, rotations[row]);
      skin(hand, node, a, b, amount);
    }
  }
  return { before: before.at(-4), after: after.at(-4), rotation: rotations.at(-4), id: ids.at(-1) };
}

const n = new Vector3();
function turnNormal(hand, node, rotation) {
  const normal = hand.geometry.attributes.normal;
  for (const j of node.copies) {
    n.fromBufferAttribute(normal, j).applyQuaternion(rotation).normalize();
    normal.setXYZ(j, n.x, n.y, n.z);
  }
}

function fingers(hand, islands) {
  const tubes = islands.map(g => digitRings(g, hand.side)).filter(Boolean);
  const four = tubes.filter(r => r.length === 17).sort((a,b) => b[0][0].point.z - a[0][0].point.z);
  const thumb = tubes.find(r => r.length === 13);
  if (four.length !== 4 || !thumb) return false;
  const tips = [...four, thumb].map((rings, digit) => fitTube(hand, rings, digit));
  // The optional hard claw is a separate 8-ring, seven-sided tube.
  // Anchor its base on the same terminal joint as its fingertip.
  for (const group of islands) {
    if (group.length !== 58) continue;
    let nearest, distance = Infinity;
    for (const tip of tips) for (const node of group) {
      const d = tip.before.distanceTo(node.point);
      if (d < distance) { nearest = tip; distance = d; }
    }
    if (distance > hand.length * .20) continue;
    for (const node of group) {
      node.point.sub(nearest.before).applyQuaternion(nearest.rotation).add(nearest.after);
      turnNormal(hand, node, nearest.rotation);
      skin(hand, node, nearest.id);
    }
  }
  return true;
}

function shapedHand(hand, islands, name) {
  const { side, wrist, length, center } = hand;
  const hooks = name === 'tall-order-alt' || name === 'dock-brawler-alt';
  const glove = name === 'punchline';
  // Fused palms keep their surface continuous. Separate the four knuckle
  // zones on a sculpted fist; a glove, pincer or hook has two opposing jaws.
  const count = hooks || glove ? 2 : 5;
  const zones = Array.from({length:count}, () => []);
  for (const group of islands) for (const node of group) {
    const { x, y, z } = node.point.clone().sub(center);
    if (y > length * (hooks ? .45 : .23)) continue;
    let digit;
    if (hooks) digit = side*x > 0 ? 0 : 1;
    else if (glove) digit = side*x < .06 && z > .008 ? 1 : 0;
    else digit = Math.max(0, Math.min(3, Math.round((.042-z)/.032)));
    if (count === 5 && z > .053 && side*x < .005) digit = 4;
    zones[digit].push(node);
  }
  for (const [finger, nodes] of zones.entries()) {
    if (!nodes.length) continue;
    const point = centroid(nodes);
    point.y = center.y + length * (hooks ? .45 : .23);
    const sign = hooks || glove ? (finger ? -1 : 1) : finger === 4 ? -1 : 1;
    const id = segment(hand, finger, point, side * sign * (hooks ? .17 : .32));
    for (const node of nodes) {
      const influence = smooth(0, length * .48, point.y - node.point.y);
      skin(hand, node, wrist, id, influence);
    }
  }
}

/** Copy only mutable attributes. Keep the original UV, finish, morph and index buffers. */
export function fitDriverHands(body, figure, rest) {
  const cached = fitted.get(body);
  if (cached) return cached;
  const name = figure.id ?? figure.driver;
  const grips = figure.grip.map((target, i) => dimensions(name, rest['wrist'+i], target, i ? 1 : -1));
  const geometry = new BufferGeometry();
  geometry.index = body.index;
  geometry.attributes = { ...body.attributes };
  for (const k of ['position','normal','skinIndex','skinWeight']) {
    geometry.attributes[k] = body.attributes[k].clone();
  }
  geometry.morphAttributes = body.morphAttributes;
  geometry.morphTargetsRelative = body.morphTargetsRelative;
  let next = figure.bones.length;
  // Custom RF25s may already supply digits or use most of the byte palette.
  const room = next + 28 <= 256 && !figure.bones.some(([name])=>/^digit[01]_/.test(name));
  const digits = grips.map((grip, i) => {
    if (!room) return [];
    const wrist = figure.bones.findIndex(([key]) => key === 'wrist'+i);
    const center = rest['wrist'+i].clone().add(grip.center);
    const hand = { ...grip, center, i, wrist, next, geometry, digits: [], side: i ? 1 : -1 };
    const islands = wristIslands(body, wrist);
    if (!fingers(hand, islands)) shapedHand(hand, islands, name);
    next = hand.next;
    return hand.digits;
  });
  const result = { geometry, grips, digits };
  fitted.set(body, result);
  return result;
}

export function bindFingers(fitted, bones, rest, order) {
  return fitted.digits.map((digits, side) => {
    const fingers = digits.map(chain => {
      let parent = 'wrist'+side;
      return chain.map(({ name, point, id }) => {
        const bone = bones[name] = new Bone();
        bone.name = name;
        rest[name] = point.clone();
        bone.position.subVectors(point, rest[parent]);
        bones[parent].add(bone);
        order[id] = bone;
        parent = name;
        return bone;
      });
    });
    function curl(value) {
      const open = 1 - Math.max(0, Math.min(1, value));
      fingers.forEach((chain, finger) => chain.forEach((joint, k) => {
        joint.rotation.z = digits[finger][k].open * open;
      }));
    }
    return { fingers, curl };
  });
}
