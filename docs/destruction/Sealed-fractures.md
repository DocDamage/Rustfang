# Posed fracture and armor tests

This supersedes the box-only debris and Grease Trap notes in [the earlier benchmark](Realtime.md).

The clipper collects directed intersections on each plane of an oriented
box, joins contours across UV seams, and triangulates closed rings with
nested holes. Subsequent planes clip those new faces too. The remaining
shell receives the reversed faces. A final pass stitches split edges once
per cut batch.

Removed triangles and paint can bind to recent debris bodies at the
impact. Moving parts detach in world space. Ground support stays under
the movement solver while debris transfers horizontal force and damage.
Airborne marks no longer excavate rubble above the ground.

## Tests

- Run node tools/test-seals.mjs for paired edges and volume on a box,
  cylinder, sphere and annular cut, plus world-space detachment.
- Run node tools/test-fracture-skin.mjs for pose and weight checks on 100
  meshes across 50 driver variants. These checks do not certify watertight
  topology on all of those assets.
- Run node tools/test-armor-round.mjs to fire at intact armor and through an
  opening to a second fighter.
- Moving fracture, component fracture and moving mechanism tests cover
  rotated cabins, angled walls, lifts, bridge leaves and actor impacts.
- Movement passed 26 checks including five Grease Trap bounces followed
  by one grounded slam. Combat passed 35 including napalm. Arena passed 20.

## Limitations

Open chains remain open. Self-intersections, disconnected triangle soups,
shader displacement and zero-thickness art are not guaranteed closed.
Physics uses convex hulls with directional sampling above 48 unique points.
Concavities and separate pieces can share a convex envelope. Unmatched
bodies and flat fragments retain generic debris. The 80-body limit remains.

Damaged armor uses a projectile centerline test on the last drawn pose.
Melee, chassis contacts and headless simulation without a cast retain broad
hit volumes. Pose timing and detail level can affect collision results.

## Match comparison

The full match suite passed 16 of 17 checks. Median duration across 40
duels was 33 seconds, under the 60-second minimum. Revision 1236af0 had
a 14.6-second median and failed both single-form win checks as well.
The updated build passed both with 14 car wins and 15 robot wins out of
40 attempts each. No balance thresholds were changed.

## Final live run

Serve the repository root and open tools/real-time-fracture.html with
Three installed. The loop arena uses the game simulation, Hellblock model,
four scheduled combat contacts and two transformation commands. The camera
and contacts are scripted. Append ?capture=0 to skip JPEG readback.

[Recorded run](Rustfang_Sealed_Fracture.mp4) in Chromium SwiftShader at
682 × 384, low settings. The final run captured 37 frames in 10.073 seconds
(3.67 FPS). The longest interval was 1.171 seconds. Presentation timestamps
differ from the recorded intervals relative to frame one by at most 0.5 ms.
No interpolation. With recording disabled the same scenario submitted
77 frames in 10.183 seconds (7.56 FPS). Both runs ended with four damaged
meshes and reached seven mesh fragments at once. Armor went from 340 to 244.
There was no hardware GPU to test. The 60 FPS render target remains unmet.
