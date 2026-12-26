// Outlines this bodywork keeps coming back to: everything on it is folded, and nothing on it is round.

/** A folded panel seen from the front: flat floor, a hard shoulder line, and a ridge down the middle. */
export const ridge = (w, low, mid, high, peak = 0.03) => [[-w * 0.8, low], [w * 0.8, low], [w, mid], [w * 0.5, high],
  [0, high + peak], [-w * 0.5, high], [-w, mid]];

/** One side of the same: flat against the machine at x = 0. */
export const flank = (w, low, mid, high) => [[0, low], [w * 0.72, low], [w, mid], [w * 0.42, high], [0, high]];

/** A slab with its corners knocked off. */
export const slab = (w, h) => [[-w, -h * 0.6], [-w * 0.7, -h], [w * 0.7, -h], [w, -h * 0.6], [w, h * 0.6],
  [w * 0.7, h], [-w * 0.7, h], [-w, h * 0.6]];
