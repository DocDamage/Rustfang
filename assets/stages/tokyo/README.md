# Tokyo

Pick **Practice** or **Quick Match**, then **Arena → Tokyo** for Shibuya Crossing. The arena list has 74 named Tokyo entries. Try **Tokyo • Rainbow Bridge** on the expressway, **Tokyo • Shibuya Underground** or **Tokyo • Takao Underground** for tunnel drives and **Tokyo • Hachioji Shops** for a drive-through interior. The radar marks tunnel routes in cyan and elevated roads in gold. Tokyo runs from the normal Rustfang HTTP server and reads the bundled pages locally. No map API key or data build is needed to play.

## What is mapped

The mainland streams continuously from the western mountains through Tama and the 23 special wards to Tokyo Bay. It combines the original 38 by 37 km eastern rectangle with a 56 by 46 km western rectangle. Each includes some land outside Tokyo. Start locations cover the 30 municipalities of Tama, plus Mount Takao.

Use the arena list to travel offshore. Oshima, Toshima, Niijima, Shikinejima, Kozushima, Miyakejima, Mikurajima, Hachijojima, Aogashima, Chichijima and Hahajima have individual starts. Niijima and Shikinejima share a region. The other island starts have their own local projection origins to preserve metre precision. There is no continuous ocean crossing from the mainland. The selection covers the inhabited islands and nearby islets within the page bounds, excluding distant outlying rocks and uninhabited groups.

On the mainland, the local azimuthal equidistant projection is centered at 35.675° N, 139.745° E. X goes east, Z goes south, and one world unit represents one metre. Plan coordinates are stored to the nearest decimetre. That storage precision does not imply survey accuracy.

| Layer | Representation |
| --- | --- |
| Buildings | 3,730,255 footprint records with polygon collision, including courtyards where available |
| Transport | 3,480,292 ground segments across roads, paths and rail, plus 169,699 individually breakable elevated sections |
| Terrain | GSI elevation sampled every 10 m, bilinear physics, 2 m water and green cover masks |
| Street detail | Mapped trees plus generated groves on sloping green areas in the mountains and islands, signals, lamps, vending machines and crossings. Signal supports move from road centerlines toward curbs |
| Landmarks | Custom lattice models for Tokyo Tower and Skytree with multiple collision volumes and observation decks |

Height tags and floor counts inform rooflines. In the extension 880,122 footprints use class defaults. The following PLATEAU counts apply only to the original eastern rectangle. For footprints with heights equal to class defaults, the packer samples the 2020 PLATEAU roof height raster. It applied 887,708 matches and kept 711,796 class defaults. Centroid sampling can assign a neighboring height. These counts cover the full rectangle, including suburbs beyond the PLATEAU ward data. The manifest's source lengths cover the wider extraction window before clipping. Use the packed records to measure in-game distances.

Road width and bridge grade are inferred when data is insufficient. Rainbow Bridge uses paired carriageways, a lower road and rail level, a 798 m suspension section and 570 m tower spacing. Grades, widths, support locations and cable curves are approximations. Limiting detail to nearby cells means the entire bridge cannot be seen at once.

The playable area contains roughly 325 km of mapped road tunnel linework across 23,287 cross-sections, counting parallel carriageways separately and including open approaches. Roadways branch at shared OSM nodes. The vertical profile interpolates portal elevations over the connected network and applies an estimated descent. Some ramps, underpasses and intersections can have discontinuities. No subway service or complete underground utility network is modeled. The game tracks separate terrain, submerged-road and bridge heights.

Rectangular, low-slope buildings at least 10 m wide and 13 m deep can have a drive-through ground floor. Shop shelving, counters and freight use generated layouts fitted to the footprint. Upper floors and irregular footprints are solid. Exact tenant layouts and facade surveys are unavailable. Window patterns, signage, materials and crossing paint are stylized. Water uses the local surface elevation. Shoreline masks are approximate. Offshore tiles without elevation data use sea level.

## Damage and streaming

Pages are 2 km square. Only nearby 250 m cells create collision and render geometry. For each fighter the simulation prefetches pages out to 800 m and activates cells within 465 m. The view builds detailed geometry within 85 m of either camera. It evicts distant geometry and materials as players move.

All loaded building shells, towers, deck segments, support assemblies, trees and mapped fixtures participate in World Tour damage. Weapons, melee, ramming and slams use the normal combat events. Destruction removes the owner's colliders. Buildings and spans can leave colliding rubble. Heavy ground hits make local depressions in both rendering and physics. Health, fallen structures, rubble and craters survive cell eviction for that match. A new match restores Tokyo. A custom mode with destruction disabled takes precedence.

