// Two audible decks during the changeover. Only the station being tuned can have a pending fetch.
import { CODES, DIAL, musicChannels } from '../config/radio.js';
import { airing } from './airtime.js';
import { presenter } from './presenter.js';
import { clipUrl, mediaClip } from './remaster.js';
export { locateEpisode } from './airtime.js';

const MANIFEST = new URL('../../assets/radio/manifest.json', import.meta.url);
const stations = DIAL.slice(1);
const clock = () => Date.now() / 1000;

export function createRadio(mixer, options, { manifestUrl = MANIFEST, time = clock } = {}) {
  const manifest = new URL(manifestUrl, MANIFEST);
  const channels = new Map(musicChannels().map((c) => [c.id, c]));
  const blocked = new Set();
  const dj = presenter(options);
  let current, pending, fading;
  let preview, changedAt = 0, retryAt = 0;
  let loaded = false, loading = false, disposed = false;
  let status = '';
  let stationId = '';
  let bus;
  const index = () => preview ?? Math.max(0, CODES.indexOf(options.station));
  const selected = () => DIAL[index()];
  const position = (i, now = time()) => airing(channels.get(CODES[i]), now, i, blocked);

  async function load() {
    if (loading || loaded || disposed) return;
    loading = true;
    try {
      const response = await fetch(manifest);
      if (!response.ok) throw Error();
      const data = await response.json();
      if (data.schema !== 1 || !data.stations?.length) throw Error();
      for (const s of data.stations) {
        if (CODES.indexOf(s.id) < 4) continue;
        const tracks = s.tracks.filter((t) => t.duration_seconds > 0 && t.id && t.title &&
          /^(creative-commons|public-domain)\/[a-z0-9-]+\/[a-zA-Z0-9._-]+\.(mp3|opus)$/.test(t.file));
        channels.set(s.id, { ...s, tracks });
      }
      loaded = true;
    } catch {
      retryAt = time() + 15;
    } finally { loading = false; }
  }

  function release(deck) {
    if (!deck) return;
    deck.abort.abort();
    const { audio } = deck;
    audio.onerror = audio.onloadedmetadata = audio.onplaying = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    deck.source?.disconnect();
    deck.gain?.disconnect();
    if (deck.url) URL.revokeObjectURL(deck.url);
  }
  function retire() {
    if (!current) return;
    release(fading);
    fading = current;
    current = null;
    fading.until = mixer.ctx.currentTime + 0.42;
    fading.gain.gain.setTargetAtTime(0, mixer.ctx.currentTime, 0.063);
  }
  function fail(deck) {
    if (deck.abort.signal.aborted) return;
    if (deck === pending) pending = null;
    if (deck === current) current = null;
    if (deck === fading) fading = null;
    blocked.add(deck.track.id);
    status = 'Signal lost';
    release(deck);
  }

  function play(deck, now) {
    if (deck.wait || now < deck.tryAt) return;
    deck.wait = true;
    deck.tryAt = now + 1;
    deck.audio.play().catch((err) => {
      if (deck.abort.signal.aborted) return;
      if (err.name === 'NotAllowedError') status = 'Press a key for audio';
      else if (err.name !== 'AbortError') fail(deck);
    }).finally(() => { deck.wait = false; });
  }

  async function receive(station, track) {
    const deck = { track, station: station.id, audio: new Audio(), abort: new AbortController(),
      tryAt: 0, since: time() };
    pending = deck;
    status = 'Tuning';
    const { audio, abort } = deck;
    try {
      // A bounded file buffer also supports hosts that ignore HTTP Range, including the embedded preview.
      const original = new URL(track.file, manifest);
      const key = track.file.startsWith('../music/') ? 'assets/' + track.file.slice(3) : 'assets/radio/' + track.file;
      const clip = mediaClip(key);
      const remastered = clip && Math.abs(clip.seconds - track.duration_seconds) <= 0.025;
      const select = (url) => fetch(url, { signal: abort.signal });
      const response = remastered ? await select(clipUrl(clip)).then((reply) => reply.ok ? reply : select(original))
        .catch(() => select(original)) : await select(original);
      if (!response.ok) throw Error();
      const data = await response.arrayBuffer();
      if (abort.signal.aborted) return;
      const type = (response.url.endsWith('.mp3') || !response.url && track.file.endsWith('.mp3'))
        ? 'audio/mpeg' : 'audio/ogg';
      deck.url = URL.createObjectURL(new Blob([data], { type }));
      deck.gain = mixer.ctx.createGain();
      deck.gain.gain.value = 0;
      deck.source = mixer.ctx.createMediaElementSource(audio);
      deck.source.connect(deck.gain).connect(bus);
      audio.onerror = () => fail(deck);
      audio.onloadedmetadata = () => {
        if (pending !== deck) return;
        const point = position(station.index);
        if (point?.track !== track) return;
        audio.currentTime = Math.min(point.offset, Math.max(0, audio.duration - 0.07));
        deck.ready = true;
        play(deck, time());
      };
      audio.onplaying = () => {
        if (pending !== deck || index() !== station.index) return;
        retire();
        current = deck;
        pending = null;
        status = '';
        deck.gain.gain.setTargetAtTime(1, mixer.ctx.currentTime, 0.085);
      };
      audio.src = deck.url;
      audio.load();
    } catch { fail(deck); }
  }

  function update(phase, boss, speaking) {
    if (disposed || !mixer.ctx) return;
    const now = time(), ctx = mixer.ctx;
    if (fading && ctx.currentTime >= fading.until) {
      release(fading);
      fading = null;
    }
    const station = selected();
    const on = station.index && phase === 'playing' && !document.hidden && options.radioVolume > 0;
    if (!on) {
      stationId = '';
      dj.tune(null);
      if (pending) { release(pending); pending = null; }
      retire();
      dj.stop();
      status = '';
      return;
    }
    if (!bus) {
      bus = ctx.createGain();
      bus.connect(mixer.bus.music);
    }
    if (stationId !== station.id) {
      stationId = station.id;
      dj.tune(station.id);
      changedAt = now;
      status = 'Tuning';
      dj.stop();
    }
    if (!loaded && now >= retryAt) load();
    const point = position(station.index, now);
    const track = point?.track;
    if (pending && pending.track !== track) { release(pending); pending = null; }
    if (!track) {
      dj.stop();
      status = !loaded && loading ? 'Tuning' : 'Station unavailable';
      retire();
      return;
    }
    if (pending && now - pending.since > 18 && !pending.ready) {
      fail(pending);
      return;
    }
    if (pending?.ready && pending.audio.paused) play(pending, now);
    if (current?.track === track) {
      const el = current.audio;
      if (Math.abs(el.currentTime - point.offset) > 1.2) el.currentTime = point.offset;
      if (el.paused && !el.ended) play(current, now);
      if (el.ended) {
        if (!current.reported) dj.completed(station.id);
        current.reported = true;
        retire();
        // Compressed durations are rounded. Wait for the next slot instead of looping the last packet.
        changedAt = now + Math.max(0, track.duration_seconds - point.offset - 0.1);
      }
      else status = '';
    }
    if (current && current.track !== track && station.id === current.station && !current.reported) {
      current.reported = true;
      if (current.audio.ended || current.audio.duration - current.audio.currentTime < 2) dj.completed(station.id);
    }
    if (current?.track !== track && !pending && now - changedAt > 0.115) receive(station, track);
    if (current?.track !== track && now - changedAt > 1.6) retire();
    dj.update(station, now, preview == null && !boss && !speaking, current?.track === track);
    const volume = dj.caption ? 0.18 : speaking ? 0.16 : boss ? 0.38 : 1;
    bus.gain.setTargetAtTime(volume * options.radioVolume, ctx.currentTime, 0.065);
  }

  return {
    load, update, position, stations,
    get live() { return Boolean(current && !current.audio.paused); },
    get status() { return status; },
    get caption() { return dj.caption; },
    get index() { return index(); },
    get station() { return selected(); },
    get nowPlaying() { return current?.track; },
    audition(i) { preview = i; },
    tune(i) {
      preview = undefined;
      options.station = CODES[(i + CODES.length) % CODES.length];
      if (blocked.size) blocked.clear();
      retryAt = 0;
    },
    dispose() {
      disposed = true;
      release(current);
      release(fading);
      release(pending);
      dj.stop();
      bus?.disconnect();
    },
  };
}
