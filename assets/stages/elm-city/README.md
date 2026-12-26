# Elm City Armageddon — geographic master

This is a **real, metrically scaled geographic source asset**, not a fabricated
city or a completed match map. The master spans 6,800 × 5,400 m in Connecticut
State Plane metres. Geographic features are selected by the WGS84 envelope
west -72.955, south 41.285, east -72.875, north 41.332; the terrain raster is
a slightly larger aligned rectangle. Features intersecting the envelope can
extend beyond it. No horizontal scale factor or road-width assumption is used.

## Included data

- 63 independently compressed 800 m tiles (last tiles are partial).
- 17,724 official building footprints. 17,721 have lidar-derived representative
  roof and base elevations; 3 have no defensible roof sample and remain
  unextruded outlines. The geometry is massing, not surveyed individual façades.
- 2,670 official CT DOT road centerline features. These are lines, not measured
  pavement widths, bridge deck surfaces, or individual traffic lanes.
- 4 m DEM samples, NAVD88 converted from US survey feet to metres, quantized
  to centimetres. Source data is more detailed than this game asset.
- Separate OpenStreetMap context containing 2,604 features, including named
  corridors, parks, waterways, bridges and landmarks. Verified names include
  New Haven Green, Old Campus, Cross Campus, Yale University, Whalley Avenue,
  Dixwell Avenue, Grand Avenue, Tomlinson Bridge and Grand Avenue Bridge.
- All tiles and OSM context carry SHA-256 hashes in [manifest.json](manifest.json).

## Coordinate and format contract

EPSG:6433 (NAD83(2011) Connecticut State Plane, metric).
Origin easting 291000, northing 205200. In Rustfang:
x = easting minus origin easting, z = origin northing minus northing,
y = NAVD88 elevation in metres. Coordinates are rounded to 0.001 m in the
asset, not a claim of millimetre survey accuracy.

Each tile gzip decodes to JSON:

- buildings: [source OBJECTID, baseY, roofY, sampleCount, polygons].
  Polygons contain outer rings and any hole rings, all [x,z] metre pairs.
  A missing height has null base/roof and sampleCount 0.
- roads: [source feature ID, road class, lines]. Each line is a [x,z] list.
  Preserve original centerline topology; do not treat it as pavement width.
- terrain: origin of first sample [x,z], rows, cols, step (4 m),
  cmLE (base64 of signed little-endian int16 centimetres in row-major order).
  Adjacent tiles share one exact sample row/column to avoid seams.

Buildings/roads belong to a tile by source centroid/point-on-surface; they
can extend beyond that tile. Keep adjacent tiles resident or use geometry
bounds when culling. OpenStreetMap data is separate from the CT layers.

## View in the repository

From the repository root:

    python -m http.server 8080

Open http://localhost:8080/tools/elm-city-preview.html in a WebGL2 browser.
The preview uses the game's pinned Three.js r170, meters and the actual
source geometry, with stride 2 (8 m preview terrain spacing). The full 4 m
data is retained. It is a read-only geographic check, not a fight.
Run `node tools/test-elm-city.mjs` for offline integrity/coverage checks.
See [stage implementation](../../../docs/STAGES-IMPLEMENTATION.md).

## Source attribution and licensing

CT GIS Office, Dewberry Companies, 2D Building Footprints (2023 lidar,
state layer published in 2025/updated source). Public dataset CC0, per
[official catalog](https://geodata.ct.gov/datasets/9b1f400d896845b482463be3b4530f10_0).
Feature service:
https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0

CT Department of Transportation, 2026, New Haven Roads, Yale Dataverse V1,
[DOI 10.60600/YU/AFODMI](https://doi.org/10.60600/YU/AFODMI), CC0.
Metric shapefile ZIP file 220241: MD5 410b379e1c0745ebce08db68d2c2fcea.
No source road names are fabricated.

CT ECO / CT GIS Office / U.S. Geological Survey, 2023 statewide lidar,
[elevation metadata](https://cteco.uconn.edu/download/metadata/CT_DEM_2023_metadata.htm).
Published metadata states no data-use restrictions; credit to USGS.
Derived from Elevation/Statewide2023_CTspNAD83_2011 and
Elevation/MaxSurfaceHeight_2023 ImageServer services, in source vertical
US survey feet, converted by 1200/3937. Source raster resolution, lidar
capture date, resampling and roof estimation limit real-world accuracy.

**© OpenStreetMap contributors** — https://www.openstreetmap.org/copyright.
The separate OSM context database is licensed under the Open Database
License (ODbL) 1.0, https://opendatacommons.org/licenses/odbl/1-0/.
It is not covered by Rustfang's software license. Attribute OSM in any
publicly displayed map and provide the ODbL-derived database under ODbL.
No proprietary street imagery, logos, or private interiors are included.

## Reproduce the compiler inputs

Download the metric Yale roads ZIP and extract its original directories.
From the state feature service query, spatial filter envelope in the header,
geometryType esriGeometryEnvelope, inSR 4326, outSR 6433, f geojson,
outFields OBJECTID,Municipality, orderByFields OBJECTID, returnGeometry true.
Query returnIdsOnly first; page 1,000 features per response, verifying IDs.
The imported snapshot returned 17,724 records. Save pages as
building-00000.json, building-01000.json, etc.

For CT ECO ImageServer exportImage, bbox 287600,202500,294400,207900,
bboxSR=6433, imageSR=6433, format=tiff, pixelType=F32. Export the DEM at
1700×1350 with bilinear interpolation as Statewide2023_CTspNAD83_2011.tif;
MaxSurfaceHeight_2023 at the same size as MaxSurfaceHeight_2023.tif,
plus 3400×2700 with nearest-neighbour as surface-2m.tif. The 2 m
service response was sparse; zero cells are replaced with the actual
4 m raster sample rather than invented height. Roof elevation is the
75th percentile of qualifying interior surface samples; base is median
of associated terrain samples. This is an approximation, not roof shape.
No unmeasured building height is supplied.

Fetch OSM via https://overpass.kumi.systems/api/interpreter, bbox
41.285,-72.955,41.332,-72.875 and out geom, into two source JSON files:
osm-alt.json (named highways, water ways/relations, parks, named buildings)
and osm-landmarks.json (bridge ways, coastline ways, named Green/Yale/
Tomlinson/Grand Avenue Bridge/Harkness/Sterling/Old Campus/Cross Campus/
Beinecke features). Snapshot date in compressed OSM file. See full dataset
attribution above; the manifest is not a guarantee of changes after snapshot.

Run with system Python containing GDAL and NumPy:

    python3 tools/build-elm-city.py /path/to/source assets/stages/elm-city

## What is not complete

The actual street and footprint positions and dimensions are data-derived
at 1:1 horizontal scale. This is not a photogrammetric replica. Three
unmeasured roofs, actual road widths and elevations, real façades, roof
profiles, bridge decks, ground materials, street furniture, façades
and field verification remain. The current game has a fixed 306 m AI
navigation grid, fixed collision hash and nine-block sinking model.
Do not register this master as a 280 m arena or scale it down. Full-map
match integration needs large-world collision, terrain and navigation
streaming and district-based match rules. The read-only preview is not
a combat-ready New Haven stage.
