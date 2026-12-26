// What a fighter is doing with a signature part.
const NEVER = -100;

/**
 * `on` is the part at work and `act` what it does in the form it was started in. `phase` runs wind, go, rest, and
 * `time` is what is left of it out of `long`. `out` is how far the assembly is unfolded, 0 to 1, for the eye only.
 * `charge`, `step`, `way`, `x`, `met` and `target` belong to whichever part is at work.
 */
export const createSign = () => ({ on: '', form: '', act: null, spec: null, phase: '', time: 0, long: 1, out: 0,
  lift: 1.15, heat: 0, grime: 0, drift: 0, seenSpeed: 0, gyro: false, muted: NEVER,
  trace: null, zone: null, link: null, hot: NEVER, focus: null,
  braces: 0, charge: 0, step: 0, way: 0, x: 0, met: false, target: null, hits: [], since: NEVER, free: NEVER });

export function clearSign(s) {
  Object.assign(s, { on: '', form: '', act: null, spec: null, phase: '', time: 0, out: 0, braces: 0, charge: 0, step: 0,
    way: 0, x: 0, met: false, target: null, hits: [] });
}

const tale = (f, more = {}) => ({ by: f, id: f.sign.on, form: f.sign.form, step: f.sign.step, charge: f.sign.charge,
  met: f.sign.met, ...more });

/** Changes phase. Parts with more than one step may call it to go round again. */
export function turnTo(f, phase, time, world) {
  Object.assign(f.sign, { phase, time, long: Math.max(time, 0.001), since: world.time });
  world.events.emit(`sign${phase[0].toUpperCase()}${phase.slice(1)}`, tale(f));
}

/** Something about a part at work worth hearing and seeing, such as 'caught' or 'shock'. */
export const tell = (f, what, world, more) => world.events.emit('signTell', { ...tale(f, more), what });

/** Ends it at once, wherever it was. */
export function stopSignature(f, world) {
  const { on, act, spec, form } = f.sign;
  if (!on) return;
  act.stop?.(f, spec, world);
  clearSign(f.sign);
  world.events.emit('signStop', { by: f, id: on, form });
}

/** Lets the part at work answer a blow that is about to land: 'parried', 'blocked' or '' to take it as usual. */
export function meetWithSign(f, hit, world) {
  const { on, act, spec } = f.sign;
  return (on && act.met?.(f, hit, spec, world)) || '';
}
