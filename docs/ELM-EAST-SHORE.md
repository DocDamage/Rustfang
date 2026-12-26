# East Shore and Fair Haven Heights

Choose **Woodward Avenue**, **Townsend Avenue** or **Ferry Street Bridge** in Elm City Armageddon.
Each starts a match in the same continuous world. A drive south on Ferry Street crosses the
Quinnipiac River and reaches the East Ferry Street roundabout. Follow Quinnipiac Avenue to the
fork where Woodward and Townsend begin. Both avenues cross I-95 on elevated decks.
Woodward passes through the circle at Tuttle Street and rejoins Townsend in Morris Cove.

## Geographic coverage

The two extensions add 26.24 km² including water. Projected metres use EPSG 6433 with
`x = E − 291000`, `z = 205200 − N`. The original city grid ends with a 400 m column and
a 600 m row. Both the collision terrain and texture origins account for those partial tiles.

| Package | X range in metres | Z range in metres | Photos | New footprints | Roof profiles | Canopy candidates |
|---|---|---|---:|---:|---:|---:|
| [East Shore](../assets/stages/elm-city/shore/manifest.json) | −1,000 to 3,400 | 2,700 to 6,700 | 30 | 5,621 | 2,654 | 9,264 |
| [Heights](../assets/stages/elm-city/heights/manifest.json) | 3,400 to 5,000 | −2,700 to 2,700 | 14 | 3,441 | 1,694 | 10,749 |

- The additional street layer spans the existing Fair Haven and Annex tiles too. It contains
  908 road ways and 91 traffic-signal points. Source way IDs prevent duplicate streets at the
  interchange. The playable selection includes 40 other named streets meeting the two avenues.
- The street centrelines retain their projected distances. Exact marked widths can vary locally.
  Where the source omits widths or lane counts, the game estimates them from road class.
  The source filter excludes private drives and parking aisles. Roads can continue outside the
  playable boundary.
- The CT masks use 1 m cells, terrain uses 4 m samples and the orthophotos use 0.5 m pixels.
  Roof and canopy estimates come from differences between the 2023 surface and bare-earth layers.
  Buildings use the game's exterior treatment on the measured footprints. Individual façades,
  interiors and planting species were outside this road survey.

## Crossings

The five East Shore deck sections cover Woodward, Townsend, Frontage Road, the joining slip
lane and the Ferry Street bridge. Each slope has a separate collision surface and a clear volume
below it. Ferry Street's two-leaf bascule is fixed in the road-open position. The paired control
houses, supports, warning signals, raised gates and railings are modeled in the game's ink style.
The Woodward and Tuttle island, striped crossings and split approaches follow the 2023 image
[e2-0.webp](../assets/stages/elm-city/shore/e2-0.webp). The ornamental detailing is interpretive.

Bridge height profiles in [east-shore.js](../src/stages/elm-city/east-shore.js) use horizontal
distance and deck height in metres. They were sampled from CT ECO MaxSurfaceHeight_2023 with
1 m pixels over the local rectangles `(1600,480) – (2000,920)` and `(950,1120) – (2500,2400)`.
The chosen samples omit spikes from lamps and railings. The profiles extend over the bare-earth
cut at the abutments. Recheck heights and joins when updating the source ways.

## References and distribution

- [CT ECO 2023 orthophotography, bare-earth and maximum surface heights](https://cteco.uconn.edu/ctraster/rest/services/),
  [CT GIS building footprints](https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0)
  and [2023 impervious surfaces](https://services1.arcgis.com/6ItOFXGFmdtfeOZb/ArcGIS/rest/services/Impervious_Surface_2023/FeatureServer/0).
  See the [geographic asset credits](../assets/stages/elm-city/README.md) for original providers.
- [New Haven Bridge Condition Report, June 2019, Ferry Street sheet](https://d2f1dfnoetc03v.cloudfront.net/NHI/Old/BaseImages/2019/06/Laura/New_Haven_Bridge_Condition_Report_June_2019.pdf#page=15)
  and [Ferry Street Bridge photographs](https://historicbridges.org/bridges/browser/?bridgebrowser=connecticut%2Fnewhavenferrystreetbridge%2F)
  informed the 43 ft curb-to-curb roadway and control house treatment.
- [The separate street database](../assets/stages/elm-city/shore/streets.json.gz) is ©
  [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed under the
  [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
  The Overpass extraction used the box `41.247,-72.930,41.335,-72.853`. The source snapshot
  timestamp was 2026-12-26 06:29:29 UTC. Retain the attribution when distributing this data.

## Regeneration and testing

Use separate empty caches and run from the repository root with Python 3, GDAL, Pillow and NumPy.
Compile the shore first so the heights build can remove duplicate Connecticut footprint IDs.

```sh
python3 tools/fetch-elm-south.py /tmp/elm-shore --shore
python3 tools/build-elm-south.py /tmp/elm-shore --shore
python3 tools/fetch-elm-south.py /tmp/elm-heights --heights
python3 tools/build-elm-south.py /tmp/elm-heights --heights
node tools/test-elm-east.mjs
```

The test loads the actual game data, checks all 49 file hashes, verifies the terrain joins and deck
heights and builds both levels of mesh detail. It then drives a vehicle in the 60 Hz solver in
both directions for collision regression, including reversing along one-way connectors. The
snapshot passed 65.65 km of aggregate travel. This includes repeated sections.

| Continuous drive | Distance each way |
|---|---:|
| Townsend Avenue | 4,411.61 m |
| Woodward Avenue | 3,162.60 m |
| Ferry and East Ferry streets | 2,353.74 m |
| Forbes Avenue | 1,675.36 m |
| Lighthouse Road | 962.74 m |
| East Grand Avenue | 956.12 m |
| Quinnipiac Avenue link | 846.76 m |
| Frontage Road | 542.78 m |
| Annex merge | 129.26 m |

The test also runs 63 connecting ways and alternate lanes. For fixed review views, serve the
repository locally and open `tools/world-tour-review.html?view=woodward`. Other camera keys
include `townsend`, `woodward-circle`, `morris-cove`, `ferry-bridge` and `ferry-deck`.
