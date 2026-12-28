# New Haven to New York City

Choose any New Haven, lower Westchester or NYC start in World Tour. Follow I-95 across the Byram River through Port Chester, Rye, Harrison, Mamaroneck, Larchmont, New Rochelle and Pelham Manor into the Bronx. On the inland route, CT 15 continues as the Hutchinson River Parkway. Both maps load before the match. Crossing either border keeps the current fighter, vehicle, damage and match clock.

## Start locations

| Area | Selectable starts |
| --- | --- |
| Sound shore | Port Chester, Rye Brook, Rye, Harrison, Mamaroneck, Larchmont, New Rochelle, Pelham, Pelham Manor |
| Bronx River and central Westchester | Mount Vernon, Eastchester, Bronxville, Tuckahoe, Scarsdale, White Plains, Hartsdale, Greenburgh, Elmsford |
| Hudson and Saw Mill | Yonkers, Ardsley, Dobbs Ferry, Hastings-on-Hudson, Irvington, Tarrytown |
| Airport | Westchester County Airport via I-684 Exit 2 in North Castle |

The road inventory covers the lower county through Greenburgh and Harrison. It includes I-95, I-87, I-287, the southern part of I-684, Hutchinson River, Bronx River, Sprain Brook, Cross County and Saw Mill River parkways, US 1 and local streets. The Saw Mill continues as the Henry Hudson in NYC. Routes beyond the north and west survey boundaries are clipped.

| Added layer | Count |
| --- | ---: |
| Main highway sections | 1,163 |
| Ramp and connector sections | 1,014 |
| Local bridges and elevated approaches | 1,346 |
| Surface street paths | 25,662 |
| Streamed building footprints | 121,301 |
| Park trees | 15,644 |

Counts refer to sections, so a single physical exit can contain multiple ways. Together the highway and connector centerlines measure about 469 km counting both directions. The [road inventory](WESTCHESTER_ROADS.csv) lists source way IDs, lane counts, lengths and endpoints in game meters.

## How the join works

The world uses Connecticut meters. The native NYC grid is translated by −90,250 m east and 60,500 m south. The corridor interpolates between projections while preserving the state-line deck endpoints and Bronx street nodes. The shared terrain uses a 10 m sampling grid over USGS elevation data, with a transition at each end. Water, park cover, and street ribbons are streamed with it. The highway solver limits grades and brings overlapping lane edges to a common elevation unless they have overpass clearance.

The game keeps one collision index and damage history. NYC still uses its local coordinates for subway tracks, storefronts and street traffic. Streamed shapes are registered in world coordinates, and the renderer places the city at the matching offset. Starting at either end loads both datasets, so allow extra memory and cold-load time.

The survey is a game approximation. Mapped ways and tagged lane counts come from OpenStreetMap. Missing lanes, bridge profiles, clearances, building heights and park tree placements are modeled. 37,108 buildings use a footprint-based height estimate. Water edges follow a raster, and some surface streets or private drives are incomplete. Exit signs use available destination tags. No claim of an independent audit of every real-world exit or lane marking is intended.

## Build inputs and attribution

Street, footprint and green-space data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived database in [westchester](../assets/stages/elm-city/westchester) is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Keep attribution when redistributing it. The scripts also read the existing NYC road atlas.

Download the following into an external working directory.

| Cache name | Source |
| --- | --- |
| state.pbf | [Geofabrik New York, December 26, 2026](https://download.geofabrik.de/north-america/us/new-york/new-york-261226.osm.pbf) |
| ny.zip | [Census TIGER 2024 New York county subdivisions](https://www2.census.gov/geo/tiger/TIGER2024/COUSUB/tl_2024_36_cousub.zip) |
| water.zip | [Census TIGER 2024 Westchester area water](https://www2.census.gov/geo/tiger/TIGER2024/AREAWATER/tl_2024_36119_areawater.zip) |
| 41.tif | [USGS 3DEP one arc-second N41 W074](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n41w074/USGS_1_n41w074.tif) |
| 42.tif | [USGS 3DEP one arc-second N42 W074](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n42w074/USGS_1_n42w074.tif) |

From the repository root, set CACHE to that directory and run the following in a Python environment.

```sh
python -m pip install osmium shapely pyshp numpy pyproj rasterio scipy networkx
T="$PWD/tools/westchester"
(cd "$CACHE" && python "$T/extract.py" && python "$T/pack.py" && python "$T/starts.py")
python "$T/inventory.py"
```

## Verification

Run the tests sequentially. The two full-map processes together can exceed available RAM on smaller systems.

```sh
node --max-old-space-size=4350 tools/test-westchester.mjs
node tools/test-sound-atlas.mjs
node tools/test-nyc.mjs
```

The route test uses the live 60 Hz vehicle physics solver with prescribed steering in both directions across both seams. It also tests each imported mainline and ramp section separately, boards the Times Square subway and checks a damaged Manhattan building after stream eviction. Each independent section test starts on its surveyed centerline. Arbitrary turn combinations, traffic interactions and every local street are outside that check.

For WebGL captures, serve the repository on port 8777, install Playwright and Three 0.170.0, and set CHROMIUM_PATH to a Chromium executable. Run `NY_QUALITY=medium node tools/test-westchester-browser.cjs`. This uses one live match with traffic and places the car before each separate test drive.

### Recorded checks

The connected-world test covered 18.60 km southbound and 18.52 km northbound on I-95, plus 23.40 km southbound and 23.28 km northbound on CT 15 and the Hutchinson River Parkway. All four runs crossed both map seams. The 2,177 individual highway and ramp sections registered zero wall contacts. In a separate drive the Hellblock car followed I-95 south for 18.59 km using throttle and steering input only. Ambient road traffic was parked for that run. The maximum centerline error was 0.92 m, with no wall contact or reset.

The subway trip ran from Times Square to 34 St–Penn Station. The destruction check damaged a streamed NYC building and confirmed its damage persisted through a forced tile trim.

### In-game captures

[Airport Road and I-684 Exit 2](images/westchester/Rustfang_AIRPORT_aerial.jpg)

[Byram River crossing](images/westchester/Rustfang_BYRAM_drive.jpg) · [Rye ramp](images/westchester/Rustfang_RYE_RAMP_drive.jpg) · [New Rochelle](images/westchester/Rustfang_NEW_ROCHELLE_aerial.jpg) · [Bronx approach](images/westchester/Rustfang_BRONX_aerial.jpg) · [Times Square](images/westchester/Rustfang_TIMES_SQUARE_drive.jpg)

[Hutchinson River Parkway](images/westchester/Rustfang_HUTCH_drive.jpg) · [Harrison interchange](images/westchester/Rustfang_HARRISON_RAMP_aerial.jpg) · [Yonkers](images/westchester/Rustfang_YONKERS_aerial.jpg) · [Returning to Connecticut](images/westchester/Rustfang_NORTHBOUND_drive.jpg)
