# New York City geography

This is a playable first pass across all five boroughs. **New York City · Times Square** starts at Seventh Avenue and West 45th Street. The 30 other starts change the spawn, keeping the same continuous world.

## Scale and accuracy

One world unit is one metre. Coordinates use a WGS84 azimuthal equidistant projection centred at 40.758° N, 73.98513° W. East is +X and south is +Z. There is no distance multiplier. Roads and building rings use quarter-metre horizontal resolution. Transit shapes are rounded to metres. A 5 m raster records borough, shoreline and green space. Terrain samples use 25 m spacing from a coarser elevation source. Bilinear interpolation and the ground height minimum near water affect grades.

The imported inventory contains 1,083,085 closed building ways and 117,811 road ways. Of the building records, 1,063,850 had a parsed height and another 900 used floor counts. These are source attributes, not individually surveyed measurements. The five specially modelled sites replace matching footprint entries. Building parts, courtyards and multipolygon relations are incomplete. Most buildings use generated facades and solid collision. The skyline beyond the streamed area aggregates building heights. Interiors, advertising, cabs, tree placement, street furniture and landmark geometry are game interpretations. The Grand Central hall has side access. Penn Station is a district start and transit stop with no complete station interior.

Widths use tags when present and estimates from lane count or street type otherwise. Bridge grades, suspension cables, approach heights and bore profiles are estimates. The road inventory includes a buffer around borough boundaries for crossings. Roads entering other states can end outside the city. The render and collision model cannot yet resolve every grade-separated junction or overlapping underground level. The five featured suspension bridges have tower and cable models. Other bridges generally use deck sections and piers.

## Street life

The OSM extract supplied 45,747 named location matches on 31,196 building records. Store signs use nearby edges. The renderer skips signs that overlap on an edge. The simulation cuts one accessible bay per suitable building after checking width, clearance, slope and the polygon boundary. The 7.6 × 7 m layouts, fixtures, awnings and entrances are generated gameplay spaces. A pin can represent an upper floor, a former tenant or a venue behind another storefront. Mapped businesses can be out of date. Other objects and terrain can still block access.

35,081 bus stop, lamp and hydrant records stream and take damage locally. A fleet of up to 26 vehicles follows nearby named surface streets. The simulation checks endpoints against 18,632 mapped signals and alternates direction every 11 seconds. Vehicle counts, signal timing, taxi placement and police patrols are fictional. The static light models do not display the simulated phase. No traffic is routed through elevated decks or tunnels.

## Subway

[Midtown concourses](../../../docs/nyc/Transfers.md) connect Times Square to Port Authority and the two Penn Station subway groups. Hold brake and press H at a linked entrance, or hold brake on arrival to change lines underground.

Approach a signed boarding point and press **H** or **D-pad up**. Steer left or right to select the displayed line and next stop during the four-second countdown. Accelerate to depart early. Press H again or jump before departure to cancel. By default a trip follows one GTFS segment and releases the vehicle near the next stop. During travel, press H or D-pad up to stay aboard for the displayed following stop, or press it again to cancel the extension. Each continuation follows consecutive stops on a feed trip. The next platform must be intact and available. Select again on each leg. One rider uses each boarding fixture at a time.

The game includes 496 parent stop records, 491 boarding locations after grouping identical entrance coordinates, and 2,076 directed line links. Stop records can represent separate platforms in one complex. The game uses the GTFS horizontal alignments, terrain-relative station profiles and mapped platform footprints and a reusable train and tunnel scene. Trips use game acceleration, not live service, schedules or surveyed tunnel depth. See the [commuter controls, station combat and limitations](../../../docs/nyc/Rail.md).

## Commuter service

The [LIRR feed](https://rrgtfsfeeds.s3.amazonaws.com/gtfslirr.zip) and [Metro-North feed](https://rrgtfsfeeds.s3.amazonaws.com/gtfsmnr.zip) are modified for gameplay. No agency endorsement. Place them in the rebuild directory as lirr.zip and mnr.zip. Only consecutive local links with usable shapes are kept. Sampled coordinates use the same projection as the subway with decimetre rounding. The importer excludes Highbridge Yard and Hillside Facility.

## Source data

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the Open Database License. [BBBike New York extract](https://download.bbbike.org/osm/bbbike/NewYork/NewYork.osm.pbf), replication timestamp 2026-12-19. The derived geography database is available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [New York City Transit GTFS](https://rrgtfsfeeds.s3.amazonaws.com/gtfs_subway.zip), feed version 20261028-fall-2026-pick-with-long-term-supplements. Routes and stop sequences are modified for gameplay. No agency endorsement.
- [Borough boundaries](https://raw.githubusercontent.com/dwillis/nyc-maps/master/boroughs.geojson) from the NYC maps collection.
- USGS 3D Elevation Program one arc-second bare-earth tiles [n41w074](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n41w074/USGS_1_n41w074.tif) and [n41w075](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n41w075/USGS_1_n41w075.tif).

## Rebuild

Use Python with numpy, shapely 2.1, pyproj, osmium, scipy, rasterio and affine. Put the extract, GTFS, boroughs and elevation tiles under `.working/nyc` as `city.osm.pbf`, `mta.zip`, `boroughs.json`, `us074.tif` and `us075.tif`. Run these from the project root.

```sh
python tools/nyc/extract.py
python tools/nyc/transit.py
python tools/nyc/land.py
python tools/nyc/streetlife.py
python tools/nyc/commuter.py
node tools/test-nyc.mjs
node tools/test-nyc-streets.mjs
node tools/test-nyc-transfer.mjs
node tools/test-nyc-rail.mjs
```

Each numbered binary series is one gzip stream split at 325,000 bytes. Concatenate in numeric order before decompressing. The commuter series has one piece. The streetlife series has three pieces. Update its count in atlas.js if it changes. Manifest records give the remaining series lengths. The landmark overrides use record indices from this extract. On a data refresh, compare the generated square report and check the five replacement footprints and Midtown height overrides before shipping. [In-game captures and logs](../../../docs/nyc/).
