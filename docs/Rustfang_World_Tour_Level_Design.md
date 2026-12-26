# RUSTFANG — World Tour: Three Additional Battle Maps

Design brief for DocDamage/Rustfang, reviewed against main. 2026-12-25.
This is a proposal, not implemented maps. No repository files have been modified.

## 1. Expansion at a glance

| ID | Name | Geography | Distinctive mechanic |
|---|---|---|---|
| elm-city | Elm City Armageddon | Downtown New Haven, Connecticut, with surrounding streets | Flooded districts, moving bridges, historic masonry and rooftops |
| timberfall | Timberfall | Fictional Pacific Northwest harbor and forest, inspired by Port Angeles, WA | Storm surge, landslides, forest roads and industrial machinery |
| gilded | Gilded Apocalypse | Downtown Dubai, UAE | High-rise traversal, shifting glass façades, sandstorms and fountain plazas |

Keep six-fighter, four-life format, free transformation, shared combat, destruction,
swimming, stunts, garage components, bots and gore settings. Support future 12-fighter
roster without forcing 12 active participants. All three are full combat-city plans,
not practice layouts. Use original procedural comic-book geometry, textures and FX.

## 2. Shared map contract

- New Haven has an actual 1:1 geographic master map, not an impressionistic street grid.
  Define a surveyed release boundary after reviewing GIS coverage with Doc; initial target
  roughly 4 x 3.5 km, subject to inclusion of all requested corridors and crossings.
- Other maps: approximately 2.5 x 2.5 km Timberfall and 2 x 2 km Dubai as initial budgets.
  Public landmarks and neighborhoods establish recognizable scale; original fictional interiors.
- Full-map exploration plus normal match mode. Six-fighter match selects a connected
  350–600 m active combat district cluster at start, with skyline and geography unchanged.
  Players can choose full-map bouts as a separate experimental mode; use rally objectives,
  map pings and larger warning windows to prevent long periods without combat.
- Six fair starts on drivable surfaces, equal resource budgets, multiple routes per district.
  Heavy vehicle clearances measured against actual roster. Robot-only shortcuts must not
  trap cars. Practice mode opens the entire map with reliable recovery and no collapse clock.
- Default shrinking starts at 600 seconds, uses connected sector selection at 60-second
  intervals, warns before removal and never forces an impossible escape. Longer warnings
  can be calculated for larger sectors; final active area remains a viable arena.
- Structures use fictional fracture units and staged destruction, never engineering failure models.
  Actual landmark shells use stylized, independently designed façades; fictional annexes,
  generic shops and original signage provide the most complex destructible interiors.
- Use synthetic inhabitants and props with no real identifiable residents, organizations'
  interiors, proprietary logos or copied textures. Alternate content settings affect these maps too.

## 3. Elm City Armageddon — New Haven

### Artistic target
Rain-slick brick, slate roofs, Gothic stone silhouettes, Connecticut brownstones, painted
storefronts, traffic lights, autumn trees and dirty reflecting puddles. Deep blue-green shadows,
brick reds, tarnished brass, violet twilight and black hatch lines. Optional snowfall, fog and rain.

### Geographic fidelity
Use the true coordinate-derived street topology, footprint positions, highway alignment,
shoreline, elevation and river crossings. The New Haven Green is the visual anchor.
Preserve Elm, Church, Chapel and College as its bordering streets and Temple as the
divider. Yale's historic Nine Square framework establishes the original city's shape.
Do not substitute a rectangular nine-cell layout for the real street grid.

Coverage (initial, outer boundary to be finalized from map data):
- Central: Green, downtown commercial blocks, Chapel, College, Church, Elm, Temple,
  Crown, George, Orange and State streets.
- Yale: Old Campus, Cross Campus, Sterling Memorial Library, Harkness Tower, Beinecke
  exterior and campus courtyards; Broadway and the surrounding central campus.
- West/northwest: Broadway, Whalley Avenue corridor, Dixwell Avenue corridor and
  surrounding mixed commercial and residential streets.
- East: Grand Avenue corridor through Wooster Square/Fair Haven, Mill River vicinity,
  Quinnipiac River, Grand Avenue Bridge and surrounding waterfront context.
- South/east: Union Station exterior, rail corridor, harbor, Long Wharf and Tomlinson
  Bridge, with shoreline/roads included rather than pretending they adjoin the Green.
