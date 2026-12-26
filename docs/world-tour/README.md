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

[Routes, source photographs and reconstruction limits](../NEW-HAVEN-PARKS-AND-PIZZA.md). Each Practice view shows Hellblock driving from the named start in the full city. Click a frame to inspect it at 1920 × 1080.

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

## Timberfall

Canyon Crossing and Ironwood Mill.

![timberfall.webp](timberfall.webp)

![mill.webp](mill.webp)

## Gilded Apocalypse

The Dubai-inspired skyline and the central spire.

![gilded.webp](gilded.webp)
