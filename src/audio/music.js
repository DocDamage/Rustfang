// Plays the tracks in assets/music/ and fades between them. Files that are not there are silence, never an error.
import { MUSIC } from '../config/sound.js';
import { clamp01 } from '../core/maths.js';
import { moodOf, trackFor } from './playlist.js';

const FOLDER = new URL('../../assets/music/', import.meta.url);
const KEEP_PLACE = new Set(['match-calm', 'match-heavy']); // these carry on from where they were

export function createMusic(mixer, heat) {
  const tracks = new Map(MUSIC.tracks.map((name) => [name, { name, state: 'new', audio: null, gain: null, share: 0 }]));
  const isMissing = (name) => tracks.get(name).state === 'missing';
  let out = null; // every track runs through here before the volume, so the beat can be heard at any volume
  let current = '';

  async function load(track) {
    track.state = 'loading';
    try {
      const reply = await fetch(new URL(`${track.name}.mp3`, FOLDER));
      if (!reply.ok) throw new Error('no such track');
      const file = new Blob([await reply.arrayBuffer()], { type: 'audio/mpeg' });
      track.audio = new Audio(URL.createObjectURL(file));
      track.audio.loop = true;
      track.state = 'ready';
    } catch {
      track.state = 'missing';
    }
  }

  function connect(track) {
    const { ctx, bus } = mixer;
    if (!out) {
      out = ctx.createGain();
      out.connect(bus.music);
    }
    track.gain = new GainNode(ctx, { gain: 0 });
    ctx.createMediaElementSource(track.audio).connect(track.gain).connect(out);
  }

  function run(track, wanted, dt) {
    const { audio } = track;
    if (!audio || (!wanted && track.share === 0)) return;
    if (!track.gain) connect(track);
    if (wanted && audio.paused) audio.play().catch(() => { track.share = 0; });
    track.share = clamp01(track.share + (wanted ? dt : -dt) / MUSIC.fade);
    track.gain.gain.value = Math.sin((track.share * Math.PI) / 2);
    if (track.share > 0 || audio.paused) return;
    audio.pause();
    if (!KEEP_PLACE.has(track.name)) audio.currentTime = 0;
  }

  return {
    setRadioDucking(on) {
      if (out && mixer.ctx) out.gain.setTargetAtTime(on ? 0.15 : 1, mixer.ctx.currentTime, 0.2);
    },
    get out() { return out; },
    get playing() { return current; },
    /** Call every frame with the game's phase. */
    update(dt, phase, from) {
      if (!mixer.ctx) return;
      const name = trackFor(moodOf(phase, from, heat), isMissing);
      const track = tracks.get(name);
      if (track?.state === 'new') load(track);
      if (phase === 'playing') for (const other of tracks.values()) if (other.state === 'new') load(other);
      // Until the next track is ready, the one before it keeps going.
      if (!track || track.state === 'ready') current = name;
      for (const other of tracks.values()) run(other, other.name === current, dt);
    },
  };
}
