# Blender motion in Rustfang

The game can replay a short Blender deformation on a moving skinned driver. Hellblock's jacket
uses the first clip. A stagger triggers six samples at 15 Hz. The browser interpolates between
them and the neutral endpoints before skinning. Hair and loose clothing on existing chains keep
their separate, continuously simulated motion. The clip is visual only and never controls a hit.

## Reproduce the jacket

Run from the project root with Blender on the path. The example constructs a temporary 13 by 9
cloth cage, pins its collar and shoulder edges, binds the seven hood meshes with Surface Deform,
and simulates an acceleration pulse. The source Blender file is opened without executing scripts
and is never saved. Write a separate file so the original is available for comparison.

~~~sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 art/drivers/hellblock.blend --python tools/turnaround/bake_motion.py -- assets/drivers/hellblock.rfm hellblock-preview.rfm --hood
~~~

Rebaking replaces the old impact samples in the output. Compare the result with the checked-in
model before replacing anything. The Blender 5.3 test produced identical bytes on the second bake.
The tailored hood moves up to 18.8 mm. The six keys add 42,915 compressed bytes to this driver.

## Use an authored bake

1. Start with the matching RF25 driver. Keep the rest mesh, driver name, vertex order, object
   names, neutral first frame, and bind-space transforms consistent with the game export.
2. Tag each affected mesh with a string custom property named `rf_motion` and value `impact`.
   Each must already belong to the `body` section. A helper cage stays outside that section.
3. Cache the deformation in Blender. For a cage, soft body or spring setup the evaluated mesh
   must move in the rest pose with the Driver armature set to REST. Keep the original vertex count
   and ordering. A posed armature motion needs retargeting or conversion to rest-relative deltas.
   Avoid baking the same motion into both a runtime hair chain and the cloth clip.
4. Run the example with the appropriate source paths, omit `--hood`, and choose `--start`,
   `--stride` and `--samples`. Defaults are frame 1, every second frame, and six samples.
   Up to eight samples are supported. Include a return toward neutral to avoid snapping.
5. Review the exported figure in motion. The baker checks the rest coordinates and triangle
   ranges and rejects displacement over 25 cm. Run `node tools/test-driver-skin.mjs` to check
   the cast and `node tools/test-driver-cloth.mjs` to check Hellblock's clip playback.

## What transfers

- A Blender cage or soft-body tool such as Simplicage Pro or StudioGoo can supply baked,
  stable-topology displacements if its cache evaluates under the conditions above.
- JiggleGen motion on pose bones needs conversion to deforming geometry or the runtime spring
  chains. The baker does not read arbitrary constraint graphs.
- Auto-Rig Pro controls need a mapping to the game's deform skeleton. The RF25 exporter reads
  the Driver armature and the four strongest bone weights. It skips unrelated pin and mask groups.
- Handy Weight Edit changes can transfer through the deform groups on the exported mesh.
  Regenerate surface ranges with `tools/turnaround/surfaces.py` after changing triangle order.

Only native Blender cloth and Surface Deform were tested here. None of the commercial add-ons
runs inside Rustfang. The current route covers displacement, not remeshing, per-frame normals,
live contact with other fighters or arbitrary animation tracks. Profile GPU morph memory before
shipping clips across the full cast. The compressed file size understates the expanded cost.
