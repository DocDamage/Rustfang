# Elm City Armageddon — architectural refinement

## Implemented

The previous footprint/extrusion system now uses the same source geometry
with 17,721 building-specific roof-statistics records, 358 matched OSM
building identities, 7,720 runtime collision roof profiles, and eleven
original architectural facade families. Source data is preserved in
`assets/stages/elm-city/architecture.json.gz` with a checksum manifest.
The scale and locations stay tied to the geographic data. For low-rise
gable candidates the game renders a source-elevation envelope and shares
the same profile with floor, wall and ray-cast physics. Exact individual
roof shapes are not independently surveyed.

Named focus includes Center Church, United Church, Trinity Church, Beinecke,
Harkness Tower, Phelps Hall, Woolsey Hall, City Hall, Union Station, the
New Haven Free Public Library and Shubert. Several CT footprint polygons
merge adjacent structures; in those cases the style is applied to the
merged parent. The Green church towers use CT surface data and
historic records. United Church takes its height from the measured HABS elevation.
Harkness incorporates its documented 216-foot height and mapped outline.
The facade grammar is an authored game treatment, **not a photogrammetric
facade survey or a one-for-one reconstruction of every window**.

Beinecke's public exhibition hall uses [SOM drawings and photographs](ELM-LANDMARKS.md)
to register the recessed entry, four corner piers, upper marble grid, two
staircases, six-tier stack tower, balcony and perimeter displays. The historical
public exhibition layout is an interpretation. It excludes below-grade rooms
and current furniture inventories. Public interiors are limited to the
Beinecke exhibition hall and the United Church sanctuary.

Grand Avenue and Tomlinson bridge works now have distinct steel through
trusses, measured-outline deck sections, rail collision and, for Tomlinson,
stylized lift towers. Upper components are visual interpretations based
on public descriptions and lidar, not engineering replicas. The bridge
deck profiles remain the ones validated in the previous release. The
underlying terrain mesh no longer forms an elevated solid land causeway.
Dynamic lift/swing operation and multilayer underpass physics are not present.

8,037 painted street markings use mapped road axes and mapped crossing
ways, checked against the surface classification. The marking patterns
are original gameplay art, not a survey of paint. Additional dynamic
lamps are placed on the measured sidewalk class (bounded to 260). Their
specific locations are not an actual street furniture inventory.

## Source references

