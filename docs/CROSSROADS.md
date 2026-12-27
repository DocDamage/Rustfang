# Rustfang | Elm City highways and Lower City

Load Elm City Armageddon in Practice or Match. The regional starts, highway starts and Lower City all use the same Elm City builder. For quick access use Undercliff Road, Heroes Tunnel or Q Bridge. Drive through the marked Lower City entrance by Union Station to enter the underground network. The gate transfers the vehicle to an isolated part of the same simulation without reloading. The fictional rooms are not physically below their surface locations.

## Scale and coverage

The 346 CTDOT ramp paths retain their projected centerlines. Branches of one interchange may have separate records. The 2025 CTDOT lane and shoulder inventories supply 3,320 cross-section records across the network. Matching uses route identifiers plus geometry because one identifier may occur on multiple paths. Lane widths are converted from feet to metres. Segment midpoints select the nearest matching events. Where an event ends between vertices, the change takes effect at a vertex. The ground shader and deck paint now use separate shoulder offsets from the inside and outside events. The inventory holds the total width, positive-side width and direction per segment. Absent shoulder events contribute zero. A narrower existing slab limits the paint offset while retaining individual lane widths. The asphalt boundary, tapers and medians remain approximations.

The regional layer includes 792 elevation tiles at 10 m spacing, 123 aerial tiles, 1,210 additional clipped street sections near interchanges and bridge approaches, and 10,731 building records before clearance filtering. A surface-minus-ground estimate replaces the default heights on 8,493 building records. The canopy layer stores 28,906 potential tree locations before excluding existing neighborhoods and Meriden. Some nearby streets are painted over the regional terrain. Their parcels, driveways and roadside details are incomplete.

### Interchange details

The inventory includes 77 distinct CTDOT interchange IDs matched by geometry and route name. Of 346 ramp records, 316 have a direct interchange ID match. The remainder keep their original route IDs. Directional signs use 166 matched exit points. The game positions boards 86 m upstream where there is room and suppresses nearby duplicates, giving 150 new signs. The signs represent the exit inventory, not surveyed board placements.

The renderer streams 1,843 guardrail runs within 240 m of ramp paths. The paths come from CTDOT safety hardware. Timber, cable, concrete and metal rails use separate visual treatments. The posts and end treatments are modeled details. These rails are visual only. The bridge inventory supplies span counts, material and design descriptions. Pier candidates divide the crossing by span count and exclude nearby road envelopes. Their exact locations, drainage grilles, joints and bearings are estimates.

### Bridge inventory

The spatial join found 441 inventory footprints intersecting the included road paths. The compressed inventory under `assets/stages/elm-city/region/interchanges.json.gz` lists the classification by structure number in `audit`.

| Inventory classification | Footprints |
| --- | ---: |
| Highway and local roadway bridges | 391 |
| Culvert tops included in deck profiles | 8 |
| Culverts carried in the ground surface | 32 |
| Rail bridges | 3 |
| Pedestrian bridges | 3 |
| Bike path, private road and abandoned road | 3 |
| Heroes Tunnel | 1 |

The 399 road and culvert-top records have 564 carriageway sections, including three divided by route boundaries. There are 517 new sections and 47 overlapping existing sections. Existing geometry remains in place where spans overlap aligned legacy decks. Lane stripes on existing decks use matched measurements when direction, lane count and available width agree. Elsewhere their original cross sections remain in place. The other decks use the road alignment through each polygon. A robust linear fit uses transverse samples of the 2023 lidar maximum surface at 2 m spacing, with targeted 0.5 m resampling where raster gaps occurred. Some short joins interpolate from adjacent spans. Elevations represent estimated pavement heights. A vehicle, tree or truss can bias the return. Approaches, clearances and the auxiliary spans use local grading adjustments. The steelwork, supports and lane ordering are visual interpretations. The inventory does not certify every physical crossing in Connecticut. Other limitations include vegetation inferred from surface heights, abrupt changes at road boundaries, and ground textures that can show through a crossing. The road beneath each overpass and the auxiliary bridges are not independently surveyed. The 32 ground-surface culverts have no modeled drainage bore.

