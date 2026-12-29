// World-space pendulums for hair, clothing and weighted accessory bones.
// Links keep their bind lengths through turns, impacts and flips.
import { Quaternion, Vector3 } from 'three';
import { adultDriver, driverSpring } from './body-spring.js';
import { samplePhysicsClip } from './physics-motion.js';
import { updateCages } from './cage.js';

const v = () => new Vector3();
const axis = v(), normal = v(), offset = v(), anchor = v(), desired = v();
const worldQ = new Quaternion(), rot = new Quaternion();
const turn = new Quaternion(), centre = v();
const qualityLevels = {
  low: { hz: 60, iterations: 1 }, medium: { hz: 120, iterations: 2 },
  high: { hz: 120, iterations: 3 }, ultra: { hz: 180, iterations: 4 },
};
const defaults = { stiffness: 1, gravity: 1, damping: 1, elasticity: 1, collision: 1 };
const bounded = (n, fallback, low, high) => Number.isFinite(n) ? Math.min(high, Math.max(low, n)) : fallback;

function create(rig) {
  const { bones: b, d = {} } = rig;
  const settings = new Map();
  for (const spring of rig.physics?.springs ?? []) {
    const bone = b[spring.bone];
    if (bone?.isBone) settings.set(bone, spring);
  }
  function link(bone, rest) {
    const spec = settings.get(bone);
    settings.delete(bone);
    return { bone, rest, spec, bind: bone.quaternion.clone(), len: rest.length(),
      p: v(), velocity: v(), last: v(), goal: v(), previous: v() };
  }
  const chains = (rig.chains ?? []).map(({ bones: names, tip, kind, side, soft }) => ({
    links: names.map((name, j) => link(b[name], b[names[j+1]]?.position.clone() ?? tip.clone())),
    hair: kind === 'hair', side, soft, leg: b[side < 0 ? 'leg0' : 'leg1'], knee: b[side < 0 ? 'shin0' : 'shin1'],
  }));
  if (!rig.chains) for (const i of [0, 1]) for (const hair of [true, false]) {
    const side = i ? 1 : -1;
    const base = b[(hair ? 'hair' : 'cloth') + i], tip = b[(hair ? 'lock' : 'hem') + i];
    if (!base || !tip) continue;
    const long = hair ? ['tails','veil','prism','truss','moth','quiff','rail'].includes(d.hat) :
      ['veil','prism','helmet','top','rail','curls','quiff','flare'].includes(d.hat);
    const drop = hair ? .15 : tip.position.y > -.1 ? .081 : .191;
    const links = [link(base, tip.position.clone()), link(tip, new Vector3(side*.016, -drop, hair ? -.052 : -.068))];
    chains.push({ links, hair, side, soft: long ? 1 : .57, leg: b['leg'+i], knee: b['shin'+i] });
  }
  // An extra spring can be a weighted leaf without a dedicated end bone.
  // The local tip is measured from the pivot, in metres.
  for (const [bone, spec] of settings) {
    const rest = bone.children.find(child => child.isBone)?.position.clone() ?? bone.position.clone();
    if (spec.tip?.length === 3 && spec.tip.every(Number.isFinite)) rest.fromArray(spec.tip);
    if (rest.lengthSq() < 1e-10) rest.set(0, -.1, 0);
    chains.push({ links: [link(bone, rest)], extra: true, soft: 1, side: 0 });
  }
  const depth = ({ links }) => {
    let n = 0;
    for (let node = links[0]?.bone; node; node = node.parent) n++;
    return n;
  };
  if (rig.physics?.springs?.length) chains.sort((a, b) => depth(a) - depth(b));
  return { chains, previous: v(), clock: 0, adult: adultDriver(d.id), controls: { ...defaults } };
}

function collide(p, a, b, r) {
  axis.subVectors(b, a);
  const f = Math.min(1, Math.max(0, normal.subVectors(p, a).dot(axis) / Math.max(1e-8, axis.lengthSq())));
  normal.addScaledVector(axis, -f);
  const dist = normal.length();
  if (dist < r && dist > 1e-6) p.addScaledVector(normal, (r - dist) / dist);
}

function limit(p, a, d, len, max) {
  offset.subVectors(p, a).normalize();
  const cosine = offset.dot(d);
  if (cosine < Math.cos(max)) {
    offset.addScaledVector(d, -cosine).normalize().multiplyScalar(Math.sin(max)).addScaledVector(d, Math.cos(max));
  }
  if (offset.lengthSq() < 1e-10) offset.copy(d);
  p.copy(a).addScaledVector(offset.normalize(), len);
}

const neck = v(), head = v(), chest = v(), hips = v(), hip = v(), joint = v();

