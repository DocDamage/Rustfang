// Lines laid on the ground of a real field: whatever a game needs that is not painted there already.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';

export const chalk = (color, opacity = 1) => new MeshBasicMaterial({ color, transparent: opacity < 1, opacity,
  polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, depthWrite: opacity === 1 });

/** A ribbon `wide` metres across along a path of [x, z], lying on the ground whose height `floor(x, z)` gives. */
export function ribbon(path, wide, material, floor = () => 0, lift = 0.02) {
  const at = [], faces = [];
  path.forEach(([x, z], i) => {
    const [ax, az] = path[Math.max(0, i - 1)], [bx, bz] = path[Math.min(path.length - 1, i + 1)];
    const far = Math.hypot(bx - ax, bz - az) || 1, nx = -(bz - az) / far, nz = (bx - ax) / far;
    for (const side of [-0.5, 0.5]) {
      const u = x + nx * wide * side, v = z + nz * wide * side;
      at.push(u, floor(u, v) + lift, v);
    }
    if (i) faces.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(at, 3));
  g.setIndex([...faces, ...faces.toReversed()]);
  return new Mesh(g, material);
}
export const arcPath = (x, z, r, from, to, steps = 48) => Array.from({ length: steps + 1 }, (_, i) => {
  const a = from + ((to - from) * i) / steps;
  return [x + Math.cos(a) * r, z + Math.sin(a) * r];
});
export const straight = (ax, az, bx, bz, steps = 1) => Array.from({ length: steps + 1 }, (_, i) => (
  [ax + ((bx - ax) * i) / steps, az + ((bz - az) * i) / steps]));
