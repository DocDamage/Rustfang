# Rustfang — talk radio expansion

Repository inspected: DocDamage/Rustfang, main. Rustfang is a plain JavaScript/Three.js browser game. The existing `src/audio/audio.js` constructs the mixer and `src/audio/music.js` uses Web Audio's music bus. This pack is additive; no existing code or soundtrack is overwritten.

## Install

Extract the ZIP into the repository root. Merge directories, not existing files. Start the existing HTTP server (e.g. `python -m http.server 8000`). Open `http://localhost:8000/assets/radio/listen.html` to listen and review credits separately before wiring the gameplay control.

## Wire into the game

In `src/audio/audio.js`, add:
```js
import { createRadio } from './radio.js';
```
Immediately after `const music = createMusic(mixer, heat);` add:
```js
const radio = createRadio(mixer, options);
```
Expose `radio` alongside `mixer, music, heat, bank` in the return object. In the update method after `music.update(dt, phase, from);` add:
```js
radio.update(dt, phase);
```
Connect your actual input/menu actions to `radio.setEnabled(true)`, `radio.next()`, `radio.previous()`, `radio.setEnabled(false)`, and `radio.setVolume(0.8)`. Start playback from a genuine mouse/key gesture; browsers may block autoplay otherwise. No controls are assigned automatically, to avoid collisions.

The optional radio uses the existing music bus, so the master/music sliders and ducking still apply. To avoid simultaneous speech and music, lower the soundtrack independently when radio is enabled (rather than lowering the whole music bus). For example inside `src/audio/music.js` add an independent output gain setter:
```js
// Inside createMusic's returned object:
setRadioDucking(value) {
  if (out && mixer.ctx) out.gain.setTargetAtTime(value ? 0.18 : 1, mixer.ctx.currentTime, 0.2);
},
```
Then call `music.setRadioDucking(radio.enabled && radio.ready && phase === 'playing')` after music.update. Set the radio volume as desired.

## Rights and distribution

The manifest identifies every individual recording and distinguishes modern podcast episodes from complete public-domain readings. CC BY-SA adaptations (these audio files are normalized/re-encoded) remain under CC BY-SA 4.0; they are separate media, not MIT-licensed code. Preserve attribution, source URL, license link, modifications and unrestricted access to the CC files. Do not claim the creators endorse Rustfang. Include the credits and manifest in your releases. Do not apply DRM or additional restrictions to CC media; if your distributor cannot accommodate that, exclude the Creative Commons directory and regenerate the manifest accordingly.

LibriVox's public-domain status is explicitly US-focused; verify underlying text and recording rights where distributing internationally. This pack is a source-license screening, not legal clearance or a guarantee: the recordings were not individually listened through and older texts may have dated language or opinions. The recordings are archival entertainment, not current factual, medical or safety advice. No separately sourced commercial music is included. Podcast rights declarations and notes were checked; possible undocumented third-party material requires human review before worldwide commercial distribution.

Do not use the existing Rustfang MIT LICENSE to represent the recordings' terms.

## Tests

`node tools/test-radio.mjs` verifies the payload hashes, integrity of all paths and station scheduling. The browser demo gives manual playback validation. The existing game and mixers were inspected through GitHub; no repository changes or full live game run were performed.

## Expand the archive locally

If you want more of the same rights-screened sources, install Python 3.9+ and FFmpeg/ffprobe, then run `python tools/expand-radio.py` from the extracted repo. The script downloads missing complete tracks from the selected LibriVox collections and checks the listed HPR episode pages, rejects noncommercial or unclear material, verifies archive checksums where available, normalizes the audio, and rebuilds credits, CSV, playlists and manifest. It is resumable via the receipts directory. Additional files are not part of the ZIP until successfully downloaded. Inspect new material before commercial release. Internet access is required. Large downloads can take several minutes.

Audio format: normalized 48 kbps mono MP3 plus some original Ogg Opus files. A supplied catalog entry always represents the complete available source recording, not necessarily the complete underlying book (some are catalogued excerpts/chapters). Chromium-based desktop browsers support both formats. No audio is synthesized.
