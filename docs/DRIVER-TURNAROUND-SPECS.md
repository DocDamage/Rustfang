# RUSTFANG — Driver turnaround and sculpting references

Original concept-art target for all 25 drivers on `work`. Not existing in-game renders or finished
Blender meshes. Canonical driver IDs, names, species, roles and vehicle themes were taken from
`src/drivers/roster.js` and signature hues from `src/config/fighters.js`; visual redesigns are proposals.

## Art and modeling requirements

- Living manga/comic aesthetic: thick irregular ink outlines, flat two- or three-tone cel shading,
  black shadows, hatching, worn surfaces and dark cartoon humor. Use an identifiable signature hue.
- Each driver caricatures the vehicle through body shape, facial features, costume, silhouette,
  posture and accessories. Sculpt anatomically connected forms; no cubes, voxel bodies or shared
  base with only a skin change. Preserve actual human, mutant or supernatural identities.
- Turnaround views are illustrative front, side and back references, not mathematically registered
  orthographic measurements. The 3D artist must reconcile small view inconsistencies during sculpting.
- Build one unique high-poly sculpt and retopologized game mesh per driver. Match anatomy in front,
  profile and back; separate eyes, teeth, tongue, hair, garment panels, hardware and removable props.
- Maintain existing driver IDs, gameplay, animation hooks, weapon sockets and per-character moves.
  Use smooth deformation, correctives, facial expression/viseme shapes, foot and hand IK, secondary
  hair/clothing/accessory physics with collision and performance LOD. Test the unarmed A-pose,
  idle, locomotion, combat, traversal, vehicle entry, weapon transitions and facial closeups.
- Use current in-game signature hue (hex below) for final color matching; the sheets show
  concept palettes, not replacement config values. Keep original and alternate identities distinct.
- Each sheet is preserved at its generated pixel dimensions as high-quality WebP for browsing.
  No existing asset or gameplay code is replaced. Alternate-specific sheets are not included here.

## Roster index

