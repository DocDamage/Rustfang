// Two fighters locked together: falling off a wall, straining in a clash, or one in the other's hands. Each side keeps
// its own half, and letting go always frees both.
const NEVER = -100;

/** Every way of having hold of somebody who then stays a robot, or a car, until it is over. */
export const GRIPS = ['finish', 'round', 'haul', 'whirl', 'bury'];

export const createTie = () => ({ kind: '', with: null, lead: false, at: NEVER, until: NEVER });

/** `free` is when this fighter can next clash with anyone, and `met` when it last did with each rival. */
export const createClash = () => ({ free: NEVER, met: new Map(), wonAt: NEVER });

/** `a` leads. Anything in `extra` is given to both halves. */
export function tieUp(a, b, kind, seconds, extra, world) {
  const common = { kind, at: world.time, until: world.time + seconds };
  a.tie = { ...common, with: b, lead: true, ...extra };
  b.tie = { ...common, with: a, lead: false, ...extra };
}

/** Nothing may stay tied for long after its time is up, whatever became of the other side. */
export function slipLoose(f, now) {
  if (f.tie.kind && now > f.tie.until + 0.5) untie(f);
}

export function untie(f) {
  const { kind, with: other } = f.tie;
  if (!kind) return null;
  f.tie = createTie();
  if (other?.tie?.with === f) other.tie = createTie();
  return other;
}
