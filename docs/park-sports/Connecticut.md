# Rustfang · Connecticut destinations

Pick a destination in free roam. These locations use the Elm City world, its road network, building stream and destruction system. Controls below are action names so remapped gamepads also work.

## Waterbury · CoCo Key Water Resort

Drive down CoCo Key Drive from East Main Street or use the Waterbury start. The entrance lets you choose every attraction. Use **Taunt** to cycle, **Horn** to enter and **Jump** to leave. Walking up to a station selects it directly. The driver uses the selected character and variant while riding. The entrance and the nine activity stations work in cruise and on-foot free roam.

| Attraction | How to play |
| --- | --- |
| Shark Slam, Gator Gush, Barracuda Blast | Hold Horn for speed. Race your saved time down three separate chutes to splashdown. |
| Coconut Grove | Float with the current or hold Horn to paddle. Complete circuits to count laps. |
| Parrot’s Perch | Press Horn four times after successive pump splashes to tip the bucket. |
| Coral Reef Cavern | Steer through five floating rings in order. |
| Palm Grotto | Use Horn to run the jets. Taunt switches between the indoor and outdoor pools. |
| Dip-In Theater | Switch between two original animated loops with Horn. |
| Splash Arcade | Hit Horn as the middle light turns green. Wrong hits cost a point. The cabinet saves your high score. |
| Key West Grill | Walk to the counter and use Horn to restore up to one quarter of your armor. Meals have a 45-second cooldown. |

This is a historical game reconstruction at the mapped former street address. The [developer’s description](https://horizondbm.com/portfolio/coco-key-waterbury/) informed the theming and attractions. The building, ride geometry, pool interactions, scenery and camera paths are original. The resort is a water park experience. It does not simulate hotel bookings or reproduce the historical building plan. Slide physics follow a constrained channel with gravity, drag and player boost. The pools, current and slide streams share animated water shading. Sprays, foam and the bucket cascade are visual effects. Climb the two side stairways to explore the Parrot’s Perch bridge. Start the bucket game from the splash pad or lobby.

## Schools

The New Haven and East Haven school starts each include 40 teaching rooms over two floors with ramps, lockers, labs, device stations, keyboards, studios, library, dining hall, auditorium and indoor basketball. The room counts, numbers and internal circulation are designed for gameplay. They are not verified inventories or blueprints. Reference photos informed the materials and gym details.

- [Hillhouse school](https://jameshillhouse.nhps.net/) and [school counseling photo gallery](https://hillhouseschoolcounseling.weebly.com/photo-gallery.html)
- [East Haven architect](https://www.kba-architects.com/projects/education/east-haven-high-school/), [cafeteria](https://ehhscomet.org/5052/features/the-hidden-kitchen-behind-the-scenes-of-the-ehhs-cafeteria/) and [Writing Center](https://easthaven.highschool.news/g/east-haven-ct/n/159/ehhs-english-department-sets-out-help-students-writing-new-writing-center)

Follow the floor medallions through the trophy lobby to the signed corridors. Classrooms have subject displays, work surfaces, projectors and storage. The arts stage, cafeteria counters, classroom equipment and infield hurdles are scenery. The gym wall boards show the school basketball score and reset after the match.

Use the in-world sports controls at a court or field. Hillhouse adds five match sites, including Bowen Field, and the separate Floyd Little track. East Haven adds ten match sites, including four tennis courts. Running tracks are open surfaces without timed race rules. Other corridor schools have neighborhood-scale treatment. They do not all have custom classrooms.

## Route 80 and the Connecticut River

The survey covers the 89 mapped CT 80 ways in the source extract. The pack supplements the existing network with roads within 1,450 m of Route 80 or 1,750 m of the river, and buildings within 950 m or 1,350 m, respectively. Longer roads may extend outside these buffers. It excludes private-access roads, most service ways, small sheds, malformed polygons and areas already modeled. Unmapped or recently changed parcels may differ. The stream retains footprints and estimates missing heights. The 64 wooded estates use game architecture at large, low-density building sites. Site selection does not establish real house type, age or ownership.

The Hartford drives use shared road nodes to reach Cornwall and Pomfret. The two destination starts are at the road ends. Explore on foot toward the foundations marker. Neither settlement has a verified final street. These are historical game destinations and do not imply public access in real life. See the [Cornwall Historical Society](https://cornwallhistoricalsociety.blogspot.com/2014/09/the-truth-about-dudleytown.html) and [Bara-Hack history](https://www.atlasobscura.com/places/the-abandoned-village-of-barahack-pomfret-connecticut).

The two casinos add three tables apiece in separate salons alongside the existing playable floors and performances. The waterfall, clock, lounges and café displays are scenery.

## Map data and rebuild

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The derived geographic database is distributed under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). All coordinates use the Elm City EPSG 6433 metre offsets. Use a Connecticut OSM PBF, the existing river and inland assets, Python, pyosmium, pyproj, Shapely 2, NetworkX, rasterio, numpy and scipy. Run from the repository root.

```sh
mkdir -p assets/stages/elm-city/valley
python tools/valley/survey.py "$CT_PBF" > /tmp/connecticut.jsonl
python tools/valley/pack.py /tmp/connecticut.jsonl
python tools/valley/routes.py /tmp/connecticut.jsonl
python tools/valley/water.py "$CT_PBF"
node tools/valley/test.mjs
node tools/valley/flume-camera.mjs
node tools/river/games.mjs
node tools/river/displays.mjs
node tools/river/test.mjs
node --max-old-space-size=2790 --max-semi-space-size=4 --memory-reducer --optimize-for-size tools/test-park-sports.mjs
```

Run a static server on port 8746 and set CHROMIUM_PATH when needed. Run `CAP_SCALE=1.6 RIDES=1 node tools/valley/capture.cjs` with Playwright and Three.js installed. This captures actual WebGL gameplay frames. The slide uses four simulation ticks per image at 60 ticks per second. Playing these frames at 15 fps preserves game timing and does not measure hardware throughput.
