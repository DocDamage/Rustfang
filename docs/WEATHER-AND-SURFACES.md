# Weather, floodwater and driving surfaces

The fixed simulation step advances the weather for every active level. One second of play advances one minute of game time by default. The Vegas life clock also accounts for resting. A seeded front drives cloud cover and wind. Temperature, humidity and solar elevation affect fog, rainfall and drying. The sky and ink lights follow the solar direction. Special event lighting can override the daylight pass.

## Driving

- Exposed ground uses a surface water budget in millimetres and a world-space depression function. The tire model uses that function to reduce sideways grip, acceleration and braking. Fast crossings create spray and splash sounds. A vertical collision query shields the vehicle under roofs. Ground above the base terrain, including elevated ramps, does not automatically inherit the ground film.
- Wasteland Grand Prix uses a separate soil moisture reservoir. Saturation, speed, slip and machine size affect wheel sink, rolling resistance and the amount of soil churned. A quarter-metre grid stores the grooves for the active race. A 96 m texture window follows the player. Reloading a venue clears the grooves. Wheel sink moves the visual chassis and the handling model accounts for bogging. The collision mesh stays intact.
- Other levels can label bare earth by implementing land.surfaceAt(x,z) returning 'dirt'. Elm cover class 1 also enables soil response. Untagged terrain defaults to the common wet surface. Persistent grooves are specific to the oval.

## Water and rendering

The local 64 m square solver advances depth-averaged face fluxes at 60 Hz, exchanges volume between neighbouring wet cells and blocks flow at land. It activates on water contact, follows the player and transports overlapping cells when recentered. The closed-grid conservation check excludes recentering and changing shoreline masks. Four analytical gravity waves provide the background. The solver models surface disturbances around the player, with no 3D underwater turbulence or erosion.

A second camera renders the nearest detected water elevation into a two-attachment target for the ink renderer. An oblique clip plane removes submerged geometry. The shader perturbs projected coordinates with local wave slopes. A view uses one reflected plane. Other elevations fall back to a sky approximation. Small road puddles use sky highlights. Sun shafts use screen-space depth samples, so off-screen occluders are approximate.

## Repeatable checks

Run from a full checkout with Node 24 and the stage asset packs.

```sh
node tools/test-water.mjs
node tools/test-weather.mjs
node --expose-gc --max-old-space-size=1650 tools/test-weather-levels.mjs
node tools/test-grand-prix.mjs
node tools/test-arena-events.mjs
node tools/test-sinking.mjs
```

The level check enumerates the game menu and runs 24 dry and 24 rainy ticks at each start. It reuses Elm's continuous geography and invokes its district, regional and highway spawn selectors. It checks for finite motion and valid weather and contact values. It does not require puddles under a sheltered spawn.

For the WebGL comparison, serve the repository on port 8777, install Playwright and Three 0.170.0 locally and set CHROMIUM_PATH if necessary. Run `node tools/test-weather-browser.cjs`. The test sets identical initial velocity, position and throttle, then advances 56 ticks. It sets soil and water conditions directly to reproduce the two states. The separate weather test advances a storm through infiltration and drying.
