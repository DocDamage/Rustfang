# Rustfang · Las Vegas

Choose **Practice → Arena → Las Vegas** to start on South Las Vegas Boulevard by the Bellagio fountains.
Quick Match rotates through 22 districts. Pick any **Vegas •** entry to start in that district.
All 22 share a continuous 118.75 km² map.

| Practice on the Strip | Quick Match downtown |
| --- | --- |
| ![Transformation](geo-strip.jpg) | ![Fremont district](geo-fremont.jpg) |

## Explore the Red Light District

Start at **Practice → Arena → Vegas • Red Light District** and head through the arch on Highland Drive.
The [night tour and in-game gallery](NIGHTLIFE.md) covers 19 venues, including cabarets, lounges,
a record shop, a diner and two poker rooms.

## Play videos on Fremont Street and the Sphere

Choose **Practice → Arena → Vegas • Fremont** or **Vegas • Sphere** for a nearby start.

**Pause → Vegas screens → Play horror on both** starts a rotation of 36 silent scenes.
Use **Fremont horror** or **Sphere horror** to loop a specific clip on either screen.
See the [in-game screenshots, film credits and source rights](HORROR.md).

In a Las Vegas practice session or match, open **Pause → Vegas screens** and choose **Fremont**
or **Sphere**. Pick a local WebM or MP4, then go back and resume. Each screen remembers its own
selection until you reload or quit. Files stay on your device. Use **Restore** to bring back the
bundled clip. Playback loops silently so the radio and combat cues stay audible.

| Fremont Street canopy | Sphere exterior |
| --- | --- |
| ![New Haven flyover above Fremont Street](screen-fremont.jpg) | ![Skidrift playing on the Sphere](screen-sphere.jpg) |
| ![One span removed while its neighbors keep playing](screen-fremont-damage.jpg) | ![Playback around a breach in the Sphere](screen-sphere-damage.jpg) |

**Auto repeat** fits copies of an ordinary video across the surface, synchronized to one playback
clock per landmark. **Full wrap** maps one frame across the entire length or circumference.
Use a wide panorama for this setting. Ordinary clips will stretch, especially along Fremont.
The canopy follows the street grade and shares edge positions and image coordinates across all
eight individually destructible spans. The Sphere keeps the same picture coordinates when a panel
is cut. Only the street-facing side of each screen emits light.

VP9 WebM and H.264 MP4 played in Chromium 143. Codec support varies by browser. If a local file fails
the first-frame check, the previous selection stays in place. The animated LED pattern covers loading
and playback failures. Leaving a district frees the decoder once the last screen mesh unloads.
Returning starts the selected clip again. Pausing the game freezes the current frame.

The bundled shows are silent excerpts of Rustfang's New Haven flyover and Skidrift animation.
Run `sh tools/vegas/video.sh` from the project root with FFmpeg and libvpx to rebuild both WebMs.

## Getting around

| Area | Starts |
| --- | --- |
| South Strip | Welcome Sign, Pinball Hall, Pyramid, Tropicana |
| Central Strip | Fountain Lake, Casino Run, High Roller, Sphere, Fashion Show |
| North Strip | North Strip, Convention Center, Tower, Red Light District |
| Downtown | Arts District, Fremont, Container Park, Neon Museum, Huntridge |
| Across the valley | I-15, Chinatown, Paradise Palms, UNLV |

In Practice and free roam, **Taunt** (J or D-pad down by default) cycles between courier work, food,
repairs, home and the night tour. The arrow gives a bearing and straight-line distance. For services within 18 m, press **Horn**
(H or D-pad up) to interact. For a tour check-in, cross the threshold and tap Horn just inside.

- Pick up a parcel at a district stop. Deliver it for $60. Later jobs send you farther away.
- Spend $9 to refill turbo or $25 to repair armor.
- Return to Paradise Palms for eight hours of rest, armor and turbo. One second advances one game minute.
- Cash, deliveries, the current job and the time at each transaction are saved locally by driver.
  This separate local record is outside the profile backup format.

These activities, prices and traffic are gameplay inventions. Most businesses use roadside stops.
The earlier fictional casino interiors, stunt ramps and straightened boulevard remain available as **Neon Circuit**.

## Damage and streaming

