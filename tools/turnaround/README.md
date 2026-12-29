# Drivers from their turnaround sheets

Builds a driver from the drawn front, side and back views in `docs/images/drivers`. Silhouettes and
limb widths are measured on the sheet and the drawing is projected onto the surfaces as paint. Faces, hair, hands and
straps are modelled, because the drawing hides parts of them. Needs Blender 5.3 and nothing else.

```
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- skidrift --save
```

This writes `assets/drivers/skidrift.rfm`, and with `--save` the editable `art/drivers/skidrift.blend`. Build an ALT
with `-- skidrift-alt`. `--out folder` writes somewhere else, and `--blend` puts the .blend there too. After editing the
.blend by hand, export it with `blender -b art/drivers/skidrift.blend -P tools/turnaround/make.py -- --export`.

| File | Job |
| --- | --- |
| `sheet.py` | Reads a sheet: outline, widths, colours |
| `seam.py` | Where one drawing hands over to the next, off cloth that an arm hides |
| `kit.py`, `ink.py` | Surfaces, and pen lines for the paint |
| `actor.py` | Shared anatomy: head, eyes, mouth, hands, bones, swinging hair and cloth |
| `studio.py` | Paint atlas, Blender scene, export |
| `driver.py`, `person.py` | Shared kit: limbs, cloth, straps, hair and heads, measured on a sheet and painted from it |
| `circus.py` | Ruffs, bells, gloves, spikes and cut cloth for the two circus drivers |
| `night.py` | What the Nightmares wear, and their creature parts |
| `cast/NAME.py` | One driver. Numbers are pixels on that driver's sheet |
| `cast/NAME_alt.py` | That driver's ALT, built from its own sheet in `alternate-turnarounds` |

An arm or a prop drawn in front of the coat must not end up painted on it. A recipe cuts it out with
`heal=[(view, outline, colour)]`, and the gap is filled with nearby cloth of that colour. `bare` in a recipe's `PAGE` is
the row below which pale patches are paper seen through torn cloth.

Compare the result with the sheet in the game's own ink at `tools/driver-turnaround.html?id=skidrift` on a local server.

## Sal Bellows

Building `hellblock` or `hellblock-alt` also runs `portrait/bake.py`. The wardrobe is built in `portrait/cut.py`,
`portrait/corner.py` and `portrait/feet.py` using the front, side and rear of
`art/drivers/hellblock-wardrobe.png`. The hand-measured contours in `portrait/sal.py`
fit `art/drivers/hellblock-reference.png`. `portrait/pigment.py` projects both views into the head UVs
and paints fibers over the continuous hair relief. The head holds five relative Blender shapes.
`portrait/groom.py` builds individual teeth on two rigid arches, weighted to the head and jaw.
The eyes and oral cavity use rigged, painted surfaces. The ring throat continues into the torso.
The body atlas and 1024-row portrait strip share one material. The portrait flag selects the atlas
eyes during play.

The alternate uses the same pose and portrait measurements. In `portrait/scowl.py` the mouth corners,
inner brows and cropped hair relief change independently of the five animated shapes. Its costume reference is
`art/drivers/hellblock-alt-wardrobe.png`. The vest, armor and boots come from `portrait/derby.py`,
`portrait/fender.py` and `portrait/pit.py`.

Build in an existing scratch directory first. Only the ring robe has a hood simulation.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- hellblock --out scratch --blend
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- hellblock-alt --out scratch --blend
blender -b scratch/hellblock.blend --python-exit-code 1 -P tools/turnaround/bake_motion.py -- \
  scratch/hellblock.rfm scratch/complete.rfm --hood
