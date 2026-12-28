# Tokyo

Pick **Practice** or **Quick Match**, then **Arena → Tokyo** for Shibuya Crossing. The arena list has 110 named Tokyo entries. Try **Tokyo • Rainbow Bridge** on the expressway, **Tokyo • Shibuya Underground** or **Tokyo • Takao Underground** for tunnel drives and **Tokyo • Hachioji Shops** for a drive-through interior. The radar marks tunnel routes in cyan and elevated roads in gold. Tokyo runs from the normal Rustfang HTTP server and reads the bundled pages locally. No map API key or data build is needed to play.

Try **Tokyo • Ginza G09** for the subway or **Tokyo • Shinjuku Suites** to start inside a furnished high-rise. Default keyboard bindings work as follows.

- Press **H** (horn) at the middle of a platform or under its street marker to transfer between the two. At shared entrances the most recently visited line gets priority.
- Within 4 m of an eligible building, press **H** to enter. Inside, press **H** to rise one floor or **Q + H** (shield and horn) to descend. Passing the last available floor takes you outside if a clear spot is available. The horn doubles as the interaction button.
- At the base of Tokyo Tower or Skytree, use **H** to visit the observation levels. **Q + H** starts from the top. Transfers skip destroyed landings.
- Aim at fresh material to open another hole, or hit an edge to widen a breach. A large enough blow can still take the entire section down immediately.

## What is mapped

The mainland streams continuously from the western mountains through Tama and the 23 special wards to Tokyo Bay. It combines the original 38 by 37 km eastern rectangle with a 56 by 46 km western rectangle. Each includes some land outside Tokyo. Start locations cover the 30 municipalities of Tama, plus Mount Takao.

Use the arena list to travel offshore. Oshima, Toshima, Niijima, Shikinejima, Kozushima, Miyakejima, Mikurajima, Hachijojima, Aogashima, Chichijima and Hahajima have individual starts. Niijima and Shikinejima share a region. The 27 offshore regions use separate projection origins to preserve metre precision. There is no continuous ocean crossing from the mainland.

The 21 additional offshore starts cover Ioto, Kita Ioto, Minami Ioto, Nishinoshima, Torishima, Mukojima, Nakodojima, Yomejima, Udone, Onbase, Sanbon, Inamba, Sumisu, Bayonnaise Rocks, Sofugan, Zenisu, Minamitorishima, Okinotorishima, Hachijo Kojima, Anijima and Ototōjima. Additional islets stream inside those regions. Tiny rocks may be steep, generalized or missing at the source resolution. Volcanic coastlines and elevations may reflect different dates.

On the mainland, the local azimuthal equidistant projection is centered at 35.675° N, 139.745° E. X goes east, Z goes south, and one world unit represents one metre. Plan coordinates are stored to the nearest decimetre. That storage precision does not imply survey accuracy.

| Layer | Representation |
| --- | --- |
| Buildings | 3,730,422 footprint records with polygon collision, including courtyards where available |
| Transport | 3,481,904 ground segments across roads, paths and rail, plus 169,699 individually breakable elevated sections |
| Terrain | GSI elevation sampled every 10 m, bilinear physics, 2 m water and green cover masks |
| Street detail | Mapped trees plus generated groves on sloping green areas in the mountains and islands, signals, lamps, vending machines and crossings. Signal supports move from road centerlines toward curbs |
| Landmarks | Custom lattice models for Tokyo Tower and Skytree with multiple collision volumes and observation decks |

Height tags and floor counts inform rooflines. In the extension 880,289 footprints use class defaults. The following PLATEAU counts apply only to the original eastern rectangle. For footprints with heights equal to class defaults, the packer samples the 2020 PLATEAU roof height raster. It applied 887,708 matches and kept 711,796 class defaults. Centroid sampling can assign a neighboring height. These counts cover the full rectangle, including suburbs beyond the PLATEAU ward data. The manifest's source lengths cover the wider extraction window before clipping. Use the packed records to measure in-game distances.

