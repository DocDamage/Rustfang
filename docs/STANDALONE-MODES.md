# Rustfang standalone gameplay modes

Open **Game Modes** in the existing ticket booth or the pause menu. The normal
Quick Match, Practice, Story, Endless, venue rules, garage, radio, and controller
systems remain available. Choose a fighter, arena and difficulty before starting.

## Playlists
- Motor Mayhem: Derby, Death Race, Convoy, Most Wanted, Drift, Rally, Motorball,
  and Stunt Carnage.
- Machine Warfare: Steel Cage, Rumble, Horde, Titan Hunt, Vertical Warfare, Core
  Capture, Ring Out, and Demolition.
- Hybrid: original Classic and fourteen variants (roulette, limited flips,
  overclock, asymmetric teams, salvage, territory, champion, attrition, tag,
  Boss Rush, shrinking ring, extraction and faction rules).
- World: nine presets, including free driving, robot roam, chaos, Patrol,
  Patrol Dispatch, Conquest, Survival, Sandbox and City Championship.
- Sports: basketball, football and baseball, three on three. See [the sports guide](SPORTS.md).

The standalone director controls objectives rather than competing with venue
rules. Locked forms, team protection, pickups, hazards, destruction and repairs
are routed through the same simulation as Quick Match.

## Content
- **Boss Rush / Titan:** six eligible roster chassis, up to six successive encounters
  in Boss Rush. Bosses have three health-dependent combat phases, armored
  lives, warning markers, line or area attacks with standard evade/shield
  interactions and recovery windows. Original transforming chassis have distinct boss armor variants.
  Story boss encounters remain independent.
- **Races:** Foundry Loop, Quarry Run and Slag Switchback use native terrain,
  barriers, hills, ramps and boost strips. Ordered checkpoints, race grids,
  lap tracking and checkpoint respawn. Death Race and Rally default to the
  first two tracks; choose the third in the Race circuit selector.
- **Patrol:** survey the marked location, eliminate raiders, recover cargo,
  hold a block, and return to dispatch. The active objective is visible in
  the world and HUD. The chain uses the selected world's reachable points.
- **Sandbox:** begins with just the player. Spawn up to five distinct fighters,
  remove the last fighter, choose passive/hostile AI, restore the player, place
  up to 24 physical props, clear them or enter the existing arena editor.
- **Vertical Warfare:** the Vertical Foundry layout includes climbable elevated
  platforms, launch pads and ramps. Standing high scores points.
- **Evolution:** collect caches to install actual garage parts within the
  current match and regain resources. Motorball has collision against solid
  geometry, not just a distance-based out-of-bounds reset.

## Boss alternates and dispatch shifts

Open Game Modes → Boss variants & encounters (also accessible from Scrapbook).
Select a Titan opponent, or challenge the complete Boss Rush (six encounters,
five if the selected player is itself a boss counterpart). All six alternates
use their original chassis joints and collision, but have distinctive native
armor proportions, trim, crests and palettes. They are cosmetic on the
player; the enemy boss rules retain their armored phases and specials.
A credited defeat unlocks that alternate, or earn it through these events:

| Alternate | Alternate unlock route |
| --- | --- |
| Siege Commander / Warbringer | Win Titan Hunt |
| Bone Crusher / Tombhaul | Win Demolition Derby or Ring Out |
| Burrow King / Graveworm | Complete five Patrol Dispatch contracts |
| The Collector / Iron-Tithe | Win Boss Rush |
| Prismatic Warden / Prismwrit | Win Death Race or Wreck Rally |
| The Excavator / Earthmover | Win Demolition Challenge |

Choose an unlocked row to toggle between the alternate and original chassis.
The choice and award are stored in the driver's scrapbook and survive reloads.
Boss introductions, phase changes and defeats use live tracking cameras,
comic-style captions and existing wreck effects; Jump skips the current shot,
while reduced-motion settings retain captions but disable camera movement.

Patrol Dispatch is a new endless world mode. Eight contract templates combine
survey, scan, intercept, secure, recover and extract stages. Each dispatch chooses
reachable road locations around the player, a deadline and a bounded tier.
Completing a contract repairs the player and restores one life; missing a deadline
issues a new contract. Completed contracts count toward the alternate unlock even
if the shift is abandoned later. Bank a completed shift from the pause menu to
finish with a result; losing all lives ends the shift. The original academy patrol
and championship remain finite.

## Complete cast alternates

In addition to the six boss variants, every other playable chassis has a
unique alternate with modified armor geometry, original-style accents and
preserved transformation rigs. Open **Game Modes → Cast alternates** or the
Scrapbook, then choose one of the three roster groups. Choose an unlocked
alternate to equip it, and choose it again to restore the original.

The alternate unlocks after winning its listed event **with that chassis**,
or after three victories with that chassis in competitive matches. Existing
profile victory totals count toward mastery. Mister Till must still be earned
by completing the story before its alternate can be unlocked.

