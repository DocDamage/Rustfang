// Optional versioned extension shared by RF25 and RFS1. Validate at asset
// load time so a bad export cannot leave a partially simulated skeleton.
export const PHYSICS_TIERS = ['low', 'medium', 'high', 'ultra'];

export function physicsTier(requested, distanceSquared, compact = false) {
  const selected = PHYSICS_TIERS.indexOf(requested);
  const cap = distanceSquared > 40 ** 2 ? 0 : distanceSquared > 18 ** 2 ? 1 : 3;
  return PHYSICS_TIERS[Math.min(cap, selected < 0 ? (compact ? 1 : 2) : selected)];
}

function check(ok, what) {
  if (!ok) throw new Error('Invalid physics ' + what);
}
function list(values, max, what) {
  check(Array.isArray(values) && values.length <= max, what);
  return values;
}
const index = (i, n) => Number.isInteger(i) && i >= 0 && i < n;
const bounded = (n, min, max) => Number.isFinite(n) && n >= min && n <= max;

export function validatePhysics(info, name = info.id) {
  const data = info.physics;
  if (data == null) return null;
  check(data.version === 1 && (!data.model || data.model === name), 'version or model');
  const bones = new Set(info.bones.map(row => row[0]));
  const count = info.parts.find(part => part.name === 'body')?.vertices;
  const params = (item) => {
    check(item && bones.has(item.bone), 'attachment');
    for (const key of ['mass','stiffness','damping','gravity','inertia','radius','angle','volume']) {
      if (item[key] === undefined) continue;
      const max = {radius:1, angle:Math.PI, volume:1}[key] ?? 100000;
      check(bounded(item[key], key === 'mass' ? .0001 : 0, max), key);
    }
  };
  const driven = new Set(), names = new Set();
  for (const spring of list(data.springs ?? [], 256, 'springs')) {
    params(spring);
    if (spring.tip !== undefined) {
      const tip = list(spring.tip,3,'spring tip');
      check(tip.length===3 && tip.every(Number.isFinite) && Math.hypot(...tip)>1e-5,'spring tip');
    }
    check(!driven.has(spring.bone), 'duplicate spring');
    driven.add(spring.bone);
  }
  for (const clip of list(data.clips ?? [], 64, 'clips')) {
    check(typeof clip.name === 'string' && clip.name && !names.has(clip.name) && bounded(clip.fps,1,240), 'clip');
    names.add(clip.name);
    const seen = new Set();
    for (const track of list(clip.tracks, 256, 'tracks')) {
      check(bones.has(track.bone) && !seen.has(track.bone), 'track bone');
      seen.add(track.bone);
      for (const q of list(track.rotations, 36000, 'rotations')) {
        check(list(q,4,'rotation').length === 4 && q.every(Number.isFinite) && Math.abs(Math.hypot(...q)-1)<.01, 'quaternion');
      }
      check(track.rotations.length, 'empty track');
    }
    check(seen.size, 'empty clip');
  }
  for (const cage of list(data.cages ?? [], 8, 'cages')) {
    params(cage);
    const points = list(cage.points, 128, 'points');
    for (const p of points) check(list(p,3,'point').length === 3 && p.every(Number.isFinite), 'point');
    for (const i of list(cage.pins ?? [],128,'pins')) check(index(i,points.length),'pin');
    for (const [rows,width,max] of [[cage.edges,2,512],[cage.tetrahedra ?? [],4,384]]) {
      for (const row of list(rows,max,'constraints')) {
        check(list(row,width,'constraint').length === width && new Set(row).size === width &&
          row.every(i=>index(i,points.length)), 'constraint indices');
      }
    }
    for (const binding of list(cage.bindings,65536,'bindings')) {
      const [v,p,w] = list(binding,3,'binding');
      check(index(v,count) && index(p,points.length) && bounded(w,0,1), 'binding indices or weight');
    }
    check(points.length && cage.bindings.length, 'empty cage');
  }
  return data;
}

export function optionalPhysics(info, name) {
  try { return validatePhysics(info, name); }
  catch (error) {
    console.warn('Ignoring physics for ' + (name ?? info.id ?? 'driver'), error);
    return null;
  }
}
