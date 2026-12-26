# World Tour render gallery

These 1920 × 1080 frames use the game’s stage meshes, lighting, orthophotos and ink renderer.
A fixed review camera leaves out fighters, combat effects, HUD, rain and dynamic props.
All views use live shadows except Trinity, which shows the lower-quality shadow setting.
There is no image compositing. The images below are WebP encodings of the captures.

To reproduce a view, serve the project root with `python -m http.server 8080` and open
[the review camera](http://localhost:8080/tools/world-tour-review.html?view=green).
Set `view` to any image name below without its extension. Add `&low` to disable shadow maps.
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

## Timberfall

Canyon Crossing and Ironwood Mill.

![timberfall.webp](timberfall.webp)

![mill.webp](mill.webp)

## Gilded Apocalypse

The Dubai-inspired skyline and the central spire.

![gilded.webp](gilded.webp)
