// Cage coordinates and render offsets are in mesh bind space (metres, Y up).
// Skinning still runs exactly once, on the GPU. Moving the reference bone
// drives the simulation through the acceleration of each attachment point.
import { BufferGeometry, DynamicDrawUsage, Matrix3, Matrix4, Vector3 } from 'three';

const vector = () => new Vector3();
const bound = (value, fallback, min, max) => Number.isFinite(value)
  ? Math.min(max, Math.max(min, value)) : fallback;
const valid = (index, count) => Number.isInteger(index) && index >= 0 && index < count;
const axis = vector(), delta = vector(), anchor = vector(), speed = vector();
const ab = vector(), ac = vector(), ad = vector();
const ga = vector(), gb = vector(), gc = vector(), gd = vector();
const inverse = new Matrix3();

// Six times the signed volume, and its four gradients. Keeping the sign
// matters when a point is pushed through the opposite face.
function tetra(a, b, c, d) {
  ab.subVectors(b.p, a.p);
  ac.subVectors(c.p, a.p);
  ad.subVectors(d.p, a.p);
  gb.crossVectors(ac, ad);
  gc.crossVectors(ad, ab);
  gd.crossVectors(ab, ac);
  ga.copy(gb).add(gc).add(gd).negate();
  return ab.dot(gb);
}

function build(def, rig, mesh) {
  if (!def || !Array.isArray(def.points) || !def.points.length || def.points.length > 128) return;
  const bone = rig.bones?.[def.bone];
  const joint = mesh.skeleton?.bones.indexOf(bone);
  if (!bone || !(joint >= 0)) return;
  const count = def.points.length;
  const rows = (list, max) => Array.isArray(list) && list.length <= max;
  if (!rows(def.bindings, 65536) || !rows(def.edges ?? [], 512) ||
      !rows(def.tetrahedra ?? [], 384) || !rows(def.pins ?? [], count)) return;
  const pins = new Set(def.pins);
  const mass = bound(def.mass, 1, .05, 10);
  const points = [];
  for (const xyz of def.points) {
    if (!Array.isArray(xyz) || xyz.length !== 3 || !xyz.every(Number.isFinite)) return;
    const rest = vector().fromArray(xyz);
    points.push({ rest, p: rest.clone(), last: vector(), v: vector(), force: vector(),
      lambda: vector(), anchor: vector(), speed: vector(), w: pins.has(points.length) ? 0 : 1 / mass });
  }
  const edges = [], volumes = [], contacts = [];
  const adjacent = new Set();
  const pair = (i, j) => Math.min(i, j) * count + Math.max(i, j);
  for (const edge of def.edges ?? []) {
    if (!Array.isArray(edge) || edge.length !== 2 || !edge.every(i => valid(i, count))) return;
    const [i, j] = edge, a = points[i], b = points[j];
    if (adjacent.has(pair(i, j)) || !(a.w + b.w)) continue;
    const length = a.rest.distanceTo(b.rest);
    if (length < 1e-6) continue;
    adjacent.add(pair(i, j));
    edges.push({ a, b, length, lambda: 0 });
  }
  for (const cell of def.tetrahedra ?? []) {
    if (!Array.isArray(cell) || cell.length !== 4 || !cell.every(i => valid(i, count))) return;
    const [a, b, c, d] = cell.map(i => points[i]);
    const volume = tetra(a, b, c, d);
    if (Math.abs(volume) < 1e-12 || !(a.w + b.w + c.w + d.w)) continue;
    const scale = ga.lengthSq() + gb.lengthSq() + gc.lengthSq() + gd.lengthSq();
    volumes.push({ a, b, c, d, volume, scale, lambda: 0 });
  }
  const radius = bound(def.radius, .01, 0, .1);
  // Broad phase at rest is valid because each particle has a travel limit.
  const travel = .028;
  if (radius) for (let i = 0; i < count; i++) for (let j = 0; j < i; j++) {
    const a = points[i], b = points[j], length = a.rest.distanceTo(b.rest);
    if (a.w + b.w && !adjacent.has(pair(i, j)) && length > 1e-6 && length < 2 * travel + 4 * radius)
      contacts.push({ a, b, length });
  }
  const vertices = mesh.geometry.attributes.position.count;
  for (const row of def.bindings) {
    if (!Array.isArray(row) || !valid(row[0], vertices) || !valid(row[1], count) ||
        !(Number.isFinite(row[2]) && row[2] >= 0 && row[2] <= 1)) return;
  }
  if (!def.bindings.length || !points.some(pt => pt.w > 0)) return;
  return { points, bone, frame: new Matrix4(), bind: mesh.skeleton.boneInverses[joint].clone().multiply(mesh.bindMatrix),
    edges, volumes, contacts, radius, travel, bindings: def.bindings,
    stiffness: bound(def.stiffness, 700, 10, 5000), damping: bound(def.damping, 18, 0, 100),
    gravity: bound(def.gravity, .15, 0, 2), inertia: bound(def.inertia, .18, 0, 2),
    volume: bound(def.volume, .9, 0, 1) };
}

