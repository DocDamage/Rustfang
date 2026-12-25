# Rustfang Expansion — Implementation-Ready Development Specification

**Status:** Design specification  
**Target repository:** `DocDamage/Rustfang`  
**Target branch:** `main`  
**Scope:** Six new transformable fighters, two arenas, independent arena actors and events, rivalry presentation, AI, animation, weapons, effects, and automated tests.

> This document defines implementation requirements. It does not claim that the features described here are already implemented.

## 1. Naming and originality pass

Four proposed names have now been revised to avoid brand or character-name conflicts and to strengthen the roster's naming identity:

| Previous working name | Approved working name | Reason |
|---|---|---|
| Grave Digger | **TOMBHAUL** | Avoids the highly recognizable Monster Jam truck name. |
| Starscreamer | **SKYREAVER** | Avoids the near-match to the Transformers character name Starscream. |
| Ricochet | **SKIDRIFT** | Replaces a name already used as a motorcycle brand. |
| Afterburn | **MACHWRAITH** | Replaces a name the user felt lacked impact; the new name better fits a twin-turbine speed fighter. |

The final six-name roster is **TOMBHAUL**, **SKIDRIFT**, **SKYREAVER**, **WARBRINGER**, **BLACKTOP**, and **MACHWRAITH**. These are ordinary/common-word constructions, but this is not a trademark clearance or legal opinion. Before commercial release, conduct a proper clearance search for all character names, move names, logos, and visual designs in the intended markets. Avoid copying recognizable protected character silhouettes, insignias, catchphrases, or signature visual trade dress.

Use the approved names consistently in UI, config IDs, folder names, dialogue, documentation, and future asset identifiers. Prefer stable lowercase IDs: `tombhaul`, `skidrift`, `skyreaver`, `warbringer`, `blacktop`, `machwraith`.

## 2. Repository integration rules

The current project architecture establishes the following constraints:

- Native ES modules and the existing pinned Three.js import-map approach; no new build system.
- Fixed-step 60 Hz simulation. Rendering, sound, and UI must not own gameplay state.
- Player and bot control use the same normalized input-command interface.
- Vehicle and robot forms share physical components. Transformations move actual geometry; no model swapping, fading, or scaling from zero.
- Reuse the existing combat, destruction, arena, traversal, stunt, and AI systems before creating new abstractions.
- Generate geometry, textures, animation, and sound effects in code according to existing project conventions. Music remains external.
- Keep every project source file below 300 lines. Split modules by responsibility.
- Preserve the existing six-fighter roster, city systems, garage, arena editor, combat rules, and planned story stages.

### Integration audit required before coding

Inspect and document the actual current implementations and exported APIs for:

1. Fighter registry and fighter selection.
2. Rigs, kits, vehicle builders, robot builders, and transformation.
3. Move execution, weapons, grabs, combos, clashes, supers, ultimates, finishers, and damage.
4. Animation state and event markers.
5. AI driving, combat, route planning, mood, target selection, and recovery.
6. Arena pieces, layouts, builder, destruction, traversal, stunt scoring, and cleanup.
7. Effects, audio, UI, and existing test harnesses.

Do not duplicate an existing registry, weapon abstraction, arena piece, or scoring system. Where the current schema lacks a required field, extend the shared schema and update its consumers rather than introducing a parallel schema.

## 3. Shared gameplay contracts

### 3.1 Move definition

Every move must have a stable data definition using the repository's existing schema. Required semantic fields:

| Field | Meaning |
|---|---|
| `id` | Unique stable identifier |
| `fighter` | Owning fighter ID |
| `form` | Vehicle, robot, or both |
| `input` | Normalized command or combo |
| `startup`, `active`, `recovery` | Timing in seconds or the existing simulation's frame convention |
| `damage` | Base damage before standard modifiers |
| `range` | Contact, projectile, or area range |
| `knockback` | Direction and magnitude |
| `hitType` | Light, heavy, projectile, grab, ram, area, or utility |
| `cancelInto` | Explicit legal cancels |
| `effects` | Gameplay events consumed by effects/audio systems |
| `animation`, `audio` | Existing state/cue identifiers |
| `aiTags` | Range, risk, target, and tactical hints |

All attacks require readable startup, active frames, and recovery. Misses and blocked attacks must resolve correctly. Reuse existing combo caps, ultimate limits, recharge rules, interruption rules, and hit-stop. Do not silently bypass the established combat pipeline.

### 3.2 Weapon contract

Each weapon must define ownership, form compatibility, attach point, collision shape, attack timing, damage type, projectile behavior if applicable, lifetime, cooldown/reload if applicable, destructible interactions, audio/VFX events, and cleanup. Projectiles must be pooled where the existing project supports pooling. No weapon may retain references to a previous match after cleanup.

### 3.3 Transformation contract

- Vehicle and robot builders must reference the same physical component identities.
- Each component has a valid vehicle pose and robot pose.
- Transformation is a deterministic sequence of component motion and attachment changes.
- Collision changes must be deliberate and synchronized with the transform state.
- Transforming during movement, attack recovery, hit-stun, traversal, and missing-part states must follow explicit rules.
- No duplicate, lost, or zero-scale parts.
- No hidden model swap.

### 3.4 Balance principles

The numeric bands below are initial tuning targets, not final balance claims. Use the existing roster and match telemetry as the comparison baseline. Heavy fighters must not invalidate existing heavy characters; fast fighters must pay for speed with durability, precision, or commitment risk. All new attacks remain subject to the existing combo and ultimate caps.

## 3.5 Twelve-fighter robo-samurai and signature-part requirement

The expansion is built around a 12-character roster: the six existing fighters (HELLBLOCK, SAWTOOTH, PALLBEARER, GALLOWS, GUTTERMAW, GREASE TRAP) plus the six expansion fighters below. All 12 must read as distinct robo-samurai who transform into equally distinctive combat vehicles. This is a silhouette, rig, weapon, animation, and gameplay requirement—not a samurai-themed paint pass.

Preserve the 24 universal garage parts already defined in Stage 6. Add exactly three owner-locked signature parts per fighter, for 36 exclusive signature parts total. The signature layer uses Crest, Relic, and Discipline sockets and must coexist with the shared FRONT, ENGINE, WHEELS, ARMOR, GUNS, and JUNK slots. Signature parts must have unique geometry, physical transformation, behavior, counterplay, and trade-off; no flat stat-only upgrades and no duplicate functions.

