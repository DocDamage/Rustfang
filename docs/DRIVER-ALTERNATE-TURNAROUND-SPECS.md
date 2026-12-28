# RUSTFANG — Alternate driver turnarounds and signature weapon specification

All 25 alternate driver concepts on the `work` branch, companion to the [original driver references](DRIVER-TURNAROUND-SPECS.md). Canonical identities, names, colors, signature weapon names and unlocks follow `src/drivers/roster.js`, `src/drivers/kit.js`, `src/modes/variants.js` and `src/modes/cast-variants.js`. New art direction is proposed for sculpting; no gameplay changes or finished meshes are included.

## Modeling, animation and implementation requirements

- Preserve the manga/comic aesthetic: irregular heavy ink silhouettes, cel-shaded planes, visible hatching, worn materials, grotesque humor and expressive anatomy. Keep the original and alternate recognizable as the same individual but with unmistakably distinct silhouettes.
- Use the canonical base, shade and trim colors in the table. Skin, eyes and secondary materials can complement these hues. Sheet swatches and labels are illustrative; the text and repository source are authoritative.
- Sculpt alternate costume and silhouette changes as geometry, not palette swaps. Separate hair, headwear, secondary cloth, accessories, rigid armor and weapon meshes for appropriate skinning and physics.
- Front, side and back concept panels support modeling, but are not mathematically registered orthographic measurements. Reconcile small view inconsistencies by sculpt review. Preserve species anatomy and individually expressive facial shapes, visemes and game-scale readability.
- Retain the existing ID, alternate flag, unlock, rig interfaces, weapon attachment transforms, attack/traversal animation hooks, damage, reach, timing and collision. Test alternate and original weapon transitions; no new attacks or balance changes are implied by a weapon's concept art.
- Each driver has three ranged and three melee signature weapons. The current `loadout(id,index)` pairs ranged items 1–3 with melee items 4–6 respectively. Keep these pairings and asset names; the alternate appearance changes the visual mesh, material and silhouette only.
- Inspect neutral, locomotion, combat, traversal, vehicle entry, facial closeup and hand/weapon alignment in engine. Use collision proxies for secondary motion and LODs as appropriate. Obtain artist/owner approval before replacing any live assets.

## Shared street kit (loadout indices 3–5)

These six common weapon names from `kit.js` remain shared across the roster. The proposed alternate treatment is global: Yard Pistol — angular reinforced casing with a contrasting grip; Breaker Rifle — skeletal frame and armored side plate; Scrap Scatter — flared salvaged housing with asymmetrical shroud; Pipe — banded hooked end; Street Sign — torn shield-shaped plate and wrapped grip; Crowbar — angular counterweighted pry head. Apply each alternate's colors and surface motif while preserving the shared functional silhouettes and existing attachment/animation behavior. These are additional text-only art directions; the 138 illustrated signature slots are the individual kits.

## Alternate comparison index