- Preserve actual connection relationships from GIS instead of hand-placing landmarks.
  Physical width, height and scenery details need field/photo and licensed-data validation.

### Combat districts
| District | Character | Fictional game event |
|---|---|---|
| The Green | Open lawns, intersecting streets, monuments, trees | Rising mist and flood boundary, temporary cover changes |
| Gothic Quarter | Courtyards, public exterior stairs, archways, rooftops | Comic-book masonry fragments from invented façades |
| Broadway/Whalley | Commercial corridors, alleys, garages | Abandoned delivery trucks and staged street debris |
| Dixwell | Mixed street blocks, side streets and residential facades | Synthetic salvage convoys, shifting street obstacles |
| Grand/Fair Haven | Long streets, waterfront, mixed shops and houses | Waterlogged road sectors open alternate paths |
| Harbor crossing | Waterfront, industrial skyline, bridge silhouettes | Fictional moving bridge cycles, ferries and floating platforms |
| Union/Long Wharf | Rail and roadway scenery, waterfront | Freight-yard moving props and stormwater |

All named real locations are geographic references, not sites for realistic attack scenarios.
Arena interactions are deliberately stylized robot-vs-robot gameplay.

### Traversal and set pieces
- Cars drift around the Green and along open road networks, race between selected
  district anchors, leap over original ramps and fight through generic storefront shells.
- Robots use rooftop routes, fire escapes, archways, wall leaps and fictional skybridges.
- Two distinct fictional animated bridge game pieces derived from the public visual
  silhouette of Tomlinson's lift bridge and Grand Avenue's swing bridge; include
  reliable collision, alternate crossing routes and shoreline recovery.
- Rooftop routes with alternating elevation, reclaimable parts, reusable salvage vehicles.
- Tournament finale: dynamically choose a compact remaining district with road and
  rooftop access; do not hardcode real landmark destruction.

### Asset families
Brick shopfronts, rowhouse variants, Gothic stone modules, original industrial
buildings, sidewalks, trees, poles, road paint, cars, buses, parking decks,
generic public courtyards, harbor seawalls, bridge silhouettes, water surfaces,
rail scenery and generic interiors. Use detail tiers: footprint massing for all;
procedural façade variants for nearby blocks; hand-authored procedural landmark
modules for distinctive silhouettes.

## 4. Timberfall — Pacific Northwest

### Setting and layout
Fictional town inspired by Port Angeles and the Olympic Peninsula, where mountainous
forest meets a Pacific harbor. Not a literal replica of that town. Wet-dark cedar
forest, basalt cliffs, mist, moss, rusty yellow equipment, grey-blue tidal water.

| District | Environment | Traversal |
|---|---|---|
| Breakwater | Fishing harbor, ferry slips, seawalls | Cargo platforms, dock loops, swim recovery |
| Ironwood Mill | Abandoned sawmill, warehouse, original conveyor | Long ramps, log stacks, loading bays |
| Rainshadow Town | Small main street, motel, diner, fuel yard | Tight blocks, garage shortcuts, roofs |
| Blackpine Woods | Dense firs, winding logging tracks, ravine | Off-road driving, wall hops and fallen-tree crossings |
| Cascade Quarry | Terraced gravel pits, rock walls, crushing machinery | Switchbacks, jumps, elevated platforms |
| Stormwatch Ridge | Forest road, cliffside lookout and invented relay tower | Vertical robot routes, hairpins, low-speed turns |
| Canyon Crossing | River gorge, fictional bridge and waterfalls | Alternative scenic crossing, safe shore routes |

Signature mechanic: weather and terrain continually reshape the playable area.
Wind, rain, harmless scenery sway, slick roads (bounded, readable traction change),
a visible storm surge, fictional landslide obstacles and delayed clear warnings.
Logging machinery provides moving set pieces, not real-world control instructions.

Destruction palette: splintered planks, bent corrugated steel, snapped original trees,
bouncing timber props, broken guardrails, water spray, gravel dust. Trees can fall
into pre-authored traversable states without permanently severing all connections.

Normal match arc: harbor/town at start; water rises and ravines become hazardous;
slope routes and mill become more prominent; surviving sector becomes a compact
level playing field. Rotate final districts by seed to prevent fixed favorite.

