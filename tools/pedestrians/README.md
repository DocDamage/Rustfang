# Pedestrians

The library contains 1,508 pedestrian models from `docs/images/pedestrians/turnarounds`.
The street roster in `src/config/folk.js` uses all 380 roles, most with four people.
The 210 additional roles in `src/config/folk-expansion.js` share existing prop and movement
routines. Two musical acts join each match. There are 84 people in the streets at once
and 12 reserves. Each model is a `.rfp` file in `assets/pedestrians` of about 50 kB, with 1,902 points, 11 bones and a
painted skin taken from its sheet.

The musicians use the same format and are built by `tools/musicians/make.py`. See
[their sheets](../../docs/images/musicians/README.md#in-the-game).

## Build them

Blender's own Python has everything the build needs. Run it from the root of the project:

```
"C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" tools/pedestrians/build.py
"C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" tools/pedestrians/build.py RF001A RF014B
```

The first line builds all turnaround sheets except the custom Blender model RF330D. The second builds only
those named. Sheets that need a hand have an entry in `fixes.py`.

For shared work, pass an explicit list of IDs with a separate output folder. Use the same Blender 5.3 Python
for the builder and the check. For example, from the project root in PowerShell,

```powershell
$python = 'C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe'
& $python tools/pedestrians/build.py RF094D RF104C --jobs 2 --out "$env:TEMP/rustfang-pilot"
& $python tools/pedestrians/check.py "$env:TEMP/rustfang-pilot" RF094D RF104C
```

Keep the Python files in this directory together. `upper_body.py` traces separate surfaces for the head and each
arm from the drawings. `paint.py` samples the front of the face through the cheek and uses the profile around
the ears. When a bag or a long sleeve hides a hand, trace it in `fixes.py` using `hands`, `span` or `arms`.
Check the front, both profiles and a walk before replacing assets. Look for a second eyebrow, clothing on the
cheek, a gap at the shoulder and fingers left on the coat. The file check cannot detect these paint defects.

Use `trace` for the rows where a collar or accessory changes the outline of the face.
Use `bag_side=1` for a satchel on the viewer's right. The default is the viewer's left.
For a loose bag or a mobility aid, `equipment.py` separates the prop from the body and
adds grip information to the RFP header. `src/render/crowd/folk-equipment.js` draws it.
RF171D uses a bent sleeve that stays with the chest. RF214 and RF215 have seated legs.

Run `node tools/test-pedestrian-equipment.mjs` to check sheet coverage, hand attachments,
frame placement and reuse of equipment across frames. To compare shared builder installations,
build RF171D, RF175A, RF200B, RF214A, RF281D, RF320A and RF362A into separate output
directories with Blender 5.3 Python and compare the RFP files with `Get-FileHash`.
Use the current files in this directory together, including `fixes.py`.

## Look at them

Start a web server in the root of the project and open one of these pages:

| Page | Shows |
| --- | --- |
| `tools/pedestrian-turnaround.html?id=rf171d` | Any installed model by ID, including those outside the street roster |
| `tools/pedestrian-turnaround.html?from=0&count=24&cols=4` | People from four sides, to compare with their sheets |
| `tools/pedestrian-moves.html?role=1&count=6` | Six roles at work, frame by frame |
| `tools/pedestrian-moves.html?role=1&count=6&do=day` | Six roles at work and then on their way |
| `tools/pedestrian-moves.html?role=61&count=5&frames=11&do=all` | 55 roles at a glance |
| `tools/pedestrian-moves.html?role=1&count=6&do=walk` | The same on foot. `do=flee` shows them running |
| `tools/pedestrian-moves.html?role=1&count=6&do=own` | The three fighting moves only that role has |
| `tools/pedestrian-moves.html?role=1&do=fight&moves=Jab,Uppercut` | Any moves, by name |

Add `&live` to see them move.

## Change what they do

- `src/config/folk.js` lists the roles, where each one works, for how long, and how fast they walk.
- `src/render/crowd/jobs/` has the work of each role, and the `prop-models-*.js` files beside it what they hold.
- `src/render/crowd/fights/shared.js` has the moves everybody knows, and the `signatures-*.js` files the rest.
- `src/config/brawl.js` decides how often people fight and for how long. `MOB` in the same file is for those who take
  on the machines: how many at once, how close, and how much armor each kind of blow costs.

## Taking on the machines

Roles marked `quiet` stay out of fights. At least one person in every other role is brave,
and three in four of the trades listed in `HARDY`. They go for
a machine that is parked, slow or knocked down, land six blows with the moves they know, cheer, and run. They never
take a machine's last armor. Driving off, a shield, an explosion or a robot's punch gets rid of them.

`node tools/test-pedestrians.mjs` checks the people, and `node tools/test-mob.mjs` their fights with machines.