| # | Driver | Alternate | Base / shade / edge | Original | Alternate |
|---|---|---|---|---|---|
| 01 | Sal Bellows | Ash Marauder | `#3c3c43` / `#241e20` / `#d35d39` | [Original](images/drivers/turnarounds/01-hellblock.webp) | [Sheet](images/drivers/alternate-turnarounds/01-hellblock.webp) |
| 02 | Vivi Gnash | Reef Ripper | `#287567` / `#253f3e` / `#d0c18d` | [Original](images/drivers/turnarounds/02-sawtooth.webp) | [Sheet](images/drivers/alternate-turnarounds/02-sawtooth.webp) |
| 03 | Silas Wake | Black Requiem | `#372c45` / `#1c2027` / `#d3c7b3` | [Original](images/drivers/turnarounds/03-pallbearer.webp) | [Sheet](images/drivers/alternate-turnarounds/03-pallbearer.webp) |
| 04 | Hank Hitch | Chain Marshal | `#6d797b` / `#333c42` / `#e4a94c` | [Original](images/drivers/turnarounds/04-gallows.webp) | [Sheet](images/drivers/alternate-turnarounds/04-gallows.webp) |
| 05 | Muck Mulligan | Sludge Baron | `#7a6440` / `#363c2b` / `#e3bf55` | [Original](images/drivers/turnarounds/05-guttermaw.webp) | [Sheet](images/drivers/alternate-turnarounds/05-guttermaw.webp) |
| 06 | Gino Gristle | Inferno Chef | `#9b3231` / `#40302d` / `#e3b660` | [Original](images/drivers/turnarounds/06-grease-trap.webp) | [Sheet](images/drivers/alternate-turnarounds/06-greasetrap.webp) |
| 07 | Bubba Crypt | Bone Crusher | `#d3c1a0` / `#63332f` / `#f3d9b2` | [Original](images/drivers/turnarounds/07-tombhaul.webp) | [Sheet](images/drivers/alternate-turnarounds/07-tombhaul.webp) |
| 08 | Nell Switch | Redline Phantom | `#292c43` / `#1e202a` / `#e76276` | [Original](images/drivers/turnarounds/08-skidrift.webp) | [Sheet](images/drivers/alternate-turnarounds/08-skidrift.webp) |
| 09 | Major Kite | Storm Kestrel | `#455b78` / `#26333f` / `#f3ad57` | [Original](images/drivers/turnarounds/09-skyreaver.webp) | [Sheet](images/drivers/alternate-turnarounds/09-skyreaver.webp) |
| 10 | Leon Lacquer | Midnight Ronin | `#30383c` / `#202629` / `#b78255` | [Original](images/drivers/turnarounds/10-blacktop.webp) | [Sheet](images/drivers/alternate-turnarounds/10-blacktop.webp) |
| 11 | Jet Hollow | Neon Revenant | `#452b63` / `#25223b` / `#53e6c7` | [Original](images/drivers/turnarounds/11-machwraith.webp) | [Sheet](images/drivers/alternate-turnarounds/11-machwraith.webp) |
| 12 | Ida Barrage | Siege Commander | `#8b3028` / `#392b26` / `#e1b34b` | [Original](images/drivers/turnarounds/12-warbringer.webp) | [Sheet](images/drivers/alternate-turnarounds/12-warbringer.webp) |
| 13 | Gus Grade | The Excavator | `#e1a331` / `#302c27` / `#f2d767` | [Original](images/drivers/turnarounds/13-earthmover.webp) | [Sheet](images/drivers/alternate-turnarounds/13-earthmover.webp) |
| 14 | Della Delay | Iron Express | `#52616c` / `#333b42` / `#e2c27b` | [Original](images/drivers/turnarounds/14-railreaper.webp) | [Sheet](images/drivers/alternate-turnarounds/14-railreaper.webp) |
| 15 | Una Still | Whiteout | `#c2d8da` / `#37566a` / `#759fb9` | [Original](images/drivers/turnarounds/15-frostbite.webp) | [Sheet](images/drivers/alternate-turnarounds/15-frostbite.webp) |
| 16 | Rosa Cinder | Crimson Rescue | `#732d28` / `#333031` / `#eac77e` | [Original](images/drivers/turnarounds/16-backdraft.webp) | [Sheet](images/drivers/alternate-turnarounds/16-backdraft.webp) |
| 17 | Jo Rafter | Atlas Rig | `#a67e32` / `#393d42` / `#d5d6c7` | [Original](images/drivers/turnarounds/17-skyhook.webp) | [Sheet](images/drivers/alternate-turnarounds/17-skyhook.webp) |
| 18 | Pearl Brine | Abyss Corsair | `#28526a` / `#212d37` / `#71d2c6` | [Original](images/drivers/turnarounds/18-undertow.webp) | [Sheet](images/drivers/alternate-turnarounds/18-undertow.webp) |
| 19 | Mona Bounce | Velvet Viper | `#6e3459` / `#312635` / `#e2b989` | [Original](images/drivers/turnarounds/19-lowblow.webp) | [Sheet](images/drivers/alternate-turnarounds/19-lowblow.webp) |
| 20 | Dot Below | Burrow King | `#397b70` / `#493629` / `#d39a51` | [Original](images/drivers/turnarounds/20-graveworm.webp) | [Sheet](images/drivers/alternate-turnarounds/20-graveworm.webp) |
| 21 | Otto Owe | The Collector | `#59364d` / `#252329` / `#dac7a0` | [Original](images/drivers/turnarounds/21-iron-tithe.webp) | [Sheet](images/drivers/alternate-turnarounds/21-iron-tithe.webp) |
| 22 | Iris Errata | Prismatic Warden | `#484773` / `#222a43` / `#71dedf` | [Original](images/drivers/turnarounds/22-prismwrit.webp) | [Sheet](images/drivers/alternate-turnarounds/22-prismwrit.webp) |
| 23 | Mister Till | Gilded House | `#214b40` / `#33271f` / `#f0c77c` | [Original](images/drivers/turnarounds/23-mister-till.webp) | [Sheet](images/drivers/alternate-turnarounds/23-till.webp) |
| 24 | Barnaby Boff | Funeral Funhouse | `#6e2c36` / `#2b2530` / `#b0863a` | [Original](images/drivers/turnarounds/24-punchline.webp) | [Sheet](images/drivers/alternate-turnarounds/24-punchline.webp) |
| 25 | Colette Volant | Death Trapeze | `#55306f` / `#24232b` / `#d8c9ad` | [Original](images/drivers/turnarounds/25-highwire.webp) | [Sheet](images/drivers/alternate-turnarounds/25-highwire.webp) |

