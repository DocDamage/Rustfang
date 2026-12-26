# Elm City hospital concourses

## Driving routes

In Practice, choose **Yale New Haven Hospital** or **Saint Raphael Campus**. Line up in vehicle form with a glass
entrance under a canopy. These four openings have 3.94 m of width and 3.02 m of height for the car. The standing
robot is taller than the lintels.

| Entrance in the game | Where the route goes |
| --- | --- |
| 20 York Street | Pass the information desk and gift shop, then the café and dining counter. Go around the fountain in the square atrium. Follow the signs left toward West Pavilion or right toward Smilow. |
| Children’s Hospital, 1 Park Street | The admitting desk faces the model railway. The passage beyond the seating turns into the atrium. |
| Smilow Cancer Hospital, 35 Park Street | The North Pavilion lobby runs between the brass sculpture and registration. Pass the boutique and resource desk to reach the same atrium. |
| Saint Raphael, Chapel Street | Pass the rotunda and reception, then turn left for Verdi, the pharmacy, coffee bar and cafeteria. To the right, the main building corridor passes elevators and the chapel entrance. Return by the Chapel Street doors. |

The game represents the older Park Street entrance arrangement.
[YNHH’s entrance notice](https://www.ynhh.org/patients-visitors/annexfaq) directs real visitors to Smilow while
the Children’s Hospital front entrance is closed. Use the hospital’s current directions for actual visits.

## Evidence and limits

The two official walking maps establish public connections, floor numbers and destinations. They omit measured wall
lines, furniture positions and most door dimensions. The game fits the public routes to the existing Connecticut
building outlines. Route widths, portal clearances, some turns, interior finishes and the placements of displays
are design interpretations. Distances through these halls are in game metres.

The modeled spaces cover selected first-floor public routes. The upper balconies, elevators, shop counters and
chapel doors are scenery. Other floors, care units, emergency departments, staff areas, enclosed garages, Dana,
the Clinic Building, Yale Psychiatric Hospital and the separate outpatient sites remain outside these routes.
A complete set of measured interior plans for all these sites was unavailable.

| Source | Use in the game |
| --- | --- |
| [York Street campus walking map, page 1][york] | The atrium’s connection to East Pavilion, Children’s Hospital and Smilow. The elevated walk across Cedar Street is on a different floor. |
| [Saint Raphael walking map, page 1][src] | Chapel Street entrance in the Center Building and the cross-corridor between Verdi and the Main Building. |
| [Yale Alumni Magazine, February 1993][architect] | Architect’s description of an atrium 90 ft square and 45 ft high. The game uses 27.432 m and 13.716 m, with a skylight, trees and fountain. The train and countryside panels interpret the planned Children’s Hospital display. |
| [YNHH Child Life photographic guide, pages 4–7][guide] | Smilow registration counter, floor bands, suspended West Pavilion sign, mural, handrails and elevator finishes. |
| [Yale School of Public Health photograph][desk] | Walnut information desk with a raised ledge and lettering above it. |
| [Petra Construction café photos][cafe] and [East Pavilion photos][food] | Dark counters, service-case trims, pastry display, metal columns and light café seats. |
| [CAMA’s Smilow project][art] | An original folded brass form on a wood plinth and framed paintings along the public walk. |
| [Saint Raphael lobby architect’s photos][raphael] | The architect lists 2,000 square feet. The game lobby inside the vestibule measures about 187 m². Curved woodwork, green counter, flowers and a fan of stained glass draw on the photographs. |

All signage, meshes and art panels are drawn in the engine. The photographs and hospital maps are reference material.

## Verification

Run `node tools/test-yale-halls.mjs` from the repository root with the game dependencies installed.
The test uses the city collision set and the vehicle solver to drive every pair of York campus entrances
in both directions and both arms at Saint Raphael. It checks the near and far facade meshes, door jambs,
shot paths, first-floor fixtures, the opening under the atrium skylight and 776 chase-camera samples. Run
`node tools/test-elm-medical.mjs` for the surrounding street and driveway regressions.

The render review cameras in [yale-cameras.mjs](../tools/yale-cameras.mjs) use the same streamed geometry.
Their keys are `yale-atrium`, `yale-court`, `yale-cafe`, `yale-childrens`, `yale-smilow`,
`yale-raphael` and `yale-verdi`.

[york]: https://www.ynhh.org/-/media/Images/Floorplans-Maps/10454_F5572_YNHHWalkingMap_WCAG_052523.ashx
[src]: https://www.ynhh.org/-/media/Images/Floorplans-Maps/10052_SRC_WalkingMap_WCAG_090524_Construction_111524.ashx
[architect]: https://archives.yalealumnimagazine.com/issues/93_02/childrens_hospital.html
[guide]: https://www.ynhh.org/-/media/Files/Childrens/PDF/child-life/0625/Spa_X_Ray_YSC_Final.ashx
[desk]: https://ysph.yale.edu/profile/MPB39/
[cafe]: https://www.petraconstruction.com/healthcare/brioche-dore-atrium-caf
[food]: https://www.petraconstruction.com/healthcare/east-pavilion-cafeteria
[art]: https://www.camainc.com/smilow-cancer-center
[raphael]: https://www.kbarch.com/hospital-of-saint-raphael-entrance-lobby
