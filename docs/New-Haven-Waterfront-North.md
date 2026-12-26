# Elm City — Newhallville and the waterfront

This update extends the existing integrated Elm City map; no new isolated arena or duplicated game systems. Units remain EPSG:6433 projected metres. It is an interpreted game environment, not a real-world navigation or building-access guide.

## Geography and attribution

- North: four 800 × 800 m tiles, with Newhallville, Dixwell Avenue, and connections into the existing Whalley Avenue network. The source export contains 1,713 measured building records, 983 roof profiles and 3,561 canopy crowns.
- Point: three 800 × 800 m tiles adjoining the existing Morris Cove shore, with 275 building records, 135 roof profiles and 464 canopy crowns. Shared footprint IDs are deduplicated at import.
- Sources: Connecticut Environmental Conditions Online (https://cteco.uconn.edu/) 2023 statewide orthophotography, terrain/elevation, building footprints, impervious cover and surface heights. Street network: © OpenStreetMap contributors (https://www.openstreetmap.org/copyright), ODbL. The extension manifests include SHA-256 hashes and tile coordinates. See the map asset README for the existing source and license details. Regenerate with `fetch-elm-south.py --north` / `--point` followed by `build-elm-south.py --north` / `--point`.
- Lighthouse Point, carousel pavilion, Fort Nathan Hale and Black Rock Fort: city public park descriptions and aerial imagery, public historical photographs, CT DEEP coastal access materials (https://portal.ct.gov/deep/coastal-resources/coastal-access), and mapped footprint outlines. The lighthouse silhouette, carousel decoration, pier finishes and historic earthwork are authored game interpretations, not measured architectural drawings.
- Hillhouse High School: surveyed footprint and roof profile, red-brick public exterior interpretation. No school interior or dedicated combat start.
- Upper public galleries: two collision-bearing game-designed balconies in the existing Yale public crossing and a spectator mezzanine in the Hazell athletic hall. The galleries and automatic lifts are gameplay circulation interpretations rather than verified real upper-floor layouts. No clinical, residential, school or restricted floor plans are reproduced.

## QA

`node tools/test-elm-new-haven.mjs` assembles the road graph through shared nodes, drives the 74-node North-to-Whalley route in both directions (~2.39 km each), checks school/park geometry at near and far detail, drives 113.9 m across the fishing pier and 74.7 m through the carousel pavilion, then verifies passenger carry with the actual DRIVE collision dimensions over every stop of both lifts. Existing `test-neighborhoods.mjs`, `test-elm-medical.mjs`, and `test-elm-interstate.mjs` check district simulations and existing medical/street/highway circulation. Fixed review cameras in `tools/world-tour-review.html?view=...` are available for native screenshots: newhallville, whalley, hillhouse, lighthouse-point, carousel-pavilion, fort-nathan-hale, black-rock-fort, pardee-seawall.

Browser visual review remains required: the available shell Chromium installation points to a missing executable, so no actual rendered screenshot was verified in this execution environment. Do not treat the automated physics tests as proof of art quality or full gameplay visual review.
