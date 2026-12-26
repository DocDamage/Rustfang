# RUSTFANG — Roster 22, Wave A: Four Regular Fighters

Use the [master specification](ROSTER-22-IMPLEMENTATION-PLAN.md) for controls, timings,
stats, exact integration surfaces and tests. All numbers are proposed starting values.
Each technique uses a unique prefixed ID formed from its fighter ID and slug.
All damage targets rival machines within the game; no actual equipment engineering.

## 1. EARTHMOVER — Bulldozer samurai / front-end loader

**Visual reference:** [EARTHMOVER reference sheet](images/roster-22/earthmover-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Terrain control and deliberate displacement. Not Tombhaul's impact specialist
or Gallows' long-range grabber. Thick asymmetric helmet resembling folded bucket teeth,
layered square shoulder armor, low wide silhouette, yellow ochre and soot-black panels.
Vehicle: articulated generic loader, wide bucket, two hinged lift arms, four oversized
wheels, exposed hydraulic cylinders. Robot: bucket halves become shield and shovel-blade;
lift arms become shoulders/forearms, cab roof becomes crest, front wheels become hips,
rear wheels become lower-leg armor, cylinder rods track real joint extension.
**Personality:** A grumbling union foreman who applauds good craftsmanship.
Rivals: Tombhaul (destruction vs construction), Gallows (lifting contest), Guttermaw.
Weakness: slow yaw, long recovery, exposed rear when bucket is deployed.
Signature mobility: bucket pole-vault off approved ground, spend 15 turbo; one per airtime.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Rivet Rattle: stock twin bolted punch emitters, tight short burst | 4 total/trigger, 15 m; stock only |
| V2 | Earth Scoop: pick up eligible loose rubble and push it as a visible payload | 12 on thrown payload, 6 s reload; no fighter swallowing |
| V3 | Grade Change: committed low bucket shove against cars and loose props | 16 max, 0.9 s, no full turn |
| V4 | Bucket Vault: spring over curb or low barrier | 0, 15 turbo, clear overhead |
| V5 | Scrape Turn: controlled bucket drag while handbrake drifting | 6 side contact, 5 s cooldown |
| R1 | Spade Jab: short bucket-edge thrust | 7, 3 m |
| R2 | Trench Splitter: two-handed shovel strike | 16, 4 m, heavy recovery |
| R3 | Fill and Pack: two quick knocks into shoveling uppercut | 19 total; existing combo cap |
| R4 | Soil Pusher: slide-step into shield-assisted shove | 12, stop at wall |
| R5 | Foundation Stamp: downward bucket strike with modest local impact | 14, only after real landing |

**Supers:** Car — **CUT AND FILL**, push one bounded ribbon of loose rubble onto a lane,
30 damage cap on clean contact, leaves crossable edges. Robot — **GROUND CREW**,
two committed shield/axe swipes and an overhead launch, 34 total; sidestep the wind-up.
**Ultimates:** Car — **THE LAST ROAD**, clear a short route of breakable props then
sweep once, marked lane. Robot — **BEDROCK VERDICT**, two shovel sweeps and a third
visible strike creating a temporary traversable debris mound; caps from master.
**Execution: SIGNED OFF.** Catch, set down, raise shovel, comic flattening, part eject.
**Crest — FOREMAN'S KABUTO:** split helmet becomes cab visor; either pose can shield a
single directional debris strike after deliberate brace; slowing and rear exposure.
**Relic — KENTŌ BUCKET:** bucket/shovel can place one pre-selected lightweight prop in
a legal spot as cover; costs payload, expires and can never block all open routes.
**Discipline — LEVEL LINE:** vehicle gauge/robot hip level keeps one charge from a clean
slope landing; expend to stabilize a follow-up shove; no passive speed, charge expires.
**Animation/audio:** articulate bucket and pistons throughout scoop/vault, shock suspension,
wide planted walk, alternating spade hand, heavy crouch, shovel draw, cracked-joint limp,
water paddle, wall pulls, overhead vault, part-loss-aware finish. Hydraulic whine, metal scrape,
original stamp ring; straw-yellow impact hatching. Avoid forearm/bucket clipping.
**AI:** prioritizes open lanes and loose props, not real buildings; chooses short-range
shoves, abandons blocked paths, saves vault for recovery and never dumps cover on spawns.
**Story:** "I just want a road that lasts." Till grants a perfect road that extends forever,
and Earthmover must keep grading the next stretch. Comic outro: one sign, one endless horizon.

## 2. RAILREAPER — Articulated road-train / rail ronin

**Visual reference:** [RAILREAPER reference sheet](images/roster-22/railreaper-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Momentum fencing. Designed for ordinary roads as a fictional rail-less armored
road-train, not a train that requires real rails. Compact powered nose module and two
short articulated units; total length bounded to fit normal roads. Crimson pinstripe,
dark steel, pale ivory nose, split fin kabuto and elongated sode plates.
Robot: nose becomes chest, couplers become hip yoke and staff joint; second/third modules
fold into arms and legs, wheel bogies become foot rollers, top panels become layered skirt.
No cars detach as extra autonomous fighters. Rail scenery optional, no train schedule needed.
**Personality:** Obsessive punctuality, clicks a pocket chronometer before attacking.
Rivals: Machwraith, Skidrift, Blacktop. Weakness: momentum loss, limited lateral recovery,
longer collider needs swept hinge clearance. Mobility: guided ground grind on valid arena
rails or authored edges, 12 turbo, up to 1.4 s; ordinary ground dash fallback.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Signal Burst: stock paired nose projectors | 4 total, 25 m stock |
| V2 | Coupler Lash: short trailing articulated swing while moving | 13, 5 m, 7 s cooldown |
| V3 | Express Run: steerable momentum thrust, lateral evade possible | 17 impact at speed; soft cap, wall ends |
| V4 | Bogie Skip: wheel-assisted jump over short gap | 0, 12 turbo |
| V5 | Switchback: pivot using articulated rear section while drifting | 8 max side hit, 5 s |
| R1 | Point Change: short staff snap | 7, 3 m |
| R2 | Crossing Guard: long horizontal staff strike | 14, 5 m, slow |
| R3 | Three Stops: 3 sequential thrusts | 18 total; hit IDs per beat |
| R4 | Platform Rush: forward wheel-assisted staff jab | 13, no wall clipping |
| R5 | Last Car Down: descending staff butt slam | 15, on landing |

**Supers:** Car — **NONSTOP SERVICE**, a 1.2 s express lunge, 36 maximum and visible
turn radius. Robot — **RED SIGNAL**, staff parries one eligible attack only during a
short window then follows up for up to 32; missed parry leaves recovery.
**Ultimates:** Car — **END OF THE LINE**, marked curved route, coupled units sweep only
their actual colliders. Robot — **MIDNIGHT EXPRESS**, traveling staff sequence with
three telegraphed strikes capped per target, dodge laterally.
**Execution: TICKET CANCELLED.** Staff pin, nose plate slides, coupler folds, launch, eject.
**Crest — SIGNAL MON:** nose signal/crest displays charged counter; timed stop converts
one high-speed approach into brief directional guard, drains stored momentum.
**Relic — SWITCHSTAFF:** segmented coupler on road / staff in hand; set one short
directional rebound anchor on valid surface, breaks if hit, time-limited.
**Discipline — TIMETABLE:** real wheel/skate revolutions build one precision token after
uninterrupted travel; spend on controlled turn/staff reposition, lost on impact.
**Animation/audio:** articulated hinge steer and swept collision, bogie skip, braking lean,
staff finger/hand placement, runner-like gait, long-step lunge, leg rollers, wall clearance,
water flail, broken-coupler restricted turns, transformation folds on sequential hinge axes.
Original signal bell, clacking metal, red dashed line / motion streak FX.
**AI:** plans wide routes, brakes before sharp corners, refuses narrow gaps, enters combat
with momentum, abandons rail route if missing/sinking; no omniscient path shortcuts.
**Story:** "I want to arrive exactly on time." Till offers a train forever on schedule,
but the destination clock never advances. Outro: every station says NOW.

## 3. FROSTBITE — Snowcat / glacial samurai

**Visual reference:** [FROSTBITE reference sheet](images/roster-22/frostbite-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Deliberate surface control, terrain mobility, resource-limited slowing; not
a passive ice aura. Teal-white layered insulated plates, icicle-shaped segmented crest,
wide tracked snow groomer with sculpted blade and two turbine vents. Robot: tracks split
to shin/shoulder guards, blade becomes short naginata, cabin windows become face shield,
rear grooming frame becomes articulated mantle. All ice is supernatural comic fiction.
**Personality:** Deadpan and meticulous; keeps an imaginary temperature log.
Rivals: Grease Trap, Backdraft, Undertow. Weakness: weaker dry-ground turn and slow
resource refill, heating effects clear ice. Mobility: track crampon climb on grippable
surfaces, 14 turbo per 1 s assist, normal fallback on smooth walls.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Rime Bolts: short stock cryo-colored projectiles | 4/trigger, 20 m; visual chill not passive stun |
| V2 | Glaze Strip: creates one short visible slippery patch | 0, 6 s duration, 9 s recharge; affects self |
| V3 | Snowplow Sprint: broad tracked push | 13, 0.7 s directional commit |
| V4 | Ridge Climb: raised blade hop onto low legal surface | 0, 14 turbo |
| V5 | Cold Snap: controlled drift sprays edge ice after turn | 5, 6 s cooldown; no stack |
| R1 | Hail Cut: swift naginata slice | 7, 3.2 m |
| R2 | Glacier Cleave: weighted two-hand swing | 15, 4 m |
| R3 | Whiteout Step: two cuts and a visible chilled mark | 18 total; slow capped 15% for 1 s |
| R4 | Crampon Chase: low dash with track-assisted jab | 12, ends at obstacle |
| R5 | Frozen Crest: descending blade splash | 14, on landing only |

**Supers:** Car — **WINTER WARNING**, marked short ice strip then 28-damage plow pass;
robot — **ZERO POINT**, short-range arc of ice shards and thrust, 32 total.
**Ultimates:** Car — **PERMAFROST RUN**, a marked series of bounded temporary patches
with single per-target chill; Robot — **AVALANCHE KATA**, descending naginata pulses
with visible safe lanes. Existing cap; no frozen helpless chain.
**Execution: COLD STORAGE.** Catch, freeze stylized plates, raise blade, crack shell, eject.
**Crest — RIME MENPO:** insulated visor/cab diffuser converts one timed heat event to
steam cover; it does not negate damage; resource consumed and visible.
**Relic — GLACIER EDGE:** groomer blade/naginata briefly scrapes one slippery hazard
clean, including own; requires committed sweep.
**Discipline — CRAMPON VOW:** track teeth/heel lugs can anchor on ice or slope momentarily
against forced motion; cannot move while anchored, breaks on heavy hit.
**Animation/audio:** track wrap deformation, blade tilt, snow spray, ventilator flutter,
deliberate poles, tight turns, staff flick, frost breathing, slope climb and shiver hit.
Original crunchy ice, squealing track sound; cold mist and crosshatched crystals.
**AI:** deploy strip only when escape exists; heat opponents prompt reposition; prefers
cold zones in Timberfall but operates in every map; never loops movement denial.
**Story:** "I want things to stay exactly as they are." Till freezes a moment forever,
including Frostbite's own next step. Outro: one flake suspended in a comic frame.

## 4. BACKDRAFT — Armored fire engine / steam guardian

**Visual reference:** [BACKDRAFT reference sheet](images/roster-22/backdraft-reference.png). Use the sheet alongside the mechanical design below.
**Role:** Midrange pressure and hazard response; industrial rescue fantasy, not a real
firefighter simulator. Crimson-orange and chalk white, silver tool panels, high cab.
Robot: tank shell becomes ribbed torso, hose reels become forearm coils, cab becomes
helmet/chest, ladder segments become paired tonfa and back rails, wheel assemblies become legs.
Uses fictional pressure effects only. Weakness: reservoir depletion and awkward turning.
Mobility: water-jet hop, 15 turbo and 20 pressure; cannot hover indefinitely.
**Personality:** Loud, self-styled protector who complains about everyone else's mess.
Rivals: Grease Trap, Frostbite, Earthmover. Resource 100 pressure recovers 12/s after
1.5 s without spending; no water-map advantage to recharge rate.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Hose Needle: stock short pressure bursts | 4/trigger, 18 m, 5 pressure |
| V2 | Foam Line: removable brief low-friction fictional hazard | 0, 20 pressure, 7 s cooldown |
| V3 | Alarm Charge: heavy bumper shove with siren tell | 14, 0.8 s, normal turbo |
| V4 | Jet Lift: pressure-assisted hop | 0, 20 pressure + 15 turbo |
| V5 | Sweeper Turn: directional hose burst during drift | 7, 15 pressure, 5 s |
| R1 | Coupling Jab: tonfa thrust | 7, 3 m |
| R2 | Ladder Hammer: doubled ladder downward hit | 16, 4 m |
| R3 | Pressure Check: two tonfa blows and knockback jet | 18 total, 15 pressure |
| R4 | Rescue Slide: slide to shove opponent away | 12, normal collision |
| R5 | Steam Landing: visible downward impact jet | 14, 20 pressure, only on real landing |

**Supers:** Car — **FLASH FLOOD**, brief directional fan and ram, max 34, 25 pressure;
robot — **FIVE-ALARM KATA**, tonfa combo then steam push, max 35, 25 pressure.
**Ultimates:** Car — **SIREN WALL**, marked sweeping foam/pressure lane; robot —
**PRESSURE RELEASE**, stance and three aimed jet arcs, protected safe directions.
Spend 30 pressure if available; if not, retain Rage and show unavailable (no hidden refund).
**Execution: ALL CLEAR.** Tonfa trap, reel locks, valve turns, comic steam pulse, eject.
**Crest — RESCUE VISOR:** cab visor/mask can spend 10 pressure to clear one obstructing
cloud around self, does not suppress opponent's whole ability; cooldown 8 s.
**Relic — TWIN LADDERS:** vehicle ladder/robot paired tonfa lock to form a short temporary
climb foothold on valid surface, lasts 5 s, usable by rivals, no blocking spawn.
**Discipline — SAFETY VALVE:** reel/torso pressure valve sacrifices 20 pressure to stop
one minor knockback follow-through after a well-timed brace; not immunity or grab break.
**Animation/audio:** rolling hose drum, folding ladder, tank bob, spray recoil, two-tonfa
stance, shoulder check, valve crank, steam hop, normal crawl/climb and broken hose poses.
Original mechanical alarm (non-realistic emergency tone), hiss and percussive steam FX.
**AI:** monitors pressure, cycles hose/jets and dodge, fights at intermediate range,
clears hazards only when beneficial and keeps turbo/pressure reserve for escape.
**Story:** "I want to put out every fire." Till grants it, including every spark of joy.
Outro: a spotless cold city and one silent engine that cannot warm itself.
