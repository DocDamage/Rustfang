# Rustfang stage assets — implementation status

## Playable arena modules

Four authored stages are implemented in `src/stages/` and selectable in the
existing arena selector in practice and standard match modes.

| Stage | Layout | Footprint | Pieces | Interactive props |
| --- | --- | ---: | ---: | ---: |
| Timberfall | Ironwood Mill combat district | 280 × 280 m | 30 | 18 |
| Gilded Apocalypse | Original Dubai-inspired boulevard/fountain district | 280 × 280 m | 44 | 18 |
| The Unpaid Vault | Circular vault/three shutter lanes | 260 × 260 m | 50 | 14 |
| The Margin | Ink workshop/rehearsal lanes | 240 × 240 m | 33 | 12 |

Each has six authored, connected street-level starts, 12 accessible pickups,
three practice dummies, native collision, ramps, pads, bars, destructible/pickup
props as supported by the existing arena simulation, and fresh match state.
`src/render/stages/` defines original floor art, finishes, boundary geometry
and skyline dressing. Solid scenery does not use the city's tower destruction
or sinking simulation. The theme meshes share the arena piece collision geometry.
The two world-tour modules are **playable districts**, not the planned full
continuous 2–2.5 km worlds. No exact Dubai map claim is made.

The boss arenas are selectable for development/practice now. The story challenge,
boss actors, phase attacks, unlock criteria, moving shutters and shifting ring
mechanics belong to the encounter code and are intentionally not implemented here.
The Margin's three marked floor lanes are permanent art, not attack hazards.

## Verification

Run `node tools/test-stages.mjs`: 36 assertions covering map registration, starts,
ground clearance, pickup and prop positions, connected AI routes, barriers,
600 live simulation ticks per map and clean rebuilds.
The existing arena tests and static checker also pass. Stage geometry was built
using Three.js r170 and checked for finite position attributes.
Interactive GPU/browser playthrough and performance are still to be verified.

## Planned wider world

The existing street grid covers 306 m, city sinking uses nine fixed blocks,
and the collider spatial hash is a fixed-size grid. Do not treat an authored
280 m district as a full continuous city.

See [World Tour design](Rustfang_World_Tour_Level_Design.md) and
[secret-boss design](ROSTER-22-SECRET-BOSSES.md).

## Elm City geographic master

The real New Haven data is checked in under
[assets/stages/elm-city](../assets/stages/elm-city/README.md). 6.8 x 5.4 km
at source-meter scale, 17,724 official footprints, 17,721 representative
lidar roof estimates, 2,670 official road features, 2,604 OSM features,
63 tiles with actual terrain samples. Required geographic names are validated.
[Preview HTML](../tools/elm-city-preview.html) is a separate visual inspector.
Do not mark Elm City as playable or claim a complete 1:1 replica: the master
is real metric geometry with measured-height massing, not surveyed façades,
bridge decks or street surfaces. A full-size stage engine is not included.
