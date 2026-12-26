# New Haven landmark sources and checks

## United Church on the Green

The church uses Connecticut footprint 1191362 in tile 3,3. One world unit equals one metre.
The local longitudinal axis follows the building at 0.5276 radians in the map frame.
The vestibule faces Temple Street. The pulpit faces the nave from its opposite end.

### Evidence

The [Historic American Buildings Survey record](https://www.loc.gov/pictures/item/ct0208/)
identifies the church. The repository includes four January 1934 CT-3-1 drawings.

| Drawing | Features used in the game |
| --- | --- |
| [Front elevation](../assets/stages/elm-city/references/united-church-habs-sheet-1.jpg) | Three portals, upper arches, four columns, two pediments, square belfry and octagonal upper tiers |
| [North and west elevations](../assets/stages/elm-city/references/united-church-habs-sheet-2.jpg) | Six side bays, sash proportions and roof profile |
| [First floor and balcony plan](../assets/stages/elm-city/references/united-church-habs-sheet-3.jpg) | Pew banks, paired aisles, pulpit end and vestibule stair turns |
| [Sections and details](../assets/stages/elm-city/references/united-church-habs-sheet-4.jpg) | Gallery panels, rising seating, apse canopy and the coffered ceiling |

[Farragutful’s street photograph](https://commons.wikimedia.org/wiki/File:United_Church_on_the_Green.jpg)
of June 7, 2019 shows the white millwork, brickwork, sash divisions, fanlights, lanterns,
fluted columns, cornice and the tower glazing. The photograph is available under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). It served as a visual reference.
All render geometry is authored in the game. No photograph is embedded in the facade.

### Geometry and limits

Sheet 1 gives the cornice at 41 ft 5 in and the top at 140 ft 2 in above grade.
The model converts those values using 0.0254 metres per inch, at a base elevation of 7.79 m.
The roof ridge uses the 25.48 m Connecticut building record. The tower axis aligns with the centre
door. The tower replaces the previous coarse 43.78 m surface return with the drawn height.
The projected arch mouldings, glazing, tower widths and trim depths are estimates.

The split plan shows two levels across a single drawing. The game retains the three ground-floor
seating banks, opens the centre entry and uses two turning flights to reach each gallery.
The stair rises, tread depths, 2.4 m portal clearance and pew spacing are adapted for play.
The reconstruction covers the public sanctuary and side galleries. It omits the study, organ loft,
service spaces and inaccessible tower interiors. It does not establish the current floor plan or
a complete present-day architectural survey.

### Repeatable checks

Run the following commands from the project root.

```sh
node tools/test-elm-sanctuary.mjs
node tools/test-elm-detail.mjs
node tools/check.mjs
```

The first test uses the real elevation grid. It checks the rise from grade to the landing,
both side aisles, both pulpit approaches, both turns to the galleries and the gallery landings.
Nine rays pass through the open doorway at three heights in both collision and render geometry
at both levels of detail. These tests check geometry and clearance. They do not simulate an
entire match or certify the building as a current survey.

## Beinecke Rare Book and Manuscript Library

This model uses Connecticut building 1191473 in tile 2,2. The measured outer rectangle spans
approximately 40.24 by 26.82 metres. Local coordinates follow its long and short axes.
The long facade with the public entrance faces Woolsey Hall across the plaza.

### Evidence

- [SOM project record and photographs](https://www.som.com/projects/yale-university-beinecke-rare-book-and-manuscript-library/)
  document the four piers, granite-clad structural frame, marble infill, six levels of stacks and twin stairs.
- [SOM plans and sections published by ArchEyes](https://archeyes.com/beinecke-rare-book-and-manuscript-library-by-som-at-yale/)
  show the plaza enclosure, exhibition balcony, offset stack tower and stair openings.
  The accompanying photographs by Ezra Stoller/Esto show the folded fascia, corner piers, stack glazing
  and stair railings. The drawings and photography served as references only.
- [Yale Library visitor information](https://beinecke.library.yale.edu/beinecke/plan-your-visit)
  identifies the two public levels, main entrance orientation and a separate accessible entrance.

### Registration and interpretation

The original **site plan** image at 1600 × 1200 shows the plaza level. Its glass enclosure measures
about 260 × 190 pixels inside an outer rectangle of roughly 360 × 242 pixels. The game uses the
same proportions to recess the curtain wall beneath the stone upper enclosure.

The **sections** image at 1000 × 1300 includes the mezzanine plan at the top. Its outer grid spans
about 346 × 232 pixels. The following values are digitized proportions of that grid.

| Feature | Drawing reference |
| --- | --- |
| Marble frame | 15 bays by 10 bays and five tiers |
| Central void | 184 by 162 pixels |
| Book tower | 162 by 96 pixels, offset 23 pixels from the transverse centreline |
| Upper stair runs | 57 pixels outward on either side, centred 59 pixels toward the plaza side |
| Perimeter display cases | Three units along each long wall |

The plaza floor sits 0.10 m above the CT base to clear local differences in the terrain samples.
The gallery height and stair widths follow the drawing proportions. The threshold is permanently
open in the game, with a fixed surround in place of moving door leaves. The number of treads,
collision thicknesses, display-case heights, shelf contents and stone veins are authored details.
The game renders the glass and translucent stone with opaque shaded materials.

This pass covers the two exhibition levels. The below-grade reading rooms and stacks, courtyard,
Wall Street accessible entrance and a current furniture inventory remain outside this reconstruction.

Run `node tools/test-elm-beinecke.mjs` for the lobby, perimeter arcade, stack enclosure,
both stair routes and balcony clearance. The test checks nine horizontal paths through the
door in both rendered and collision geometry. The integrated map test also checks that
the mezzanine overhang stops a vertical ray above the entrance.

## Movement checks

Use vehicle form for the entrances. The 4.4 m robot is taller than the historic lobby openings.
Transform inside the sanctuary vestibule or the central void of the exhibition hall before
ascending the stairs. The stone steps outside United Church use the car’s ground contact area
to test each tread. This prevents the front axle from stopping at the third riser.

Run `node tools/test-elm-entries.mjs` to exercise the production movement solver on the two
actual terrain tiles. Each route starts outside in vehicle form, crosses the doorway, changes
to the robot collision dimensions indoors and ends on an upper landing. The test uses the
game's collision dimensions and a controlled speed. It does not exercise camera tracking,
transformation animation or combat.

## The Green and College Street

The [render gallery](world-tour/README.md) shows the built game geometry. The source
photographs below informed proportions and detailing. They are not packaged textures.
Connecticut building numbers refer to records in the [geographic export](../assets/stages/elm-city/README.md).
Map features include © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).

### Green walks and flagpole

The park boundary follows the two outer rings of OSM relation 11597767. Walk centre lines
were traced by hand on the 2023 Connecticut orthophoto at 0.5 m per pixel. The image origin
for the traces is easting 289800, northing 205350 in EPSG:6433. The round plaza centre
falls at game coordinates (−913, 149.5). The original canopy extraction had a false tree
return within this monument. The runtime removes that return without changing the raw layer.

The [Smithsonian inventory](https://www.si.edu/object/memorial-new-haven-soldiers-world-war-i-sculpture%3Asiris_ari_344937)
and [Public Art Archive photograph](https://publicartarchive.org/art/Memorial-to-New-Haven-Soldiers-of-WWI/115b2721)
inform the granite steps, white cylindrical plinth, bronze panels and enclosing ironwork.
The shaft height, fence details, path widths, landscaping colors and paths under tree cover
are estimates. The game omits the figurative relief carving and individual names.
The CT impervious-surface raster lacks street classes around the Green. The lawn and
paving treatment is confined to the park. It does not repair that gap elsewhere in the city.

### Trinity Church

CT 1191443 uses its 23.4 m eave, 30.7 m ridge and 0.491 radian roof axis.
A [historical library photograph](https://nhfpl.omeka.net/items/show/333) documents a different roof.
[Trinity’s photographs](https://www.trinitynewhaven.org/parish-photos) and
[the entrance and west window](https://ct-carolssouthernspice.blogspot.com/2010/10/new-haven-green-new-haven-connecticut.html)
inform the square bell stage, louvers, parapet, corner pinnacles, pointed openings and masonry.
The game retains a solid nave. The three doors, including the stepped entrance, are exterior details.

### Yale and downtown

- **Phelps Gate** uses the two opposing CT 1191371 edges and the 40 m upper elevation
  from the roof statistics. The [College Street photograph](https://ctvisit.com/listings/yale-university-visitor-center)
  informs the paired window groups, turrets, caps and stone arch. The path runs across
  the full building. Sixteen collider strips approximate the curved ceiling.
  The clear span and arch profile are estimated. The flanking campus wings share a
  photo-inspired treatment with dormers, grouped windows, chimneys and brown stone trim.
- **Harkness Tower** uses OSM building part 800042604 and the documented height of 216 ft.
  [William Perry’s photograph](https://pixels.com/featured/harkness-tower-yale-university-new-william-perry.html)
  and the [clock close-up](https://commons.wikimedia.org/wiki/File:Harkness_Tower_clock_face.jpg)
  inform the copper dials, lancets, buttresses and lantern. The square and octagonal stages
  are fitted approximations. The clock hands are fixed.
- **The Taft** uses OSM 142280418 above a shared CT 1215391 podium. The narrower upper wing
  removes the previous full-height extrusion across the adjacent low buildings.
  [Street photography](https://www.apartments.com/the-taft-new-haven-ct/3q7c2gd/)
  informs the storefront glazing, pale arcade, brick shaft and upper cornice.
  The podium height and unobserved elevations are estimated.
- **Connecticut Financial Center** uses the CT 1215373 ring, its 26 mapped levels
  and [Yale’s photograph](https://nhba.yale.edu/building?id=319) for vertical ribs,
  dark glazing and upper spandrels. Window spacing follows edge lengths.

Run `node tools/test-elm-landmarks.mjs` for near and far geometry, roof heights,
footprint separation, monument placement and passage clearance. The coverage is limited
to these landmarks. Most buildings in the 6.8 × 5.4 km export still use procedural
elevations and solid volumes. No private floor plans were inferred from the overhead image.

## Fair Haven

See [Poplar Street and the riverfront](FAIR-HAVEN.md) for the alternate start, source photography,
bridge dimensions, library entrance, promenade and driving tests.