| # | Driver | Vehicle/fighter | Signature | Reference sheet |
|---|---|---|---|---|
| 01 | Sal Bellows | HELLBLOCK | `#ff7a1a` | [Front / side / back](images/drivers/turnarounds/01-hellblock.webp) |
| 02 | Vivi Gnash | SAWTOOTH | `#f5c518` | [Front / side / back](images/drivers/turnarounds/02-sawtooth.webp) |
| 03 | Silas Wake | PALLBEARER | `#efe6cf` | [Front / side / back](images/drivers/turnarounds/03-pallbearer.webp) |
| 04 | Hank Hitch | GALLOWS | `#1f86ff` | [Front / side / back](images/drivers/turnarounds/04-gallows.webp) |
| 05 | Muck Mulligan | GUTTERMAW | `#a8e61d` | [Front / side / back](images/drivers/turnarounds/05-guttermaw.webp) |
| 06 | Gino Gristle | GREASE TRAP | `#ff3f9e` | [Front / side / back](images/drivers/turnarounds/06-grease-trap.webp) |
| 07 | Bubba Crypt | TOMBHAUL | `#8a3ff0` | [Front / side / back](images/drivers/turnarounds/07-tombhaul.webp) |
| 08 | Nell Switch | SKIDRIFT | `#de2230` | [Front / side / back](images/drivers/turnarounds/08-skidrift.webp) |
| 09 | Major Kite | SKYREAVER | `#5cc8ff` | [Front / side / back](images/drivers/turnarounds/09-skyreaver.webp) |
| 10 | Leon Lacquer | BLACKTOP | `#c98a4a` | [Front / side / back](images/drivers/turnarounds/10-blacktop.webp) |
| 11 | Jet Hollow | MACHWRAITH | `#12e6b8` | [Front / side / back](images/drivers/turnarounds/11-machwraith.webp) |
| 12 | Ida Barrage | WARBRINGER | `#2fae5a` | [Front / side / back](images/drivers/turnarounds/12-warbringer.webp) |
| 13 | Gus Grade | EARTHMOVER | `#c8a743` | [Front / side / back](images/drivers/turnarounds/13-earthmover.webp) |
| 14 | Della Delay | RAILREAPER | `#d85554` | [Front / side / back](images/drivers/turnarounds/14-railreaper.webp) |
| 15 | Una Still | FROSTBITE | `#63d6d9` | [Front / side / back](images/drivers/turnarounds/15-frostbite.webp) |
| 16 | Rosa Cinder | BACKDRAFT | `#fa6650` | [Front / side / back](images/drivers/turnarounds/16-backdraft.webp) |
| 17 | Jo Rafter | SKYHOOK | `#94b4f2` | [Front / side / back](images/drivers/turnarounds/17-skyhook.webp) |
| 18 | Pearl Brine | UNDERTOW | `#22b6a0` | [Front / side / back](images/drivers/turnarounds/18-undertow.webp) |
| 19 | Mona Bounce | LOWBLOW | `#ef73cc` | [Front / side / back](images/drivers/turnarounds/19-lowblow.webp) |
| 20 | Dot Below | GRAVEWORM | `#ba8b5a` | [Front / side / back](images/drivers/turnarounds/20-graveworm.webp) |
| 21 | Otto Owe | IRON TITHE | `#e4bd72` | [Front / side / back](images/drivers/turnarounds/21-iron-tithe.webp) |
| 22 | Iris Errata | PRISMWRIT | `#bda3ff` | [Front / side / back](images/drivers/turnarounds/22-prismwrit.webp) |
| 23 | Mister Till | MISTER TILL | `#ffb537` | [Front / side / back](images/drivers/turnarounds/23-mister-till.webp) |
| 24 | Barnaby Boff | PUNCHLINE | `#d8402f` | [Front / side / back](images/drivers/turnarounds/24-punchline.webp) |
| 25 | Colette Volant | HIGHWIRE | `#64c7d0` | [Front / side / back](images/drivers/turnarounds/25-highwire.webp) |

## Individual sculpting specifications

### 01. Sal Bellows — HELLBLOCK

**Profile:** 49, human boxer, hot-rod muscle car, flame orange.  
**Design:** a massively broad barrel-chested boxer with huge piston-like forearms and taped fists, squat powerful legs, black pompadour, battered broad nose, crooked cocky grin, scarred face; open flame-orange boxing robe with muscle-car racing stripes, chrome belt hardware like a bumper, dark boxing trunks over fitted leggings, heavy hot-rod boots. A wrecking-ball heavyweight.  
**Rig:** Oversized fists, shoulder volume, robust neck; boxing robe hem and belt remain independent. Forearm twists and fist shapes need special corrective poses.  
**Reference:** [01-hellblock.webp](images/drivers/turnarounds/01-hellblock.webp)

### 02. Vivi Gnash — SAWTOOTH

**Profile:** 28, shark mutant, motorcycle with sidecar, acid yellow.  
**Design:** lean long-legged female shark-mutant humanoid, blue-gray skin, swept-back angular dorsal-fin crest, sharp serrated grin, gills, expressive feral anime eyes, black and acid-yellow biker leathers with jagged tire-tread seams, cropped asymmetrical jacket, knee guards, sawtooth metal accents, crooked stance. Shark-inspired face with humanlike expressive eyes.  
**Rig:** Fin crest secondary bones, gill and jaw shapes; thin legs bend naturally; jacket hems and hair fin clear both hand sockets.  
**Reference:** [02-sawtooth.webp](images/drivers/turnarounds/02-sawtooth.webp)

### 03. Silas Wake — PALLBEARER