Road width and bridge grade are inferred when data is insufficient. Rainbow Bridge uses paired carriageways, a lower road and rail level, a 798 m suspension section and 570 m tower spacing. Grades, widths, support locations and cable curves are approximations. Limiting detail to nearby cells means the entire bridge cannot be seen at once.

The playable area contains roughly 325 km of mapped road tunnel linework across 23,287 cross-sections, counting parallel carriageways separately and including open approaches. Roadways branch at shared OSM nodes. The vertical profile interpolates portal elevations over the connected network and applies an estimated descent. Some ramps, underpasses and intersections can have discontinuities. The game tracks separate terrain, submerged-road and bridge heights.

Tokyo Metro and Toei have 14 direct starts. The map uses approximately 298 km of underground linework in 24,348 sections across 13 lines. The importer uses a running track from each selected OSM route, including two branches, and pairs the rails visually. It fits 241 station codes (181 distinct Japanese names) to nearby track sections. The platform modules, street transfers, tunnel cross-sections, separation at crossings and depths are generated. Aboveground stretches, missing route members and the edge of the eastern map can interrupt the tunnels. There is no train service or modeled stair route between levels.

## Architecture and interiors

The architecture files add OSM attributes to 1,432,725 packed footprints. Of these, 1,296,697 have a use classification, 1,036,658 have level counts, 11,784 have roof types, 5,797 have colors and 2,938 have materials. These sets overlap. The importer matches page, vertex count and projected starting edge to the packed records and stores attributes by offset. Regenerate this layer whenever repacking footprints. Tag coverage is uneven. Untagged details use inferred styles. Near buildings can show storefront bands, balcony rails, pitched roofs and window bays.

On entry or a surviving exterior impact, suitable buildings gain breakable perimeter walls, interior partitions, slabs and fittings. Each floor follows the footprint and courtyards. The generator aligns rooms to a long edge, reserves an access aisle and uses compact cabinets on narrow lots. Layouts cover homes, offices, stores, hotels, schools, medical facilities, industrial buildings, places of worship, stations and restaurants. Some low-slope rectangular sites at least 10 m wide and 13 m deep have drive-through ground floors. Above-ground level counts use mapped tags where the resulting floor pitch is between 2.18 and 8 m, with use-specific estimates elsewhere. Lift transfers require 2.04 m of height and 1.33 m of clearance around the landing. Compact rooms use breakable storage instead of an unsafe vehicle transfer. Shallow enclosures can fit reduced shelving. A usable radius below 20.5 cm is treated as a structural post with a breakable jacket and internal reinforcement. That classification is inferred from geometry. Degenerate rings can still fail to produce a usable interior. For sloped sites the roof allows up to 2.55 m above the highest corner when supported by the recorded building height.

The tenant layer matches 118,739 establishment points to 89,102 footprints. It uses the smallest enclosing bounding rectangle among footprints that contain the point, excluding courtyards. Mapped level 0 is 1F. Integer levels from −4 through 99 are considered, and missing levels default to street level. Negative levels add basement floors. A floor can have multiple tenants. The nearest matching tenant controls the fixture at each site. Departments in Okadaya take precedence. Matches do not guarantee that a business is current, the point falls on the right level or the floor has room for a full suite of fixtures. Retail and service layouts include refrigerated cases, produce displays, garment racks, salon chairs, pharmacy shelving and exercise equipment. The packer discards establishment names and contact details.

The coverage test samples up to 45 previously untested footprints near each arena start. In this snapshot 3,872 buildings contain 19,452 generated floors with 407,364 fitted objects. Another 42 footprints have reinforcement instead of a room. The count includes 242 compact buildings and 1,180 buildings with tenant data. The test checks for furnishings and live physics owners. It does not establish real-life tenant layouts, complete coverage of all 3.73 million records or vehicle access to every room.

