# Driver art pipeline

The [editable collection](../../art/drivers) has a Blender 4.3 file for every original and alternate.
Each is assembled in Blender from joint-local clothing and hair cages, Catmull-Clark surfaces,
custom facial topology, painted vertices and curved detail meshes. The collection is script-authored.
Each scene contains a 32-bone **Driver** armature. Select the armature in the Outliner and
enable overlays to pose it. The game supplies the action timing, hand equipment and secondary motion.

## Animation and deformation

The eleven section origins keep the original geometry in its local coordinates. All sections share
the same armature. Armature modifiers follow subdivision, so the control cage carries editable weights.
The RF24 exporter preserves the strongest four influences and normalizes each vertex to 255.
The engine uses linear blend skinning, distributing torso rotation between spine and chest.
The elbow and knee helpers rotate halfway through each bend. Each weapon follows a wrist socket.

On **face detail**, preview Blink, Look, Focus, Surprise and Shout under Shape Keys.
Look supports negative values. The jaw also rotates when the driver attacks, takes damage or pants.
The controls respond to gameplay and have no dialogue timing. The game evaluates them on the simulation clock.

Two links per side follow the head and belt. The game integrates velocity in world space, applies gravity,
spring return, wind and damping, and constrains the tips against body capsules and angular limits.
Long hair and coattails have a wider range than cropped hair and workwear. Teleports reset the chains.
These are bone-driven dynamics with approximate body collisions. Individual strands and fabric folds
do not collide with each other. The Blender scenes expose the bones for posing. The solver runs in the game.

## Edit an existing model

Open a .blend in Blender 4.3.2. Keep the eleven section empties, armature and bone names intact.
Edit the child meshes in Edit Mode or Sculpt Mode. Keep the Paint point attribute and shared local origins.
The exporter reads evaluated mesh coordinates in local space, so apply object transforms to the mesh
without moving its joint origin. The point colors store display RGB. The Blender preview material applies
gamma correction, while the game converts the exported values to linear RGB before shading.

From the repository root, export one edited file with the following command.

```sh
blender -b art/drivers/skidrift.blend --python-exit-code 1 -P tools/sculpt/build.py -- . assets/drivers --export
```

Use a different output directory for experiments. The exporter writes the scene's driver ID, including
the alternate suffix, into the filename. It expects fewer than 65,536 evaluated vertices per joint.

## Recreate the original Blender scenes

Use Three.js 0.170.0 for Node. Use a clean scratch directory for the JSON files.
The following creates the sculpt from the source recipes and overwrites the named Blender file.
Preserve manual edits first. Replace the driver name with --all to recreate the collection.

```sh
node tools/sculpt/cages.mjs /tmp/rustfang-cages
blender -b -t 4 --factory-startup --python-exit-code 1 -P tools/sculpt/build.py -- /tmp/rustfang-cages assets/drivers skidrift --save
```

The compressed RF24 header stores parent names and rest locations. Skin indices, normalized weights
and sparse facial deltas accompany eleven indexed meshes. Positions use units of 1/20,000
of a game unit, RGB colors and 16-bit indices. Serve .rfm as binary bytes with the gzip payload intact.
The game requests the active drivers before the fight and reuses the meshes across rounds. If a request
fails, the previous procedural driver remains playable. The standalone packaging script embeds the assets
for offline use. The separate published showroom is independent of this branch.

## Check the result

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/sculpt/validate.py
node tools/test-driver-sculpt.mjs
node tools/test-driver-skin.mjs
node --import ./tools/sculpt/preload.mjs tools/test-driver-motion.mjs
node --import ./tools/sculpt/preload.mjs tools/test-drivers.mjs
```

Serve the repository root and set GAME_URL to the server origin. With Playwright and Chromium installed,
set CHROMIUM_PATH to the browser executable and THREE_DIR to the local three package for offline tests.
Run the commands below to refresh the 256 px selection portraits and Street Free Roam captures.

```sh
DRIVER_MATRIX=1 MOTION_MATRIX=1 node tools/test-drivers-browser.cjs
node tools/sculpt/portraits.cjs
DRIVER_MATRIX=1 SCULPT_PHOTOS=docs/images/sculpts node tools/test-drivers-browser.cjs
```

The capture harness uses the active match scene, waits out the transformation effect and renders the
same actor with a framing camera. It captures the WebGL canvas without the HTML interface.
Set ONLY to comma-separated fighter IDs for a subset. Omit SCULPT_PHOTOS to test without recording.


The motion matrix exercises each appearance through the match simulation with attack, movement and
jump commands. It checks the active skinned meshes, expression channels, bone movement, cache bounds
and WebGL context. To record one appearance, set CLIP_ID to its file stem and CAPTURE to an existing
directory. Frame JPEGs are sampled every three simulation ticks for 20 fps playback.
