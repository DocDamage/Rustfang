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
