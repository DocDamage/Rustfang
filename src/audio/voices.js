// A fixed set of players for one-off sounds, each with its own place in the world. When all are busy the quietest gives
// way.
import { SOUND } from '../config/sound.js';

export function createVoices(mixer, bank) {
  let placed = [];
  let flat = [];
  const ear = { x: 0, y: 0, z: 0 };
  const forward = { x: 0, y: 0, z: 1 };

  function build() {
    const { ctx, bus } = mixer;
    const make = (at) => {
      const gain = ctx.createGain();
      let pan = null;
      if (at < SOUND.voices) {
        pan = new PannerNode(ctx, { panningModel: 'equalpower', distanceModel: 'inverse', rolloffFactor: SOUND.fade });
        gain.connect(pan).connect(bus.effects);
      }
      return { gain, pan, source: null, loud: 0, rate: 1, out: '' };
    };
    placed = Array.from({ length: SOUND.voices }, (_, i) => make(i));
    flat = Array.from({ length: SOUND.flat }, () => make(SOUND.voices));
  }

  function free(list, loud) {
    let quietest = null;
    for (const voice of list) {
      if (!voice.source) return voice;
      if (!quietest || voice.loud < quietest.loud) quietest = voice;
    }
    if (quietest.loud > loud) return null;
    quietest.source.onended = null;
    quietest.source.stop();
    quietest.source = null;
    return quietest;
  }

  function run(voice, buffer, loud, rate, delay) {
    const { ctx } = mixer;
    const source = new AudioBufferSourceNode(ctx, { buffer, playbackRate: rate * mixer.pace });
    voice.gain.gain.cancelScheduledValues(0);
    voice.gain.gain.value = loud;
    source.connect(voice.gain);
    source.onended = () => {
      source.disconnect();
      if (voice.source === source) voice.source = null;
    };
    source.start(ctx.currentTime + delay);
    voice.source = source;
    voice.rate = rate;
  }

  return {
    ear, forward,
    /** Plays at a place. Returns false when it is too far away, silent or crowded out. */
    at(name, x, y, z, loud, rate, near, delay = 0) {
      const buffer = mixer.ctx && bank.get(name);
      if (!buffer) return false;
      if (!placed.length) build();
      const gap = Math.hypot(x - ear.x, y - ear.y, z - ear.z);
      if (gap > SOUND.far + near) return false;
      const heard = loud * (near / (near + SOUND.fade * Math.max(0, gap - near)));
      if (!(heard > 0.004) || !(rate > 0)) return false; // false for anything that is not a number, too
      const voice = free(placed, heard);
      if (!voice) return false;
      const { pan } = voice;
      pan.refDistance = near;
      pan.positionX.value = x;
      pan.positionY.value = y;
      pan.positionZ.value = z;
      voice.loud = heard;
      run(voice, buffer, loud, rate, delay);
      return true;
    },
    /** Plays without a place, through one of the groups: effects or menu. */
    plain(name, loud, rate, group = 'effects', delay = 0) {
      const buffer = mixer.ctx && bank.get(name);
      if (!buffer) return false;
      if (!(loud > 0) || !(rate > 0)) return false;
      if (!flat.length) build();
      const voice = free(flat, loud);
      if (!voice) return false;
      if (voice.out !== group) {
        voice.gain.disconnect();
        voice.gain.connect(mixer.bus[group]);
        voice.out = group;
      }
      voice.loud = loud;
      run(voice, buffer, loud, rate, delay);
      return true;
    },
    /** Moves the listener to the camera and lets slow motion bend whatever is playing. */
    update(camera) {
      const { ctx } = mixer;
      if (!ctx) return;
      const e = camera.matrixWorld.elements;
      Object.assign(ear, { x: e[12], y: e[13], z: e[14] });
      Object.assign(forward, { x: -e[8], y: -e[9], z: -e[10] });
      const { listener } = ctx;
      if (listener.positionX) {
        listener.positionX.value = ear.x;
        listener.positionY.value = ear.y;
        listener.positionZ.value = ear.z;
        listener.forwardX.value = forward.x;
        listener.forwardY.value = forward.y;
        listener.forwardZ.value = forward.z;
        listener.upX.value = e[4];
        listener.upY.value = e[5];
        listener.upZ.value = e[6];
      } else {
        listener.setPosition(ear.x, ear.y, ear.z);
        listener.setOrientation(forward.x, forward.y, forward.z, e[4], e[5], e[6]);
      }
      for (const voice of placed) if (voice.source) voice.source.playbackRate.value = voice.rate * mixer.pace;
    },
  };
}
