// The browser's sound output, split into groups with their own volume. It only exists after the first key, click or
// button, because browsers keep pages silent until then.
import { MIX, SOUND } from '../config/sound.js';
import { lerp } from '../core/maths.js';

const OPEN = 20000;

export function createMixer(options) {
  const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  const mixer = { ctx: null, bus: {}, pace: 1, wake, update };
  let street = null; // everything out of doors, dulled from inside a building
  let world = null; // everything that belongs to the fight, slowed and paused with it
  let all = null;
  let music = 0;
  let ducked = 0;
  let set = ''; // the settings already applied

  function gain(to, value = 1) {
    const node = mixer.ctx.createGain();
    node.gain.value = value;
    node.connect(to);
    return node;
  }

  function muffler(to) {
    const node = mixer.ctx.createBiquadFilter();
    node.type = 'lowpass';
    node.frequency.value = OPEN;
    node.Q.value = 0.4;
    node.connect(to);
    return node;
  }

  function build() {
    const { ctx, bus } = mixer;
    const limit = ctx.createDynamicsCompressor();
    Object.assign(limit.threshold, { value: -11 });
    Object.assign(limit.ratio, { value: 6 });
    Object.assign(limit.attack, { value: 0.004 });
    Object.assign(limit.release, { value: 0.2 });
    limit.connect(ctx.destination);
    all = gain(limit);
    world = muffler(all);
    street = muffler(world);
    bus.effects = gain(world);
    bus.speech = gain(world);
    bus.engines = gain(world);
    bus.ambience = gain(street);
    bus.menu = gain(all);
    bus.music = gain(all, 0);
    volumes();
  }

  /** Call from any key, click or button. Harmless when sound is already running or not supported. */
  function wake() {
    if (!Context) return;
    if (!mixer.ctx) {
      try {
        mixer.ctx = new Context({ latencyHint: 'interactive' });
      } catch {
        return;
      }
      build();
    }
    if (mixer.ctx.state === 'suspended') mixer.ctx.resume().catch(() => {});
  }

  /** Applies the player's settings when they have changed. */
  function volumes() {
    const wanted = `${options.volume} ${options.effectVolume} ${options.voiceVolume}`;
    if (wanted === set) return;
    set = wanted;
    all.gain.value = options.volume;
    mixer.bus.speech.gain.value = options.voiceVolume ?? 0.7;
    for (const name of ['effects', 'menu']) mixer.bus[name].gain.value = MIX[name] * options.effectVolume;
  }

  const ease = (param, value, time) => param.setTargetAtTime(value, mixer.ctx.currentTime, time);

  /** Turns the music down for a moment under something important. */
  mixer.duck = () => { ducked = MIX.duckTime; };

  /** `pace` is how fast the world runs, 0 to 1. */
  function update(dt, { pace, indoors, paused }) {
    if (!mixer.ctx) return;
    volumes();
    ducked = Math.max(0, ducked - dt);
    mixer.pace = pace > 0 ? lerp(1, pace, SOUND.slowPitch) : mixer.pace; // a frozen frame keeps its sound
    ease(world.frequency, pace > 0 && pace < 0.95 ? lerp(SOUND.slowed, OPEN, pace) : OPEN, 0.03);
    ease(street.frequency, indoors ? SOUND.indoors : OPEN, 0.12);
    ease(mixer.bus.engines.gain, paused ? 0 : MIX.engines * options.effectVolume, 0.05);
    ease(mixer.bus.ambience.gain, (paused ? 0.5 : 1) * MIX.ambience * options.effectVolume, 0.1);
    const share = paused ? MIX.paused : ducked > 0 ? MIX.duck : 1;
    const wanted = MIX.music * options.musicVolume * share;
    if (Math.abs(wanted - music) < 0.001) return;
    music = wanted;
    ease(mixer.bus.music.gain, wanted, ducked > 0 ? 0.06 : 0.35);
  }
  return mixer;
}