The complete 12-character design, all 36 named signature parts, both-form behavior, and implementation gates are specified in [ROBO-SAMURAI-SIGNATURE-PARTS.md](ROBO-SAMURAI-SIGNATURE-PARTS.md). Stage 6 garage requirements are updated to support 60 total parts (24 shared + 36 exclusive). This supersedes any assumption in this expansion document that the six new fighters are the entire roster.

## 4. New fighter roster

### 4.1 TOMBHAUL — Monster truck

**Role:** Heavy demolition / aerial impact.  
**Identity:** A huge, loud, destructive bruiser. Excels at crushing, launching, and breaking structures; struggles with sharp turns and precise ranged combat.

**Visuals:** Oversized four-wheel monster truck, exposed suspension, high chassis, reinforced skull-like grille (original design, not a copied logo), supercharger, battered black bodywork. Robot form is a hunched bruiser: tires become shoulder/back armor, grille becomes chest, suspension forms articulated limbs. Palette: black, bone, bruised purple, toxic orange.

**Personality:** Boastful, noisy, destructive; becomes visibly irritated when smaller opponents evade him.

**Weapons**
- **Skull Cannons:** Short-range explosive hood projectiles; slow cadence, modest splash, strong direct-hit knockback.
- **Hydraulic Crushers:** Heavy fists; high stagger and guard damage, slow recovery.
- **Tire Clubs:** Wide melee swings using articulated tire assemblies; large hitbox, slow startup.
- **Suspension Launchers:** Hydraulic pistons for vehicle jumps and robot impact mobility.

**Vehicle moves**
1. `grave_rush` — **Grave Rush:** Speed-scaled grille charge. Wall impact ends the move and causes recovery; side attacks can interrupt.
2. `tirequake` — **Tirequake:** Suspension slam creates a short-range radial shockwave; can break light props.
3. `skullshot` — **Skullshot:** Slow explosive hood shell; direct hit stronger than splash; visible projectile.
4. `monster_hop` — **Monster Hop:** Hydraulic leap with steerable landing; landing on a target causes impact damage.
5. `rolling_death` — **Rolling Death:** Sideways body roll with tire hitboxes; vulnerable if it misses.

**Robot moves**
1. `coffin_crusher` — **Coffin Crusher:** Two-handed overhead smash; high guard damage and vertical knockback.
2. `roadkill` — **Roadkill:** Grab, lift, and ground slam; standard grab escape applies.
3. `tire_grinder` — **Tire Grinder:** Advancing rotating shoulder tires; multi-hit pressure, low per-hit damage.
4. `earthquake_stomp` — **Earthquake Stomp:** Radial ground slam; knocks down nearby enemies and breaks fragile floor pieces.
5. `big_finish` — **Big Finish:** Charged shoulder/fist sequence that can launch a target through a destructible wall.

**Supers:** Vehicle — **Highway Extinction**, a physical high-speed armored charge with lateral evasion counterplay. Robot — **Six Feet Under**, a telegraphed grab-and-slam with a punish window on a missed grab.

**Ultimates:** Vehicle and robot — **WORLD CRUSHER**. Vehicle version extends its suspension and bulldozes along a defined path. Robot version drops to all fours and advances through the arena with repeated physical impacts. Neither may apply invisible full-screen damage.

**Finisher:** **BURIED ALIVE** — Pins the opponent beneath the front chassis and crushes them into the ground.

**Animation inventory:** Suspension compression, wheel wobble/spin-up, hydraulic leap, side roll, hard landing, cannon recoil; robot heavy walk/run, tire rotation, piston punch, double-fist slam, grab lift, stomp recovery, wall impact, rubble shake-off. Transformation: chassis rises, wheels separate into shoulder/back positions, suspension extends into limbs, grille locks into chest. Personality animations: laughing idle, impatient rev, chest-thump, frustrated whiff, victory stomp.

**Rivalries:** Warbringer, Gallows, Hellblock.

### 4.2 SKIDRIFT — Reverse-trike motorcycle

**Role:** Evasive speedster / hit-and-run.  
**Identity:** Fast repositioning, rebounds, and quick attacks; low durability and weak sustained defense.

**Visuals:** Three-wheel reverse trike, two front wheels, oversized rear wheel, exposed engine and angular frame. Robot is lean; front wheels become rotating shoulder shields, rear wheel mounts on the back. Palette: racing yellow, red, gunmetal, black.

**Personality:** Cocky, sarcastic, impulsive; treats combat as a game of humiliating opponents.

**Weapons**
- **Wheel Blades:** Retractable front-wheel blades; close-range, strong against grounded targets.
- **Rear Rotary Cannon:** Quick low-damage bursts with orientation-dependent firing.
- **Handlebar Blades:** Electrified robot arm blades; fast, weak guard damage.
- **Magnetic Discs:** Curving short-lived projectiles that can interrupt movement.
- **Smoke Projectors:** Briefly obscure target acquisition; never grant invulnerability.

**Vehicle moves**
1. `pinball` — **Pinball:** Rebound from valid walls/barriers toward a target; diminishing bonus and capped rebound count.
2. `death_spiral` — **Death Spiral:** Tight spinning drift with wheel-blade hitboxes; loses speed during use.
3. `road_razor` — **Road Razor:** Low fast blade pass; vulnerable to jumps and vertical attacks.
4. `smoke_break` — **Smoke Break:** Smoke plus sharp directional reposition; utility only.
5. `backfire` — **Backfire:** Reverse burst while firing rear cannon; low damage, interrupts pursuit.

**Robot moves**
1. `blade_waltz` — **Blade Waltz:** Alternating fast arm-blade strikes; low per-hit damage, combo-friendly.
2. `skidrift_kick` — **Skidrift Kick:** Wall-assisted kick; requires valid nearby geometry.
3. `wheel_guard` — **Wheel Guard:** Timed rotating-wheel parry; successful timing creates a short counter window, not a permanent shield.
4. `crosscut` — **Crosscut:** Cross-body double slash with moderate knockback.
5. `afterimage` — **Afterimage:** Short directional dash and visual decoy; decoy has no collision or damage.

**Supers:** Vehicle — **Pinball Wizard**, capped sequence of physical rebounds; each target hit once. Robot — **Thousand Cuts**, rapid single-target sequence with interruptible startup.