Shots, rams, melee hits and blasts use the existing World Tour damage system. Structures take staged damage,
lose their collision on collapse and leave low physical fragments. Each Fremont canopy span and each of
5,314 raised road and path sections has its own damage state. Trees, signs, the fountain assembly, signals,
benches, lamps, bus stops and local vehicles can be destroyed. Strong ground-level blasts deform dry terrain.
Damage persists when you leave a district and return during the round. A fresh round resets destruction.

### Breach a wall

Select **Practice → Vegas • Pinball Hall** and approach the white frontage on Las Vegas Boulevard.
A strong impact opens the wall where you hit it. Smaller hits accumulate locally. You can drive or shoot
through the breach, hit the other side from inside, or open a separate hole above it.
The rendering and collision system use the same remaining pieces. Damage to the building accumulates
until the whole shell collapses. This works on exterior and mapped courtyard walls, including angled
edges and the curved surfaces of Sphere, Luxor and the STRAT.

| West wall before impact | Same view after leaving and returning |
| --- | --- |
| ![Pinball Hall frontage](Vegas_Front.jpg) | ![West wall breach](Vegas_Return.jpg) |
| **At impact** | **After driving through the opening** |
| ![Fascia cut](Vegas_Breach.jpg) | ![Car inside](Vegas_Inside.jpg) |

Outside the nightlife venues, the first penetrating hit on a building swaps its solid footprint for a thin roof and wall sections.
The cuts have stepped edges. Curved collision uses narrow slices. The simulation retains the damaged shell
until the end of the round. Roof caps and open steel structures such as the Paris tower collapse with
their host. Most holes open into unfurnished shells. The 13 nightlife buildings start with thin walls,
open doors and furnished rooms. The room plans are original game designs.

| Before the blast | After streaming away and returning |
| --- | --- |
| ![Welcome Sign](geo-sign.jpg) | ![Crater and debris](geo-damage.jpg) |

The arena list is available at startup. The game fetches each city on its first selection and shares the data
across its districts. Physics loads building shapes from a 100 m grid
on demand, including remote hits. Unused intact shapes are evicted. Terrain and meshes stream near the cameras.
Automatic low-memory and software rendering use a smaller skin atlas. High quality keeps full-resolution skins.

## Geographic basis and limits

One world unit represents one metre. UTM zone 11N (EPSG:32611) coordinates use
`x = easting - 664500`, `z = 3998000 - northing`. Heights subtract a 550 m datum.
Bounds are −4,000 to 5,500 m east and −8,000 to 4,500 m south. Coordinates are rounded to 0.1 m.
The terrain samples a 10 m grid. These resolutions describe storage precision, not survey accuracy.

The extract contains 53,889 road and path features, 44,268 building outlines and parts, 2,871 surface areas
and 9,337 points. The Fremont roof is replaced by segmented artwork to avoid duplicate collision.

| Source of vertical dimensions for the 44,267 active outlines and parts | Count |
| --- | ---: |
| USGS lidar estimated roof height above local terrain | 43,568 |
| Explicit OSM height | 351 |
| Published dimension for the Bellagio crown and Sphere | 2 |
| Floor count converted to height | 46 |
| Building type or area fallback | 300 |

The packed file has one additional lidar record for the replaced Fremont canopy. Height estimates
use unclassified returns from the [Clark County B22 survey][survey] in [USGS 3DEP EPT][cloud].
The pipeline subtracts the local terrain, samples inside footprint edges and gives each 2 m horizontal cell
one vote on dense roofs. It filters implausible podium heights and tries denser returns for sparse footprints.
The game reads a compact table of heights, roof relief, roof forms and wall colors. It never downloads lidar.
Roof equipment, differing survey dates, vegetation, mixed-use podiums and uneven grades can affect the result.
The point cloud is a sample of the roof surface. It does not identify the architectural top of every tower.

| Bellagio | Wynn and Encore |
| --- | --- |
| ![Bellagio](Vegas_Bellagio.jpg) | ![Wynn and Encore](Vegas_Wynn.jpg) |
| **Sphere** | **Luxor** |
| ![Sphere](Vegas_Sphere.jpg) | ![Luxor](Vegas_Luxor.jpg) |

