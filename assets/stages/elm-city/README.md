# Elm City Armageddon — geographic master

This is a **real, metrically scaled geographic source asset**, not a fabricated
city. The geographic master now feeds the continuous playable stage. The core spans 6,800 × 5,400 m in Connecticut
State Plane metres. Geographic features are selected by the WGS84 envelope
west -72.955, south 41.285, east -72.875, north 41.332; the terrain raster is
a slightly larger aligned rectangle. Features intersecting the envelope can
extend beyond it. No horizontal scale factor or road-width assumption is used. See the runtime status in the stage documentation.

The [Edgewood extension](#edgewood-extension) brings the playable extent to 7,600 × 5,400 m.

## Included data

- 63 independently compressed 800 m tiles (last tiles are partial).
- 17,724 official building footprints. 17,721 have lidar-derived representative
  roof and base elevations; 3 have no defensible roof sample and remain
  unextruded outlines. The geometry is massing, not surveyed individual façades.
- 2,670 official CT DOT road centerline features. These are lines, not measured
  pavement widths or individual traffic lanes. The separate 2023 surface mask supplies pavement extents.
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

## Playable surface and vegetation layers

The 2023 CT GIS Office impervious surface polygon service provides 23,122
non-building features, rasterized at 1 metre into 63 cover tiles. Classification
includes 5,227,745 road pixels, 598,652 sidewalk pixels, and 103,057 bridge
pixels; lanes and markings are not independently surveyed. Source:
[CT GIS impervious surface catalog](https://geodata.ct.gov/datasets/d4d26a43ebb141bcab0834ba21f04050_0).
Ecopia AI produced the source imagery-derived mapping for the State of
Connecticut; Dewberry performed quality review. Source service:
https://services1.arcgis.com/6ItOFXGFmdtfeOZb/ArcGIS/rest/services/Impervious_Surface_2023/FeatureServer/0

The bridge grid stores 4 m surface-elevation measurements in signed centimetres,
only near mapped bridge pixels. It represents the upper driveable surface,
not surveyed structural profiles or stacked carriageways. Canopy candidates
come from local peaks in the surface minus terrain grid, excluding mapped
buildings and impervious surfaces. Heights and locations are derived from
lidar; species and foliage shapes are stylized. They are not a certified tree
inventory. Both datasets are compressed and hashed in cover-manifest.json.

Rebuild with GDAL using tools/build-elm-cover.py and tools/build-elm-canopy.py.
The runtime integrity test is tools/test-world-tour.mjs.


The two named bridges additionally use `bridge-profiles.json`, generated by
`tools/build-elm-bridges.py` from their actual OSM outlines/road axes and
a grade-limited lower envelope of lidar samples. This rejects high returns
from lift towers and overhead trusses and supplements omitted pavement
classification at Tomlinson Bridge. The profile is a gameplay approximation
of the driveable deck, not an engineering survey. The runtime integrity
test checks continuous elevations above water along both bridge axes.

### Orthophotography (2023)
`ortho-manifest.json` and `ortho/*.webp` are 0.5 m/texel exports of the
Connecticut Statewide Orthoimagery collected in 2023 by Dewberry Engineers,
provided by CT ECO (UConn CLEAR / CT DEEP).
[Metadata and use terms](https://cteco.uconn.edu/download/metadata/CT_ortho_2023_metadata.htm).
The imagery is an aerial snapshot, not a current comprehensive building survey.

## Edgewood extension

The original 63 tiles above remain unchanged. The west strip in [west/manifest.json](west/manifest.json) adds 800 × 5,400 m, bringing the central rectangle to 7,600 × 5,400 m. Seven 0.5 m per pixel photo tiles use tile column −1. Coordinates use EPSG 6433. The source overlap to the east is used to sample buildings on the seam and de-duplicate by Connecticut ID.

- [Connecticut ECO](https://cteco.uconn.edu/ctraster/rest/services/) 2023 orthoimagery, bare earth elevation and maximum surface height. The runtime retains 4 m heights, centimetre quantization, and 4,651 canopy candidates before clearance.
- [Connecticut building footprints](https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0) and [2023 impervious surfaces](https://services1.arcgis.com/6ItOFXGFmdtfeOZb/ArcGIS/rest/services/Impervious_Surface_2023/FeatureServer/0). The west package adds 2,593 distinct building records, 1,530 roof statistics and a 1 m surface mask. The same source credits above apply.
- [west/edgewood-osm.json.gz](west/edgewood-osm.json.gz) contains 556 local features, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available separately under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Includes park boundaries, paths, recreation areas, ponds and bridges. The overlapping context is used for the park, with the original downtown OSM file left intact.

To fetch a new snapshot run the commands below in the repository root. The fetch step needs Pillow, and compilation needs GDAL Python bindings, NumPy and Pillow. Use a clean cache for a different source date. The live services may change IDs, coordinates, sample heights and counts. Review the resulting manifests and the [feature checks](../../../docs/NEW-HAVEN-PARKS-AND-PIZZA.md#verification) after regeneration.

```sh
python3 tools/fetch-elm-west.py /tmp/rustfang-west
python3 tools/build-elm-west.py /tmp/rustfang-west
```

## West Haven, University of New Haven and hospital roads

The 7,600 × 5,400 m central rectangle connects directly to two additional rectangles, for 53.52 km² of mapped terrain and 90 orthophoto tiles in total. Coordinates are metres in EPSG 6433. Game X is easting minus 291000 and game Z is 205200 minus northing.

| Package | Game extent (X, Z) | Additional building records | Roof profiles | Canopy candidates | Photo tiles |
| --- | --- | ---: | ---: | ---: | ---: |
| [South](south/manifest.json) | −4200 to −1000, 2700 to 5100 | 5,700 | 3,176 | 5,545 | 12 |
| [University extension](unh/manifest.json) | −5800 to −4200, 500 to 3500 | 2,364 | 1,096 | 7,195 | 8 |

The [CT ECO](https://cteco.uconn.edu/ctraster/rest/services/) 2023 statewide orthoimagery, elevation and maximum surface heights, Connecticut footprints and impervious surface sources credited above also apply to the two extensions. Each manifest records SHA-256 checksums. Both packages include 4 m ground samples, 1 m cover masks, 0.5 m per pixel photo tiles and building geometry. The tree clearance filters operate at load time.

[South roads](south/corridors.json.gz), [university ways](unh/ways.json.gz) and [medical district streets](hospital-streets.json.gz) are geographical databases © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), made available separately under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The medical file holds 362 street and traffic signal records. Keep the credits with these files. Individual reference photographs and building sketches are linked in [the field notes](../../../docs/ELM-CITY-INTERIORS-AND-ROUTES.md) and are not shipped as textures.

Use separate caches for the two terrain packages. Use Python with GDAL, NumPy and Pillow. Review the projected junctions, building IDs, ring indices and elevation seams when refreshing live sources. A new source snapshot can change them.

```sh
python3 tools/fetch-elm-south.py /tmp/rustfang-south
python3 tools/build-elm-south.py /tmp/rustfang-south
python3 tools/fetch-elm-south.py /tmp/rustfang-unh --unh
python3 tools/build-elm-south.py /tmp/rustfang-unh --unh
python3 tools/build-elm-hospital.py /tmp/rustfang-medical
node tools/test-elm-corridors.mjs
node tools/test-elm-medical.mjs
```

## Interstate, East Shore and Fair Haven Heights

[Interstate and approaches](interstate.json.gz) and [East Shore streets](shore/streets.json.gz)
are separately downloadable geographic databases based on © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
and distributed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
The road layer incorporates elevations derived from [CT ECO](https://cteco.uconn.edu/ctraster/rest/services/elevation/).
See the [interstate sources and build](../../../docs/ELM-CITY-INTERSTATE.md) and
[East Shore attribution and build](../../../docs/ELM-EAST-SHORE.md).
The [shore manifest](shore/manifest.json) and [heights manifest](heights/manifest.json) record
the terrain, buildings and 44 additional 2023 orthophoto tiles. Follow the existing Connecticut source credits above.

### Newhallville and Lighthouse Point extensions
The `north/` and `point/` exports continue the same Connecticut ECO/OSM-derived grid and attribution. Their manifests record projected bounds and SHA-256 hashes; the gameplay details and caveats are documented in [New-Haven-Waterfront-North.md](../../../docs/New-Haven-Waterfront-North.md).

### West Haven / Milford extension
Six `wh*` packages add the measured terrain and public aerials; `westhaven/` contains the OSM street graph, shoreline geometry, CT DOT terminal boundary, and named exterior POIs including a small public commercial parcel supplement. See [West-Haven-Milford-Expansion.md](../../../docs/West-Haven-Milford-Expansion.md) for attribution, reconstruction commands and validation limits.

## Inland Connecticut

The [inland streets database](inland/roads.gz) is © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
It was extracted from [Geofabrik Connecticut](https://download.geofabrik.de/north-america/us/connecticut.html)
on December 27, 2026. The separate physical terrain, building and image layers use the
[USGS 3DEP one arc-second DEM](https://www.usgs.gov/3d-elevation-program),
[CT ECO 2023 imagery and elevation](https://cteco.uconn.edu/) and
[Connecticut 2D Building Footprints](https://www.arcgis.com/home/item.html?id=9b1f400d896845b482463be3b4530f10).
The extraction boundary uses Census TIGER/Line 2024 county subdivisions.

### Playing the expansion

Open Practice or Quick Match and choose a town entry ending in **Streets**.
All 28 starts share Elm City Armageddon. Each has six positions on a street near the town or neighborhood center.
The world uses the original EPSG:6433 metre grid. The 2 km imagery insets have denser detail than the
4 km regional imagery tiles. Imagery outside these centers can show roofs, waterways and trees that
do not have physics. Only the extracted blocks and previously authored areas have building collisions.
Generated façades and roof fits are approximations. The new highway widths use lane tags with estimates
where missing. New bridge profiles approximate clearance using terrain, span length and layer order.
The CTDOT profiles remain authoritative at existing interchanges.

### Rebuilding from a local cache

Use Python 3.12 with NumPy, Pillow, PyProj, Requests, Rasterio, SciPy, Shapely 2.1+, pyshp and osmium.
Run at the repository root. Supply a writable cache directory with these four inputs.

- [state.pbf](https://download.geofabrik.de/north-america/us/connecticut/connecticut-261226.osm.pbf)
- [towns.zip](https://www2.census.gov/geo/tiger/TIGER2024/COUSUB/tl_2024_09_cousub.zip)
- [coarse073.tif](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n42w073/USGS_1_n42w073.tif)
- [coarse074.tif](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/1/TIFF/current/n42w074/USGS_1_n42w074.tif)

```sh
python tools/elm_towns.py CACHE
python tools/build-elm-inland.py CACHE terrain blocks roofs photos
python tools/build-elm-roads.py CACHE
python tools/build-elm-inland.py CACHE clearance
node tools/test-elm-connections.mjs
node tools/test-elm-inland.mjs
node tools/test-elm-region.mjs
```

The first command caches CT service responses. Keep town order synchronized with
src/stages/crossroads/towns.js when adding insets. The road test checks graph connectivity.
The driving test exercises short runs with the game controller and builds bridge meshes.
Neither test certifies every exit, turn, or interchange.
