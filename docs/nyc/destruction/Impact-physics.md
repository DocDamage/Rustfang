# Impact fractures and rigid debris

[Rustfang_Impact_Physics.mp4](Rustfang_Impact_Physics.mp4) shows the north wall in Grand Central's main concourse. The capture uses the game simulation and WebGL renderer in Chromium with a scripted camera. It is silent. Each frame advances five 60 Hz simulation steps. Playback is 12 fps with short holds at either end. This is a visual regression capture, not a performance measurement.

## Reproduction

Load NYC with seed 42. Choose the fourth Grand Central north wall in the coast list. Its initial collider gives the center, yaw and base. Use the world ruin hurt entry point with radius 2.65 m and power 14, at local horizontal offsets 4, -4 and 0 m along that wall. Impact heights above the concourse are 2.95, 2.95 and 3.5 m. Concourse elevation is the original collider minimum plus 3 m. The first two shots open separate holes and the third connects them. The standing wall retains about 53 health.

## What to test

Run these from the repository root with stage assets and Three.js installed.

- node tools/test-component-fracture.mjs
- node tools/test-grand-central-impact.mjs
- node tools/test-load-path.mjs
- node tools/test-fracture.mjs
- node tools/test-city.mjs
- node tools/test-world-ruin.mjs
- node tools/test-nyc-rail.mjs
- node tools/test-nyc-streets.mjs
- node tools/test-unh-interiors.mjs
- node tools/test-rio.mjs
- node tools/test-vegas-walls.mjs

## Scope

World Tour cuts stationary oriented boxes in bands. Matched authored boxes are rebuilt with new faces. Separate static mesh details can be clipped on chunk rebuild. Clipping does not cap arbitrary triangle meshes. Detached sections of freestanding named posts can lose support after 0.36 seconds. Ordinary surveyed buildings retain the existing shell solver. Moving rides, animated geometry, wedges, curved surfaces, unbound artwork and polygon-only landmarks do not all support localized cuts. Rail stations retain their part damage system.

Cannon-es 0.20.0 is vendored under its MIT license. The secondary simulation uses up to 80 active bodies with box contacts and a 120 Hz fixed step. It handles debris collisions against other debris, local floor patches and nearby static boxes. Rail debris uses a local flat floor. It does not feed forces back into the combat solver. Heavy fragments retire over time. Cosmetic chips and permanent low rubble are separate systems.
