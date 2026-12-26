# Rustfang — playable World Tour and secret-boss arenas

[World Tour render gallery](world-tour/README.md) · [New Haven landmark sources](ELM-LANDMARKS.md)

## Continuous maps

These maps replace the prior small World Tour districts in the normal stage
selector. Practice, native vehicle/robot movement, combat, AI opponents,
pickups, destructible movable props, wall collisions and respawns use the
same simulation as the original stages. All coordinates are in metres.

| Stage | Extent | Geography |
| --- | ---: | --- |
| Elm City Armageddon | 6,800 x 5,400 m | Real New Haven source data at 1:1 horizontal scale |
| Timberfall | 2,500 x 2,500 m | Original Pacific Northwest region, eight districts |
| Gilded Apocalypse | 2,000 x 2,000 m | Original Dubai-inspired city, seven districts |

Elm City spans downtown, the Green, Old Campus, Cross Campus, Whalley,
Dixwell, Grand Avenue, Grand Avenue Bridge, Tomlinson Bridge, Union Station
and Wooster Square. It includes 17,724 actual footprints (17,721 measured
representative roof elevations, three outlines with no usable elevation),
2,670 road centerlines, 2,604 OSM context features, a 4 m terrain grid,
1 m impervious surface classification from 23,122 official features,
bridge-surface lidar samples and 35,759 lidar-derived canopy candidates.
Grand Avenue and Tomlinson use source-outline, grade-limited deck profiles
to reject overhead steelwork returns and keep the driveable crossings continuous.
No synthetic building footprints or generic street widths substitute for
the geographic source. Canopy candidates are not individual surveyed trees.
Facade windows, materials and roof finishes are original stylized artwork,
not individual photographic or surveyed reconstructions. The map is a
metric gameplay reconstruction, not a complete photographic digital twin.

Timberfall connects Ironwood Mill, Rainshadow, Blackpine Woods, Stormwatch
Ridge, Cascade Quarry, Canyon Crossing, Breakwater and Ferry Terminal,
with original sculpted terrain, connected routes, river crossings,
forests and coastal terrain. Gilded Apocalypse connects Fountain Promenade,
Central Skyline, Opera Quarter, Souk Courtyard, Grand Mall, Tower Canyon
and Boulevard Loop, with linking streets, water, palms, tiered towers
and additional mixed-use blocks. Dubai is intentionally original, not
an exact real-world GIS replica.

## Runtime

- `src/stages/world/`: fresh world plans, district starts, native stunt pieces
  and original world terrain.
- `src/stages/elm-city/`: compressed geographic data loading and measured
  ground, bridge, footprint, canopy and surface data.
- `src/physics/`: sparse spatial hash, polygon prism and courtyard collision,
  terrain elevation and rectangular boundaries.
- `src/ai/wide-route.js`: bounded lazy A* routes and direct clearance checks.
- `src/render/world/`: streamed terrain and architecture, near detailed
  facades, distant massing, inked material, native arena atlas, batched
  vegetation and road markings. Render geometry is released outside reach.
- `assets/stages/elm-city/`: compressed geographic tiles and source credit.

The three maps have distinct skies, mist and ground shading. The original regions
use terrain-following roads with lane markings, shoulders and animated water.
Timberfall has 13,572 firs, three steel crossings, 65 collidable gables and detailed
shorelines and industrial yards. Gilded Apocalypse has stepped towers, an opera
complex, wind towers, paved courts, palms and lakeside promenades.

The Green has a traced path network and the WWI memorial. Phelps Gate is open
through the college block. Enter United Church and Beinecke in vehicle form.
Transform inside to use the gallery stairs. Most other buildings remain solid.
Citywide measured facades, private interiors, traffic, crowds, city destruction
and complete bridge underpasses remain outside this implementation.
Match and practice gameplay are supported; the campaign is unchanged.
The browser loads the New Haven data once at startup. If source loading
fails the map is omitted rather than replaced by invented geography.

## Secret arenas (unchanged)

The Unpaid Vault and The Margin are still native authored arenas. Their
boss characters, scripted attacks, challenge unlocks, phase logic and moving
arena hazards are handled by separate encounter implementation.

## Verification

From the repository root:
```sh
node tools/check.mjs
node tools/test-elm-city.mjs
node tools/test-elm-detail.mjs
node tools/test-elm-landmarks.mjs
node tools/test-elm-beinecke.mjs
node tools/test-elm-sanctuary.mjs
node tools/test-elm-entries.mjs
node tools/test-timber-detail.mjs
node tools/test-gilded.mjs
node tools/test-world-tour.mjs
node tools/test-arena.mjs
node tools/test-city.mjs
node tools/test-match.mjs
node tools/test-lives.mjs
node tools/test-stages.mjs
```
The World Tour test verifies compressed source hashes, geographic map
loading, six-fighter match simulation, AI path construction and finite
Three.js geometry on all three expanded maps. It is not a full GPU/browser
playthrough or a performance certification. Use a local HTTP server and
select each map in Practice and standard Match for visual acceptance.

## New Haven architecture pass

The follow-up [architecture refinement](ELM-CITY-ARCHITECTURE.md) records
building-specific roof statistics and facade identities, several historic
landmark treatments, two public interiors based on published plans,
bridge superstructures, mapped street markings, validation and remaining
accuracy/visual-testing limits.