```

Install the editable scene and the completed RFM as `art/drivers/hellblock.blend` and
`assets/drivers/hellblock.rfm`. The alternate uses `hellblock-alt.blend` and `hellblock-alt.rfm`
directly. Rebuild the material ranges with `tools/turnaround/surfaces.py`
in Blender. Run `tools/test-faces-browser.cjs` with `FACE_CAPTURE` set to an output directory.
Set `ALT=1` for the derby appearance. For full-body captures use `WARDROBE=1` and
`VIEWS=stance,quarter,profile,back,waist,boot,upper,hood`.
See [the motion notes](../../docs/BLENDER-MOTION.md) for the Blender clip tests.

## Vivi Gnash

Building `sawtooth` or `sawtooth-alt` runs `portrait/bake.py`. `portrait/gnash.py` fits the face and ears to
`art/drivers/sawtooth-reference.png`. The portrait strip holds the head paint and the eyes.
`portrait/reef.py` models the two rows of teeth, tongue, hoops and rigged fin-shaped hair.
`portrait/rider.py` and `portrait/tread.py` build the leathers, hardware and boots using
`art/drivers/sawtooth-wardrobe.png`. Reef Ripper shares Vivi’s pose and facial contours.
`portrait/reef_face.py` styles the hair, `portrait/reef_costume.py` constructs the coat, and
`portrait/reef_armor.py` adds armor, fins and boots using `art/drivers/sawtooth-alt-wardrobe.png`.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- sawtooth --out scratch --blend
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- sawtooth-alt --out scratch --blend
```

Use an existing scratch directory. Install the editable `.blend` in `art/drivers` and the RFM in
`assets/drivers`. Rebuild the material ranges with `tools/turnaround/surfaces.py` in Blender.
Run `tools/test-faces-browser.cjs` with `DRIVER=sawtooth`, `FACE_CAPTURE` set to an output directory,
`WARDROBE=1` and `VIEWS=angle,Shout,stance` for the review gallery. Set `ALT=1` for Reef Ripper.
Use the default view list to survey all five expressions. Generate both selection portraits with
`tools/sculpt/portraits.cjs` and `DRIVERS=sawtooth` against a local game server.

## Silas Wake and Hank Hitch

The four outfits run `portrait/bake.py` at build time. Each driver shares a head reference and rig
between both outfits. The face references are `art/drivers/pallbearer-reference.png` and
`art/drivers/gallows-reference.png`. The front, profile and rear wardrobe images use each full
appearance ID followed by `-wardrobe.png`.

`portrait/wake_face.py` maps Silas’s facial contours, ears and teeth. `wake_body.py` fits the wrists
and boots, `wake_hair.py` rigs the hair and mourning veil, and `wake_coat.py` builds the long coat.
`wake_requiem.py` adds the alternate’s mitre, coffin frame, gothic shoulder rails and vestments.
Hank’s face is in `portrait/hitch.py`. His hat, working cigarette, upper garments and trousers come
from `hankhat.py`, `hankgear.py` and `hanklegs.py`. `hitchrig.py` and `hitchwork.py` construct his
hardware and fittings. Silas’s veil and coat and Hank’s duster move on weighted swing chains.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- \
  pallbearer pallbearer-alt gallows gallows-alt --out scratch --blend
```

Use an existing scratch directory. Copy the four `.blend` files to `art/drivers` and the matching
RFMs to `assets/drivers`. Rebuild the material ranges from those installed files.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/surfaces.py
```

Run `tools/test-faces-browser.cjs` with `DRIVER=pallbearer` or `DRIVER=gallows` and set `FACE_CAPTURE`
to an output directory. Use `ALT=1` for Black Requiem or Chain Marshal. For review gallery captures,
set `WARDROBE=1` and `VIEWS=angle,Shout,stance`. The default list surveys the five expressions.
Run `tools/test-driver-distance.mjs` to check close and distance geometry and animation coverage.
Generate the selection portraits with `tools/sculpt/portraits.cjs` and `DRIVERS=pallbearer,gallows`
against a local game server.

## Muck Mulligan and Gino Gristle

`portrait/muck_face.py` fits Muck’s head to `art/drivers/guttermaw-reference.png`. Both outfits share one rig and
the wardrobe sheet `art/drivers/guttermaw-costume.png`. `muck_body.py`, `muck_costume.py`, `muck_surface.py` and
`muck_equipment.py` build the workwear and fittings. The cape is weighted to the chest and arms, while one belt rag
and selected wader strips use swing chains.

