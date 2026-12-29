# Realistic pedestrians

The [street cast gallery](../art/pedestrians/street-cast.html) includes the review candidates from RF001B through RF009D. The collector RF117A has a separate [review](../art/pedestrians/RF117A/index.html). These 80 people are in the game by default: the street roles at their jobs, the musicians in the street, in the clubs and on the river stages. Gravel Jack and Mothbyte share the Xfinity Theatre and the Mohegan Sun Arena with the house acts, on every other visit. Everybody else still uses the drawn sheets until their own sculpt is finished. `?sculpt=0` shows the whole crowd without sculpts. RF001A, RF012A and RF012B are in progress and need `?sculpt=ID&folk=ID`. Individual exports and captures are recorded in the [roster](../art/pedestrians/realism-roster.csv).

Open the game with `?folk=rf008a` to fill the street with one person, here the street cleaner. Run `node tools/sculpted/rf117/street.cjs --id=rf008a --still` with Playwright and FFmpeg available. Repeat with `--loop` and `--run` in place of `--still`. Use `node tools/sculpted/rf001b/compare.cjs RF008A` to build the comparison. Run `node tools/sculpted/realism-roster.mjs` after captures to check asset hashes, playback and job props.

The road crew, gardeners, street cleaners and power lineworkers have separate Blender build scripts and GarmentCode pattern drafts. The scripts form the fitted meshes and folds in Blender. GarmentCode supplies panel geometry and seam information. Cloth simulation and full-crowd performance testing are still outstanding.

## What needs to look like her

Use the [turnaround](images/pedestrians/turnarounds/RF117A_Vintage_Collector_F1.png) to establish identity, proportions, styling and posture. Use real anatomy and the way materials behave to interpret depth. The front drawing gives only a few dozen pixels across the face. Review an enlarged, realistic front, three-quarter and profile portrait together before committing to details the artwork leaves open. Record a consistent side for the rose and bag. The last pass used the front view.

1. Start in a clean Blender scene. Sculpt the head from a fresh volume. Compare untextured renders for the jawline, cheek planes, eyelids, nose projection, mouth and chin angle. Check expression in a three-quarter view. Build the swept forelock, temple roll and distinct masses of pinned curls before adding strands. Show the face and hair beside the drawing first.
2. Build the figure in her illustrated stance. Match the shoulder slope, rib cage, waist height, pelvis, calves, ankle bones and foot arch. Fit the bodice over the underlying form so the neckline and cleavage follow its construction. Check the silhouette without color. Give the skirt a gathered waist, weight and folds. Model the pumps around the feet and connect both ends of the strap to the bag.
3. Match front, both profiles and back at a common camera scale and floor line. Keep separate portrait, waist and footwear crops. Do not stretch individual regions in the comparison. Review with the user before authoring another character. Once approved, retopologize for deformation and derive the distant mesh from the same shape.

## Connect to the renderer

People, drivers and machines all use the game's shared linear lighting and HDR postprocessing. The [surface adapter](../src/sculpted/pedestrian-surface.js) requires one RF_FINISH hook. The game capture checks the linked shader for the shared light function, RFS relief sampling and the absence of inkSculpt. See the [same model under both shaders](../art/pedestrians/lighting.png). The rest of the city and assets still come from this checkout.

- Preserve sRGB base color and linear relief data. For an initial compatibility test use relief XY for the existing normal reconstruction, Z for occlusion, finish X for metallic and a calibrated conversion from gloss in Y to roughness. Keep finish Z and W for garment deformation. Do not hard-code a reflection or bake shadows into skin. Compare reference swatches before choosing extra texture channels.
- Give eyes, skin, curls, woven cotton, leather, gold and pearls distinct surface responses. Check highlights as the head turns. Retain joint pivots, finger weights, grips, equipment, cloth and reduced-motion behavior. Share rig conventions and tooling across the cast while sculpting each person's visible form separately.

## Evidence before rollout

Use the same build and camera for a neutral portrait, daylight, overcast, a wet night street and an interior. Capture rest, walk, run, stop, turn and reach. Inspect the eyelids, collar, bag, hem, foot contact and heel clearance. Cross the current 26 m detail boundary in both directions and force a missing detailed asset. Verify the same identity, pose and color persist at distance.

Run the weight audit, grip and pedestrian tests against the pilot. Check shaders and split-screen isolation. Compare frame time, memory, draw calls and texture uploads with the existing crowd on the same hardware and route. A single actor and a software browser capture cannot establish the full-crowd performance budget.