Notch Road uses separate lidar ties on eastbound and westbound I-691. Route 127 uses the lower pavement sampled beside the Merritt overhead for culvert 06816. The Route 15 span above it is 00753. Centerline coordinates retain metre scale throughout.

### Approach checks

The surface sampling pass considered both ends of 564 carriageway matches. It used the median of five transverse samples at stations 3–24 m from the abutment. Candidates required four stations, a fitted absolute grade at most 10 percent and a median residual at most 0.21 m. It produced 826 candidate tangents. The game limits the correction around the original line between deck and terrain. Local profiles handle steep mismatches where a raster represents a lower crossing.

All 1,034 ends on the 517 added carriageways now have a connection. Of these, 770 use sampled profiles, 253 use terrain ties, seven extend beyond the original data cuts and four share a continuous section boundary. The 47 overlaps with the existing Elm City decks retain their original geometry. See `p.crossings.transitions`, `p.crossings.seams`, `p.crossings.extensions` and `p.crossings.through`.

| Crossing | Work at the previous boundary |
| --- | --- |
| 00135, I-95 | Extended both carriageways 622 m along CTDOT alignments to the Stratford side. Each includes the remaining bridge deck and shore approach. |
| 00327, US 1 | Continued 300 m through Washington Bridge and the west abutment. |
| 00186 and 00761 | Linked consecutive sections on I-95 and Route 15 at the shared station and elevation. Each pair uses a common edge so the renderer does not insert a false expansion joint. |
| 01831 | Connected I-691 west with 100 m of the Route 66 alignment. |
| 03835 | Continued Route 40 for 108 m on the adjoining 40-S-9 alignment. |
| 00789 | Extended Upper State Street 124 m over the parkway and onto adjoining ground. |
| 00136 | Joined the last 3.796 m of 95-S-115 to a shared mainline vertex at an estimated 24.63 m elevation. The fitted 144 m through profile crosses above the lower ramp. |

The continuation file includes eight ground insets at 2–4 m spacing, surface profiles derived from Connecticut 2023 returns, five additional street polylines and 382 building footprints with height estimates. Inset heights blend into the original terrain. The ground model represents the lower road under the crossing. The elevated surface, including spans above water, uses separate render and collision sections. Surface fits reject high returns and smooth the grade near each join. These are reconstructed elevations, not as-built survey measurements.