Shinjuku Suites starts in the Okadaya TF building. Its 12 levels include B1 and 1F through 11F. The upper floors include yarn, trim, sewing equipment, fabrics and workshop space. The Tokyo Tower decks have three playable levels and Skytree has five. Floor programs and dimensions use public references. Furniture placement, service areas, room boundaries and facades are generated approximations. The towers have simplified cores. Water uses local surface elevation. Shoreline masks are approximate. Offshore tiles without elevation data use sea level.

## Damage and streaming

Pages are 2 km square. Only nearby 250 m cells create collision and render geometry. For each fighter the simulation prefetches pages out to 800 m and activates cells within 465 m. The view builds detailed geometry within 85 m of either camera. It evicts distant geometry and materials as players move.

All loaded building shells, towers, deck segments, support assemblies, trees and mapped fixtures participate in World Tour damage. Weapons, melee, ramming and slams use the normal combat events. Destruction removes the owner's colliders. Buildings and spans can leave colliding rubble. Heavy ground hits make local depressions in both rendering and physics. Health, fallen structures, rubble and craters survive cell eviction for that match. A new match restores Tokyo. A custom mode with destruction disabled takes precedence.

Walls, dividers, floor plates, roofs, fittings, tunnel side panels and elevated road decks accept repeated localized cuts without a fixed hit count. Each hit subtracts a material-dependent polygon from the remaining section. Glass, concrete, steel, brick and wood have distinct parameters. Rendered window bounds determine pane hits. Horizontal slabs use polygon collision. Upright and inclined sections approximate sloped cut edges with strips. On first impact furniture expands into the individual boards, doors, racks and goods used for rendering. The volume cutter subdivides collision boxes around the hit for fittings, posts, steel frames, tunnel beds, ceilings and platforms. The graphics pass also clips batched triangles, including trim, lamps, signage and UV-mapped details. Damage is reconstructed from strike records after streaming. Tower latticework and bridge cables use the same endpoints for rendering and stepped collision. Members can fail under overload or when less than 4% of their area survives.

A floor loses capacity as its weakest wall cross-sections shrink and its slab is perforated. Load depends on the floors overhead. A failed floor drops the storeys above it and leaves a lower roof with colliding rubble. Damage and cuts persist within the match. Drive-through supports, tower frames and tunnel assemblies also have whole-section failure rules. Taking out a Rainbow Bridge tower drops nearby loaded spans within 75 m. Repeated severing of primary tower legs on the same tier can also drop the tower.

Cannon-es simulates airborne debris independently of the renderer. Cut fragments are extruded convex bodies with density by material, gravity, spin, friction and collision response. A spatial grid indexes moving pieces. Nearby static contacts use building polygons, oriented boxes, sloping decks and local ground patches. Kinematic proxies for fighters exchange impulses with the debris. A later blast can split a moving piece and carry its velocity into the children. Under high load, intact convex chips replace fans of smaller fragments, small pieces use equal-volume contact spheres and the solver steps at 60 Hz instead of 90 Hz. These are simulation rates, not measured rendering rates.

The game uses finite resolution. Decorative trim shares collision with its assembly. Terrain uses a crater heightfield. Water, characters and vehicle meshes are outside the Tokyo scenery cutter. A collapsed building sheds representative wall sections and floor plates. Dynamic pieces expire after 9 seconds asleep, 32 seconds total or leaving loaded cells. Persistent rubble uses simpler colliders. Structure and damage state last for the match. The model does not simulate engineering-grade stresses or free excavation. Large battles can slow down as fragment and collision counts rise.

## Sources and redistribution

