# New Haven parks, Wooster Street and York Street

Choose **Chapel Park**, **Edgewood Park**, **Wooster Street** or **York Street** in the arena selector after New Haven loads. Each choice starts a match or Practice session in the same continuous city. Drive away from the starting district to reach the rest of the city, including Fair Haven and Poplar Street. The [render gallery](world-tour/README.md#parks-and-pizza) includes player views and fixed cameras.

## Where to go

| Start | Route and landmarks |
| --- | --- |
| Chapel Park | Start on the lawn at Criscuolo Park facing the two basketball courts. Follow the Mill River walk toward the 29th Connecticut memorial. The backstop, ball diamond and bleachers are at the Chapel Street end. The two play areas sit near the river and James Street. |
| Edgewood Park | Start on the skatepark concrete facing Coogan Pavilion. Head northwest to the tennis courts, small courts, picnic gazebo and basketball court. Follow the river south past the three arches of Edgewood Avenue to the soccer fields, ponds, play yards and Sundial Splash Pad. |
| Wooster Street | Start beside the driveway to The Spot. Frank Pepe is at 157, The Spot sits back from the road at 163, and Zeneli is across the street at 138. Follow the block west to Sally’s at 237. |
| York Street | Start facing the red awning of Yorkside Pizza & Restaurant at 288 and the green marquee at Toad’s Place, 300 York. Head south down York to drive beneath Air Rights Garage and the enclosed hospital walk. |

## Geometry and gameplay

The [source assets](../assets/stages/elm-city/README.md#edgewood-extension) extend the playable grid 800 metres west. Easting 291000 and northing 205200 remain the origin. One horizontal unit is one metre. The street and park layers retain their source positions. Both Wooster segments keep their mapped endpoints on either side of the highway. York is a continuous 1.29 km route assembled from 13 mapped ways.

The expanded terrain streams in seven additional photo tiles. The west grid shares its last column with the original eastern terrain. Bridge decks replace tree-contaminated surface samples around Edgewood. Three road crossings and nine smaller spans use shared collision and drawing profiles. Vehicles can cross the three road decks and robots can cross the footbridges. The ground model has one height at a given point, so the Edgewood river spans cannot be driven under. The two York Street passages use raised building volumes with accessible roads underneath.

The skatepark ramps use the game's native stunt geometry. Coogan's angled roofs have matching collision. The open picnic shelter uses posts and four tables in place of a solid building volume. The memorial includes the arrangement of eight tablets and an original interpretation of the relief. The individual rosters have been omitted because a complete verified transcription was unavailable.

The two York venues share a single Connecticut building record. The split frontages follow the street face and changes in the roof height. The Wooster storefronts retain four separate building IDs. Signs, brickwork, windows, sidewalk furniture and awnings are original game artwork. Frontage widths, materials, bridge profiles, overhead clearances, court paint, play equipment and furnishings include visual estimates. The five pizzerias and Toad’s Place now have [playable public rooms](ELM-CITY-INTERIORS-AND-ROUTES.md#inside-the-venues). Coogan Pavilion remains an exterior. The park equipment provides physical scenery for combat and movement. There are no separate sports modes.

## Reference material

The following links document the design references. No street photos are distributed with the models.

- Chapel and James — [Criscuolo Park](https://recplanet.com/ct/new-haven/criscuolo-park), [court photograph](https://www.nhregister.com/news/article/You-can-t-escape-New-Haven-residents-16160947.php), [Fair Haven park entrance](https://www.homes.com/local-guide/new-haven-ct/fair-haven-neighborhood/), [29th Connecticut monument](https://publicartarchive.org/art/Connecticut-29th-Colored-Infantry/d9c7a649) and [relief and stonework](https://patch.com/connecticut/across-ct/29th-connecticut-significant-symbolic-civil-war).
- Edgewood — [New Haven trail map](https://www.newhavenct.gov/home/showpublisheddocument/812/637740627140100000), [city picnic pavilion](https://www.newhavenct.gov/Home/Components/FacilityDirectory/FacilityDirectory/28/730), [Coogan Pavilion](https://www.nhregister.com/living/article/New-Haven-s-Coogan-Pavilion-reopens-bigger-and-11355738.php), [skatepark](https://skateparkramps.com/assets/new-haven-ct-1-DGl9mndj.webp), [National Park Service survey](https://npgallery.nps.gov/GetAsset/e901554c-1111-4f95-a4d1-87935123d117/#page=6), [Smithsonian sculpture record](https://www.si.edu/object/siris_ari_311755) and [south play area](https://www.newhavenindependent.org/article/edgewood_park).
- Wooster — [Frank Pepe](https://pepespizzeria.com/locations/connecticut/frank-pepes-new-haven), [The Spot and Pepe’s](https://www.ctinsider.com/pizza/article/frank-pepe-pizzeria-new-haven-ct-100-years-19944054.php), [Sally’s](https://www.nhregister.com/news/article/Sally-s-Apizza-fans-don-t-want-changes-at-the-12466068.php), [Zeneli address](https://www.zenelipizzeria.com/contact1/) and [Zeneli exterior](https://www.nhregister.com/news/article/zeneli-new-haven-ct-wooster-street-pepe-s-sally-s-22072964.php).
- York — [Yorkside street photograph](https://yorksidepizza.com/wp-content/uploads/2013/12/street.jpg), [Shops at Yale](https://theshopsatyale.com/listings/yorkside-pizza-and-restaurant/), [Toad’s Place photograph](https://www.nhregister.com/news/article/Iconic-New-Haven-nightspot-Toad-s-plans-August-16258263.php), [garage](https://www.nhregister.com/news/article/In-New-Haven-fewer-drivers-using-parking-garages-16400387.php) and [York Street passage](https://www.nhregister.com/news/article/If-you-re-walking-or-driving-in-New-Haven-13999224.php).

## Verification

Run from the repository root with the project dependencies installed.

```sh
node tools/check.mjs
node tools/test-neighborhoods.mjs
node tools/test-chapel-park.mjs
node tools/test-coogan.mjs
node tools/test-sundial.mjs
node tools/test-wooster.mjs
node tools/test-york.mjs
node tools/test-fair-haven.mjs
node tools/test-world-tour.mjs
```

The neighborhood test checks the source file hashes, the terrain seam, the two levels of mesh detail, 696 deck samples, bidirectional routes and four six-fighter simulations. The 24 passage checks cover two directions, three lateral positions and both forms at each York crossing. Practice captures use the game camera and HUD. The camera tool in the gallery reproduces the fixed views.
