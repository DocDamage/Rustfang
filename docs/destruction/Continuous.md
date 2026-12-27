# Continuous impacts and scripted melee

Run the following with Node from the repository root.

```sh
node tools/test-continuous.mjs
node tools/test-armor-round.mjs
node tools/test-seals.mjs
node tools/test-moving-fracture.mjs
node tools/test-moving-mechanisms.mjs
node tools/audit-machine-cuts.mjs
node tools/audit-fracture-edges.mjs
node tools/audit-arena-cuts.mjs
```

## What the checks cover

* At 600 m/s, both a box and a triangle shard stay on the approach side of a 2 cm angled wall, hit the torus rim and clear the bore. A 960 m/s game fragment also stops at a wall beyond its initial 6 m collider search.
* At 1,100 m/s, a missile stops on the armor panel or reaches the next fighter through the hole. A second test crosses a fighter and missile in one tick. Intact fighters use capsule entry. Damaged fighters use the last rendered pose with translation compensation and a center ray. The projectile's full swept radius against individual triangles is outside this test.
* Buzzsaw, World Crusher and Wrecking Ball run their actual attack callbacks against an oversized test opening. They do zero damage and retain the hit opportunity until the surviving rim enters reach. Grabs, supers and signature helpers also have miss checks. Attacks without authored volumes fall back to a chest-height trace. This does not verify every animation or every scripted path.
* A cut near the first indexed vertex of each of 45,520 source pieces across 50 compressed machine files, 100 posed driver meshes and 36 generated arena cases left zero unmatched directed edges. Arena cases use minimum, normal and maximum sizes. The separate browser check in `tools/audit-zone-cuts.html` also passed on 15 pad, 9 strip and 9 hoop meshes and both detail levels of the shared training target. These tests invoke the clipper directly and do not establish in-game damage routing for every renderer. These audits do not certify arbitrary cut sequences, all LODs, map assets, self-intersections or manifold topology.
* The sweep uses translation over short angular steps. Collision islands, the 12-split limit, the minimum motion threshold, extreme rotation and simultaneous contacts limit its guarantees. Rigid body sweeps run on debris and its proxies. Other movement solvers retain their own collision logic.

## Recording

Serve the project over HTTP and open `tools/real-time-fracture.html`. Use `?capture=0` for the render-only comparison with gameplay still running. The ten-second test runs Hellblock in the arena, injects four directed impacts, probes the opening and rim using the super attack helper and transforms twice. Simulation catches up at 60 ticks per second. The recording uses elapsed frame timestamps without synthetic frames.

## Combat tuning

The powered car drop now scales impact area with power. Its 1.2 multiplier changes the radius from 5.2 m to about 5.70 m. The ordinary slam is unchanged. Tombhaul's three Crawl strikes each use one third of the ultimate damage budget so three successful contacts cannot deal 102 percent of the budget.

[Rustfang_Continuous_Fracture.mp4](Rustfang_Continuous_Fracture.mp4) was captured in Chromium using SwiftShader, with a 682 × 384 drawing buffer and a CPU match suite running concurrently. Encoding preserved all 45 frame timestamps to within 0.5 ms relative to the first frame. Both runs registered zero hits at the opening and one at the rim, a peak of four physical fragments, and no unmatched edges on the four altered meshes.

| Run | Rendered frames | Wall time | Average FPS | 95th percentile frame interval |
| --- | ---: | ---: | ---: | ---: |
| Recording | 45 | 10.032 s | 4.49 | 485.2 ms |
| Capture disabled | 70 | 10.063 s | 6.96 | 653.5 ms |

The 60 FPS goal remains open. These runs had visible stalls and do not establish hardware GPU performance.

### Isolated repeat after the match suite

[Rustfang_Hellblock_Isolated.mp4](Rustfang_Hellblock_Isolated.mp4) preserves all 52 frames within 0.5 ms of the relative timestamps. Both runs produced four physical fragments, four altered meshes with zero unmatched edges, a clean miss through the opening and one rim hit.

| Run | Rendered frames | Wall time | Average FPS | 95th percentile frame interval |
| --- | ---: | ---: | ---: | ---: |
| Recording | 52 | 10.120 s | 5.14 | 426.9 ms |
| Capture disabled | 81 | 10.056 s | 8.05 | 551.2 ms |

The longer match regression launched during development passed 17 checks including 120 duels and three multi-fighter matches. It started before the final combat tuning and projectile changes. The continuous collision and armor round tests also passed after the Westchester integration.
