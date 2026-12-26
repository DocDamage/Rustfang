// Only the chosen pack is loaded. The previous player stays alive until its replacement has faded in.
import { ALBUMS, SLOT_NUMBER } from '../config/albums.js';
import { MUSIC } from '../config/sound.js';
import { clamp01 } from '../core/maths.js';
import { moodOf, trackFor } from './playlist.js';

const FOLDER = new URL('../../assets/music/', import.meta.url);
const KEEP_PLACE = new Set(['match-calm', 'match-heavy']);

export function createMusic(mixer, heat, options) {
  const tracks = new Map();
  const players = new Set();
  let current = null;
  let out = null;
  let album = '';
  let number = 0;

  function release(track) {
    track.request.abort();
    track.audio?.pause();
    track.source?.disconnect();
    track.gain?.disconnect();
    if (track.url) URL.revokeObjectURL(track.url);
    players.delete(track);
  }

  function select() {
    for (const t of tracks.values()) {
      if (!t.share && t !== current) release(t);
    }
    tracks.clear();
    album = options.album;
    number = options.track;
    for (const name of number ? ['fixed'] : MUSIC.tracks) {
      const [, path] = ALBUMS[album][(number || SLOT_NUMBER[name]) - 1];
      const track = { name, path, state: 'new', audio: null, gain: null, share: 0, request: new AbortController() };
      players.add(track);
      tracks.set(name, track);
    }
  }

  async function load(track) {
    track.state = 'loading';
    const { signal } = track.request;
    const audio = new Audio();
    const files = audio.canPlayType('audio/ogg; codecs="vorbis"') ? [[track.path, 'audio/ogg']] : [];
    if (album === 'Midnight Velocity' && !number) files.push([track.name + '.mp3', 'audio/mpeg']);
    for (const [path, type] of files) {
      try {
        const reply = await fetch(new URL(path, FOLDER), { signal });
        if (!reply.ok) continue;
        const bytes = await reply.arrayBuffer();
        if (signal.aborted) return;
        track.url = URL.createObjectURL(new Blob([bytes], { type }));
        track.audio = audio;
        audio.loop = true;
        audio.onerror = () => { track.state = 'missing'; };
        audio.src = track.url;
        track.state = 'ready';
        return;
      } catch {
        if (signal.aborted) return;
      }
    }
    track.state = 'missing';
  }

  function connect(track) {
    const { ctx, bus } = mixer;
    if (!out) {
      out = ctx.createGain();
      out.connect(bus.music);
    }
    track.gain = new GainNode(ctx, { gain: 0 });
    track.source = ctx.createMediaElementSource(track.audio);
    track.source.connect(track.gain).connect(out);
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

  const missing = (name) => tracks.get(name)?.state === 'missing';
  return {
    get out() { return out; },
    get playing() { return current?.name ?? ''; },
    get file() { return current?.path ?? ''; },
    update(dt, phase, from, quiet = false, volume = 1) {
      if (!mixer.ctx) return;
      if (album !== options.album || number !== options.track) select();
      const name = number ? 'fixed' : trackFor(moodOf(phase, from, heat), missing);
      const next = tracks.get(name);
      if (next?.state === 'new') load(next);
      if (phase === 'playing') for (const track of tracks.values()) if (track.state === 'new') load(track);
      if (!next || next.state === 'missing') current = null;
      else if (next.state === 'ready') current = next;
      if (out) out.gain.setTargetAtTime(volume, mixer.ctx.currentTime, volume < 1 ? 0.05 : 0.16);
      for (const track of players) {
        run(track, !quiet && track === current, dt);
        if (!track.share && track !== current && tracks.get(track.name) !== track) release(track);
      }
    },
  };
}
