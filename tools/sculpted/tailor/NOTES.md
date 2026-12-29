# The street cast, modelled from a shared wardrobe

**On hold since Dec 28, 22:35.** The game is moving to realism (`docs/PEDESTRIAN-REALISM.md`). RF117A is the only pilot, sculpted
individually and not from this wardrobe. Do not rebuild, bake or add these people to the game until the owner decides
what happens to them. The Hellblock look described below is the earlier direction.

One function per person in `cast/*.py` (`rf160a()` and so on), written in the short notation of `dress.py`.
Shared pieces: bodies `fit.py`/`frame.py`, faces `faces.py`, hair and hats `tops.py`, clothes `cloth.py`,
accessories `wear.py` and `extras.py`, prints `prints.py`. Drawings: `docs/images/pedestrians/turnarounds/`.

Build and photograph people (never touches the game):

    QUICK=1.6 blender -b --factory-startup -P stage.py -- OUT rf160a rf160b

QUICK=1.6 is a rough look; leave it out for full quality. Use an absolute path for OUT so Blender writes the scene alongside the renders. OUT gets the .npz, .blend and pictures.

## Decided by the owner
- The look is Hellblock's: solid, bright, chunky, softly shaded. Natural proportions, no caricature.
- RF001A (`../patrol`) and RF035B (`../mechanic`) are approved. Do not change them.
- Nobody else goes into the game (`assets/sculpted`, the `people` line of `src/sculpted/switch.js`)
  until the whole cast is modelled; then all at once, with one round of tests.
- Do not copy colours or shapes off the drawings by machine. Pick colours by eye.
- Never overwrite RF330D. Commit or push only when asked. No Git LFS for the drawings.

## State
- The cast is written in number order; the last file in `cast/` shows how far it has got.
- Seen only as rough still pictures. Not checked: skin through cloth in motion, neck against collar, bone weights.
- Beach, pool, gym and stage people are deliberately dressed more fully than drawn.
- The game draws wheelchairs, scooters, crutches, walkers and canes (`src/render/crowd/folk-equipment.js`).
  RF214 to RF218 are modelled standing, without them (`SEATED` in `frame.py`); RF214 and RF215 still need seating when baked.

## Beauty pass
The shared recipes now fit the gaze to the lids, tuck hair under headwear, and add garment stitching,
fold shading, reinforced bags and fitted boots. Existing builds need regeneration to pick up these changes.
The local [comparison gallery](../review/tailor/index.html) is under the ignored review directory.
Use RF008D for the headband and reflective tape, RF018C for the bag and heels, RF109A for tucked
leather trousers, RF117D for toe caps and RF134B and RF157B for boots under straight jeans.
Keep these cases in the motion review when the cast is baked.

## Known faults
Long curls and loose curly updos are smaller than drawn. Long beards are short. Braces are only paint.
