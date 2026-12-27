# Live fracture test

Serve the repository root over HTTP with dependencies installed and open
[the capture page](../../tools/real-time-fracture.html). It loads Hellblock in
the loop arena, warms up for nine frames, then runs for ten seconds. Four
scripted combat hits use the game's damage handler. Transform commands switch
from car to robot and back. The camera follows the fighter. This is a controlled
arena run without AI or normal match UI.

[Recorded run](Rustfang_Real_Time_Fracture.mp4) on Chromium with SwiftShader
at 682 × 384, low settings, yielded 59 frames in 10.002 seconds (5.9 FPS).
The longest interval was 332 ms. JPEG readback is included. The MP4 uses
the 59 original frames with timestamps relative to the first frame, accurate
to 0.5 ms. Inspect window.framesLive for timestamps and JPEG data URLs and
window.result for counters. Simulation ticks use a fixed 60 Hz clock with
catch-up. That rate does not describe rendering throughput. No GPU benchmark
was available. The 16.67 ms target remains open.

Four meshes retained cuts after the second transformation. Armor went from
340 to 244. Detached metal uses rigid boxes with actor contacts enabled once
clear of the source hull. Cuts edit triangles and interpolate skin and morph
channels. Fighter hit volumes remain simplified. The clipper does not build
watertight caps or exact rigid shards from the removed triangles. Vertex buffers
can grow with repeated cuts. Custom shader displacement and unregistered
scenery are outside the coverage of this test.

## Regression checks

Run each with Node from the repository root.

- tools/test-fracture-skin.mjs checks 100 meshes across 50 driver variants,
  joint weights, morphs, a moving opening and index ranges.
- tools/test-moving-fracture.mjs checks rotating cabins, curved surfaces,
  concave walls, instances, ramps and impacts on fighters and traffic.
- tools/test-moving-mechanisms.mjs checks Washington Bridge rotation, Elm City
  lift motion and landing gate damage.
- tools/test-washington.mjs checks two lift cycles and deck collider identity.
  The permanent count excludes streamed Sound prisms that unload on the
  original branch during the test.
- tools/test-moves.mjs has one pre-existing failure. Grease Trap records five
  bounces on both the parent revision and this build.
