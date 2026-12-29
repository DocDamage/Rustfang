import { Vector3 } from 'three';

// A spring relative to the animated torso. Changes in velocity drive it,
// so steady travel produces no displacement. Units are metres and seconds.
export class BodySpring {
  last = new Vector3();
  speed = new Vector3();
  offset = new Vector3();
  velocity = new Vector3();
  delta = new Vector3();
  target = new Vector3();
  time = NaN;

  constructor(driver = false) {
    // Racing starts and aerial tricks have much larger horizontal
    // accelerations than a walking stride. Preserve vertical footfall motion.
    this.horizontal = driver ? .085 : .15;
    this.vertical = driver ? .235 : .285;
    this.limit = driver ? .012 : .009;
    this.damping = driver ? 19 : 16;
  }

  sample(anchor, now, size = 1) {
    const dt = now - this.time;
    const { last, speed, offset, velocity, delta, target } = this;
    if (dt === 0) return offset;
    this.time = now;
    delta.subVectors(anchor, last);
    last.copy(anchor);
    if (!(dt > 0 && dt <= .125 && size > 0) || delta.lengthSq() > 4 * size * size) {
      speed.setScalar(0);
      velocity.setScalar(0);
      this.primed = false;
      return offset.setScalar(0);
    }
    delta.multiplyScalar(1 / dt);
    if (!this.primed) speed.copy(delta);
    this.primed = true;
    const drag = this.damping, frequency = 26, stiffness = drag * drag + frequency * frequency;
    target.subVectors(speed, delta).multiplyScalar(1 / (dt * stiffness));
    // Average short velocity spikes over a physical time interval, so
    // landing on a single 120 Hz frame still has weight.
    const response = 1 - Math.exp(-dt / .024);
    speed.lerp(delta, response);
    target.multiplyScalar(response);
    target.x *= this.horizontal;
    target.z *= this.horizontal;
    target.y *= this.vertical;
    // Soften the input before integration. Clipping the position itself
    // pins the mesh at full stretch and then snaps it back on release.
    const ratio = target.length() / (this.limit * size);
    target.multiplyScalar(1 / Math.sqrt(1 + ratio * ratio));
    const decay = Math.exp(-drag * dt), sin = Math.sin(frequency * dt) / frequency, cos = Math.cos(frequency * dt);
    delta.subVectors(offset, target);
    offset.copy(delta).multiplyScalar(cos + drag * sin).addScaledVector(velocity, sin)
      .multiplyScalar(decay).add(target);
    velocity.multiplyScalar(cos - drag * sin).addScaledVector(delta, -stiffness * sin).multiplyScalar(decay);
    return offset;
  }
}