The derived map database in this directory is available under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Keep attribution with redistributed data and make the corresponding database available to players when distributing a build.

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [Geofabrik Kantō extract](https://download.geofabrik.de/asia/japan/kanto.html), 2026-12-26. Reprojected, filtered, digitized into game cells and combined with height information.
- Minamitorishima and Okinotorishima land masks derived from the [Ogasawara municipal geometry](https://github.com/niiyz/JapanCityGeoJson/blob/master/geojson/13/13421.json), a conversion of MLIT National Land Numerical Information N03 administrative areas by [niiyz](https://github.com/niiyz/JapanCityGeoJson). Local rings were merged and rasterized.
- Elevation processed from [Geospatial Information Authority of Japan elevation tiles](https://maps.gsi.go.jp/development/ichiran.html), DEM5A with DEM fallback. [GSI terms](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html).
- Roof measurements processed from MLIT [Project PLATEAU Tokyo 23 wards 2020](https://www.geospatial.jp/ckan/dataset/plateau-tokyo23ku-citygml-2020), converted to [vector tiles by Indigo](https://github.com/indigo-lab/plateau-tokyo23ku-building-mvt-2020), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Rasterized and matched to building polygons. The original sources do not endorse this game.
- Suspension geometry informed by the [Metropolitan Expressway operator](https://www.shutoko.jp/ss/shutokodeikou/special/driving_tokyo/discover/tokyo/index.html).
- Landmark dimensions from [Tokyo Tower](https://www.tokyotower.co.jp/) and [Tokyo Skytree](https://www.tokyo-skytree.jp/corporate/business/images/brochure.pdf).
- Reference for [Shinjuku Okadaya departments](https://mimimiblog.com/okadaya-shinjuku/) and [building dimensions and frontage](https://skyskysky.net/construction/202599-30.html).
- Public visitor guides for [Tokyo Tower decks](https://en.tokyotower.co.jp/maindeck/) and [Skytree floors](https://www.tokyo-skytree.jp/others/pdf/skytree_english.pdf).

## Physics dependency

The bundled cannon-es 0.20.0 distribution comes from Rustfang's work branch. See [the MIT license](../../../src/vendor/cannon-es/LICENSE). The Tokyo-specific simulation does not require an npm install or a network request at runtime.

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
osmium tags-filter "$WORK/kanto.osm.pbf" w/railway=subway n/station=subway n/railway=subway_entrance r/route=subway -o "$WORK/metro.osm.pbf"
curl -fL https://raw.githubusercontent.com/niiyz/JapanCityGeoJson/master/geojson/13/13421.json -o "$WORK/ogasawara.json"
python tools/tokyo/relief.py "$WORK"
for r in $(PYTHONPATH=tools/tokyo python -c 'from regions import regions; print(*regions)'); do
  source=isles
  if [ "$r" = tama ]; then source=west; fi
  python tools/tokyo/extract.py "$WORK/$source.osm.pbf" "$WORK/regions/$r" "$r"
  python tools/tokyo/pack.py "$WORK/regions/$r" "$WORK/$r.npy" "$r"
done
python tools/tokyo/bundle.py "$WORK"
python tools/tokyo/tunnels.py "$WORK"
python tools/tokyo/metro.py "$WORK"
python tools/tokyo/architecture.py "$WORK/kanto.osm.pbf"
python tools/tokyo/tenants.py "$WORK/kanto.osm.pbf"
node tools/test-tokyo-dynamics.mjs
node tools/test-tokyo-materials.mjs
node tools/test-tokyo-coverage.mjs
node tools/test-tokyo-depth.mjs
node tools/test-tokyo-metro.mjs
node tools/test-tokyo-extension.mjs
node tools/test-tokyo.mjs
node tools/test-tokyo-fights.mjs
```

For a browser check, serve this checkout, install Playwright with Chromium, then run the following with the server origin. THREE_DIR can point to a local Three.js 0.170.0 package. Set CAPTURE to an existing output directory to record the gameplay views. Set TOKYO_SHARDS and a zero-based TOKYO_SHARD to partition the fight test, or omit both to run every start. The region test starts from the regular title, checks Ginza shop fittings, a Tokyo Tower steel breach and Shinjuku debris contacts, drives through the bridge and tunnel, checks subway transfers, furnished floors, wall fractures, remote islands and span destruction and loads a Tachikawa Quick Match.

```bash
GAME_URL=http://127.0.0.1:8000 node tools/test-tokyo-browser.cjs
GAME_URL=http://127.0.0.1:8000 node tools/test-tokyo-regions.cjs
```
