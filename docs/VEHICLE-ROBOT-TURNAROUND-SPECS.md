# RUSTFANG — Vehicle and robot turnaround specifications

Concept art companion to the [original driver sheets](DRIVER-TURNAROUND-SPECS.md) and [alternate driver sheets](DRIVER-ALTERNATE-TURNAROUND-SPECS.md). Every roster member has vehicle and robot references for the original and the unlocked alternate, including the special ticket booth. The two midway clowns, 24 and 25, have [a page of their own](VEHICLE-ROBOT-MIDWAY-SPECS.md). These are original concept designs, not existing in-game renders or production meshes. Canonical gameplay values and part names remain defined in source.

## Art and transformation contract

- Use detailed hand-inked manga mechanical caricatures: weathered painted armor, layered bevels and curved silhouettes, readable mechanical joints, purposeful panel seams and comic expression. Match the associated human/mutant driver's personality and costume palette, without literally placing a human head on the robot.
- Design one transforming machine with shared hard-surface pieces, not two independently sculpted unrelated models. Vehicle and robot silhouettes must be convincing at game camera distance. Preserve the original chassis topology and the corresponding moving wheels, tracks, fans and signature assemblies.
- All references are qualitative concept sheets; orthographic labels are viewing intentions, not CAD measurements. Resolve inconsistent wheel/part counts, facing, exact proportions, duplicated or omitted details against the actual source before building. Do not treat the images as authoritative collision or engineering blueprints.
- Current native assembly: `src/vehicles/<id>/model.js`, `src/parts/assemble.js` (mirror), `src/config/rigs/<id>.js`, `src/transform/part-path.js` and `src/transform/flip.js`. Parts have car and robot placements, bones, delay, optional gear poses and named relationships. Preserve all IDs, attachment names, pivot transforms, bone assignments, mirrored names, detachment semantics and movement.
- Alternate geometry: use `src/vehicles/boss-variants.js` and `src/vehicles/cast-variant-parts.js` as the integration surface, `variantOf(id)` for canonical palettes. Upgrade outer plating and equipment silhouette without changing gameplay, wheelbase, hitboxes, traversal, transform duration or damage. Keep part pivots and both end poses intact; same geometry must travel through the existing paths in both directions.
- Existing signature gear names and kit identifiers below come from `src/config/signature.js`, its roster/tour modules and `src/config/kits.js`; they are not driver handheld weapon slots. Retain disabled/detached gear behavior. Fictional equipment only; no functional weapon engineering.
- The modeler must test all original and alternate variants: vehicle neutral, steering, suspension, turbo, driving and weapon use; robot neutral, combat, finishers, traversal, grip, climb, leap, swim, damaged/part-loss states; transform forwards and backwards from ground/air/wall at multiple intermediate frames. Check no missing parts, duplicate wheels, new clipping, detached items reappearing or altered gameplay. Review in-game screenshots before approval.

## Comparison index

| # | Fighter | Chassis | Driver | Alternate | Paired reference |
|---|---|---|---|---|---|
| 01 | HELLBLOCK | Muscle car | Sal Bellows | Ash Marauder | [Sheet](images/vehicles/turnarounds/01-hellblock.webp) |
| 02 | SAWTOOTH | Motorcycle and sidecar | Vivi Gnash | Reef Ripper | [Sheet](images/vehicles/turnarounds/02-sawtooth.webp) |
| 03 | PALLBEARER | Hearse | Silas Wake | Black Requiem | [Sheet](images/vehicles/turnarounds/03-pallbearer.webp) |
| 04 | GALLOWS | Tow truck | Hank Hitch | Chain Marshal | [Sheet](images/vehicles/turnarounds/04-gallows.webp) |
| 05 | GUTTERMAW | Street sweeper | Muck Mulligan | Sludge Baron | [Sheet](images/vehicles/turnarounds/05-guttermaw.webp) |
| 06 | GREASE TRAP | Food truck | Gino Gristle | Inferno Chef | [Sheet](images/vehicles/turnarounds/06-greasetrap.webp) |
| 07 | TOMBHAUL | Monster truck | Bubba Crypt | Bone Crusher | [Sheet](images/vehicles/turnarounds/07-tombhaul.webp) |
| 08 | SKIDRIFT | Reverse trike | Nell Switch | Redline Phantom | [Sheet](images/vehicles/turnarounds/08-skidrift.webp) |
| 09 | SKYREAVER | Strike craft | Major Kite | Storm Kestrel | [Sheet](images/vehicles/turnarounds/09-skyreaver.webp) |
| 10 | BLACKTOP | Street coupe | Leon Lacquer | Midnight Ronin | [Sheet](images/vehicles/turnarounds/10-blacktop.webp) |
| 11 | MACHWRAITH | Jet cycle | Jet Hollow | Neon Revenant | [Sheet](images/vehicles/turnarounds/11-machwraith.webp) |
| 12 | WARBRINGER | Siege tank | Ida Barrage | Siege Commander | [Sheet](images/vehicles/turnarounds/12-warbringer.webp) |
| 13 | EARTHMOVER | Front loader | Gus Grade | The Excavator | [Sheet](images/vehicles/turnarounds/13-earthmover.webp) |
| 14 | RAILREAPER | Road train | Della Delay | Iron Express | [Sheet](images/vehicles/turnarounds/14-railreaper.webp) |
| 15 | FROSTBITE | Snowcat | Una Still | Whiteout | [Sheet](images/vehicles/turnarounds/15-frostbite.webp) |
| 16 | BACKDRAFT | Fire engine | Rosa Cinder | Crimson Rescue | [Sheet](images/vehicles/turnarounds/16-backdraft.webp) |
| 17 | SKYHOOK | Tower crane | Jo Rafter | Atlas Rig | [Sheet](images/vehicles/turnarounds/17-skyhook.webp) |
| 18 | UNDERTOW | Hovercraft | Pearl Brine | Abyss Corsair | [Sheet](images/vehicles/turnarounds/18-undertow.webp) |
| 19 | LOWBLOW | Lowrider | Mona Bounce | Velvet Viper | [Sheet](images/vehicles/turnarounds/19-lowblow.webp) |
| 20 | GRAVEWORM | Tunnel borer | Dot Below | Burrow King | [Sheet](images/vehicles/turnarounds/20-graveworm.webp) |
| 21 | IRON TITHE | Bullion carrier | Otto Owe | The Collector | [Sheet](images/vehicles/turnarounds/21-iron-tithe.webp) |
| 22 | PRISMWRIT | Gyro interceptor | Iris Errata | Prismatic Warden | [Sheet](images/vehicles/turnarounds/22-prismwrit.webp) |
| 23 | MISTER TILL | Ticket booth | Mister Till | Gilded House | [Sheet](images/vehicles/turnarounds/23-till.webp) |