**Ultimates:** Vehicle and robot — **NO BRAKES**. Vehicle follows a bounded multi-lane route and physically passes through targets. Robot performs bounded dash/slash chains without teleport damage.

**Finisher:** **WRONG WAY** — Spins around the target, disrupts balance, and launches them away.

**Animation inventory:** Vehicle lean, wheelie, front-wheel hop, rear-wheel spin, rebound squash, drift transition, smoke, crash tumble. Robot toe-first sprint, lateral steps, blade flourishes, parry spin, rebound kick, dash decoy, fast recovery. Transformation: front assembly to shoulders, rear wheel to back mount, frame unfolds into limbs. Personality: finger-point taunt, impatient tapping, shrug, victory wheel spin.

**Rivalries:** Machwraith, Sawtooth, Hellblock.

### 4.3 SKYREAVER — Atmospheric attack craft

**Role:** Aerial ranged fighter / vertical-space controller.  
**Identity:** Strong approach angles and missile pressure; vulnerable when grounded or forced into close combat.

**Visuals:** Compact angular atmospheric craft with flattened hull, twin rear engines, articulated wings. Robot is tall and angular; wings fold behind the back, nose becomes chest, cockpit becomes head, engine pods become legs. Palette: silver, navy, cyan, warning red.

**Personality:** Arrogant, theatrical, manipulative; considers ground fighters primitive.

**Weapons**
- **Plasma Cannons:** Medium-range accurate energy shots with limited cadence.
- **Micro-Missiles:** Guided projectiles with visible lock warning and limited turning.
- **Wing Blades:** Energy-edged wing segments for close-range slashes.
- **Thrusters:** Directional propulsion and short evasive bursts.
- **Targeting Laser:** Designates a target to improve the next missile; no direct damage.

**Vehicle moves**
1. `orbital_strike` — **Orbital Strike:** Climb, mark a ground point, dive-fire; marked area is visible and avoidable.
2. `flyby` — **Flyby:** Physical high-speed pass with wing hitboxes.
3. `skyfall` — **Skyfall:** Vertical drop onto a marked landing point.
4. `vector_shift` — **Vector Shift:** Lateral thruster movement; no invulnerability.
5. `plasma_sweep` — **Plasma Sweep:** Limited horizontal cannon sweep with firing telegraph.

**Robot moves**
1. `wing_scythe` — **Wing Scythe:** Fold one wing into a blade and sweep forward.
2. `thruster_punch` — **Thruster Punch:** Forearm-thruster punch; strong knockback, punishable if blocked.
3. `target_lock` — **Target Lock:** Designate one target for the next eligible missile.
4. `aerial_barrage` — **Aerial Barrage:** Jump/hover and fire a spread of micro-missiles.
5. `gravity_drop` — **Gravity Drop:** Controlled aerial slam with small landing shockwave.

**Supers:** Vehicle — **Sky Funeral**, multi-pass strafing run with separate collision events. Robot — **Falling Star**, ascent and marked dive; interruptible during ascent.

**Ultimates:** Vehicle — **EXTINCTION PROTOCOL**, marked aerial missile pattern with avoidable impact zones. Robot — **EXTINCTION PROTOCOL**, directional sustained energy barrage; cannot hit behind the fighter.

**Finisher:** **FLIGHT TERMINATED** — Lifts the target, folds wings around them, and drives them into the ground.

**Animation inventory:** Vehicle wing articulation, hover stabilization, engine pitch, banking, stall recovery, dive, landing skid. Robot hover idle, wing flex, thruster punch recoil, aerial aim, wing fold, gravity slam, grounded stagger. Transformation: nose/cockpit rotate to torso/head, wings split and fold, engine pods move to legs. Personality: wing spread, theatrical bow, dismissive gesture, smug hover, victory pose.

**Rivalries:** Machwraith, Skidrift, Warbringer.

### 4.4 WARBRINGER — Main battle tank

**Role:** Armored siege fighter.  
**Identity:** Frontal defense and ranged heavy attacks; slow turning, long reloads, vulnerable rear and sides.

**Visuals:** Heavy tracked tank with rotating turret, thick frontal armor, side guns, reinforced tracks. Robot is a walking fortress; turret becomes shoulders, cannon becomes one arm, tracks become lower legs. Palette: military green, rust, black, hazard yellow.

**Personality:** Disciplined, emotionless, procedural; treats every fight as a military operation.

**Weapons**
- **Main Cannon:** Slow high-impact projectile with visible muzzle flash and travel time.
- **Coaxial Guns:** Low-damage suppressive fire.
- **Mine Pods:** Visible, destructible proximity mines with clear activation cue and lifetime.
- **Armored Fists:** Heavy melee with high stagger.
- **Shoulder Rockets:** Limited volley with slow tracking and warning cue.

**Vehicle moves**
1. `siege_shot` — **Siege Shot:** Stationary cannon attack; long recovery and reduced turning while aiming.
2. `tracked_charge` — **Tracked Charge:** Low-speed armored ram; side attacks are effective counters.
3. `minefield` — **Minefield:** Deploy capped, visible, expiring mines.
4. `suppressing_fire` — **Suppressing Fire:** Coaxial burst pressures a lane with low damage.
5. `fortress_mode` — **Fortress Mode:** Braced frontal knockback reduction with slower movement; sides/rear remain vulnerable.

**Robot moves**
1. `artillery_fist` — **Artillery Fist:** Cannon-arm punch with short-range blast and guard damage.
2. `bunker_buster` — **Bunker Buster:** Charged downward strike that damages nearby destructible structures.
3. `tank_tread` — **Tank Tread:** Forward track-assisted shove; limited steering.
4. `shell_grab` — **Shell Grab:** Grab, lift, throw; standard escape applies.
5. `iron_wall` — **Iron Wall:** Timed defensive brace; perfect timing creates a short counter window.

**Supers:** Vehicle — **Rolling Barrage**, slow advancing cannon/coaxial sequence. Robot — **Total Suppression**, cannon-arm strikes and individually telegraphed shoulder rockets.

**Ultimates:** Vehicle — **OPERATION ZERO**, marked artillery pattern across an avoidable zone. Robot — **OPERATION ZERO**, frontal barrage that can be interrupted from behind.

**Finisher:** **COURT MARTIAL** — Pins target beneath cannon arm and fires a point-blank blast.

