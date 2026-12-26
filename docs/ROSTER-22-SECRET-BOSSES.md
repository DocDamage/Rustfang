# RUSTFANG — Roster 22: Two Secret Bosses and Playable Unlocks

These are two optional bosses, not replacements for Mister Till or the previously
planned six expansion fighters. Both become balanced playable fighters after defeat.
Use [master specification](ROSTER-22-IMPLEMENTATION-PLAN.md) for baseline stats,
controls, caps, rig integration, save migration and tests. All values are proposed.

## 1. IRON TITHE — The creditor / armored bullion transporter

**Visual reference:** [IRON TITHE reference sheet](images/roster-22/iron-tithe-reference.png). Use the sheet alongside the mechanical design below.

**Encounter title:** The Collector of Unpaid Wishes.
Role: armored rhythm, debt tokens and directional shield geometry. Original occult
samurai composed of hammered brass armor, black vault plates, embossed invented
coin crest, pale paper talisman strips and a wide split helmet. No real bank branding.
Vehicle form: six-wheel futuristic low armored bullion carrier with a circular vault
nose, three body shutter panels and heavy rear doors. Robot: three shutters fold
into shoulder/arm shields, vault nose becomes chest, lock ring becomes crescent crest,
wheel pods fold to feet/hips, real rear doors split into a two-handed cleaver and buckler.
Encounter uses the same geometry identity families with extra visible oversized plates;
playable version uses standard scale and has normal hitbox/garage fitting.
Personality: unnervingly polite accountant; announces every exchange like a receipt.
Rivals: Gallows (debt), Pallbearer (mortality), Grease Trap (never-ending demand).
Weakness: committed directional guard, slow turn, exposed flank; no passive damage immunity.

### Balanced playable kit
Resource: 3 visible credit tokens. Gain one only by successfully defending an eligible
direct attack with a brief timed guard (one per 3 s); no farming a prop or allied hit.
Spend a token on special techniques. Empty token uses ordinary shared movement.
Mobility: rolling vault-door step using 15 turbo, one token for brief steer correction.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Coin Rattle: stock paired energy pistols | 4/trigger, 20 m |
| V2 | Due Notice: spend token to launch short visible slow disk | 12, 18 m, 6 s cooldown |
| V3 | Collection Run: frontal plate shove | 15, 0.8 s limited turn |
| V4 | Vault Hop: armored suspension leap | 0, 15 turbo |
| V5 | Change of Account: rotate side shutter during slow pivot | 6 contact, 1 token, 5 s |
| R1 | Copper Cut: cleaver jab | 7, 3 m |
| R2 | Vault Verdict: weighted two-hand cleaver | 16, 3.8 m |
| R3 | Paid in Full: shield tap, blade hit, token-finisher shove | 19 total; no token still base combo |
| R4 | Repossession Step: short shield advance | 12, collision ends |
| R5 | Coinfall: downward cleaver | 14, real landing |

**Supers:** Car — **COLLECTION NOTICE**, 1 s marked frontal charge/sweep, max 35.
Robot — **SUM DUE**, two alternating shield/cleaver impacts, max 34. Shared recharge,
no infinite credit gain.
**Ultimates:** Car — **FINAL AUDIT**, marked moving shield-lane sweep plus two visible
disk strikes; robot — **COMPOUND INTEREST**, three distinctly telegraphed arcs. Existing
ultimate caps; never accrue extra damage from token inventory.
**Execution: ACCOUNT CLOSED.** Shield catch, receipt prints in ink, cleaver raises,
comic vault-door smash, eject. Five-beat and ordinary eligibility.
**Crest — COPPER SEAL:** vault lock ring/helmet crest shows one guard window; timed
defense earns token only at allowed cadence; mistiming opens front and spends turbo.
**Relic — DEBT BLADE:** rear door/cleaver converts one token into delayed cross-cut
or lateral bumper slice; clearly winding, dodgeable and cooldown 6 s.
**Discipline — BALANCE SHEET:** armor shutter/shoulder plate can spend one token to
change guard facing while stationary; no extra guard duration, exposed flanks persist.
**Animation/audio:** heavy vault-door clack, rotating lock ring, sequential shutters,
braced chest, blade draw, limited moves when plate missing, huge knee lifts, readable
token reel, water kick, standard climb leap and recovery. Copper comic receipts, ink
circles, original coin chimes and metal percussion. No actual currency artwork.
**AI:** deliberate guard reads, avoids token farming, punishes whiffs, low mobility;
repositions flank and preserves escape turbo.