## Individual alternate sculpt and weapon specifications

### 01. Sal Bellows — Ash Marauder / HELLBLOCK

**Identity:** 49, human boxer. Existing unlock: Win Demolition Derby.  
**Character redesign:** Cropped armored vest, weathered scrapyard boxer, asymmetrical reinforced shoulder, scarred features, charcoal muscle-armor and rust-orange markings; replace flowing robe with compact heavy blocking.  
**Signature slots:** Ranged — Bell Ringer, Cutman, Ringside Special; melee — Piston Mitt, Title Belt, Corner Iron.  
**Alternate prop direction:** Bell Ringer: flared bell muzzle; Cutman: needle-shaped medical prop with cross motif; Ringside Special: three open concentric rings; Piston Mitt: articulated piston gauntlet; Title Belt: champion crest and knuckle grip; Corner Iron: jagged angled corner hook.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/01-hellblock.webp)

### 02. Vivi Gnash — Reef Ripper / SAWTOOTH

**Identity:** 28, shark mutant. Existing unlock: Win Wreck Rally.  
**Character redesign:** Fin-tailed sea-raider long coat, ivory shell armor, sea-green bodywork, strong angular fins and sharklike feral expression; replace yellow biker leathers with a marine raider silhouette.  
**Signature slots:** Ranged — Chum Gun, Reef Spray, Jawbreaker; melee — Saw Spur, Fin Knife, Chain Flail.  
**Alternate prop direction:** Chum Gun: jaw-shaped shell muzzle; Reef Spray: forked shark-fin hull; Jawbreaker: triple turbine cluster; Saw Spur: serrated knuckle guard; Fin Knife: curved ivory fin blade; Chain Flail: three coral-tooth heads.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/02-sawtooth.webp)

### 03. Silas Wake — Black Requiem / PALLBEARER

**Identity:** 76, revenant. Existing unlock: Win War of Attrition.  
**Character redesign:** High ecclesiastical pointed headdress, coffin-lid trapezoid collar, gothic silver rail shoulder guards and layered ragged violet mourning robe replace the narrow undertaker frock coat.  
**Signature slots:** Ranged — Last Word, Wake Call, Six Feet; melee — Casket Key, Grave Spade, Lily Scythe.  
**Alternate prop direction:** Last Word: coffin-panel housing; Wake Call: hanging funeral bell; Six Feet: three tombstone covers and grave angel; Casket Key: ornate cross-shaped key; Grave Spade: broad crescent-edged spade; Lily Scythe: long curved blade with sculpted lilies.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/03-pallbearer.webp)

### 04. Hank Hitch — Chain Marshal / GALLOWS

**Identity:** 55, human repo man. Existing unlock: Win Convoy Assault.  
**Character redesign:** Wide-brim marshal hat, slate ragged long coat, amber winch shoulder pack, chain harness, weighted boots and stern stubbled face; replace blue overalls and crooked cap.  
**Signature slots:** Ranged — Repo Ratchet, Yard Dog, Late Fee; melee — Tow Hook, Yoke Bar, Axle Wrench.  
**Alternate prop direction:** Repo Ratchet: amber gear-ring muzzle; Yard Dog: twin-prong claw housing; Late Fee: large amber drum; Tow Hook: broad double-hook with chain; Yoke Bar: squared U-shaped yoke; Axle Wrench: long wrench with reinforced chain counterweight.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/04-gallows.webp)

### 05. Muck Mulligan — Sludge Baron / GUTTERMAW

