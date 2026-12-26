// Throttle/braking and weapon resistance on explicitly enabled native DualSense controllers.
export function createNativeEffects() {
  let previous = null;
  let next = 0;
  let context = -1;
  return { update(input, fighter, phase, dt) {
    next -= dt;
    const device = input.pad.device;
    if (previous && previous.index !== device?.index) previous.vibrationActuator.reset();
    if (!device?.native) { previous = null; context = -1; return; }
    if (previous?.index !== device.index) context = -1;
    previous = device;
    const wanted = phase !== 'playing' ? 2 : fighter.form === 'car' ? 0 : 1;
    if (wanted !== context) { context = wanted; device.setContext?.(context); }
    const focused = globalThis.document?.visibilityState !== 'hidden' &&
      (typeof globalThis.document?.hasFocus !== 'function' || document.hasFocus());
    if (next > 0 && wanted !== 2 && focused) return;
    next = 0.12;
    const active = phase === 'playing' && focused && fighter.alive && input.device === 'pad';
    const health = Math.max(0, Math.min(1, fighter.armor / fighter.def.armor));
    const enabled = active && input.options.adaptiveTriggers && device.adaptive;
    const left = enabled ? (fighter.form === 'car' ? 0.2 + 0.45 * (1 - health) : 0.18) : 0;
    const right = enabled ? (fighter.form === 'car' ? 0.2 + 0.4 * (1 - health) : 0.55) : 0;
    if (device.adaptive) device.setAdaptive(left, right);
    if (input.options.controllerLED) device.setLED(Math.round(255 * (1 - health)), Math.round(255 * health), 30);
    else device.setLED(0, 0, 0);
  } };
}
