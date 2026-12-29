// Atlas seams duplicate vertices. Weld only for finding the rings of each
// tube, then assign the same bone weights to every copy of a point.
import { Vector3 } from 'three';

export function wristIslands(geometry, joint) {
  const { position, skinIndex, skinWeight } = geometry.attributes;
  const nodes = new Map(), byIndex = new Map();
  for (let i = 0; i < position.count; i++) {
    if (skinIndex.getX(i) !== joint || skinWeight.getX(i) < .95) continue;
    const point = new Vector3().fromBufferAttribute(position, i);
    const key = point.x + '/' + point.y + '/' + point.z;
    let node = nodes.get(key);
    if (!node) {
      node = { point, copies: [], edges: new Set() };
      nodes.set(key, node);
    }
    node.copies.push(i);
    byIndex.set(i, node);
  }
  const indices = geometry.index.array;
  for (let j = 0; j < indices.length; j += 3) {
    const a = byIndex.get(indices[j]);
    if (!a) continue;
    const b = byIndex.get(indices[j+1]), c = byIndex.get(indices[j+2]);
    if (!b || !c) continue;
    a.edges.add(b).add(c);
    b.edges.add(a).add(c);
    c.edges.add(a).add(b);
  }
  const islands = [];
  for (const seed of nodes.values()) {
    if (seed.used) continue;
    const group = new Set([seed]);
    for (const node of group) {
      node.used = true;
      for (const next of node.edges) group.add(next);
    }
    islands.push([...group]);
  }
  return islands;
}

export function digitRings(group, side) {
  const finger = group.length === 122;
  if (!finger && group.length !== 90) return null;
  const caps = group.filter(node => node.edges.size === 8);
  if (caps.length !== 2) return null;
  // Fingers start on the dorsal side and loop under the palm. The base of
  // the opposing thumb is its upper cap.
  const score = node => finger ? side * node.point.x : node.point.y;
  const base = score(caps[0]) > score(caps[1]) ? caps[0] : caps[1];
  const rings = [], dist = new Map([[base, 0]]);
  for (const [node, index] of dist) {
    (rings[index] ??= []).push(node);
    for (const next of node.edges) if (!dist.has(next)) dist.set(next, index + 1);
  }
  if (rings.length !== (finger ? 17 : 13) || rings.slice(1, -1).some(r => r.length !== 8)) return null;
  return rings;
}

export function centroid(nodes) {
  const center = new Vector3();
  for (const node of nodes) center.add(node.point);
  return center.divideScalar(nodes.length);
}