**Identity:** 34, sewer toad. Existing unlock: Win Salvage Extraction.  
**Character redesign:** Sludge aristocrat in hopper-shaped crown, olive torn hooded cape and ochre overalls; purple warty skin, one cloudy eye, greasy throat sac and brush-fringed cuffs replace acid-lime street-sweeper jacket.  
**Signature slots:** Ranged — Drain Snake, Silt Spitter, Overflow; melee — Bristle Club, Grate Rake, Gum Scraper.  
**Alternate prop direction:** Drain Snake: elbow pipe and canister; Silt Spitter: two trap-like pipe housings; Overflow: crown hopper with curved hose; Bristle Club: stacked bristle head; Grate Rake: curved grate teeth; Gum Scraper: broad trapezoid scraper crown plate.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/05-guttermaw.webp)

### 06. Gino Gristle — Inferno Chef / GREASETRAP

**Identity:** 43, boar chef. Existing unlock: Win Stunt Carnage.  
**Character redesign:** Furnace helmet with stove-grille brim instead of tall toque, riveted red enamel apron with glowing stove belly, black double-breasted uniform, brass grille gauntlet and heavy vented boots.  
**Signature slots:** Ranged — Order Up, Gravy Boat, Deep Fryer; melee — Meat Press, Flat Top, Bone Cleaver.  
**Alternate prop direction:** Order Up: bell-shaped furnace vent housing; Gravy Boat: ornate sauce boat housing; Deep Fryer: triple fry-basket housing; Meat Press: hinged press gauntlet; Flat Top: square grill-head mallet; Bone Cleaver: giant curved vented cleaver with hook grip.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/06-greasetrap.webp)

### 07. Bubba Crypt — Bone Crusher / TOMBHAUL

**Identity:** 38, ogre wrestler. Existing unlock: Win Demolition Derby or Ring Out.  
**Character redesign:** Bone ribs replace violet tire shoulders, torn burgundy wrestling skirt, skull-faced warpaint, bone horns and giant ivory tread greaves. Remains the same hulking ogre, bone-monster-truck theme.  
**Signature slots:** Ranged — Grave Pop, Mud Shower, Big Air; melee — Tire Maul, Crypt Club, Crowd Pleaser.  
**Alternate prop direction:** Grave Pop: skull-ring energy housing; Mud Shower: double tube with rib cage guard; Big Air: three ring housings; Tire Maul: skull/spike tire head; Crypt Club: vertebral club with hooked skull; Crowd Pleaser: two-trophy hammer.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/07-tombhaul.webp)

### 08. Nell Switch — Redline Phantom / SKIDRIFT

**Identity:** 24, human stunt rider. Existing unlock: Win Drift Wars.  
**Character redesign:** Shaved-side high single coral ponytail, visor, pointed asymmetric wing shoulder, high-collar sleeveless midnight bodysuit and long side panels instead of twin ponytails and crimson stunt jacket.  
**Signature slots:** Ranged — Hairpin, Apex Burst, Tail Slide; melee — Split Baton, Curb Blade, Spin Staff.  
**Alternate prop direction:** Hairpin: open crescent luminous housing; Apex Burst: angular arrowhead hull; Tail Slide: crescent tail housing; Split Baton: two hooked batons; Curb Blade: curved broad knuckle-grip blade; Spin Staff: double star-ended pole.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/08-skidrift.webp)

### 09. Major Kite — Storm Kestrel / SKYREAVER

**Identity:** 46, kestrel pilot. Existing unlock: Win Vertical Warfare.  
**Character redesign:** High-collar winged flight coat, feathered shoulder layers, gold goggles, sharp crest with gold tips, tapered armored boots; replace sky-blue scarf and short flight suit.  
**Signature slots:** Ranged — Gust, Flak Choir, Dive Bell; melee — Talon, Wing Spar, Air Brake.  
**Alternate prop direction:** Gust: hooked beak-shaped compact prop; Flak Choir: twin horizontally stacked housings and swept fins; Dive Bell: clustered triple bell housings; Talon: triple curved gold claw; Wing Spar: double swept-wing pole blade; Air Brake: segmented folding wing fan.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/09-skyreaver.webp)

### 10. Leon Lacquer — Midnight Ronin / BLACKTOP