**Profile:** 76, revenant, hearse, bone ivory.  
**Design:** extremely tall cadaverous supernatural undertaker revenant, drawn hollow cheeks and long pointed chin, skeletal pale gray skin, deep-set peculiar eyes, draped black mourning veil and battered high collar, coffin-shaped lapels, bone ivory piping, funeral gloves, long split frock coat and spindly boots. Macabre aristocratic manga caricature, not a generic skeleton.  
**Rig:** Veil, hair and long coat secondary chains; slender skeleton with supported elbows; jaw and cheeks deform before cloth.  
**Reference:** [03-pallbearer.webp](images/drivers/turnarounds/03-pallbearer.webp)

### 04. Hank Hitch — GALLOWS

**Profile:** 55, human repo man, tow truck, electric blue.  
**Design:** heavy-shouldered wiry middle-aged repo man with pronounced hook nose, strong jaw, stubbled face, squinted eyes, crooked cap, muscular asymmetric forearms, slouched weighty stance, electric blue towing work overalls, chain-tension harness and broad hook-shaped shoulder padding, heavy steel-toe boots. Tow-truck silhouette via costume, all human anatomy.  
**Rig:** Chain harness must avoid arm sweep; cap and glove meshes separate; asymmetric shoulders but shared grip sockets.  
**Reference:** [04-gallows.webp](images/drivers/turnarounds/04-gallows.webp)

### 05. Muck Mulligan — GUTTERMAW

**Profile:** 34, sewer toad mutant, street sweeper, acid lime.  
**Design:** squat ultra-wide toad mutant humanoid with bulging mismatched eyes, huge grinning rubbery mouth, warty lime-olive skin, sagging throat sac, short springy legs, elongated grubby hands, bristly brush tufts on battered road-sweeper work jacket, lime hazard piping, utility rubber apron, round industrial brush-like shoulder silhouette. Grotesquely funny and expressive.  
**Rig:** Wide jaw with tongue and throat-sac deformation; brush bristles grouped; short springy legs and broad hands retain grip.  
**Reference:** [05-guttermaw.webp](images/drivers/turnarounds/05-guttermaw.webp)

### 06. Gino Gristle — GREASE TRAP

**Profile:** 43, boar chef, food truck, hot pink.  
**Design:** enormous barrel-shaped boar mutant chef with expressive anime eyes, bristly snout, curled tusks, stocky legs, massive forearms, crooked tall chef's toque, grease-stained off-white apron and hot-pink diner stripe accents, dark charcoal cook trousers, oven-mitt gauntlets, aged kitchen boots; hungry manic grin. Food truck personified.  
**Rig:** Snout, tusk and jaw controls; chef hat, apron strings and belly/shoulder corrective shapes; mitts remain detachable.  
**Reference:** [06-grease-trap.webp](images/drivers/turnarounds/06-grease-trap.webp)

### 07. Bubba Crypt — TOMBHAUL

**Profile:** 38, ogre wrestler, monster truck, violet.  
**Design:** towering hulking ogre wrestler with wide cheekbones, protruding lower tusks, bruised purple skin, shaggy horns and monstrous grin, giant tire-like shoulder pads shaped as battered wrestling gear, violet flame stripes, heavily sculpted legs and broad stomping boots. Massive but organic, no cubic geometry.  
**Rig:** Horns fixed to skull, hair chains; broad shoulder gear collides with upper arms; wrestling squat and overhead reach require correctives.  
**Reference:** [07-tombhaul.webp](images/drivers/turnarounds/07-tombhaul.webp)

### 08. Nell Switch — SKIDRIFT

**Profile:** 24, human stunt rider, reverse trike, crimson.  
**Design:** lithe acrobatic young adult woman with wild asymmetrical twin ponytails, narrow expressive face, athletic long legs, forward-leaning triangular stunt silhouette, scuffed crimson stunt jacket with two-front-wheel racing motif, angular black riding trousers, elbow and knee armor, skinny riding boots, impudent smirk.  
**Rig:** Twin ponytails and belt straps articulated; lean torso and ankle/knee correctives for acrobatics; separate pads.  
**Reference:** [08-skidrift.webp](images/drivers/turnarounds/08-skidrift.webp)

