/** Feet `x` apart and `z` one before the other; which way each turns out is left to the rig. */
export const feet = (x, z) => ({ footL: [x, 0, z, 0], footR: [-x, 0, -z, 0], plant: 1 });
