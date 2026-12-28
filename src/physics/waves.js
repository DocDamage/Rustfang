// Metres and simulation seconds. Deep-water dispersion: omega² = g |k|.
export const spectrum = [
  [24, .093, .43], [13, .055, 1.25], [8, .036, -.36], [5, .021, 2.1],
].map(([length, amplitude, angle]) => {
  const k = 2 * Math.PI / length;
  return { x: k * Math.cos(angle), z: k * Math.sin(angle), w: Math.sqrt(9.81 * k), amplitude };
});

export function sampleWaves(x, z, time, out = {}) {
  let height = 0, dx = 0, dz = 0, velocity = 0;
  for (const wave of spectrum) {
    const phase = wave.x * x + wave.z * z - wave.w * time;
    const slope = wave.amplitude * Math.cos(phase);
    height += wave.amplitude * Math.sin(phase);
    dx += slope * wave.x;
    dz += slope * wave.z;
    velocity -= slope * wave.w;
  }
  return Object.assign(out, { height, dx, dz, velocity });
}

export const MAX_RINGS = 24;
export const LIFETIME = 2.4;

export function disturb(world, b, strength) {
  const rings = world.rings ??= [];
  if (rings.length >= MAX_RINGS) rings.shift();
  rings.push({ x: b.x, z: b.z, time: world.time, strength });
}
