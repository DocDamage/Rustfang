# Animated contacts and interior damage

## Contact coverage

Machine fists and driver wrists supply the two endpoints of a swept capsule between recent renders. Hand-specific moves only test the requested hand. A missed hand sweep cannot be retried down the target's centerline. Explicit move spheres and oriented boxes retain their authored dimensions. Vehicles, chains, plunges, unavailable poses and poses older than 250 ms still use finite gameplay volumes. Intact targets use the original gameplay colliders. This leaves dependence on render timing, especially during stalls. Projectile rays are independent.

Rigid armor skips triangle blocks outside the contact bounds. Mixed-joint triangles and flexible skins use the exact scan. The regression compares 144 accelerated queries with complete scans after rotations and nonuniform scaling.

The isolated benchmark used 78,848 triangles and 80 capsule sweeps with a new pose per query. Median time across five runs after warm-up was 350.08 ms for full scans and 75.07 ms with block rejection. Both returned identical contacts.

## Map damage

The shared sheet builder propagates winding over two-face edges before shelling static surfaces. It leaves ambiguous junctions and contradictory orientation constraints alone. Directed edge cancellation cannot prove manifold topology, correct volume or lack of self-intersections for every possible map asset.

Venue damage now reaches past the backing collider into the counter, stools, bottles and trim. Surviving pieces share a draw per fixture batch. The venue shader supports the second outline attachment and vertex colors after detachment. In the WebGL audit of 13 interiors, the scene contained 22,682 instances. Selected cuts produced 429 changed meshes, 147 final batches and 433 fragments. Both passes reported zero unmatched directed edges and no shader errors. The cuts sample each batch and sign. They do not hit all 22,682 instances.

## In-engine tests

Both clips preserve measured frame timestamps. Chromium used SwiftShader. These are directed gameplay tests. Rendering did not sustain 60 FPS.

[Hellblock armor](Rustfang_Rigid_Armor.mp4) ran four scripted impacts, two transformation commands and two spherical contact probes in the loop arena. The small probe cleared the opening and the large probe caught the rim. The four cut meshes reported no open edges. Capture recorded 26 frames in 10.118 s (2.57 FPS). With capture disabled, 66 frames took 10.184 s (6.48 FPS). The 95th percentile frame interval without capture was 670.5 ms.

[Connected venue recording](Rustfang_Venue_Breach.mp4) starts the connected world via West Haven Beach and moves to the Berlin Turnpike interior. Two impacts left six recorded cuts. All three visible fracture batches passed the directed edge check and WebGL reported no errors. The simulation advanced 461 ticks. Nine frames span 8.185 seconds (about 1.1 FPS). The longest interval was 2.688 seconds. Before combining survivors the same test reported 177 changed meshes and a 2.340 second worst interval. The reduced batch count did not improve measured frame pacing in this pair of runs.

## Regression coverage

The damaged station audit checked 612 batches across 536 stops and 15,823 sign boxes. No edges were left unmatched in the sampled batches.

- Machine assets passed 45,520 directed cuts across 50 files. All 100 posed driver surfaces passed the post-cut edge check. All 50 driver rigs passed variable timestep wrist checks.
- The arena audit passed 36 cuts. The separate zone audit tested two target meshes and 33 pad, strip and hoop meshes.
- The moving mechanism tests covered a raised Washington Bridge leaf, lift and landing gate.
- The connected world damage test covered Elm City, Timberfall and Gilded Apocalypse. Damage registration is separate from visual closure.

## Reproduction

Serve the repository on port 8777 with Three.js 0.170.0 installed locally. Open `tools/audit-venue-cuts.html` and inspect the JSON result. Open `tools/real-time-fracture.html` with and without `?capture=0`. Run the browser capture with Playwright and Chromium installed.

```sh
CAPTURE_DIR=/tmp/venue CHROMIUM_PATH=/usr/bin/chromium node tools/test-world-breach.cjs --venue --record
node tools/test-strike-pose.mjs
node tools/test-driver-skin.mjs
node tools/test-armor-round.mjs
node tools/test-seals.mjs
node tools/bench-armor-volumes.mjs
node tools/audit-machine-cuts.mjs
node tools/audit-fracture-edges.mjs
node tools/audit-station-seams.mjs --damaged
```
