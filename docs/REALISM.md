# Rustfang | Rendering and art production

The target look is grounded, weathered and physically lit at every tier. Exaggeration belongs in character and machine
design. Material scale, light, gravity, weight and contact should agree. The illustrated renderer has been retired.

## Delivery sequence

1. Replace the global lighting and camera pipeline. Work in linear light, preserve bright highlights,
   add filmic tone mapping, contact occlusion, smooth fog and restrained lens effects. Remove drawn
   edges, halftone lighting, paper and posterized impacts. Preserve hit timing, accessibility controls,
   panel framing, damage masks, camera cuts and multiplayer view isolation.
2. Build physically based surface responses for body paint, clear coat, metallic flakes, steel,
   copper, rubber, glass, fabrics, skin, leather, concrete and wet asphalt. Supply base color,
   normal, roughness, metal, occlusion, height and emission data where relevant. Preserve local
   scratches and decals through transformation. Add parallax occlusion to suitable near surfaces.
3. Light the world. Combine image-based lighting, local reflection probes, planar water and
   screen-space reflections with fallback when the source leaves the screen. Add sky occlusion,
   indirect bounce, cascaded sunlight, local headlights, lamp spill and transient blast light.
4. Rebuild the art. Review every driver, alternate, pedestrian, machine, robot, weapon, building
   and prop at human scale. Improve anatomy, eyes, hair, skin deformation, cloth weight, fit,
   moving mechanisms and panel thickness. Replace coarse silhouettes and painted-on construction
   with actual joints, trim and structural geometry. Keep gameplay sockets and collision stable.
5. Terrain and atmosphere. Preserve surveyed streets and elevations. Add ridged multifractal
   rock relief, erosion, road repairs, dirt, vegetation, wind and leaf transmission. Light volumetric
   clouds from the same sun as the ground. Couple cloud shadows, rain, fog and surface moisture.
6. Water. Extend the shared wave spectrum, displacement and shallow fluid grid. Verify interaction
   ripples, spray, whitecaps, wakes, wetness, submersion, refraction, underwater scattering, caustics,
   shoreline foam, suspended sediment, floating debris and drainage as the waterline moves.
7. Destruction. Replace drawn particles with lit, colliding fragments, drifting dust, sparks,
   embers, fire, ray-marched vapor and volumetric smoke. Couple heat distortion and local lighting
   to their sources. Keep structural damage persistent and gameplay deterministic.
8. Cameras and presentation. Use previous transforms for per-object motion vectors including
   moving panels. Reset on cuts and teleports. Tune anamorphic highlights, depth of field and
   exposure around combat visibility. Replace remaining illustrated menus, overlays and story
   presentation consistently with the new world.
9. Scale and verify. Provide low, medium, high, ultra and automatic budgets. Profile CPU, GPU,
   uploads, memory and frame times with destruction, weather and split screen. Use LOD, culling,
   batching and reduced effect resolution before reducing legibility. Evaluate WebGPU only against
   measured needs. Keep a playable browser path.

## Acceptance

Use repeatable cameras for daylight, overcast, dusk, neon streets, interiors, flooded streets, underwater views,
vehicle and robot combat, driver close-ups, the garage, split play, sports, and destruction under load. Review
matched captures at full size and in motion. Check that rendering changes leave simulation outcomes unchanged.
Require clean shaders, no invalid framebuffers, correct depth and color conversion, and no cross-view leaks. Measure
a 60 Hz target on hardware. Software WebGL captures establish correctness and image quality only.

Record the tests run, assets reviewed and remaining gaps. Verify a pass with more than a smoke test or showcase.

## Implementation record

[Compare actual captures and browse all 78 appearances](realism-review.html) ·
[Blender handoff and limits](BLENDER-MOTION.md)