### 09. Major Kite — SKYREAVER

**Profile:** 46, kestrel pilot, strike craft, sky blue.  
**Design:** sharp tall anthropomorphic kestrel pilot with narrow hooked beak, fierce large anime eyes, swept feather crest, angular avian face and humanoid body, sleek pilot suit, swept-back wing-lapel shoulders, sky-blue panels, worn aviator scarf and pointed boots, very lean angular aerodynamic silhouette, not robotic.  
**Rig:** Articulated beak/lower jaw, expressive eyelids, feather crest clusters and scarf secondary rig; wing-lapels clear arms.  
**Reference:** [09-skyreaver.webp](images/drivers/turnarounds/09-skyreaver.webp)

### 10. Leon Lacquer — BLACKTOP

**Profile:** 57, human road artist, street coupe, burnt copper.  
**Design:** cool lean older Black male road artist, angular face, long quiff, thin mustache, expressive sly eyelids, asymmetrical pinstriped black street-racer tailored jacket with burnt copper lines, trousers with paint-splashed cuffs, slender elegant shoes, distinctive vintage coupe silhouette translated into tailored angular lapels.  
**Rig:** Quiff secondary clusters, expressive eyelids and moustache; separate pinstriped fabric and chain; elegant articulated fingers.  
**Reference:** [10-blacktop.webp](images/drivers/turnarounds/10-blacktop.webp)

### 11. Jet Hollow — MACHWRAITH

**Profile:** 31, spectral racer, jet cycle, electric turquoise.  
**Design:** ethereal angular spectral male racer with lean elongated limbs, pale teal translucent-looking skin stylized with solid ink shapes, sweeping flame-shaped ghost hair, bright eyes, elongated predatory grin, aerodynamic jet-cycle racing suit with emerald-turquoise exhaust stream motif on lapels and back, split scarf tails, pointed boots. Organic spirit, no literal motorcycle head.  
**Rig:** Flame hair and long scarf use segmented secondary chains; stable humanoid jaw/eyes; emission accents not transparent body holes.  
**Reference:** [11-machwraith.webp](images/drivers/turnarounds/11-machwraith.webp)

### 12. Ida Barrage — WARBRINGER

**Profile:** 68, human commander, siege tank, military green.  
**Design:** short imposing sturdy elderly woman commander with powerful neck, sculpted robust arms, white swept-back hair and a broad helmet, angular weathered matriarchal face, sharp narrowed eyes, military green long coat with layered tank-track-shaped hems, padded shoulder mantle, medal ribbons, sturdy heavy boots, broad low tank silhouette.  
**Rig:** Helmet separate; coat mantle and tread hem articulated; strong shoulder and knee correctives for elderly compact proportions.  
**Reference:** [12-warbringer.webp](images/drivers/turnarounds/12-warbringer.webp)

### 13. Gus Grade — EARTHMOVER

**Profile:** 63, stone mutant, front loader, ochre yellow.  
**Design:** massive squat older stone-skinned mutant foreman, broad slablike organic craggy face with expressive eyebrows, muscular boulder-like shoulders and fists, stooped stance, hardhat with a bucket-shaped bent brim, ochre construction jacket and soot-black overalls, layered shovel-shaped lapels, thick tread work boots. Stone texture but not block-shaped limbs.  
**Rig:** Organic stone plates over deformable underlying mesh; hardhat separate; boulder hands with fully articulated fingers.  
**Reference:** [13-earthmover.webp](images/drivers/turnarounds/13-earthmover.webp)

### 14. Della Delay — RAILREAPER

