# Driver art pipeline

The [editable collection](../../art/drivers) has a Blender 4.3 file for every original and alternate.
Each is assembled in Blender from joint-local clothing and hair cages, Catmull-Clark surfaces,
custom facial topology, painted vertices and curved detail meshes. The collection is script-authored.
It uses rigid joint parenting. The game supplies the animation tracks, loadouts and weapon attachments.
The files do not contain a deformation armature or facial animation controls.

## Edit an existing model

Open a .blend in Blender 4.3.2. The eleven empties are the animation pivots. Keep their names and locations.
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

The compressed RF23 format stores eleven indexed triangle meshes with positions in units of 1/20,000
of a game unit, RGB colors and 16-bit indices. Serve .rfm as binary bytes with the gzip payload intact.
The game requests the active drivers before the fight and reuses the meshes across rounds. If a request
fails, the previous procedural driver remains playable. The standalone packaging script embeds the assets
for offline use. The separate published showroom is independent of this branch.

## Check the result

```sh
node tools/test-driver-sculpt.mjs
node --import ./tools/sculpt/preload.mjs tools/test-driver-motion.mjs
node --import ./tools/sculpt/preload.mjs tools/test-drivers.mjs
```

Serve the repository root and set GAME_URL to the server origin. With Playwright and Chromium installed,
set CHROMIUM_PATH to the browser executable and THREE_DIR to the local three package for offline tests.
Run the commands below to refresh the 256 px selection portraits and Street Free Roam captures.

```sh
node tools/sculpt/portraits.cjs
DRIVER_MATRIX=1 SCULPT_PHOTOS=docs/images/sculpts node tools/test-drivers-browser.cjs
```

The capture harness uses the active match scene, waits out the transformation effect and renders the
same actor with a framing camera. It captures the WebGL canvas without the HTML interface.
Set ONLY to comma-separated fighter IDs for a subset. Omit SCULPT_PHOTOS to test without recording.
