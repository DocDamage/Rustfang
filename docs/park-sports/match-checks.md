# Park match and crowd checks

Chromium ran the New York and Connecticut maps separately on software WebGL. Each row represents one match played to completion using normal controller actions against the AI. The game rendered both camera paths and checked the score, placement, skinned drivers, live audience and reaction timing.

Each facility has a short uncaptured frame-rate sample on the low setting at 512 × 288. The test counts stage draws over wall time, including a final GPU readback. Full matches use accelerated ticks. Connecticut performance samples come from two separate live passes. The 95th percentile measures time between stage draws. These samples do not establish a sustained minimum or predict hardware GPU performance.

The 35 Connecticut match checks finished in a single session. During a separate timing sweep the browser crashed after Yale Bowl. A fresh test repeated Yale Bowl and continued through Kathy Zolad Stadium and the remaining campus venues. The table uses the first Yale sample. The crash after repeated venue changes remains reproducible. The full-match run used accelerated ticks between render checks.

To reproduce the live timing failure, start the game server on 127.0.0.1 port 8779 and run `CITY=ct SMOKE=1 FPS=all MEASURE_MS=2200 RESOLUTION=1 CHECK_ONLY=1 node tools/test-team-browser.cjs` with Chromium and the documented dependencies. Chromium reported Target crashed after the 25th sample. To isolate the transition, set `FPS="Yale Bowl,Kathy Zolad"`. The shorter run succeeded. The crash cause is unconfirmed.

The match screenshots and video were captured before the last camera cleanup change. The first 25 Connecticut timings include that change. The ten remaining Connecticut results come from the earlier transition check.

The three NY stadiums also passed ticket quote, cancellation, purchase, duplicate charge protection, admission, spectator AI, camera change and exit checks.

| State | Facility | Sport | Final | Ticks | Draws | Seconds | FPS | p95 ms |
|---|---|---|---:|---:|---:|---:|---:|---:|
| NY | Holcombe Rucker Park | basketball | 31 – 22 | 16692 | 181 | 3.06 | 59.2 | 19.7 |
| NY | Yankee Stadium | baseball | 12 – 11 | 36053 | 181 | 3.01 | 60.1 | 17.9 |
| NY | Macombs Dam Park | baseball | 4 – 2 | 21330 | 177 | 3.00 | 58.9 | 18.5 |
| NY | Citi Field | baseball | 11 – 15 | 40110 | 182 | 3.01 | 60.5 | 17.9 |
| NY | Arthur Ashe Stadium | tennis | 2 – 0 | 65965 | 181 | 3.00 | 60.3 | 17.8 |
| NY | West Fourth Street Courts | basketball | 29 – 14 | 16108 | 180 | 3.03 | 59.4 | 19.1 |
| NY | North Meadow | softball | 2 – 0 | 14955 | 181 | 3.00 | 60.2 | 17.4 |
| CT | Scantlebury Park | basketball | 22 – 18 | 16163 | 132 | 2.22 | 59.6 | 19.8 |
| CT | Blake Field | baseball | 4 – 1 | 20652 | 90 | 2.22 | 40.6 | 25.3 |
| CT | East Shore Park | soccer | 5 – 4 | 11598 | 132 | 2.22 | 59.4 | 20.2 |
| CT | De Gale Field | softball | 6 – 1 | 16718 | 130 | 2.21 | 58.8 | 19.1 |
| CT | Wilbur Cross Athletic Complex | football | 27 – 12 | 49518 | 132 | 2.24 | 58.9 | 22.1 |
| CT | Quigley Memorial Stadium | baseball | 2 – 1 | 19919 | 119 | 2.21 | 53.8 | 23.0 |
| CT | Fulton Park | basketball | 26 – 18 | 16287 | 129 | 2.21 | 58.5 | 20.9 |
| CT | Hubbard Park | tennis | 2 – 0 | 64327 | 130 | 2.20 | 59.0 | 18.8 |
| CT | Seaside Park | soccer | 3 – 2 | 11400 | 133 | 2.22 | 60.0 | 17.7 |
| CT | Chapel Park West | basketball | 31 – 22 | 16718 | 129 | 2.37 | 54.4 | 19.5 |
| CT | Chapel Park East | basketball | 33 – 18 | 16646 | 133 | 2.22 | 59.9 | 19.3 |
| CT | Chapel Park | baseball | 0 – 3 | 21274 | 126 | 2.27 | 55.5 | 20.3 |
| CT | Edgewood Park 1 | soccer | 7 – 5 | 11725 | 126 | 2.54 | 49.5 | 23.6 |
| CT | Edgewood Park 2 | soccer | 10 – 5 | 12068 | 128 | 2.22 | 57.6 | 20.9 |
| CT | Edgewood Park 1 | basketball | 24 – 27 | 16529 | 127 | 2.21 | 57.3 | 19.5 |
| CT | Edgewood Park • Court 1 | tennis | 2 – 0 | 61338 | 129 | 2.20 | 58.5 | 17.8 |
| CT | Edgewood Park • Court 2 | tennis | 2 – 0 | 102184 | 132 | 2.20 | 59.9 | 18.8 |
| CT | Edgewood Park • Court 3 | tennis | 2 – 1 | 121963 | 128 | 2.21 | 58.0 | 17.4 |
| CT | Edgewood Park • Court 4 | tennis | 2 – 0 | 74593 | 131 | 2.21 | 59.3 | 18.1 |
| CT | Edgewood Park • Court 5 | tennis | 2 – 0 | 55985 | 132 | 2.20 | 59.9 | 17.8 |
| CT | Edgewood Park • Court 6 | tennis | 2 – 0 | 96505 | 128 | 2.21 | 58.0 | 18.3 |
| CT | Edgewood Park • Court 7 | pickleball | 0 – 2 | 29982 | 133 | 2.21 | 60.3 | 17.4 |
| CT | Edgewood Park • Court 8 | pickleball | 0 – 2 | 35410 | 130 | 2.21 | 58.7 | 21.2 |
| CT | Edgewood Park • Court 9 | pickleball | 1 – 2 | 70211 | 133 | 2.21 | 60.1 | 18.6 |
| CT | Yale Bowl | football | 33 – 3 | 47214 | 130 | 2.23 | 58.4 | 18.8 |
| CT | Kathy Zolad Stadium | soccer | 3 – 2 | 11296 | 200 | 3.58 | 55.9 | 23.2 |
| CT | DellaCamera Stadium | football | 27 – 0 | 47522 | 212 | 3.52 | 60.2 | 20.4 |
| CT | Vieira Field | baseball | 4 – 3 | 27732 | 207 | 3.51 | 59.0 | 21.0 |
| CT | New Haven Softball Field | softball | 1 – 2 | 16374 | 210 | 3.51 | 59.9 | 19.2 |
| CT | UNH • Court 1 | tennis | 2 – 0 | 88870 | 210 | 3.50 | 59.9 | 17.8 |
| CT | UNH • Court 2 | tennis | 2 – 0 | 101957 | 205 | 3.52 | 58.3 | 18.1 |
| CT | UNH • Court 3 | tennis | 2 – 0 | 67505 | 210 | 3.51 | 59.9 | 18.3 |
| CT | UNH • Court 4 | tennis | 2 – 0 | 79893 | 206 | 3.55 | 58.1 | 18.2 |
| CT | UNH • Court 5 | tennis | 2 – 0 | 70170 | 204 | 3.51 | 58.2 | 18.8 |
| CT | UNH • Court 6 | tennis | 2 – 0 | 84393 | 210 | 3.51 | 59.8 | 17.6 |