**Profile:** 51, clockwork conductor, road train, dusty red.  
**Design:** tall narrow humanoid clockwork conductor with expressive near-human face, mechanical brass cheek seams and clockwork visible only at wrists and neck, long hooked nose, conductor cap, red-black locomotive-pattern coat, gold chain watch, long split tails, rail-tread boots, stern theatrical expression, elegant elongated train shape.  
**Rig:** Clockwork wrist cuffs and neck parts rigid to bone segments; coat tails, hair and watch chain tracked separately.  
**Reference:** [14-railreaper.webp](images/drivers/turnarounds/14-railreaper.webp)

### 15. Una Still — FROSTBITE

**Profile:** 72, ice moth mutant, snowcat, glacial cyan.  
**Design:** elegant elderly ice moth humanoid woman, big silvery anime eyes, expressive small face, feathery antennae, soft white icy fur collar and layered moth-wing hood, thick snow-cat parka with cyan ice panels, fur-edged broad snow boots and quilted leggings, calm peculiar silhouette, crystalline frost tips.  
**Rig:** Antennae and moth-wing coat articulation; braided hair and fur groups; soft collar clears neck and shoulders.  
**Reference:** [15-frostbite.webp](images/drivers/turnarounds/15-frostbite.webp)

### 16. Rosa Cinder — BACKDRAFT

**Profile:** 39, salamander rescuer, fire engine, coral orange.  
**Design:** stocky athletic female salamander mutant with expressive ember-red scaled skin, angular lizard-like snout with humanlike eyes, flame crest and thick tapering tail, big hands, battered fire-rescue helmet and dark firefighter coat with coral-orange bands, hose-like belt, heavy boots, strong protective heroic expression; fire engine caricature.  
**Rig:** Tail chain from pelvis with collision and wag controls; snout jaw; firefighter coat and hose accessory rigged independently.  
**Reference:** [16-backdraft.webp](images/drivers/turnarounds/16-backdraft.webp)

### 17. Jo Rafter — SKYHOOK

**Profile:** 30, human rigger, tower crane, pale blue.  
**Design:** exceptionally tall lanky woman rigger, long limbs and angular chin, huge wild hair swept in a triangular crane mast shape, fitted pale blue and orange rigging jacket, yellow harness, diagonal truss seams, long trousers, narrow tall boots, long expressive arms, absent-minded grin. Tall crane-like silhouette, not a machine.  
**Rig:** Truss accessory fixed to crest, dangling hook and hair secondary chains; long limbs need elbow and knee correctives.  
**Reference:** [17-skyhook.webp](images/drivers/turnarounds/17-skyhook.webp)

### 18. Pearl Brine — UNDERTOW

**Profile:** 58, anglerfish captain, hovercraft, sea teal.  
**Design:** short broad anglerfish mutant sea captain woman, deep teal skin, big luminous lure over brow, grotesquely expressive big angular teeth and wide mouth, webbed fingers, weathered captain cap, puffy circular hovercraft-skirt coat hem, dark rubberized waders, buoy-ring utility belt, squat maritime silhouette.  
**Rig:** Lure chain and fins, webbed hand rig, jaw expression; inflated coat skirt and rope/net secondary physics.  
**Reference:** [18-undertow.webp](images/drivers/turnarounds/18-undertow.webp)

### 19. Mona Bounce — LOWBLOW

**Profile:** 35, human bandleader, lowrider, candy pink.  
**Design:** curvy strong stylish Black woman bandleader with exaggerated hourglass silhouette and low grounded hips, spectacular sculpted curly hair, sly expressive anime eyes and smile, pink-black lowrider custom pinstripe jazz jacket, flared fitted trousers, stacked shoes, chrome belt, music motif, mischievous confident pose. Fully human.  
**Rig:** Voluminous curled hair in distinct rigged locks; expressive eyes/lips; flared trousers deform with ankles and hips.  
**Reference:** [19-lowblow.webp](images/drivers/turnarounds/19-lowblow.webp)

### 20. Dot Below — GRAVEWORM

