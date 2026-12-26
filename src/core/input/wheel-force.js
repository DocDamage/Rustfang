// Bounded steering/flight-stick torque, updated by the native bridge only when explicitly enabled.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(x) ? x : 0));

export function createWheelForce() {
  let previous = 0, crash = -Infinity, pulse = 0, time = 0;
  return {
    reset() { previous = 0; pulse = time = 0; crash = -Infinity; },
    update(fighter, steering, mode, gain, dt) {
      const x = clamp(steering, -1, 1);
      const velocity = clamp((x - previous) / Math.max(.01, dt), -8, 8);
      previous = x;
      const speed = clamp(Math.hypot(fighter.body.vx, fighter.body.vz) / 35, 0, 1);
      const slip = clamp(Math.abs(fighter.car.slip ?? 0), 0, 1);
      const strength = clamp(gain, 0, 1);
      if (fighter.marks.crash !== crash) {
        if (Number.isFinite(crash) && fighter.marks.crash > crash) pulse = .13;
        crash = fighter.marks.crash;
      }
      time += dt;
      pulse = Math.max(0, pulse - dt);
      const grounded = fighter.body.grounded;
      const grip = mode === 'wheel' ? (grounded ? 1 - .65 * slip : .18) : .5;
      const spring = (.07 + speed * .14) * grip * strength;
      const road = mode === 'wheel' && grounded ? Math.sin(time * 95) * speed * slip * .045 : 0;
      const impact = pulse > 0 ? Math.sin(time * 75) * pulse * .7 : 0;
      return { torque: clamp(-x * spring - velocity * .008 * strength + (road + impact) * strength, -.30, .30),
        spring: clamp(spring, 0, .30) };
    },
  };
}
