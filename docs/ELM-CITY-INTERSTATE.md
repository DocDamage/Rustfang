# I-95 between West Haven and the Port of New Haven

In Practice, enter **I-95 North** west of Campbell Avenue or **I-95 South** east of Woodward.
**Ferry Street Bridge**, **Woodward Avenue** and **Townsend Avenue** start on the connected
[East Shore streets](ELM-EAST-SHORE.md). Every start uses the full Elm City simulation.
The approach to each end is cut off at the extent of this route. The roads beyond the cut are outside the test.

## Route guide

These are the exit numbers used in this map snapshot. [Connecticut's renumbering program](https://portal.ct.gov/exitrenumbering)
can change what is posted in the field. Follow the green gantries in the game.

| Exit | Northbound | Southbound |
| --- | --- | --- |
| 43 | Campbell Avenue | First Avenue and Route 122 |
| 44 | Ella T. Grasso Boulevard and Route 10 | Route 10 and downtown West Haven |
| 46 | Long Wharf Drive and Sargent Drive | Sargent Drive and Long Wharf Drive |
| 47 | Downtown New Haven via Martin Luther King Boulevard | Shared exit with 48 |
| 48 | I-91 toward Hartford | Downtown and I-91 via the shared collector |
| 50 | Woodward Avenue and Lighthouse Point | Entrance from the Woodward area |

There is no southbound off-ramp at 50 in the street data. In the reverse direction enter from
the local road. The skipped numbers do not have extra exits. Some interchanges use connecting
streets between their entrance and exit ramps. See the [northbound road photographs](https://www.aaroads.com/guides/i-095-north-new-haven-ct)
and [in-game gallery](world-tour/README.md#i-95-and-the-east-shore). The signs are custom game graphics.

## Geometry and provenance

The [interstate data](../assets/stages/elm-city/interstate.json.gz) stores a connected graph of
projected points, with horizontal coordinates in metres relative to the game origin in EPSG 6433.
Each three-number tuple is east, south, elevation. The main lines run 8,050.74 m northbound and
8,039.26 m southbound. There are 188 motorway and link ways, including I-91 and downtown connectors.
Of these, 101 are link segments. Several segments can make up a single ramp.

- [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) supplied road lines, exit
  nodes, lane and destination tags and signals. The cross-street extract includes 308 ways with
  119 distinct names. It selects ways with a mapped vertex within 300 m of a network terminal.
  Other neighborhood layers supply additional street continuations. Driveways, private service
  lanes and later traffic changes can be missing.
- [Connecticut Environmental Conditions Online](https://cteco.uconn.edu/ctraster/rest/services/elevation/)
  supplied the 2023 bare-earth model and maximum-surface raster. A robust least-squares fit smooths
  longitudinal grades while sharing endpoints. The Route 34 flyover and the Q Bridge approaches
  have tapered plan corrections based on the visible deck. Elevations, shoulders, lane transitions,
  rail openings, lighting and supports are approximations for gameplay.
- The Pearl Harbor Memorial Bridge uses three pylons on each of two pier lines, an approximately
  157 m main span, eight cables per fan and variable-depth concrete girders. Tower locations follow
  the high returns in the 1 m raster. The [engineering overview](https://aspirebridge.com/magazine/2015Summer/Project-ExtradosedPrestressedConcreteBridges.pdf),
  [bridge case study](https://www.epoxyinterestgroup.org/wp-content/uploads/2024/03/EIG_Case_Study_Pearl-Harbor-Memorial.pdf)
  and [tower photographs](https://www.greenwichtime.com/news/article/New-Pearl-Harbor-Memorial-Bridge-dedicated-3656855.php)
  guided the proportions and cable attachment details.
- Each carriageway has its own graded collision surface. The paths below flyovers remain available
  at street level. Curbs and piers have contact volumes. Cable strands, gantry frames, lamps and
  painted markings are visual detail. The game does not enforce traffic laws or simulate live traffic.

## Rebuild and verification

Use Python 3 with GDAL, SciPy and NumPy. Retain the download cache for reproducible inputs.
Recheck all tagged merges, measured elevations and exit IDs if refreshing from live OSM.

```sh
python3 tools/fetch-elm-interstate.py /tmp/rustfang-i95
python3 tools/build-elm-interstate.py /tmp/rustfang-i95
node tools/test-elm-interstate.mjs
node tools/test-elm-east.mjs
node tools/test-neighborhoods.mjs
```

The interstate test uses the game's 60 Hz movement solver. It drives the 34.84 km network, tests
195 directed transitions and follows the entire main line in each direction at the center and
3.35 m either side. It checks 47 transitions between ramps and local streets at 17 terminals, covers 41 adjacent street
arms over 2.47 km and validates both mesh detail
levels. These are automatic steering tests, not continuous recordings of a human player.
The neighborhood test starts a six-fighter match from each named entry.

Use the game server and open `tools/world-tour-review.html?view=q-north`. Other views include
`q-bridge`, `campbell-exit`, `i95-grasso`, `long-wharf-95`, `mixmaster` and `port-ramp`.
For live Practice use `tools/elm-practice-review.html?view=I-95%20North`.