**Animation inventory:** Vehicle track compression, turret rotation, cannon recoil, tread skid, mine deployment, fortress brace, side-hit wobble. Robot heavy march, cannon aim, recoil compensation, track turn, brace, grab, artillery slam. Transformation: turret to shoulders, cannon to arm, track units split/rotate to legs, armor locks into torso. Personality: inspection, clipped salute, threat scan, rigid victory salute.

**Rivalries:** TOMBHAUL, Gallows, SKYREAVER.

### 4.5 BLACKTOP — Precision street coupe

**Role:** Counterattacker / close-range gunfighter.  
**Identity:** Wins through timing, feints, and punish windows; must not become a second Hellblock.

**Visuals:** Low 1970s street coupe, long hood, exposed supercharger, wide rear tires, side exhausts. Robot has athletic proportions; hood becomes chest, doors become shoulder armor, exhausts become forearm cannons. Palette: charcoal, bronze, cream, crimson.

**Personality:** Quiet, calculating, cynical, competitive; dry humor and restrained celebrations.

**Weapons**
- **Side Rotary Cannons:** Controlled short bursts.
- **Hood Supercharger Ram:** Precision front impact; requires a straight approach.
- **Forearm Shotguns:** Very short-range high-damage spread.
- **Rear Spike Launcher:** Rear-facing counter projectile.
- **Exhaust Burst:** Short directional spacing attack; does not bypass shields.

**Vehicle moves**
1. `apex_break` — **Apex Break:** Brake/pivot into a counter-ram; strongest against committed charges.
2. `blackout` — **Blackout:** Brief exhaust screen and lateral reposition; no invisibility/invulnerability.
3. `dead_stop` — **Dead Stop:** Brake bait; counterattack is a separate input.
4. `street_sweep` — **Street Sweep:** Low sweeping pass with side-cannon fire.
5. `full_throttle` — **Full Throttle:** Straight supercharger charge; poor turning, vulnerable sides.

**Robot moves**
1. `double_barrel` — **Double Barrel:** Close twin-shotgun blast; strong knockback, short range.
2. `counterpunch` — **Counterpunch:** Guard-to-heavy counter only after a valid incoming strike.
3. `engine_block` — **Engine Block:** Chest body-check; strong stagger, short reach.
4. `low_blow` — **Low Blow:** Quick low strike interrupts charges; weak against airborne targets.
5. `hot_exhaust` — **Hot Exhaust:** Directional exhaust push; respects shields.

**Supers:** Vehicle — **Burnout Boulevard**, controlled burnout and forward sweep with short-lived smoke hazard. Robot — **Eight Count**, counter sequence beginning with a parry; failed parry ends the sequence.

**Ultimates:** Vehicle — **LAST LAP**, physical precision route through marked lanes. Robot — **LAST LAP**, timed counter sequence; incoming attack windows are required.

**Finisher:** **NO CONTEST** — Feint, break balance, point-blank double-barrel strike.

**Animation inventory:** Vehicle controlled idle rev, suspension squat, brake pivot, counter-ram, exhaust burst, wheelspin, drift exit. Robot compact guard, feints, short punches, shotgun recoil, parry recoil, low sweep, calm recovery. Transformation: hood/engine to torso, doors to shoulders, exhausts to forearms, chassis to legs. Personality: minimal gestures, slow head turn, dismissive glance, half-smile, understated victory.

**Rivalries:** Hellblock, Skidrift, Warbringer.

### 4.6 MACHWRAITH — Twin-jet cycle

**Role:** Momentum fighter / high-speed aerial mobility.  
**Identity:** Powerful in open spaces and stunt routes; weak in tight interiors and stationary exchanges.

**Visuals:** Long narrow jet-powered cycle, low rider position, twin rear turbine pods. Robot is tall and aerodynamic; turbines mount vertically on back, front wheel becomes chest shield, rear assembly forms legs. Palette: burnt orange, white, black, glowing blue turbine cores.

**Personality:** Hyperactive, reckless, enthusiastic, slightly unhinged; treats fights as speed records.

**Weapons**
- **Twin Turbines:** Directional exhaust for propulsion and close pressure.
- **Energy Lance:** Forward piercing weapon; requires straight approach.
- **Micro-Missiles:** Small volley with short tracking and warning.
- **Turbine Fists:** Thruster-assisted robot punches.
- **Exhaust Jets:** Directional knockback and air control.

**Vehicle moves**
1. `twin_burn` — **Twin Burn:** Accelerate with both turbines; turning becomes difficult during charge.
2. `jet_wash` — **Jet Wash:** Directional rear exhaust cone; punishes pursuers.
3. `lance_run` — **Lance Run:** Straight energy-lance pass; strong penetration, easy lateral evade.
4. `airborne_drift` — **Airborne Drift:** Jump and steer with turbine thrust; supports landing attack.
5. `mach_breaker` — **Mach Breaker:** Speed burst ending in high-impact pass; requires minimum travel distance.

**Robot moves**
1. `jet_fist` — **Jet Fist:** Thruster-assisted straight punch; predictable trajectory.
2. `machwraith_kick` — **Machwraith Kick:** Leaping kick with turbine-assisted landing.
3. `exhaust_sweep` — **Exhaust Sweep:** Wide rotating exhaust attack; short range, slow recovery.
4. `sonic_dash` — **Sonic Dash:** Narrow directional dash; limited turning once started.
5. `skyhook` — **Skyhook:** Rising grab for grounded nearby targets; standard escape applies.

**Supers:** Vehicle — **Mach Madness**, high-speed stunt route ending in physical impact. Robot — **Twin Turbine**, turbine-powered punches and rising finisher.

**Ultimates:** Vehicle — **REDLINE APOCALYPSE**, bounded high-speed route with final impact; cannot hit outside route. Robot — **REDLINE APOCALYPSE**, aerial turbine barrage and marked dive.

**Finisher:** **ZERO TO HELL** — Launches target, circles at speed, then turbine-powered dive.

**Animation inventory:** Vehicle turbine spool, front-wheel lift, high-speed lean, airborne steering, jet wash, hard landing, overheat shake. Robot aerodynamic idle, forward sprint, turbine fist, rising kick, exhaust sweep, hover, dive landing, overheat stagger. Transformation: front wheel to chest, frame to torso/legs, turbine pods split and lock vertically to back. Personality: constant movement, excited gestures, impatient rev, celebration, overheat reaction.

