# Concave impact and melee verification

[Live arena capture](Rustfang_Concave_Impact.mp4)

Serve the repository root with Three installed. Open tools/real-time-fracture.html.
The arena runs the game loop, the Hellblock rig, combat handlers, rigid bodies and
effects with four scripted strikes and two transformation commands. Two melee
probes target the same opening. The 0.14 m sphere cleared it and the 0.84 m
sphere hit its edge for six damage. The camera and contacts are scripted.
Final armor was 238. Four meshes retained cuts through both transformations
with zero unmatched directed edges at the last pose.

## Frame measurements

Chromium SwiftShader ran low quality at 682 × 384. No GPU was exposed.

| Run | Wall time | Frames | FPS | Simulation ticks | CPU time in simulation and effects |
|---|---:|---:|---:|---:|---:|
| JPEG readback | 10.028 s | 47 | 4.69 | 593 | 408 ms |
| ?capture=0 | 10.124 s | 88 | 8.69 | 607 | 719 ms |

The simulation runs fixed steps with catch-up. Render work, mesh cutting
and GPU readback fall outside the simulation column. The video preserves
frame timestamps relative to the first image within 0.5 ms. The longest
interval was 757 ms. The 60 FPS rendering target remains unmet.

## Reproducible checks

Run the files below with Node from the project root.

- tools/test-match.mjs passed 17 checks. The 40-duel median rose from
  33 seconds to 89.9 seconds. Cars won 6 of 40 single-form runs and robots
  won 2. Repeated overlap correction and running over stationary litter no
  longer count as incoming debris strikes. Each shard can damage a given
  target once. Match thresholds, weapon damage and fighter health are unchanged.
- tools/test-debris-recess.mjs drops both a box and a triangle collider through
  a torus and onto its rim. Only the rim generates contacts.
- tools/test-armor-round.mjs tests both gun penetration to a second fighter
  and a melee miss followed by a hit on the rim.
- tools/test-seals.mjs checks volume, oriented edge pairing, open panels,
  an open cylinder, annular cuts, sequential oblique cuts and detachment.
- tools/audit-fracture-edges.mjs compares the posed surfaces on 50 driver
  variants before and after a cut at the first indexed vertex. One of 100
  input meshes had fully paired edges. All 100 had paired edges after repair.
  The audit welds posed coordinates to 0.00001 world units.
- Movement passed 26 checks, combat 35 and arena 20.

## Boundaries of this result

Open sheets default to a 0.012 model-unit return lip. Override via
geometry.userData.fractureThickness. Residual edge loops are patched using
existing vertices. Paired edges alone cannot rule out self-intersections,
overlapping layers or non-manifold junctions. The audit covers one cut and
pose per mesh, not all scenery, detail levels, poses or shader displacements.

Matched fragments keep all detached triangles in a spatial tree. Cannon uses
an enclosing box for broad-phase bounds and inertia. Contacts against boxes
and other fragment surfaces use triangle tests, reduced to four contacts.
Overlapping armor layers from a single strike detach together. Collision
response is discrete. Coplanar overlap, complete containment and fast
tunneling are not guaranteed. Unmatched effects retain generic debris.

Melee spheres use the last rendered pose with a translation adjustment.
Attacks with independent scripted damage, headless simulations without a
cast and chassis movement may still use broad hit volumes.
