// How a building divides into rows of windows, and rows into storeys tall enough for a robot.
export const BAY = 3.75;
export const SHOP = 3.75; // height of the ground floor's fronts
export const LIP = 0.8; // plain strip under the roof edge

/** Rows of windows above `foot`: where the first starts, how many, and how tall each is. */
export function rowsOf(foot, top) {
  const from = foot < 1 ? SHOP : foot;
  const rows = Math.max(1, Math.round((top - LIP - from) / BAY));
  return { from, rows, each: (top - LIP - from) / rows };
}

/** Heights of the floors of a building, from its foot to its roof. A storey takes two rows, the last what is left. */
export function levelsOf(foot, top) {
  const { from, rows, each } = rowsOf(foot, top);
  const levels = [foot];
  for (let row = foot < 1 ? 1 : 2; row <= rows - 2; row += 2) levels.push(from + row * each);
  levels.push(top);
  return levels;
}

export const baysOf = (length) => Math.max(1, Math.round(length / BAY));
