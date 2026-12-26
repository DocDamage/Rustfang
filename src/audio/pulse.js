// Listens for the beat in the music, so the signs over the street can burn along with it.
import { PULSE } from '../config/sound.js';
import { damp } from '../core/maths.js';

const APART = 0.34; // least seconds between two beats, so nothing ever flickers fast

export function createPulse(mixer, music, options) {
  let ear = null;
  let bins = null;
  let usual = 0;
  let last = 0;
  let glow = 0;
  let quiet = 0;

  /** Returns how brightly the signs burn; 1 is their ordinary light. */
  return (dt) => {
    if (!music.out || !music.playing || options.reducedMotion || !options.flashes || options.musicVolume <= 0) {
      glow = 0;
      return 1;
    }
    const { ctx } = mixer;
    if (!ear) {
      ear = new AnalyserNode(ctx, { fftSize: 1024, smoothingTimeConstant: 0.25 });
      music.out.connect(ear);
      bins = new Uint8Array(ear.frequencyBinCount);
    }
    ear.getByteFrequencyData(bins);
    const wide = ctx.sampleRate / ear.fftSize;
    const from = Math.max(1, Math.round(PULSE.low / wide));
    const to = Math.round(PULSE.high / wide);
    let bass = 0;
    for (let i = from; i <= to; i++) bass += bins[i];
    bass /= (to - from + 1) * 255;
    quiet -= dt;
    if (bass > usual * 1.12 && bass > last + 0.015 && quiet <= 0) {
      glow = 1;
      quiet = APART;
    }
    usual += (bass - usual) * damp(1.6, dt);
    last = bass;
    glow *= Math.exp(-PULSE.fall * dt);
    return PULSE.rest + PULSE.beat * glow;
  };
}