**Rivalries:** Skidrift, SKYREAVER, Sawtooth.

### 4.7 Initial tuning bands

| Fighter | Armor target | Speed target | Mass target | Role |
|---|---:|---:|---:|---|
| TOMBHAUL | 360–390 | 90–110 km/h | 1.35–1.50 | Heavy demolition |
| SKIDRIFT | 230–260 | 155–170 km/h | 0.70–0.85 | Speedster |
| SKYREAVER | 260–300 | 135–155 km/h | 0.90–1.05 | Aerial ranged |
| WARBRINGER | 380–410 | 85–105 km/h | 1.45–1.60 | Siege tank |
| BLACKTOP | 290–325 | 140–155 km/h | 1.00–1.15 | Counter fighter |
| MACHWRAITH | 240–275 | 165–180 km/h | 0.75–0.95 | Momentum fighter |

Tune against all existing fighters using seeded bot matches. Treat these ranges as starting hypotheses only.

## 5. Animation production requirements

### Shared vehicle inventory
Idle engine vibration/suspension; start/stop/accelerate/reverse/brake/drift; tight and wide turns; collision recoil/wall scrape/recovery; boost start/sustain/exhaustion; jump takeoff/air control/flips/barrel roll/landing/crash; weapon aim/fire/reload/recoil; both transformation directions; light/heavy/critical damage; missing wheel; Last Gasp; destruction; push/ram/bounce; ramp launch; loop traversal; wall ride.

### Shared robot inventory
Idle, alert/combat idle, taunt, victory, defeat; walk/run/strafe/backward/dash/jump; crouch, wall attach/crawl/leap/ledge pull-up/fall; light/heavy/charged attacks, combos, launcher, air attack, ground slam; grab/hold/escape/throw/miss recovery; shield/parry/clash; super/ultimate/finisher startup, execution, interruption, recovery; stumble/stagger/knockdown/get-up/wall hit/floor impact; missing-limb substitutions; part pickup/repair; both transformation directions.

### Implementation rules
- Use existing animation states and IK conventions.
- Animation never owns input acceptance or combat truth.
- Use additive layers for recoil, vibration, damage, and head/face gestures where supported.
- Every attack has readable startup and recovery.
- Animate functional parts independently: wheels, turret, wings, tracks, suspension, turbines.
- Use deterministic procedural motion where appropriate; avoid per-frame allocations.
- Add event markers for hit frames, projectile release, footfalls, landing, and sound cues.
- Missing parts must select alternate animation paths without breaking combo inputs.

## 6. File structure proposal

Create only files that do not already have an equivalent. Reuse current module conventions and keep every source file below 300 lines.

```text
src/
  config/
    fighters.js
    kits/{tombhaul,skidrift,skyreaver,warbringer,blacktop,machwraith}.js
    rigs/{tombhaul,skidrift,skyreaver,warbringer,blacktop,machwraith}.js
  vehicles/<fighter>/{build,parts,animation,weapons}.js
  robots/<fighter>/{build,parts,animation,weapons}.js
  transform/rigs/<fighter>.js
  weapons/
    tombhaul/{skull-cannon,hydraulic-crusher,tire-club}.js
    skidrift/{wheel-blade,magnetic-disc,rear-cannon}.js
    skyreaver/{plasma-cannon,micro-missile,wing-blade}.js
    warbringer/{main-cannon,mine,shoulder-rocket}.js
    blacktop/{rotary-cannon,forearm-shotgun,spike-launcher}.js
    machwraith/{energy-lance,turbine-jet,micro-missile}.js
  supers/<fighter>-{car,robot}.js
  ultimates/<fighter>-{car,robot}.js
  ai/
    rivalries.js
    rivalry-lines.js
    arena-events.js
    gladiator/{brain,tactics,movement,weapons}.js
    animals/{brain,movement,reactions}.js
  arena/
    colosseum/{layout,build,structures,hazards,events,encounters,entrances,hypogeum,chariots,wildlife}.js
    grand-prix/{layout,build,track,stunts,hazards,events,destruction}.js
  render/arena/{colosseum,grand-prix}.js
  effects/
    roster/<fighter>.js
    arena/{colosseum,grand-prix}.js
tools/
  test-new-fighters.mjs
  test-new-moves.mjs
  test-new-weapons.mjs
  test-transform-expansion.mjs
  test-colosseum.mjs
  test-gladiators.mjs
  test-animals.mjs
  test-grand-prix.mjs
  test-arena-events.mjs
  test-rivalries.mjs
```

The tree is an ownership guide, not a mandate to duplicate existing modules. The current arena code already contains reusable pieces such as ramps, loops, banked turns, tunnels, launch pads, and boost strips. Extend those systems.

## 7. Arena A — THE COLOSSEUM: BLOOD AND GLORY

**Goal:** Roman-inspired spectacle arena with gladiators, wildlife, chariots, vertical combat, underground spaces, destructible architecture, and optional events. This is a fictional spectacle rather than strict historical reconstruction. Jousting is medieval, not a standard Roman Colosseum event; include it only as an intentionally anachronistic special attraction.

### 7.1 Spatial layout

1. **Central arena floor:** Broad sand-covered oval, height variation, broken columns, statues, weapon racks, chariot wreckage, buried trap mechanisms. Props use existing grab/throw behavior. Floor sections may collapse into the hypogeum.
2. **Underground hypogeum:** Tunnels, gladiator cells, animal cages, weapon storage, chariot staging, lifts, and trap doors. Multiple routes connect to the arena. Cage release is a gameplay state/event.
3. **Gladiator entrances:** Separate gates for gladiators, animals, chariots, and champions. Gates can open, jam, be damaged, or be destroyed. Spawn paths must be clear.
4. **Spectator stands:** Climbable tiers, seats, railings, banners, stairs, and corridors. Selected railings/seating collapse; falls use existing landing and wall-impact systems.
5. **Emperor's platform:** Raised marble/gold platform with throne, columns, statues, and banners. Destructible columns and multiple access routes.
6. **Chariot perimeter:** Driveable lane around the central arena with staging, turning markers, barriers, and damaged sections.

### 7.2 Gladiator archetypes

