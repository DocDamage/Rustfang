### Multi-speaker radio skits / long-form synthetic remaster assembly

> Apply the mandatory [complete coverage gate (L)](07-complete-voice-coverage.md) and
> [RTX 3060 offline production profile (M)](08-rtx3060-local-production.md) as well.


For long format split on approved phrase boundaries, render every dry segment separately, then
reassemble exactly original timing (or newly authored timings for ad dialogue).
Example original two-character ad script, record as separate approved jobs:
  Merchant: "At Gasket Cafe, our coffee is so strong it could run the garage."
  Deadpan: "It cannot. We tested it in a mug, not an engine."
  Merchant: "Gasket Cafe. Coffee for people, not carburetors."
Do not use original protected music as backing. Use silence/room tone from authorized recording
or already cleared SFX separately. Use measured slot duration and preserve intentional silence.
**tools/voice/assemble_radio.py** accepts a manifest {seconds, segments:[{file,sha256,start,end}]}.
File paths are approved 48 kHz mono WAV masters, with reviewed digest. This utility does not
add an approval automatically; listen to full assembled spot, then create a performance-route
job for final mastering and approval. It uses Python stdlib PCM WAV input; create 16-bit staging
WAV with FFmpeg if master was 24-bit (explicit normalization below).

~~~python
import argparse, json, tempfile, wave
from pathlib import Path
from inventory import inside, sha
from media import run, probe

RATE = 48000
def assemble(spec, out):
    total = round(spec["seconds"] * RATE)
    if total <= 0 or total > RATE * 60 * 120:
        raise ValueError("invalid programme duration")
    cursor = 0
    with tempfile.TemporaryDirectory() as td, wave.open(str(out), "wb") as dest:
        dest.setnchannels(1)
        dest.setsampwidth(2)
        dest.setframerate(RATE)
        for i, seg in enumerate(spec["segments"]):
            start, end = round(seg["start"] * RATE), round(seg["end"] * RATE)
            if start < cursor or end <= start or end > total:
                raise ValueError("overlap/invalid window")
            source = inside(seg["file"])
            if sha(source) != seg["sha256"]:
                raise ValueError("segment changed")
            tmp = Path(td) / f"{i}.wav"
            run(["ffmpeg", "-v", "error", "-y", "-i", source, "-ac", "1", "-ar", str(RATE),
                 "-c:a", "pcm_s16le", tmp])
            with wave.open(str(tmp), "rb") as w:
                n = w.getnframes()
                if n > end - start:
                    raise ValueError("overlong segment; re-render, never truncate words")
                dest.writeframesraw(b"\0\0" * (start - cursor))
                dest.writeframesraw(w.readframes(n))
                dest.writeframesraw(b"\0\0" * (end - start - n))
            cursor = end
        dest.writeframesraw(b"\0\0" * (total - cursor))

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("spec")
    p.add_argument("out")
    a = p.parse_args()
    spec = json.loads(Path(a.spec).read_text(encoding="utf-8"))
    out = Path(a.out)
    if out.exists():
        raise FileExistsError(out)
    tmp = out.with_suffix(".part.wav")
    try:
        assemble(spec, tmp)
        tmp.replace(out)
    finally:
        tmp.unlink(missing_ok=True)
~~~

### Runtime radio scheduler (new additive module)

Publish radio metadata separate from existing real-recording manifest. The publish.py and
voice-remaster.js implementations above include category, station, brand, optional track constraints
and the radioEntries() accessor. They expose only approved hashed local assets.
No track assets inside this module (existing local scheduler remains responsible).

**src/audio/radio-links.js**
~~~javascript
export function createRadioLinks(remaster, random = Math.random) {
  const history = new Map();
  const counts = new Map();
  const needsId = new Set();
  function tune(station) {
    needsId.add(station);
    if (!counts.has(station)) counts.set(station, 0);
  }
  function completed(station) {
    const n = (counts.get(station) ?? 0) + 1;
    counts.set(station, n);
  }
  function next(station, context = {}) {
    if (context.blocked) return null;
    const count = counts.get(station) ?? 0;
    const tuned = needsId.has(station);
    const category = tuned ? 'id' : count > 0 && count % 4 === 0 ? 'ad'
      : count > 0 && count % 2 === 0 ? 'link' : null;
    if (!category) return null;
    const entries = remaster.radioEntries().filter(x => x.station === station || x.station === '*');
    const matches = x => category === 'link'
      ? ['link', 'return', 'weather', 'traffic', 'comedy'].includes(x.category)
      : x.category === category;
    const pool = entries.filter(matches).filter(x =>
      (!x.beforeTrack || x.beforeTrack === context.nextTrack) &&
      (!x.afterTrack || x.afterTrack === context.lastTrack));
    const recent = history.get(station) ?? [];
    const fresh = pool.filter(x => !recent.includes(x.id));
    const choices = fresh.length ? fresh : pool;
    if (!choices.length) {
      if (tuned) needsId.delete(station);
      return null;
    }
    const item = choices[Math.floor(random() * choices.length)];
    return { ...item, url: remaster.radio(item.id), station, count, tuned };
  }
  const consumed = new Map();
  return { tune, completed, next(station, context) {
    const p = next(station, context);
    return p && (p.tuned || consumed.get(station) !== p.count) ? p : null;
  }, commit(item) {
    if (item.tuned) needsId.delete(item.station);
    else consumed.set(item.station, item.count);
    const list = history.get(item.station) ?? [];
    history.set(item.station, [...list, item.id].slice(-4));
  }};
}
~~~

