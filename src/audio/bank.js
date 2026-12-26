// Every sound, ready to play. Generated ones are made a few at a time so the title never stutters, and recordings are
// fetched alongside. Missing or corrupt local vehicle recordings use synthesized road effects.
import { CUE_LIST, LOOPS } from '../config/cues.js';
import { ENGINES, VOICES } from '../config/sound.js';
import { createRng } from '../core/rng.js';
import { RECIPES } from './recipes/recipes.js';
import { roadSound } from './recipes/road.js';
import { RATE } from './synth/kit.js';
import { clipUrl, loadRemaster, mediaClip } from './remaster.js';

const FOLDER = new URL('../../assets/sfx/', import.meta.url);
const AT_ONCE = 6;
const SLICE = 5; // milliseconds of making sounds between two pauses for breath

/** Names of all the recordings the game plays. */
export function recordings() {
  const names = new Set([...Object.values(CUE_LIST).flatMap(([list]) => list), ...Object.values(LOOPS),
    ...Object.values(VOICES).map((voice) => voice.gear).filter(Boolean)]);
  for (const [engine, { loops }] of Object.entries(ENGINES)) {
    for (const part of [...Object.keys(loops), 'decel']) names.add(`${engine}_${part}_loop`);
  }
  return [...names].filter((name) => !RECIPES[name]);
}

const breath = () => new Promise((done) => { setTimeout(done, 12); });

export function createBank() {
  const sounds = new Map();
  const Offline = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext;
  const bank = { ready: 0, get: (name) => sounds.get(name) ?? null, load };

  async function make() {
    let from = performance.now();
    for (const [name, recipe] of Object.entries(RECIPES)) {
      const samples = recipe(createRng(name.length * 977 + name.charCodeAt(0)));
      const buffer = new AudioBuffer({ length: samples.length, numberOfChannels: 1, sampleRate: RATE });
      buffer.copyToChannel(samples, 0);
      sounds.set(name, buffer);
      if (performance.now() - from < SLICE) continue;
      await breath();
      from = performance.now();
    }
  }

  async function fetchAll() {
    const reader = new Offline(1, 1, RATE);
    const names = recordings();
    let done = 0;
    // All complete installations include this loop. Avoid 109 further misses on a stock checkout.
    const probe='muscle_car_idle_loop';
    const initial=await fetch(new URL(probe+'.ogg',FOLDER)).catch(()=>null);
    const missing=initial?.status===404;
    const total=names.length;
    const next = async () => {
      while (names.length) {
        const name = names.shift();
        try {
          const reply = name===probe?initial:missing?null:await fetch(new URL(name+'.ogg',FOLDER));
          if (reply?.ok) sounds.set(name, await reader.decodeAudioData(await reply.arrayBuffer()));
        } catch {
          // A bad decode falls through to synthesis.
        }
        if(!sounds.has(name)){
          const samples=roadSound(name);
          const buffer=new AudioBuffer({length:samples.length,numberOfChannels:1,sampleRate:RATE});
          buffer.copyToChannel(samples,0);
          sounds.set(name,buffer);
          await breath();
        }
        done += 1;
        bank.ready = done / total;
      }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, next));
    bank.ready = 1;
  }

  async function load() {
    if (!Offline || !globalThis.AudioBuffer) return;
    const [manifest] = await Promise.all([loadRemaster(), make(), fetchAll()]);
    if (!manifest) return;
    const reader = new Offline(1, 1, RATE);
    const media = recordings().flatMap((key) => {
      const clip = mediaClip('assets/sfx/' + key + '.ogg');
      return clip ? [[key, clip]] : [];
    });
    const recipes = [...manifest.recipes].filter(([key]) => RECIPES[key]);
    await Promise.all([...recipes, ...media].map(async ([key, clip]) => {
      try {
        const response = await fetch(clipUrl(clip));
        if (response.ok) sounds.set(key, await reader.decodeAudioData(await response.arrayBuffer()));
      } catch {
        // Keep the installed recipe on a corrupt development asset.
      }
    }));
  }
  return bank;
}