| Archetype | Loadout | Behavior |
|---|---|---|
| Murmillo | Shield, short sword | Blocks, advances, shield-bashes, punishes recovery |
| Thraex | Curved sword | Dodges, circles, quick multi-hit attacks |
| Retiarius | Net, trident | Controls distance, snares, follows with thrusts |
| Secutor | Sword, shield | Aggressive pursuit, pressure, guard breaks |
| Hoplomachus | Spear, small shield | Maintains range, thrusts, retreats |
| Provocator | Heavy armor, sword | Challenges one target, absorbs hits, heavy counters |

Gladiators are independent actors, not fighter bots. They need their own state machine, loadout, navigation, target selection, and event objective. They block, dodge, parry, use weapons, recover disarmed weapons, retreat/regroup, react to animals/chariots, and use arena entrances. They must use the fixed-step simulation and standard event/damage interfaces.

### 7.3 Wildlife

| Animal | Required behavior |
|---|---|
| Lions | Stalk, circle, pounce, bite, retreat if overwhelmed |
| Tigers | Fast ambush, short pursuit bursts, leap |
| Elephants | Charge, stomp, push vehicles, damage structures, react to obstacles |
| Leopards | Lateral movement, leap, disengage |
| Bears | Heavy swipes, short charges, knockdowns |
| Wolves | Pack/flank behavior and coordinated pursuit |
| Wild boars | Straight charge, impact, recovery turn |
| Ostriches | Fast evasive movement and kick; low threat |
| Horses | Panic/flee, pull chariots, react to explosions and predators |

Each species needs suitable idle, alert, threat, attack, hit, flee, and recovery states. Use local sensory checks rather than global omniscience. Animals avoid closed gates and impossible paths. Elephant structure damage uses the existing destruction pipeline. Cap and pool actor populations.

### 7.4 Chariots and jousting

**Chariots:** Horse-drawn vehicles with driver and optional armed passenger; spiked wheels; route-following; collision, overturn, wheel loss, component damage, driver attack, and hijack of disabled chariots where supported. All damage comes from real movement/collision, not scripted remote hits.

**Jousting event:** Mounted combatants charge along marked lanes with lances. Mounts may be horses or fictional mechanical beasts. Fighters can intercept, damage mounts, knock riders down, or take dropped lances. This event must not block ordinary match combat.

### 7.5 Events

| Event ID | Behavior |
|---|---|
| `lion_release` | Opens selected animal gates and releases a capped predator group |
| `chariot_race` | Sends chariots around perimeter; collisions create hazards |
| `gladiator_rebellion` | Gladiators attack guards, then select nearby targets |
| `elephant_rampage` | Releases an elephant that charges and damages selected structures |
| `champion_duel` | Spawns a named champion with unique loadout/behavior |
| `weapon_offering` | Opens weapon racks or drops weapons into the arena |
| `arena_collapse` | Warns, then destroys a selected structural section |
| `imperial_spectacle` | Coordinates gates, crowd cues, and multi-actor entrance |

**Signature event — THE EMPEROR'S DECREE**
1. Horn and crowd cue announce the event.
2. Selected gates open.
3. Gladiators, chariots, and animals enter through assigned routes.
4. Fighters can engage, exploit the chaos, use underground routes, or reach the stands.
5. Event resolves by timer, objective completion, or actor defeat/disablement.

### 7.6 Hazards and modes

Hazards: spikes, floor traps, collapsing panels, trap doors, lifts, swinging gates, braziers, chariot collisions, falling statues/columns, broken railings, collapsing seating, animal charges/stampedes. Every hazard has warning cues and deterministic activation; damage uses the normal damage pipeline.

Supported modes: standard brawl, last machine standing, team battle, environmental chaos, gladiator survival, chariot competition, destruction derby, endless survival. Ordinary matches must run with event actors disabled.

## 8. Arena B — WASTELAND GRAND PRIX: FULL THROTTLE

**Goal:** Large oval dirt circuit combining motocross, drift racing, monster-truck freestyle, stunt competition, and vehicle combat.

### 8.1 Spatial layout

- **Outer oval:** Main straight, banked corners, whoops, technical section, death straight, passing lanes, alternate routes, destructible barriers.
- **Central stunt arena:** Connected ramps, mega ramps, loops, quarter pipes, half-pipes, corkscrews, spiral ramps, vertical wall rides, figure-eights, suspended platforms, crushed-car pyramid, launch cannon, elevated bridges.
- **Drift course:** Sweeping corners, hairpins, figure-eights, drift gates, dirt grooves, tire marks, dirt spray.
- **Perimeter facilities:** Grandstands, pit lane, maintenance yard, broadcast tower/scoreboard, parking, cranes, forklifts, fuel trucks, containers, scrap, wrecks, barriers.

### 8.2 Track sections

| Section | Requirements |
|---|---|
| Main Straight | Acceleration lane, boost strips, destructible barriers, overtaking |
| Banked Corners | Raised dirt banks, driftable surface, safe runoff |
| Whoops | Repeated low mounds with suspension/landing tests |
| Technical Section | Tight turns, obstacles, alternate routes, short jumps |
| Death Straight | Elevated jump and lower tunnel alternative |
| Mega Ramp | High launch with multiple landing routes |
| Loop Complex | Driveable loop with tested speed envelope and track adhesion |
| Wall Ride | Curved vertical surface with controlled adhesion |
| Drift Circuit | Hairpins, figure-eights, drift gates, scoring zones |

The existing arena-piece system should supply ramps, loops, tunnels, banked turns, launch pads, boost strips, and stunt objects wherever possible. Loop adhesion is a track-specific physics constraint: validate entry speed and orientation, maintain contact along the loop, and provide safe failure behavior. Destroyed loop geometry must not trap or permanently launch actors.

### 8.3 Environmental interaction

Ramps launch fighters; crushed-car pyramids collapse; fuel tanks can explode after warning; cranes swing wrecks/containers; scoreboards fall; grandstands collapse; pit equipment can be grabbed/thrown; barriers open shortcuts. Destruction updates collision and navigation.

### 8.4 Dynamic events

| Event ID | Behavior |
|---|---|
| `big_air` | Activates stunt scoring and highlights stunt routes |
| `dirt_storm` | Reduces long-range visibility and temporarily changes traction |
| `track_collapse` | Warns, then breaks a marked segment and creates route hazard |
| `the_derby` | Disabled or AI-driven wrecks enter the track |
| `full_throttle` | Activates boost strips in selected lanes |
| `loop_breaker` | Warns that a loop/stunt structure is failing |
| `night_race` | Changes lighting; headlights and hazard lights become important |

