// Turns stick input into a world direction relative to where the player is looking.
export const wish = { x: 0, z: 0, size: 0 };

/** Fills the shared `wish` with a unit direction and the stick amount. */
export function readWish(cmd) {
  const sin = Math.sin(cmd.aimYaw);
  const cos = Math.cos(cmd.aimYaw);
  const x = sin * cmd.moveY - cos * cmd.moveX;
  const z = cos * cmd.moveY + sin * cmd.moveX;
  const size = Math.hypot(x, z);
  wish.size = Math.min(1, size);
  wish.x = size > 1e-4 ? x / size : 0;
  wish.z = size > 1e-4 ? z / size : 0;
  return wish;
}
