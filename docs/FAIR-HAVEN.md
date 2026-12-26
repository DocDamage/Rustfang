# Fair Haven and Poplar Street

Select **Fair Haven - Poplar St** in the arena list. Choose Practice to start facing north on Poplar,
45 m south of Grand Avenue. Fight uses six starts on the approaches to this same intersection.
The normal Elm City Armageddon start remains available. Both entries use the same full New Haven map.
With the game served locally on port 8080, [open the Practice selection](http://localhost:8080/?arena=Fair%20Haven%20-%20Poplar%20St&mode=practice)
and start the round.

[See the gameplay capture and the five review angles](world-tour/README.md#fair-haven).

## Route and scale

The map keeps the original Connecticut projection (EPSG 6433). Each game unit represents a metre.
For state coordinates E and N, game x is E minus 291000 and z is 205200 minus N.
The centerline is the joined geometry of ways
[17228069](https://www.openstreetmap.org/way/17228069),
[37346272](https://www.openstreetmap.org/way/37346272) and
[39275666](https://www.openstreetmap.org/way/39275666) from the checked-in
[OpenStreetMap extract](../assets/stages/elm-city/osm-context.json.gz).
Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

| Route | Measured along the stored lines | In-game check |
| --- | ---: | --- |
| Southern bend through Lombard | 1,440.77 m | Drive both directions with the production vehicle collision solver |
| Poplar at Grand to the change of street name on the swing span | 785.86 m | Drive past Ferry, the library and Front |
| Poplar at Grand through the full bridge to the east approach | 887.42 m | Continue onto East Grand and reverse |
| River park promenade | 146 m tested | Clear walking lane inside the railing |

From south to north the 11 shared nodes are River, Chapel, Saltonstall, Wolcott, Exchange,
Woolsey, Grand, Clay, Pine, Chatham and Lombard. Northbound arrows follow the one-way tags
from Chapel. Reverse traversal is a gameplay clearance test. Poplar meets Grand at
(1487.010, −25.554) and Ferry meets Grand at (1620.597, −38.266). The six positions, local
pickups and two district markers use those street lines. They do not rescale the map.

## What the sources establish

- **Poplar houses.** Connecticut building polygons and elevations supply the underlying volumes.
  The [New Haven Preservation Trust inventory](https://nhpt.org/poplar-street), especially
  125–129, 134 and 219 Poplar, informed the paired sash windows, clapboards, gable trim,
  stoops, railings and shed hoods. The game applies those details to 119 nearby residential
  candidates, 77 with modeled gable profiles. Steps and landings have collision. Paint,
  door locations, riser counts and individual window arrangements are artistic estimates.
- **Grand and Poplar.** The [historic photos of 248–250 and 254 Grand](https://nhpt.org/grand-avenue-3-821)
  inform the shop windows, projecting fascia, masonry bays and cornices. CT polygons 1162467,
  1214840 and 1209681 are merged street walls. The shop divisions are estimates. The
  [Grand Avenue district](https://www.grandavenuessd.org/parking-lot) identifies the city lot at
  243 Grand. Its layout follows the 2023 orthophoto. The striping, sidewalk widths, sign
  locations, lighting, overhead wires and pole spacing are reconstructed.
- **[Fair Haven Branch Library](https://nhfpl.org/branches/fair-haven-library/), 182 Grand.**
  CT footprint 1160186, the [branch fact sheet](https://nhfpl.org/wp-content/uploads/2019/01/NHFPL-At-A-Glance-Fair-Haven-FY-2018.pdf),
  [entrance photographs](https://www.newhavenarts.org/arts-paper/articles/meet-fair-havens-newest-librarian)
  and [signage study](https://www.groupcinc.com/projects/new-haven-free-public-library-signage/)
  guide the brickwork, glazing, stonework, canopy and signs. A car can nose into the covered entry
  and reverse out. The doors remain solid. The side walls and trim dimensions are estimates.
- **[Grand Avenue Bridge](https://www.hardestyhanover.com/projects/grand-avenue-swing-bridge/).**
  The [historical engineering account](https://teachersinstitute.yale.edu/curriculum/units/2001/5/01.05.05/7)
  gives a 210 ft swing span and a 34 ft roadway. The model uses these dimensions with the mapped
  outline and [reopening photographs](https://www.hardestyhanover.com/ct-insider-new-havens-grand-avenue-bridge-reopening-early-under-budget/).
  The center grade interpolates between rest piers so that a lidar return from the control house
  cannot become a hill in the road. The bridge stays in its road position. The steelwork, lights
  and operator house are visual estimates. The operator house is closed.
- **Quinnipiac River Park.** [Way 43437070](https://www.openstreetmap.org/way/43437070) and
  [Connecticut tile 6-3](../assets/stages/elm-city/ortho/6-3.webp) anchor the shoreline, lawn
  and paths. [Promenade photography](https://www.airial.travel/attractions/united-states/new-haven/quinnipiac-river-park-VkiyCTp7)
  and [trail coverage](https://www.nhregister.com/connecticut/article/5-8-mile-Fair-Haven-Urban-Trail-opens-to-the-11329603.php)
  informed the lanterns, benches and railings. Their dimensions and spacing are estimates.
  Animated water uses the game's 4 m terrain samples. The tide line is approximate.

The photos are visual references. No external photos are bundled in this change.
The geographic scale describes the stored streets and footprints. The neighborhood still lacks
a current survey of every facade and verified floor plans for its interiors. No Fair Haven
interiors are open in this revision. The [downtown interiors](ELM-LANDMARKS.md) are unchanged.

## Verification

Run from the project root with the game's Three.js dependency available.

```sh
node tools/check.mjs
node tools/test-fair-haven.mjs
node tools/test-fair-fronts.mjs
node tools/test-grand-bridge.mjs
node tools/test-elm-river-park.mjs
node tools/test-world-tour.mjs
```

The route test loads the checked-in assets, checks both mesh detail levels, drives the centerlines,
enters the city lot and runs 600 ticks with six fighters. It applies a controlled velocity along
the route. The separate Practice screenshot uses Hellblock under throttle with the chase camera
and HUD. These checks do not establish a frame rate on player hardware.
