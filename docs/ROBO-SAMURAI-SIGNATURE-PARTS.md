# Rustfang — Robo-Samurai Identity and Signature Parts Specification

**Status:** Design specification  
**Scope:** All 12 fighters, both transformation forms, 24 universal garage parts, and 36 character-exclusive signature parts.

## 1. Core fantasy

Every Rustfang fighter must read as a **bad-ass robo-samurai who transforms into a bad-ass combat vehicle**. This is a mechanical and silhouette requirement, not a paint job.

Each character has two complete, equally intentional identities:

- **Samurai form:** a powerful, readable warrior silhouette with a distinct helmet/crest, shoulder and torso language, weapon stance, locomotion, and combat rhythm.
- **Combat-vehicle form:** a purpose-built battle machine with a recognizable profile, functional weapon systems, meaningful handling, and visible damage.
- **Transformation:** the same physical assemblies move between the two forms. Armor plates become body panels, weapons fold or reconfigure, wheels/tracks/turbines relocate, and the vehicle's defining profile remains recognizable. No model swap, fade, or cosmetic disguise.

The roster should evoke the drama and discipline of samurai armor and weapon craft while remaining original mechanical fantasy. Do not copy historical clan crests, named historical armor sets, or recognizable designs from existing robot/vehicle franchises.

## 2. Garage structure: 24 shared + 36 exclusive

The garage has two independent layers:

1. **24 shared parts/upgrades** remain universally swappable, subject to fit and collision validation.
2. **36 signature parts** are character-exclusive: exactly three per fighter, for all 12 fighters. They cannot be equipped by another character, stolen as permanent unlocks, or used to erase another fighter's identity.

Each signature part must:
- Have a unique name, geometry, silhouette contribution, transformation role, gameplay behavior, audio/VFX identity, and trade-off.
- Appear and function in both forms. If its shape changes, the transformation is a physical reconfiguration of the same assembly.
- Add a new decision or combat interaction, not a simple numerical stat increase.
- Never duplicate the core function of another signature part or any of the 24 shared parts.
- Be visible on the character and in the garage preview; damaged or detached states must be supported.
- Be tested against all 24 shared parts for clipping, attachment conflicts, and exploit combinations.

Use three dedicated signature sockets per fighter: **Crest**, **Relic**, and **Discipline**. These are conceptual identity sockets, not replacements for the existing shared FRONT, ENGINE, WHEELS, ARMOR, GUNS, and JUNK slots. The three signature items are always part of that fighter's identity; players may choose which unlocked signature behavior is active in each socket/build, but may not equip another fighter's signature item.

No signature part may be a flat +speed, +damage, or +armor upgrade. Every benefit has a real gameplay cost, timing requirement, vulnerability, resource cost, or positional condition.

## 3. The 24 shared parts stay universal

Preserve the current shared garage inventory and its established trade-offs:

- **FRONT:** Snowplow, Saw Grille, Ram Skull, Bear Trap.
- **ENGINE:** Blown V8, Diesel Brute, Jet Turbine, Steam Boiler.
- **WHEELS:** Slicks, Spikes, Monster Tires, Tank Treads.
- **ARMOR:** Boilerplate, Stripped Frame, Spiked Shell, Junk Plating.
- **GUNS:** Twin Machine Guns, Nail Gun, Scrap Shotgun, Flamethrower.
- **JUNK / cosmetic:** Clown Horn, Hood Skull, Dancing Sausage, Disco Light.

Keep their existing balance values and rules in the current parts implementation. This specification does not authorize replacing the shared set or making signature items universal.

## 4. Twelve fighters and their three exclusive signature parts

The first six are the existing Rustfang roster. The second six are the expansion roster. The expansion names below use the latest approved naming: TOMBHAUL, SKIDRIFT, SKYREAVER, WARBRINGER, BLACKTOP, and MACHWRAITH.

### 4.1 HELLBLOCK — Oni bruiser / muscle-car war chariot

**Samurai identity:** A broad, brutal oni-inspired armored brawler. Heavy kabuto with an original split-horn silhouette, squared sode shoulder plates, layered waist armor, and a two-handed stance. The muscle car becomes a low, wide armored street tank with the same horned front profile.

