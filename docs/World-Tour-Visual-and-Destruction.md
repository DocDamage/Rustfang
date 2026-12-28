# World Tour visual and destruction refinement

## Runtime
The existing combat-impact events now drive World Tour destruction, not only the original nine-block city.
The match builds one spatially queried owner index per loaded plan; collision-bearing buildings, mapped trees,
pieces, coastal structures and furniture, named signs, surveyed bridge components, explicit motorway sections,
some civic/recreation facilities and upper public galleries have staged damage. Existing prop handling also
accepts splash damage. Original city destruction is retained.

Hits reduce strength based on object type and dimensions. Damage stages refresh the affected streamed mesh;
collapse removes owned collision shapes from the physics hash, curves and related perches where applicable,
and creates bounded, low rubble colliders for large objects. Damaged facades have inked crack strips.
The existing dust, glass, rubble, sound and shake events are reused. Destroyed state lives on the match plan
and survives chunk unloading. Public elevator collisions and motion are removed if their owning gallery or
host building collapses. Roof-photo overlays and projected shadows are refreshed with the affected chunks.
A fresh match uses the original source map again.

This is authored regional destructibility, not arbitrary mesh fracture or a structural engineering simulation.
Many bespoke fixtures are logical groups; they collapse as groups rather than as individual bolts. Terrain,
water, invisible world limits and the Milford town-line barriers are deliberately not destroyable. Some
decorative geometry without its own collision owner, some terrain-backed infrastructure and existing non-World
Tour arena scenery retain their existing behavior. Some distant roof imagery and aerial marks remain baked
into the underlying source orthophoto. This does not yet provide literal per-object universal destruction.

## Visual
Retain the Rustfang ink/comic aesthetic, measured GIS terrain/footprints, road network and names. Near ground,
blend the colour-coded surface layer and subtle detail grain with the CT orthophoto to limit baked aerial
shadow and roof artifacts. The residential palette now varies deterministically by footprint ID; retail
ground-floor glass, frames, fascias and plinths are distinct from upper-storey windows. Add authored
collision-bearing park furniture adjacent to the mapped Beach Street Trail; these are gameplay placements,
not surveyed exact positions. The new coastal pavilion light brightens the public hall. Correct the West
Haven edge sampler so that the final tile vertices use actual adjacent/last available data rather than
unrelated legacy heights. No additional entries/interiors were invented.

## Verification and capture
- `node tools/test-world-ruin.mjs`: integrated Elm map damage at eight separated districts, trees, coastal
  fixtures, road sign fixtures, car rams, dependent upper-gallery collapse, subsequent simulation ticks,
  Timberfall and Gilded Apocalypse. The boundary shapes remain protected.
- `node tools/test-elm-terrain-seams.mjs`: 632 edge samples, max tested discontinuity approximately 0.019 m.
- `node tools/test-elm-west-haven.mjs`: three measured routes in both directions, both Milford limits.
- `node tools/test-elm-west-haven-starts.mjs`: seven starts, six fighters, 420 ticks each.
- `node tools/test-elm-new-haven.mjs`, `node tools/test-elm-medical.mjs`,
  `node tools/test-elm-interstate.mjs`: previous routes, public lifts, medical and highway regression.
- `node tools/test-city.mjs`: original city, 16 checks passed; `node tools/test-world-tour.mjs`: three
  original world-tour maps, 420 ticks each.
- `tools/test-world-ruin-browser.cjs`: real game practice boot and destruction test harness. Headless
  capture uses software WebGL; this is not a GPU frame-rate benchmark. The supplied project snapshot lacks
  some audio/other optional assets; full audiovisual/physical-controller certification is not claimed.
- `tools/capture-world-review.cjs`: full-resolution 3840×2160 PNG from the actual game stage and ink
  renderer with selectable district/building cameras. Supply Playwright, Chrome, and optionally a local
  Three 0.170.0 installation (see script header). Captures are separate review deliverables, not new
  game textures. Cameras are inspection viewpoints rather than scripted gameplay screenshots.

The general static checker reports longstanding line-width violations and some revised long lines; import
graph resolution has no broken import or circular-import findings. Do not interpret the tests as exhaustive
testing of every building or every combat/mode permutation.
