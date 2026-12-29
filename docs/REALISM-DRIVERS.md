# Driver portraits and signature equipment

[Review gallery](realism-review.html#cast) · [Rendering and art production](REALISM.md)

## Portraits and outfits

- All 78 driver models have material assignments from Blender. [Sal’s comparison](realism-review.html#cast) opens
  on a matched arena close-up of the previous and revised portraits. Two historical comparisons show the earlier fit
  pass, which widened the head by 36%, raised its height by 30% and added 32% in depth. The revised portrait
  reshapes the lids, nose, mouth and jaw from front and side references. The hairstyles use sculpted relief on the
  head surface with painted fibers. The eyes and oral cavity use painted surfaces deformed by the rig. Individual
  teeth are modeled with rigid upper and lower arches attached to the head and jaw. The ring outfit blends the
  throat into the upper torso.
- Sal wears a ribbed singlet under a lined racing robe with lapel piping. The taped hands fit smaller grips. The
  grille belt has raised bars, bezels and glass. The boots have crossed laces, metal buckles and individual tread
  blocks. His knee joints now follow the bends in his legs.
- Ash Marauder shares Sal’s facial proportions, knee pivots and grip. Lowering the corners of his mouth and
  drawing down his inner brows gives him a scowl. Five curved steel plates follow his right arm over a padded
  leather backing. The vest has lined lapels, two snaps and a zipper pull.
- [Vivi’s comparison](realism-review.html#vivi) shows matched arena face and full-body views of her two racing
  outfits, with studio views of her portrait, shout and costume. The Sawtooth outfit pairs a cropped leather riding
  jacket and cotton wrap with knee shells and cleated boots. The fin-shaped hair moves on the rig. The pointed teeth
  and tongue are modeled, while the eyes and mouth lining use painted surfaces deformed by the rig. Reef Ripper
  shares the face, rig and proportions, with swept teal hair, a leather tailcoat, shoulder armor and fins.
- [Silas Wake’s comparison](realism-review.html#silas) pairs his gaunt revenant face and mourning clothes with
  Black Requiem’s layered vestments. Both use the same sculpted jaw, hooked nose, lavender eyes and fitted wrists.
  The modeled teeth sit behind the closed lips. The upper row and its gold caps come into view during a shout. The
  default veil uses open lace geometry under a fitted crown. Black Requiem adds a bishop’s mitre, bird crest,
  coffin frame, gothic shoulder rails and a rosary. The veil, locks and hems use weighted swing chains.
- [Hank Hitch’s comparison](realism-review.html#hank) pairs the towman’s blue overalls, diagonal chain and
  crescent shoulder guards with the Chain Marshal duster, lamp, star, winch and ankle reels. Both share Hank’s
  weathered face, hooked nose and fitted cigarette. The jaw drives the open-mouth pose and the alternate duster
  follows a weighted cloth chain.
- [Muck Mulligan’s comparison](realism-review.html#muck) pairs Guttermaw’s brush shoulders, goggles and apron with
  Sludge Baron’s crown and lined cape. The cape is weighted to the chest and arms. A belt rag and selected wader
  strips use swing chains. Both outfits share the face and body rig.
- [Gino Gristle’s comparison](realism-review.html#gino) pairs a cloth toque and stained canvas apron with Inferno
  Chef’s armored visor, leather apron and recessed brass furnace. Both use the same boar head and body rig. The
  snout, tusks and tooth rows have geometry. The apron, ties and towel use weighted chains.

- [Bubba Crypt’s comparison](realism-review.html#bubba) shows Tombhaul’s tire armor and wrestling bib alongside
  Bone Crusher’s rib plates, bone greaves and ragged belt panels. Both use the same ogre face and main rig.
- [Nell Switch’s comparison](realism-review.html#nell) pairs her checked riding jacket and goggles with
  Redline Phantom’s fitted suit, smoked visor and shoulder wing. The two looks share wrist and body pivots,
  with separate hair and cloth chains for their silhouettes. Her pistol grip stacks three fingers beneath
  the index. The tool hand wraps around the handle.
- Major Kite’s fitted bill and swept feathers carry across a flight jacket and Storm Kestrel’s layered coat.
  Separate crest, scarf and coat chains follow the shared rig. [Major Kite comparison](realism-review.html#kite)
- Leon Lacquer’s fitted eyelids, mustache, swept hair and bare grip carry the Blacktop outfit. Midnight Ronin
  adds a tied ponytail, a painted sash, layered copper shoulders and fingerless gloves.
  Both outfits share the same body pivots and sockets. [Leon Lacquer comparison](realism-review.html#leon)

- Jet Hollow pairs a spectral face and fitted leather gloves with Machwraith’s checkered shoulders and trailing scarf.
  Neon Revenant adds a standing collar, separate coat panels and two animated hair crests.
  [Jet Hollow comparison](realism-review.html#jet)
- Ida Barrage’s scar, swept hair, separate tooth rows and weighted jaw fit both hats. Warbringer wears an olive
  quilted mantle and lined trench. Siege Commander has a crimson coat, peaked cap and articulated tank-track shoulder.
  [Ida Barrage comparison](realism-review.html#ida)
- Gus Grade’s sandstone face and stone hands fit both work uniforms. Earthmover wears a hardhat and buckled work
  gear. The Excavator adds a layered bucket-plate helmet, broad shoulder armor and reinforced knees and boots.
  [Gus Grade comparison](realism-review.html#gus)
- Della Delay has a hooked nose, fitted brass neck and wrist joints, and a weighted pocket watch. Railreaper’s
  red conductor’s coat carries stitched railway bars. Iron Express pairs a steel-blue coat and punched brass strakes
  with a broad peaked cap and monocle. [Della Delay comparison](realism-review.html#della)

Twenty-eight of 78 appearances have received this portrait and wardrobe pass. The other 50 retain their earlier art.
Each rebuilt outfit uses one 2048 × 3072 atlas. Eyes, cloth weave and much of the grime are painted into it.
The close and distance levels share the atlas, vertex data and skinning. The smaller index buffers reduce
triangle submissions while keeping the same texture and animation storage. Hair and cloth move through
weighted chains. Contact at extreme poses is outside the comparison set.

| Outfit | Compressed RFM bytes | Close face | Close body | Distance face | Distance body |
| --- | ---: | ---: | ---: | ---: | ---: |
| Hellblock | 3,624,871 | 90,748 | 91,948 | 7,966 | 28,506 |
| Ash Marauder | 3,453,998 | 90,992 | 93,410 | 7,966 | 34,148 |
| Sawtooth | 3,106,137 | 94,496 | 75,155 | 8,778 | 24,667 |
| Reef Ripper | 3,078,571 | 88,391 | 94,663 | 9,012 | 40,427 |
| Pallbearer | 3,262,158 | 80,572 | 93,582 | 6,344 | 35,244 |
| Black Requiem | 3,364,345 | 85,437 | 95,346 | 10,750 | 31,482 |
| Gallows | 3,068,754 | 94,402 | 74,892 | 11,460 | 21,344 |
| Chain Marshal | 3,432,902 | 95,062 | 100,668 | 12,120 | 28,274 |
| Guttermaw | 3,207,074 | 80,300 | 81,656 | 15,812 | 31,090 |
| Sludge Baron | 3,380,043 | 74,388 | 95,196 | 12,740 | 31,842 |
| Grease Trap | 3,641,807 | 109,680 | 92,652 | 11,246 | 18,406 |
| Inferno Chef | 3,555,143 | 112,032 | 97,584 | 11,734 | 20,280 |
| Tombhaul | 3,494,810 | 102,624 | 92,482 | 13,942 | 34,810 |
| Bone Crusher | 3,534,302 | 113,722 | 90,054 | 16,886 | 37,622 |
| Skidrift | 3,321,220 | 113,983 | 90,454 | 13,920 | 17,284 |
| Redline Phantom | 2,892,458 | 100,366 | 68,777 | 11,490 | 12,838 |
| Skyreaver | 3,250,521 | 90,122 | 99,102 | 13,200 | 18,434 |
| Storm Kestrel | 3,308,005 | 96,338 | 103,144 | 14,334 | 19,380 |
| Blacktop | 3,536,450 | 106,881 | 92,053 | 12,070 | 17,568 |
| Midnight Ronin | 3,739,193 | 109,867 | 105,994 | 12,246 | 19,908 |
| Machwraith | 3,264,380 | 110,454 | 99,786 | 14,496 | 18,812 |
| Neon Revenant | 3,323,404 | 114,454 | 101,760 | 15,196 | 19,386 |
| Warbringer | 3,405,008 | 115,199 | 94,390 | 14,046 | 18,452 |
| Siege Commander | 3,454,286 | 118,077 | 98,385 | 14,534 | 19,896 |
| Earthmover | 3,273,977 | 100,570 | 77,468 | 14,102 | 14,626 |
| The Excavator | 3,390,704 | 106,446 | 87,630 | 15,230 | 16,762 |
| Railreaper | 3,264,306 | 109,139 | 101,894 | 14,556 | 19,984 |
| Iron Express | 3,387,996 | 117,507 | 103,924 | 16,062 | 20,700 |

## Signature armory

- The signature armory compares six pieces per outfit for Sal, Vivi, Silas, Hank, Bubba, Nell, Kite, Leon,
  Jet, Ida, Gus, Della, Muck and Gino.
  The detail is modeled and painted around the existing grip sockets, item slots and attack timing.
  [Signature armory](realism-review.html#gear) · [Nine replacements for a shared shovel](realism-review.html#tools)
- The armory pass redesigned 185 outfit-specific visuals across 93 named items. Those include 168 across the
  fourteen drivers above and 17 on other outfits. Earlier attachment repairs covered 25 variants, including 10 updated
  fifth-slot pieces. All 936 signature views across 468 combinations passed the connected and unclipped view check.
  In the Jet and Ida pass, both angles changed on the intended 24 variants and matched byte-for-byte on the other 444.
  The 30 shared, arena, mounted and Duel equipment controls also matched.
- Sal’s ring equipment uses a brass bell, exposed pressure hardware and stitched pads. Ash Marauder adds a flared
  bell, three open barrel rings and plated piston knuckles. His Title Belt has a curved leather body and a raised
  plaque. [Ring gear](realism-review.html#gear-hellblock) · [Ash Marauder](realism-review.html#gear-hellblock-alt)
- Vivi’s shop equipment uses dark steel and ribbed grips. Reef Ripper adds a shell-jaw muzzle, three turbine ports,
  ivory edges and three coral-tooth heads on separate linked chains.
  [Sawtooth gear](realism-review.html#gear-sawtooth) · [Reef Ripper](realism-review.html#gear-sawtooth-alt)
- Sal and Vivi’s pass changed 24 signature meshes. The other 444 signature meshes and all 468 shared meshes matched.
  The 48 close and posed views used the installed RF25 hands. Muzzle checks covered all 468 kit configurations
  and all 18 apertures on the new models. Twelve matched shots kept their endpoints and 2,304 swept contact values.
- Silas’s weapons combine carved wood, bell castings and linked metal. Black Requiem adds a coffin-panel housing,
  tombstone covers and a longer scythe with sculpted lilies.
  [Pallbearer gear](realism-review.html#gear-pallbearer) · [Black Requiem](realism-review.html#gear-pallbearer-alt)
- Hank’s tow-yard kit uses bearing joints, machined gears and enamel plates. Chain Marshal adds a gear-ring nozzle,
  a forked housing and a larger drum along with heavier towing heads.
  [Gallows gear](realism-review.html#gear-gallows) · [Chain Marshal](realism-review.html#gear-gallows-alt)
- Silas and Hank’s 24 signature meshes passed the two-angle connection and clipping check. The other 444
  signature models and 30 equipment controls matched. The 12 firing fixtures kept their endpoints and
  2,304 swept contact values, and all 18 new apertures cleared their surrounding geometry.
- Gus’s kit uses excavator hardware, worn steel edges and reinforced handles. Della’s includes a clock dial with
  modeled hands, paired station lamps, a boiler housing with three bores, and contrasting coupled tool heads.
  [Earthmover gear](realism-review.html#gear-earthmover) · [Railreaper gear](realism-review.html#gear-railreaper)
- Both armory angles changed on the 24 intended Gus and Della variants. The other 444 and the 30 equipment
  controls matched. All 936 front and reverse views passed the connection check, and all 23 new firing apertures
  cleared their housings.
- Muck’s drain-yard tools use curved pipes, rolled caps, mounted pressure vessels and bristle bundles. Sludge
  Baron adds a taller lift pipe, a brass hopper and a rake with a deeper crown.
  [Guttermaw gear](realism-review.html#gear-guttermaw) · [Sludge Baron](realism-review.html#gear-guttermaw-alt)
- Gino carries a service bell, supported sauce boat, fry basket and hinged press. Inferno Chef adds a
  furnace-bell housing, a spouted bronze sauce boat and three individually braced fry baskets.
  [Grease Trap gear](realism-review.html#gear-greasetrap) · [Inferno Chef](realism-review.html#gear-greasetrap-alt)
- The Muck and Gino pass changed 24 armory views at each angle. The other 444 at each angle and all 30
  equipment controls matched. Held views used the installed RF25 hands. All 20 new apertures cleared
  their surrounding geometry. Each of the 12 live shots kept its endpoint, and all 2,304 swept contact
  coordinates matched.
- The front and uncropped reverse silhouette screens compare guns with guns and melee items with melee
  items within each outfit tier. They sample alpha above 128 at every third pixel in both directions
  and flag pairs with at least 98% intersection-over-union in both armory views. Default near matches
  fell from 85 pairs among 102 items to 63 among 89, then to 53 among 82. Alternate matches fell from 94 pairs
  among 110 items to 70 among 97, then to 60 among 90. The Jet and Ida pass brought the counts to 41 default
  and 48 alternate. Sal and Vivi brought the counts to 32 pairs among 61 default items and 38 pairs among
  70 alternate items. Silas and Hank brought the counts to 29 pairs among 58 default items and 33 pairs
  among 63 alternate items. No new Sal, Vivi, Silas or Hank item matched at 90% in both angles.
  After Gus and Della, 22 pairs among 44 default items and 25 pairs among 50 alternate items met the 98% screen.
  No pair involving Gus or Della passed either the 90% or the 98% threshold in both views.
  After Muck and Gino, 21 pairs among 42 default items and 23 pairs among 46 alternate items met the 98% screen.
  No pair involving Muck or Gino passed the 90% threshold in both views.
  Earlier passes removed 21 default and
  23 alternate matches involving Bubba or Nell, and 10 per tier involving Kite or Leon. These figures describe
  screen-space similarity under the armory cameras.

## Driver verification

- `tools/test-faces-browser.cjs` renders Sal from multiple angles and exercises the blink, focus, surprise, look and
  shout shapes. Set `ALT=1` for Ash Marauder. The arena test checks the two Hellblock appearances through a strike,
  jump and blink. Rebuilding the six cloth samples produced an 18.82 mm peak.
- Studio tests exercised five expressions in both outfits of Vivi, Silas, Hank, Kite and Leon. Arena captures covered
  strikes, jumps and blinks. Kite and Leon have views of each grip from both sides. Silas’s grip and wrist fit
  checks covered guard, run, air, climb, slide and swim.
- Both Jet and Ida outfits passed the five expression and arena motion checks. Grip views cover all 24 signature
  models. Ida’s mouth was also checked at 25%, 50% and 75% of a shout. Jet’s three guns use one, two and three
  modeled apertures. Ida’s guns use one, one and four. Their reported bore centers follow the modeled mouths.
- Gus and Della passed the five expression and arena motion checks in both outfits. Their face comparisons use
  locked cameras during a neutral open-eye moment. Della’s receiver can touch the coat in the straight setup pose.
  The checked arena poses show the wrist and weapon clearing the tails.
- Rig, skin, sculpt and light checks covered all 78 appearances. With the Blender preload, the 78-RFM motion run
  covered 25,316–221,431 triangles per rig, 234 signature names, 39 distinct strike and leap poses, 18 motion states
  and 468 simulated kit performances. The fallback rigs passed the motion test as well.
- `tools/test-driver-distance.mjs` checks the 28 rebuilt appearances for material boundaries, active animation
  keys and draw range resets on shared models. Fitted outfits also have wrist coverage and joint alignment checks.
  `tools/test-roster-cost.cjs` held the same camera and six drivers fixed on High. The lineup used Hellblock,
  Blacktop, Warbringer, Prometheus, Mayfly II and Bramble. The far view submitted 1,354,896 triangles across
  all passes. Forcing the detailed meshes raised that to 1,939,792, and restoring the far meshes returned it to
  1,354,896. All three software WebGL measurements used 136 draw calls.
