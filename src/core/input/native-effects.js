// Native device effects, with opt-in wheel torque and controller speaker notification routing.
import { createWheelForce } from './wheel-force.js';
const SPEAKER_CUES = new Set(['flip', 'hurt', 'crash', 'perfect', 'cue', 'shoot', 'clash', 'low', 'ready']);

export function createNativeEffects() {
  let previous = null, next = 0, context = -1, forceActive = false, speakerActive = false;
  let low = false;
  const wheel = createWheelForce();
  function stop(device) {
    device?.stopEffects?.();
    forceActive = speakerActive = false;
    wheel.reset();
  }
  return { update(input, fighter, phase, dt) {
    next -= dt;
    const device = input.pad.device;
    if (previous && previous.index !== device?.index) { stop(previous); low = false; }
    input.nativeCue = null;
    if (!device?.native) { previous = null; context = -1; return; }
    if (previous?.index !== device.index) context = -1;
    previous = device;
    const wanted = phase !== 'playing' ? 2 : fighter.form === 'car' ? 0 : 1;
    const needsContext = device.steamContext !== undefined && device.steamContext !== wanted;
    if (wanted !== context || (needsContext && next <= 0)) { context = wanted; device.setContext?.(context); }
    const focused = globalThis.document?.visibilityState !== 'hidden' &&
      (typeof globalThis.document?.hasFocus !== 'function' || (input.hasFocus?.() ?? document.hasFocus()));
    const active = phase === 'playing' && focused && fighter.alive && input.device === 'pad';
    const mode = input.pad.calibration?.deviceMode;
    const wantsForce = active && input.options.wheelFeedback && device.forceFeedback &&
      ((mode === 'wheel' && fighter.form === 'car') || mode === 'hotas');
    if (wantsForce) {
      const force = wheel.update(fighter, input.pad.left.x, mode, input.options.wheelStrength ?? .5, dt);
      if (next <= 0 || !forceActive) {
        device.setForce?.(force.torque * (input.options.wheelInvert ? -1 : 1), force.spring);
      }
    } else if (forceActive) {
      device.setForce?.(0, 0);
      wheel.reset();
    }
    forceActive = Boolean(wantsForce);
    const wantsSpeaker = active && input.options.controllerSpeaker && device.speaker;
    if (wantsSpeaker) {
      input.nativeCue = name => {
        if (SPEAKER_CUES.has(name)) device.playCue?.(name, (input.options.speakerVolume ?? .5) * .25);
      };
    } else if (speakerActive) device.stopSpeaker?.();
    speakerActive = Boolean(wantsSpeaker);
    const health = Math.max(0, Math.min(1, fighter.armor / fighter.def.armor));
    if (health <= .25 && !low && wantsSpeaker) input.nativeCue('low');
    low = health <= .25;
    if (next > 0 && wanted !== 2 && focused) return;
    next = .05;
    const enabled = active && input.options.adaptiveTriggers && device.adaptive;
    const left = enabled ? (fighter.form === 'car' ? 0.2 + 0.45 * (1 - health) : 0.18) : 0;
    const right = enabled ? (fighter.form === 'car' ? 0.2 + 0.4 * (1 - health) : 0.55) : 0;
    if (device.adaptive) device.setAdaptive?.(left, right);
    if (input.options.controllerLED) device.setLED?.(Math.round(255 * (1 - health)), Math.round(255 * health), 30);
    else device.setLED?.(0, 0, 0);
  } };
}
