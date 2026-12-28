# Pedestrians

The 668 people in the city streets, built from the sheets in `docs/images/pedestrians/turnarounds`. They have 170
roles, most of them with four people. 84 are out at once, and each match brings others. Each model is a `.rfp` file in `assets/pedestrians` of about 50 kB, with 1,902 points, 11 bones and a
painted skin taken from its sheet.

The musicians use the same format and are built by `tools/musicians/make.py`. See
[their sheets](../../docs/images/musicians/README.md#in-the-game).

## Build them

Blender's own Python has everything the build needs. Run it from the root of the project:

```
"C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" tools/pedestrians/build.py
"C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" tools/pedestrians/build.py RF001A RF014B
```

The first line builds everybody, in about five minutes. The second builds only those named. Sheets that need a hand
have an entry in `fixes.py`.

## Look at them

Start a web server in the root of the project and open one of these pages:

| Page | Shows |
| --- | --- |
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

At least one of the people in every role is brave, and three in four of the trades listed in `HARDY`. They go for
a machine that is parked, slow or knocked down, land six blows with the moves they know, cheer, and run. They never
take a machine's last armor. Driving off, a shield, an explosion or a robot's punch gets rid of them.

`node tools/test-pedestrians.mjs` checks the people, and `node tools/test-mob.mjs` their fights with machines.