## Individual specifications

### 01. HELLBLOCK — Ash Marauder

**Original form:** Flame-orange battered long-hood muscle hot rod, supercharger and muscular fenders; heavyweight boxer-mecha with thick piston fists, hood plates on shoulders/chest, bumper armor, rear spoiler and wheel details; broad powerful stance.  
**Alternate form:** Charcoal armor, rust-orange hood ribs, reinforced spoiler, asymmetrical stacked steel shoulder, racing-check scarred enamel; larger angular bumper and stepped piston forearm guards.  
**Palette:** original signature `#ff7a1a`; alternate body / shade / edge `#3c3c43` / `#241e20` / `#d35d39`.  
**Native part continuity:** Hood halves fold up to chest, split grille to abdomen, bumper to belt; front wheels sit on chest/back, rear wheels on calves, side pipes become forearm jets and tailpipes back nitro bells. **Concept review:** Original and alternate 3 vehicle and 3 robot views. Wheel arrangement illustrated; native chest/calves endpoints authoritative.  
**Existing alternate parts:** `hoodL`, `hoodR`, `frontBumperL`, `frontBumperR`, `spoiler`, `helmet`, `blower`.  
**Signature sockets (crest / relic / discipline):** Oni-Kabuto / Iron-Club Mantle / Bull-Dojo Stance  
**Existing gameplay:** armor 340, mass scalar 1.0, top speed 150 km/h, flip 0.3 s; supers `nitro` / `rush`; ultimates `wheels` / `round` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/01-hellblock.webp)

### 02. SAWTOOTH — Reef Ripper

**Original form:** Acid-yellow shark bike and sidecar, exactly three wheels, blade wheels, saw guard; slim agile shark samurai robot with two large blade wheels folded on back and smaller sidecar wheel, mechanical dorsal fin and cutting-saw motif.  
**Alternate form:** Sea-green/ivory shark fin armor, pointed shell-like sidecar plating, longer dorsal and tail fins, enlarged saw guard and serrated fin-based forearm blade; lean raider silhouette.  
**Palette:** original signature `#f5c518`; alternate body / shade / edge `#287567` / `#253f3e` / `#d0c18d`.  
**Native part continuity:** Two bike wheels fold to chest/back and drop to ankles in traversal gear; sidecar nose splits to upper arms, flanks to thighs, tail to pelvis. Keep the third sidecar wheel and saw assembly. **Concept review:** All views present; saw wheel back and shark-shell armor, native third wheel must remain.  
**Existing alternate parts:** `dorsalFin`, `tailFin`, `tankL`, `tankR`, `lidTop`, `forkBladeL`, `forkBladeR`, `sidecarScales`, `sawBar`.  
**Signature sockets (crest / relic / discipline):** Kusari-Sidecar / Twin-Tooth Daikatana / Blood-Track Ritual  
**Existing gameplay:** armor 244, mass scalar 0.81, top speed 160 km/h, flip 0.2 s; supers `ripper` / `cyclone`; ultimates `buzzsaw` / `cuts` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/02-sawtooth.webp)

### 03. PALLBEARER — Black Requiem

