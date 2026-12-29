# Long Island Sound corridor

Open Elm City / Crossroads and choose Milford • South Broad Street, Stratford • Main Street, Bridgeport • Downtown, Bridgeport • East Side, Bridgeport • South End, Black Rock • Nash Lane, Fairfield • Reef Road, Westport • Post Road East or Trumbull • Moorland Road. These are entry points in the connected map.

## Westport to the New York line

Pick **Stamford • Broad Street** for a downtown start or **Byram • South Water Street** near the border. The 15 additional entries share Elm City's existing world and each provides six starting positions.

| District | Entries |
| --- | --- |
| Norwalk | East Avenue, Connecticut Avenue, South Norwalk • Washington Street, Rowayton • Rowayton Avenue |
| Darien | Post Road, Tokeneke Road |
| New Canaan | Elm Street |
| Stamford | Broad Street, Atlantic Street, Harbor Point, Glenbrook Road |
| Greenwich | Old Greenwich • Sound Beach Avenue, Greenwich Avenue, West Putnam Avenue, Byram • South Water Street |

The western addition covers both I-95 carriageways, the Merritt Parkway, the Norwalk US 7 expressway, US 1 and local roads. Follow southbound I-95 past Westport for another 28.5 km to the Byram River crossing and continue into Port Chester. The Merritt becomes the Hutchinson River Parkway at Rye Brook. Both routes connect to the [Westchester and NYC map](WESTCHESTER.md) in the same match. The isolated Connecticut test fixture retains the original closures.

The western atlas reuses five existing terrain tiles and adds 24 more. Its 8,256 street paths include about 2,148 km of linework. The database contains 219 local bridge paths, 151 CTDOT ramp and transfer records (95 additional and 56 previously indexed), 103,345 streamed building rings and 61,787 candidate trees. Of the buildings, 13,759 have fitted roof profiles and 201 use a fallback height. The remaining roofs use simplified flat tops. Facades, tree placement, signs and heights are approximations. The expansion does not include detailed building interiors.

The two atlases share 28 distinct street endpoints near Westport. I-95 traffic follows the entire Stratford to Greenwich alignment across town lines. The generator adjusts ramps to meet the main carriageway, separates the Rampart Road and East Avenue overpasses from I-95 and removes a duplicate solid footprint at Taylor Avenue. Destruction uses the existing streamed building, deck, tree and ground systems.

## Original coverage and accuracy

The six-town survey uses Connecticut State Plane metres (EPSG 6433). World X equals easting minus 291000 and Z equals 205200 minus northing. Distances use a 1:1 horizontal scale. The map uses simplified geometry and rendered facades. It does not reproduce surveyed engineering grades, every shop, interior or traffic control.

* The CTDOT extract includes I-95, CT 15, 8, 25 and 796. The shared 8/25 alignment uses a single carriageway model per direction. [Ramp inventory](SOUND_RAMPS.csv) includes the original 225 non-mainline records by object ID and endpoints. 87 matched the previous index and 138 did not. Some previously had approach paint. Route records and exit numbers are different counts.
* Lane and shoulder profiles come from CTDOT where available. Other widths use defaults. Deck heights use filtered 2023 surface samples, grade limits and a 90 m blend at coincident endpoints. Overlapping elevated legacy bridges retain their own sections. A matched endpoint does not guarantee a smooth merge at speed. On loading, [merges.js](../src/stages/crossroads/merges.js) brings both ends of every ramp to the surface it meets, on the carriageway, another ramp or the street. Bridge fill stops at the edge of highway lanes and a street with a CTDOT deck gets no second bridge.
* 9,328 local street paths use OSM centerlines. Unnamed service roads are excluded. 134,056 footprint rings use streamed colliders, simplified shells and height estimates from surface and ground samples. 255 use fallback heights. Small polygons, courtyard holes and fine roof details can be lost. Tree candidates along the corridor use imagery and surface heights.
* Buildings, trees and elevated spans participate in the damage system. Ordinary streets use deformable terrain. Blast depressions affect both drawing and collision. A broken at-grade slab can expose solid ground. Signs attached to spans disappear with their host. Individual lane markings and imagery have no independent fracture simulation.

