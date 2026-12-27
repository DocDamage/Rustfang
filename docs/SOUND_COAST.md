# Long Island Sound corridor

Open Elm City / Crossroads and choose Milford • South Broad Street, Stratford • Main Street, Bridgeport • Downtown, Bridgeport • East Side, Bridgeport • South End, Black Rock • Nash Lane, Fairfield • Reef Road, Westport • Post Road East or Trumbull • Moorland Road. These are entry points in the connected map.

## Coverage and accuracy

The six-town survey uses Connecticut State Plane metres (EPSG 6433). World X equals easting minus 291000 and Z equals 205200 minus northing. Distances use a 1:1 horizontal scale. The map uses simplified geometry and rendered facades. It does not reproduce surveyed engineering grades, every shop, interior or traffic control.

* The CTDOT extract includes I-95, CT 15, 8, 25 and 796. The shared 8/25 alignment uses a single carriageway model per direction. [Ramp inventory](SOUND_RAMPS.csv) lists all 225 non-mainline records by object ID and endpoints. 87 matched the previous index and 138 did not. Some previously had approach paint. Route records and exit numbers are different counts.
* Lane and shoulder profiles come from CTDOT where available. Other widths use defaults. Deck heights use filtered 2023 surface samples, grade limits and a 90 m blend at coincident endpoints. Overlapping elevated legacy bridges retain their own sections. A matched endpoint does not guarantee a smooth merge at speed.
* 9,328 local street paths use OSM centerlines. Unnamed service roads are excluded. 134,056 footprint rings use streamed colliders, simplified shells and height estimates from surface and ground samples. 255 use fallback heights. Small polygons, courtyard holes and fine roof details can be lost. Tree candidates along the corridor use imagery and surface heights.
* Buildings, trees and elevated spans participate in the damage system. Ordinary streets use deformable terrain. Blast depressions affect both drawing and collision. A broken at-grade slab can expose solid ground. Signs attached to spans disappear with their host. Individual lane markings and imagery have no independent fracture simulation.

## Sources and regeneration

Street, water and sign data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The OSM-derived database is available under that license in assets/stages/elm-city/sound with extraction scripts in tools/sound-coast. Retain attribution in distributions. Other inputs are [CT ECO 2023 imagery, terrain and surface heights](https://cteco.uconn.edu/), [Connecticut building footprints](https://www.arcgis.com/home/item.html?id=9b1f400d896845b482463be3b4530f10), CTDOT State Routes and Local Roads and Roadway Classification and Characteristic Data layers 21 and 25, and Census TIGER 2024 town boundaries. See fetch.py and inventory.py for exact service queries.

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
python "$T/canopy.py" "$D"
cd "$R"
```

## Verification

Run from the repository root with Node 22 or later.

```bash
node --max-old-space-size=2800 tools/test-sound-coast.mjs
node --max-old-space-size=2800 tools/test-elm-continuations.mjs
```

The first check loads the integrated world, accelerates from district starts, checks both ramp endpoints, runs 32 ticks from each ramp midpoint with traffic disabled, damages decks and buildings, checks persistence and verifies crater depth and road joins. This is a smoke test. It does not drive every ramp end to end. The second exercises prior bridge extensions and seams.

For [game captures](images/sound-coast), serve the checkout with python3 -m http.server 8777 --bind 127.0.0.1 and run node tools/test-sound-coast-browser.cjs in another terminal with Playwright, Chromium and three@0.170.0 installed. Set CHROMIUM_PATH and THREE_DIR if needed. The harness advances the car 40 ticks on northbound I-95 in each of four towns and saves two views per location. Audio is disabled for the run.