export function secondary(rig, dt, now) {
  const fresh = !rig.dynamics, sim = rig.dynamics ??= create(rig);
  const reset = fresh || dt > .12 || now < sim.time || now - sim.time > .3 ||
    sim.previous.distanceToSquared(rig.root.position) > 4;
  sim.reset = reset;
  sim.previous.copy(rig.root.position);
  sim.time = now;
  const quality = Object.hasOwn(qualityLevels, rig.physicsQuality) ? rig.physicsQuality : 'medium';
  const { hz, iterations } = qualityLevels[quality];
  const { controls } = sim;
  for (const key in defaults) {
    controls[key] = bounded(rig.physicsControls?.[key], 1, key === 'stiffness' ? .1 : 0, 2);
  }
  const elapsed = Math.max(0, Math.min(dt, .1));
  const steps = Math.max(1, Math.ceil(elapsed * hz)), h = Math.max(.0001, elapsed / steps);
  sim.clock += elapsed;
  const b = rig.bones;
  if (sim.adult && (!rig.reducedMotion || rig.bodySpring)) driverSpring(rig, now, reset);
  const baked = samplePhysicsClip(rig, now);
  rig.root.updateWorldMatrix(true, true);
  // Arcade direction changes can rotate the whole driver in one frame.
  // Carry the excess turn through the spring state instead of whipping
  // long pelts and wings across the body to catch up with their anchors.
  rig.root.getWorldQuaternion(worldQ);
  sim.facing ??= worldQ.clone();
  const yawChange = sim.facing.angleTo(worldQ);
  const carry = !reset && elapsed > 0 && yawChange > .00001;
  if (carry) {
    centre.setFromMatrixPosition(rig.root.matrixWorld);
    turn.copy(sim.facing).invert().premultiply(worldQ);
  }
  if (elapsed > 0 || reset) sim.facing.copy(worldQ);
  if (b.neck && b.face) {
    neck.setFromMatrixPosition(b.neck.matrixWorld);
    head.setFromMatrixPosition(b.face.matrixWorld);
  }
  if (b.chest) chest.setFromMatrixPosition(b.chest.matrixWorld);
  if (b.hips) hips.setFromMatrixPosition(b.hips.matrixWorld);
  const collision = quality === 'low' ? 0 : controls.collision;
  for (const { links, hair, side, soft = 1, leg, knee, extra } of sim.chains) {
    if (leg && knee) {
      hip.setFromMatrixPosition(leg.matrixWorld);
      joint.setFromMatrixPosition(knee.matrixWorld);
    }
    for (const [j, l] of links.entries()) {
      const { bone, p, velocity, rest, len, bind, spec } = l;
      if (baked?.has(bone) || (rig.reducedMotion && (extra || spec))) {
        if (!baked?.has(bone)) bone.quaternion.copy(bind);
        l.resume = true;
        bone.updateWorldMatrix(false, true);
        continue;
      }
      if (!reset && !l.resume && elapsed === 0) continue;
      if (carry && (yawChange > .15 || bone.name.startsWith('pelt'))) {
        p.sub(centre).applyQuaternion(turn).add(centre);
        l.previous.sub(centre).applyQuaternion(turn).add(centre);
        velocity.applyQuaternion(turn);
      }
      bone.parent.getWorldQuaternion(worldQ);
      bone.getWorldPosition(l.goal);
      desired.copy(rest).applyQuaternion(bind).applyQuaternion(worldQ).normalize();
      const inertia = bounded(spec?.inertia, 1, 0, 1);
      if (reset || l.resume) {
        l.resume = false;
        velocity.setScalar(0);
        l.previous.copy(l.goal);
        p.copy(l.goal).addScaledVector(desired, len);
      } else if (inertia < 1) {
        // Follow part of the anchor translation rather than lagging behind it.
        p.addScaledVector(offset.subVectors(l.goal, l.previous), 1 - inertia);
        l.previous.addScaledVector(offset, 1 - inertia);
      }
      const mass = bounded(spec?.mass, 1, .001, 1000);
      const k = (hair ? 176 : 126) * (j ? .79 : 1) / soft;
      const stiffness = bounded(spec?.stiffness, k, 0, 1e6) * controls.stiffness / mass;
      const decay = bounded(spec?.damping, hair ? 16 : 12, 0, 1e5) * controls.damping / mass;
      const damp = Math.exp(-h * decay);
      const gravity = bounded(spec?.gravity, hair ? 2.4 : 4.6, -100, 100) * controls.gravity;
      const angle = bounded(spec?.angle, soft * (j ? .58 : .49), 0, Math.PI);
      const radius = bounded(spec?.radius, 0, 0, 1);
      const max = Math.min(Math.PI, angle * controls.elasticity);
      for (let k = 1; k <= steps; k++) {
        anchor.lerpVectors(l.previous, l.goal, k / steps);
        l.last.copy(p);
        velocity.addScaledVector(offset.copy(anchor).addScaledVector(desired, len).sub(p),
          Math.min(h * stiffness, 1 / h));
        velocity.y -= h * gravity;
        if (!extra && !spec) velocity.x += h * soft * 1.15 * Math.sin(sim.clock * 4.9 + side * .86 + j);
        velocity.multiplyScalar(damp).clampLength(0, 5);
        p.addScaledVector(velocity, h);
        for (let iter = 0; iter < iterations; iter++) {
          if (collision) {
            if (hair && b.neck && b.face && b.chest) {
              collide(p, neck, head, (.102 + radius) * collision);
              collide(p, chest, neck, (.116 + radius) * collision);
            } else if (leg && knee) {
              collide(p, hip, joint, ((rig.d?.width ?? 1) * .091 + radius) * collision);
            } else if (extra && radius && b.hips && b.chest) {
              collide(p, hips, chest, (.115 + radius) * collision);
              if (b.neck) collide(p, chest, neck, (.116 + radius) * collision);
            }
          }
          limit(p, anchor, desired, len, max);
        }
        velocity.subVectors(p, l.last).multiplyScalar(1 / h).clampLength(0, 5);
      }
      l.previous.copy(l.goal);
      offset.subVectors(p, l.goal).normalize().applyQuaternion(worldQ.invert());
      rot.setFromUnitVectors(normal.copy(rest).normalize().applyQuaternion(bind), offset);
      bone.quaternion.copy(rot).multiply(bind);
      bone.updateWorldMatrix(false, true);
    }
  }
  if (rig.physics?.cages?.length) updateCages(rig, dt, now, quality, controls);
}