The artwork uses measured rings and floor counts where available. Visual references include the
[Bellagio tower][bellagio], [Bellagio façades][front], [Wynn and Encore][wynn], [Sphere][sphere],
[Mandalay Bay and Luxor][bay] and the [Pinball Hall of Fame][pinball]. Finishes, windows, roof profiles,
lane widths without tags, deck clearances, ramps, tree species and other landmark details are approximations.
Underground roads and unmapped features are absent. Coverage ends at the rectangle above.

The derived street, place and building databases in `assets/stages/vegas/` are
[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Use the [Geofabrik Nevada extract](https://download.geofabrik.de/north-america/us/nevada.html)
(snapshot nevada-261226.osm.pbf) and the [USGS 3DEP one-third arc-second elevation tile][dem].
The scripts clip, project, quantize and separate building parts from parent footprints.

[dem]: https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n37w116/USGS_13_n37w116.tif

[survey]: https://rockyweb.usgs.gov/vdelivery/Datasets/Staged/Elevation/metadata/NV_ClarkCounty_B22/USGS_NV_ClarkCounty_B22_Project_Report.pdf
[cloud]: https://usgs-lidar-public.s3.amazonaws.com/NV_ClarkCo_2_B22/ept.json
[bellagio]: https://www.skyscrapercenter.com/las-vegas/bellagio-resort-%26-casino/3696/
[front]: https://www.breit.com/wp-content/uploads/sites/23/2022/03/BREIT_Bellagio-Las-Vegas_Case-Study.pdf
[wynn]: https://www.sec.gov/Archives/edgar/data/1174922/000119312524072696/d812056dars.pdf
[sphere]: https://www.arup.com/en-us/projects/sphere/
[bay]: https://mandalaybay.mgmresorts.com/en/amenities/sustainable-hotels-las-vegas.html
[pinball]: https://lasvegasweekly.com/news/2021/jul/15/best-of-vegas-pinball-hall-fame/

## Rebuild

Install GDAL and Python packages osmium, shapely 2, pyproj, numpy, scipy, requests, laspy and lazrs.
Run from the repository root. Allow about 1 GB for the local EPT cache. Regenerate the roof table whenever
the building extract changes. Run all three roof commands before serving the game.

```sh
gdalwarp -overwrite -t_srs EPSG:32611 -te 660495 3993495 670005 4006005 -tr 10 10 \
  -r bilinear -ot Float32 -of ENVI USGS_13_n37w116.tif vegas.bin
python tools/vegas/extract.py nevada-261226.osm.pbf raw.json
python tools/vegas/pack.py raw.json vegas.bin assets/stages/vegas
python tools/vegas/roofs.py assets/stages/vegas ../vegas-ept
python tools/vegas/refine.py assets/stages/vegas ../vegas-ept
python tools/vegas/finishes.py raw.json assets/stages/vegas
```

## Verification

Run `node tools/test-vegas-screen-geometry.mjs` for shared edge positions and UVs at both detail
levels and a partial Sphere cut. Run `node tools/test-vegas-video.cjs` with the same server and
environment settings as the browser test below. It checks frame advancement, damage, streaming,
local file selection, invalid input, the full wrap setting, restoration and decoder cleanup.

With Three.js 0.170.0 installed, run `node tools/test-vegas.mjs` and `node tools/test-neon-circuit.mjs`.
Run `node tools/test-vegas-damage.mjs` for a full walk of the damage and collision index,
including eviction, a remote strike on the Sphere and moving traffic.
Run `node tools/test-vegas-walls.mjs` to cut the midpoint of each wall facet, test shots through openings,
check vehicle passage, attack upper and rear walls, and verify that collapse removes stale collision references.
Serve the repository root over HTTP. Set `GAME_URL` to its origin and run `node tools/test-vegas-browser.cjs`
with Playwright and Chromium installed. Set `THREE_DIR` to a local Three.js package for offline module loading.
Set `CAPTURE` to an existing directory for HUD screenshots.
Set `VEGAS_SHOTS` to an existing directory to capture the seven directed Practice views with the game camera.
The wall test applies a blast through the game damage API and drives the player through with throttle. The browser test drives the menus and uses fixed simulation steps
between rendered frames. It does not measure real-time frame rate.
