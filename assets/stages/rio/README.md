# Rio de Janeiro

Distances are metres on a WGS84 azimuthal equidistant projection centred at 22.92° S, 43.45° W. X points east. Z points south. The game loads the municipal road and footprint indexes once, with collision, damage and meshes built for nearby cells. The 74 × 42 km terrain rectangle includes ocean and neighboring land. City features follow the 1,200.33 km² IBGE municipality. The outer rectangle is the playable boundary. No regional scale reduction is applied.

## Data and reproduction

Install numpy, scipy, shapely 2.1, pyproj, rasterio, affine, pyshp, osmium and osmium-tool. Place these inputs in `.working/rio`.

- `mun.zip` from [IBGE 2024 municipal boundaries](https://geoftp.ibge.gov.br/organizacao_do_territorio/malhas_territoriais/malhas_municipais/municipio_2024/UFs/RJ/RJ_Municipios_2024.zip), code 3304557.
- `dem.tif` and `south.tif` from [Copernicus GLO-30](https://copernicus-dem-30m.s3.amazonaws.com/), tiles S23_00_W044_00 and S24_00_W044_00. Modified Copernicus DEM © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA. All rights reserved.
- `city.osm.pbf` from [Geofabrik Sudeste](https://download.geofabrik.de/south-america/brazil/sudeste.html), 2026-12-26. Run `osmium extract -s simple -b -43.84,-23.125,-43.06,-22.71 state.pbf -o city.osm.pbf`. Roads, water polygons, spot heights, structure tags and derived OSM data are © OpenStreetMap contributors under the [Open Database License](https://www.openstreetmap.org/copyright).
- `211200003.gz` and `211200012.gz` from [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints), 2026-02-03 [index](https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv), under [CDLA Permissive 2.0](../orlando/CDLA-Permissive-2.0.txt).

From the project root run the scripts in order on a clean output directory.

```sh
python tools/rio/land.py
python tools/rio/roads.py
python tools/rio/buildings.py
python tools/rio/details.py
node tools/test-rio.mjs
```

Road coordinates and building outlines are quantized to 25 cm. Source precision is lower. The 25 m terrain grid smooths the surface model at roads. Seven peaks use mapped spot heights and interpolated slopes. Shore and inland water use a 10 m mask. Roof records crossing principal road centrelines are suppressed, as are the original footprints beneath custom landmarks. Tagged building heights take precedence, followed by storey counts, model estimates and area-based approximations.

Maracanã, the Lapa arches, the museum, Corcovado, promenade and cableway are stylized. The cableway is static. Widths and deck grades are estimated. Tunnels retain surface alignments without excavated tubes. Generic buildings are exterior shells. The driving test samples starts in each district and verifies persistent damage. It does not certify every street or grade.

## Corcovado and residential detail

The additional geometry uses the same unscaled local coordinate system. The summit is anchored at (24567, 3555). The observation deck follows width stations from OSM way 141708228. The model uses a 30 m figure and an 8 m pedestal, as documented by the [sanctuary](https://www.en.santuariocristoredentor.com.br/curiosidades). The railway follows way 284832994. The summit terrain, stair gradients, chapel, canopy, café, train cars and sculpture are artistic reconstructions. Train cars are static. The distant skyline is a visual aggregation of occupied cells. Collision uses the original nearby geometry.

To extend a clean rebuild, run these after the builders above using the same city extract.

```sh
python tools/rio/communities.py
python tools/rio/community-pack.py
python tools/rio/pitches.py
node tools/test-rio-communities.mjs
node tools/test-corcovado.mjs
```

The temporary NumPy archive is generated locally. Only load a cache you generated yourself. The additional community layers derive from © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). Residential masks use IPP:CodFavela tags in the extract. These represent mapped areas at the extraction date. The number of distinct codes containing playable buildings is not a census. The original footprint ID order stays stable, with additional mapped outlines appended. Avoiding overlap with pitches removes some conflicting roof records.

Façades, colors, awnings, clotheslines, shop names, trees, tanks, market stands and power lines are generated interpretations. The street props concentrate around the eight named starts. Open-air pitches use mapped orientations and estimated level pads. Unspecified and mixed sports grounds use a small football setup. Goals and hoops are scenery. The map makes no claim of surveyed interiors, exact business locations or universal route clearance.
