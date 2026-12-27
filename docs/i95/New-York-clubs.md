# Six New York nightlife stops

Select any of the six named starts in the connected New Haven–New York world. Drive through the marquee or approach on foot. At Sapphire and Rick’s, turn right immediately inside the door and follow the lit steps along the side wall. At Rick’s, come back along the main room to reach the next flight.

![Six main rooms captured in the game](New-York-clubs.jpg)

## Public references and design choices

Addresses were located using [Census address interpolation](https://geocoding.geo.census.gov/geocoder/) and matched to the nearest appropriate game street frontage. Their position along the block, building size and doors are approximate. These are independent game environments. They use original geometry, signs and lighting. No photographs or videos from the businesses are distributed.

| District start and address | Public reference | Rustfang interpretation |
| --- | --- | --- |
| Yonkers • City Lights, 767 Yonkers Avenue | [Address](https://www.loc8nearme.com/new-york/yonkers/city-lights/3737114/) and [visitor account of two bars flanking a central stage](https://tuscl.net/listing/2931/reviews?p=1) | Long island stage, opposite backbars, cyan and rose ceiling rings, a lit skyline and four end booths. The reported layout is anecdotal. |
| Bronx • Diamond Club Cabaret, 673 Hunts Point Avenue | [Address](https://www.diamondclubbx.com/directions) and [VIP rooms](https://www.diamondclubbx.com/vip-rooms) | Cut-gem lighting, violet portals, crossed floor inlays, Amethyst and Ice lounges. |
| Woodside • Starlets, 49-09 25th Avenue | [Kitchen, VIP tables and bottle service](https://www.starletsnyc.com/about) | Two-part thrust stage under a suspended star, rear kitchen with cookware, plate rack and extractor hood, separate bottle-service room. |
| Long Island City • Show Palace, 42-50 21st Street | [Location](https://showpalaceny.com/contact/) and [reserved seating](https://showpalaceny.com/reserve-a-table/) | Red light wall, fluted curtains, bulb-lined proscenium, extended runway, two service counters and side booths. |
| Manhattan • Sapphire Times Square, 1674 Broadway | [Main stage, private rooms and Sky Suites](https://www.nysapphire.com/gentlemens-club-locations/sapphire-times-square/) | Blue ceiling ribs, DJ decks and stylized score displays below. A second bar and two suites above. |
| Manhattan • Rick’s Cabaret, 50 West 33rd Street | [Four stages, three indoor levels, steakhouse, Crystal Room and rooftop patio](https://www.ricksnewyork.com/about-us/) | Twin stages at street level, a dinner stage on the second floor, then a chandelier stage with Pearl and Onyx suites. String lights, planters and a bar on the open roof. |

The public material does not establish surveyed floor plans. Room names such as Azure and Pearl, suite counts, service areas, furnishings, stair locations and most finishes are original choices. The stairs and clearances accommodate the game’s 4.4 m robot. The displays are scenic props. This change covers architecture, furnishings, collision, destruction integration and district starts. It adds no live performances, staff AI or ordering logic.

## Reproduce the checks

Run from the repository root with Node 24 and game assets present.

- `node tools/i95/check-survey.mjs` checks the existing drive records and the venue descriptors.
- `node --max-old-space-size=4900 tools/i95/ny-walk.mjs` loads the combined world. A grid search uses the robot collision solver from the street to each venue’s destinations. It checks 46 destinations, four stair descents and the 13 Connecticut layouts.
- Serve the repo over localhost on port 8777. With Playwright, Chromium and Three 0.170.0 installed, run `node tools/i95/ny-capture.cjs`. Set `CHROMIUM_PATH`, `THREE_DIR`, `GAME_URL` or `TRIP_CAPTURE` for custom paths. The test starts a match, drives Hellblock through each door for 44 simulation ticks, checks survival and displacement, and saves 42 directed WebGL stills. It places the car separately for each approach and moves the camera for the photographs.

The connected world filters overlapping parcels in a per-match index. The shared NYC atlas is unchanged. For the Broadway tower, the upper building starts above the two playable floors. The other NYC sites replace intersecting building footprints. Yonkers uses the Westchester index.