1. **ONI-KABUTO (Crest):** A pair of segmented horns unfold from the helmet and become forward-facing impact prongs on the hood. In robot form, a timed head-and-shoulder counter catches an incoming melee strike and redirects the attacker. In vehicle form, a committed counter-steer creates a short horn-first deflection that can turn an enemy ram aside. It does not grant passive armor; mistiming exposes the head/front.
2. **IRON-CLUB MANTLE (Relic):** A telescoping kanabo is assembled from the rear bumper and exhaust spine; in vehicle form it locks along the side as a deployable counterweight. Robot form gains a slow, guard-crushing two-stage club attack. Vehicle form can plant the club as a brief pivot anchor to execute a sharp stationary turn. The planted state is vulnerable and cannot be repeated without recovery.
3. **BULL-DOJO STANCE (Discipline):** Mechanical hip and heel locks brace the robot for a planted challenge; in vehicle form the suspension drops into a three-point launch stance. Holding ground builds a single retaliatory shock, but moving cancels the stored response. It rewards a deliberate stand-and-answer playstyle rather than adding generic toughness.

### 4.2 SAWTOOTH — Sidecar chain duelist / twin-blade motorcycle

**Samurai identity:** Lean, aggressive chain-weapon samurai. Asymmetrical shoulder armor, a narrow menpo, and a sidecar that becomes a weapon-bearing auxiliary assembly. The vehicle remains a motorcycle-and-sidecar combination.

1. **KUSARI-SIDEcar (Crest):** The sidecar unfolds into a tethered chain-blade drone. Robot form can send it around a target to threaten a delayed cross-cut; vehicle form can release it on a short orbit while the bike keeps moving. The tether has a finite radius and can be interrupted by obstacles.
2. **TWIN-TOOTH DAIKATANA (Relic):** Two interlocking chainsaw blades form a single long blade in robot form; they split into guarded wheel-side cutters in vehicle form. The robot can charge one committed armor-splitting draw cut; the vehicle can make one high-risk cutting pass. Both attacks have a clear wind-up and leave the user exposed on a miss.
3. **BLOOD-TRACK RITUAL (Discipline):** A marked target leaves a temporary mechanical scent/track trail visible to Sawtooth only. Robot form can follow it through vertical routes; vehicle form can follow it through streets and around corners. It improves pursuit and route choice, not damage or target visibility through walls; the mark expires and can be broken by decoys.

### 4.3 PALLBEARER — Reaper / armored hearse

**Samurai identity:** A tall, spectral executioner with a crescent kabuto crest, layered shroud-like armor, and a long coffin-lid scythe. The hearse is a funeral procession vehicle with armored casket rails and a blade-like roofline.

1. **CASKET GATE (Crest):** A coffin-shaped shield unfolds from the hearse roof and becomes a broad forearm/shoulder gate in robot form. It can seal one narrow lane or block one frontal projectile volley; it cannot protect the sides or remain deployed indefinitely.
2. **MOURNING BELL (Relic):** A suspended resonator sits behind the robot's head and under the hearse chassis. A timed bell pulse interrupts enemy lock-ons and briefly reveals cloaked/decoy targets in a radius. It deals no direct damage and announces Pallbearer's position with a distinct audio cue.
3. **SHROUD WALK (Discipline):** Segmented cloak plates fold around the robot or wrap the hearse's rear quarter. A carefully timed step through an incoming attack leaves a brief decoy silhouette, but the real fighter still occupies a physical path and can be hit by area attacks. Cooldown and clear material tell prevent confusion with invulnerability.

### 4.4 GALLOWS — Executioner / crane tow truck

**Samurai identity:** A grim, asymmetrical executioner with a heavy crane-boom arm, chain-draped shoulder, and a distinctive hanging kabuto crest. The tow truck's crane is central to its silhouette in both forms.

1. **EXECUTIONER'S BOOM (Crest):** The crane boom telescopes into a long hooked polearm in robot form and a side-mounted reach hook in vehicle form. It can latch onto a specific environmental anchor or exposed enemy part and pull; it cannot freely grab any target at any distance.
2. **ANCHOR-CHAIN ROSARY (Relic):** A chain spool becomes a ring of weighted links around the robot's forearm and a visible undercarriage chain in vehicle form. It can temporarily tether two nearby destructible objects, or tether an enemy to an object, changing their movement and creating environmental plays. The chain can be broken and has a strict maximum length.
3. **HANGMAN'S COUNTERWEIGHT (Discipline):** A detachable counterweight swings from the crane assembly. Robot form can plant it as a delayed overhead drop trap; vehicle form can release it behind the truck as a rolling obstacle. It is a place-and-bait tool, not a direct damage upgrade, and can be avoided or destroyed.

### 4.5 GUTTERMAW — Sewer oni / industrial street sweeper

**Samurai identity:** A hunched, bestial scavenger samurai with a wide mechanical jaw, vented mask, and rotating grinder forearms. The street sweeper becomes an armored sanitation war machine with a front intake maw.

