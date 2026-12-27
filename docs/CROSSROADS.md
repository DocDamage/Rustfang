# Rustfang | Elm City highways and Lower City

Load Elm City Armageddon in Practice or Match. The regional starts, highway starts and Lower City all use the same Elm City builder. For quick access use Undercliff Road, Heroes Tunnel or Q Bridge. Drive through the marked Lower City entrance by Union Station to enter the underground network. The gate transfers the vehicle to an isolated part of the same simulation without reloading. The fictional rooms are not physically below their surface locations.

## Scale and coverage

The 346 CTDOT ramp records retain their projected centerlines. Individual records can represent branches of a single interchange. Three supplemental joins are separate from the source paths. The regional layer includes 792 elevation tiles at 10 m spacing and 121 aerial tiles targeted around interchanges. The added footprint dataset contains 10,349 records before clearance and overlap filtering. The original city keeps its terrain, with a 180 m transition outside its border. Elevated roads use the existing New Haven decks and modeled Meriden crossings. Other crossings can remain at grade. The terrain model alone cannot establish deck heights. Widths, building heights, signage and scenery are approximations. This is not a survey of every interchange or a complete reconstruction of each neighborhood.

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
node --expose-gc --max-old-space-size=6000 tools/test-ramp-game.mjs
```

The physics test follows each of 386 polylines at one-metre intervals using the vehicle solver and a steering correction. It reports maximum vertical change and fails if horizontal tracking error exceeds three metres. The gameplay test uses throttle and steering for 48 ticks near the start, midpoint and end of each path, checks a round trip through the gate and exercises six-fighter starts. Passing a name pattern to the gameplay test runs only the matching bouts and gate checks. The standalone Crossroads fixtures test individual features separately. Neither suite certifies every possible merge, every lane or free-driving performance.

## Data credits

- [CTDOT State Routes and Local Roads](https://services1.arcgis.com/FCaUeJ5SOVtImake/ArcGIS/rest/services/CTDOT_State_Routes_and_Local_Roads/FeatureServer) for the 2025 road records, including 154 entrance, 148 exit, 37 transfer and seven two-way ramp paths.
- [Meriden GIS Roadcl](https://gis.meridenct.gov/server/rest/services/TrakIT/MapServer/4) for municipal streets including STR-2489 and [address points](https://gis.meridenct.gov/server/rest/services/TrakIT/MapServer/0).
- [Connecticut GIS building footprints](https://geodata.ct.gov/datasets/9b1f400d896845b482463be3b4530f10_0), [CT ECO 2023 imagery](https://cteco.uconn.edu/ctraster/rest/services/images/Ortho_2023/ImageServer) and [CT ECO elevation and surface models](https://cteco.uconn.edu/ctraster/rest/services/elevation).
- Downtown connector and Greenwich border road data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived road data files alignments.js and links.js are provided under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [Meriden Mall](https://www.meridenmall.com/contact), [7-Eleven](https://www.7-eleven.com/locations/ct/meriden/329-chamberlain-hwy-33206) and [CTDOT Heroes Tunnel](https://portal.ct.gov/ceq/dot/scoping-notice/heroes-tunnel-rehabilitation).