### Discovery and encounter (first secret)
Unlock access after one completed normal story ending and three full match wins.
Prefer three distinct full-match arenas if at least three are available; otherwise three
different opponent lineups on available arenas qualify. Do not count practice or retries. Once eligible, a
secret ticket appears in the garage as a fictional stamped receipt. Controller-selectable
in challenge board with clear criteria; no random one-time or real-world time gate.
Arena: **The Unpaid Vault**, original 260 m sealed circular vault-floor district,
three shutter lanes, six safe approaches, piles of fictional loose machinery.
Use arena builder fallback; when Gilded Apocalypse ships, the entrance is a fictional
annex, not a real bank or building interior. No civilian or real facility targeting.
Entry: restore fighter to stock or current validated build, full armor + Last Gasp.
One retry checkpoint per phase; use separate encounter actor and state, no score/life
farm in normal matches. Initial encounter armor 900, phases thresholds 65% and 30%.
Boss damage starts scaled to 15–24 per ordinary hit, never insta-kills healthy player.
Armor states are visible and directional; at least one vulnerability available every cycle.
Phase 1 **OPEN ACCOUNT:** advancing shell/three shield spokes. Dodge telegraphed
sweep (0.7 s warning), hit exposed flank during 2.2 s recovery. Break plates only
using standard damage events. Cycle pressure every 6 s. Failing to damage doesn't lock it.
Phase 2 **INTEREST DUE:** independent fictional vault shutters shift lanes. Camera
and floor decals show safe paths for at least 1.1 s. Boss exposes chest after each
two-sweep sequence for 2.4 s. At most two temporary props block lanes at once; route tester
must confirm at least two viable approaches. No new invulnerable actor.
Phase 3 **CLOSE THE BOOKS:** vault doors fold into paired blades. Three staged arcs
with visible facing, 0.8 s warning; third has 2.8 s recovery. Arena stays navigable.
No healing, no random unavoidable damage and no last-moment full HP refill.
Defeat: original comic panel: receipt folds into ticket and falls through the floor.
Persist iron-tithe unlock exactly once only after success. Garage shows stock balanced
version with all three identity parts; boss plates, arena shifts and 900 HP not carried over.
Secret story wish: "I want every debt paid." Till grants it, including the debt of
Iron Tithe's existence. Ending: nobody owes him anything, and nobody remembers him.

## 2. PRISMWRIT — The machine that edits the fight

**Visual reference:** [PRISMWRIT reference sheet](images/roster-22/prismwrit-reference.png). Use the sheet alongside the mechanical design below.

**Encounter title:** The Error in the Ticket.
Role: reactive timing and visible position echoes, not teleportation/time-stop.
Original prismatic masked samurai with broken polygon crest, three gimballed rings,
split lavender/black plating and asymmetric crescent blades; vehicle is a fast fictional
single-wheel gyroscopic interceptor with two visible stabilizer skids.
Robot: outer wheel splits into hip/shoulder rings, inner wheel arches become arm guards,
stabilizer skids form legs and crescent blades, central cockpit forms torso and helmet;
all hinges visibly rotate and lock. No copying existing robot/franchise designs.
Encounter body is slightly larger with three floating effect-only echo rings; echoes
never count as other playable characters and cannot target or damage independently.
Personality: dry, glitchy formal speech, corrects its own sentences.
Rivals: Skidrift, Lowblow, Railreaper. Weakness: light armor, predictable echo path,
limited correction charges, whiffs leave high recovery.

Resource: buffer 2 echo tokens, refill one after 7 s of ordinary movement without
spending; never refill from echo movement; reset on respawn. Record last 0.8 s of actual
position and form as 48 fixed ticks, purely bounded. Echo is visible and non-damaging.
Mobility: ring-assisted direction correction, costs 15 turbo and token if used; move along
normal swept body path, no rewind of HP, cooldowns, position, damage or score.

| Slot | Technique & behavior | Damage / constraints |
|---|---|---|
| V1 | Fracture Burst: stock paired short projectors | 4/trigger, 22 m |
| V2 | Lens Needle: marked short delayed disk shot from actual location | 11, 18 m, 1 token, 6 s |
| V3 | Gimbal Burst: fast straight boost then curved recovery | 13, 0.55 s bounded turn |
| V4 | Ring Hop: short gyro-assisted jump | 0, 15 turbo |
| V5 | Echo Drift: visible past-path afterimage during turn | 0, 1 token, 6 s, real body stays physical |
| R1 | Facet Cut: quick crescent slash | 7, 3 m |
| R2 | Broken Angle: two-part heavier crosscut | 14, 3.6 m |
| R3 | Redaction: feint echo then real two-hit combo | 18 total; echo no hit |
| R4 | Refract Step: short dash cut | 12, stop at wall |
| R5 | Shardfall: descending crescent strike | 14, real landing |