## 5. Gilded Apocalypse — Dubai

### Setting and layout
Downtown Dubai's distinctive skyline, bronze/turquoise glass, ivory stone, gold lights,
palm trees, fountains, broad boulevards, clean architectural silhouettes and sandy sky.
Use correct Downtown geography (not Palm Jumeirah or Dubai Marina mixed into it).

| District | Design | Traversal |
|---|---|---|
| Central skyline | Burj Khalifa silhouette and lakefront skyline | Original neighboring tower ledges and launch ramps |
| Fountain district | Burj Lake, promenade, stylized fountains and plazas | Broad roads, water-edge routes, animated jets |
| Mall quarter | Dubai Mall exterior, fictional luxury mall annex | Multi-storey ramps, parking floors, atrium loops |
| Opera district | Dubai Opera exterior, nearby promenade | Rooftop paths and original performance plaza |
| Boulevard loop | Sheikh Mohammed bin Rashid Boulevard | High-speed loop, wide drifts, street furniture |
| Souk-inspired quarter | Original covered market architecture | Arcade routes, narrow paths, courtyards |
| Tower canyon | Fictional high-rise buildings and transit viaduct scenery | Wall climbs, rooftop hops, original skybridges |

### Verticality
Landmark skyline can preserve correct visual height, including distant geometry,
but combat-accessible towers use original 30–120 m playable tiers initially.
Any higher playable landmark expansion needs climb timing, camera and bot tests.
Avoid multi-minute uninterruptible climbs. Provide exterior transfer ledges,
safe downward routes and grounded alternatives.

Signature mechanic: a sandstorm arrives late in a match; visibility changes with
readable silhouettes and bounded range reduction. Fountain jets act as stylized
stunt impulses on defined platforms. Original destructible tower modules shed
pre-planned debris and leave new climbing surfaces; avoid claiming realistic mechanics.
Sinking uses fictional expanding water/terrain instability from the lake, not a
real prediction or actual building engineering detail.

Destruction palette: inked glass shards, tiled marble fragments, gold trim, torn
canopies, sparks and dust. Keep primary combat readability separate from spectacle.

## 6. Repository audit and implementation approach

Verified on main:
- README and docs/DESIGN.md: native JS modules, pinned Three.js, no build step,
  fixed 60 Hz simulation, procedural geometry, hard <300 lines per project file.
- Current city is 300 m wide (3 x 3 blocks, 100 m each). src/config/city.js.
- src/arena/layouts.js and src/arena/build.js: practice/editor layouts capped at
  160 pieces with a roughly 280 m playable area. Do not force big maps into this schema.
- src/core/places.js: cityPlan() always builds CITY_LAYOUT.
- src/core/arenas.js: assumes one city and treats all other names as custom arenas.
- src/city/layout.js and src/city/city.js: existing plan arrays and city construction;
  reuse buildings, roofs, ramps, pavements, quays, bridges, pickups, perches and spawns.
- src/city/grid.js, src/physics/land.js, src/city/sinking.js: global fixed square-grid
  assumption; sinking chooses connected surviving squares.
- src/render/city-view.js: creates roots from global BLOCKS and anchors render groups
  with global blockAt; must follow selected sector topology.
- src/ai/streets.js: fixed 102 x 102 grid, 3 m cells, local 306 m coverage.
  Enlarging constants directly creates unacceptable rebuild costs at city scale.

Suggested new modules (paths are proposed, not existing):
- src/city/maps/registry.js: stable map IDs, metadata, plan factories.
- src/city/maps/elm-city/, timberfall/, gilded/: per-district plan generators,
  original architecture and effects; one responsibility per module.
- src/city/topology/: topology adapter, sector adjacency, sector locator, terrain sampler.
- src/city/stream/: tile ownership, content activation, simulation state persistence.
- src/ai/navigation/: coarse district graph and local street occupancy tiles.
- tools/geo/: offline ingestion pipeline; tools/test-world-tour.mjs and split per-map tests.
- Adapt existing places/arenas, land/grid/sinking, city builder, city renderer,
  AI route, pickups/props/crowd and match menus rather than duplicate gameplay systems.

