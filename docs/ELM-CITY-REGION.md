# Elm City regional expansion

Choose **Practice** or **Match** and select a district in **Arena** after the New Haven data loads. The 14 entries share one world. Each named entry fixes the six starting positions for the bout. The random Elm City selection includes the new positions too.

| Phase | Starting area | What to try |
| --- | --- | --- |
| 1 | East Rock Park | Circle the stepped monument at the summit. |
| 1 | West Rock Ridge | Drive under the rock lintel. |
| 1 | Yale Bowl | Fight on the field and exit through the four breaks in the stands. Seating sectors take damage independently. |
| 1 | Westville Village | Drive through the gallery row and between its counters. |
| 2 | Tweed Airport | Cross the terminal, cut through the hangars and pass the parked aircraft. |
| 2 | Port of New Haven | Cross the container lanes beneath four cranes. The freighter ramp starts at game coordinates (764, 2893) and climbs west. |
| 2 | Long Wharf | Follow the food trucks toward the pier. |
| 4 | Union Station | Use the cross-passage through the concourse to reach the platform and stationary train. |
| 4 | IKEA New Haven | Fight among showroom furniture and individually destructible warehouse racks. |
| 4 | New Haven Coliseum | Take a side ramp to rooftop parking or enter the rink at either end. |
| 4 | Yale Peabody Museum | Pass the fossil mount and specimen cases in the central hall. |
| 5 | Hamden Center | Use the market streets beside the northbound road. |
| 5 | Sleeping Giant | Climb the rear ramp to the observation tower roof. |
| 5 | Lake Whitney | Visit the shoreline buildings and covered pier. |

## Geography and interpretation

The expanded branch keeps the original source archives intact. The existing CT terrain, aerial imagery and OSM layers anchor the city. The Yale Bowl, Westville shops, IKEA, station complex and museum replace selected solid extrusions in the runtime plan. New buildings, exhibits, ramps, heights, interiors and road alignments are stylized for vehicle clearance. The Coliseum is a historical reimagining. The West Rock passage is fictional. Aircraft, train, cargo ship and cranes are static destructible scenery.

From Newhallville follow the road north at x = −1701 across z = −3500. The first eastern fork leads toward the lake. Continue past Hamden Center and take the switchbacks to the tower. The additional 57.92 km² of terrain rectangles include lake water and woodland. Beyond the existing survey edge the terrain, streets, buildings and shoreline are authored approximations. This is a playable corridor through Hamden, with no claim to comprehensive street or address coverage.

### References

- [East Rock](https://www.newhavenct.gov/home/components/facilitydirectory/facilitydirectory/10/664), [West Rock Ridge](https://ctparks.com/parks/west-rock-ridge-state-park), [Westville Village](https://nhpt.org/westville-village), [Yale Bowl](https://yalebulldogs.com/facilities/yale-bowl-class-of-1954-field/22)
- [Tweed](https://flytweed.com/travel-2/) and the existing CT ECO shore aerial tiles e4-2, e4-3 and e2-0
- OSM ways 42735092 and 72103844 in the existing Elm City context archive, [IKEA](https://www.ikea.com/us/en/stores/new-haven/), [Yale Peabody exhibits](https://peabody.yale.edu/explore/exhibitions), [Coliseum history](https://en.wikipedia.org/wiki/New_Haven_Coliseum)
- [Sleeping Giant](https://ctparks.com/parks/sleeping-giant-state-park) and [Eli Whitney Museum](https://www.eliwhitney.org/armory)

## Verification

With Three.js 0.170.0 available to Node and the map archives checked out, run the following from the repository root.

```sh
node --max-old-space-size=6200 tools/test-elm-region.mjs
node tools/test-elm-city.mjs
node tools/test-world-tour.mjs
node tools/test-stages.mjs
```

The regional test loads the complete map once, checks geometry, land seams, route centerlines and AI access from each primary spawn to its five opponents, and simulates 120 ticks per district. It checks tower collapse and collider removal last. Browser acceptance still needs vehicle, robot and on-foot traversal, camera checks inside each venue, terrain streaming and frame-rate measurements.
