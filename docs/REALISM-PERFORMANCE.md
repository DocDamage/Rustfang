# Rustfang | Hardware profiles

[Art production and capture conditions](REALISM.md)

## Six-driver hardware profile

Headless Chromium ran on the NVIDIA GeForce RTX 3060 through ANGLE D3D11 with a 1280 × 720 output. Each
condition had 60 warm-up frames and 120 GPU samples. The matched Street Fight replays used the same seed,
fixed cameras and weather within each pair. All six driver torso centers stayed inside each camera's frustum.
Each callback advanced one fixed 60 Hz tick.

| Scene | Quality | Blur setting | GPU median (ms) | GPU p95 (ms) | Samples above 16.67 ms |
| --- | --- | --- | --- | --- | --- |
| Dry | High | Off | 7.455 | 12.706 | 4 |
| Dry | High | On | 9.495 | 17.714 | 8 |
| Dry | Ultra | Off | 7.303 | 12.423 | 4 |
| Dry | Ultra | On | 7.077 | 9.782 | 1 |
| Dry | Low | Off | 4.880 | 6.647 | 3 |
| Dry | Low | On (disabled by Low) | 4.801 | 7.322 | 0 |
| Wet split | High | Off | 10.266 | 17.775 | 10 |
| Wet split | High | On | 10.089 | 17.495 | 9 |
| Wet split | Medium | Off | 6.795 | 8.145 | 4 |
| Wet split | Medium | On | 7.465 | 9.728 | 0 |

CPU p95 ranged from 8.9 to 29.0 ms and callback p95 from 16.8 to 33.2 ms. Load on the shared system
varied between runs, and isolated stalls can raise the maximum. CPU and GPU timings overlap. Callback
cadence measures browser scheduling in headless mode. Display presentation and sustained 60 Hz play
remain unverified. The paired settings submitted the same draw calls and triangles. Where enabled,
blur used six additional textures in one view and twelve in split screen.

Run `node tools/profile-realism-browser.cjs` with `PROFILE_HARDWARE=1`, `PROFILE_SEED=1337`, and the same
`CHROMIUM_PATH` and `THREE_DIR` setup as the browser tests. In Empty yard, High and Ultra used the default
1280 × 720 viewport and scale 1. Medium used scale 1.5 at the same viewport. Low used scale 1.5
with `PROFILE_WIDTH=1600` and `PROFILE_HEIGHT=900`. Choose the tier with `PROFILE_QUALITY`, set the
scale with `PROFILE_RESOLUTION`, and use `PROFILE_SPLIT=1` and `PROFILE_WET=1` for the wet runs.

## Destruction baseline

The pre-fix West Haven Beach run used the same GPU at 1280 × 720 on High with blur disabled. It
sampled 30 intact frames and 30 burst frames, including the impact. The impact spawned 14 active
debris bodies and six rubble entries. Facade depth receded at 58 of 81 sampled points. The impact frame
took 1,157.658 ms on the GPU. This run establishes the cost of the initial impact for the roof
investigation. The six-driver table measures steady gameplay separately.

With `PROFILE_CHECK_ROOFS=1`, the West Haven fixture verified seven lifecycle checks. The collapsed roof
disappeared, its neighbor stayed visible, and the affected roof geometry refreshed. The roof pass reused
the terrain geometry and photo texture and disposed of the old roof geometry once. Nonfatal damage kept
the neighboring roof intact. Reload restored the collapsed building’s roof and colliders. Roof checks
ran outside the timed windows. The intermediate High run measured an 841.130 ms impact GPU sample.

`tools/test-debris-geometry.mjs` verifies surface closure, outward winding, flat unit normals,
deterministic tint-neutral texture data and collider extents across four aspect ratios.

The cold first-use run with the chipped fragments had 14 active shards and six rubble entries. The
fixture skipped ordinary match preparation and warmed up only the intact scene for 45 frames. At
1280 × 720 on High with scale 1 and blur off, the RTX 3060 stage GPU timings were 5.972 ms median and
6.791 ms p95 over 30 intact frames. The 30 burst frames measured 7.850 ms median and 14.473 ms p95.
The 903.287 ms impact was the only GPU sample above the 16.667 ms frame budget. Facade depth receded
along 65 of 81 sampled rays. All seven roof checks passed again outside the timing windows.

