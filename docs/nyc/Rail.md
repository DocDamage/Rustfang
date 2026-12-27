# New York rail combat

Start at **NYC · Penn Station**, **NYC · Metro-North**, **NYC · Grand Central Madison**, **Queens · Jamaica Station** or **Brooklyn · Atlantic Terminal**. Approach a commuter sign for LIRR or Metro-North. At Penn, you can also cycle between LIRR and subway service inside the Seventh Avenue end of the concourse.

| Control | Action |
|---|---|
| H or D-pad up | Board at a sign. On a moving train, request the next connected leg. |
| Steer | Select a route and next station while boarding. The commuter countdown resets after each selection. |
| Accelerate | Depart early or drive forward in the station. |
| Brake + H | Enter the station from the street. At a shared transfer end, cycle the available platform groups. |
| Hold brake at arrival | Enter the destination station directly. |
| Guns or light attack | Start a drone encounter. Fire forward at the nearest hostile rider or drone. Steer to strafe the walls. |
| Fire or heavy attack | Blast a section of the station. Hold rear view to fire behind. |
| Shield | Block incoming fire until the shield drains. Release to recharge. |
| Jump | Exit at a boarding zone or cancel boarding before departure. |

## Coverage and scale

The commuter importer retains 326 directed links between 25 LIRR and 15 Metro-North locations inside the city. They come from trips with consecutive in-city stops and usable path geometry. Routes retain the source shape and metre-scale distances. A line name refers to the service, even when its external terminus is beyond the game map. No outside-city extension, fares, live schedules, NJ Transit or Amtrak service is included.

The 491 grouped subway entrances and 40 commuter locations support transit combat. Station access is a transition into a driving space. The two Midtown passages follow their mapped horizontal axes. Other locations reuse a 117 m platform module oriented along a feed path. Floor, wall, platform and ceiling damage is grouped in eight-metre sections. Signs and fixtures break with their sections. Rubble slows driving, and damage lasts for the current level. The Grand Central surface hall uses 57 damage owners for its interior. A hit does not fracture each individual tile, and the movement bounds remain even after walls break.

The train ride carries the combat vehicle on the roof. The subway uses a fixed gameplay layer. Commuter trains estimate their vertical position from terrain, local rail layers and road tunnel clearances. Generic station dimensions, three-car models, station depths, access points and grade transitions are approximations. A shift between station and train layers is visible. The map is not a surveyed replica of each station.

## In-engine captures

![Metro-North crossing the Harlem River](RailNorth.jpg)
![LIRR near Jamaica](RailJunction.jpg)
![158th Street clearance check](RailClearance.jpg)
![Penn before impact](RailBefore.jpg)
![Blast in the Penn Station concourse](RailImpact.jpg)
![Passage after damage](RailRemains.jpg)
![Shield in the Times Square passage](RailTimes.jpg)
![LIRR boarding](RailBoard.jpg)

See [test results](rail-tests.txt). Captures use Rustfang's WebGL renderer and live simulation, with chase and inspection cameras. The tests sample each commuter link and run complete rides on two of them.
