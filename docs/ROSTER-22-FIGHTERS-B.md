# RUSTFANG — Roster 22, Wave B: Four Regular Fighters

Use [master specification](ROSTER-22-IMPLEMENTATION-PLAN.md) for controls, timings,
stats, integration and tests. All values are initial design targets, not measured balance.

## 5. SKYHOOK — Mobile tower crane / celestial polearm samurai

**Visual reference:** [SKYHOOK reference sheet](images/roster-22/skyhook-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Vertical reach, platforms and aerial control. Distinct from Gallows, who
grabs and tows: Skyhook uses its telescopic pole as a staff and creates short-lived
self-supports rather than pulling opponents. Pale blue, construction orange, dark navy;
narrow head crowned by a folded triangular mast. Vehicle: original compact multi-axle
mobile crane with rotating telescopic mast and folding stabilizers. Robot: mast becomes
three-section naginata, stabilizers become articulated shin/heel supports, operator cab
becomes face/chest, turret base becomes waist, counterweights fold onto hips.
Collision is capsule chains with bounded sweep, no invisible far damage.
**Personality:** Dreamy surveyor who constantly talks about perspective.
Rivals: Skyreaver, Gallows, Warbringer. Weakness: slow on flat road, vulnerable during
support deployment, pole collapses against overhead geometry.
Mobility: pole-vault using valid ground contact, 18 turbo; max 1 assist per airtime.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Survey Shots: stock paired short energy pings | 4/trigger, 25 m |
| V2 | Mast Fence: extend short pole as temporary swing obstacle | 9 contact, 4 m, 8 s cooldown |
| V3 | Swinging Chassis: outward counterweight sweep while boosting | 13, 0.7 s restricted steering |
| V4 | Outrigger Leap: pole-supported launch from valid ground | 0, 18 turbo; overhead clearance |
| V5 | Set and Pivot: deploy one stabilizer for a sharp low-speed pivot | 5 contact, 5 s, stops on wall |
| R1 | Surveyor's Tap: quick pole tip jab | 7, 4 m |
| R2 | High Line: long upward sweeping pole | 14, 5 m, long recovery |
| R3 | Triangulate: two angled hits then diagonal strike | 19 total, clear arcs |
| R4 | Pole Step: short staff-assisted dash to strike | 12, no free tether |
| R5 | Plumb Drop: descending pole strike | 15, real landing |

**Supers:** Car — **BOOM ARC**, slow telegraphed mast sweep with safe inner/rear zone, 32.
Robot — **HORIZON SPEAR**, hop and double thrust down a single marked corridor, 35.
**Ultimates:** Car — **HIGHWIRE ACT**, mast deploys a temporary traversable original
platform then makes one bounded sweep; Robot — **HEAVEN'S PLUMB**, launched pole slash
and marked descent. Opponents can avoid either side; per-target caps unchanged.
**Execution: SURVEY COMPLETE.** Tap, pin, lift on pole, rotate, slam/eject.
**Crest — TRIGON KABUTO:** triangular mast crest/cab instrument shows one valid landing
marker after deliberate aim; spend turbo to align a vault, no aim-through-wall assist.
**Relic — SKYBRACE:** vehicle stabilizer/robot heel plate forms one temporary narrow
ledge on approved surface, 5 s, usable by rivals and safe if destroyed.
**Discipline — PLUMBLINE:** visible weighted line on mast/back, steady stillness grants
one controlled descent correction; movement spends charge, heavy hit interrupts.
**Animation/audio:** mast extension in sections, cab rotation, outrigger deployment, staff
grips, tall gait, high-low flourish, pole-vault hand contacts and clearance, wall traversal,
counterweight stagger, detached section shortened reach. Cable creak, metallic chime,
blue line-art geometry, visible landing mark. Do not recreate Gallows' chain mechanic.
**AI:** seeks roofs nearby but never camps out of reach; creates supports only where dry
and connected, reserves turbo, folds pole under low ceiling, ordinary path if no vault.
**Story:** "I want to see the whole world from above." Till grants endless height, but
nothing can ever look up and see him. Outro: tiny horizon, distant voice calling his name.

## 6. UNDERTOW — Amphibious hovercraft / tidal samurai

**Visual reference:** [UNDERTOW reference sheet](images/roster-22/undertow-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Surface transition and short-range mobility. Teal, deep navy, seafoam; curved
crest resembling an abstract wave, layered skirt armor and paired curved blades.
Vehicle: low generic armored hovercraft with segmented flexible-looking skirt panels
and ducted fans (all hard mechanical segments). Robot: side skirt becomes hip faulds,
fan rings become shoulder shields, deck becomes torso, nose becomes mask, rear air
rudders become curved short swords. Preserve physical fan components during transformation.
**Personality:** Cheerfully fatalistic; jokes about tides and debts.
Rivals: Frostbite, Gallows, Backdraft. Weakness: drift inertia and modest durability,
strongly vulnerable on steep ground. Mobility: bounded skim over shallow/deep water,
water advantage only 3 s then 2 s recovery; standard swimming after resource exhausted.
Require shore recovery on all maps; no damage immunity in water.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Sea-Spray Burst: stock fan-shaped emitter | 4/trigger, 16 m |
| V2 | Wake Cut: short visible water/air-pressure trail | 10, 6 m, 7 s cooldown, dry version works |
| V3 | Slipstream Dash: fast low hover burst | 14 contact, 0.65 s, limited steering |
| V4 | Crest Hop: fan-assisted short jump | 0, 15 turbo |
| V5 | Backwash Drift: broad fan deflection sweep | 6 side hit, 5 s cooldown |
| R1 | Ripple Cut: quick curved sword stroke | 7, 3 m |
| R2 | Breakwater: twin blade cross | 14, 3.8 m |
| R3 | Ebb and Flood: two cuts then opposite-direction return | 18 total |
| R4 | Shoal Step: short hover dash slash | 12, ends at terrain |
| R5 | Crest Fall: downward double blade | 14, landing |

**Supers:** Car — **RIP CURRENT**, one curved sweep with physical collision, up to 32.
Robot — **TIDAL DUET**, 3 linked curved blade strikes, max 34, short commitment.
**Ultimates:** Car — **RISING WAKE**, marked bounded hover lane with wake pulses,
each enemy counted once per capped action; robot — **KING TIDE**, wide telegraphed
arc and overhead leap slash, independent of actual water surface.
**Execution: WASHED ASHORE.** Twin blade catch, fan spins, lift, stylized wake slam, eject.
**Crest — WAVE MENPO:** nose/helmet crest can signal and align one legal shore exit or
dry ledge after player aims; no teleport, spends turbo and cannot target sunken land.
**Relic — DUAL IMPELLERS:** vehicle ducted fans/shoulder rings can redirect a limited
light loose prop by directional pressure, not fighters or ultimate projectiles.
**Discipline — EBB VOW:** skirt/hip vanes indicate one timed opposite-steering correction
after a drift; sacrifices speed and cannot be chained until grounded recovery.
**Animation/audio:** fan pitch/rotation, segmented skirt suspension, spray arcs, drift lean,
swim strokes, shore hop, fluid twin-blade stance and shield turn, airborne fan brake,
missing fan reduces mobility, no model swap. Original surf-like noise, duct whirr, turquoise ink.
**AI:** route to dry retreat before skim ends; fights on land unless valid nearby water
advantage, no prolonged offshore hiding; evaluates slope and target distance.
**Story:** "I want the sea to remember me." Till grants a tide that follows Undertow
everywhere, never letting him find dry rest. Outro: a single wave at the door.

## 7. LOWBLOW — Hydraulic lowrider / rhythm duelist

**Visual reference:** [LOWBLOW reference sheet](images/roster-22/lowblow-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Vertical feints, timing and parry rhythm; not Skidrift's sustained speed.
Magenta, midnight burgundy, chrome-style silver, asymmetric mask with a diamond
kabuto crest and articulated hip plates. Vehicle: original long low coupe, hydraulic
wheel struts, split decorative hood, no real manufacturer logos. Robot: hood becomes
torso lamellae, chrome bumper becomes paired short kama, wheels become shoulder/hip
armor, struts become articulated leg pistons. Short stature, exaggerated high-step gait.
**Personality:** Theatrical dancer who taunts with a silent bow before a fight.
Rivals: Blacktop, Hellblock, Skidrift. Weakness: lower armor, misses leave long recovery,
cannot chain jumps forever. Mobility: rhythmic suspension step with 10 turbo per hop,
max two per grounded sequence, standard jump remains available.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Chrome Pop: stock short staggered burst | 4/trigger, 18 m |
| V2 | Upbeat Disc: slow bouncing fictional energy puck | 10, 20 m, 6 s cooldown; one bounce |
| V3 | Low and Slow: ducked boost shove | 12, 0.55 s, exposed on whiff |
| V4 | Three-Wheel Hop: suspension leap to one side | 0, 10 turbo, bounded pitch |
| V5 | Pendulum Drift: reverse drift counter with visible spring kick | 8, 5 s cooldown |
| R1 | Offbeat: quick heel/kama cut | 6, 2.8 m |
| R2 | Downbeat: rising piston uppercut | 14, 3.2 m |
| R3 | Syncopation: delayed third strike; normal parry window | 18 total |
| R4 | Floor Spin: grounded dash kick, ends if hit | 12, 0.3 s turn |
| R5 | High Note: aerial spinning heel | 14, landing |

**Supers:** Car — **BOUNCE HOUSE**, three visible alternating suspension impacts,
max 30 total; robot — **BREAK THE BEAT**, deliberate feint then 34-damage max combo.
**Ultimates:** Car — **LOWRIDER LEGEND**, three marked hops and a finale sweep, clear
landing shadows; robot — **FINAL MEASURE**, rhythm kata with pauses for counters,
existing ultimate cap and duration. Rhythm is learnable without hearing.
**Execution: CURTAIN CALL.** Spin, hook, pose, spring-assisted kick, eject.
**Crest — DIAMOND MON:** hood/crest pulses before a timing window; successful dodge
earns one feint token (no damage immunity); miss costs recovery.
**Relic — CHROME KAMA:** bumper halves/hand sickles spend a token for one delayed
cross-cut or short vehicle-side sweep, avoidable by movement.
**Discipline — HYDRAULIC KATA:** pistons require alternating grounded turns to charge one
hop correction; cannot refresh in air, hit resets it, normal turbo consumed.
**Animation/audio:** independently moving hydraulics, hop compressions and side tilts,
spinning foot IK, eccentric hand poses, flourish, wall-step, landing reset, broken
piston pose. Original percussion-like mechanical clicks (not a copyrighted tune).
Magenta ink trails and readable pose holds, no strobe at accessibility setting.
**AI:** uses timing only in allowed phases, plays short exchanges, predicts no hidden
inputs, leaves after misses, values repair more than heavy duel.
**Story:** "I want everyone to move to my rhythm." Till grants it; every movement,
including Lowblow's own, is now forced to follow a clock. Outro: a dancer unable to stop.

## 8. GRAVEWORM — Tunnel-borer / subterranean oni samurai

**Visual reference:** [GRAVEWORM reference sheet](images/roster-22/graveworm-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Brief alternate traversal and close-range armor breaking. Bronze/rust,
black, acid-lime lights; circular drill-faced horned crest, thick segmented shoulder
plates. Vehicle: fictional compact tracked borer with articulated cutter shield and
segmented rear screw assembly, not a replica of an actual tunneling machine.
Robot: cutter ring splits into two guarded spiral weapons, tracks form legs, shroud
becomes chest/helmet, rear screw segments unfold into a long rotational staff.
Weakness: low speed, noisy windup, vulnerable on emergence, strong water risk.
Mobility: short visible, bounded simulated burrow through authored soft-terrain cells
only. No real underground geology, no unrestricted passage through terrain/buildings.
Enter validated portal, route for <=1.5 s and <=12 m, emerges at marker; 25 turbo,
12 s cooldown. No attacks during transit; direct counter window before entry/after exit.
If no legal cell exists use surface drill-dash, not invisible movement or arbitrary teleport.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Cutter Sparks: stock short scrap burst | 4/trigger, 12 m |
| V2 | Spiral Pellet: slow fictional drill-shaped bolt | 12, 15 m, 7 s cooldown |
| V3 | Bore Rush: low-speed cutter push | 16, 0.8 s, wall stops |
| V4 | Worm Spring: track-assisted pointed hop | 0, 15 turbo |
| V5 | Dig and Go: contextual portal entry/exit | 0, bounded mobility above |
| R1 | Auger Jab: short guarded cutter punch | 7, 2.8 m |
| R2 | Drill Crown: slow overhead corkscrew | 16, 3.6 m |
| R3 | Tunnel Teeth: three committed short hits | 19 total |
| R4 | Soil Breach: surface lunge with shield head | 13, collision ends charge |
| R5 | Corkscrew Drop: descending blade | 16, on landing |

**Supers:** Car — **BEDROCK BORER**, visible committed surface drill charge, max 36;
robot — **WORM'S TURN**, double rotational cutter and staff strike, max 35.
**Ultimates:** Car — **HOLLOW EARTH**, marks two authored exit points and one visible
bounded surface emergence attack (fallback surface advance); robot — **EARTH'S TEETH**,
slow sweeping cutter circles with safe side lanes; no below-world hits or immunity.
**Execution: DEEP SLEEP.** Clamp cutter ring, brace, rotate, mechanical shatter, eject.
**Crest — TREMOR KABUTO:** cutter shield/helmet ring reveals candidate soft-cell exit
only after scanning nearby, not opponents through walls; costs 5 turbo, 5 s cooldown.
**Relic — SPLIT AUGER:** vehicle cutter/robot spiral blade clears one light debris object
then becomes briefly jammed, exposing side; no arbitrary building tunneling.
**Discipline — BORER'S SEAL:** track shroud/hip plates provide one marked return portal
after a legal burrow, usable only within 4 s, costs 25 turbo and remaining cooldown.
Destroy/disable portal on sink, collision, death or tile unload. Ordinary route still open.
**Animation/audio:** cutter blade spin with smooth angular ramp, piston crawl, track
squeeze, particle tunnel tell and visible map marker, knee-heavy stance, staff unwind,
emergence recovery, broken cutter stops spin, water/slopes/climb fallback. Original
low rumble and clanks, ochre crosshatch. Keep valid colliders and hit ownership.
**AI:** never burrows without validated exit/escape; avoid water/falling sectors, never
use tunnel as permanent hiding, match same visibility/cooldown rules, surface fallback.
**Story:** "I want to dig down to the truth." Till grants a hole that reveals another
hole beneath it, endlessly. Outro: the ground above speaks in Graveworm's voice.
