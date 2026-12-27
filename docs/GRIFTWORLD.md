# Griftworld

Choose **Griftworld** in World Tour for the circus entrance. The other seven Grift entries open the same continuous square kilometre from different combat starts. Roads skirt each district. Follow the elevated shuttle to the central lagoon and line up with any of the four piers to take a jump.

![Gate](griftworld/Gate.jpg)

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

Run `node tools/test-griftworld.mjs` from the game root. It checks six fighters at each start, car movement and damage, destruction of all 944 assemblies, collider removal after further simulation, terrain deformation and four throttle-driven hoop jumps.

[After the blast](griftworld/Wreck.jpg) · [Circus](griftworld/Circus.jpg) · [Midway](griftworld/Midway.jpg) · [Lagoon ramp](griftworld/Jump.jpg)
