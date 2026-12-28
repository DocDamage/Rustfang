# Coastal landmarks and interior impacts

Both clips use the connected game simulation with scripted impacts, Chromium and SwiftShader. The videos preserve the original frame intervals. The venue clip predates the final coastal and arena geometry edits. Neither clip exercises all scripted attacks.

| Scene | Frames | Wall time | Cuts | Changed meshes | Unpaired edges |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Lighthouse Point](Rustfang_Lighthouse_Point.mp4) | 13 | 7.15 s | 6 | 1 | 0 |
| [Berlin Turnpike interior](Rustfang_Interior_Impacts.mp4) | 11 | 7.11 s | 6 | 3 | 0 |

The lighthouse opening reveals the opposite wall. The interior still has large flat fragments near the camera. The frame rate falls far short of 60 FPS. The longest observed interior simulation update took 1.2 seconds, including catch-up. Frame submission, software rendering and capture also contribute to elapsed time. A separate 120-sweep debris microbenchmark went from 184.71 to 137.54 ms median over five runs. That improvement applies to the collision workload alone.

With capture disabled, tools/real-time-fracture.html?capture=0 rendered 58 frames in 10.10 seconds (5.74 FPS) on SwiftShader. Four cuts returned zero open edges. The probe missed through the opening and hit the rim. This is a separate arena workload.

## Coverage

- The browser audit sampled cuts across 38 venues with 62,993 instances. It counted 1,281 changed meshes, 401 final batches and 1,308 fragments with zero unmatched oriented edges or reported WebGL errors. Edge pairing cannot rule out self-intersections or certify every asset.
- Solid tests cover 108 blocks, ramps and beams plus the lighthouse and pavilion at both detail levels. The terrain regression compares road data across 77 tiles and checks shadow removal.
- Breached fighters use recent wrist and foot samples where available. Chain links share their path with rendering. Mounted volumes follow chassis translation and yaw. Intact targets retain ordinary gameplay colliders. Missing or stale poses can still use authored volumes. Full animation coverage remains open.

## Reproduce

Serve the repository on port 8777 with Three 0.170.0, Playwright and Chromium installed. Set CHROMIUM_PATH if needed. Open tools/audit-venue-cuts.html to run the venue audit.

```sh
node tools/test-map-solids.mjs
node tools/test-terrain-reuse.mjs
node tools/test-strike-pose.mjs
node tools/test-continuous.mjs
CAPTURE_DIR=/tmp/lighthouse node tools/test-world-breach.cjs --record --tower
CAPTURE_DIR=/tmp/interior node tools/test-world-breach.cjs --record --venue
```