**Identity:** 57, human road artist. Existing unlock: Win Death Race.  
**Character redesign:** Ponytail and long swept quiff, graphite ronin robe and wide pleated trousers, copper layered samurai-style shoulder plates, paint-splattered sash, paint streaks on face and flared shoes instead of tailored vintage racer jacket.  
**Signature slots:** Ranged — Pinstripe, Tar Storm, Wet Paint; melee — Kerb Cutter, Striper Sword, Road Roller.  
**Alternate prop direction:** Pinstripe: slender pinstriped pointed housing; Tar Storm: layered copper shutter block; Wet Paint: three tubes on a paint-can housing; Kerb Cutter: angular paint-scraper blade; Striper Sword: narrow curved pinstripe saber; Road Roller: wide cylindrical roller mallet.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/10-blacktop.webp)

### 11. Jet Hollow — Neon Revenant / MACHWRAITH

**Identity:** 31, spectral racer. Existing unlock: Win Overclock.  
**Character redesign:** Pale lavender spectral hair with twin turquoise flame horns, purple split-tail high-collar racing coat, luminous rib straps and translucent sleeve tips; distinct from sleek turquoise jet suit.  
**Signature slots:** Ranged — Contrail, Echo Swarm, Afterburn; melee — Ghost Foil, Mach Rod, Turbine Claw.  
**Alternate prop direction:** Contrail: front turbine disk and swept fins; Echo Swarm: twin crescent turbine pods; Afterburn: clustered three turbines; Ghost Foil: crescent energy blade; Mach Rod: finned staff with turbine head; Turbine Claw: three curved luminous blades around turbine gauntlet.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/11-machwraith.webp)

### 12. Ida Barrage — Siege Commander / WARBRINGER

**Identity:** 68, human commander. Existing unlock: Win Titan Hunt.  
**Character redesign:** Elderly scarred siege commander with white hair and broad peaked cap, crimson formal long coat, medals and gold piping, giant asymmetric tank-track shoulder and layered armor dress instead of olive helmet and trench coat.  
**Signature slots:** Ranged — Roll Call, Ration Tin, Armistice; melee — Medal Knuckles, Parade Saber, Track Hammer.  
**Alternate prop direction:** Roll Call: star medal disk with short luminous housing; Ration Tin: armored ration case; Armistice: four-ring cluster; Medal Knuckles: star-medal gauntlet; Parade Saber: curved gold-guard ceremonial blade; Track Hammer: paired tank-tread wheels as hammer head.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/12-warbringer.webp)

### 13. Gus Grade — The Excavator / EARTHMOVER

**Identity:** 63, stone mutant. Existing unlock: Win Demolition Challenge.  
**Character redesign:** Wide split bucket-plate helmet, heavy yellow shoulder mantle plus asymmetrical shovel plate, cracked stone jaw and hands with yellow fissures, tooth-like knee and boot guards and dark rigger coveralls.  
**Signature slots:** Ranged — Surveyor, Gravel Pit, Bedrock; melee — Bucket Fist, Breaker Bar, Pile Driver.  
**Alternate prop direction:** Surveyor: triangular survey frame housing; Gravel Pit: excavator-bucket mouth; Bedrock: rectangular three-ring housing; Bucket Fist: tooth-front bucket gauntlet; Breaker Bar: triangular chisel blade with ring grip; Pile Driver: massive cylindrical hammer with luminous window.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/13-earthmover.webp)

### 14. Della Delay — Iron Express / RAILREAPER

**Identity:** 51, clockwork conductor. Existing unlock: Win Most Wanted.  
**Character redesign:** Steel-blue formal express commander coat with sculpted locomotive cowcatcher tails, broad peaked cap, monocle, elegant bun, ornate shoulder panels and brass clockwork joints instead of red rail uniform.  
**Signature slots:** Ranged — Punch Clock, Platform Six, Last Stop; melee — Signal Wand, Rail Pike, Coupler.  
**Alternate prop direction:** Punch Clock: prominent analog clock face; Platform Six: red and green signal lamp pods; Last Stop: engine housing with cowcatcher and three rings; Signal Wand: lantern staff with signal fins; Rail Pike: angular rail spike blade; Coupler: two-ended coupling head staff.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/14-railreaper.webp)

### 15. Una Still — Whiteout / FROSTBITE

**Identity:** 72, ice moth. Existing unlock: Win Survival World.  
**Character redesign:** Glacial snow-queen crystal crown, large white layered moth-wing cape with icy diamond fringe, quilted deep-blue belted coat, crystalline wrist guards and heavy snow boots instead of simpler icy cyan parka.  
**Signature slots:** Ranged — Sleet, Snow Blind, Polar Night; melee — Ice Pick, Frost Fan, Glacier Axe.  
**Alternate prop direction:** Sleet: snowflake-shaped disk housing; Snow Blind: twin ice-wing fork; Polar Night: triple frozen ring housing; Ice Pick: hooked crystal pick; Frost Fan: radial faceted blade fan; Glacier Axe: large curved twin crystal axe heads.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/15-frostbite.webp)

