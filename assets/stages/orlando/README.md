# Orlando regional assets

The projection is azimuthal equidistant on WGS84 centred on 28.475° N, 81.470° W. X increases eastward and Z southward. Bounds in metres are −4000 to 11000 east and −11000 to 5000 south. The fictional park occupies ±1600 m on both axes. Street vertices and building outlines are stored in decimetres.

## Source files

Place the following inputs in `.working/orl` and run `python tools/orlando/pack.py` followed by `python tools/orlando/trees.py` at the game root. Dependencies include NumPy, pyshp, pyproj, rasterio, affine and Shapely 2.

- `roads.zip` and `water.zip` are US Census Bureau 2025 TIGER/Line Orange County [roads](https://www2.census.gov/geo/tiger/TIGER2025/ROADS/tl_2025_12095_roads.zip) and [area water](https://www2.census.gov/geo/tiger/TIGER2025/AREAWATER/tl_2025_12095_areawater.zip).
- `elev.tif` is the [USGS 3DEP one-third arc-second elevation tile](https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n29w082/USGS_13_n29w082.tif). The game samples a 10 m grid relative to the park centre and blends grades within 330 m of the park. Water is rasterized at 4 m. Streets crossing water retain a dry surface.
- `houses.gz` is Microsoft [Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), US quadkey 032021302 from the 2026-02-03 release. Building data is distributed under [CDLA Permissive 2.0](CDLA-Permissive-2.0.txt). Download the matching row of the [dataset index](https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv).

Road widths follow class estimates. TIGER centre lines do not define individual lanes, ramps in 3D or separate bridge levels. Building footprints are filtered for road clearance. Where available, heights use the source model estimates, with area-based fallbacks. Façades, interior galleries, furniture, roadside trees, gardens and park approaches are game interpretations. City-wide route connectivity, lane elevations and architectural likeness have not been surveyed.

## Supplemental structures

Generate `surveys.gz` with `python tools/orlando/structures.py` from `.working/orl/city.osm.pbf`. Use osmium extract with bounds -81.525,28.415,-81.33,28.59 on [Geofabrik Florida](https://download.geofabrik.de/north-america/us/florida.html) (2026-12-26). This supplement contains tagged heights or 3.4 m per recorded storey where polygons overlap, plus major road bridge alignments. Deck grades, widths and clearances are estimates. The overlay and derived records are © OpenStreetMap contributors, available under the [Open Database License](https://www.openstreetmap.org/copyright).