1. **DEVOURER'S MENPO (Crest):** The front intake becomes a segmented jaw-mask. Robot form can catch and consume a limited loose projectile or small thrown prop, then spit it back along a short arc; vehicle form can vacuum eligible loose debris into a temporary armored mouth payload. It cannot consume fighters, large props, or ultimate attacks.
2. **SCRAP-ORBIT ROSARY (Relic):** Captured metal fragments orbit in a guarded ring around the robot and within a visible rotating drum on the vehicle. The player can spend the ring to intercept a limited number of small projectiles or launch fragments in a short-range fan. The ring must be replenished from eligible debris and has a clear empty state.
3. **SEWER-BREATH PURGE (Discipline):** A pressure chamber builds from collected grime/impact energy. Robot form vents a low visibility, ground-hugging cloud that obscures targeting but does not damage; vehicle form lays a temporary slippery trail. The effect is directional, short-lived, and can also inconvenience Guttermaw if it turns into its own cloud.

### 4.6 GREASE TRAP — Furnace ogre / armored food truck

**Samurai identity:** A huge furnace-bellied ogre samurai with heat-shield shoulder plates, a chef-mask menpo, and heavy cleaver-like forearms. The food truck becomes a rolling mobile forge with a visible furnace core.

1. **KILN-HEART CORE (Crest):** A furnace chamber glows in the robot chest and vehicle engine bay. It stores heat from blocking and close-range combat, then can vent a short directional thermal burst that melts selected ice/adhesive hazards and forces enemies to reposition. Overheating locks the vent and briefly slows Grease Trap.
2. **BUTCHER'S TONGS (Relic):** Oversized articulated tongs fold from the serving counter into a two-handed robot grappler and vehicle-side clamp. They can seize a loose object or catch a single eligible projectile and redirect it; they cannot grab a full-health fighter or cancel every attack.
3. **IRON-HOT GRIDDLE (Discipline):** A deployable heated plate folds from the truck's service hatch and becomes a temporary robot forearm buckler. It can cook/ignite selected ground hazards or create a brief area-denial surface. It is stationary, visibly hot, and can be avoided; it is not a passive damage aura.

### 4.7 TOMBHAUL — Monster-truck oni / demolition juggernaut

**Samurai identity:** A towering demolition samurai with a skull-faced original menpo, oversized tire-sode, piston limbs, and a two-handed wrecking stance. The monster truck's suspension and tires remain visible and essential to the robot silhouette.

1. **GRAVEBREAKER KABUTO (Crest):** A reinforced skull crest splits into two articulated impact horns; in vehicle form the horns lock into a raised bulldozer-like ram. Robot form can drive a short, committed horn rush that breaks guard only on a clean read; vehicle form can breach one weakened structural barrier. Both have heavy recovery and cannot break every arena wall.
2. **FAULTLINE PISTONS (Relic):** Four visible hydraulic pistons brace the robot's legs or the truck's suspension. A timed landing creates a directional ground fracture that changes the local floor and can interrupt nearby movement. It requires a jump/height or a clear wind-up; it does not create an invisible radial damage burst.
3. **WRECKER'S SPINE (Discipline):** A segmented tow-spine extends from the back in robot form and from the truck's rear chassis in vehicle form. It can hook a heavy environmental object and drag it as moving cover, or anchor TOMBHAUL against knockback for a brief, stationary siege action. The object has real mass and can obstruct TOMBHAUL too.

### 4.8 SKIDRIFT — Reverse-trike blade ronin / kinetic interceptor

**Samurai identity:** A compact, sharp-edged ronin with a split-wheel shoulder silhouette, narrow helmet, and twin short blades. The reverse-trike retains two front wheels and one oversized rear wheel, with the wheel geometry clearly reflected in the robot.

1. **KAMASPLIT CREST (Crest):** Two crescent wheel guards detach from the front assembly and become paired hand sickles. Robot form can throw one on a returning arc and must recover it; vehicle form can deploy one as a brief remote lane-denial cutter. It is not a homing projectile and can be intercepted.
2. **SLIPSTREAM TANTO (Relic):** A short energy sheath forms along the rear wheel and becomes a forearm blade in robot form. It stores one charge by maintaining a clean drift line; the next precisely timed dash becomes a narrow piercing pass. Crashing or braking carelessly loses the charge.
3. **AFTERIMAGE LATTICE (Discipline):** A set of light-projector fins creates two false route traces when SKIDRIFT changes direction sharply. Robot form can use them to bait a single-target lock; vehicle form can split an opponent's steering prediction. Decoys have no collision, damage, or invisibility and fail against area attacks.