### 16. Rosa Cinder — Crimson Rescue / BACKDRAFT

**Identity:** 39, salamander rescuer. Existing unlock: Complete the finite Patrol.  
**Character redesign:** Ceremonial crimson rescue officer jacket instead of bulky turnout coat, gold sash and ribbed shoulder cape, goggles and tall crest, armored salamander tail, hose belt and gold trimmed boots.  
**Signature slots:** Ranged — Siren, Fog Bank, Flashover; melee — Halligan, Fire Bell, Roof Axe.  
**Alternate prop direction:** Siren: wide horn and beacon; Fog Bank: perforated twin brass housings with canisters; Flashover: three glowing ring housings; Halligan: hook and fork tool; Fire Bell: bell-headed hammer; Roof Axe: swept flame crest axe.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/16-backdraft.webp)

### 17. Jo Rafter — Atlas Rig / SKYHOOK

**Identity:** 30, human rigger. Existing unlock: Win Territory Conquest.  
**Character redesign:** Cable-loop braided updo above a crane truss headpiece, heavy ochre split safety coat, counterweight hip pouches, contrasting harness and asymmetrical steel truss shoulder instead of pale-blue fitted jacket.  
**Signature slots:** Ranged — Plumb Line, Bolt Rain, Sky Lift; melee — Snap Hook, Girder Sword, Winch Chain.  
**Alternate prop direction:** Plumb Line: open truss housing with plumb weight; Bolt Rain: stacked truss pods; Sky Lift: long triple winch spool; Snap Hook: carabiner-grip curved blade; Girder Sword: open lattice girder blade; Winch Chain: hook and counterweight flail.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/17-skyhook.webp)

### 18. Pearl Brine — Abyss Corsair / UNDERTOW

**Identity:** 58, anglerfish captain. Existing unlock: Win Motorball.  
**Character redesign:** Weathered corsair tricorne with two luminous lure stalks, white braided hair, pink-purple anglerfish skin, turquoise painted worn coat, rope/net belt and segmented hovercraft flotation skirt; pirate silhouette instead of ordinary captain cap and rubber waders.  
**Signature slots:** Ranged — Sea Glass, Salt Spray, Depth Charge; melee — Boat Hook, Coral Saw, Anchor.  
**Alternate prop direction:** Sea Glass: glowing orb in bronze cage; Salt Spray: branched coral twin housing; Depth Charge: triple flotation-ring face; Boat Hook: sickle-shaped hook and rope grip; Coral Saw: branch coral saber; Anchor: double turquoise anchor head with rope.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/18-undertow.webp)

### 19. Mona Bounce — Velvet Viper / LOWBLOW

**Identity:** 35, human bandleader. Existing unlock: Win Steel Cage.  
**Character redesign:** Sculpted two-tone champagne pin-up coiffure with jeweled clip, broad hood-like high collar, wine velvet tuxedo/corset with gold snake pinstripe, wheel-spoke flared hems and chunky platform shoes instead of candy-pink jazz jacket.  
**Signature slots:** Ranged — Backbeat, Snare Roll, Sub Drop; melee — Mic Stand, Bass Mallet, Tempo Cane.  
**Alternate prop direction:** Backbeat: circular horn array; Snare Roll: snare drum housing and twin cymbals; Sub Drop: triple speaker pod; Mic Stand: vintage microphone staff with winding snake; Bass Mallet: speaker-cabinet hammer; Tempo Cane: gold viper head cane.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/19-lowblow.webp)

### 20. Dot Below — Burrow King / GRAVEWORM

**Identity:** 84, mole matriarch. Existing unlock: Complete five procedural patrol contracts.  
**Character redesign:** Stone-spike teal crown, silver braided hair, spiral medallion and drill-shaped bronze shoulder armor, weathered green layered cloak and armored claw gauntlets instead of ordinary mining overalls and drill hat.  
**Signature slots:** Ranged — Earth Ear, Cave In, Core Sample; melee — Drill Claw, Root Pick, Fault Hammer.  
**Alternate prop direction:** Earth Ear: luminous concentric sonar disks; Cave In: paired drill-shaped housings; Core Sample: three open bronze rings; Drill Claw: triple thick digging claws; Root Pick: curved toothed pick; Fault Hammer: double conical drill head.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/20-graveworm.webp)