**Original form:** Bone-ivory on soot-black long vintage funeral hearse, gothic carriage rails, coffin compartment; tall cadaverous undertaker robot, narrow funeral mask, long mechanical cloak panels, coffin rear shell and crescent blade.  
**Alternate form:** Violet-black coffin hearse with silver mourning rails and enlarged funerary moon seal; angular coffin-lid collar, cathedral rail shoulders, tall pointed helm and longer segmented cloak, ornate crescent blade.  
**Palette:** original signature `#efe6cf`; alternate body / shade / edge `#372c45` / `#1c2027` / `#d3c7b3`.  
**Native part continuity:** Three-piece coffin lid forms scythe blade; two roof rails join to form shaft, coffin-shell and cloak panels fold around robot; preserve the scythe's right-hand grip. **Concept review:** All views present; scythe in front and profile, coffin lid on back is concept-only; native coffin-lid-to-scythe mapping authoritative.  
**Existing alternate parts:** `grilleShell`, `roofOuterL`, `roofOuterR`, `mourningRailL`, `mourningRailR`, `moonSeal`, `moonBlade`.  
**Signature sockets (crest / relic / discipline):** Casket Gate / Mourning Bell / Shroud Walk  
**Existing gameplay:** armor 258, mass scalar 1.05, top speed 130 km/h, flip 0.35 s; supers `casket` / `reaping`; ultimates `procession` / `grave` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/03-pallbearer.webp)

### 04. GALLOWS — Chain Marshal

**Original form:** Electric-blue battered recovery truck, crane boom, hook cable and yoke; broad wiry towing robot, crane-bearing back, heavy winding shoulder/cable hardware and articulated hook arm.  
**Alternate form:** Slate recovery armor and amber lamp gantry, reinforced tow yoke and bumper, broad marshal-like helmet, massive winch shoulder and chain guard, squared recovery-hook silhouette.  
**Palette:** original signature `#1f86ff`; alternate body / shade / edge `#6d797b` / `#333c42` / `#e4a94c`.  
**Native part continuity:** Crane mast folds against chest; winch on right upper arm, telescopic boom forms right arm and hook in hand. Keep cable, pulley and left grip clear. **Concept review:** Original and alternate 3 vehicle and 3 robot views. Crane appears on robot back rather than forming native right arm; use native crane mapping.  
**Existing alternate parts:** `bonnetL`, `bonnetR`, `lampGantry`, `helmet`, `towYoke`, `pushBumperL`, `pushBumperR`.  
**Signature sockets (crest / relic / discipline):** Executioner's Boom / Anchor-Chain Rosary / Hangman's Counterweight  
**Existing gameplay:** armor 326, mass scalar 1.2, top speed 115 km/h, flip 0.35 s; supers `repo` / `whirl`; ultimates `impound` / `wrecking` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/04-gallows.webp)

### 05. GUTTERMAW — Sludge Baron

**Original form:** Acid lime industrial sweeper, rotating circular brush assemblies, hopper and suction trunk; squat wide toad-like samurai robot with brush/paddle forearms, filter cheeks and hopper back.  
**Alternate form:** Ochre baron sweeper, olive hopper, reinforced sludge fins, dripping mechanical crown-shaped hopper guards, heavy bristle fringes and wider scraper plates; broader royal toad mask.  
**Palette:** original signature `#a8e61d`; alternate body / shade / edge `#7a6440` / `#363c2b` / `#e3bf55`.  
**Native part continuity:** Gutter brush pair becomes fists with motor and swing arms; main roller halves become articulated tail at pelvis; preserve suction trunk and hopper shell. **Concept review:** All views present; brush fists and hopper visible, use native roller-tail endpoints even where obscured by armor.  
**Existing alternate parts:** `brow`, `hopperL`, `hopperR`, `sludgeFinL`, `sludgeFinR`, `cheekFilterL`, `cheekFilterR`, `hopperScraperL`, `hopperScraperR`.  
**Signature sockets (crest / relic / discipline):** Devourer's Menpo / Scrap-Orbit Rosary / Sewer-Breath Purge  
**Existing gameplay:** armor 338, mass scalar 1.3, top speed 105 km/h, flip 0.4 s; supers `returns` / `vortex`; ultimates `cleaning` / `swallow` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/05-guttermaw.webp)

### 06. GREASE TRAP — Inferno Chef

**Original form:** Hot-pink and off-white greasy food truck, serving hatch, kitchen grilles, cleaver sign and chef motif; barrel-shaped boar-like mechanical chef with oven torso, stove armor and cleaver attachment.  
**Alternate form:** Red enamel furnace food truck, brass stove grille, riveted heat shields and vented furnace crown, kiln apron and heavy grill forearms; oversized heat-shielded cleaver silhouette.  
**Palette:** original signature `#ff3f9e`; alternate body / shade / edge `#9b3231` / `#40302d` / `#e3b660`.  
**Native part continuity:** Kitchen oven becomes burning chest, stock pots form fists, fryers remain on chest and floor plates swing to forearms; maintain separate hatch, roof, cleaver sign and stove grille. **Concept review:** All views present; oven chest and alternate furnace armor visible.  
**Existing alternate parts:** `crown`, `heatShieldL`, `heatShieldR`, `stoveGrille`, `cleaverSign`, `kilnApron`.  
**Signature sockets (crest / relic / discipline):** Kiln-Heart Core / Butcher's Tongs / Iron-Hot Griddle  
**Existing gameplay:** armor 350, mass scalar 1.45, top speed 95 km/h, flip 0.45 s; supers `cooker` / `greasefire`; ultimates `dinner` / `special` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/06-greasetrap.webp)

