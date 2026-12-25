// Slow motion. The simulation still runs in fixed ticks; there are simply fewer of them per second.
export const createSlow = () => ({ left: 0, pace: 1 });

/** Slows the world to `pace` for `seconds` of real time. A stronger effect wins. */
export function slowTo(world, pace, seconds) {
  const { slow } = world;
  if (slow.left > 0 && slow.pace < pace) return;
  slow.pace = pace;
  slow.left = Math.max(slow.left, seconds);
}

/** How fast the world runs this frame. Speed returns gently at the end. */
export function paceOf(world, dt) {
  const { slow } = world;
  if (slow.left <= 0) return 1;
  slow.left -= dt;
  const ease = Math.min(1, Math.max(0, slow.left / 0.18));
  return 1 + (slow.pace - 1) * ease;
}