| Chassis | Alternate | Event victory |
| --- | --- | --- |
| Hellblock | Ash Marauder | Demolition Derby |
| Sawtooth | Reef Ripper | Wreck Rally |
| Pallbearer | Black Requiem | War of Attrition |
| Gallows | Chain Marshal | Convoy Assault |
| Guttermaw | Sludge Baron | Salvage Extraction |
| Grease Trap | Inferno Chef | Stunt Carnage |
| Skidrift | Redline Phantom | Drift Wars |
| Skyreaver | Storm Kestrel | Vertical Warfare |
| Blacktop | Midnight Ronin | Death Race |
| Machwraith | Neon Revenant | Overclock |
| Railreaper | Iron Express | Most Wanted |
| Frostbite | Whiteout | Survival World |
| Backdraft | Crimson Rescue | Patrol |
| Skyhook | Atlas Rig | Territory Conquest |
| Undertow | Abyss Corsair | Motorball |
| Lowblow | Velvet Viper | Steel Cage |
| Mister Till | Gilded House | Robot Royal Rumble |

All 23 alternates are cosmetic: no alternate changes the base chassis'
armor points, mass, speed, hitboxes, mechanics, or progression. Only the
original six bosses are eligible as Titan encounter opponents. The extra
alternates are roster rewards, not new bosses. The alternate menus use
short roster pages for controller navigation. Garage paint remains supported.

Run `node tools/test-cast-variants.mjs` to verify every variant's rig,
geometry, event and mastery awards, profile migration and equip/restore.
The WebGL test `tools/test-cast-variants-browser.cjs` supports the same
browser environment as the mode matrix, with optional comma-separated
CAST_MODELS and optional CAST_CAPTURE screenshot directory. Use
CAST_RENDER_ONLY=1 to seed existing mastery wins, exercise the equip/restore
menu handlers and render both forms without replaying the unlock events.
Run in small batches on software WebGL to avoid excess memory use.
The verified run rendered all 17 new alternates in both forms, equipped and
restored each original, and checked the live title menu using mouse clicks
(CAST_CHECK_MENU=1). The event/mastery tests used scripted match victories;
full-size map graphics and physical controller testing remain separate.

## Championships and custom matches
Four championships track event positions (10/6/4/3/2/1 points), rival scores,
persistent bests and titles. A 70% threshold awards an unowned existing garage
part; the results screen offers the next event. Custom matches retain objective,
form, arena choices, participants, lives, time, goal, difficulty, teams, pickups,
supers, repair, hazards, destruction, and parked buses.

## Scope and limitations
This expansion uses the game's existing art, rigs and native objects. The
six bosses use modified native transforming chassis rather than entirely new
rigs. Encounter cinematics are live camera shots and title cards, not rendered
movies. Patrol remains a fixed five-stage academy chain; Patrol Dispatch adds
unlimited generated contracts. Territory is match-scoped. Sandbox uses native props and an existing arena
editor, not a full world-building editor. Championship rivals use the actual
participants of each event, not a fixed simulated season roster. Tag remains
single-player control transfer; hardware validation is separate.

## Verification
Run:
```sh
node tools/test-modes.mjs
node tools/test-mode-expansion.mjs
node tools/test-boss-patrol.mjs
node tools/test-fight.mjs
node tools/test-arena.mjs
node tools/test-brawl.mjs
node tools/test-combos.mjs
node tools/test-controller.mjs
node tools/test-controller-expansion.mjs
node tools/test-story.mjs
node tools/test-arena-modes.mjs
```
The mode suite starts every preset and checks real simulation commands; the
expansion suite checks all six eligible boss waves, the mission chain, authored
checkpoint order and continuous AI laps on the three tracks, prop collision
placement/removal and sandbox respawn. These are scripted tests rather than
manual human playthroughs.

The Playwright matrix (tools/test-modes-browser.cjs) boots the actual WebGL
game, navigates through its ticket booth and renders each mode after the
countdown. Use GAME_URL, CHROMIUM_PATH, and optionally THREE_DIR to point
to a local Chromium and local Three.js distribution. The test runs with the explicit small-arena hook: it skips unused large map
preloads, sound downloads and GPU prewarming, and uses low graphics on
software WebGL. The model loading, AI, physics, draw and UI are the same
code as normal play. All 40 presets plus custom match rendered successfully
in the final run, which also verified boss telegraphs and the next chassis,
live sandbox spawn/removal, and a race results screen. The simulation
suite additionally resolves the mode objectives and exercises all nine
world presets in Meltdown City. Physical controller and full-size Elm City
render verification remain separate.

The follow-up boss/patrol suite covers 150 generated contract plans, eight
consecutive dispatch completions, deadlines, banking, all six alternate
models and their three cinematic states, every alternate event award, and
persistent alternate selection. Set BOSS_MODELS to comma-separated chassis IDs
for actual WebGL boss model tests. All six boss models rendered in car and
robot form and awarded their alternates on victory. A separate WebGL run
verified Titan, Boss Rush, finite Patrol and six consecutive Patrol Dispatch
contracts, including the persistent patrol award.
