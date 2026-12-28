# Progressive wall failure

This build extends impact openings to ordinary, single-footprint prism buildings in NYC, Rio and regional Elm City. The first penetrating hit converts the solid building collider to a roof and wall panels. Projectile and vehicle tests use the same surviving wall intervals as the renderer. Repeated small hits accumulate in two-metre cells. In the streamed maps, damaged buildings survive tile eviction for the current match.

After a penetrating hit, the game waits 0.36 seconds, then checks each face for continuous edges joining a piece to the ground. Unsupported pieces drop. A building collapses below 26% remaining perimeter contact or on exhaustion of health. The delay and threshold are gameplay tuning, not engineering calculations. Panels depend on their own face. Corners do not transfer loads to neighboring faces. Each piece is a rectangular collision interval with decorative chipped edges. The effect does not simulate arbitrary solid fracture.

The falling panels, dust and small chips are cosmetic. Persistent collision rubble appears on full collapse. Breaching a solid building opens a hollow shell and does not add furnished rooms. Compound collision layouts, authored shop interiors, Rio community homes and special structures keep their existing damage paths. Vegas retains its existing wall behavior.

## Capture

[Rustfang_Progressive_Collapse.mp4](Rustfang_Progressive_Collapse.mp4) shows a Times Square building near game coordinates −106, 165. The browser runs the actual simulation and WebGL renderer using a fixed inspection camera. Damage is applied through world.ruin.hurt in three stages. The initial opening leaves the upper strip in place. Hits to both front piers drop the strip. Damage to three remaining edges leaves 36.66 of 114.66 health before the support check causes collapse.

## Tests

Run node tools/test-load-path.mjs and node tools/test-fracture.mjs. Run node tools/test-map-breaches.mjs once for each argument nyc, rio and elm. The first test uses a controlled building and checks vehicle clearance, projectile collision, partial support loss and final failure. The map test samples 30 buildings per map, validates generated mesh attributes and checks the collision owner index. The NYC and Rio samples also check streaming persistence. See tests.txt for building IDs and additional regressions.
