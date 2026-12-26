# Sounds

## Where they are

- `assets/sfx/` holds the recordings the game plays, copied from the player's pack.
- Without the private pack, `src/audio/recipes/road.js` supplies all 110 effects. The loader probes the muscle car idle loop first. A missing loop (HTTP 404) selects synthesis for the bank. A complete installation overrides the generated effects. A failed decode falls back per sound.
- `src/audio/recipes/` makes everything else in code when the game loads: servos, weapons, impacts, walls, climbing,
  tower groans, splats, horns and menu ticks.
- `src/config/cues.js` says which sounds each moment uses, how loud, and how far it carries.
- `src/config/sound.js` sets the balance between groups, each fighter's engine and voice, and the music.
- `node tools/test-audio.mjs` checks synthesis, cue logic and the engine simulation. It checks the recording
  inventory when `assets/sfx/` exists. A missing directory skips just that check. A partial pack fails it.
- `node tools/test-soundtracks.mjs` checks the [bundled soundtracks](MUSIC.md) and playback without local MP3s.

## The pack

The player supplied a sound pack in `rustfang/vehicle-sfx`: 506 sounds, each as WAV and OGG. Use the OGG
versions and copy only the files the game plays, now 110 of them (3 MB). These replace the generated versions of the
same sounds. Anything the pack does not cover is still generated in code.

Licence: made by heyheythere. Free in commercial and non-commercial games, no credit needed. The sounds may not
be shared or resold as a pack or library, so never publish them as separate downloads.

| Game moment | Files |
| --- | --- |
| Hellblock's engine | `engines/muscle_car_idle/low/mid/high/redline_loop`, lift-off `muscle_car_decel_loop` |
| Boost | `others/nitro_boost_01-02`, layered with `engines/muscle_car_supercharged_loop` |
| Empty and full turbo | `racing/boost_empty`, `racing/nitro_ready` |
| Drift and handbrake | `tyres/drift_loop`, `tyres/handbrake_turn_01-02`, `tyres/skid_short_01-06` |
| Hard braking | `tyres/skid_long_01-03`, `tyres/brake_squeal_01-02` |
| Rolling on the road | `tyres/asphalt_roll_loop`, on bridges `tyres/metal_bridge_roll_loop` |
| Car landing | `crashes/jump_land_01-02`, hard landing `crashes/suspension_bottom_out` |
| Hitting a wall | `crashes/crash_wall_01-03`, scraping `crashes/metal_scrape_01-02` |
| Ramming | `crashes/crash_car_01-03`, boosted `crashes/crash_heavy_01-02` |
| Robot punches | `crashes/body_hit_01-04`, heavy hits add `crashes/fender_bender_01-03` |
| Flipping | `car/hood_open`, `car/door_open_01-03`, `others/impact_wrench_01-02`, `driving/backfire_01-04` |
| Rocket hops and arm jets | `driving/anti_lag_01-02`, `driving/turbo_blow_off_01-02` |
| Wrecks | `crashes/car_explosion_01-02`, `crashes/debris_01-02`, burning `crashes/car_fire_loop` |
| Combo and menu cues | `racing/item_hit`, `racing/drift_bank`, `racing/countdown_beep` |
| City background | `ambience/night_street_loop`, `ambience/city_traffic_loop` |

Engine loops were recorded at 690, 1770, 3090, 4410 and 5730 RPM for the muscle car, with lift-off at 3630. Each
engine's reference speeds are in `engines.json`, to pitch and crossfade the loops.

Later fighters: `truck` and `van` for heavy fighters, `chopper` and `motorbike` for light ones,
`sirens` and `horns` for the horn button.
