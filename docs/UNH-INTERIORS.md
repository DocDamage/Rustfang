# Elm City • University of New Haven interiors

Three West Haven buildings have routes into documented parts of the real campus. The game keeps the state survey
footprints, splits the exterior collision at the entrances and uses continuous floor slabs above the hillside.
The rooms load with the street. The court has clearance for the 4.4 m robot. Use vehicle mode in the lower halls.

## Routes and evidence

**Jeffery P. Hazell Athletics Center.** Go under the blue canopy. Pass either side of the trophies, cross the
hardwood between the bleachers and return by the other aisle. The [March–April 1973 issue of Connecticut
Architect, pp. 10–12][gym] places the lobby, paired passages, stands and court. [New Haven Athletics'
photographs of the current court][sports] inform the blue roof steel, maple, scoring displays, team lettering
and end pads. The game clock, score, graphic and trophy display are original dressing. The upper service floor
and the offices stay closed.

**Westside Hall.** Enter from the quad. Go left past the two teaching rooms to Food on Demand, or right
into the lounge with the sculptural pendant lights. The [ground-floor cutaway in Design Collective's housing
portfolio, PDF page 10][cut] shows the turn into the student wing. Dimensions are estimates. The
[architect's photo gallery][gallery] and [UNH main-floor photograph][west] guide the colors, ceiling,
tables, curved chairs and pendant forms. The [UNH dining guide][food] and [Food on Demand description][order]
identify the meal service and touchscreen ordering.

**Winchester Hall.** Enter at the elbow of the two wings. Turn left through the lobby, pass the desks and
follow the long gallery. The university's [Winchester Hall drawing set, first-floor sheet][win] defines
the lobby, office and gallery. [Residence Life photographs][photos] inform the brick bands, pale wood,
upholstery and coffee table. Furniture placement in the communal lobby is an adaptation. The photos include
apartment furnishings. Apartments, other floors and staff areas stay closed.

Hand-built geometry and material effects ship with the game. No photographs or drawings are embedded.
The published drawings do not establish current survey precision. Doors, turning spaces, steps and aisles
were adapted for the vehicle. Signs, furniture counts and decorative details are game interpretations.
Other campus buildings retain their existing coverage. A photo or a single bedroom plan does not establish
a route through a whole building.

## Verification

Run `node tools/test-unh-interiors.mjs` with the dependencies installed. It exercises both vehicle axles,
entry and return paths, slab and furniture hits, and ray tests against near and distant facade meshes.
`node tools/test-unh-sports.mjs` covers the adjacent sports fields. Use the world tour review page
with `?view=hazell-court`, `?view=winchester-lobby`, `?view=westside-dining` or `?view=westside-lounge`.
The other viewpoints are in `tools/unh-cameras.mjs`.

[gym]: https://www.usmodernist.org/AIACT/AIACT-1973-03-04.pdf#page=10
[sports]: https://newhavenchargers.com/facilities/jeffery-p-hazell-athletic-center/6
[cut]: https://www.designcollective.com/files/design-collective_student-housing_2019_spreads_sm.pdf#page=10
[gallery]: https://www.designcollective.com/portfolio/project/university-of-new-haven-student-housing/
[west]: https://www.newhaven.edu/student-life/living-on-campus/halls/westside.php
[food]: https://www.newhaven.edu/student-life/get-involved/student-activities/family-day/dining-info.php
[order]: https://events.newhaven.edu/fod
[win]: https://mycharger-cdn.newhaven.edu/wp-content/uploads/2025/01/07223252/Winchester-Hall.pdf#page=2
[photos]: https://www.newhaven.edu/student-life/living-on-campus/halls/winchester.php
