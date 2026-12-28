# World Tour render gallery

These 1920 × 1080 frames use the game’s stage meshes, lighting, orthophotos and ink renderer.
The Practice frames use the player camera and HUD. The fixed review angles omit fighters, the HUD and dynamic props.
All views use live shadows except Trinity, which shows the lower-quality shadow setting.
There is no image compositing. The images below are WebP encodings of the captures.

To reproduce a view, serve the project root with `python -m http.server 8080` and open
[the review camera](http://localhost:8080/tools/world-tour-review.html?view=green).
Set `view` to the fixed camera filename without its extension. Practice shots require a match. Add `&low` to disable shadow maps.
The preview uses the game's Three.js version. A successful draw sets
`document.documentElement.dataset.ready` to `true`.

[Venue interiors](#inside-the-venues) · [Boulevard and West Haven](#the-boulevard-and-west-haven) · [UNH](#university-of-new-haven) · [Hospital areas](#yale-new-haven-hospital-areas)

## Cinematic flyover

[![Rustfang — Elm City / World Tour](new-haven-trailer-poster.jpg)](Rustfang_New_Haven_Cinematic_Flyover.mp4)

[Watch / download the full 59.5-second MP4](Rustfang_New_Haven_Cinematic_Flyover.mp4). The cinematic montage uses
25 moving cameras from the World Tour renderer, including New Haven, West Haven and both Milford approaches.
The capture uses interpolated 24 fps playback, a 2.39:1 film frame (1280 × 720 export), and the supplied Midnight
Velocity score (track 01, embedded title "Midnight Overpass"). The repository contains a web-optimized encode of the full trailer, with its soundtrack and named location chapters.

## New Haven

[Landmark references, measurements and limits](../ELM-LANDMARKS.md)

The Green, with Trinity, Center Church and United Church facing Temple Street.

![green.webp](green.webp)

Trinity Church and the Taft. The church doors are exterior details.

![trinity.webp](trinity.webp)

The public sanctuary at United Church follows the historical survey drawings.

![sanctuary.webp](sanctuary.webp)

Phelps Gate. The central passage is open through the building.

![phelps.webp](phelps.webp)

Harkness Tower above the college roofs.

![harkness.webp](harkness.webp)

Beinecke Rare Book and Manuscript Library and its exhibition mezzanine.

![beinecke.webp](beinecke.webp)

![books.webp](books.webp)

## Fair Haven

[Play instructions, measured routes and photo references](../FAIR-HAVEN.md)

Practice mode with Hellblock approaching Grand Avenue on Poplar Street. This frame uses the game HUD.

![poplar-practice.webp](poplar-practice.webp)

The next five views use fixed review cameras.

Poplar Street at Grand Avenue.

![poplar.webp](poplar.webp)

North on Poplar, between Chatham and Lombard.

![poplar-north.webp](poplar-north.webp)

Fair Haven Branch Library at 182 Grand Avenue.

![fair-library.webp](fair-library.webp)

Grand Avenue Bridge looking east over the Quinnipiac River.

![grand-bridge.webp](grand-bridge.webp)

Quinnipiac River Park looking toward the bridge.

![river-park.webp](river-park.webp)

## Parks and pizza

[Routes, source photographs and reconstruction limits](../NEW-HAVEN-PARKS-AND-PIZZA.md). The outdoor Practice views show Hellblock driving from named starts in the full city. Click a frame to inspect it at 1920 × 1080.

### Wooster Street

![Driving along Wooster Street in Practice](wooster-practice.webp)

| Frank Pepe Pizzeria Napoletana | The Spot, behind the driveway |
| --- | --- |
| ![Frank Pepe](pepe.webp) | ![The Spot](spot.webp) |
| **Sally’s Apizza** | **Zeneli Pizzeria** |
| ![Sally’s](sally.webp) | ![Zeneli](zeneli.webp) |

### York Street

![Driving toward the venues on York Street in Practice](york-practice.webp)

| Yorkside Pizza and Restaurant | Toad’s Place |
| --- | --- |
| ![Yorkside](yorkside.webp) | ![Toad’s Place](toads.webp) |
| **Air Rights Garage** | **Driving passage under the garage** |
| ![Air Rights Garage](air-rights.webp) | ![Traffic lanes and ceiling lights](garage-interior.webp) |

The enclosed hospital walk spans York Street at the southern approach.

![Hospital skywalk](skywalk.webp)

### Chapel Park

![Criscuolo Park from the Mill River side](chapel-field.webp)

| Practice on the lawn | Two basketball courts |
| --- | --- |
| ![Chapel Park in Practice](chapel-practice.webp) | ![Basketball courts](chapel.webp) |
| **Mill River walk** | **29th Connecticut memorial** |
| ![Waterfront and railing](chapel-river.webp) | ![Memorial relief](chapel-memorial.webp) |

### Edgewood Park

![Skatepark looking toward Coogan Pavilion in Practice](edgewood-practice.webp)

| Coogan Pavilion | Picnic gazebo |
| --- | --- |
| ![Coogan](coogan.webp) | ![Gazebo](gazebo.webp) |
| **Tennis and small courts** | **Soccer fields** |
| ![Courts](courts.webp) | ![Pitches](pitches.webp) |
| **Edgewood Avenue crossing** | **Footbridge** |
| ![Three stone arches](edgewood-bridge.webp) | ![Mid Bridge](footbridge.webp) |
| **Sundial Splash Pad** | **South playground** |
| ![Sundial](sundial.webp) | ![Play yard](playground.webp) |

## Inside the venues

[Room references, floor plan limits and driving instructions](../ELM-CITY-INTERIORS-AND-ROUTES.md#inside-the-venues) · [Reproduce the Practice shots](../ELM-CITY-INTERIORS-AND-ROUTES.md#verification)

The left column shows the public room in the game renderer. On the right, Hellblock starts just outside and drives through the door under throttle in Practice. The frames use the same room meshes.

| Room | Practice |
| --- | --- |
| **Frank Pepe** ![Numbered booths, counter and ovens](pepe-room.webp) | ![Driving toward the tiled bakehouse](practice-pepe.webp) |
| **The Spot** ![Banquet tables and coal oven](spot-room.webp) | ![Inside The Spot](practice-spot.webp) |
| **Sally’s Apizza** ![Booth rows and service window](sally-room.webp) | ![Inside Sally’s](practice-sally.webp) |
| **Zeneli** ![Oven, tables and wall art](zeneli-room.webp) | ![Inside Zeneli](practice-zeneli.webp) |
| **Yorkside** ![Dining room and sports pictures](yorkside-room.webp) | ![Inside Yorkside](practice-yorkside.webp) |
| **Toad’s Place** ![Stage, lighting grid and dance floor](toads-hall.webp) | ![Inside Toad’s Place](practice-toads.webp) |

## The Boulevard and West Haven

[Routes, stations, market and junction tests](../ELM-CITY-INTERIORS-AND-ROUTES.md#road-trips)

| Boulevard Flea Market | Practice at the market |
| --- | --- |
| ![Vendor tents](flea-market.webp) | ![Approaching the market](practice-flea.webp) |
| **Grasso Boulevard** ![Fuel forecourt](grasso-fuel.webp) | **Kimberly Avenue** ![Mobil forecourt](kimberly-mobil.webp) |
| **Rail crossing** ![Bridge over the tracks](grasso-rail.webp) | **Highway approach** ![South end](grasso-south.webp) |
| **Boston Post Road** ![US 1](boston-post.webp) | **Allingtown** ![Allingtown Green](allingtown.webp) |
| **Campbell Avenue** ![West Haven Pharmacy](pharmacy.webp) | **First Avenue** ![First Avenue roadway](first-avenue.webp) |

## University of New Haven

[Campus locations and photo references](../ELM-CITY-INTERIORS-AND-ROUTES.md#university-of-new-haven)

![Driving into the University of New Haven in Practice](practice-unh.webp)

| Boston Post Road entrance | Campus drive |
| --- | --- |
| ![Entrance wall](unh-gate.webp) | ![Main drive](unh-drive.webp) |
| **Maxcy Hall** ![Maxcy and quad](unh-maxcy.webp) | **Kathy Zolad Stadium** ![Zolad](unh-zolad.webp) |
| **Ralph F. DellaCamera Stadium** ![Football field](unh-stadium.webp) | **North Campus** ![Athletic fields](unh-north.webp) |

## Yale New Haven hospital areas

[Street-level locations, campus maps and reconstruction limits](../ELM-CITY-INTERIORS-AND-ROUTES.md#yale-new-haven-hospital-areas)

| York Street in Practice | Saint Raphael in Practice |
| --- | --- |
| ![Arrival loop](practice-ynhh.webp) | ![Chapel Street driveway](practice-raphael.webp) |
| **20 York Street** ![Main entry](ynhh-main.webp) | **Emergency department** ![Adult entrance](ynhh-er.webp) |
| **Children’s Hospital** ![Children’s and pediatric emergency](ynhh-kids.webp) | **Smilow Cancer Hospital** ![Smilow forecourt](ynhh-smilow.webp) |
| **Cedar Street** ![Connector over the road](ynhh-cedar.webp) | **Yale Physicians Building** ![Howard Avenue](howard.webp) |
| **Saint Raphael** ![Chapel entrance](saint-raphael.webp) | **Orchard Street** ![Emergency entrance](raphael-er.webp) |
| **Adams towers** ![George Street approach](adams.webp) | **Grimes Center** ![Grimes on Chapel](grimes.webp) |
| **Yale New Haven Psychiatric Hospital** ![Liberty Street](liberty-hospital.webp) | **Connecticut Mental Health Center** ![Park Street](cmhc.webp) |
| **Temple Medical Center** ![Medical centre and garage](temple-medical.webp) | **George Street** ![Passage under Temple Street Garage](temple-garage.webp) |
| **One Long Wharf** ![Arrival canopy](long-wharf.webp) | **Primary care** ![Sargent Drive](sargent-primary.webp) |

**Yale Health Center** on Lock Street.

![Yale Health](yale-health.webp)

## Hospital and campus interiors

The first two frames show Hellblock in Practice. Both hospitals have vehicle routes on the public ground floor.
See [hospital plans, photographs and driving directions](../Yale-Halls.md).

| York Street campus | Saint Raphael campus |
| --- | --- |
| **Practice at 20 York** ![Practice at 20 York](practice-york-hall.webp) | **Practice on Chapel Street** ![Practice on Chapel Street](practice-saint-raphael.webp) |
| **Atrium and fountain** ![Atrium and fountain](yale-court.webp) | **Main reception** ![Main reception](yale-raphael.webp) |
| **Children’s Hospital** ![Children’s Hospital](yale-childrens.webp) | **Verdi connection** ![Verdi connection](yale-verdi.webp) |

| York Street and Park Street | Inside the campus |
| --- | --- |
| **Smilow Cancer Hospital** ![Smilow Cancer Hospital](yale-smilow.webp) | **Café and counter** ![Café and counter](yale-cafe.webp) |

[UNH plans, photographs and driving directions](../UNH-INTERIORS.md). Use vehicle form through the lower entrances.
The court supports both forms. The Practice capture starts in the foyer facing the aisle to the right of the trophy cases.

| Hazell Athletics Center | University of New Haven |
| --- | --- |
| **Practice on the court** ![Practice on the court](practice-hazell.webp) | **From the bleachers** ![From the bleachers](hazell-court.webp) |
| **Hoop and folded supports** ![Hoop and folded supports](hazell-hoop.webp) | **Winchester Hall lobby** ![Winchester Hall lobby](winchester-lobby.webp) |
| **Westside Hall dining** ![Westside Hall dining](westside-dining.webp) | **Westside Hall lounge** ![Westside Hall lounge](westside-lounge.webp) |

The [20 York entrance](yale-atrium.webp) also has a fixed view. To reproduce the Practice frames, serve the repository and open

- `tools/elm-practice-review.html?view=Yale%20New%20Haven%20Hospital&shop=yale-atrium&depth=8`
- `tools/elm-practice-review.html?view=Saint%20Raphael%20Campus&shop=yale-raphael&depth=8`
- `tools/elm-practice-review.html?view=DellaCamera%20Stadium&shop=hazell&depth=17`

## I-95 and the East Shore

[Interstate map and test coverage](../ELM-CITY-INTERSTATE.md) · [Fair Haven Heights and East Shore](../ELM-EAST-SHORE.md)

| West Haven to Long Wharf | New Haven |
| --- | --- |
| **I-95 North in Practice** ![I-95 North in Practice](practice-i95.webp) | **Exit 43 at Campbell Avenue** ![Exit 43 at Campbell Avenue](campbell-exit.webp) |
| **Boulevard interchange** ![Boulevard interchange](i95-grasso.webp) | **Long Wharf** ![Long Wharf](long-wharf-95.webp) |
| **I-91 and downtown junction** ![I-91 and downtown junction](mixmaster.webp) | **Port and the Exit 50 ramps** ![Port and the Exit 50 ramps](port-ramp.webp) |
| **Northbound across the Q Bridge** ![Northbound across the Q Bridge](q-north.webp) | **Pearl Harbor Memorial Bridge** ![Pearl Harbor Memorial Bridge](q-bridge.webp) |

| Fair Haven and Woodward | East Shore |
| --- | --- |
| **Ferry Street crossing** ![Ferry Street crossing](ferry-deck.webp) | **River view** ![River view](ferry-bridge.webp) |
| **Woodward Avenue** ![Woodward Avenue](woodward.webp) | **Townsend Avenue** ![Townsend Avenue](townsend.webp) |
| **At the roundabout** ![At the roundabout](woodward-drive.webp) | **Woodward and Tuttle** ![Woodward and Tuttle](woodward-circle.webp) |
| **Townsend from the east** ![Townsend from the east](townsend-east.webp) | **Morris Cove** ![Morris Cove](morris-cove.webp) |

## Timberfall

Canyon Crossing and Ironwood Mill.

![timberfall.webp](timberfall.webp)

![mill.webp](mill.webp)

## Gilded Apocalypse

The Dubai-inspired skyline and the central spire.

![gilded.webp](gilded.webp)