Map metadata includes id, display name, extents, source provenance, tile IDs,
sector IDs/polygons, adjacency, spawn sets, drive graph, terrain function, water height,
city plan arrays and procedural façade variants. Keep original CITY_LAYOUT as default.
Persist map ID separately from custom-arena name so existing saved layouts remain valid.

## 7. Data sourcing and world generation

1. Obtain licensed street geometry, buildings, waterways and coastline; record
   dataset date, license, bounding box, revision and required credits.
2. New Haven footprint dataset: Yale Dataverse / CT GIS Office (CC0).
   Use OSM street/water polygons where coverage is adequate; preserve ODbL
   attribution and satisfy applicable database obligations, including distribution.
3. Use USGS 3DEP terrain in USA; select verified licensed terrain for Dubai.
   No scraped Google Maps/Earth imagery, Street View textures or copied proprietary models.
4. Convert WGS84 to a local meter-based projection; retain a fixed origin, set X=east,
   Y=up, and Z consistently with engine convention. Store reversible transform metadata.
5. Simplify polygon footprints, maintain intersections, classify road widths/hierarchy,
   elevate crossings properly, clip land/water polygons and triangulate terrain.
6. Extrude procedural building shells and approximate unavailable heights with
   clearly tagged estimates. Landmark modules remain separate, original models.
7. Split data into deterministic small tile modules. Tile seams share identical
   sample points, identifiers and neighboring road connections.
8. Build collision, drive graph, sector membership, climb/roof access and spawn
   validation offline; package locally so runtime has no geodata download dependency.

Data sources:
- https://doi.org/10.60600/YU/N1VRNT (New Haven building footprints; CC0)
- https://www.openstreetmap.org/copyright (OSM attribution and ODbL)
- https://www.usgs.gov/3dep-product-news (US elevation products)
- https://facilities.yale.edu/sites/default/files/files/Design%20Standards/YALEFRMW.pdf (city urban form)
- https://www.towngreens.com/greenlink/view/new-haven-green (Green reference)
- https://olympicpeninsula.org/destinations/port-angeles-lake-crescent/ (regional visual reference)
- https://www.visitdubai.com/en/explore-dubai/dubai-neighbourhoods/downtown-dubai (Downtown reference)
Reference descriptions do not constitute permission to copy photos, models or maps.

## 8. Performance, acceptance and phased delivery

- 100–150 m streaming tiles as starting point; dynamic near-field collision and
  destruction, distant skyline LOD, pooled and instanced props, tile-local AI updates.
  Maintain all fighters' active tiles, including bots outside the camera's region.
- Record destroyed structures and timed events with stable tile/object IDs; rebuild
  visual LOD without resurrecting destruction. With far bots, either maintain actual
  simulation or use tested deterministic abstraction, never freeze their intelligence.
- Use separate per-map resources and dispose on exit; cap particles and debris;
  prefer procedural texture atlas reuse. Target 60 FPS at 1080p on user's RTX 3060
  and existing project's mid-range laptop target; offer higher/lower visual presets.
- New map selection, controller navigation, full map practice, persistent selection,
  separate custom editor, restart, repeated switching and all original modes still work.
- Test all six released fighters, transforms, camera, climb, swimming, pickups,
  demolition, movement on slopes, moving platforms, bot escape and final district.
- Reuse node tools/check.mjs, test-city.mjs, test-sinking.mjs, test-arena.mjs,
  test-match.mjs, test-traverse.mjs and balance.mjs; extend for variable extents
  and all map seeds. Validate no disconnected surviving sector, no invalid spawns,
  correct land and water heights, and bounded time to reach a rival.
- Phase 1: map registry and topology abstraction preserving Meltdown City.
- Phase 2: New Haven GIS master map + one small playable vertical slice on Green.
- Phase 3: complete geographical master map + landmarks and all listed corridors.
- Phase 4: Timberfall terrain and hazard system.
- Phase 5: Dubai layered vertical terrain and atmosphere.
- Phase 6: performance, licensing inventory, controller QA, all map and legacy testing.

Numerical extents, budgets and names are design proposals. No GIS has been imported,
no files added to GitHub, and no 3D map has been generated or play-tested yet.


## Stage implementation status

See [implemented stage assets and verification](STAGES-IMPLEMENTATION.md).
The authored combat districts and boss arenas are available in the arena selector;
Elm City is a separate real-coordinate geographic master, not yet a full combat map.
