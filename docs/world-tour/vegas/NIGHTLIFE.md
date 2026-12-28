# Rustfang · Red Light District

![The Highland Drive entrance at night](night-gateway.jpg)

Choose **Practice → Arena → Vegas • Red Light District**. The arch is straight ahead.
Velvet Ace is on the left, followed by Last Call. The district also connects to the rest of
[Las Vegas](README.md) by road. A fresh driver starts here at 10:15 PM. A returning driver's
saved Vegas time takes precedence.

## Take the night tour

In Practice or free roam, follow the HUD arrow to the closest unvisited venue. Drive or walk
just inside the entrance. When **Check in** appears, tap **H** or **D-pad up**. Visit all
19 in any order. The counter resets each round. Destroying a building closes every room
in it for the rest of that round, so check in before you start shooting.

Tap **J** or **D-pad down** to cycle through courier work, food, repairs, home and the tour.
With food selected, Last Call offers the standard $9 turbo refill. The tables, clothing racks,
tattoo stations and displays are scenery. The patrons, staff and performers are animated
extras who disappear when their building takes damage.

| Velvet Ace | Inside the twin-stage cabaret |
| --- | --- |
| ![Neon heart signs and the rope line](night-velvet.jpg) | ![Two stages, cocktail tables and overhead lights](night-cabaret.jpg) |
| **Sapphire** | **Velvet Ace bar** |
| ![Illuminated glass stage](night-sapphire.jpg) | ![Customers and staff by the bar](night-bar.jpg) |
| **Last Call** | **The Vault** |
| ![Diner booths and counter](night-diner.jpg) | ![Poker tables and cashier](night-cards.jpg) |
| **Erotic Heritage Museum** | **Backspin** |
| ![Neon fan exhibits](night-museum.jpg) | ![Vinyl displays](night-records.jpg) |
| **Valet station** | **Last Call after a breach** |
| ![Ticket counter and rope lane](night-valet.jpg) | ![Second opening through the neon facade](night-breach.jpg) |

## Find a venue

| Venues | What to look for |
| --- | --- |
| Velvet Ace, Sapphire Nights | Twin stages, billiards and private lounges |
| Sapphire, The Blue Hour | Illuminated floor panels and mirrored stage lighting |
| Pink Cadillac, Boiler Room | Runways, with an industrial clock and steel columns at Boiler Room |
| Rouge, Spearmint Rhino | Cabaret stage, cocktail seating and backstage suites |
| Afterglow, Rhino Lounge | Offset stage and lounge seating |
| Electric Rose | Central island bar and raised canopy |
| Side Pocket | Six pool tables with overhead shades and ball racks |
| The Vault, Hot Streak | Poker tables, chips and a cashier |
| Last Call | Counter service and five booths |
| Lucky 13 | Tattoo chairs, ink trays and work lights |
| Showgirl Supplies | Stagewear racks |
| Backspin | Vinyl bins and record sleeves |
| Erotic Heritage Museum | Illuminated fan displays |

## Map and damage

The district is a fictional Rustfang nightlife corridor around Highland Drive and Sammy Davis Junior
Drive. It uses 13 footprints from the game's OpenStreetMap data. The venue program, interiors,
entrances and neon architecture are original game layouts. Roof clearance is raised where needed
for vehicles and robot form. See the [map credits](README.md) for data sources.

Three gantries, eight valet stations and 171 palms are separate damage targets. Venue walls and
furniture share the building's damage state. Partial destruction survives streaming. The interiors
and their cast load near either player. The street signs are visible at longer range.

## Reproduce the checks

Run `node tools/test-vegas-night.mjs` from the repository root to drive Hellblock through all
19 doorways, check the tour and test furniture damage, wall breaches, streaming and collapse.
The broader checks are `tools/test-vegas.mjs`, `tools/test-vegas-walls.mjs`,
`tools/test-vegas-damage.mjs` and `tools/test-vegas-screen-geometry.mjs`.

For the gallery, serve the repository root and run `tools/vegas/nightlife.cjs` with Node and
Playwright. Set `GAME_URL` to the server origin and `CAPTURE` to an existing output directory.
Optional `CHROMIUM_PATH` and `THREE_DIR` point to Chromium and a local Three.js package.
The captures use the live game renderer with staged camera positions and the HUD hidden.