- Scene rendering uses linear lighting, a microfacet specular model, material roughness and metal response, HDR where
  available, a filmic curve, local headlights and explosions. Sun shadows are cascaded. Dynamic probes refresh one
  face at a time. Screen-space reflections, glare, contact darkening and motion blur vary with quality. Motion
  vectors cover machine panels and the live RF25 driver cast. The driver pass uses previous joint transforms and face
  and clothing morph weights. Camera cuts, teleports and actor returns reset the history. The two split views track
  separate histories. Low quality and reduced motion disable the blur.
- Scent Trail and Ranger share the rebuilt buggy cockpit. The rim is centered on the left seat,
  14.2 cm closer to the driver and 4 cm lower than the original. The steering shaft runs down
  toward the dashboard. The wheel turns on a local joint attached to the cockpit while the gauge
  cluster stays fixed. Blue Note and both Baker Street bodies use the same joint with wooden rims.
  The steering ratio is visual. The cockpit poses and changes to the floor leave handling intact.
- On the 78 appearances, the renderer fits 324 rotors to 67 compatible models. Wheel weights,
  valves, rim lips, rubber beads and sidewall stamps use the exported wheel profile. Weather strips
  fit 50 models. On 41 models the wipers sweep in rain and park in reduced motion. Hellblock and its
  alternate have moving intake plates driven by speed, boost and idle blips. These are visual
  approximations. The wipers do not displace individual droplets, and the brake discs follow the
  axle without a heat simulation. The gauges and pedals are static.
- Asphalt and dirt use a generated ridged height field with parallax, normal variation, ruts,
  pooling and contact darkening. This is surface relief. World elevation and roads retain their
  original collision data. Architecture adds runoff, roughness, mortar relief and a separate
  glass and lamp mask. Near broadleaf trees use branching geometry and a wind-driven leaf texture
  with cutout shadows. Distant deciduous crowns and many props still need art passes.