- [National Park Service, New Haven Green historic district](https://npgallery.nps.gov/GetAsset/c6f45494-9bb7-4ed2-9d59-39da341079fa/)
  — Federal brick churches and Gothic granite Trinity.
- [Yale Library, Beinecke history and architecture](https://beinecke.library.yale.edu/beinecke/about-us/history-and-architecture)
  — marble and granite enclosure, central book tower and exhibition hall.
- [Yale public location gallery](https://locations.yale.edu/yale-campus-location-gallery)
  — Old Campus, Harkness height, and the university setting.
- [Yale Sterling Memorial Library history](https://library.yale.edu/sterling/history-sterling-memorial-library)
  — Collegiate Gothic architecture.
- [Connecticut DOT, Union Station environmental evaluation](https://portal.ct.gov/dot/-/media/dot/environmental/301114unionstationeie532016pdf.pdf)
  — historic brick and stone Beaux Arts exterior.
- [Connecticut DOT, Tomlinson Bridge](https://portal.ct.gov/dot/ctdot-press-releases/archive/2022/virtual-public-meeting-tomlinson-bridge-in-new-haven)
  — steel girder approaches, vertical-lift through-truss and towers.
- Connecticut 2023 lidar and footprint GIS and OpenStreetMap data:
  see `assets/stages/elm-city/README.md`.

The original architecture pass used source data to anchor original inked
game artwork. The later photo passes below add credited imagery and
public-domain reference photographs and measured drawings.

## Repeatable tests

Run from repository root:

```sh
node tools/check.mjs
node tools/test-elm-city.mjs
node tools/test-world-tour.mjs
node tools/test-elm-detail.mjs
node tools/test-elm-sanctuary.mjs
node tools/test-elm-beinecke.mjs
node tools/test-arena.mjs
node tools/test-match.mjs
```

`test-elm-detail` verifies compressed source, named architecture,
roof/collision geometry, public-hall portal, bridge mesh and street geometry.
It optionally exports the actual Three.js geometry for offline review via
`node tools/test-elm-detail.mjs --mesh /tmp/elm-green-render.json`.
Render that export with Blender CPU:
`blender -b -P tools/render-elm-review.py -- /tmp/elm-green-render.json /tmp/elm-review.png`.
An offline render revealed floating crown bases and overly angular near tree crowns;
these were refined, and the geometry was rendered and inspected again. This offline
render uses quantized vertex colors and does not reproduce the game shader or atlas.

The native simulation tests pass. Chrome for Testing 131 was downloaded
and the actual game was served over a local HTTP server with pinned Three.js
r170. Geographic layers loaded, but GPU process errors, shader validation
failures and a native SIGSEGV prevented a complete graphical playthrough.
This is not visual-quality acceptance. The same mesh data can be inspected
offline, but a GPU test on a supported machine is required before release.

## Outstanding accuracy limits

A complete 1:1 visual digital twin requires usable exterior photographs,
facade elevations, high-resolution roof data, licensed architectural
models and public interior references for the remaining buildings, plus
an actual complete image-based review and in-game traversal on the target
hardware. Source footprints and original architectural styling do not
replace that evidence. No claim of a completed digital twin is made.

## 2023 photo-surface pass

The Connecticut statewide orthophoto, acquired March–April 2023 by Dewberry,
is bundled as 63 WebP tiles aligned with the existing EPSG:6433 geography.
Source: [CT ECO metadata](https://cteco.uconn.edu/download/metadata/CT_ortho_2023_metadata.htm)
and [image service](https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023/ImageServer).
CT ECO is a partnership of UConn CLEAR and CT DEEP. Metadata states no use
restrictions and notes temporal change. Source resolution is 0.25 ft; this
game export is 0.5 m/pixel, covering 6.8 × 5.4 km. Each tile is hashed, and may
be regenerated locally with `python tools/build-elm-ortho.py` (Pillow required).

Terrain and clipped roof triangles share the same north-up photographic
texture. The game retains its existing ink material pipeline, measured geometry,
collisions and bounded streaming. When a tile is unloaded, its textures and roof
geometry are disposed. Existing generated road paint is not drawn over the real
photograph. Imagery includes baked shadows, and roof shape accuracy is still
constrained by the extracted geometry. No aerial photo reveals vertical facades
or floor layouts. This is not an orthophoto-derived full 3D survey.

Center Church's front is now a dedicated four-column portico with a recessed
brick wall, arched openings, cornice and pediment, based on a genuine HABS
photograph and modern photo references in the asset reference directory.
Proportions are estimated from photos, not measured elevations; the original
solid collision footprint is retained. The portico is not a walkable interior.

Native tests verify all 63 photo hashes, projected bounds, roof clipping and
front-edge identification. Exact facade coverage and interior survey coverage
remain incomplete. Do not treat the remaining generic architectural grammar
or the two public interior interpretations as exact present-day replicas.

### United Church historic sanctuary

United Church now uses dedicated interior geometry based on HABS CT-3-1
sheets 1–4 (January 1934), reproduced in the reference asset folder. It has
a collision-enabled public central entry, nave floor, three banks of
wooden pews, raised pulpit, paired stairs, columns, side galleries and a
coffered ceiling. Exterior columns, front pediment and a gable roof use
the historic drawings. The 41 ft 5 in wall elevation is used as a source
dimension; layout is registered to the modern footprint. Individual details,
pew sizes, opening tolerances and the curved ceiling are modeled approximations.
The two vestibule stairways now connect to the galleries. The sanctuary
is a historical interpretation of the public assembly space. Current private
rooms and contemporary furnishings remain unverified.

The [landmark source notes](ELM-LANDMARKS.md) link the plan, sections, elevations
and a 2019 photograph. The dedicated test checks both stair routes, aisle and
pulpit approaches, and the doorway in collision and rendered geometry.
The front facade and sanctuary were reviewed in the stage renderer with
shadows off. This review covers the building and does not constitute a full match.

### Tower and visual review refinement

Offline CPU renders of the runtime geometry with the orthophoto exposed
incorrectly continuous tapering on the Green church towers. Center and
United now use distinct stepped square and octagonal tiers with clock
faces, belfry openings, cornices and tapered spires; Trinity uses a masonry
shaft and Gothic belfry. United Church now uses the drawn 140 ft 2 in height
and a square lower belfry beneath the octagonal clock and lantern tiers.
The review export now includes the actual photographic terrain and roof UVs
with the same tile files used at runtime. The Blender review is not the
full game shader and is not a substitute for a GPU playthrough.
