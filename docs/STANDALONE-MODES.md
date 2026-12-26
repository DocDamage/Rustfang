# Rustfang gameplay mode expansion

Open the existing **Game modes / Championships / Custom** button on the title
screen (X on an Xbox-layout pad, M on keyboard), or open Game modes from pause.
The original Rustfang Classic fight and practice remain. The up/down title
selector also cycles through every preset; the modes menu is quicker.

## Standalone playlists

- Motor Mayhem: eight car-locked modes (derby, race, convoy, wanted, drift,
  rally, Motorball and stunts).
- Machine Warfare: eight robot-locked modes (duel, rumble, horde, titan,
  high-ground, core capture, ring-out and demolition).
- Rustfang Classic: fourteen hybrid variants plus the original six-machine
  match, including asymmetrical teams, form rotation, limited flips,
  overclock, salvage, territory, champion, attrition, tag, boss rush and
  shrinking ring.
- Open World: eight presets. Free Cruise and Robot Free Roam have no rivals.
  Sandbox adds a pause-menu object spawner and access to the arena editor.

All presets use the existing machines, scenery, materials, physics, combat,
controller commands, garage and radio. No new external assets. Objective
markers are in the existing orange/bone/ink palette, with blue opponents.
The mode HUD shows the clock, score, checkpoint, wave, cargo or team progress.

## Championships and custom matches

Four persistent circuits (Motor, Steel, Rustfang, City) award 10/6/4/3/2/1
points for finishing positions. A title requires at least 70% of the potential
total. Completing a championship at that threshold earns an unowned part from
the shared garage locker while supplies last. The next event is available
from results. Each circuit retains its results, best score and title count.
Custom matches remember their settings, including objective, form, arena
selection, 2–6 competitors, lives, time, goal, difficulty, teams, pickups,
supers, passive repair, sinking hazards, building destruction and parked buses.
Some objectives require a particular team structure and enforce it.

## Scope / known limitations

This is the first playable expansion foundation, not a final content pass:
- Boss and horde encounters reuse existing fighters with tougher armor; there
  are no bespoke giant boss models or enemy classes yet.
- Convoy uses an existing machine as the escorted vehicle. Rally and patrol
  share checkpoint logic and navigation, rather than authored rally stages
  and dynamically generated patrol missions.
- Motorball has a simulated contact ball and visible goals; it does not yet
  model collision with all city props and walls. Open arenas are recommended.
- Vertical Warfare scores altitude; there are no bespoke aerial arenas.
- Evolution earns repairs, boost and super charge rather than permanent
  visual mutations or a new part tree.
- Tag swaps control/physical fighter states with a live teammate using the
  scores + transform chord; this does not support local split-screen tagging.
- Sandbox spawns existing props, and the arena editor builds layouts; a live
  fighter/enemy spawn editor is not implemented. Open-world territory is
  match-scoped, not an indefinitely persistent faction simulation.
- Parked buses can be toggled. The existing game does not provide a general
  moving traffic simulation to toggle.
- The championships share a points threshold and existing parts, rather
  than a separate storyline or a detailed AI season ladder.

## Verification

Run the simulation and regression suite:
```sh
node tools/test-modes.mjs
node tools/test-fight.mjs
node tools/test-arena.mjs
node tools/test-brawl.mjs
node tools/test-combos.mjs
node tools/test-controller.mjs
node tools/test-controller-expansion.mjs
```
All 39 presets booted, ran with bot commands, and retained fixed forms where
required. Objective tests cover race, core, Motorball, successive waves,
extraction, territory, ring-out, tag, roulette, drift, limited flip, team
protection and championship persistence. The existing fight (35), arena (20),
brawl (24) and combo (33) assertions passed, as did the controller suites.

The rendered game was also driven in headless Chromium using Playwright and
a simulated Xbox controller. It started Derby from the real title menu,
verified fixed car form, loaded Steel Cage and verified fixed robot form,
started a custom race, checked the HUD, and completed a race through a scripted
checkpoint to verify results. No page exceptions in that session. Run
`tools/test-modes-browser.cjs` with the existing Chromium/Playwright harness and
an HTTP server at GAME_URL. The scripted run preceded the last sandbox and
career refinements. Not all presets have been manually played end-to-end on
every map, controller, or desktop build.

The repository structural checker has a pre-existing 774-line documentation
file over its 299-line limit; the new source complies with its size rules.
