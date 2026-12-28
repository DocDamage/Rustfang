import {teamSportsAudio} from './team-sports.js';
import {riverLive,riverCues} from './river-live.js';
import {createClubAudio} from './club-audio.js';
// Everything that is heard. It listens to the game and never changes it.
import { createAmbience } from './ambience.js';
import { createBank } from './bank.js';
import { createCues } from './cues.js';
import { createEngines } from './engines.js';
import { createHeat } from './heat.js';
import { hearArms } from './hear/arms.js';
import { hearBlows } from './hear/blows.js';
import { hearBout } from './hear/bout.js';
import { hearCity } from './hear/city.js';
import { watchMenus } from './hear/menu.js';
import { hearParts } from './hear/parts.js';
import { hearRoad, watchTyres } from './hear/road.js';
import { hearRobots, watchSteps } from './hear/robots.js';
import { hearSinking } from './hear/sinking.js';
import { hearSports } from './hear/sports.js';
import { createMixer } from './mixer.js';
import { createRadio } from './radio.js';
import { createMusic } from './music.js';
import { createPulse } from './pulse.js';
import { createVoices } from './voices.js';

const LOOK = 0.2; // seconds between checks for a roof overhead
const FIRST = ['pointerdown', 'pointerup', 'keydown', 'touchend'];

/** `neon` is a shader value that is given the beat of the music. */
export function createAudio(world, cast, input, neon) {
  const { options } = input;
  const mixer = createMixer(options);
  const clubs = createClubAudio(mixer);
  const sports = teamSportsAudio(mixer);
  const bank = createBank();
  const voices = createVoices(mixer, bank);
  const cues = createCues(voices, () => mixer.ctx?.currentTime ?? 0);
  const heat = createHeat(world);
  const music = createMusic(mixer, heat, options);
  const concert=riverLive(mixer),floorSounds=riverCues(cues);
  const radio = createRadio(mixer, options);
  let speechUntil = 0;
  world.events.on('mutter', ({ time }) => { speechUntil = performance.now() + time * 1000; });
  const engines = createEngines(world, cast, mixer, bank, cues);
  const ambience = createAmbience(world, mixer, bank);
  const pulse = createPulse(mixer, music, options);
  hearRoad(world, cues);
  hearRobots(world, cues);
  hearArms(world, cues);
  hearCity(world, cues, mixer);
  hearParts(world, cues);
  hearSports(world, cues);
  const sinking = hearSinking(world, cues, mixer, bank);
  const grind = hearBlows(world, cues, mixer, options);
  const count = hearBout(world, cues, mixer);
  const tyres = watchTyres(world, cues);
  const steps = watchSteps(cast, cues, voices.ear);
  const menus = watchMenus(input, cues);
  let indoors = false;
  let wait = 0;
  let stopped = false;

  for (const name of FIRST) addEventListener(name, mixer.wake, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      radio.update('paused');
      mixer.ctx?.suspend().catch(() => {});
    }
    else if (mixer.ctx) mixer.wake();
  });

  function lookUp(camera, dt) {
    wait -= dt;
    if (wait > 0) return;
    wait = LOOK;
    const { x, y, z } = camera.position;
    indoors = Boolean(world.ruin?.hulls.roomAt(x, y - 1, z));
  }

  return {
    mixer, music, heat, bank, radio, concert, clubs, sports,
    /** Reads every sound. The game plays on without waiting for it. */
    load() { bank.load(); radio.load(); },
    squelch() { cues.plain('tune', 0.32); },
    /** `game` has the phase and what a pause goes back to; `pace` is how fast the world is running. */
    update(dt, { phase, from, quiet }, pace, camera) {
      if (input.anyPress) mixer.wake(); // controllers send no event of their own
      if (!mixer.ctx) return;
      const paused = phase === 'paused' || phase === 'building';
      lookUp(camera, dt);
      mixer.update(dt, { pace: paused ? 1 : pace, indoors, paused });
      sports.update(phase==='playing'?world.sports?.match:null);
      voices.update(camera);
      menus(phase);
      if (!paused) {
        tyres();
        steps();
        grind();
        count();
        heat.update(dt);
      }
      // Engines need one more pass after the world stops, to fall silent.
      if (!paused || !stopped) engines(dt, voices.ear, paused || phase === 'results' || phase === 'comic');
      stopped = paused;
      ambience(dt, indoors, paused);
      sinking(dt, paused);
      const clubFocus = clubs.update(world.clubs,phase,quiet);
      const speaking = performance.now() < speechUntil;
      if(phase==='playing'&&!quiet)floorSounds(world.river);
      const live=concert.update(world.river,!clubFocus&&!quiet&&phase==='playing'&&!document.hidden);
      radio.update(quiet||live||clubFocus ? 'quiet' : phase, Boolean(world.encounter), speaking);
      music.update(dt, phase, from, quiet, live||clubFocus||radio.live ? 0 : speaking ? 0.25 : 1);
      neon.value = pulse(dt);
    },
  };
}
