// Blend authored attack frames through the five beats of a finish. Fold into the last wind before the cut.
import { AT, mixPose, pose } from '../../robots/pose.js';

export function execution(frames, twist) {
  return (out, s, f, i, k) => {
    const t = i === 4 ? k * k * k : k * k * (3 - 2 * k);
    mixPose(out, frames[i], frames[i + 1], t);
    out[AT.chest + 1] += Math.sin(k * Math.PI) * twist * (i % 2 ? -1 : 1);
    out[AT.jetR] = k * (i === 4 ? 1.9 : 0.45);
    return 84;
  };
}

// From the rising guard through a descending slash and a separate grounded follow-through.
export function plunge(guard, high, low, land) {
  const jump = { footL: [0.52, 0.97, 0.39, 0.5], footR: [-0.43, 0.72, -0.28, 0.9], plant: 0 };
  return [
    { ...jump, ...high, chest: [-0.38, -0.1, 0], jetL: 1 },
    { ...jump, ...low, hipRot: [0.76, 0, 0], chest: [0.52, 0, 0], jetR: 1.2 },
    { hip: [0, -0.46, -0.15], chest: [0.28, 0, 0], ...land },
    { landing: pose({ ...land, hip: [0, -0.79, 0], chest: [0.67, 0, 0] }, guard) },
  ];
}