### 07. TOMBHAUL — Bone Crusher

**Original form:** Violet giant monster truck, four oversized tread tires, toothy skull grille and tusks; hulking ogre wrestler robot with heavy tires, giant shoulder armor, crash rails and skull-like mask.  
**Alternate form:** Ivory bone ribs, burgundy chassis, longer cab tusks and reinforced crash rails, enlarged headstone plates; rib-cage shoulder armor and toothlike tread guards, bone-headed ram/maul motif.  
**Palette:** original signature `#8a3ff0`; alternate body / shade / edge `#d3c1a0` / `#63332f` / `#f3d9b2`.  
**Native part continuity:** Two front tires carry shoulders, two rear tires fold to chest/back hump; retain four wheel meshes, tusks, truck bed, crash rails and headstone plates. **Concept review:** All views present; native rear tires belong on chest/back rather than calves as drawn.  
**Existing alternate parts:** `grille`, `cabTuskL`, `cabTuskR`, `crashRailL`, `crashRailR`, `helmet`, `headstoneL`, `headstoneR`.  
**Signature sockets (crest / relic / discipline):** Gravebreaker Kabuto / Faultline Pistons / Wrecker's Spine  
**Existing gameplay:** armor 360, mass scalar 1.4, top speed 102 km/h, flip 0.4 s; supers `highway` / `sixfeet`; ultimates `crusher` / `crawl` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/07-tombhaul.webp)

### 08. SKIDRIFT — Redline Phantom

**Original form:** Crimson reverse trike exactly two front wheels one rear wheel, open racing cockpit and tail fins; lightweight narrow stunt robot, wheel pods, beaked helm, twin blade bars.  
**Alternate form:** Midnight reverse trike with coral crests and enlarged tail fins, diagonal race graphics; asymmetric sharp fin armor, pointed coral visor, wing-shaped forearm blades, sleek aerodynamic leg armor.  
**Palette:** original signature `#de2230`; alternate body / shade / edge `#292c43` / `#1e202a` / `#e76276`.  
**Native part continuity:** Front wheels become independently turning shoulder shields; single rear wheel folds to chest/back, maintaining exactly three wheels. Preserve bar blades and tail fins. **Concept review:** All views present, two front wheels one rear on both forms; original bar blades and alternate integrated blade housings.  
**Existing alternate parts:** `beak`, `finL`, `finR`, `helmet`, `barBladeL`, `barBladeR`, `podL`, `podR`.  
**Signature sockets (crest / relic / discipline):** Kamasplit Crest / Slipstream Tanto / Afterimage Lattice  
**Existing gameplay:** armor 260, mass scalar 0.86, top speed 166 km/h, flip 0.2 s; supers `pinwizard` / `thousandone`; ultimates `skidlanes` / `skidchain` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/08-skidrift.webp)

### 09. SKYREAVER — Storm Kestrel

**Original form:** Sky-blue original swept strike craft, compact pointed cockpit and twin wing blades, no wheels required; avian lean samurai robot with folded swept wing panels and sharp beak helmet, wing swords.  
**Alternate form:** Blue-grey craft with gold canards, swept longer wing tips and crest, gold-tipped angular silhouette; gold visor, feather-like articulated wing armor, more pronounced canard shoulder guards, swept twin blades.  
**Palette:** original signature `#5cc8ff`; alternate body / shade / edge `#455b78` / `#26333f` / `#f3ad57`.  
**Native part continuity:** Four wing sections: inner pair at chest/back, outer blade pair on upper arms. Front lift fans fold to pelvis and rear fans to chest/back. Preserve all lift fans. **Concept review:** All views present; preserve physical lift fans at pelvis/back and the wing blade upper-arm attachment rather than duplicate loose blades.  
**Existing alternate parts:** `crest`, `wingL`, `wingR`, `canardL`, `canardR`, `nose`, `bladeL`, `bladeR`.  
**Signature sockets (crest / relic / discipline):** Storm-Tengu Kabuto / Thunder-Naginata / Updraft Array  
**Existing gameplay:** armor 300, mass scalar 0.95, top speed 150 km/h, flip 0.3 s; supers `funeral` / `fallingstar`; ultimates `protocol` / `judgement` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/09-skyreaver.webp)

### 10. BLACKTOP — Midnight Ronin

