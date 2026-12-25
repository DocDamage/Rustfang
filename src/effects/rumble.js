// Controller vibration. Everything is feature-detected and failures are silent.
import { RUMBLE } from '../config/effects.js';

const RESEND = 0.06;

export function createRumble(input) {
  const state = { low: 0, high: 0, trigger: 0, left: 0, wait: 0 };

  function send(low, high, trigger, seconds) {
    const pad = input.pad.device;
    const motor = pad?.vibrationActuator;
    if (!motor?.playEffect || !input.options.rumble || input.device !== 'pad') return;
    const effect = {
      startDelay: 0, duration: Math.round(seconds * 1000),
      strongMagnitude: Math.min(1, low), weakMagnitude: Math.min(1, high),
    };
    const triggers = trigger > 0.02 && motor.effects?.includes?.('trigger-rumble');
    if (triggers) {
      effect.leftTrigger = Math.min(1, trigger * 0.6);
      effect.rightTrigger = Math.min(1, trigger);
    }
    try {
      motor.playEffect(triggers ? 'trigger-rumble' : 'dual-rumble', effect)?.catch?.(() => {});
    } catch {
      // Some browsers expose the motor but refuse the effect.
    }
  }

  return {
    /** Plays a named moment; the strongest one wins. */
    hit(name, scale = 1) {
      const [low, high, seconds, trigger] = RUMBLE[name];
      if (state.left > 0 && low + high < state.low + state.high) return;
      state.low = low * scale;
      state.high = high * scale;
      state.trigger = trigger * scale;
      state.left = seconds;
      state.wait = 0;
    },
    /** `steady` is a named background rumble such as 'boost', or ''. */
    update(dt, steady, strength = 1) {
      state.left -= dt;
      state.wait -= dt;
      if (state.wait > 0) return;
      state.wait = RESEND;
      if (state.left > 0) {
        send(state.low, state.high, state.trigger, Math.max(state.left, RESEND * 1.5));
      } else if (steady) {
        const [low, high, , trigger] = RUMBLE[steady];
        send(low * strength, high * strength, trigger * strength, RESEND * 1.6);
      }
    },
    stop() {
      state.left = 0;
      try {
        input.pad.device?.vibrationActuator?.reset?.()?.catch?.(() => {});
      } catch {
        // Nothing to stop.
      }
    },
  };
}
