# New York station geometry

Enter with Brake + H. At a shared transfer endpoint, cycle services with Brake + H and press J or D-pad down for the selected platform. Repeated presses cycle available levels and the passage. H boards a service. A selected inspection level does not assign the train to a particular track.

## What is mapped

The 536 subway and commuter stop records load 566 playable platform levels. They reference 1,029 closed platform outlines and 38 centerlines with inferred widths. The latter start with a 1.65 m half-width. The importer widens this where mapped tracks are farther away and clips the deck around a 1.65 m track clearance when the remaining area is usable. These are assumptions, not survey measurements. Counts include shared references. The compiler matches nearby platforms by network, GTFS tags, direction, service labels and proximity. Coordinates use the game's local azimuthal equidistant projection with no distance compression. Curved slabs follow the source polygon vertices. The imported access features include 465 stair runs, 46 elevator points, 32 benches and three vending machines.

Matching is heuristic. Platform widths inferred from lines, nearby tracks and access features at stacked stations need field checks. Stair direction, landings, structural bays, wall locations, finishes, furniture dimensions, lighting and signage are modeled. The two transfer passages and Grand Central hall are approximations. Other mezzanines, back rooms and continuous street-to-platform stair connections are incomplete. Track assignment follows service shapes, so the consist can overlap adjacent structures. These are platform reconstructions, not complete architectural plans.

## Mezzanines and structural components

J or D-pad down also cycles mapped indoor areas. The importer uses public NYCT indoor areas and corridors, filters by footprint proximity, level and access, unions adjacent areas and preserves interior holes. There are 36 unique source outlines associated with 27 records, producing 46 selectable spaces. Some are shared within complexes. The simulation constrains movement to the floor polygon. Turnstiles, lights, signage and supports are modeled fixtures. Their placement and the vertical floor spacing are estimates. Coverage is limited to the available indoor data. The access links are transitions.

[See the in-game destruction pass](destruction/README.md).

## Elevations

The MTA [track LRS](https://data.ny.gov/d/dyuj-5if7) download checked during this build had zero Z ordinates in the centerline, calibration and network layers. The game uses published offsets from local ground at a few stations. These are approximate depths or heights, not surveyed railhead elevations.

| Location | Feet from street | Reference |
|---|---:|---|
| 191 St and Smith–9 Sts | −180 and +88 | [Ask the MTA](https://www.amny.com/nyc-transit/ask-the-mta-march-2025/) |
| Hudson Yards | −125 | [7 extension fact sheet](https://assets1.cbsnewsstatic.com/i/cbslocal/wp-content/uploads/sites/14578484/2015/09/no-7-extension-fact-sheet.pdf) |
| Roosevelt Island | −100 | [63rd Street tunnel](https://www.nycsubway.org/wiki/63rd_Street_Tunnel_and_the_Second_Avenue_Subway) |
| 86 St on Second Avenue | −93 | [Station description](https://en.wikipedia.org/wiki/86th_Street_station_(Second_Avenue_Subway)) |
| 168 St on the 1 | −150 | [New York Transit Museum](https://www.nytransitmuseum.org/wp-content/uploads/2026/03/DEEP-DIVE-REVISED-IND-100-years-3-22-26.pdf) |
| 190 St | −140 | [Station description](https://en.wikipedia.org/wiki/190th_Street_station) |
| 72 St on Second Avenue | −99 | [Station description](https://en.wikipedia.org/wiki/72nd_Street_station_(Second_Avenue_Subway)) |
| 96 St on Second Avenue | −49 | [Station description](https://en.wikipedia.org/wiki/96th_Street_station_(Second_Avenue_Subway)) |
| Lexington Av/63 St | −80 and −100 | [Transit planning history](https://penneyandkc.wordpress.com/new-york-city-transit-planning/) |
| Grand Central lower Metro-North | −40 | [Terminal layout](https://en.wikipedia.org/wiki/Grand_Central_Terminal) |

The remaining heights use local terrain, MTA structure classes, ordinal levels and existing commuter profiles. The vehicle rides 2.8 m above platform grade. Interpolated subway grades and blended commuter approaches preserve the station endpoints. The 4.5% slope target is a game constraint. Intermediate tunnel depths, clearances, water crossings and express tracks still need survey control.

## Damage and tests

Each emitted platform and passage component has its own ID. Light strikes remove the nearest eligible part and heavy impacts affect parts within seven metres. Damage persists in the current world. Surface Grand Central has 293 interior damage owners. Rubble slows driving. Bounds and vehicle support remain after destruction. Surface façades, street entrances, debris, train bodies and running tunnel linings still use their existing systems.

Run node tools/test-nyc-platforms.mjs and node tools/test-nyc-rail.mjs. The first checks every level for area conservation, distinct IDs and two single-object hits. It also samples grades at intervals of at most ten metres. The second exercises combat, boarding, re-entry and two complete commuter trips. [Test output](platform-tests.txt) includes additional regressions. Captures use Rustfang in Chromium with an inspection camera. Only selected scenes were visually inspected.

## Rebuild

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The derived platform database is distributed under ODbL. Place the [BBBike New York extract](https://download.bbbike.org/osm/bbbike/NewYork/NewYork.osm.pbf) as ny.pbf and the [MTA station CSV](https://data.ny.gov/resource/39hk-dx4f.csv?%24limit=1000) as subway.csv under .working/nyc/station. The extract used here is dated 2026-12-26. Live downloads may differ. With the existing transit and commuter binaries and Python osmium, shapely 2.1, numpy and pyproj installed, run python tools/nyc/station_extract.py followed by python tools/nyc/platforms.py and python tools/nyc/mezzanines.py.

## In-game views

![Times Square](PlatformSquare.jpg)
![Penn Station](PlatformPenn.jpg)
![Grand Central](PlatformCentral.jpg)
![190 Street](PlatformDeep190.jpg)
![Hudson Yards](PlatformHudson.jpg)
![Hudson Yards blast](PlatformBurst.jpg)