`portrait/gristle.py` fits the shared face to `art/drivers/greasetrap-reference.png`. `boarfittings.py` builds
the teeth and tusks. `boarhat.py`, `boarcoat.py`, `boarboots.py` and `boarapron.py` build the toque, helmet,
coat, footwear and weighted apron from the two wardrobe references.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- \
  guttermaw guttermaw-alt greasetrap greasetrap-alt --out scratch --blend
```

Install the editable scenes in `art/drivers` and the RFMs in `assets/drivers`. Run `surfaces.py` as above.
Use `DRIVER=guttermaw` or `DRIVER=greasetrap` with `tools/test-faces-browser.cjs`. Set `ALT=1` for Sludge Baron
or Inferno Chef. Set `WARDROBE=1` and `VIEWS=angle,Shout,stance` for the gallery. Generate the selection portraits
with `tools/sculpt/portraits.cjs` and `DRIVERS=guttermaw,greasetrap`.

Run the roster and motion checks with the Blender sculpt preload. The distance check runs directly.

```sh
node --import ./tools/sculpt/preload.mjs tools/test-drivers.mjs
node --import ./tools/sculpt/preload.mjs tools/test-driver-motion.mjs
node tools/test-driver-distance.mjs
```

## Bubba Crypt and Nell Switch

Bubba’s shared head, tusks and lashes are built in `portrait/crypt_face.py` and `portrait/crypt_features.py`.
The `crypt_body.py`, `crypt_costume.py` and `crypt_shoulders.py` builders tailor the rig and armor to both
outfits. Nell’s `switchface.py` and `switchmouth.py` fit the photographed reference and shape the corneas,
jaw and teeth. `switchhair.py` adds the tied hair chains, goggles and visor. The remaining `switch*.py`
modules cover the leathers, boots, coat tails and slot-specific grasps.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- \
  tombhaul tombhaul-alt skidrift skidrift-alt --out scratch --blend
```

Copy the resulting scenes and exports into the same `art/drivers` and `assets/drivers` locations, then
generate material ranges with `surfaces.py`. Set `DRIVER=tombhaul` or `DRIVER=skidrift` and choose `ALT=1`
for Bone Crusher or Redline Phantom. Run `tools/test-faces-browser.cjs` with `WARDROBE=1` and
`VIEWS=angle,Shout,stance` for the studio views. Run `tools/sculpt/portraits.cjs` against a local game
server with `DRIVERS=tombhaul,skidrift` for the menu portraits. Use the skin and distance tests for the
grip sockets, active weights, alternate pivots, expressions and LOD.

The signature items have their own meshes in `src/drivers/crypt-gear.js` and `src/drivers/switch-gear.js`.
Use the in-game armory to compare the six pieces per outfit.

## Major Kite and Leon Lacquer

Kite’s bill, eyes and expression shapes are built in `portrait/kite_head.py`. The crest and body feathers use
`kite_feathers.py`, with fitted layers, scarf, coat and grips in the remaining `kite_*.py` modules.
Leon’s shared head and dentition use `lacquer_face.py` and `lacquer_mouth.py`. The `lacquer_*.py` modules fit
his sculpted hair, tailored suit, sash, arm plates, folded cloth and slot-specific hands. Both characters
use the matching portrait and wardrobe PNGs in `art/drivers`. The signature items use `kite-gear.js` and
`lacquer-gear.js` in `src/drivers`.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- \
  skyreaver skyreaver-alt blacktop blacktop-alt --out scratch --blend
```

Install the scenes and exports as above and regenerate material ranges. Set `DRIVER=skyreaver` or
`DRIVER=blacktop` for the studio, and use `ALT=1` for Storm Kestrel or Midnight Ronin. Bake the menu portraits
with `DRIVERS=skyreaver,blacktop`. The skin and distance tests cover the fitted sockets, shared wrist positions,
expression shapes and reduced triangle ranges. Review the signatures in both armory views.

## Jet Hollow and Ida Barrage

Jet shares a spectral face, wrist pivots and glove fit across Machwraith and Neon Revenant. The scarf, hair
crests and coat panels carry secondary motion. Ida shares her scarred face and stance across Warbringer and
Siege Commander. The `portrait/barra_*.py` modules build her eyes, jaw, teeth, fitted hats and lined coat.
Her hair and coat tails have separate weighted chains. The portrait and wardrobe PNGs live in `art/drivers`.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- \
  machwraith machwraith-alt warbringer warbringer-alt --out scratch --blend
```