**Profile:** 84, mole matriarch, tunnel borer, bronze sand.  
**Design:** very short elderly mole mutant matriarch, huge digging hands, long pointed snout, expressive tiny squint eyes, thick curved claws, mole fur, reinforced goggles above forehead, spiral-drill-shaped hat and coat seams, bronze-brown patched mining overalls, squat short legs and wide boots, grouchy grandmother humor.  
**Rig:** Oversized mole claws with individual finger rig; long snout/jaw; drill hat rigid; patchwork coat secondary bones.  
**Reference:** [20-graveworm.webp](images/drivers/turnarounds/20-graveworm.webp)

### 21. Otto Owe — IRON TITHE

**Profile:** 66, vault gargoyle, bullion carrier, gold.  
**Design:** hulking vault gargoyle humanoid with stone-gray organic skin, bat-like pointed ears, huge clenched jaw, hoarded gold tooth, gold-embossed dark banker armor coat with round vault-door chest motif, heavily sculpted broad forearms, massive square-ish coat hem but curved anatomical body, thick metal-toe shoes, miserly sneer.  
**Rig:** Vault chest plate rigid to sternum; shoulders/jaw/stone skin corrective shapes; coat split so leg movement is not blocked.  
**Reference:** [21-iron-tithe.webp](images/drivers/turnarounds/21-iron-tithe.webp)

### 22. Iris Errata — PRISMWRIT

**Profile:** 29, glass oracle, gyro interceptor, lilac.  
**Design:** tall slender glasslike humanoid oracle woman, elegant angular anime face, faceted translucent-looking lilac skin rendered with crisp flat ink planes, hair like sweeping fractured glass petals, prism-shaped shoulder trim on dark flight dress-coat, ring/gyro-themed belt, pointed fitted boots, serene unsettling expression, sleek silhouette.  
**Rig:** Glass hair clusters and gyro bracelets as distinct objects; flat faceted materials on deforming skin; coat tails secondary.  
**Reference:** [22-prismwrit.webp](images/drivers/turnarounds/22-prismwrit.webp)

### 23. Mister Till — MISTER TILL

**Profile:** ageless, carnival host, ticket booth, amber.  
**Design:** strange compact humanlike carnival ringmaster, short broad torso and long thin expressive arms, huge grin, exaggerated curled pointed nose and mobile eyebrows, tall battered amber top hat with ticket-stub brim, mustard-gold and black striped tailcoat with ticket-booth scalloped awning lapels, vest, bow tie, gloves and theatrical pointed shoes, sinister playful charm.  
**Rig:** Top hat and ticket ring rigid to skull, expressive long nose and giant smile via facial shapes, long glove fingers and coat tails.  
**Reference:** [23-mister-till.webp](images/drivers/turnarounds/23-mister-till.webp)

### 24. Barnaby Boff — PUNCHLINE

**Profile:** 48, prizefighting clown, clown car.  
**Design:** barrel-bodied boxer clown with a tiny big-top hat, two bursts of orange hair, red nose and wide grin; pleated ruff, spotted bow tie, striped singlet, yellow braces, diamond championship belt, starred shorts, checked boxing gloves and oversized star shoes.  
**Reference:** [24-punchline.webp](images/drivers/turnarounds/24-punchline.webp)

### 25. Colette Volant — HIGHWIRE

**Profile:** 32, harlequin aerialist, stunt streamliner.  
**Design:** tall, long-limbed aerialist with one red and one black belled pigtail, white face paint, stand-up collar, jewelled bodice, mismatched red and cream sleeves, diamond breeches, laced boots, swallow-tail coat and a spoked wheel on the back.  
**Reference:** [25-highwire.webp](images/drivers/turnarounds/25-highwire.webp)

## Implementation review

Require sculpt review against silhouette, front/side/back and deformation test poses, actual game
screenshots, and owner approval before replacing the existing driver visuals. Do not treat this
concept-only commit as a completed modeling or animation implementation.
