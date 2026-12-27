# Rustfang · Las Vegas

Choose **Quick Match** or **Practice**, pick a fighter, and open **Arena**. Choose **Las Vegas** for
a random fight district or practice on the Strip by Fountain Lake. Choose a **Vegas •** entry to
pin the start. Every entry opens the same continuous 2.2 × 11.5 km map.

![The boulevard, lake and lattice tower](strip.jpg)

## Where to drive

| Start | Route |
| --- | --- |
| Welcome Sign | Drive north past the starburst sign. Hit the boost strips along the boulevard. |
| Pyramid | Turn west to reach the pyramid and its light beam. |
| Tropicana | Turn west for the freeway. Take the slip road up or pass underneath. |
| Fountain Lake | Pass under the lattice tower or skirt the animated fountains. The lake is deep. |
| Casino Run | Drive through the four doors, break the slot banks or take a side ramp to the roof. |
| High Roller | Approach the wheel from the south and cut through the plaza. |
| Sphere | Use the open ground in front of the animated display to line up a jump. |
| North Strip | Follow the hotel towers south or race north to the observation tower. |
| Tower | Fight around the base of the needle, then head north toward the Arts District. |
| Arts District | Find the second casino and the launch pad by the south door. |
| Fremont | Use the two boost strips beneath the LED canopy. Take the cross street to break pursuit. |
| I-15 | Follow the overhead signs. The freeway has eleven raised crossings and ground-level access roads. |

![Fremont canopy](fremont.jpg)

![Quick Match in progress on Fremont Street](quick-match.jpg)

## Map and art

The [Clark County corridor map](https://www.clarkcountynv.gov/assets/documents/business/doing_business_with_clark_county/divisions/film-permits-las-vegas-strip-map.pdf)
and [RTC Deuce route](https://rtcws.rtcsnv.com/routePDF/deuce.pdf) informed the order of landmarks and streets.
The layout uses a straightened boulevard with hand-positioned landmarks, original hotel designs,
fictional interiors and simplified freeway ramps. Distances are in game metres. The boundaries cover
the resort corridor and part of downtown. The footprint is not survey accurate. Only the two gaming
halls have playable interiors. The observation wheel is stationary.

| South Strip | Freeway |
| --- | --- |
| ![Welcome sign](sign.jpg) | ![Freeway approach](freeway.jpg) |
| **Sphere** | **High Roller** |
| ![Sphere](sphere.jpg) | ![Wheel](wheel.jpg) |

## Verification

With Three.js 0.170.0 installed locally, run `node tools/test-vegas.mjs` from the repository root.
The test checks the booth, all twelve six-fighter starts, transformations, AI paths, respawns,
destruction, mesh data, entrances, highway grades and two uninterrupted vehicle runs.
It samples road centerlines at intervals of at most two metres.

For the review cameras, serve the repository and open
`/tools/world-tour-review.html?view=vegas-strip`. Other suffixes are `sign`, `pyramid`, `lake`,
`freeway`, `fremont`, `sphere`, `wheel` and `slots`. These cameras use the game's renderer.
The Quick Match image above is from a live match with two bots. The other views above use review cameras.

## Full-game regression

Click the play area to capture the mouse after loading or resuming. Pausing releases it.

Serve the repository root over HTTP. Set `GAME_URL` to that server's origin and run
`node tools/test-vegas-browser.cjs` with Playwright and Chromium installed. Set `THREE_DIR` to a local
Three.js 0.170.0 package directory for offline use. Set `CAPTURE` to a screenshot directory to save frames.
The test uses the normal startup path, checks that the opaque booth uploads no scene geometry and
uses menu buttons to switch between three sessions in one tab. It advances simulation ticks between
rendered frames so it also runs with software WebGL.

| [Strip transformation](live-strip.jpg) | [Fremont Quick Match](live-fremont.jpg) | [Return to Practice](live-sign.jpg) |
| --- | --- | --- |
| ![Robot on the Strip](live-strip.jpg) | ![Two rivals in Fremont](live-fremont.jpg) | ![Welcome Sign start](live-sign.jpg) |