Reinstall the scenes and RFMs, then regenerate material ranges as above. Use `DRIVER=machwraith` or
`DRIVER=warbringer`, `WARDROBE=1` and `VIEWS=angle,Shout,stance` with `tools/test-faces-browser.cjs`.
Set `ALT=1` for either alternate. `DRIVERS=machwraith,warbringer` selects both sets of menu portraits.
Run the skin and distance checks for the grip sockets, joint weights, expressions and distance buffers.

Each outfit has six distinct signature pieces in `src/drivers`. The firearm meshes carry local bore centers
for the firing presentation. `tools/test-armory-browser.cjs` checks front and reverse connection and clipping.
[Matched views and export sizes](../../docs/REALISM-DRIVERS.md)

## Gus Grade and Della Delay

The `portrait/grade_*.py` modules fit Gus’s stone anatomy and construction uniforms. Della’s fitted caps,
monocle, brass joints, watch and lined tails use `portrait/delay_*.py`. The two outfits for each driver share
body and grip pivots. The original portrait and wardrobe PNGs are in `art/drivers`.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- \
  earthmover earthmover-alt railreaper railreaper-alt --out scratch --blend
```

Install the scenes and RFMs and regenerate material ranges as above. Set `DRIVER=earthmover` or
`DRIVER=railreaper` with `WARDROBE=1` and `VIEWS=angle,Shout,stance` for studio reviews. Set `ALT=1` for
either alternate. To bake the menu portraits, use `DRIVERS=earthmover,railreaper` with `tools/sculpt/portraits.cjs`.
The skin and distance tests cover fitted wrist sockets, active joints, expressions and render and shadow LOD.
[Matched views and export sizes](../../docs/REALISM-DRIVERS.md)

## RF25

Gzip of `RF25`, a u32 length and JSON (bones with rest positions, parts, `stand` height, weapon `grip` points, swinging
`chains`), then the `face` and `body` parts and one packed WebP. Each part holds positions (u16, 1/20000 m), UVs,
normals, four joints and weights, indices and expression offsets. When a `distance` array is present,
each entry gives a count of additional u16 indices for that part. These buffers follow both parts and
precede the WebP. The animation baker preserves them. `src/drivers/figure.js` reads the stream. Earlier
drivers still load as RF24 from `tools/sculpt`.

## Machines

`forge.py` builds a car and its robot from the same sheet with the kit in `machine.py`; `machines/<id>.py` holds one
machine, part by part, with where each part sits on the car and which bone it rides on as a robot.

    blender -b --factory-startup --python-exit-code 3 -P tools/turnaround/forge.py -- hellblock [--blend]

It writes `assets/machines/<id>.rfm` (shapes, normals, folds and up to eight pages of the sheet's paint) and, with
`--blend`, `art/machines/<id>-forged.blend`. Colours and garage mounts travel in the file. Machines can define their own
stance and mounts in `src/vehicles/forged/<id>.js`. `src/vehicles/forged/index.js` lists all machines and their
alternates. `vintage.py` has the coachwork, wire wheels, paddles and robot tin that the Nightmares' machines share.
Build an alternate with `-- hellblock-alt`, from the same spec and the other half of the sheet.

- Compare with the sheet: `tools/machine-turnaround.html?id=hellblock` (`&kit`, `&fit=armor:spiked`, `&shown`).
- Check it: `node tools/machines/test-forged.mjs`, with names after it to check only those.
- Take the menu pictures again: `node tools/machines/covers.cjs`, with the project on a local server. The drivers' faces
  beside them come from `node tools/sculpt/portraits.cjs`.
