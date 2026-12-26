# Local voice production

Rustfang plays pre-rendered 48 kHz mono Ogg Vorbis speech. The game uses a content-addressed manifest for booth dialogue, radio links, existing vocal cue replacements and standalone speech overrides.

The production setup uses locally installed Qwen3-TTS, CPU faster-whisper and FFmpeg. The initial setup fetches pinned source revisions and model files. Rendering and verification use the local snapshots. The game plays the resulting Ogg files with its browser audio engine.

## Windows workflow

Run the following command from the game checkout to install the isolated environment and inventory the current audio. An optional `-Work` path keeps the models, reviews and takes elsewhere on a local disk.

```powershell
pwsh -NoProfile -File tools/voice/run_all.ps1 -Install -Phase Prepare
```

`Audition` renders private candidates for the game's authored scripts. `Render` runs the same batch for source-approved scripts and digest-approved references. Both phases reuse matching candidates. `Stage` creates a candidate manifest and reports unresolved sources, missing takes, and permission or format failures. `Publish` requires the approved source and take records plus matching browser test receipts before installing the manifest and its Ogg files.

The source inventory includes local radio packs and the recorded duration and digest of the rendered procedural cues. A matching licensed archive record preserves the original clip. Originals, reference takes, source reviews and production tooling caches remain in their existing directories or private work directory. Only released game audio and its manifest belong in `assets/voice-remaster`.

`node tools/test-voice-runtime.mjs` checks that the runtime resolves valid clips and schedules inserts at the intended program boundaries. The browser suite exercises live booth and station playback, checks each staged asset digest, and decodes it through the game's manifest loader. It expects the local Playwright module, Edge or Chromium executable, and pinned Three.js files. If they are installed outside the checkout, use `RUSTFANG_PLAYWRIGHT_PATH`, `RUSTFANG_BROWSER_PATH` and `RUSTFANG_THREE_PATH`.

See the [voice remaster plan](VOICE-REMASTER-IMPLEMENTATION-PLAN.md) for the source audit, model profiles, and production requirements.
