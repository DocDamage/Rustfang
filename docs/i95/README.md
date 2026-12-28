# New Haven to the Bronx on I-95

[Watch the 47-second drive and interior reel](I95-traffic.mp4) · [Browse the venue screenshots](images/) · [Get the recorded samples](ride.json.gz) · [Six New York clubs](New-York-clubs.md) · [Club archives](Club-archives.md)

## What the tests cover

The southbound Hellblock run starts in New Haven before the Pearl Harbor Memorial Bridge and ends in the Bronx beyond the Pelham line. The route crosses both the Milford and Byram map joins in one connected world. There is one initial placement. Steering and throttle go through the normal 60 Hz simulation with seed 42, no opponents and ambient traffic enabled. This is a free drive, without a match time limit.

The recorded pass covered 99,140.47 metres of mainline progress in 227,606 ticks (1 h 3 min 13.43 s). No wall contacts or respawns occurred. Five brief damage events took armor from 340 to 332. It recovered each time and finished at 340. Peak tracking error from the selected lane was 1.07 m. The regional roster had 7,067 vehicles, with local traffic simulated in detail and distant vehicles advanced in batches. The separate NYC fleet streams in near the borough. All 1,828 replay samples had nearby traffic. Other cars can still crash and damage roads.

[Track log](drive.csv) has one sample per second plus the finish. Positions use the connected game grid in metres. The drive footage is an edited WebGL replay using poses and nearby traffic sampled from the simulation. Camera, weather presentation and time of day are set for capture. It is not a recording of a real-time frame rate. Player and regional traffic positions come from the log. NYC local vehicle liveries are estimated from their fleet slots. The replay does not reconstruct particles or the full damage history.

## Road checks

| Inventory | Scope | Result |
| --- | --- | --- |
| [CTDOT](connecticut.csv) | 12 municipalities, both directions, 2025 route year | 24 mainline sections, 107 entrance ramps, 104 exits and 13 transfers |
| [New York](new-york.csv) | OSM I-95 through the Bronx approach, including connected motorway links | 110 motorway ways and 80 link ways |
| [Junctions](junctions.csv) | OSM junction nodes on the mainline and secondary branches | 133 nodes, including 108 numbered mainline approaches |

The Connecticut comparison uses the [CTDOT state routes and local roads service](https://catalog.data.gov/dataset/ctdot-state-routes-and-local-roads) and the instantiated game's road paths. The northbound legacy section is called I-95 in the game. Maximum distance from a source point to its corresponding game ramp is 0.347 m. The New York comparison uses [Geofabrik](https://download.geofabrik.de/north-america/us.html) state extracts, checks county deck IDs, and includes city motorway geometry at the join. Its maximum ramp offset is 0.19 m. Points are checked at intervals no larger than 3 m and include source vertices.

Two mainline ways on the Byram River, 9745160 and 218541942, are tied to the CTDOT boundary endpoints instead of duplicating the end of the OSM bridge. Their maximum offsets are 8.955 and 15.197 m. The common attachment point is intentional. The [New York Thruway exit list](https://www.thruway.ny.gov/travelers/interchange-exit-listing) also distinguishes directional exits, including 14 southbound and 17, 20 and 22 northbound. Mainline signs use signed OSM departures and carriageway headings. The game associated 106 existing boards with numbered approaches and added two. The maximum lateral source-junction to road offset was 9.05 m before longitudinal sign placement. Both the southerly county approach and the native Bronx road are included when locating Exit 14.

All 304 ramp and transfer records also passed three short collision tests each, for a total of 912 starts. The capture test loads [probe coordinates](probes.json) derived from the real map at 10%, 50% and 90% of each source line. It rolls a vehicle collider for 16 ticks at an initial 12 m/s in digitization order and requires more than two metres of forward progress. This checks stalls at individual positions. Digitization order can differ from traffic flow.

These counts represent source records, not unique exit numbers. Geometry coverage does not prove every turn is legal or every ramp traversable with a vehicle. The full controls test stays on southbound I-95. The comparison does not include every alternate highway, internal service road, construction diversion or every exit inside New York City.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL. Connecticut road records courtesy of CTDOT. Preserve attribution with derived data.

## Interiors

Use the named district starts in the connected world. All rooms are built in place, with no separate scene load. The entrance, bar, stage, seating and two rear rooms share the world collision system. Interior dimensions are designed around Rustfang's 4.4 m robot. Parcel positions and orientations are approximate, based on OpenStreetMap, nearby buildings and Census address interpolation. These are game interpretations. The historical labels and map pins do not imply present-day operating status.

| Location | Public reference and design choices |
| --- | --- |
| Centerfolds, Berlin Turnpike | [Closure report](https://patch.com/connecticut/berlin/controversial-adult-nightclub-berlin-closes) and [1861 Berlin Turnpike listing](https://www.commercialcafe.com/commercial-property/us/ct/berlin/1861-berlin-tpke-1/). Island bar, draft taps, dining booths. The later listing is a reference for the property, not evidence of its exact historical layout. |
| Mr. Happy’s, Waterbury | [Venue gallery](https://www.mrhappyscafect.com/image_gallery). Illuminated platform, columns, red ceiling lighting, wall screens, pool table and lounge areas. |
| Ruby’s II, Black Rock | [Venue description](https://www.rubys2.com/about-us). Two stages, three pool tables, counter games and a separate party room. |
| Scores, New Haven | [Former clock factory](https://www.ctpost.com/news/article/New-Haven-strip-club-agrees-to-leave-site-drop-13842342.php). Historical reimagining with masonry, a clock and a runway. |
| Other stops | Keepers, Mystique, [Zebra Club](https://www.zebraclubbridgeport.com/), Nikita’s, Bishops Corner, Pleasant Moments, Rumours, Gin Dee’s and Gallery at Beamers. Designed interiors using shared modular fixtures. |

Room positions, materials, signs, unseen areas and dimensions are art direction. No venue photographs are bundled. Interactive pool, bar service, performances and a complete historical reconstruction are outside these environment changes.

## Reproduce

Use Node 24 from the repository root. Use a local scratch folder for the replay and survey files. The audit additionally uses Python, pyosmium, Shapely 2, NumPy and pyproj. Download Connecticut and New York OSM PBFs from Geofabrik into scratch as ct.pbf and ny.pbf. New releases of the source datasets may change the counts. Review differences before checking in regenerated data.

```sh
node tools/i95/check-survey.mjs
mkdir -p /tmp/i95
node --max-old-space-size=5500 tools/i95/drive.mjs /tmp/i95/ride.json
node tools/i95/trace.mjs /tmp/i95/ride.json
node --max-old-space-size=5500 tools/i95/export.mjs /tmp/i95
root=$PWD
(cd /tmp/i95 && python "$root/tools/i95/ctdot.py" && python "$root/tools/i95/survey.py" ct.pbf ny.pbf)
python tools/i95/audit.py /tmp/i95
```

All 13 entrances passed the five clearance targets. Signed departures, collision probes and room reachability are checked again on each capture.

For the browser run use Playwright, Chromium with WebGL and Three 0.170.0. Serve the repo locally on port 8777. Set CHROMIUM_PATH and THREE_DIR as needed. The capture test first runs a clearance search with the robot collider and actual movement solver. Each edge is one metre long. This checks reachability, not animation, combat or camera clearance.

```sh
TRIP_CAPTURE=/tmp/i95/frames node tools/i95/capture.cjs docs/i95/ride.json.gz
```
