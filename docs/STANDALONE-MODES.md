# Rustfang standalone gameplay modes

Open **Game Modes** in the existing ticket booth or the pause menu. The normal
Quick Match, Practice, Story, Endless, venue rules, garage, radio, and controller
systems remain available. Choose a fighter, arena and difficulty before starting.

## Playlists
- Motor Mayhem: Derby, Death Race, Convoy, Most Wanted, Drift, Rally, Motorball,
  and Stunt Carnage.
- Machine Warfare: Steel Cage, Rumble, Horde, Titan Hunt, Vertical Warfare, Core
  Capture, Ring Out, and Demolition.
- Hybrid: original Classic and fourteen variants (roulette, limited flips,
  overclock, asymmetric teams, salvage, territory, champion, attrition, tag,
  Boss Rush, shrinking ring, extraction and faction rules).
- World: eight presets, including free driving, robot roam, chaos, Patrol,
  Conquest, Survival, Sandbox and City Championship.

The standalone director controls objectives rather than competing with venue
rules. Locked forms, team protection, pickups, hazards, destruction and repairs
are routed through the same simulation as Quick Match.

## Content
- **Boss Rush / Titan:** six eligible roster chassis, five successive encounters
  in Boss Rush. Bosses have three health-dependent combat phases, armored
  lives, warning markers, line or area attacks with standard evade/shield
  interactions and recovery windows. Original chassis assets are reused.
  Story boss encounters remain independent.
- **Races:** Foundry Loop, Quarry Run and Slag Switchback use native terrain,
  barriers, hills, ramps and boost strips. Ordered checkpoints, race grids,
  lap tracking and checkpoint respawn. Death Race and Rally default to the
  first two tracks; choose the third in the Race circuit selector.
- **Patrol:** survey the marked location, eliminate raiders, recover cargo,
  hold a block, and return to dispatch. The active objective is visible in
  the world and HUD. The chain uses the selected world's reachable points.
- **Sandbox:** begins with just the player. Spawn up to five distinct fighters,
  remove the last fighter, choose passive/hostile AI, restore the player, place
  up to 24 physical props, clear them or enter the existing arena editor.
- **Vertical Warfare:** the Vertical Foundry layout includes climbable elevated
  platforms, launch pads and ramps. Standing high scores points.
- **Evolution:** collect caches to install actual garage parts within the
  current match and regain resources. Motorball has collision against solid
  geometry, not just a distance-based out-of-bounds reset.

## Championships and custom matches
Four championships track event positions (10/6/4/3/2/1 points), rival scores,
persistent bests and titles. A 70% threshold awards an unowned existing garage
part; the results screen offers the next event. Custom matches retain objective,
form, arena choices, participants, lives, time, goal, difficulty, teams, pickups,
supers, repair, hazards, destruction, and parked buses.

## Scope and limitations
This expansion uses the game's existing art, rigs and native objects. The
bosses do not have new giant chassis art or bespoke animated cinematics.
Patrol is a five-stage mission chain, not an infinite mission generator;
territory is match-scoped. Sandbox uses native props and an existing arena
editor, not a full world-building editor. Championship rivals use the actual
participants of each event, not a fixed simulated season roster. Tag remains
single-player control transfer; hardware validation is separate.

## Verification
Run:
```sh
node tools/test-modes.mjs
node tools/test-mode-expansion.mjs
node tools/test-fight.mjs
node tools/test-arena.mjs
node tools/test-brawl.mjs
node tools/test-combos.mjs
node tools/test-controller.mjs
node tools/test-controller-expansion.mjs
node tools/test-story.mjs
node tools/test-arena-modes.mjs
```
The mode suite starts every preset and checks real simulation commands; the
expansion suite checks all five boss waves, the mission chain, authored
checkpoint order and continuous AI laps on the three tracks, prop collision
placement/removal and sandbox respawn. These are scripted tests rather than
manual human playthroughs.

The Playwright matrix (tools/test-modes-browser.cjs) boots the actual WebGL
game, navigates through its ticket booth and renders each mode after the
countdown. Use GAME_URL, CHROMIUM_PATH, and optionally THREE_DIR to point
to a local Chromium and local Three.js distribution. The test runs with the explicit small-arena hook: it skips unused large map
preloads, sound downloads and GPU prewarming, and uses low graphics on
software WebGL. The model loading, AI, physics, draw and UI are the same
code as normal play. All 39 presets rendered successfully; a follow-up
run verified Custom Match, rendered boss telegraphs and the next chassis,
live sandbox spawn/removal, and a race results screen. The simulation
suite additionally resolves all 39 mode objectives and exercises all eight
world presets in Meltdown City. Physical controller and full-size Elm City
render verification remain separate.