Follow-up diagnostics still showed a first-collision stall after ordinary `match.fight()` preparation.
Warming the actual impact draws in advance eliminated new GPU program creation at impact. The stall
persisted, and a second collapse took 24–26 ms on the GPU in two runs, above the 16.667 ms budget.
Splitting GPU queries into smaller batches shifted the apparent source of the stall between draw
groups. The cause remained unresolved in those trials.

In a separate matched facade run on the RTX at 1280 × 720 High, 30 intact and 30 burst frames used seed 1337.
GPU time at impact was 1,277.921 ms with the old facade and 1,300.811 ms with the new one. Both opened 65 of
81 depth probes, spawned 14 moving pieces and six rubble entries, and passed seven roof checks. With the separate
903.287 ms measurement above, these profiles show run-to-run variation. The first-impact stall remains open.

## Matched West Haven impact trials

The same RTX 3060, 1280 × 720 High settings and blur disabled were used for three runs each at
`7776c375` and `cf47ce99`. Each run used 45 warm-up frames, 30 intact frames and 30 burst frames.
The impact landed on tick 81 in every run. Each produced 14 shards and six rubble entries, opened
65 of 81 facade depth probes and passed seven roof checks. The recorded gameplay outcomes matched.

| Impact measure | 7776c375 | cf47ce99 |
| --- | ---: | ---: |
| Median CPU time | 488.2 ms | 134.2 ms |
| Median new GPU programs | 2 | 0 |
| Median GPU time | 1,506.3 ms | 1,283.4 ms |
| GPU range | 1,011–1,864 ms | 844–2,061 ms |

Elm shares one CPU canvas for the damage masks, with the RGBA bytes retained per tile.
Unchanged tenant signs reuse their meshes. Ordinary debris uses one dynamic world-space geometry batch
and the existing shaders, with at most 2,880 triangles for 80 shards. Cut pieces keep their own meshes.

The CPU results show lower submission work at impact. The GPU ranges overlap substantially on the busy
shared machine, so the trials leave the size of any GPU improvement and the cause of the stall unresolved.

## Streamed palms

Palms use bark relief, layered fronds and porous alpha silhouettes. The same wind bends the visible fronds
and their shadows. Three levels submit 80, 240 or 492 triangles per tree template. Distant cells share an
instanced template. Cell-owned geometry is released on streaming, and the resort fruit follows its owner
when the palm falls. The browser test also checks reload, wind repeatability and split-view shadows.
[Matched palm views](realism-review.html#palms)

The matched SwiftShader runs use fixed cameras, fixed wind phase and blur off. The High single views use
960 × 540. The Low Gilded Lake single view uses 512 × 288. Values include all passes for each rendered view.

| View | Before triangles | After triangles | Before calls | After calls |
| --- | ---: | ---: | ---: | ---: |
| Vegas sidewalk | 123,684 | 119,912 | 78 | 78 |
| Neon Strip | 255,098 | 247,504 | 102 | 102 |
| Gilded Grove | 675,110 | 590,620 | 241 | 241 |
| Rio shore | 132,404 | 135,272 | 62 | 62 |
| Orlando verge | 761,358 | 778,024 | 105 | 127 |
| Grift Resort | 1,920,998 | 1,978,850 | 348 | 373 |
| Gilded Grove, wet Ultra split view | 1,718,288 | 1,496,906 | 526 | 529 |
| Gilded Lake, Low single view | 49,393 | 53,753 | 22 | 23 |

Gilded Grove submits fewer triangles. Rio, Orlando and Grift submit more, and Orlando and Grift add draw
calls. Low Gilded Lake uses 8.83% more triangles and one additional draw. These counters leave GPU time,
transparent leaf fill and memory use unmeasured.
