"""Builds a machine: blender -b --factory-startup -P forge.py -- hellblock [--out FILE] [--blend] [--draft]"""
import importlib, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent; REPO = HERE.parents[1]; sys.path.insert(0, str(HERE))
import bpy

args = sys.argv[sys.argv.index('--')+1:]; id = args[0]; at = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True)
out = Path(args[args.index('--out')+1]) if '--out' in args else REPO/'assets/machines'/(id+'.rfm'); out.parent.mkdir(parents=True, exist_ok=True)
import machine as kit; kit.Machine.draft = '--draft' in args
machine = importlib.import_module('machines.'+id.replace('-', '_')).build(REPO/'docs/images/vehicles/turnarounds'/next((REPO/'docs/images/vehicles/turnarounds').glob(f'[0-9][0-9]-{id}.webp')).name, out)
if '--blend' in args: machine.blend(REPO/'art/machines'/(id+'-forged.blend'))
print('built in', round(time.time()-at, 1), 's')