Moses Wheeler uses the [fabricator's 14-span layout](https://www.canambridges.com/projects/moses-wheeler-bridge/). The span spacing, girder depths and pier sizes are estimates. Washington Bridge uses the [National Register description](https://npgallery.nps.gov/GetAsset/72ea7edb-743f-4d7f-b476-102685c25a4b#page=6) for the five open-spandrel arches, six ribs per arch and 151-foot double-leaf crossing. The two deck houses and truss details are visual approximations. The bascule waits for clear approaches before bringing down the vehicle gates. Both leaves turn through 1.18 radians, with the deck colliders following the same hinges. The 82-second game cycle is fictional. Ground and aerial sources are the [CT ECO elevation services](https://cteco.uconn.edu/ctraster/rest/services/elevation) and [2023 orthophotos](https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023/ImageServer).

## Highway world

The primary alignments retain projected coordinates in metres. X is easting minus 291000 and Z is 205200 minus northing in EPSG 6433. Sign distances start at the beginning of the included path. They are not official mileposts.

| Corridor | Included length |
| --- | ---: |
| I-95 through Milford and Branford | 36.605 km |
| I-91 from New Haven through Meriden | 34.029 km |
| CT 15 from Greenwich through Meriden | 109.376 km |
| CT 34 from Derby with downtown connection | 21.061 km |
| US 1 from Milford through Branford | 38.303 km |
| CT 10 from New Haven through Hamden | 22.875 km |

Drive faster than 19 m/s ahead of a patrol car to trigger a pursuit. Tanker impacts use the game's delayed fuel explosions. The original Q Bridge retains its breakable sections and has an additional maintenance level. The twin Heroes Tunnel tubes follow the parkway for 365.76 m. These structures are gameplay interpretations. Lane widths, scenery, commercial fronts, construction and ordinary traffic are authored. Civilian traffic follows paths and recycles at the ends. It does not plan arbitrary turns at intersections.

## Meriden

Undercliff Road follows all 41 municipal vertices from Chamberlain Highway to the cul-de-sac. The elevation model blends into the regional terrain over the perimeter, with graded entrances at the mall and store. The surrounding 2.75 by 1.5 km area uses 66 aerial tiles and 597 retained building records. The mall uses the main measured outline with an authored concourse, storefronts and raised galleries. The convenience store and separate fuel island use the mapped parcel and imagery. Interiors and merchandise are fictional.

From I-691 eastbound, the Chamberlain exit leads toward the store. Go north on Chamberlain over the motorway to Undercliff. Westbound traffic can leave at Lewis Avenue for the mall. The opposite movements use the Chamberlain westbound and Lewis eastbound entrances. Four traffic paths traverse these connections. Separate upper decks span the Chamberlain and Lewis crossings. CTDOT ramp identifiers are internal route records and do not represent the numbers printed on exit signs.

## Lower City

The upper row connects the subway, society vault, garages, sewers and harbor. Each has a link to the lower row, which joins the trolley yard, buried district, bunker, fight club and lab. Strike the water barriers to flood a chamber. Break through the society doors to reach the transformation shrine. Trolley tokens repair armor. Standard Fight Club bouts force robot form and the Lab strengthens a rival and changes its form. These are basic encounters. The spectators and research vehicles are scenery. The tournament bracket, bespoke boss AI, and operating bunker machinery remain unfinished.

## Verification

```sh
node tools/test-route-distance.mjs
node tools/test-meriden.mjs
node tools/test-ramp-driving.mjs
node tools/test-crossroads.mjs
node tools/test-stages.mjs
```

Run the integrated tests separately on a machine with enough memory for the full city.

```sh
node --max-old-space-size=6000 tools/test-highway-physics.mjs
node --max-old-space-size=6000 tools/test-elm-decks.mjs
node --max-old-space-size=6000 tools/test-elm-continuations.mjs
node --expose-gc --max-old-space-size=6000 tools/test-ramp-game.mjs
```

The physics test follows 386 original polylines and eight new continuation paths at one-metre intervals using the vehicle solver and a steering correction. It reports maximum vertical change and fails if horizontal tracking error exceeds three metres. The deck test places the car near both ends and at the midpoint of each matched carriageway and checks forward motion for 32 ticks with civilian traffic isolated. The continuation test drives across each former cut in both directions with the normal controller and checks height, movement and contacts. It also checks the through alignment independently at the merge. The gameplay test uses throttle and steering for 48 ticks near the start, midpoint and end of each path, checks a round trip through the gate and exercises six-fighter starts. Passing a name pattern to the gameplay test runs only the matching bouts and gate checks. The standalone Crossroads fixtures test individual features separately. Neither suite certifies every possible merge, every lane or free-driving performance.

## Data credits

- CTDOT [interchanges](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_Roadway_Classification_and_Characteristic_Data/FeatureServer/35), [exits](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_Roadway_Classification_and_Characteristic_Data/FeatureServer/20) and [roadside hardware](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_Roadside_Safety_Hardware/FeatureServer/0).

- CTDOT 2025 [lanes](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_Roadway_Classification_and_Characteristic_Data/FeatureServer/21) and [shoulders](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_Roadway_Classification_and_Characteristic_Data/FeatureServer/25).
- [CTDOT bridge polygons](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_Bridges/FeatureServer/0) and [Connecticut Highway Log](https://portal.ct.gov/dot/-/media/dot/policy/hwylog/highwaylog_final.pdf).
- [CT ECO maximum surface heights](https://cteco.uconn.edu/ctraster/rest/services/elevation/MaxSurfaceHeight_2023/ImageServer).

- [CTDOT State Routes and Local Roads](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_State_Routes_and_Local_Roads/FeatureServer) for the 2025 road records, including 154 entrance, 148 exit, 37 transfer and seven two-way ramp paths.
- [Meriden GIS Roadcl](https://gis.meridenct.gov/server/rest/services/TrakIT/MapServer/4) for municipal streets including STR-2489 and [address points](https://gis.meridenct.gov/server/rest/services/TrakIT/MapServer/0).
- [Connecticut GIS building footprints](https://geodata.ct.gov/datasets/9b1f400d896845b482463be3b4530f10_0), [CT ECO 2023 imagery](https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023/ImageServer) and [CT ECO elevation and surface models](https://cteco.uconn.edu/ctraster/rest/services/elevation).
- Downtown connector and Greenwich border road data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived road data files alignments.js and links.js are provided under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [Meriden Mall](https://www.meridenmall.com/contact), [7-Eleven](https://www.7-eleven.com/locations/ct/meriden/329-chamberlain-hwy-33206) and [CTDOT Heroes Tunnel](https://portal.ct.gov/ceq/dot/scoping-notice/heroes-tunnel-rehabilitation).

## In-engine views

The images below use Hellblock in the integrated Elm City simulation and the low-quality WebGL renderer with a free camera. These are development views with limited draw distance.

| Crossing | View |
| --- | --- |
| Chapel Street | ![I-91 and Chapel Street](elm-city/Chapel.jpg) |
| Lewis Avenue | ![Separate I-691 carriageways](elm-city/Lewis.jpg) |
| Notch Road | ![I-691 over Notch Road](elm-city/Notch.jpg) |
| Chamberlain Highway | ![Chamberlain Highway and the ramps](elm-city/Chamberlain.jpg) |

### Approach and roadside captures

| Location | In-game view |
| --- | --- |
| Route 15 south near Exit 32A | ![Parkway signage and rails](elm-city/Approach-ParkwayExit.jpg) |
| I-691 east near Broad Street | ![Broad Street exit](elm-city/Approach-BroadStreet.jpg) |
| Meriden interchange | ![Meriden crossing](elm-city/Approach-Meriden.jpg) |
| Route 15 above Route 127 | ![Parkway overpass](elm-city/Approach-Parkway.jpg) |

### Continuation captures

| Location | In-game view |
| --- | --- |
| US 1 over the Housatonic | ![Washington Bridge](elm-city/Deck-Washington.jpg) |
| I-95 over the Housatonic | ![Moses Wheeler Bridge](elm-city/Deck-Wheeler.jpg) |
| 95-S-115 | ![Ramp meeting the carried mainline](elm-city/Deck-Merge.jpg) |
| Upper State Street | ![Upper State Street above the parkway](elm-city/Deck-UpperState.jpg) |

## East Haven Center to Momauguin

The four new Elm City starts are East Haven Center, Momauguin, East Haven Town Beach and Cosey Beach Avenue. The shared route via CT 100, CT 142, CT 337 and Coe Avenue reaches Cosey Beach Avenue after 3,486.67 m from the selected Green junction. The extension keeps the existing metre-based projection and adds 136 street paths totaling 44,436.71 m. The map includes 18 terrain tiles sampled at 4 m intervals and matching aerial tiles.

[CTDOT routes and local roads](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_State_Routes_and_Local_Roads/FeatureServer), [Connecticut building footprints](https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0), CT ECO elevation and imagery inform the geometry. The integrated extension adds 3,546 building footprints, 1,441 fitted pitched roofs and 10,716 canopy points after filtering. Heights, lane widths, grade transitions, building finishes and park furnishings are reconstructions. The model omits some local streets and most interiors. It does not establish surveyed vertical accuracy.

Run these checks from the repository root with Node and the stage assets present.

- `node --max-old-space-size=4200 tools/test-east-haven.mjs` checks shared junctions, street traversal and car inputs at three points per street.
- `node --max-old-space-size=4200 tools/test-washington.mjs` exercises two complete opening cycles, occupancy holds and restoration of road collision.
- `node --expose-gc --max-old-space-size=4200 tools/test-ramp-game.mjs` runs the route controls, transfer and combat checks.

[Green](elm-city/TownGreen.jpg) · [Beach pavilion](elm-city/Pavilion.jpg) · [Open bridge](elm-city/Lift.jpg)