### 21. Otto Owe — The Collector / IRON-TITHE

**Identity:** 66, vault gargoyle. Existing unlock: Win the complete Boss Rush.  
**Character redesign:** Horned gold lock crown, plum debt collector long coat, gold ingot epaulet with hanging tags, keyhole belt, chained ledger and segmented gold gauntlets replace vault-door chest motif.  
**Signature slots:** Ranged — Penny Pincher, Coin Spill, Foreclosure; melee — Ledger Slab, Golden Rule, Vault Key.  
**Alternate prop direction:** Penny Pincher: circular coin ring housing; Coin Spill: stacked bullion slots; Foreclosure: triple vault-wheel face; Ledger Slab: brass-bound book shield/club; Golden Rule: gold ruler-like sword; Vault Key: giant wheel-headed key staff.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/21-iron-tithe.webp)

### 22. Iris Errata — Prismatic Warden / PRISMWRIT

**Identity:** 29, glass oracle. Existing unlock: Win Death Race or Wreck Rally.  
**Character redesign:** Vertical shattered-glass regal crown, faceted visor, dual rigid gyroscopic shoulder rings, floating-looking wrist rings, long angular indigo warden coat with cyan edges; more overt mechanical gyro silhouette than the original lilac oracle flight dress.  
**Signature slots:** Ranged — Fine Print, Spectrum, Redaction; melee — Glass Pen, Prism Lance, Mirror Edge.  
**Alternate prop direction:** Fine Print: faceted prism point and gyro ring; Spectrum: two multi-facet rings; Redaction: clustered shard casing; Glass Pen: long pen-like crystal rapier; Prism Lance: diamond lance with arc guards; Mirror Edge: segmented mirrored crescent blade.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/22-prismwrit.webp)

### 23. Mister Till — Gilded House / TILL

**Identity:** Ageless, carnival host. Existing unlock: Win Robot Royal Rumble.  
**Character redesign:** Gilded crown mounted on green top hat, gold ticket-stub epaulets, wavy white hair, monocle, multilayer scalloped green-and-gold tailcoat and curled shoes instead of mustard striped ringmaster uniform.  
**Signature slots:** Ranged — Admit One, Confetti Debt, House Cut; melee — Ticket Punch, Velvet Cane, Prize Wheel.  
**Alternate prop direction:** Admit One: illuminated ticket-booth slot; Confetti Debt: double ornate horn; House Cut: marquee-ring cluster; Ticket Punch: huge hinged jaws with striped finish; Velvet Cane: crown-headed cane; Prize Wheel: carnival spinner-headed mace.  
**Reference:** [Front / side / back, expressions and weapon studies](images/drivers/alternate-turnarounds/23-till.webp)

### 24. Barnaby Boff — Funeral Funhouse / PUNCHLINE

**Character redesign:** Dented top hat, swept grey hair, torn cream ruff, wine tailcoat with a coffin on the back, diamond waistcoat, coffin buckle, pinstripe trousers, spiked cuffs and curled-toe shoes.  
**Signature slots:** Ranged — Horn Blaster, Seltzer, Cross Blaster; melee — Boxing Gloves, Spring Gauntlet, Accordion Maul.  
**Alternate prop direction:** The same six props in funeral black, wine and tarnished brass, each with a small coffin charm.  
**Reference:** [Front / side / back](images/drivers/alternate-turnarounds/24-punchline.webp)

### 25. Colette Volant — Death Trapeze / HIGHWIRE

**Character redesign:** Bone-white swept coiffure and long plait with violet beneath, crystal brow piece, bat-wing bone mantle, plum corset, torn layered skirt open at the front, chained hip ring and hanging sickle.  
**Signature slots:** Ranged — Tumbler, Ring Toss, Trapeze Bow; melee — Crescent Hooks, Chain Sickle, Telescoping Scythe.  
**Alternate prop direction:** The same six props in plum, bone and steel, each with a pair of crystal drops.  
**Reference:** [Front / side / back](images/drivers/alternate-turnarounds/25-highwire.webp)

## Review gate

All 25 sheets must be checked against the original designs, matching variants and kit names. Treat illustrations as concept guidance; the final model must be validated for deformation, grip, clearance and in-game rendering. No game code or assets are replaced in this concept-only delivery.
