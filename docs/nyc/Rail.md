# New York rail combat

Start at **NYC · Penn Station**, **NYC · Metro-North**, **NYC · Grand Central Madison**, **Queens · Jamaica Station** or **Brooklyn · Atlantic Terminal**. Approach a commuter sign for LIRR or Metro-North. At Penn, you can also cycle between LIRR and subway service inside the Seventh Avenue end of the concourse.

| Control | Action |
|---|---|
| H or D-pad up | Board at a sign. On a moving train, request the next connected leg. |
| Steer | Select a route and next station while boarding. The commuter countdown resets after each selection. |
| Accelerate | Depart early or drive forward in the station. |
| Brake + H | Enter the station from the street. At a shared transfer end, cycle the available platform groups. |
| J or D-pad down | At a transfer end enter the selected platform. Cycle stacked levels or return to the passage. |
| Hold brake at arrival | Enter the destination station directly. |
| Guns or light attack | Start a drone encounter. Fire forward at the nearest hostile rider or drone. Steer to strafe the walls. |
| Fire or heavy attack | Blast a section of the station. Hold rear view to fire behind. |
| Shield | Block incoming fire until the shield drains. Release to recharge. |
| Jump | Exit at a boarding zone or cancel boarding before departure. |

## Coverage and scale

The commuter importer retains 326 directed links between 25 LIRR and 15 Metro-North locations inside the city. They come from trips with consecutive in-city stops and usable path geometry. Routes retain the source shape and metre-scale distances. A line name refers to the service, even when its external terminus is beyond the game map. No outside-city extension, fares, live schedules, NJ Transit or Amtrak service is included.

The 491 grouped subway entrances and 40 commuter locations support combat. [Platform data, elevations and limitations](Platforms.md) covers the 536 stop records, individual damage and new captures. The two Midtown passages retain their original horizontal axes. The vehicle rides on the roof of a three-car consist. Station entry and boarding are transitions.

## Earlier in-engine captures

![Metro-North crossing the Harlem River](RailNorth.jpg)
![LIRR near Jamaica](RailJunction.jpg)
![158th Street clearance check](RailClearance.jpg)
![Penn before impact](RailBefore.jpg)
![Blast in the Penn Station concourse](RailImpact.jpg)
![Passage after damage](RailRemains.jpg)
![Shield in the Times Square passage](RailTimes.jpg)
![LIRR boarding](RailBoard.jpg)

See [test results](rail-tests.txt). Captures use Rustfang's WebGL renderer and live simulation, with chase and inspection cameras. The tests sample each commuter link and run complete rides on two of them.
