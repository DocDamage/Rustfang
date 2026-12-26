// Feature-detected haptic mixer. Independent transient envelopes combine with continuous motion.
import { RUMBLE } from '../config/effects.js';

const RESEND = 0.06;
const magnitude = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b) => 1 - (1 - a) * (1 - b);

export function createRumble(input) {
  const hits = new Map();
  let wait = 0;
  let activeMotor = null;

  function stopMotor() {
    try { activeMotor?.reset?.()?.catch?.(() => {}); } catch { /* Device gone. */ }
    activeMotor = null;
  }

  function send(low, high, trigger) {
    const motor = input.pad.device?.vibrationActuator;
    if (!motor?.playEffect || !input.options.rumble || input.device !== 'pad') {
      stopMotor();
      return;
    }
    if (activeMotor && activeMotor !== motor) stopMotor();
    if (!low && !high && !trigger) {
      stopMotor();
      return;
    }
    activeMotor = motor;
    const amount = input.options.rumbleIntensity ?? 1;
    const effect = {
      startDelay: 0, duration: Math.round(RESEND * 1500),
      strongMagnitude: magnitude(low * amount), weakMagnitude: magnitude(high * amount),
    };
    const triggers = input.options.triggerRumble !== false && trigger > 0.02
      && motor.effects?.includes?.('trigger-rumble');
    if (triggers) {
      effect.leftTrigger = magnitude(trigger * amount * 0.6);
      effect.rightTrigger = magnitude(trigger * amount);
    }
    try {
      motor.playEffect(triggers ? 'trigger-rumble' : 'dual-rumble', effect)?.catch?.(() => {
        if (triggers && activeMotor === motor) {
          try { motor.playEffect('dual-rumble', effect)?.catch?.(() => {}); } catch { /* Unavailable. */ }
        }
      });
    } catch { /* Some browser/OS/controller combinations reject effects. */ }
  }

  return {
    hit(name, scale = 1) {
      input.nativeCue?.(name);
      const pattern = RUMBLE[name];
      if (!pattern) return;
      const [low, high, time, trigger] = pattern;
      const gain = magnitude(scale);
      hits.set(name, { low: low * gain, high: high * gain, trigger: trigger * gain, time, left: time });
      wait = 0;
    },
    update(dt, steady, strength = 1) {
      if (!input.options.rumble || input.device !== 'pad' || !input.pad.device) {
        hits.clear();
        stopMotor();
        return;
      }
      wait -= dt;
      if (wait <= 0) {
        wait = RESEND;
        const base = RUMBLE[steady] ?? [0, 0, 0, 0];
        let low = magnitude(base[0] * strength);
        let high = magnitude(base[1] * strength);
        let trigger = magnitude(base[3] * strength);
        for (const hit of hits.values()) {
          const envelope = Math.min(1, hit.left / Math.max(0.001, hit.time * 0.4));
          low = mix(low, hit.low * envelope);
          high = mix(high, hit.high * envelope);
          trigger = mix(trigger, hit.trigger * envelope);
        }
        send(low, high, trigger);
      }
      for (const [key, hit] of hits) {
        hit.left -= dt;
        if (hit.left <= 0) hits.delete(key);
      }
    },
    stop() {
      hits.clear();
      stopMotor();
      wait = 0;
    },
  };
}