function create(rig, mesh, defs) {
  const cages = defs.map(def => build(def, rig, mesh)).filter(Boolean);
  if (!cages.length) return null;
  // Share immutable index, skinning, finish and morph buffers. Only the
  // position attribute belongs to this instance.
  const source = mesh.geometry, geometry = new BufferGeometry();
  const rest = source.attributes.position, pos = rest.clone().setUsage(DynamicDrawUsage);
  geometry.attributes = { ...source.attributes, position: pos };
  geometry.index = source.index;
  geometry.morphAttributes = source.morphAttributes;
  geometry.morphTargetsRelative = source.morphTargetsRelative;
  geometry.groups = source.groups;
  geometry.drawRange = source.drawRange;
  geometry.name = source.name;
  geometry.userData = source.userData;
  mesh.geometry = geometry;
  const totals = new Map();
  for (const cage of cages) for (const [i,, w] of cage.bindings) totals.set(i, (totals.get(i) ?? 0) + w);
  for (const cage of cages) {
    cage.bindings = cage.bindings.map(([i, j, w]) => ({
      index: i * 3, point: cage.points[j], weight: w / Math.max(1, totals.get(i)),
    }));
  }
  const indices = Uint32Array.from(totals.keys(), i => i * 3).sort();
  return { defs, mesh, geometry, source, rest, pos, indices, cages, time: NaN };
}

export function disposeCages(rig) {
  const state = rig.cageState;
  if (!state) return;
  const { mesh, geometry, source, pos } = state;
  if (mesh.geometry === geometry) mesh.geometry = source;
  // WebGLGeometries removes every buffer it sees on a dispose event.
  geometry.index = null;
  geometry.attributes = { position: pos };
  geometry.morphAttributes = {};
  geometry.dispose();
  rig.cageState = null;
}

function distance(edge, compliance) {
  const { a, b, length } = edge;
  axis.subVectors(a.p, b.p);
  const d = axis.length();
  if (d < 1e-9) axis.subVectors(a.rest, b.rest).normalize();
  else axis.multiplyScalar(1 / d);
  const dl = (length - d - compliance * edge.lambda) / (a.w + b.w + compliance);
  edge.lambda += dl;
  a.p.addScaledVector(axis, dl * a.w);
  b.p.addScaledVector(axis, -dl * b.w);
}

function preserve(cell, compliance) {
  const { a, b, c, d, volume, scale } = cell;
  const error = volume - tetra(a, b, c, d);
  const denom = a.w * ga.lengthSq() + b.w * gb.lengthSq() + c.w * gc.lengthSq() + d.w * gd.lengthSq();
  if (denom < 1e-18) return;
  const alpha = compliance * scale;
  const dl = (error - alpha * cell.lambda) / (denom + alpha);
  cell.lambda += dl;
  a.p.addScaledVector(ga, a.w * dl);
  b.p.addScaledVector(gb, b.w * dl);
  c.p.addScaledVector(gc, c.w * dl);
  d.p.addScaledVector(gd, d.w * dl);
}

function separate(contact, spacing) {
  const { a, b, length } = contact;
  const min = Math.min(spacing, length);
  axis.subVectors(a.p, b.p);
  const d = axis.length();
  if (d >= min) return;
  if (d < 1e-9) axis.subVectors(a.rest, b.rest).normalize();
  else axis.multiplyScalar(1 / d);
  const dl = (min - d) / (a.w + b.w);
  a.p.addScaledVector(axis, dl * a.w);
  b.p.addScaledVector(axis, -dl * b.w);
}

