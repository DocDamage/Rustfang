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

## RF25

Gzip of `RF25`, a u32 length and JSON (bones with rest positions, parts, `stand` height, weapon `grip` points, swinging
`chains`), then the `face` and `body` parts and one 2048 pixel WebP. Each part holds positions (u16, 1/20000 m), UVs, normals,
four joints and weights, indices and expression offsets. `src/drivers/figure.js` reads it. Drivers that have not been
rebuilt still load as RF24 from `tools/sculpt`.

## Machines

`forge.py` builds a car and its robot from the same sheet with the kit in `machine.py`; `machines/<id>.py` holds one
machine, part by part, with where each part sits on the car and which bone it rides on as a robot.

    blender -b --factory-startup --python-exit-code 3 -P tools/turnaround/forge.py -- hellblock [--blend]

It writes `assets/machines/<id>.rfm` (shapes, normals, folds and up to eight pages of the sheet's paint) and, with
`--blend`, `art/machines/<id>-forged.blend`. Colours and garage mounts travel in the file; a machine that needs a stance or
mounts of its own has them in `src/vehicles/forged/<id>.js`. `src/vehicles/forged/index.js` lists all machines and their
alternates. `vintage.py` has the coachwork, wire wheels, paddles and robot tin that the Nightmares' machines share. An alternate is built with `-- hellblock-alt`, from the same spec and the other half of the sheet.

- Compare with the sheet: `tools/machine-turnaround.html?id=hellblock` (`&kit`, `&fit=armor:spiked`, `&shown`).
- Check it: `node tools/machines/test-forged.mjs`, with names after it to check only those.
- Take the menu pictures again: `node tools/machines/covers.cjs`, with the project on a local server. The drivers' faces
  beside them come from `node tools/sculpt/portraits.cjs`.
