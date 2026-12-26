// Second human input, independent tick latching and chase camera, no duplicate keyboard listeners.
import { PerspectiveCamera } from 'three';
import { readGamepads } from './input/native-pad.js';
import { createNativeEffects } from './input/native-effects.js';
import { createInput } from './input/input.js';
import { createLook, updateLook } from './look.js';
import { createRumble } from '../effects/rumble.js';
import { createCameraRig } from '../render/camera-rig.js';

export function createLocalPlayer(owner, canvas, fighter, world) {
  const primary = owner.pad.index;
  owner.pad.preferred = primary;
  owner.pad.locked = true;
  const nativeEffects = createNativeEffects();
  const options = { ...owner.options, globalPad: owner.options.globalPad, activeCalibration: null };
  const input = createInput(canvas, options, { keyboard: false, getPads: () => {
    const pads = Array.from(readGamepads()).filter(p => p?.connected);
    return pads.filter(p => p.index !== primary);
  } });
  input.pad.preferred = owner.pad.devices.find(p => p.index !== primary)?.index ?? -1;
  input.pad.locked = true;
  const rumble = createRumble(input);
  const camera = new PerspectiveCamera(68, 1, 0.3, 700);
  const rig = createCameraRig(camera, fighter);
  const look = createLook(fighter.yaw);
  rig.snap(fighter.body);
  return { fighter, input, camera, rig, look, rumble,
    poll(dt, phase, stationCount = 0) {
      input.eager = fighter.tie.kind === 'clash' || fighter.tie.kind === 'plunge';
      input.stationCount = stationCount;
      input.poll(fighter, dt, phase);
      nativeEffects.update(input, fighter, phase, dt);
      if (phase === 'playing' && fighter.alive) {
        const steady = fighter.car.boosting ? 'boost' : fighter.car.drifting ? 'drift'
          : fighter.jump.charging || fighter.attack.holding ? 'charge' : '';
        rumble.update(dt, steady);
      } else rumble.stop();
      updateLook(look, input, fighter, world, dt);
    },
    dispose() {
      owner.pad.locked = false; rumble.stop();
      input.pad.device?.stopEffects?.(); input.pad.device?.vibrationActuator?.reset?.();
    },
    flush: () => input.flush(),
    lost: () => input.pad.takeLost(),
    tick: () => input.beginTick(),
  };
}
