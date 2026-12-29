// The body every pedestrian shares: six tubes of rings. Must match LAYOUT in tools/pedestrians/shape.py.
import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry } from 'three';

export const ATLAS = [512, 256];
/** Rings, columns, and the box in the atlas: left, top, width and height. */
const TUBES = [
  [24, 24, 0, 0, 208, 256], // trunk
  [24, 24, 208, 0, 208, 84], // head
  [13, 10, 416, 0, 96, 128], [13, 10, 416, 128, 96, 128], // arms
  [16, 12, 208, 84, 104, 172], [16, 12, 312, 84, 104, 172], // legs
];
export const POINTS = TUBES.reduce((n, [rings, cols]) => n + rings * (cols + 1), 0);

// WebP compression and phone downsampling can give the two copies of the
// front seam different colours. Reconcile them before generating mipmaps.
export function joinStrips(data, width) {
  const scale = width / ATLAS[0];
  for (const [, , left, top, wide, high] of TUBES) {
    for (let y = top * scale; y < (top + high) * scale; y++) {
      const a = (y * width + left * scale) * 4;
      const b = a + (wide * scale - 1) * 4;
      for (let c = 0; c < 3; c++) {
        const mid = (data[a+c] + data[b+c] + 1) >> 1;
        data[a+c] = data[b+c] = mid;
      }
    }
  }
}

// Last ring of the trunk, measured in metres from the ground.
const [trunkRings, trunkColumns] = TUBES[0];
export const HEM_POINT = trunkRings * (trunkColumns + 1) - 1;

/** Every `skip`th ring and column, always keeping the last ones. */
const thin = (count, skip) => {
  const kept = [];
  for (let i = 0; i < count - 1; i += skip) kept.push(i);
  return [...kept, count - 1];
};

function triangles(skip) {
  const index = [];
  let from = 0;
  for (const [rings, cols] of TUBES) {
    const [down, round] = [thin(rings, skip), thin(cols + 1, skip)];
    for (let j = 1; j < down.length; j++) {
      for (let i = 1; i < round.length; i++) {
        const [a, b] = [from + down[j - 1] * (cols + 1), from + down[j] * (cols + 1)];
        const [p, q] = [round[i - 1], round[i]];
        if (j > 1) index.push(a + p, b + q, a + q);
        if (j < down.length - 1) index.push(a + p, b + p, b + q);
      }
    }
    from += rings * (cols + 1);
  }
  return new BufferAttribute(new Uint16Array(index), 1);
}

/** `position` holds which point it is, how far round its strip, and which tube; `strip` where that strip is painted. */
export function sharedPoints() {
  const position = new Float32Array(POINTS * 3);
  const strip = new Float32Array(POINTS * 2);
  let n = 0;
  TUBES.forEach(([rings, cols, left, top, wide, high], tube) => {
    for (let j = 0; j < rings; j++) {
      for (let i = 0; i <= cols; i++, n++) {
        // Half a texel in from either side, so neighbouring strips never bleed into each other.
        position.set([n, (left + 0.5 + (i / cols) * (wide - 1)) / ATLAS[0], tube], n * 3);
        strip.set([(top + 0.5) / ATLAS[1], (high - 1) / ATLAS[1]], n * 2);
      }
    }
  });
  const points = new BufferGeometry();
  points.setAttribute('position', new BufferAttribute(position, 3));
  points.setAttribute('strip', new BufferAttribute(strip, 2));
  return points;
}

/** `who` is per person: their paint, their row of bones, and how battered they are. */
export function crowdGeometry(points, skip, most) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', points.attributes.position);
  geometry.setAttribute('strip', points.attributes.strip);
  geometry.setAttribute('torsoShift', new InstancedBufferAttribute(new Float32Array(most * 4), 4));
  geometry.setAttribute('who', new InstancedBufferAttribute(new Float32Array(most * 3), 3));
  geometry.setAttribute('drape', new InstancedBufferAttribute(new Float32Array(most * 3), 3));
  geometry.setIndex(triangles(skip));
  geometry.instanceCount = 0;
  return geometry;
}