- [Elm City streets](realism-review.html#streets) compares the entry, West Haven impact camera and Wooster views
  at 1152 × 648 on High. Typical homes, shops and workshops get brick, siding, sills and recessed glazing.
  A shared batch adds selective room light, painted interior layers and probe reflections. Low and distant walls
  use flat panes. Decorative doors stay closed. Surveyed walls, portals, landmarks and collision keep their data.
- Timberfall's 13,572 firs, plus the pine stands in Elm City's northern region and Crossroads,
  use three shared meshes. Seeds control crown proportions, bend, color and branch orientation.
  The wind moves the visible sprays and their shadow cutouts together. Both cameras can request
  detail, with separate thresholds for promotion and demotion. Each tree uses 588, 224 or 6
  triangles. Low skips the closest tier. The far mesh uses crossed silhouettes. Transitions can
  still be seen, particularly on Low, and the nearest needles are textured sprays.
- Streamed palms have layered fronds, wind-driven shadow cutouts, and three mesh detail levels. The views
  cover Vegas, Gilded Grove, Rio, Orlando and Grift Resort. [Palm comparisons](realism-review.html#palms)
- The Timberfall ground shader uses the unused blue channel of the streamed tree-shadow map
  for litter accumulation. Warped noise varies moss, bare stone, soil and bark. The same seeded
  noise generator produces five octaves of ridged relief outside Wasteland GP. The course now
  has a steel gantry, spectators, weathered concrete, track fencing and night floodlights.
- The sky marches 7 to 22 samples through a repeating cloud volume. Density, sun attenuation
  and wind feed the main and reflected views. Sampling can still show grain near the horizon.
- All 78 RF25 figures estimate tissue thickness at load time. A dominant-axis intersection
  measures the distance to the opposing skin surface and stores one byte per vertex. A local
  RGB diffusion profile softens the edge of direct light. Light crossing thin skin, leaf blades
  and needles depends on the material and the direction of the sun. This is a real-time
  approximation for the main directional light. It does not solve multiple scattering through
  the volume or recalculate thickness during deformation. Hair and clothing are excluded.
- Cloud density, light attenuation, rain, particle debris, smoke, vapor, sparks, exhaust,
  distortion, short-wave water detail and lens glare run in game. Water tests cover the rendered
  surface and underwater camera as well as the simulation. The controlled arena fixture inserts
  water and one tree. Large-scale flood transitions, debris and drainage need field verification.
- [West Haven Beach](realism-review.html#west-haven) shows the same wet impact with original box debris
  and chipped fragments. Both captures use the roof refresh fix. The SwiftShader fixture used High at
  960 × 540 with blur off and seed 1337. Each pair matches the camera, lighting and simulation tick.
  The settled close-up uses a closer stage camera. Individual rain streaks can vary.
- Each ordinary shard uses 36 triangles and 60 render vertices around 20 corners. Four deterministic
  quarter-turns vary the silhouettes while keeping the collider extents and support planes aligned.
  A 256 × 256 neutral atlas adds dust and aggregate. One dynamic world-space geometry batch holds up to 80
  ordinary shards, or 2,880 triangles. Cut pieces keep separate meshes. The matched captures had 14 active
  shards with the same collisions, trajectories, lifetimes and tints as before.
- The start screen uses a captured game frame. The selection grid uses generated base and alternate
  previews from the playable machines. The gameplay interface has revised typography and spacing.
  Story, garage, alternate game modes and remaining illustrated assets need individual review.
- [Driver portraits and signature equipment](REALISM-DRIVERS.md) covers the 28 rebuilt appearances,
  with links to the matched views, mesh measurements and validation.
- Duel has 12 rebuilt pieces across the arena contestants. The Duel firing effect starts each shot at the
  modeled muzzle and preserves the original target point. The contestants still use their stylized faces and bodies.
  [Duel equipment](realism-review.html#duel) · [Firing comparisons](realism-review.html#duel-fire)

- Drivers raise their firearms on the first firing beat. Short directional flashes, thin tracers, flame plumes
  and local light start at the selected bore. Tracers head toward the existing simulated hit point.
  The flamer’s hot core fades quickly and the burning fuel drifts into rolling billows. A backstop limits the plume.
  A close hit behind the bore has no backward tracer. [Six locked comparisons](realism-review.html#driver-fire)

## Verification

- `tools/test-forest-browser.cjs` loaded 4,853 trees across 56 visible batches on Ultra and 675 across 8 on Low.
  Streaming away released the batches and preserved the shared meshes. Returning restored the count. One strike
  removed one tree and its collision shape on both tiers. In the matched Ultra highway view, revision `a30e576d`
  submitted 1,670,210 triangles in 421 calls. The new scene submitted 1,211,158 in 436 calls. These are renderer
  counters for the whole view. They do not measure frame time or the cost of shading transparent cutouts.
- `tools/test-timber-detail.mjs` checks instance stability, both cameras, the detail thresholds, unchanged buffer
  versions and the original road and roof samples. `tools/test-driver-light.mjs` checks all 78 figures plus a 12 mm
  reference slab. `tools/test-scatter-browser.cjs` compares two heads, a pine and an oak in fixed lighting. The red
  channel changed on all four with the lamp on. Sal’s comparison changed 40,130 red-channel pixels, with a peak
  difference of 44. Switching scattering with the lamp off produced zero red-channel difference in all four views.
- `tools/test-badlands-browser.cjs` covered eight Ultra and three Low views and switching to the
  Colosseum and back. The banked turn submitted 744,140 triangles in 312 calls on Ultra,
  compared with 760,728 in 296 calls in the earlier build. The track collision count was unchanged.

- `tools/machines/test-forged.mjs` loaded all 78 releases and checked garage fits, damage and poses.
  For the five steering revisions it verifies both signs of steering and checks pivot alignment
  through every sampled stage of the fold. `tools/machines/test-finishes.mjs` checks surface tags,
  generated geometry, finite attributes, lamp coordinates and moving hardware. The browser test
  checks wiper parking, full sweep and the intake response in both vehicle and robot form.
- The initial Chromium tests used SwiftShader with local Three r170. The Ultra scene reported HDR,
  three shadow cascades, four active local lights at night, a fifth on explosion and an active reflection probe.
  Camera pan produced machine motion vectors. A cut and reduced-motion mode produced none.
  The second split-screen view left the first view's pixels unchanged.
- `tools/test-driver-vectors-browser.cjs` verified isolated RF25 motion on the RTX 3060. With a fixed
  camera, a limb pose produced 426 motion pixels and a close-up shout produced 253. The stationary
  copy sharing the same atlas stayed still. Camera cuts, near-plane clipping, actor recycling and a
  skipped split view cleared stale motion. The test also covered Low and reduced motion. The machine,
  five Ultra forest and eight Ultra canyon views passed on RTX with no WebGL errors.
- `tools/profile-realism-browser.cjs` profiles a seeded six-driver Street Fight with a fixed camera. It compares the
  same simulation ticks with blur off and on, reporting animation callback spacing, CPU work, and asynchronous GPU
  elapsed time. It also counts submitted draws and triangles and allocated textures.
- `tools/test-attached-flames-browser.cjs` checks lit vehicle and robot burners, clear foot jump and blink frames,
  and a restart without stale heat in both Gino outfits. Exhaust follows the machine’s visibility.
- `tools/test-elm-facades-browser.cjs` checks deterministic meshes, fractional floors, clear thresholds, authored
  geometry, the compact path and material reuse after leaving Elm. Draw and texture counts held in all 18 views.
  High triangle submissions rose 2.11–6.35%. Wooster dusk went from 1,437,831 to 1,507,721 at 246 calls.
  On Low, dense wet fell from 161,276 to 157,968 at 54 calls. Counts include all render passes.
- The low and high weather runs agreed on dry and wet speed, grip, spray counts and rut state.
  West Haven practice removed collision after destruction and rendered subsequent frames without
  invalid geometry. A local engine idle sound was absent from this checkout.
- The menu check covered 1152 × 648, 640 × 360 and 430 × 850 and loaded six separate first-page
  previews. Earlier review checks covered 320, 430 and 1280 pixels. The driver and armory indexes,
  roster filter and comparison slider work by keyboard.
- `tools/test-duel-gear-browser.cjs` passed 24 connected views for the 12 new Duel pieces. It verified eight
  shot effects, plus interrupted shots, point-blank endpoints and the flash setting.
- `node --import ./tools/sculpt/preload.mjs tools/test-driver-bore-layout.mjs` checked 468 grounded firing poses
  and the clearance of the modeled bores. Angle to the unspread aim reached 49.2° before the pose correction
  and stayed under 0.001° after in this pose. Movement and individual pellet spread can change what you see in play.
- `tools/test-driver-shot-lifecycle.mjs` checked socket cycling, hidden rigs, swaps, resets and 142 seeded hits
  across driver and vehicle guns. It also checked the flamer’s backstop, forward drift and repeated triggers.
  `tools/test-driver-muzzle-browser.cjs` checked the origin, plume overlap, split views, contact pose
  and reduced flashes on Medium and Low. The live armor test still cleared holes and hit surviving rims.
- Node checks passed for driver equipment, skeletons, sculpt, motion and cloth, parts, contestants, water, weather,
  stage 10, booth, world tour and Elm City detail. The repository-wide style checker still reports pre-existing
  issues. GPU memory in bytes, full scene coverage and all add-on combinations remain unverified.

## Hardware profiles

The latest matched West Haven trials cut median CPU work at impact from 488.2 ms to 134.2 ms and first-use
programs from two to zero. GPU impact times varied widely and the first-impact stall remains open.
[Six-driver, West Haven and palm measurements](REALISM-PERFORMANCE.md)