### 4.9 SKYREAVER — Tengu lancer / atmospheric strike craft

**Samurai identity:** A high, angular aerial samurai with a long beak-like original visor, folded wing-sode, and a polearm silhouette. The attack craft's wings and twin engines remain the defining vehicle geometry.

1. **STORM-TENGU KABUTO (Crest):** A pair of articulated wing vanes fan behind the robot helmet and fold into the craft's leading-edge stabilizers. Robot form can create a brief crosswind parry that deflects light projectiles sideways; vehicle form can make a sharp air-brake turn that sheds pursuit. Heavy projectiles and melee attacks defeat it.
2. **THUNDER-NAGINATA (Relic):** A long energy polearm locks to the robot's hands and folds along the craft's belly. Robot form can plant it to create a narrow, telegraphed lightning line; vehicle form can make one aligned dive pass that discharges along its flight path. The line is avoidable and requires a visible charge.
3. **UPDRAFT ARRAY (Discipline):** Vectoring micro-fins deploy from the wing roots and lower legs. Robot form can ride a rising air column to change vertical position; vehicle form can hold a controlled hover/vertical climb for route access. It consumes a dedicated lift resource and cannot suspend indefinitely.

### 4.10 WARBRINGER — Shogun siege engine / tracked fortress

**Samurai identity:** A disciplined armored shogun with a broad kabuto, rectangular sode plates, a cannon-arm, and a banner-like sensor mast. The tank becomes a low, tracked fortress with a rotating turret and unmistakable front armor.

1. **DAIMYO BANNER ARRAY (Crest):** A sensor standard rises behind the robot and from the tank turret. It marks a tactical zone visible to allies and bots; allies inside gain clearer threat warnings and coordinated target focus, not raw damage or armor. The mast can be destroyed and gives away WARBRINGER's position.
2. **SIEGE-NODACHI (Relic):** The main cannon's barrel armor unfolds into a massive two-handed blade in robot form and a forward rail lance in vehicle form. It delivers one armor-piercing committed thrust/shot with a long reload and a narrow hit lane. It is not a rapid-fire gun.
3. **BULWARK DEPLOYMENT (Discipline):** Track segments unfold into a pair of planted ground shields around the robot or deploy as side skirts around the tank. They create temporary cover for a chosen direction but leave a clear rear/side vulnerability and cannot move while deployed.

### 4.11 BLACKTOP — Asphalt iaido ronin / precision street coupe

**Samurai identity:** A restrained, athletic swordmaster with a low-profile kabuto, hidden blade sheath, and clean, angular armor. The coupe remains a low-slung precision machine; avoid making it another brute muscle-car fighter.

1. **SHEATHLINE KATANA (Crest):** A blade runs through the hood line and becomes a sheathed katana along the robot hip. Robot form can perform a single iaido draw that punishes an opponent's committed recovery; vehicle form can make a perfectly aligned draw-cut pass through a narrow lane. It only triggers against a valid timing window and is weak when thrown out randomly.
2. **DEAD-STOP GYRO (Relic):** A flywheel inside the supercharger stores rotational energy during a controlled stop. Robot form can spend it on a sudden stance pivot that changes facing without moving the feet; vehicle form can spend it on a near-zero-radius pivot. It creates positioning options, not a speed boost, and has a visible wind-down.
3. **REDLINE FEINT MATRIX (Discipline):** Exhaust shutters and shoulder plates produce a false attack tell before the real one. Robot form can feint a sword draw into a delayed counter; vehicle form can fake a braking line before choosing one of two real exits. Experienced opponents can read the tell; repeated feints build no extra power.

### 4.12 MACHWRAITH — Twin-turbine storm ronin / jet cycle

**Samurai identity:** A tall, narrow storm samurai with a turbine halo, aerodynamic shoulder blades, and a long energy spear. The twin-jet cycle is sleek and predatory, not a generic motorcycle with exhaust flames.

1. **RAIJIN TURBINE HALO (Crest):** Twin turbines separate into a rotating halo behind the robot head and lock into the jet cycle's rear propulsion ring. Robot form can charge a brief sonic guard-break pulse at close range; vehicle form can emit a narrow wake that destabilizes pursuers. It requires a charge window and leaves the turbines vulnerable during recovery.
2. **SKY-PIERCER JAVELIN (Relic):** A long lance folds along the cycle's frame and deploys into a two-handed robot weapon. Robot form can throw it into a surface and reel toward the embedded point; vehicle form can fire it as a straight-line harpoon to pull the cycle toward valid terrain anchors. It cannot pull enemies freely or pass through solid geometry.
3. **PHANTOM GEARSHIFT (Discipline):** A mechanical phase clutch changes the fighter's movement cadence without teleporting. Robot form can cancel one committed locomotion recovery into a short sidestep; vehicle form can shift its drift pivot point mid-corner. It cannot cancel attack recovery, hit-stun, or damage and has a strict cooldown.

