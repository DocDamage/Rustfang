# Griftworld

Choose **Griftworld** in World Tour for the circus entrance. All 28 entries share one world. The park is 3,200 × 3,200 m (10.24 km²). The surrounding fictional town expands the playable square to 4,160 × 4,160 m (17.3056 km²). Roads skirt each district. Follow the elevated shuttle to the central lagoon and line up with any of the four piers to take a jump.

![Park map](griftworld/Guide.svg)

## Getting there

Start in Downtown to approach from the south, Old Town from the north, Milltown from the west or Boardwalk from the east. Head to either signed entrance on the straight roads 155 m either side of the centre line. Continue straight across the outer ring and the inner ring to the circus district. There is no transfer or loading gate. This town is local to Griftworld and separate from Elm City.

## Outer park

Twelve new circuits surround Panic Pier. Their combined track length with Panic Pier is 16.126 km, excluding the 1.024 km lagoon shuttle. The track profiles include elevated crossings, repeated hills, trestles and multi-lobed bends. Train spacing follows the full 3D path. The trains use fixed route speeds. The scenery and moving cabins can be struck and destroyed.

![Time Share](griftworld/TimeShare.jpg)

The four new ride plazas are Ransom Reef, Clown Heights, Crash Carnival and Spin City. These plazas and the four approaches distribute 40 moving rides across six new mechanisms — freefall towers, swinging ships, chair swings, scramblers, windmills and saucers. The bumper cars are stationary props in drive-through arenas.

![Town entrance](griftworld/TownGate.jpg)

## Original park

![Circus gate](griftworld/Gate.jpg)

| District | Fight space |
| --- | --- |
| Griftworld | Drive between the clown gate and parade elephants, through the striped big top and around breakable seating. |
| Backlot | Cross two soundstages beneath the Plot Hole tank. Oversized movie cameras line the approach. |
| Orbit | Fight between twin rockets, spinning cabins and the ringed planet. |
| Jungle | Climb temple steps and fight under the money tree. |
| Midway | Break the Panic Pier coaster, wheel and spinners. |
| Splash | Drive between the curved flumes, pool and striped cabanas. |
| Frost | Race along the parallel slides and ice formations. |
| Hotels | Fight in the shopping plaza below Default Deluxe. |

The resort uses the existing world damage system. Trim, signs and decorations collapse with their host. Each wheel or spinner is one damage target including its moving cabins. Train cars and track sections take separate hits. Removing a track section takes the affected train out of service. Large ground blasts carve local depressions. Water, map limits and residual rubble remain. The rides are moving combat scenery without passenger controls. Shops and hotels use exterior shells. The soundstages and circus tent have drive-through interiors.

Run `node tools/test-griftworld.mjs` from the game root. It checks six fighters at each start, car movement and damage, destruction of all 6,121 assemblies, collider removal after further simulation, terrain deformation and four throttle-driven hoop jumps.

[After the blast](griftworld/Wreck.jpg) · [Circus](griftworld/Circus.jpg) · [Midway](griftworld/Midway.jpg) · [Lagoon ramp](griftworld/Jump.jpg)


Run `node tools/test-grift-town.mjs` for 115,472 road clearance samples, complete simulated laps, ride motion and eight 1,350 m throttle runs from town into the original park. Run `node tools/grift-guide.mjs` to rebuild the guide from current coordinates.