### 8.5 Stunt scoring

Score only on completed/landed maneuvers: flips, barrel rolls, long/high jumps, wall rides, loops, sustained drift, near misses, destruction during a jump, airborne hits. Track trick start/completion, airtime, rotation, landing quality, collision events. A trick scores once per completion. Landing damage is separate from score. Failed landings cause crash/recovery penalties. Combo multiplier resets after crash or defined inactivity. Stunt score does not decide ordinary brawl victories.

### 8.6 Modes

Standard brawl, last machine standing, team battle, environmental chaos, stunt competition, destruction derby, time trial, endless survival.

## 9. Rivalry and personality system

Rivalry pairs:
- Skidrift vs Machwraith — competing speed addicts.
- Hellblock vs Blacktop — brute force versus precision.
- TOMBHAUL vs Warbringer — demolition versus siege doctrine.
- SKYREAVER vs Machwraith — aerial superiority.
- Sawtooth vs Skidrift — motorcycle rivalry.
- Gallows vs TOMBHAUL — industrial bruisers.

For each pair provide versus intro, first-contact line, combat taunt, reaction to rival super/ultimate, win/defeat lines, and a short rivalry-specific pose or animation. Store dialogue as data with speaker ID, optional target ID, trigger, line ID, animation cue, and cooldown/once-per-match rule. Triggers include intro, first hit, counter, missed ultimate, clash win/loss, low armor, Last Gasp, finisher, victory, defeat.

Rivalry modifiers may affect target preference, taunt frequency, and pursuit bias only. They must never override retreat, survival, navigation safety, or core combat logic. Keep modifiers bounded and use the existing mood/target-selection system.

## 10. AI requirements

### Fighter AI priorities

| Fighter | Tactical priorities |
|---|---|
| TOMBHAUL | Close distance, exploit mass/heavy attacks, break structures, punish clusters |
| SKIDRIFT | Reposition, isolate targets, use walls, retreat before encirclement |
| SKYREAVER | Maintain vertical/ranged advantage, mark targets, punish grounded enemies |
| WARBRINGER | Control lanes, protect frontal armor, deploy mines, avoid flanks |
| BLACKTOP | Bait attacks, counter commitments, punish overextension |
| MACHWRAITH | Maintain momentum, use open routes, attack during passes, avoid stationary exchanges |

AI must recognize when vehicle or robot form is tactically useful. Vehicle form supports travel, ramming, vehicle weapons, evasion, and pursuit. Robot form supports melee, grabs, climbing, robot weapons, and tight spaces. Transform when benefit outweighs transition risk; do not remain in a form merely because a move is unavailable.

### Arena AI

**Colosseum:** Gladiators use their own brain and tactics; animals use species-specific behavior; chariots follow valid routes; event director schedules encounters. Prevent actor spawning inside fighters, walls, or closed gates.

**Grand Prix:** AI understands oval route, stunt routes, drift zones, shortcuts, pits, damaged track, and loop speed envelope. It can choose stunts when tactically sensible, abort unsafe loop entries, and reroute after collapse. It may attack during a race without abandoning vehicle control.

Navigation requirements: use existing route/spatial query conventions. Colosseum routes understand gates, stairs, stands, tunnels, lifts. Animal routes respect species clearance/turning. Chariots stay on valid lanes. Grand Prix routes distinguish race, stunt, pit, and emergency paths. Destruction invalidates/rebuilds affected route nodes. AI must recover from blocked routes rather than repeat impossible movement.

## 11. Audio, rendering, and performance

### Fighter cues

| Fighter | Sound requirements |
|---|---|
| TOMBHAUL | Deep engine, tire thump, hydraulic hiss, piston punch, cannon, suspension slam |
| SKIDRIFT | High-rev engine, wheel spin, blade scrape, magnetic disc, rebound |
| SKYREAVER | Turbine whine, plasma charge, missile lock, wing blade, aerial dive |
| WARBRINGER | Track rumble, turret movement, cannon, armor impact, mine deployment |
| BLACKTOP | Muscle engine, gear shifts, shotgun, exhaust burst, tire squeal |
| MACHWRAITH | Twin turbine spool, jet wash, sonic pass, energy lance, overheat warning |

Colosseum: dynamic crowd, horns, event announcements, gates/chains, weapons, animal calls, chariots/horses, sand, falling stone, underground ambience/lifts.

Grand Prix: dirt tires, suspension, engine Doppler, crowd/PA, boost strips, launches/landings, loop stress, dirt storm, crashes, collapsing stands/debris.

### Performance rules

- Instance repeated architecture, crowd, debris, and props.
- Pool projectiles, dust, sparks, decals, debris, and temporary lights.
- Simplify distant crowd animation and distant animal detail.
- Cap event actor counts and particles.
- Avoid per-frame allocations in simulation/render hot paths.
- Dispose arena resources on arena change.
- Scale crowd, particles, shadows, and debris with quality settings.
- Profile with events active, not only empty arenas.
- Target the project's established performance baseline (approximately 60 fps at 1080p on a mid-range laptop GPU with six fighters); record actual test hardware and results rather than claiming success without measurement.

## 12. Testing requirements

### Fighter/config tests — `tools/test-new-fighters.mjs`
- All six IDs exist and are registered for selection.
- Valid armor, mass, speed, flip time, recharge, lift, signature color.
- Valid kits, rigs, vehicle/robot builders.
- Unique move/super/ultimate/finisher IDs and resolvable imports.
- Both forms enter/exit successfully.
- Match completes without invalid state or non-finite physics.

### Move tests — `tools/test-new-moves.mjs`
- Correct input starts each move.
- Startup/active/recovery are respected.
- Miss, block, hit, interrupt, cancel, and recovery work.
- Damage/knockback correct; combo and ultimate caps preserved.
- Grounded, airborne, wall, vehicle conditions covered.
- Missing-part substitutions preserve usable inputs.

### Weapon tests — `tools/test-new-weapons.mjs`
- Spawn, travel, collision, damage, lifetime, cleanup.
- Homing/target loss and shield interaction.
- Destructible interaction.
- Ammo/reload/cooldown if applicable.
- No projectile survives match cleanup.

