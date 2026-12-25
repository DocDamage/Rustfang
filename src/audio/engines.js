// Decides whose engines are heard: always the player's, and whoever is nearest.
import { DRIVING } from '../config/sound.js';
import { createEngineVoice } from './engine-voice.js';

export function createEngines(world, cast, mixer, bank, cues) {
  const voices = Array.from({ length: DRIVING.heard }, () => createEngineVoice(mixer, bank, cues, world));

  const taken = (f) => voices.some((voice) => voice.fighter === f);

  /** The nearest machine nobody is listening to yet. */
  function nearest(ear) {
    let best = null;
    let least = Infinity;
    for (const { fighter: f, motion } of cast.views) {
      if (f === world.hero || !f.alive || taken(f)) continue;
      const gap = Math.hypot(motion.x - ear.x, motion.z - ear.z);
      if (gap < least) [best, least] = [f, gap];
    }
    return [best, least];
  }

  return (dt, ear, silent) => {
    if (!mixer.ctx) return;
    for (const voice of voices) if (voice.fighter && !cast.viewOf(voice.fighter)) voice.seat(null);
    if (voices[0].fighter !== world.hero) {
      for (const voice of voices) if (voice.fighter === world.hero) voice.seat(null);
      voices[0].seat(world.hero);
    }
    for (let i = 1; i < voices.length; i++) {
      const voice = voices[i];
      const { fighter: f } = voice;
      const gap = f?.alive ? Math.hypot(f.body.x - ear.x, f.body.z - ear.z) : Infinity;
      const [other, distance] = nearest(ear);
      if (other && distance < gap - DRIVING.swap) voice.seat(other);
    }
    for (const voice of voices) {
      const view = voice.fighter && cast.viewOf(voice.fighter);
      if (view) voice.update(view.motion, dt, silent);
    }
  };
}
