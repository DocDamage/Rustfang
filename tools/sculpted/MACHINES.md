# Vehicle and robot sculpts

Open [the machine gallery](review/machines.html) for the vehicle, robot, head, comparison and transformation views.
Each figure links to an editable Blender 5.3 scene. The garage and gameplay use the higher-detail meshes by default.
Use `?sculpt=0` for the original roster. The files in `assets/machines` remain the source for the regular meshes.

Each RFM contains both forms. Ranger shares Scent Trail's chassis and Bramble shares Honey Run's, including their
alternates. The roster therefore has 74 files for 78 looks. The gallery groups them by chassis.

## Build and inspect

From the project root in PowerShell, with Blender 5.3, Node, local Three.js and Chrome or Edge available, run

```powershell
$ids = @('whistlestop', 'whistlestop-alt')
node tools/sculpted/sculpt.mjs build @ids
$blender = 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe'
$env:BLENDER_USER_RESOURCES = (New-Item -ItemType Directory -Force "$env:TEMP/rustfang-machine-$PID").FullName
& $blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/machine_scene.py -- @ids
& $blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/check_machine_scenes.py -- @ids
node tools/sculpted/machine_gallery.mjs
```

For the full roster, use `$ids = (Get-ChildItem assets/machines/*.rfm).BaseName`. The five custom Clay recipes
take longer. Run `node tools/sculpted/sculpt.mjs photo @ids` to refresh just the game comparisons. With
`SCULPT_SKIP_PHOTOS=1`, building and photography are separate. The gallery expects current photos for all
installed machines. Blender displays use linked meshes in two poses and embedded maps. Save your own edits
separately before rebuilding. These scenes do not include animation tracks or separately equipped garage gear.

## Surfaces and poses

- `machine.py` rebuilds the original named panels, curved profiles, wheels and bevels and casts rays for occlusion.
  Recipes under `machines/` handle Blacktop, Earthmover, Machwraith, Skyreaver and Warbringer using Clay.
- For other machines, `machine_trim.py` fits metalwork to panel faces. `enamel.py` uses each recipe's sheet
  projections for the colour and relief maps. Hellblock keeps its dedicated flame projection.
- `src/vehicles/helmet-clearance.js` adjusts robot endpoints on load for both mesh sets. It leaves vehicle
  endpoints untouched. Recreate photos and Blender scenes after changing these offsets.
- `node tools/sculpted/head_clearance.mjs --sculpt --check` compares the projected head with the entire robot.
  Columns are front and two oblique views in relaxed and guard stances. Each value gives the percentage obscured
  and the main obstructing parts. The check flags more than 15% front or 20% oblique overlap at rest. Fists
  can intentionally cover the face while guarding. Omit `--sculpt` to inspect the regular meshes.
- `node tools/machines/test-forged.mjs --sculpt` checks the detailed models through poses, damage and garage fits.
  Run without the option for the original set. `node tools/sculpted/sculpt.mjs check` checks the part bounds
  and budgets along with the project's standard tests.

## Inspect panel motion in Blender

Open [Sawtooth](review/transformations/sawtooth.blend) or
[Whistlestop](review/transformations/whistlestop.blend). Frames 1–31 sample
the game's panel paths at equal increments from vehicle to relaxed robot.
The one-second timeline is for inspection. Actual combat timing and poses vary.
Each object retains its game bone label and panel index. Generate another
machine from the project root with the Blender executable defined above.

```powershell
& $blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P tools/sculpted/machine_motion.py -- sawtooth whistlestop
```

The script compares every keyed object matrix against Rustfang before saving.
Use 3D Onion Skinning to examine adjacent panel positions. Try Transformer
Assembly Pro on a duplicate collection for sequencing ideas. Keep the sampled
motion for comparison. AnimCopy can transfer easing and Animation Layers can
help with pose adjustments. Auto-Rig Pro and Quick Rig are most relevant for
a humanoid control rig. Preserve rigid panels and the two-hand grip. Reserve
weight tools and cages for flexible cables, hoses and seals. Animation edits
to review scenes do not feed back into the game's procedural panel paths.

### Where the installed Blender 5.3 tools fit

| Task | Tools | Use in this project |
| --- | --- | --- |
| Panel choreography | Transformer Assembly Pro, 3D Onion Skinning | Inspect adjoining frames around the helmet, wrists and wheel wells. Trial assembly effects on duplicates, keeping original frame 1 and 31 placements. |
| Timing and fixes | AnimCopy, Animation Layers, AnimToolBox | Reuse easing on paired panels and isolate small changes to holds and overshoot. Avoid copying absolute transforms between mirrored pivots. |
| Character-like motion | Auto-Rig Pro, Quick Rig, RealMotion Pro, Proxy Picker | Build a control rig for a humanoid performance or transfer a donor action to it. Retain individual rigid part pivots. Proxy Picker depends on the matching control rig. |
| Size and flexible connections | Real Scale, Handy Weight Edit, Master Shape Keys | Check a known handle dimension and paint flexible joints. Shape keys can correct a folding boot or seal in a render. The machine format consumes rigid transforms. |
| Loose parts | Simplicage Pro, JiggleGen, Goo Physics | Prototype movement on flexible hoses, straps and antenna tips. Bake or implement a corresponding motion before expecting game playback. |
| Effects and scenery | Pro Particles, RealOcean, WaterShader, Global Hair | Render sparks, smoke, water or a custom fringe in Blender. These have no role in solving robot joint or weapon placement. |

This is a workflow assessment from the local installs. The motion review tool
runs with factory settings and needs no add-ons enabled.
