# RF002B turnout coat

The source measurements in `pattern.py` follow RF002B's front and profile study at 0.206 cm per pixel. The ease lists add centimetres around each cross section. PyGarment drafts four body panels and two pieces for each sleeve. It pairs the side, back and sleeve edges and checks the lengths.

Blender reads the resulting panel widths and heights from `art/pedestrians/RF002B/pattern/turnout.json`. It wraps them around the measured sections and adds folds, collar, hardware, pockets and reflective tape. Shoulder and armhole attachment is handled in Blender. The pattern is a partial block for the digital costume. It has no seam allowances or Warp simulation. In the game, joint weights deform the garment.

## Rebuild from the project root

The saved JSON suffices for Blender. To change the pattern, first set up the fork once in PowerShell with Python 3.10 and uv.

```powershell
git clone https://github.com/DocDamage/GarmentCode.git vendor/GarmentCode
git -C vendor/GarmentCode checkout 3b3c23cff7fb541238da3bfa3dbe8263ab8a97eb
uv venv --python 3.10 vendor/garment-venv
uv pip install --python vendor/garment-venv/Scripts/python.exe "numpy<2" scipy pyyaml matplotlib svgpathtools svgwrite cairosvg psutil
```

Regenerate and export with Blender 5.3 on PATH. The export replaces the local and installed RF002B files.

```powershell
vendor/garment-venv/Scripts/python.exe tools/sculpted/rf002b/pattern.py
blender -b --factory-startup --python-exit-code 1 -P tools/sculpted/rf002b/build.py
blender -b --factory-startup art/pedestrians/RF002B/realism/RF002B.blend --python-exit-code 1 -P tools/sculpted/rf002b/export.py
node tools/sculpted/rf117/street.cjs --id=rf002b --still
node tools/sculpted/rf117/street.cjs --id=rf002b --loop
node tools/sculpted/rf117/street.cjs --id=rf002b --run
node tools/sculpted/rf001b/compare.cjs RF002B
```