## Sources and regeneration

Street, water and sign data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The OSM-derived database is available under that license in assets/stages/elm-city/sound and its west subdirectory with extraction scripts in tools/sound-coast. Retain attribution in distributions. Other inputs are [CT ECO 2023 imagery, terrain and surface heights](https://cteco.uconn.edu/), [Connecticut building footprints](https://www.arcgis.com/home/item.html?id=9b1f400d896845b482463be3b4530f10), CTDOT State Routes and Local Roads and Roadway Classification and Characteristic Data layers 21 and 25, and Census TIGER 2024 town boundaries. See fetch.py and inventory.py for exact service queries.

The game loads the checked-in atlas without Python. To regenerate from a clean repository root, use a separate empty cache and allow several GB for rasters. Inspect any FAIL messages before continuing. Live snapshots can change. Compare the generated audit against the CSV before replacing the atlas.

```bash
set -e
R="$PWD"
T="$R/tools/sound-coast"
D="$R/assets/stages/elm-city/sound"
cd "$(mktemp -d)"
python3 -m venv venv
source venv/bin/activate
python -m pip install numpy scipy pillow tifffile pyproj osmium pyshp 'shapely>=2' rasterio affine
curl -fL https://download.geofabrik.de/north-america/us/connecticut-latest.osm.pbf -o state.pbf
curl -fL https://www2.census.gov/geo/tiger/TIGER2024/COUSUB/tl_2024_09_cousub.zip -o towns.zip
python "$T/fetch.py"
python "$T/fill.py"
python "$T/inventory.py"
python "$T/roads.py" state.pbf
python "$T/pack.py" "$D" terrain
python "$T/pack.py" "$D" buildings
python "$T/streets.py" "$D"
python "$T/freeway.py" "$D" "$R/src/stages/crossroads/connections.js"
python "$T/freeway.py" "$D" "$R/src/stages/crossroads/connections.js" --legacy
python "$T/merge_grades.py" "$D"
python "$T/canopy.py" "$D"
cd "$R"
```

To build the western addition, repeat the commands above from the repository root in a **fresh cache**, with `export SOUND_WEST=1` and `D="$R/assets/stages/elm-city/sound/west"` before fetching. Keep the two caches separate because the inventory filenames overlap. Run the merge step once after both freeway passes. Unset SOUND_WEST before rebuilding the original area. The CSV contains the original 225 and western 151 records in that order.

## Verification

Run from the repository root with Node 22 or later.

```bash
node tools/test-sound-atlas.mjs
node --max-old-space-size=4000 tools/test-sound-coast.mjs
node --max-old-space-size=4000 tools/test-elm-continuations.mjs
node --max-old-space-size=4000 tools/test-sound-traverse.mjs
node --max-old-space-size=4000 tools/test-elm-inland.mjs
```

The atlas check verifies terrain seams, street endpoints and the building index. The coast check loads the integrated world, accelerates from district starts, checks both ramp endpoints, runs 32 ticks from each ramp midpoint with traffic disabled, damages decks and buildings, checks persistence and verifies crater depth and road joins. This is a smoke test. It does not drive every ramp end to end. The continuations test exercises prior bridge extensions and seams. The inland test covers towns and routes north of New Haven.

For [game captures](images/sound-coast), serve the checkout with python3 -m http.server 8777 --bind 127.0.0.1 and run node tools/test-sound-coast-browser.cjs in another terminal with Playwright, Chromium and three@0.170.0 installed. Set CHROMIUM_PATH and THREE_DIR if needed. The harness advances the car 40 ticks on northbound I-95 in each of four towns and saves two views per location. Audio is disabled for the run.

Set `SOUND_WEST=1` when running the browser harness to capture ten western locations. It defaults to Low graphics. Set `COAST_QUALITY=medium` to exercise the shadow pass. The seam test crosses 20 town boundaries in the two directions combined. The traversal test prescribes 30 m/s along each I-95 centreline using the game’s vehicle dimensions, gravity and collision solver at 60 Hz. It stops 12 m short of each endpoint and excludes ambient traffic. It checks clearance independently of gamepad steering or AI.
