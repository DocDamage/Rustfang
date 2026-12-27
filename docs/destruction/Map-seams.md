# Streamed damage and finite melee volumes

## Geometry and collision

The renderer now indexes persistent collision cuts by world position. It replays intersecting cuts on adjacent batches, signs and interiors when tiles reload. Rebuilt panes and box faces get a 3 mm inset to keep the second pass off the new surface. The NYC child scene applies its translation before clipping. The shared rubble generator closes the bottoms of rock fragments. Station panels and ceilings have back and side faces, platform slabs have undersides, and beam and drum ends have caps.

The map index consumes recorded cuts. It does not invent collision solids for decorative-only objects, and it cannot certify every possible cut sequence. The directed-edge checks detect unpaired seams. They cannot exclude self-intersections, overlapping closed shells or all nonmanifold vertices.

Scripted attacks now use finite sphere, oriented box or capsule contacts. A capsule tests triangle interiors, edges and endpoints. Moves without explicit reach and radius use a strike profile sized for the attack, with a sweep towards the opponent. These are gameplay volumes, not sampled hand-bone trajectories. Damaged meshes use the latest drawn pose with translation compensation. Intact fighters keep their existing gameplay colliders.

## Reproduction

Run from the project root with Node, the map archives, machine files and the local Three.js dependency.

```sh
node tools/test-cut-index.mjs
node tools/test-continuous.mjs
node tools/bench-fragment-sweeps.mjs
node tools/test-armor-round.mjs
node tools/audit-station-seams.mjs --damaged
node tools/audit-machine-cuts.mjs
node tools/audit-fracture-edges.mjs
node tools/audit-arena-cuts.mjs
node --expose-gc --max-old-space-size=5000 tools/test-griftworld.mjs --damage
```

The NYC audit breaks one floor piece per deck or mezzanine and checks surviving batch geometry plus the rubble. It checked 612 batches at 536 stops with 15,823 sign boxes, with zero unmatched edges. The first audit exposed 223 failing batches, including samples with 112 missing edges. The Griftworld damage run removed 126,318 damage owners and exercised four jumps. It does not measure frame rate or validate every mesh.

## Timing

The collision benchmark alternates 60 impacts on a triangulated torus rim with 60 unobstructed passes. On this runner, the median of five measured runs after warm-up was 138.86 ms per 120 sweeps, down from 740.54 ms on ce9728b. Both returned the same hit count. This is a physics microbenchmark.

[Hellblock arena recording](Rustfang_Melee_Volumes.mp4) uses the in-engine scenario in `tools/real-time-fracture.html`. Four directed impacts and two scripted volume probes left zero unmatched edges on four cut meshes. The smaller volume missed and the larger one hit the rim. Chromium used SwiftShader at 682 × 384. Capture preserved every submitted frame timestamp to within 0.5 ms. The renderer missed the 60 FPS target.

| Mode | Frames | Seconds | Average FPS | 95th percentile frame interval |
| --- | ---: | ---: | ---: | ---: |
| Recording | 35 | 10.149 | 3.45 | 637.2 ms |
| Capture disabled | 60 | 10.037 | 5.98 | 829.3 ms |

Earlier runs on the same runner varied substantially. These results do not establish an end-to-end speedup or predict performance on a discrete GPU.

## Connected West Haven

[West Haven Beach recording](Rustfang_West_Haven_Breach.mp4) used the connected world after starting in Empty yard. A scripted impact made three cuts. The building remained standing and both visible fracture meshes passed the edge check. The game simulated 434 ticks and rendered 16 frames in 7.27 seconds (2.20 FPS). The longest interval between frames was 1.71 seconds. The video preserves frame timing within 0.5 ms. Low quality now limits scenery to 235 metres and detailed groups to 105 metres or less. Previous attempts crashed during loading or capture. One successful run does not establish long-session stability.

To reproduce, serve the repository on port 8777 and run the following with Playwright installed. Omit --record for one frame after the impact.

```sh
CAPTURE_DIR=/tmp/west CHROMIUM_PATH=/usr/bin/chromium node tools/test-world-breach.cjs --record
```
