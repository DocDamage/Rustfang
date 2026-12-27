# Moving and curved destruction

[Rustfang_Ride_and_Impact_Tests.mp4](Rustfang_Ride_and_Impact_Tests.mp4) is a silent Chromium WebGL capture of three scripted in-engine checks. A gondola takes repeated hits, a loop opens at its crown, then falling chunks hit a player car. The last shot releases a controlled load above Hellblock. The recording advances four fixed simulation ticks per frame and plays at 15 fps. It predates the final physics tuning, so fragment counts can vary in this build.

## Performance

Serve the repository root over HTTP with three 0.170.0 installed locally and open [the benchmark](../../tools/debris-benchmark.html). The harness runs the game simulation, effects, world renderer and cast with a scripted camera. It uses ten warm-up frames and measures 80 browser frame intervals with no video encoding. Each frame steps the game once. Simulation time includes effect updates and excludes world-view updates, drawing and the scripted trigger. The interval includes the whole frame. Raw samples are available as window.benchmark.samples.

On Chromium with SwiftShader software rendering, the first measured run averaged 3.12 fps and 10.59 ms per simulation tick. After enabling bounding-box rejection, reducing active substeps and fragment counts under load and excluding faraway actors, the comparison run averaged 2.83 fps and 7.32 ms per tick. The 95th percentile tick went from 40.2 to 22.7 ms. These two runs do not establish a rendering speedup. The 60 fps target remains unverified on hardware and was missed here.

A final repeat using the checked-in page while other tests were running reported 1.31 fps, 12.59 ms mean and 38.4 ms p95 ticks with 55 active bodies at peak. The variation is substantial.

## Coverage and limits

- Ride anchors retain the original passenger reference. Surviving collision pieces follow translation and yaw. Local triangle cuts survive movement and reloading the visual chunk.
- Static triangles, material groups, interleaved attributes and individual instances can be clipped. Collision for shaped buildings uses polygon-clipping 0.15.7, vendored with its license and the UMD wrapper converted to an ES module.
- Arena cuts remove sections of curved ride surfaces and their backing solids. A ramp retains the original pitch around a hole.
- Falling rigid bodies exchange momentum with finite-mass proxies for player cars, robots and active fleet traffic. Traffic remains lane constrained. Combat rules still govern armor damage. A 250 ms damage cooldown limits repeated contacts.
- The physics budget is 80 moving chunks. At most 12 distinct bursts start on one tick. The solver uses one 60 Hz step above 24 pieces and two 120 Hz steps otherwise.
- Collision is approximate. Chunks use boxes and the system does not generate watertight solids for every triangle cut. Fully skinned meshes, decorative art with no gameplay collider, lift mechanisms, moving bridge leaves, and some bespoke stage systems are outside the generic path. Train pitch is visual. The original city and rail modes retain their own structural damage logic.

## Regression checks

Run node tools/test-moving-fracture.mjs for cabin motion, mesh and ray agreement, material groups, a loop opening, an L-shaped footprint, impact transfer, ramp grades and instance isolation. Also run test-component-fracture, test-grand-central-impact, test-load-path, test-fracture, test-city, test-world-ruin, test-arena, test-arena-events, test-arena-modes, test-grift-passengers and test-rio-mobility from the tools directory using the repository root as the working directory. The larger park sweep uses node --expose-gc tools/test-griftworld.mjs.