### Transformation tests — `tools/test-transform-expansion.mjs`
- Both directions for every fighter.
- All components reach valid poses.
- No zero-scale, duplicate, or lost parts.
- Movement speed and collision remain valid.
- Attack/hit-stun/traversal/missing-part cases follow explicit rules.
- No non-finite physics values.

### Colosseum tests — `tools/test-colosseum.mjs`
- All zones build and spawn points are safe.
- Gates, lifts, traps, destructible structures work.
- Stand and hypogeum traversal.
- Destruction updates collision/navigation.
- Hazards use standard damage pathway.
- Cleanup removes all actors/resources.

### Gladiator tests — `tools/test-gladiators.mjs`
- Each archetype spawns, navigates, attacks, defends, retreats, recovers.
- Weapon behavior matches archetype.
- Gate/weapon interactions work.
- No fighter-only state or invalid input assumptions.

### Animal tests — `tools/test-animals.mjs`
- Species state transitions.
- Predator, herd, flee, and threat reactions.
- Elephant charges interact with destruction.
- No invalid navigation/collision.
- Population limits and pooling hold.

### Grand Prix tests — `tools/test-grand-prix.mjs`
- Continuous oval traversal and each track section.
- Boost strips, ramps, launches, tunnels, wall rides.
- Loops complete inside tested speed envelope.
- Slow/incorrect loop entry fails safely.
- Destruction creates valid alternate routes.
- Drift/stunt scoring is deterministic and only awards valid completed actions.

### Event/rivalry tests
`tools/test-arena-events.mjs`: each event starts/runs/resolves; cancel/interruption safe; invalid overlaps prevented; safe actor spawn; cleanup; seeded repeatability.  
`tools/test-rivalries.mjs`: every pair has valid triggers; cooldowns respected; modifiers bounded; retreat/survival preserved; unrelated fighters receive no rivalry lines.

### Regression suite

Run the repository's current checks and tests, including:

```bash
node tools/check.mjs
node tools/test-parts.mjs
node tools/test-arena.mjs
node tools/test-roster.mjs
node tools/test-moves.mjs
node tools/test-combos.mjs
node tools/test-fight.mjs
node tools/test-brawl.mjs
node tools/test-match.mjs
node tools/test-showdown.mjs
node tools/test-traverse.mjs
node tools/test-throws.mjs
node tools/test-sinking.mjs
node tools/test-city.mjs
node tools/test-crowd.mjs
node tools/test-audio.mjs
```

Run all applicable new tests alongside the existing suite. Do not delete or weaken regression tests to accommodate the expansion.

### Balance and soak tests

Use seeded bot matches. Report win rate by fighter, match duration, time in each form, super/ultimate use, weapon damage, transformation count, event survival/completion, stunt score, AI stuck/recovery frequency, frame time, and memory. Investigate persistent outliers; the prior design's 10–25% win-rate band is a diagnostic threshold for comparable multi-fighter batches, not an automatic balance verdict.

## 13. Implementation order and completion gates

| Phase | Deliverable | Gate |
|---|---|---|
| 0 | Architecture/integration audit | Schemas/imports documented; duplicate systems avoided |
| 1 | Configs, rigs, kits | Six valid selectable fighter definitions |
| 2 | Vehicle models | Six vehicle forms tested in motion |
| 3 | Robot models/transforms | Shared parts and valid transformations |
| 4 | Weapons/moves | All listed moves and weapons functional |
| 5 | Supers/ultimates/finishers | Both forms have signature attacks |
| 6 | AI/rivalries | Bots competent; rivalry triggers correct |
| 7 | Colosseum geometry/traversal | Six zones navigable and destructible |
| 8 | Gladiators/wildlife/events | Independent actors and event director work |
| 9 | Grand Prix track/stunts | Oval, stunt area, drift routes, loops work |
| 10 | Grand Prix events/destruction | Events alter routes safely |
| 11 | Selection/presentation/audio/UI | Fighters and arenas selectable/presented |
| 12 | Regression/balance/performance | Tests pass; measured targets met |

### Vertical-slice workflow

Complete one fighter end-to-end before parallelizing all six: config/kit → vehicle → robot → transformation → weapons → moves/animation → supers/ultimate/finisher → AI → audio/effects → tests/balance. Use that implementation to establish the correct pattern for the other five.

For the Colosseum: shell/navigation → destructible structures → hypogeum/entrances/hazards → gladiators → animals/chariots → event director.

For Grand Prix: oval/stunt pieces → route metadata/loop adhesion → automated driving tests → dynamic destruction/events → race AI.

Integrate selection, move lists, garage/practice presentation, and arena selection only after gameplay systems are stable. Preserve the city, editor, existing stages, and original roster.

## 14. Definition of done

### Fighters
- [ ] Six fighters selectable with unique silhouettes and identities.
- [ ] Vehicle/robot forms share actual components.
- [ ] Both transformations work during movement/combat under defined rules.
- [ ] Every listed weapon, move, super, ultimate, and finisher works.
- [ ] Animation inventories are complete.
- [ ] Player and bot control both work.
- [ ] Rivalry presentation works without disrupting combat.

### Colosseum
- [ ] Six zones navigable; hypogeum connects to arena.
- [ ] Gates, columns, floors, and selected structures destructible.
- [ ] Gladiator, animal, and chariot AI operate independently.
- [ ] Jousting is an optional special event.
- [ ] All events resolve and clean up.
- [ ] Ordinary brawl works with events disabled.

### Grand Prix
- [ ] Entire oval driveable; drift and stunt routes work.
- [ ] Loops operate inside validated speed envelope.
- [ ] Wall rides, tunnels, ramps, and alternate routes work.
- [ ] Stunt scoring is deterministic.
- [ ] Track destruction updates collision/navigation.
- [ ] Dynamic events work; ordinary combat remains available.

### Technical quality
- [ ] Existing and new tests pass.
- [ ] No broken imports, circular dependencies, or files at/over 300 lines.
- [ ] No placeholder implementations remain in completed features.
- [ ] No non-finite simulation values in soak tests.
- [ ] No actor/effect leaks between matches.
- [ ] Performance measured with maximum intended event populations.
- [ ] Existing roster, city, garage, editor, combat, and stages remain functional.

**Final rule:** This is a Rustfang expansion, not a replacement project. Existing content and systems must remain functional throughout development.