**Original form:** Burnt copper and charcoal low street coupe, hand-painted pinstripes, coupe roof and broad hood; lean elegant road ronin robot with bonnet armor, shutters, long lamellar plates and blade.  
**Alternate form:** Graphite coupe, copper shutters and reinforced samurai armor, ivory paint slash marks; high collar, layered copper shoulder shutters, reinforced helmet crest and long skirt pleats, copper-edged road blade.  
**Palette:** original signature `#c98a4a`; alternate body / shade / edge `#30383c` / `#202629` / `#b78255`.  
**Native part continuity:** Split bonnet and keel become chest; nose plates fold to pelvis; maintain scabbard and sword continuity, shutters and actual wheel bone endpoints. **Concept review:** All views present; retain all wheels and scabbard even where hidden by skirt; high collar and shutter lamellae strong variation.  
**Existing alternate parts:** `bonnetL`, `bonnetR`, `shutterL`, `shutterR`, `helmet`, `pleatsL`, `pleatsR`, `spikes`.  
**Signature sockets (crest / relic / discipline):** Sheathline Katana / Dead-Stop Gyro / Redline Feint Matrix  
**Existing gameplay:** armor 325, mass scalar 1.05, top speed 148 km/h, flip 0.28 s; supers `boulevard` / `eightcount`; ultimates `lastlap` / `lastcount` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/10-blacktop.webp)

### 11. MACHWRAITH — Neon Revenant

**Original form:** Electric turquoise sleek jet cycle, paired jet turbine pods, sharp aerodynamic hull; elongated spectral speed robot, turbine housings, lance and fin crest.  
**Alternate form:** Amethyst jet cycle with enlarged turquoise twin crests, turbine fins and halo, purple panel armor; dramatic long fin crest, turbine-ring forearms and jagged violet shrouds, crescent-tipped lance.  
**Palette:** original signature `#12e6b8`; alternate body / shade / edge `#452b63` / `#25223b` / `#53e6c7`.  
**Native part continuity:** Twin turbine pods and main nozzles rotate upright behind chest; pod fins and halo stay at chest/back, wrist burners move to forearms; keep lance segments and running gear. **Concept review:** All views present; halo should remain attached to chest/back as sourced rather than float. Extra turbine-like wrist imagery is housing only.  
**Existing alternate parts:** `crestL`, `crestR`, `beakL`, `beakR`, `podFinL`, `podFinR`, `halo`, `sodeL`, `sodeR`.  
**Signature sockets (crest / relic / discipline):** Raijin Turbine Halo / Sky-Piercer Javelin / Phantom Gearshift  
**Existing gameplay:** armor 275, mass scalar 0.93, top speed 172 km/h, flip 0.22 s; supers `mach_madness` / `twin_turbine`; ultimates `redline_run` / `redline_dive` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/11-machwraith.webp)

### 12. WARBRINGER — Siege Commander

**Original form:** Military green wide tracked siege tank with original fictional cannon turret, broad glacis and heavy track units; stout large samurai commander robot with tank track legs/armor, turret/cannon remains physical, broad helmet and layered plates.  
**Alternate form:** Red-brown siege commander tank with gold crest and reinforced glacis ribs, taller cannon decorative collar; heavy asymmetrical tread shoulder motifs, red formal lamellar armor, gold crest and armored cannon housing.  
**Palette:** original signature `#2fae5a`; alternate body / shade / edge `#8b3028` / `#392b26` / `#e1b34b`.  
**Native part continuity:** Four track units split into two feet and two shins. Retain turret/cannon, deployable shields, rotating banner and staged helmet transformation. **Concept review:** All views present; armor treads on shoulder stylized, keep four native tracking units on feet and shins.  
**Existing alternate parts:** `glacis`, `sodeL`, `sodeR`, `cannonBarrel`, `kabuto`.  
**Signature sockets (crest / relic / discipline):** Daimyo Banner Array / Siege-Nodachi / Bulwark Deployment  
**Existing gameplay:** armor 400, mass scalar 1.5, top speed 92 km/h, flip 0.45 s; supers `barrage` / `suppression`; ultimates `opzero` / `firingline` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/12-warbringer.webp)

### 13. EARTHMOVER — The Excavator

