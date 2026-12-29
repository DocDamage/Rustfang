# Sculpted drivers in Blender 5.3

Open `review/drivers.html` locally after rendering to compare both outfits. Search for a driver, machine or reference mesh. Toggle **Faces only** to reveal full bodies. Each caption links to the source turnaround and the editable Blender scene when available.

Sculpted drivers are the default. Append `?sculpt=0` to compare the original roster. From the project server you can also open `tools/driver-turnaround.html?id=skidrift`. Add `&alt` for the second outfit and `&close` for the face.

## Build and review

From the project root in PowerShell, use an isolated Blender resource directory to keep the batch separate from your personal add-ons.

```powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
$env:BLENDER_USER_RESOURCES = (New-Item -ItemType Directory -Force "$env:TEMP/rustfang-drivers-$PID").FullName
$ids = @('skidrift', 'skidrift-alt')
& $blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/drivers.py -- @ids
node tools/check-sculpted-drivers.mjs @ids
& $blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/driver_review.py -- @ids
& $blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/driver_scene.py -- @ids
& $blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/check_scenes.py -- @ids
```

For a complete rebuild set `$ids = (Get-ChildItem assets/drivers/*.rfm).BaseName`. Pass `@($ids | Where-Object { $_ -ne 'hellblock' })` to drivers.py only. The original Hellblock has a separate hand sculpt in `hellblock.py`. His alternate uses the batch builder.

- `drivers.py` writes `assets/sculpted/ID.rfs` or accepts `--out DIRECTORY` to stage a build. Use matching RF25 and Blender sources from the [turnaround builder](../turnaround/README.md).
- `driver_review.py` renders the exported meshes and both maps with Cycles. Lighting approximates the game. After rendering all outfits, run `node tools/sculpted/driver_gallery.mjs`.
- `driver_scene.py` unpacks the game mesh, weights, facial shape keys and both textures into `review/blend/ID.blend`. It reconstructs bone tails from runtime pivots. These are editable snapshots. Save edits separately before regenerating. Changes to the snapshots do not flow into the game automatically.
- `node tools/check-sculpted-drivers.mjs` checks roster coverage, rig, geometry, weights, facial movement, image headers and poses. Run `node tools/test-sculpted.mjs`, `node tools/test-drivers.mjs` and `node tools/test-driver-motion.mjs` for the wider checks.

## Fitting

After the library fit, `face_detail.py` applies individual edits from `faces_a.py` through `faces_d.py`. These use named UV regions from the original Blender model. The stored `faceSculpt` measurements describe the additional edits in vertices and metres. The editable scenes open with all facial expressions at zero. The Whistlestop scenes and previews use the arm poses in `driver_scene.py` to show the silhouettes from the sheets. Gameplay still drives those bones through the animation system.

The two cast tables choose [head](../../art/heads/README.md), [creature](../../art/heads/CREATURES.md) and [body](../../art/bodies/README.md) references. The builder projects the brow, cheeks, nose and jaw onto the original animated surface, using the eye line and chin to register the reference. Face paint and accessories follow the fitted surface. Human and creature profiles are starting points for the stylized shapes. For example, Skyreaver uses a bird profile under the original kestrel beak, and Undertow uses a squid profile under the anglerfish features.

The body fitter slices the evaluated library geometry at 25 levels each for the trunk, arm and leg. It blends those profiles into the dressed mesh along each existing joint chain. This retains the driver's stature, stance, hand grips, unusual limb counts and base topology. The paint pass protects face details and turns short pen strokes into relief. Blender ray casts supply the ambient occlusion map.

The library sources stay out of the game. Each RFS1 contains the final fitted geometry, original facial deltas and skin data, material finish, colour and relief maps. Generated previews and unpacked scenes live in the ignored `review/` folder.

## Articulated driver review

Open [Sawtooth](review/articulated/sawtooth.blend) or another file under
`review/articulated`. Select Driver and vary the custom properties Grasp 0
and Grasp 1 between 0 (open) and 1 (hold). The Handle fit shape key preserves
the original bind coordinates underneath. The generated body uses the game's
four-influence weights. Shoulder, forearm, thigh and ankle helpers are available
for posing. Rustfang drives the helpers from arm and leg rotations at runtime.
The editable scenes mirror the generated rig. Blender edits to these copies
are local until incorporated in the source rig or exported separately.

To regenerate the review copies after preparing the ordinary driver scenes,
use the same keys for each command, or omit the keys to rebuild all.

```powershell
node tools/sculpted/rig-data.mjs sawtooth
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P tools/sculpted/articulated.py -- sawtooth
```

See [physics authoring](physics/README.md) for secondary motion and the showroom.

## Visual and motion regression checks

Open [the local review gallery](review/detail/index.html). The comparison uses
two game captures from the same 900 × 640 view. The original Medium drawing
buffer measured 600 × 426. The revised Medium buffer measured 900 × 640.
All 78 drivers use 2048 × 2048 colour maps. The updated material estimates
curvature on the loaded mesh and adds fine highlights without a larger atlas.

With Playwright on the Node search path and Chrome installed, run from the root.

```powershell
node tools/sculpted/review-drivers.cjs
node tools/sculpted/review-machine-flips.cjs
node tools/sculpted/detail-gallery.mjs
node tools/test-driver-ground.mjs
node tools/test-pedestrian-grips.mjs
```

The first command accepts optional appearance IDs to refresh individual captures.
The gallery also includes any local comparison and pedestrian or machine photos
already in the review folders. The flip test checks the game model and a frame
at each endpoint plus one during each transformation.

With 3D Onion Skinning and Handy Weight Edit installed under Blender 5.3's
user_default extensions on Windows, run the following against review copies.

```powershell
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P tools/sculpted/check_articulation.py
```

The check links the helmet, arms and chest panels to the onion skin generator
in separate files under review/onion. Run the add-on's update in Blender to
populate viewport trails. The weight checks ignore masks and pins and record
vertex counts, invalid sums and excess influences in review/detail/weights.json.
