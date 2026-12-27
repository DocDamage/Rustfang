# Griftworld and Orlando

Choose **Griftworld** in World Tour. The 24 park entries and four Orlando starts load one continuous world. The exterior street network replaces the previous fictional town. Its 15 × 16 km coverage includes the 3.2 × 3.2 km fictional park. The game uses one metre per world unit. Orlando is a regional reconstruction, with approximate elevations and building treatments. The extract does not cover every city neighborhood.

![Orlando region](griftworld/Orlando_Coverage.png)

## Getting around

The Orlando starts are Downtown, Church Street, Sand Lake Road and International Drive. Follow the entrance approaches to the eight Griftworld gates. Both southern gates join International Drive. The western gates connect to Sand Pines Estates Boulevard and Dowdy Court, the eastern gates to Major Boulevard and Belz Parkway, and the northern gates to Winder Lynne Lane and Oak Chase Court. Gate roads and the east causeway are fictional connections. The exterior uses [Orlando data described here](../assets/stages/orlando/README.md).

![East approach](griftworld/Causeway.jpg)

## Boarding

Tap the horn beside a **BOARD** sign or a bumper car. The default keys are **H** and **D-pad up**. Tap again for a return to the boarding area or use **Jump** to eject. The player rides in their current form on top of the moving vehicle. Trains and flat rides run automatically. Steer, accelerate and reverse on bumper cars. Each flume releases the rider at the pool. A destroyed train car, track, flume or supporting ride interrupts the trip.

![Afterburn](griftworld/Ride.jpg)

There are 249 boarding choices. These include 13 coasters, the Sky Shuttle, 69 other moving rides, six flume lanes and 160 individually controlled bumper cars. The coaster circuits have 16.126 km of combined track. A damaged track section removes its train. Seats on the same ride share the ride's destruction state.

![Park layout](griftworld/Guide.svg)

## Interiors

Drive through the central doorway of a hotel or store. On the cyan pad, tap the horn to ascend or hold brake while tapping to descend. Floors wrap at both ends. The 27 buildings have 152 accessible levels, with shop displays, counters, lounge furniture and guest rooms. Furnishings can be destroyed independently by floor and are removed when their host collapses. Soundstages and bumper halls have lighting trusses and score booths. The surrounding city has 926 procedurally fitted ground-floor galleries. Other city buildings use exterior shells.

![Suite](griftworld/Suite.jpg)

## Reproducing the checks

From the repository root, use a modern Node runtime with fetch and DecompressionStream.

- `node tools/test-grift-passengers.mjs` checks boarding and movement at every attraction, ejection on damage and all hotel and store lifts.
- `node --expose-gc --max-old-space-size=2150 tools/test-griftworld.mjs` checks 28 six-fighter bouts, destruction, terrain deformation and four lagoon jumps. The park-only bouts use the isolated park geometry. The city bouts and destruction sweep use the full geographic data. Add `--damage` to skip bouts.
- `node tools/test-grift-town.mjs` checks park roads, eight connectors, full train circuits, flat ride motion and throttle runs. The car is reoriented at the turn from each connector onto its gate boulevard.
- `node tools/grift-guide.mjs` updates the park plan. `node tools/orlando-guide.mjs` writes the regional overview to `/tmp/Orlando_Coverage.svg`.