function solve(cage, dt, reset, ultra, controls) {
  const { frame } = cage;
  inverse.setFromMatrix4(frame).invert();
  const { points, edges, volumes, contacts, travel } = cage;
  const gravity = -9.81 * cage.gravity * bound(controls.gravity, 1, 0, 2);
  const steps = Math.max(1, Math.ceil(dt * (ultra ? 180 : 120)));
  const h = dt / steps;
  const stiffness = cage.stiffness * bound(controls.stiffness, 1, .1, 2);
  const damping = Math.exp(-cage.damping * bound(controls.damping, 1, 0, 2) * h);
  const elasticity = bound(controls.elasticity, 1, 0, 2);
  const spacing = cage.radius * 2 * bound(controls.collision, 1, 0, 2);
  for (const pt of points) {
    anchor.copy(pt.rest).applyMatrix4(frame);
    if (reset || !pt.w) {
      pt.p.copy(pt.rest);
      pt.speed.setScalar(0);
      pt.v.setScalar(0);
    } else {
      speed.subVectors(anchor, pt.anchor).multiplyScalar(1 / dt);
      pt.force.subVectors(pt.speed, speed).multiplyScalar(cage.inertia / dt).clampLength(0, 45);
      pt.force.y += gravity;
      pt.force.applyMatrix3(inverse);
      pt.speed.copy(speed);
    }
    pt.anchor.copy(anchor);
  }
  if (reset) return;
  const alpha = 1 / (stiffness * h * h);
  const volumeAlpha = cage.volume ? alpha * (1 - cage.volume) / (32 * cage.volume) : 0;
  for (let step = 0; step < steps; step++) {
    for (const pt of points) if (pt.w) {
      pt.last.copy(pt.p);
      pt.lambda.setScalar(0);
      pt.v.addScaledVector(pt.force, h).multiplyScalar(damping);
      pt.p.addScaledVector(pt.v, h);
    }
    for (const edge of edges) edge.lambda = 0;
    for (const cell of volumes) cell.lambda = 0;
    for (let it = 0; it < (ultra ? 6 : 3); it++) {
      // XPBD lambdas persist across solver iterations, never across time steps.
      for (const pt of points) if (pt.w) {
        delta.subVectors(pt.rest, pt.p).addScaledVector(pt.lambda, -alpha).multiplyScalar(1 / (pt.w + alpha));
        pt.lambda.add(delta);
        pt.p.addScaledVector(delta, pt.w);
      }
      for (const edge of edges) distance(edge, alpha * elasticity / 12);
      if (cage.volume) for (const cell of volumes) preserve(cell, volumeAlpha);
      if (spacing) for (const contact of contacts) separate(contact, spacing);
    }
    for (const pt of points) if (pt.w) {
      pt.p.sub(pt.rest).clampLength(0, travel).add(pt.rest);
      pt.v.subVectors(pt.p, pt.last).multiplyScalar(1 / h).clampLength(0, 3);
    }
  }
}

const defaults = {};
export function updateCages(rig, dt, now, quality, controls = defaults) {
  const defs = rig.physics?.cages, mesh = rig.bodyMesh, ultra = quality === 'ultra';
  if (rig.reducedMotion || (!ultra && quality !== 'high') || !mesh || !Array.isArray(defs) ||
      !defs.length || defs.length > 8) {
    disposeCages(rig);
    return;
  }
  let state = rig.cageState;
  if (state && (state.defs !== defs || state.mesh !== mesh || state.geometry !== mesh.geometry)) {
    disposeCages(rig);
    state = null;
  }
  if (!state) state = rig.cageState = create(rig, mesh, defs);
  if (!state) return;
  const elapsed = now - state.time;
  if (elapsed === 0 && dt >= 0) return state;
  let reset = !(dt > 0 && dt <= .125 && elapsed > 0 && elapsed <= .2);
  for (const cage of state.cages) {
    cage.bone.updateWorldMatrix(true, false);
    const frame = cage.frame.multiplyMatrices(cage.bone.matrixWorld, cage.bind);
    const first = cage.points[0];
    if (anchor.copy(first.rest).applyMatrix4(frame).distanceToSquared(first.anchor) > 4) reset = true;
  }
  for (const cage of state.cages) solve(cage, dt, reset, ultra, controls ?? defaults);
  state.time = now;
  const { pos, rest, indices } = state;
  for (const i of indices) {
    pos.array[i] = rest.array[i];
    pos.array[i+1] = rest.array[i+1];
    pos.array[i+2] = rest.array[i+2];
  }
  for (const cage of state.cages) for (const { index, point, weight } of cage.bindings) {
    delta.subVectors(point.p, point.rest);
    pos.array[index] += weight * delta.x;
    pos.array[index+1] += weight * delta.y;
    pos.array[index+2] += weight * delta.z;
  }
  pos.clearUpdateRanges();
  pos.addUpdateRange(indices[0], indices[indices.length - 1] - indices[0] + 3);
  pos.needsUpdate = true;
  return state;
}
