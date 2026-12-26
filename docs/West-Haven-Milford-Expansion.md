# Elm City — West Haven to the Milford line

A continuous extension of Rustfang's existing EPSG:6433 city, not a separate arena. The new coverage follows West Haven's shoreline through Savin Rock, the West Shore hills, Ocean Avenue to Oyster River, and US 1/Boston Post Road through Orange to the Milford boundary. No new building entrances, interiors, or station layouts were created. Fire stations and other civic buildings are exterior landmarks only.

## Sources and geographic scope

- Connecticut Environmental Conditions Online (https://cteco.uconn.edu/) statewide 2023 aerials, bare-earth elevations, max-surface heights, measured building footprints and impervious cover. Six adjoining districts contribute 51 800 m grid tiles, with the existing shortened row at the downtown seam retained. Terrain, foliage/roof sampling and photo textures use the original Elm City coordinate system.
- Connecticut DOT Municipalities layer: https://services1.arcgis.com/FCaUeJ5SOVtImake/arcgis/rest/services/CT_Municipalities/FeatureServer/0. The Milford line is a geographic approximation of municipal boundaries, not a cadastral/legal survey. West Haven and Orange share distinct segments with Milford, so both road terminals use the same source rather than a rectangular stop. The visual map can show terrain beyond the line, but Milford-side footprints are omitted and collision walls stop travel.
- © OpenStreetMap contributors (https://www.openstreetmap.org/copyright), ODbL: public street centre lines, intersections, traffic signals, named places, publicly mapped foot/cycle paths, beaches, piers and shoreline rock structures. Private access and unnamed residential driveways are excluded. All available public mapped side streets, service lanes, collector roads and connecting ways inside coverage are imported; the data are not an inventory of every private driveway. New bridges/rail infrastructure are not a surveyed deck reconstruction.
- City tourism overview: https://www.cityofwesthaven.com/293/Tourism (public beaches and recreation path). West Shore public exterior reference: https://www.westshorefd.com/.
- Public commercial parcel geometry (CT GIS Office 2025 CAMA collection): https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/ArcGIS/rest/services/Connecticut_CAMA_and_Parcel_Layer/FeatureServer/0. Ten named shoreline businesses/places missing from the general OSM name layer were matched to public commercial parcels and measured CT building footprints. The supplemental address query requests only location and town fields for the specific verified commercial addresses; no ownership/personal records. Public source references are embedded per entry in `westhaven/supplement.json`.
- Savin Rock Plaza tenant listing: https://www.delaurentismanagement.com/copy-of-one-gateway-1. Shared structures receive tenant-directory exterior signs, not invented unit or entrance positions. App's, Oak Beach, The Breakwall, Pho Delicious, Rebar, Family Dollar, Riva, The Kelsey and Biagetti's are included where publicly documented. Jimmies' name is retained as a recognizable historic site; the restaurant closed in December 2025 (https://www.ctinsider.com/business/article/jimmies-savin-rock-west-haven-property-for-sale-22463322.php). Rustfang uses a 2023 aerial/reference snapshot plus later mapped place information, not a guarantee that every business is operating now.

The named-place dataset includes commercial, institutional, and park names; it is not a guaranteed complete business directory. Art is an original stylized treatment using measured footprints, heights, publicly documented names and road/shore geometry. Some businesses share a single measured footprint; exterior sign colors, parapets, piers and stone structures are game interpretations, not photographic replicas.

## Reproduce

From the repo root with Python GDAL/OGR, NumPy and Pillow:

    for area in whwest whmid whpost whbeach wheast whseam; do
      python3 tools/fetch-elm-south.py cache/$area --$area
      python3 tools/build-elm-south.py cache/$area --$area
    done
    python3 tools/fetch-west-haven.py cache/westhaven
    python3 tools/build-west-haven-network.py cache/westhaven
    python3 tools/build-west-haven-supplement.py cache/westhaven/parcel-addresses.json

Manifests contain SHA-256 source asset hashes. Build inputs may change with live OSM and public GIS revisions. Keep old map manifests untouched. The existing streaming world view loads cover and elevation once, then streams geometry/photos and near-detail business signage by chunk.

## Verification

- `node tools/test-elm-west-haven.mjs`: road graph links, actual 60 Hz DRIVE collider traversal from existing Elm City through Boston Post Road (~6.53 km), along the West Haven waterfront to Oyster River (~6.53 km), and between Park Street and Benham Hill (~6.23 km), in both directions. Both boundary-crossing probes remain on the permitted side of the Milford stop. Benham Hill road elevation ranges approximately 20.1–49.4 metres; broader test route rises/falls ~49 m.
- The actual loaded integrated plan contains 192 orthophoto tiles, 48,909 building structures, 9,216 road/paths records and 586 named place records (including 10 supplemental commercial match entries); derived signs grouped into 417 display boards. The POI audit found all 586 mapped names on signs/directories, including 393 commercial-category records. These are source/plan counts, not independently verified business inventory.
- `node tools/test-elm-west-haven-starts.mjs` runs new district starts in actual simulation with six fighters and 420 ticks each. North/coastal, medical and interstate regression scripts continue to test the previous areas. The map's total bounds are -9800 to 5000 m X and -3500 to 8300 m Z; unfilled rectangles and the Milford boundary are blocked.
- Full 3D visual validation is not claimed: Chromium's local executable remains unavailable. Use the existing world-tour review page with the new view keys: `west-haven-beach`, `savin-rock`, `west-haven-park-street`, `west-shore-hills`, `west-haven-ocean-avenue`, `oyster-river-shore`, `boston-post-milford`. The separate practice menu offers seven new district starts.