**Original form:** Ochre-yellow industrial four-wheel front loader, broad scoop and hydraulic arms; massive stocky construction samurai robot, bucket splits as shield and shovel blade, lift arms into shoulders/forearms, front wheels at hips, rear wheels lower legs.  
**Alternate form:** Brighter yellow shovel-edge and reinforced hazard bars, helmet larger split crown, hazard shoulder guards, tooth-protected knee armor, reinforced scoop shield and shovel edge.  
**Palette:** original signature `#c8a743`; alternate body / shade / edge `#e1a331` / `#302c27` / `#f2d767`.  
**Native part continuity:** Scoop left half becomes shield and right cutting edge becomes blade; preserve physical hydraulic arm linkage, cab crown and four wheels; follow current rig endpoints. **Concept review:** All views present; bucket half shields and four wheels visible, maintain left shield/right shovel distinction.  
**Existing alternate parts:** `shovelShield`, `shovelEdge`, `hazardBarL`, `hazardBarR`, `sodeL`, `sodeR`, `maedate`.  
**Signature sockets (crest / relic / discipline):** FOREMAN'S KABUTO / KENTŌ BUCKET / LEVEL LINE  
**Existing gameplay:** armor 392, mass scalar 1.48, top speed 94 km/h, flip 0.43 s; supers `earthmover_run` / `earthmover_kata`; ultimates `earthmover_road` / `earthmover_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/13-earthmover.webp)

### 14. RAILREAPER — Iron Express

**Original form:** Dusty crimson pinstriped road train, three short connected modules with wheeled bogies (no rails), ivory powered nose; tall rail ronin, nose chest, couplers as staff, module panel skirt and bogie foot rollers.  
**Alternate form:** Steel-blue, gold pilot guards, longer signal fins, formal cap-like crest and gold cowcatcher skirt; signal lamps and ornate segmented coupling staff, extended shoulder fins.  
**Palette:** original signature `#d85554`; alternate body / shade / edge `#52616c` / `#333b42` / `#e2c27b`.  
**Native part continuity:** Three connected road modules fold into robot; nose chest, coupler/staff assembly, bogie rolling gear and segmented panel skirt, keep hitch continuity. **Concept review:** All views present; three connected road modules, alternate longer signal fins; verify all wheel/bogie parts and staff couplers in native rig.  
**Existing alternate parts:** `nose`, `finsL`, `finsR`, `helmet`, `pilotL`, `pilotR`, `redSignal`, `roofL`, `roofR`.  
**Signature sockets (crest / relic / discipline):** SIGNAL MON / SWITCHSTAFF / TIMETABLE  
**Existing gameplay:** armor 318, mass scalar 1.15, top speed 158 km/h, flip 0.33 s; supers `railreaper_run` / `railreaper_kata`; ultimates `railreaper_road` / `railreaper_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/14-railreaper.webp)

### 15. FROSTBITE — Whiteout

**Original form:** Glacial cyan armored snowcat with articulated tracked running gear, snow plow, layered ice-shaped trim; bulky arctic samurai with track feet and plow-derived shield/blades, crystalline crown and shoulder panels.  
**Alternate form:** Glacial white and blue snowcat, larger ice crown, heavier snow wings and glacial spine, broad mothlike segmented back panels and snowflake crest, jagged ice-edged plow shield.  
**Palette:** original signature `#63d6d9`; alternate body / shade / edge `#c2d8da` / `#37566a` / `#759fb9`.  
**Native part continuity:** Keep track halves, plow segments, crown, snow wings, and glacier lip as independent folding rigid parts. Match each native part's pose; do not replace tracks with wheels. **Concept review:** All views present; plow shield and blade, track feet and enlarged ice crown, preserve native track segmentation and gear attachments.  
**Existing alternate parts:** `rimeCrown`, `snowWingL`, `snowWingR`, `kabuto`, `glacierSpine`, `glacierLip`.  
**Signature sockets (crest / relic / discipline):** RIME MENPO / GLACIER EDGE / CRAMPON VOW  
**Existing gameplay:** armor 328, mass scalar 1.17, top speed 113 km/h, flip 0.36 s; supers `frostbite_run` / `frostbite_kata`; ultimates `frostbite_road` / `frostbite_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/15-frostbite.webp)

### 16. BACKDRAFT — Crimson Rescue

**Original form:** Coral orange original fictional fire engine with pressure tank, split rescue ladder and paired yellow hose reels; sturdy rescue robot, tank ribbed torso, hose reels forearms, split ladder and gold flame crest.  
**Alternate form:** Dark crimson fire engine with gold crest, ribbed shoulder shields, reinforced light bars and bumpers, ceremonial rescue helmet, layered gold shoulders, split ladder with ornate shielded ends.  
**Palette:** original signature `#fa6650`; alternate body / shade / edge `#732d28` / `#333031` / `#eac77e`.  
**Native part continuity:** Split rescue ladder, twin hose winders and back pressure tank; tank shell ribbed torso and reels to forearm coils. Preserve ladder segments, pressure assembly and cab as defined by source. **Concept review:** All views present; hose reels and split ladder preserved as recognizable features, ensure actual pressure tank and ladder end poses.  
**Existing alternate parts:** `maedate`, `sodeL`, `sodeR`, `toolChestL`, `toolChestR`, `lightBarL`, `lightBarR`, `bumperL`, `bumperR`.  
**Signature sockets (crest / relic / discipline):** RESCUE VISOR / TWIN LADDERS / SAFETY VALVE  
**Existing gameplay:** armor 356, mass scalar 1.35, top speed 106 km/h, flip 0.39 s; supers `backdraft_run` / `backdraft_kata`; ultimates `backdraft_road` / `backdraft_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/16-backdraft.webp)

### 17. SKYHOOK — Atlas Rig

**Original form:** Pale-blue and construction-orange mobile tower crane with compact chassis, rotating telescoping lattice mast, folded outriggers, counterweights; lanky crane robot, lattice ends fold over elbows, center mast sections form right-wrist pole blade, counterweights at hips.  
**Alternate form:** Ochre crane with steel counterweights, bolted truss guards, larger triangular crest, reinforced lattice shoulders, taller blade staff with contrasting braces and heavy counterweight hip armor.  
**Palette:** original signature `#94b4f2`; alternate body / shade / edge `#a67e32` / `#393d42` / `#d5d6c7`.  
**Native part continuity:** Outer triangular jib splits along spine into lattice ends at elbows; center pipe sections join at right wrist as naginata; retain counterweights and outriggers. **Concept review:** All views present; truss staff, counterweights and elbow armor; ensure actual lattice and wheel geometry inventory present.  
**Existing alternate parts:** `maedate`, `counterweightL`, `counterweightR`, `sodeL`, `sodeR`, `crescent`, `crossbeamL`, `crossbeamR`.  
**Signature sockets (crest / relic / discipline):** TRIGON KABUTO / SKYBRACE / PLUMBLINE  
**Existing gameplay:** armor 315, mass scalar 1, top speed 118 km/h, flip 0.33 s; supers `skyhook_run` / `skyhook_kata`; ultimates `skyhook_road` / `skyhook_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/17-skyhook.webp)

### 18. UNDERTOW — Abyss Corsair

**Original form:** Sea teal low armored hovercraft, segmented skirt and ducted fans, no road wheels; squat tidal samurai robot, skirt becomes hip armor, fan rings shoulder shields, deck torso, rear rudders twin curved blades.  
**Alternate form:** Deep navy with turquoise enlarged bow breaker and reinforced vanes, pirate sea-captain crest, broader segmented flotation skirt plates, turquoise twin curved rudder sabers and fan shield rims.  
**Palette:** original signature `#22b6a0`; alternate body / shade / edge `#28526a` / `#212d37` / `#71d2c6`.  
**Native part continuity:** Skirt is rigid articulated squares with independent breaks; preserve fan rings, bow blades and rear rudder sabers, use native endpoints rather than floating skirt. **Concept review:** All views present; shoulder fans and hip skirt visible, preserve articulated rudder sabers in native pose instead of treating the blades as fixed fins.  
**Existing alternate parts:** `vaneL`, `vaneR`, `breaker`, `kabuto`, `bowInlayL`, `bowInlayR`, `rudderSaberL`, `rudderSaberR`.  
**Signature sockets (crest / relic / discipline):** WAVE MENPO / DUAL IMPELLERS / EBB VOW  
**Existing gameplay:** armor 322, mass scalar 1.06, top speed 126 km/h, flip 0.32 s; supers `undertow_run` / `undertow_kata`; ultimates `undertow_road` / `undertow_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/18-undertow.webp)

### 19. LOWBLOW — Velvet Viper

**Original form:** Candy pink hydraulic long low coupe, six-piece hood, chrome bumpers, articulated suspension; short stylish rhythm-duelist robot, hood breastplate lamellae, wheels shoulder/hips, hydraulic pistons legs and paired bumper kama.  
**Alternate form:** Wine paint and champagne crown, gold snake pinstripes, longer hood trim and wing plates; glamorous flared lamellar hip armor and diamond crest, gold serpentine edged twin sickles.  
**Palette:** original signature `#ef73cc`; alternate body / shade / edge `#6e3459` / `#312635` / `#e2b989`.  
**Native part continuity:** Six hood pieces become three pairs of V-shaped chest breastplates; retain wheel and hydraulic articulation, bumper-derived paired sickles and crest. **Concept review:** All views present; keep native hydraulic suspension and blade attachment positions consistent across views.  
**Existing alternate parts:** `crown`, `hood0L`, `hood0R`, `helmet`, `wingL`, `wingR`, `diamond`, `bumperL`, `bumperR`.  
**Signature sockets (crest / relic / discipline):** DIAMOND MON / CHROME KAMA / HYDRAULIC KATA  
**Existing gameplay:** armor 326, mass scalar 0.84, top speed 143 km/h, flip 0.24 s; supers `lowblow_run` / `lowblow_kata`; ultimates `lowblow_road` / `lowblow_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/19-lowblow.webp)

### 20. GRAVEWORM — Burrow King

**Original form:** Bronze rust tracked fictional tunnel borer, circular cutter and rear screw; short heavy subterranean oni robot, cutter guard halves peel to forearms, spindle and trailing screw become guarded staff, tracks legs.  
**Alternate form:** Teal bronze borer with expanded cutter guards, reinforced pauldrons, stone-like pointed crown, spiral emblems; huge drill claw shields, layered teal armor and bronze auger staff.  
**Palette:** original signature `#ba8b5a`; alternate body / shade / edge `#397b70` / `#493629` / `#d39a51`.  
**Native part continuity:** Two semicircular cutter guards peel off with forearms; spiral spindle locks to right wrist, mates with rear screw; toothed crown above oni mask. Track units remain physical. **Concept review:** All views present; spindle shown both as staff and rear drill in different views, reconcile actual single spindle and trailing screw with native fold.  
**Existing alternate parts:** `cutterGuardL`, `cutterGuardR`, `rotor`, `pauldronL`, `pauldronR`, `maedate`.  
**Signature sockets (crest / relic / discipline):** TREMOR KABUTO / SPLIT AUGER / BORER'S SEAL  
**Existing gameplay:** armor 378, mass scalar 1.44, top speed 96 km/h, flip 0.41 s; supers `graveworm_run` / `graveworm_kata`; ultimates `graveworm_road` / `graveworm_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/20-graveworm.webp)

### 21. IRON TITHE — The Collector

**Original form:** Black and gold heavy armored bullion carrier, vault grille, strongboxes; massive gargoyle samurai robot with vault lock chest, robust shutters and strongbox armor, key/lock blade and shield.  
**Alternate form:** Plum collector carrier, larger strongboxes, gold keyhole keystone, reinforced shutters, horned crescent crest; ingot-like shoulder plates and massive gold lock-headed blade or buckler.  
**Palette:** original signature `#e4bd72`; alternate body / shade / edge `#59364d` / `#252329` / `#dac7a0`.  
**Native part continuity:** Vault grille remains the locked casing as it folds; retain shutters, strongboxes, key/lock crest and native wheel/guard/weapon endpoints. **Concept review:** All views present; reconcile shield and key weapon storage with the native vault-part mapping.  
**Existing alternate parts:** `strongboxL`, `strongboxR`, `keystone`, `crescent`, `shoulderShutterL`, `shoulderShutterR`.  
**Signature sockets (crest / relic / discipline):** COPPER SEAL / DEBT BLADE / BALANCE SHEET  
**Existing gameplay:** armor 364, mass scalar 1.38, top speed 101 km/h, flip 0.4 s; supers `iron-tithe_run` / `iron-tithe_kata`; ultimates `iron-tithe_road` / `iron-tithe_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/21-iron-tithe.webp)

### 22. PRISMWRIT — Prismatic Warden

**Original form:** Lilac futuristic gyro interceptor with physical gimbal rings, prism lens and shattered glass motif, sleek narrow elegant angular robot with moving gimbal rings, faceted shard armor, crystal crown.  
**Alternate form:** Indigo-cyan gyro interceptor with larger ring lens and shattered crown, enlarged angular scales; tall crystal warden helmet, gyro shoulder hoops, cyan prism edges, faceted blade equipment.  
**Palette:** original signature `#bda3ff`; alternate body / shade / edge `#484773` / `#222a43` / `#71dedf`.  
**Native part continuity:** Gimbal tire armor arcs have individual hinges; four upper arcs each side enclose spinning gyro shield, lower arcs cascade at pelvis. Keep glass shard crown and lens. **Concept review:** All views present; verify twelve-part segmented gimbal arcs and native wheel/gyro shield allocation rather than continuous hoops; match existing moving arcs.  
**Existing alternate parts:** `lens`, `shatteredCrown`, `scale8L`, `scale8R`.  
**Signature sockets (crest / relic / discipline):** FRACTURED MON / PALIMPSEST BLADES / PROOFREADER  
**Existing gameplay:** armor 316, mass scalar 0.88, top speed 148 km/h, flip 0.27 s; supers `prismwrit_run` / `prismwrit_kata`; ultimates `prismwrit_road` / `prismwrit_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/22-prismwrit.webp)

### 23. MISTER TILL — Gilded House

**Original form:** Amber-red and gold mobile carnival ticket booth, ticket awning, ornate façade and wheels; whimsical humanlike mechanical ringmaster with tall top hat, frieze shoulder panels, scalloped coat armor, theatrical mechanical face.  
**Alternate form:** Green-gold booth with ornate crowned top hat, reinforced frieze, awning and vest; gold ticket-stub epaulettes and scalloped metallic coat tails, curled mechanical shoes, ornate carnival equipment.  
**Palette:** original signature `#ffb537`; alternate body / shade / edge `#214b40` / `#33271f` / `#f0c77c`.  
**Native part continuity:** Box office packs against back as banner stand; retain awning, ticket sign, booth panels, topper, coat parts, limbs, and wheel assemblies. No signature-part collection socket for Till. **Concept review:** All views present; crown, ticket fringe and pointed armor differentiate Gilded House. Native sign and booth panel endpoints govern folded geometry; ticket equipment not shown separately in these neutral poses.  
**Existing alternate parts:** `topper`, `epauletL`, `epauletR`, `friezeL`, `friezeR`, `awning`, `waistcoat`, `whiskers`.  
**Signature sockets (crest / relic / discipline):** No signature-part collection sockets; preserve the dedicated booth kit.  
**Existing gameplay:** armor 334, mass scalar 0.85, top speed 40 km/h, flip 0.24 s; supers `till_run` / `till_kata`; ultimates `till_road` / `till_last` (vehicle / robot). Preserve unchanged.  
**Reference:** [Vehicle and robot views, both variants](images/vehicles/turnarounds/23-till.webp)

## Integration review

All 25 machines and their alternates are built from these sheets by `tools/turnaround/forge.py` and used in the game. See [how they are built](../tools/turnaround/README.md#machines).