Wire after existing track completion, not per frame: await shared remaster.load() at audio wake;
createRadioLinks(remaster). On station change call tune(stationId), cancel current insert via a token
or AbortController. On main track/episode end call completed(stationId); choose next() with context
blocked when cinematic/game critical voice active or not playing. If p.url exists, use existing
radio HTMLAudioElement via its existing Web Audio route; commit only on successful 'playing';
on ended or error advance normal station. Never call completed() for DJ/ad itself.
Pause radio on state change; on resume continue track; tune again only explicit station change.
No nested MediaElementSource creation for same element. Avoid overlaying inserts on music/talk.
Track-level metadata resolver stays separate from licensed radio manifest. If absent local
radio system, implement with tested HTMLAudioElement adapter (next subsection) and expose UI.

### Standalone media-element adapter for local radio transport

**src/audio/radio-insert-player.js** (use if existing transport lacks insert playback).
Connect to the existing radio bus or mixer.bus.music; no duplicate nodes. Hook existing radio
player's on-ended to call playInsert, then resume normal playlist. Do not start concurrent main
element. User gesture must wake mixer, catch autoplay. Cancellation must resolve awaiting calls.

~~~javascript
export function createInsertPlayer(mixer, audio = new Audio()) {
  let node, gain, finish = null;
  audio.preload = 'none';
  function stop() {
    if (finish) finish(false);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }
  function playInsert(item) {
    stop();
    if (!item?.url || !mixer.ctx || mixer.ctx.state !== 'running') return Promise.resolve(false);
    if (!node) {
      node = mixer.ctx.createMediaElementSource(audio);
      gain = mixer.ctx.createGain();
      node.connect(gain).connect(mixer.bus.music);
    }
    return new Promise(resolve => {
      const playing = () => { item.onPlaying?.(); };
      const ended = () => done(true);
      const error = () => done(false);
      const done = ok => {
        audio.removeEventListener('playing', playing);
        audio.removeEventListener('ended', ended);
        audio.removeEventListener('error', error);
        if (finish === done) finish = null;
        resolve(ok);
      };
      finish = done;
      audio.addEventListener('playing', playing, { once: true });
      audio.addEventListener('ended', ended, { once: true });
      audio.addEventListener('error', error, { once: true });
      audio.src = item.url.href;
      audio.play().catch(() => done(false));
    });
  }
  return { playInsert, stop, pause: () => audio.pause(),
    resume: () => audio.play().catch(() => {}),
    volume: v => { if (gain) gain.gain.value = Math.max(0, Math.min(1, v)); } };
}
~~~

Integration pattern in actual local radio module after validating event signatures:
~~~javascript
// station transport's normal on-ended callback; station, nextTrack are actual local catalog ids.
// generation increments on tune/disable so old callbacks cannot restart playback.
async function afterProgram(station, generation, currentGeneration, links, insert, nextNormal, context) {
  links.completed(station);
  const item = links.next(station, context);
  if (item?.url) {
    await insert.playInsert({ ...item, onPlaying: () => links.commit(item) });
  }
  if (generation === currentGeneration()) nextNormal();
}
~~~
If tune calls stop(), pending insert resolves false. Pause prevents progress. Use soundtrack
ducking described in docs/RADIO_EXPANSION.md: independent soundtrack output gain, NOT whole shared
music bus, or radio itself becomes inaudible. User volume change must persist via existing options.
A new optional radio-specific slider, enable/disable, station next/prev, voice intensity
and ads toggle belong in existing settings UI only after checking actual menus.
Don't assign controller buttons silently; use user-facing bindings and show station/DJ/ad title.
If radio absent locally, manual demo can call tune/next/insert using real approved catalog; full
station playback integration waits for user's local installed ZIP or reviewed new station catalog.

