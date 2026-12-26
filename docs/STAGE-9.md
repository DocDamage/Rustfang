# Stage 9 — Radio and character showroom

## Tune during play

Hold **M**, point with the mouse or use the scroll wheel or left and right arrows, then release.
In matches, tap **M** to switch the radio on or off and press **N** for the next station.
In Practice, tap **M** to advance one station and press **N** to change trials.
On a controller, hold the horn button (D-pad up by default), select with the look stick and release.
D-pad down opens the ability wheel. With quick wheels disabled, hold the taunt button for the full dial.
The dial slows the simulation while the broadcast keeps playing. Pausing cancels a preview.

The top position turns the radio off and restores your selected score. Settings → Audio controls
the station, radio level, music level and DJ links. Your choice is saved locally.
DJ introductions and occasional fictional sponsor spots use a local English speech voice if available.
The Mister Till voice slider also controls the presenter. The station works without a speech voice.

Each of the three soundtrack channels and 16 spoken stations follows its own looping schedule.
The receiver uses the device clock. Tuning back in or resuming a match rejoins the current programme.
Unselected stations use no audio streams. Only the selected track needs to load.
If the radio cannot play a station, the normal score continues.

## Local recordings

The combined radio catalogue contains 217 recordings from the supplied archives.
Use the [listening page](../assets/radio/listen.html) to browse them.
Keep the [credits](../assets/radio/CREDITS.md), [manifest](../assets/radio/manifest.json),
per-recording receipts and attribution information with the files.
See [music notes](MUSIC.md) for the separate soundtrack packs.

The archive identifies individual recordings as CC BY, CC BY-SA or US public domain.
Its credits describe re-encoding, edits and original sources. The game's MIT licence covers code.
The supplied catalogue flags historical language, guest material and possible regional rights differences.
Review those entries before distributing the audio. The standalone showroom excludes all recordings.

To restore the local library from the original packs, copy only the assets/radio directories into
the game, including the five Volume 2 manifests. Run `python tools/merge-radio-expansion.py`
and `node tools/test-radio.mjs` at the game root. Avoid replacing game code with a pack's sample player.

## Showroom

The title menu and [showroom.html](../showroom.html) open the same viewer.
It runs an isolated practice simulation with all 23 playable characters, including Mister Till's reward form.
It uses the game's combat and animation data and does not write to the campaign or garage.
The turntable stages airborne attacks, finishers, signature charges and other requirements automatically.
World-dependent attacks demonstrate the fighter's motion without replicating an entire destructible level.

Select a portrait or use the arrow keys. T transforms, R spins, H toggles a clean view and Escape restores controls.
Drag to orbit, scroll to zoom and use Reset to recenter. Focus the canvas for Space to pause and Enter to replay.
The speed button cycles between normal, half and quarter speed. Loop repeats one move.
Play all runs the currently filtered list for this form. The address includes the fighter, form and selected move.

## Build the standalone app

Use Node with esbuild and Three.js 0.170.0. The bundler checks the renderer revision.
These are optional build tools. No change to the game's native module installation is needed.

```sh
node tools/package-showroom.mjs ../Rustfang-Showroom /path/to/node_modules/esbuild /path/to/node_modules/three
```

Use a new or empty output folder. If both packages resolve from the project, omit the two package paths.
Open its index.html directly, or copy the contents to a static repository root.
Keep the two licence files and the relative folder structure.
The build needs no server-side service, radio files, account or CDN.

## Checks

- `node tools/check.mjs` checks project structure and import boundaries.
- `node tools/test-radio.mjs` verifies recording sizes, hashes, licences and schedule wraparound.
- `node tools/test-tuner.mjs` checks station switching, fallback, save migration and device cleanup.
- `node tools/test-showroom.mjs` exercises both forms and verifies every combat move has a pose.
