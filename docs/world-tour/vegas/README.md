# Rustfang · Las Vegas

Choose **Practice → Arena → Las Vegas** to start on South Las Vegas Boulevard by the Bellagio fountains.
Quick Match rotates through 21 districts. Pick any **Vegas •** entry to start in that district.
All 21 share a continuous 118.75 km² map.

| Practice on the Strip | Quick Match downtown |
| --- | --- |
| ![Transformation](geo-strip.jpg) | ![Fremont district](geo-fremont.jpg) |

## Getting around

| Area | Starts |
| --- | --- |
| South Strip | Welcome Sign, Pinball Hall, Pyramid, Tropicana |
| Central Strip | Fountain Lake, Casino Run, High Roller, Sphere, Fashion Show |
| North Strip | North Strip, Convention Center, Tower |
| Downtown | Arts District, Fremont, Container Park, Neon Museum, Huntridge |
| Across the valley | I-15, Chinatown, Paradise Palms, UNLV |

In Practice and free roam, **Taunt** (J or D-pad down by default) cycles between courier work, food,
repairs and home. The arrow gives a bearing and straight-line distance. Within 18 m, press **Horn**
(H or D-pad up) to interact. Destinations use accessible street positions near the mapped points.

- Pick up a parcel at a district stop. Deliver it for $60. Later jobs send you farther away.
- Spend $9 to refill turbo or $25 to repair armor.
- Return to Paradise Palms for eight hours of rest, armor and turbo. One second advances one game minute.
- Cash, deliveries, the current job and the time at each transaction are saved locally by driver.
  This separate local record is outside the profile backup format.

These activities, prices and traffic are gameplay inventions. Businesses are represented by roadside stops.
The earlier fictional casino interiors, stunt ramps and straightened boulevard remain available as **Neon Circuit**.

## Damage and streaming

Shots, rams, melee hits and blasts use the existing World Tour damage system. Structures take staged damage,
lose their collision on collapse and leave low physical fragments. Each Fremont canopy span and each of
5,314 raised road and path sections has its own damage state. Trees, signs, the fountain assembly, signals,
benches, lamps, bus stops and local vehicles can be destroyed. Strong ground-level blasts deform dry terrain.
Damage persists when you leave a district and return during the round. A fresh round resets destruction.
Buildings break by mapped footprint or part. Fascias, windows and decorative trim follow their parent.
There is no arbitrary fracture of each individual wall, underground excavation or building-by-building interior survey.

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
353 building records have height tags and another 760 supply level counts. Other heights, finishes,
lane widths without tags, deck clearances, ramps, tree species and landmark details are estimates.
Underground roads and unmapped features are absent. Coverage ends at the rectangle above.

The derived street, place and building databases in `assets/stages/vegas/` are
[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright),
available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Use the [Geofabrik Nevada extract](https://download.geofabrik.de/north-america/us/nevada.html)
(snapshot nevada-261226.osm.pbf) and the [USGS 3DEP one-third arc-second elevation tile][dem].
The scripts clip, project, quantize and separate building parts from parent footprints.

[dem]: https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/n37w116/USGS_13_n37w116.tif

## Rebuild

Install GDAL and Python packages osmium, shapely 2, pyproj and numpy. Run from the repository root.

```sh
gdalwarp -overwrite -t_srs EPSG:32611 -te 660495 3993495 670005 4006005 -tr 10 10 \
  -r bilinear -ot Float32 -of ENVI USGS_13_n37w116.tif vegas.bin
python tools/vegas/extract.py nevada-261226.osm.pbf raw.json
python tools/vegas/pack.py raw.json vegas.bin assets/stages/vegas
```

## Verification

With Three.js 0.170.0 installed, run `node tools/test-vegas.mjs` and `node tools/test-neon-circuit.mjs`.
Run `node tools/test-vegas-damage.mjs` for a full walk of the damage and collision index,
including eviction, a remote strike on the Sphere and moving traffic.
Serve the repository root over HTTP. Set `GAME_URL` to its origin and run `node tools/test-vegas-browser.cjs`
with Playwright and Chromium installed. Set `THREE_DIR` to a local Three.js package for offline module loading.
Set `CAPTURE` to a directory for screenshots. The browser test drives the menus and uses fixed simulation steps
between rendered frames. It does not measure real-time frame rate.
