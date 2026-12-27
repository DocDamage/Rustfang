# Rustfang destruction and NYC station checks

## Street collapse

![Before](StreetBefore.jpg)
![Wall panels tipping inward](Falling.jpg)
![Dust and fragment field](Fallen.jpg)
![Settled rubble](Remains.jpg)

The shared city effects use different fragment shapes, colors and bounce for glass, timber, metal and masonry. Building events release hinged wall fragments and a second ground-level pulse of dust. Up to 72 cosmetic wall panels share an instanced draw. World Tour rubble uses low persistent collision bodies with chipped faces and smaller decorative fragments. Foundation detail follows source rings where available. The independent city heap renderer also uses chipped prisms.

Collision removal still happens when the building fails. The rotating panels and loose chips are visual effects. There is no per-triangle structural fracture or collision on every small fragment. The shared pipeline reaches multiple maps. Bespoke effects for individual bosses, weapons and vehicles have not all been replaced.

## NYC stations

![Times Square indoor level](Ticket.jpg)
![Penn Station](Track.jpg)
![Hudson Yards before firing](StationBefore.jpg)
![Hudson Yards impact](StationImpact.jpg)
![Hudson Yards rubble](StationAfter.jpg)

The game now emits 1,708,700 damageable components across the platform and mezzanine views. Counts include duplicate representations at shared stations. Light impacts target individual components. Heavy fire damages groups within seven metres. Craters slow vehicles, and damage persists for the session. The remaining rock, debris and exposed bars are surface dressing. The collision envelope remains in place after wall or floor damage.

See the station data notes for coverage and source limitations. Dimensions are metric and route distances have no compression. The 38 inferred outlines, estimated depths, missing indoor plans and approximate details prevent a fully verified 1:1 claim.

## Reproduction

Run node tools/test-fracture.mjs, node tools/test-world-ruin.mjs, node tools/test-nyc-platforms.mjs and node tools/test-nyc-rail.mjs from the project root.

With Playwright, Chromium and Three.js installed, run node tools/test-nyc-station-render.cjs station-audit.json. Set CHROMIUM_PATH to select a Chromium executable. The test places a fighter on each level using the passenger simulation, steps the game, draws the station in WebGL, fires and draws again. It checks for visible pixels, GL errors, damage and weapons activity. The focused 128 × 64 pass excludes unrelated street scenery. It does not establish the accuracy of each room or the absence of all visual artifacts. The full-scene screenshots above are selected inspection views. The street sequence uses a direct high-damage hit at a building edge. The Hudson Yards sequence uses passenger fire.

Each audit row gives the stop ID, source level or null, view type and count of components broken by the test shot. A station ID may appear more than once.

The WebGL pass drew 1,224 station frames before and after impacts across 536 stop records. During this pass I adjusted cosmetic dust and wall debris and then checked those changes separately in the full-scene captures. See [station rows](station-audit.json), [test results](tests.txt) and [collapse video](Rustfang_Collapse.mp4).