## 5. Samurai-to-vehicle transformation rules

- The robot silhouette must remain readable during partial transformation. Helmet, shoulder armor, torso, weapon, and lower-body assemblies have authored paths and attachment points.
- Every signature part has a robot pose, vehicle pose, transition path, collision state, damage state, and detached/recovery behavior.
- Weapons do not disappear during transformation. They fold, split, sheath, rotate, or lock into a visible vehicle assembly.
- Each fighter's vehicle must retain its own combat identity: ram, pursuit, siege, aerial control, precision, disruption, or environmental manipulation.
- Transformation is interruptible only at explicitly authored safe windows. A hit during a vulnerable transition has consistent consequences.
- No component may occupy impossible overlapping volumes at the same time. Validate all 36 signatures with all 24 shared parts and every transform stage.
- Both forms must be useful. No fighter should be forced into robot form just to use their signature identity, or forced into vehicle form to access all meaningful gameplay.

## 6. Balance, unlocks, and fairness

- The three signature parts are identity-defining choices, not three mandatory stat upgrades.
- Unlocking a signature part unlocks its behavior for its owner only. It never enters the shared loot pool.
- Shared parts remain the cross-roster build-crafting layer. Signature parts remain the character-mastery layer.
- Keep the existing equal-benefit/equal-cost rule. Each signature behavior needs a clear counter, cooldown, resource, commitment, positional requirement, or vulnerability.
- Bots may use signature parts according to personality and difficulty, but must obey the same cooldowns, resource limits, and counterplay.
- Do not make all three signature parts active at full strength simultaneously by default. The build/loadout system must expose the chosen configuration and explain trade-offs.
- Do not let a signature part bypass standard damage, projectile, destruction, grab, or hit-stun systems.

## 7. Presentation requirements

- Give each character a unique samurai silhouette visible at gameplay camera distance.
- Helmet/crest, shoulder profile, weapon stance, and vehicle profile must not be interchangeable across the roster.
- In the garage, rotate and inspect each signature assembly in robot and vehicle form, preview its transformation, and show its gameplay behavior and downside.
- Use distinct transformation sounds, weapon handling sounds, idle movement, stance transitions, and signature VFX. Avoid giving all 12 the same generic sword slash or energy trail.
- Signature parts should show wear, damage, missing pieces, and repair states. The garage must preview the actual geometry rather than a flat icon alone.

## 8. Implementation and validation order

1. Audit the existing six fighters, their vehicle/robot builders, transformation, parts schema, garage UI, unlocks, damage, and test harness. Preserve existing implementations where possible.
2. Define the 3 signature sockets and data contract without breaking the 24 shared parts.
3. Complete one vertical slice (HELLBLOCK): all three signature parts, both forms, transformation, damage states, garage preview, save/load, and tests.
4. Validate the shared-part system remains universal and the signature parts remain owner-locked.
5. Implement the remaining five original fighters.
6. Implement the six expansion fighters using the same proven data contract.
7. Run the full pairing matrix: 36 signature parts × both forms × 24 shared parts × transformation stages.
8. Test bots, missing limbs, stolen shared parts, repair, save/load, match cleanup, and corrupted build data.
9. Run balance batches. No signature item should dominate across all matchups; inspect pick rate, win rate, counter rate, damage contribution, uptime, and player comprehension.

## 9. Definition of done

- [ ] All 12 fighters have distinct samurai and combat-vehicle silhouettes.
- [ ] Exactly 3 exclusive signature parts exist for each fighter (36 total).
- [ ] All 24 shared parts remain universal and functional.
- [ ] Signature parts are owner-locked and cannot be permanently stolen or equipped by another fighter.
- [ ] Every signature part has unique geometry, transformation, behavior, counterplay, and presentation.
- [ ] All 36 parts work in both forms and through every transform state.
- [ ] Shared/signature combinations have no clipping, invalid attachments, or exploit loops.
- [ ] Every part has meaningful trade-offs; no flat stat-only upgrades.
- [ ] Garage preview, saving, unlocks, damage, and repair support all 60 parts.
- [ ] Original roster and existing game systems remain intact.
