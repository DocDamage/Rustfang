// A robot pose is a flat list of numbers, so poses can be blended and authored as plain data.
const FIELDS = {
  hip: 3, // offset from standing height: left, up, forward
  hipRot: 3, // pitch (forward), yaw (left), roll (left side up)
  chest: 3,
  head: 2,
  handL: 3, // wrist position relative to the chest
  handR: 3,
  elbowL: 1, // how far the elbow swings outward
  elbowR: 1,
  footL: 4, // left, height, forward, toe pitch
  footR: 4,
  plant: 1, // 1 keeps the feet planted in the world, 0 uses the pose's own feet
  spin: 3, // whole-body rotation about the middle
  jetL: 1,
  jetR: 1,
};

export const AT = {};
let size = 0;
for (const [name, count] of Object.entries(FIELDS)) {
  AT[name] = size;
  size += count;
}
export const POSE_SIZE = size;

export const createPose = () => new Float32Array(POSE_SIZE);

/** Copies `base` (or zeros) and overwrites the named fields. */
export function pose(fields, base = null) {
  const out = createPose();
  if (base) out.set(base);
  for (const [name, value] of Object.entries(fields)) {
    if (!(name in FIELDS)) throw new Error(`Unknown pose field ${name}`);
    if (Array.isArray(value)) out.set(value, AT[name]);
    else out[AT[name]] = value;
  }
  return out;
}

export function copyPose(out, from) {
  out.set(from);
  return out;
}

/** out = a + (b - a) * t */
export function mixPose(out, a, b, t) {
  for (let i = 0; i < POSE_SIZE; i++) out[i] = a[i] + (b[i] - a[i]) * t;
  return out;
}

const PAIRS = [['handL', 'handR', 3], ['elbowL', 'elbowR', 1], ['footL', 'footR', 4], ['jetL', 'jetR', 1]];
const NEGATED = [AT.hip, AT.hipRot + 1, AT.hipRot + 2, AT.chest + 1, AT.chest + 2, AT.head + 1, AT.spin + 1,
  AT.spin + 2];

/** The same pose thrown from the other side. */
export function mirrored(source) {
  const out = new Float32Array(source);
  for (const i of NEGATED) out[i] = -source[i];
  for (const [left, right, count] of PAIRS) {
    for (let i = 0; i < count; i++) {
      const sign = i === 0 && count >= 3 ? -1 : 1;
      out[AT[left] + i] = source[AT[right] + i] * sign;
      out[AT[right] + i] = source[AT[left] + i] * sign;
    }
  }
  return out;
}