Individual shop wall panels and fittings can break before the shell. Losing three support panels collapses the host. Destroying a Rainbow Bridge tower drops nearby loaded deck sections within 75 m. Tunnel floor, lining, lamps and ceiling fail together in mapped sections up to about 16 m long. Rubble stays at tunnel depth. Decorations and attached signs go with their owner. Ordinary buildings collapse as units. Craters deform paved surfaces. This version does not simulate independent structural members, arbitrary mesh cuts, underground excavation or permanent save-file damage.

## Sources and redistribution

The derived map database in this directory is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Keep attribution with redistributed data and make the corresponding database available to players when distributing a build.

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Geofabrik Kantō extract](https://download.geofabrik.de/asia/japan/kanto.html), 2026-12-26. Reprojected, filtered, digitized into game cells and combined with height information.
- Elevation processed from [Geospatial Information Authority of Japan elevation tiles](https://maps.gsi.go.jp/development/ichiran.html), DEM5A with DEM fallback. [GSI terms](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html).
- Roof measurements processed from MLIT [Project PLATEAU Tokyo 23 wards 2020](https://www.geospatial.jp/ckan/dataset/plateau-tokyo23ku-citygml-2020), converted to [vector tiles by Indigo](https://github.com/indigo-lab/plateau-tokyo23ku-building-mvt-2020), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Rasterized and matched to building polygons. The original sources do not endorse this game.
- Suspension geometry informed by the [Metropolitan Expressway operator](https://www.shutoko.jp/ss/shutokodeikou/special/driving_tokyo/discover/tokyo/index.html).
- Landmark dimensions from [Tokyo Tower](https://www.tokyotower.co.jp/) and [Tokyo Skytree](https://www.tokyo-skytree.jp/corporate/business/images/brochure.pdf).

## Rebuild and verify

Use a clean scratch directory with Python 3.12 on Linux. The build uses curl, Git, NumPy, SciPy, Pillow, pyproj, Shapely, osmium and mapbox-vector-tile. Run from the repository root. Set WORK to a scratch directory outside Git. The dated Geofabrik file can rotate off the server. A newer snapshot changes feature order and counts. The GSI endpoint also updates over time.

```bash
export WORK="$(mktemp -d)"
python -m pip install numpy scipy Pillow pyproj shapely osmium mapbox-vector-tile
curl -fL https://download.geofabrik.de/asia/japan/kanto/kanto-261226.osm.pbf -o "$WORK/kanto.osm.pbf"
git clone --filter=blob:none --no-checkout https://github.com/indigo-lab/plateau-tokyo23ku-building-mvt-2020.git "$WORK/plateau"
git -C "$WORK/plateau" sparse-checkout set 16
git -C "$WORK/plateau" checkout 977530a04d3c0b0d8c8acc92928bc58c037da976
python tools/tokyo/terrain.py "$WORK/dem"
python tools/tokyo/heights.py "$WORK/plateau/16" "$WORK/heights"
python tools/tokyo/extract.py "$WORK/kanto.osm.pbf" "$WORK/map"
python tools/tokyo/pack.py "$WORK/map" "$WORK/dem/terrain.npy"
# Install the osmium-tool CLI separately. Run after building the eastern terrain.
osmium extract -s simple -b 138.88,35.47,139.54,35.94 "$WORK/kanto.osm.pbf" -o "$WORK/west.osm.pbf"
osmium extract -s simple -b 134,18,156,34.82 "$WORK/kanto.osm.pbf" -o "$WORK/isles.osm.pbf"
osmium tags-filter "$WORK/kanto.osm.pbf" w/tunnel w/highway=motorway,motorway_link,trunk,trunk_link w/bridge -o "$WORK/transport.osm.pbf"
python tools/tokyo/relief.py "$WORK"
for r in tama oshima toshima niijima kozushima miyake mikura hachijo aogashima chichi haha; do
  source=isles
  if [ "$r" = tama ]; then source=west; fi
  python tools/tokyo/extract.py "$WORK/$source.osm.pbf" "$WORK/regions/$r" "$r"
  python tools/tokyo/pack.py "$WORK/regions/$r" "$WORK/$r.npy" "$r"
done
python tools/tokyo/bundle.py "$WORK"
python tools/tokyo/tunnels.py "$WORK"
node tools/test-tokyo-extension.mjs
node tools/test-tokyo.mjs
node tools/test-tokyo-fights.mjs
```

For a browser check, serve this checkout, install Playwright with Chromium, then run the following with the server origin. THREE_DIR can point to a local Three.js 0.170.0 package. Set CAPTURE to an existing output directory to record the gameplay views. The region test starts from the regular title, drives through the bridge and tunnel, checks panel and span destruction and loads a Tachikawa Quick Match.

```bash
GAME_URL=http://127.0.0.1:8000 node tools/test-tokyo-browser.cjs
GAME_URL=http://127.0.0.1:8000 node tools/test-tokyo-regions.cjs
```