**Supers:** Car — **MISSING FRAME**, one angled physical rush with visible ghost path
max 32; robot — **ERRATA**, feint, pause, two physical slashes max 34.
**Ultimates:** Car — **REVISION ZERO**, three marked real driving lanes with non-damaging
echo from previous lanes; robot — **FINAL DRAFT**, directional crescent kata and one
delayed real blade strike. Existing cap, 0.5 s tell, no time freeze, no afterimage damage.
**Execution: DELETE ENTRY.** Blade pin, rings split, echo fades, real final crescent
impact, eject as scattered ink pixels/parts. Reduced gore uses confetti.
**Crest — FRACTURED MON:** wheel nose/helmet ring displays one legal correction vector
for a real dodge; spend token and turbo; no pass-through or passive evasion.
**Relic — PALIMPSEST BLADES:** stabilizers/crescents draw a one-action non-colliding
old-pose decoy before real cut; single token, no AI knowledge of actual player input.
**Discipline — PROOFREADER:** gimbal sensor/torso band reads real ground clearance
after a clean flip, can spend token for smaller landing drift once; hit breaks charge.
**Animation/audio:** precise gimbal spin, physical ring split, stabilizer placement,
lean, brisk single-step robot stance, angular blade flourish, wall and swim fallbacks,
gimbal wobble after damage, non-damaging comic echo on real past path.
Original digital stutter and crystalline chime, lavender dotted echoes with distinct
opacity; accessibility disables rapid flashes and uses stable silhouettes.
**AI:** feints only if token and room; does not know hidden inputs; recognizes real
waypoints, never confuses own decoys, prioritizes health and keeps escape route.

### Discovery and encounter (second secret)
Access after defeating Iron Tithe and completing any two DIFFERENT normal fighter
story endings. A second ticket appears beside the first; clear board hint and unlock
criteria; no need to grind all 20. Secret progress is persistent offline.
Arena: **The Margin**, fictional 240 m black ink geometry workshop, tilting ring-like
scenery and three visible rehearsal lanes. Optional fictional annex of Timberfall
or Meltdown; no dependency on new city streaming. Stable floor at all times.
Entry: restore armor + Last Gasp; checkpoints; independent encounter state.
Initial encounter armor 780, phases at 70% and 35%. Boss's regular hit damage 12–22.

Phase 1 **FIRST DRAFT:** boss visibly previews a short dash lane for 0.8 s then sweeps it.
After dash, stationary 2 s recovery; echoes always lighter outline, no collision.
At most two ghost visual paths per cycle and a visible mark on real fighter.
Player learns to track physical ring; no damage from an invisible source.
Phase 2 **REVISION:** original platform floor displays three colored/shape-coded route
strips (solid, dashed, dotted). One live lane per wave; reveal actual lane 1 s in advance.
Two physical attacks then 2.5 s vulnerability. Every 7 s clear all previous ribbons.
Floor markings are effects, not changing gravity/collision invisibly; accessible audio cues.
Phase 3 **FINAL COPY:** combine dash and marked blade sweep, but boss loses echo tokens
and slows after every third attack (3 s recovery). No actual time reversal, no health
reset. Telegraphed attack intervals >=1.3 s; defensive answers remain even at low armor.
Defeat: cracked ring unfolds a blank ticket; Till quietly reads a name that was never
registered. Persist prismwrit unlock once. Garage playable version does not inherit
phase hazards, boss armor or multiple live lanes.
Secret story wish: "I want to change what has already happened." Till grants an endless
draft; every attempt to edit one mistake produces another. Outro: an empty page with
a tiny, honest signature in the corner.

## 3. Encounter architecture and validation
Use existing normalized hit/physics events, separate encounter controller and explicit
state: phase index, clock, pattern index, live actor IDs, cooldowns, checkpoint,
rewardCommitted and cleaned. Proposed src/story/encounters/<id>.js and distinct
phase modules below 300 lines. No duplicate core combat; event listeners unsubscribe.
Transitions use threshold crossings once; finish current safe pattern, enter next phase,
do not restart on repeated hit. A deterministic phase failsafe aborts invalid effect
after 6 s and enters vulnerability; never auto-kills player. Boss must remain reachable
with every regular fighter's standard driving, jump and attack; no mandatory special part.
Checkpoint records phase and armor threshold; restores player armor and Last Gasp,
clears old effects/projectiles/decoys, resets pattern/clock at phase start. No farming
rewards or normal arena stats; a defeated encounter with persisted reward cannot
grant again. Player may voluntarily leave and retry later. Normal playable boss
uses normal finishers/clashes/grab eligibility, four lives, shared armor cap.
Test boss defeat by all 20 regulars (and unlocked bosses), each stage from checkpoint,
all warning cues, no unreachable vulnerability, no orphan hazards after scene exit,
no boss-only state in normal matchmaking, offline unlock persistence, corrupted saves,
replay, locked UI/controller, restart, achievement once, optional world tour fallback.


## Stage implementation status

See [implemented stage assets and verification](STAGES-IMPLEMENTATION.md).
The authored combat districts and boss arenas are available in the arena selector;
Elm City is a separate real-coordinate geographic master, not yet a full combat map.
