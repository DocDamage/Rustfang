"""blender -b --factory-startup --python-exit-code 1 -P tools/turnaround/make.py -- skidrift [--save] [--out folder]"""
import sys, importlib, time
from pathlib import Path
here = Path(__file__).resolve().parent; root = here.parent.parent
sys.path.insert(0, str(here))
import bpy
import studio
from sheet import Sheet, page

args = sys.argv[sys.argv.index('--')+1:]
out = Path(args[args.index('--out')+1]) if '--out' in args else root/'assets/drivers'
if '--export' in args:                       # blender -b art/drivers/skidrift.blend -P make.py -- --export
    studio.export(out/(bpy.context.scene['driver']+'.rfm'))
else:
    skip = {args.index('--out')+1} if '--out' in args else set()
    for name in [a for i, a in enumerate(args) if not a.startswith('--') and i not in skip]:
        t = time.time(); cast = importlib.import_module('cast.'+name.replace('-', '_'))
        folder = root/'docs/images/drivers'; drawn = dict(getattr(cast, 'PAGE', {})); sheet = folder/('alternate-turnarounds' if name.endswith('-alt') else 'turnarounds')/cast.SHEET
        if 'cols' in drawn: sheet, drawn['views'], drawn['split'] = page(folder/'nightmares/Sheets'/cast.SHEET, drawn.pop('cols'), drawn.pop('feet'), cast.GROUND+56, cast.GROUND, under=drawn.pop('under', False))      # two figures on a sheet
        page_ = Sheet(sheet, cast.GROUND, **drawn); page_.weave = 'cols' in getattr(cast, 'PAGE', {}); figure = cast.build(page_)
        studio.scene(name, name, figure.grids, figure.bones, figure.meta, out)
        studio.export(out/(name+'.rfm'))
        if '--save' in args or '--blend' in args:
            folder = out if '--blend' in args else root/'art/drivers'
            bpy.context.preferences.filepaths.save_version = 0
            bpy.ops.wm.save_as_mainfile(filepath=str(folder/(name+'.blend')), compress=True)
        print(name, 'built in %.1fs' % (time.time()-t))
