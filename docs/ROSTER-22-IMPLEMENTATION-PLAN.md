# RUSTFANG — Roster 22: Full Implementation Plan

Design specification, 2026-12-25. Target: DocDamage/Rustfang main.
Documentation only; no fighters are implemented by this commit.

## 1. Scope, counts and dependencies
Preserve six implemented originals and six previously designed expansion fighters.
Add eight regular fighters and two optional secret bosses with balanced playable unlocks.
Standard roster = 20 regular + 2 secret = 22. Stage 8's already-planned Mister Till
final boss and ticket-booth joke fighter remain intact as a separate legacy bonus;
when that joke unlock is implemented there will be 23 selectable identities.
Do not count encounter-only boss variants as selectable fighters.

| IDs | Status on audited main |
|---|---|
| hellblock, sawtooth, pallbearer, gallows, guttermaw, greasetrap | Implemented |
| tombhaul, skidrift, skyreaver, warbringer, blacktop, machwraith | Previously designed, not registered yet |
| earthmover, railreaper, frostbite, backdraft | New regular; [designs A](ROSTER-22-FIGHTERS-A.md) |
| skyhook, undertow, lowblow, graveworm | New regular; [designs B](ROSTER-22-FIGHTERS-B.md) |
| iron-tithe, prismwrit | Hidden bosses and playable unlocks; [bosses](ROSTER-22-SECRET-BOSSES.md) |

### Visual reference sheets

All ten original 1536 × 1024 PNG concept sheets live in [images/roster-22](images/roster-22/).
They show both forms, orthographic/multiple views, signature component details, palette,
and a three-stage transformation concept. They are art direction, not verified CAD or
rig blueprints: reconcile wheel counts, hinge clearance and parts across views using the
character dossier as the authoritative mechanical contract.

| Fighter | Reference |
|---|---|
| EARTHMOVER | [EARTHMOVER reference sheet](images/roster-22/earthmover-reference.png) |
| RAILREAPER | [RAILREAPER reference sheet](images/roster-22/railreaper-reference.png) |
| FROSTBITE | [FROSTBITE reference sheet](images/roster-22/frostbite-reference.png) |
| BACKDRAFT | [BACKDRAFT reference sheet](images/roster-22/backdraft-reference.png) |
| SKYHOOK | [SKYHOOK reference sheet](images/roster-22/skyhook-reference.png) |
| UNDERTOW | [UNDERTOW reference sheet](images/roster-22/undertow-reference.png) |
| LOWBLOW | [LOWBLOW reference sheet](images/roster-22/lowblow-reference.png) |
| GRAVEWORM | [GRAVEWORM reference sheet](images/roster-22/graveworm-reference.png) |
| IRON TITHE (secret boss) | [IRON TITHE reference sheet](images/roster-22/iron-tithe-reference.png) |
| PRISMWRIT (secret boss) | [PRISMWRIT reference sheet](images/roster-22/prismwrit-reference.png) |

Extend [expansion spec](EXPANSION-DEVELOPMENT-SPEC.md), [robo-samurai identity](ROBO-SAMURAI-SIGNATURE-PARTS.md),
[Stage 8](STAGE-8.md), and [world tour](Rustfang_World_Tour_Level_Design.md).
Retain the existing characters, story, arenas and modes. Working names require
ordinary pre-release trademark clearance; no recognizable franchise assets or vehicle branding.

## 2. Hard rules and inventory
- Native ES modules, pinned Three.js, WebGL2; no bundler/new paid dependency.
- Fixed 60 Hz simulation; rendering/audio/UI never own gameplay; seeded randomness.
- Every project file under 300 lines; no stubs, TODOs, fake implementations or minification.
- One physical model, two poses; no model swap, fade, scaling from zero or vanishing parts.
- One owner-locked Crest, Relic and Discipline per fighter: 22 x 3 = 66 exclusive
  items (30 new, 36 already specified). Keep 24 shared garage parts = 90 items.
  Legacy Till joke is outside the signature-item count, not silently rebased.
- New fighters each have five vehicle techniques and five robot moves, two supers,
  two ultimates, one execution, signature traversal, unique audio/animation,
  three exclusive parts, personality, rivalries, original intro and ending.
- Ten new fighters add 100 techniques, 20 supers, 20 ultimates, 10 executions, 30 parts.
- Preserve four-life free-for-all, six active fighters, 10–20 minute match target, free
  transformation, damage/part loss, recovery, grabs, shared weapons, gore settings.
- Standard matches do not require secrets. Boss encounters are optional solo challenges.
  Do not introduce 22 active combatants by accident.

## 3. Verified integration surfaces

| Existing path | Required extension |
|---|---|
| src/config/fighters.js | Six runtime defs; add previous six, then these ten only when complete |
| src/config/kits.js; src/config/kits/ | Two supers and two ultimates per ID; numeric kit modules |
| src/config/supers.js; src/supers/registry.js | Actual CAR/BOT start and tick |
| src/config/ultimates.js; src/ultimates/registry.js | Form, start, wind, run; Rage and caps |
| src/combat/combo-book.js; src/combat/books/shared.js | BOOKS, makeBook(feel, extra), input collisions |
| src/combat/moves/ | One file per unique move; existing hit, grab, cancel, clash |
| src/config/weapons.js; src/weapons/arms-state.js | Shared weapons unchanged; bounded signature effect state |
| src/config/traversal.js; src/traversal/ | Gear/dash handler and AI |
| src/config/finish.js; src/combat/finisher.js | Five-beat executions; interruption frees victim |
| src/config/rigs/; src/vehicles/roster.js | Actual rig and model factories |
| src/robots/styles/style.js; src/robots/styles/ | Adapt shared poses, author distinct poses |
| src/render/fighter-view.js; src/garage/mounts.js | Part poses, damage masks, IK, fit kit |
| src/config/parts.js; src/garage/models.js | Existing 24 IDs unchanged; separate owner-locked layer |
| src/build/builds.js; src/build/locker.js | Version/migrate signatures and unlocks; five builds each |
| src/config/bots-roster.js; src/ai/ | HABITS/NATURES, movement, escape, cooldown and attack choices |
| src/core/line-up.js; src/core/match.js; src/core/rounds.js | Up to five rivals, preload active cast |
| src/render/cast.js; src/core/menu-actions.js | Build/cull selected fighters, locked cards, controller paging |
| src/config/cues-roster.js; src/audio/hear/roster.js | Original per-fighter audio |
| src/effects/roster/roster.js | Unique inked effects; simulation independent |
| docs/STAGE-8.md | Preserve main boss; optional secret challenge access |
| tools/test-roster.mjs; tools/roster-kit.mjs | Extend actual harness and behavioral assertions |

No runtime story directory is established by the inspected tree; proposed story modules
must be integrated as Stage 8 work, not claimed as existing. Verify APIs at coding time.
Do not register incomplete IDs: selection, cast, move dispatch and garage assume valid entries.

## 4. Initial stat bands
Units: armor points, existing mass multiplier, km/h converted to m/s, flip seconds,
recharge seconds, lift size (4 = bus). Tune against actual originals and prior expansion.
Secret playable stats independent of encounter HP. These are proposed initial values.

| ID | Armor | Mass | Speed | Flip | Recharge | Lift | Signature RGB |
|---|---:|---:|---:|---:|---:|---:|---:|
| earthmover | 405 | 1.48 | 94 | .43 | 19 | 4 | C8A743 |
| railreaper | 318 | 1.15 | 158 | .33 | 17 | 3 | D85554 |
| frostbite | 328 | 1.17 | 113 | .36 | 16 | 4 | 63D6D9 |
| backdraft | 376 | 1.35 | 106 | .39 | 18 | 4 | FA6650 |
| skyhook | 298 | 1.00 | 118 | .33 | 17 | 3 | 94B4F2 |
| undertow | 309 | 1.06 | 126 | .32 | 16 | 3 | 22B6A0 |
| lowblow | 265 | .84 | 143 | .24 | 13 | 2 | EF73CC |
| graveworm | 389 | 1.44 | 96 | .41 | 19 | 4 | BA8B5A |
| iron-tithe | 390 | 1.38 | 101 | .40 | 19 | 4 | E4BD72 |
| prismwrit | 284 | .88 | 148 | .27 | 15 | 2 | BDA3FF |

## 5. Normalized moves and tuning contract
Dossiers use V1 stock X gun technique (shared gun swaps stay functional), V2 signature
selectable Y weapon (alongside existing pickups), V3 boost B, V4 jump A, V5 contextual
drift/flip. Default commands still work when special conditions/resources are absent.
R1–R5 robot book provisional slots L, H, LLH, DH, aH; adapt shared input or replace
the matching entry explicitly, not duplicate Map keys. Keep shared wall, grab and finisher
actions. R3 super, L3+R3 ultimate, hold Y finisher as existing; AI uses identical commands.
Dossier damage = starting total armor damage on a clean ordinary action, 0 = utility.
Use existing shield/parry/guard, combo scaling, hitstop, clashes, and part-loss rules.
Starting ordinary light wind/active/recovery: .15/.12/.25 s; heavy .35/.18/.48 s.
Dash/air: .20/.15/.35 s and actual motion/collision; utility wind .25 s, bounded duration.
All signature cooldowns start after resolution and interrupt safely. Shared turbo cost and
charge cap remain; no status stacking, forced motion into solid walls, or free escape.
Super starting total 25–40 armor, shared recharge. Ultimate actual .5 s wind, max 60 or
60% armor whichever is smaller per target, end within 4 s after warning.
Five-beat executions use existing FINISH eligibility, victim lock, interruption and cleanup.
Unique namespaced move IDs and stable events; no overwrite of shared move namespace.
Use original animation poses, comic hit sparks and impact sounds for every named move.

## 6. Architecture: active cast versus full roster
Currently rivalsOf(id) returns all other FIGHTER_IDS. Replace normal selection with five
unique eligible rivals, deterministic role weights and history, excluding locked secrets.
One pure proposed helper (call with independent seeded match RNG, not render RNG):

    export function chooseRivals(heroId, eligibleIds, rng, count = 5) {
      const pool = [...new Set(eligibleIds)].filter(id => id !== heroId);
      const rivals = [];
      while (rivals.length < count && pool.length) {
        const i = Math.min(pool.length - 1, Math.floor(rng.next() * pool.length));
        rivals.push(pool.splice(i, 1)[0]);
      }
      return rivals;
    }

Validate at least five eligible rivals before normal start; update all call sites and tests.
Prefer rotating balanced role mix/rival history via deterministic priority filter upstream.
Keep all-roster mode separate, behind spawn/performance tests, not a 22-player promise.
Load hero + selected opponents in render/cast.js; lazily preview highlighted fighter;
release unused factories on switching. Keep FIGHTERS canonical; add metadata for regular,
secret, legacy and encounter-only and separate progress-derived unlocked IDs.

### Garage and saves
Add separate signature owner map and socket namespace; keep shared SLOTS unchanged.
Extend build tidy/migrate with owner checks and five saves each. Signature default part
belongs only to owner; its behavior activates according to build. Spoils never transfer
another fighter's exclusive abilities. Persist versioned story unlock IDs and choice.
Unknown IDs discarded, old saves preserved, invalid parts normalized. Default old saves
to original unlocks; regular additions available when complete, secrets locked until earned.
Test save/load/export/reset/URL storage cap, corruption and old builds.

### Story and assets
Proposed src/story/progress.js, routes.js, secrets/iron-tithe.js, secrets/prismwrit.js,
encounters/ and individual narration modules. Preserve five-match regular route and Till
finale. Optional side encounters use separate checkpoints. Use world-tour district anchors
when those maps ship; build equivalent original challenge arenas using existing arena
pipeline first. No actual infrastructure failure modeling.
For every ID: src/vehicles/<id>/model.js plus assembly files, src/config/rigs/<id>.js,
src/robots/styles/<id>.js; individual move/super/ultimate/traversal/audio files.
Every assembly maps physical vehicle local pose, robot bone/offset, damaged state,
detach pose, collider and socket IDs. No duplicates or zero scale. Fit universal parts.
Original procedural textures, ink/hatching, mechanical cues, narrated comic scenes.
Preserve reduced gore/confetti, subtitles, color-independent warnings and controller UI.

## 7. Milestones
1. Foundation: roster selection, saves, owner-part contracts, tests; original six unchanged.
2. Implement prior six (TOMBHAUL through MACHWRAITH) from existing docs and validate.
3. Wave A: Earthmover vertical slice, Railreaper, Frostbite, Backdraft.
4. Wave B: Skyhook, Undertow, Lowblow, Graveworm; all work in Meltdown City first.
5. Secret bosses: each encounter and balanced playable variant; progress and retry tests.
6. Story/menus: 20 normal stories, two secret stories, legacy Till, gallery/paging/garage.
7. Tuning/regression/performance. Finish each vertical slice before registering its ID.

## 8. Acceptance tests
- Existing node tools/check.mjs, test-roster.mjs, test-parts.mjs, test-match.mjs,
  test-traverse.mjs, test-combos.mjs, test-fight.mjs, test-city.mjs, test-sinking.mjs,
  test-lives.mjs and test-arena.mjs stay green; run other existing suites too.
- Proposed tools/test-roster-22.mjs, test-signatures-22.mjs, test-secret-bosses.mjs,
  test-roster-matchmaking.mjs, test-roster-saves.mjs, test-roster-traversal.mjs;
  split per-character tests under tools/roster-22/ to keep files <300 lines.
- Registry completeness: kit, book, rig, style, weapons, finish, cues, mount, AI,
  stats, garage/story/parts for all 22. No menu, garage, bot or saves with incomplete IDs.
- Transform on land/in air/swimming/sliding/maimed; finite body/bones and unique
  component IDs. Every move has normal hit/miss/block/parry and interrupt coverage.
- All 231 unique roster pairings (22*21/2) duel smoke tests; stratified six-way seeded
  bouts across maps, difficulty, builds. Record win rate, encounter latency, form usage,
  damage, exceptions, deadlocks, frames. Equal-strength bots target 10–24% six-player
  win rates across large samples (initial band; investigate matchup deviations).
- Every exclusive part rejects 21 other owners. Test all 24 shared items per fighter,
  focused exploit combinations, detach/disable states and untouched save migration.
- Boss phases trigger once, warnings readable, no invulnerability lock, retries valid,
  no duplicate reward, unlock survives reload, playable variant excludes encounter actors.
- Target 60 FPS at 1080p on mid-range GPU and user's RTX 3060; profile six-active cast.
  Reuse pools, no hot allocations, bounded debris, deterministic tile state and teardown.
- Manual tests: controller navigation, remapping, audio mix, low graphics, reduced gore,
  accessibility and readability. Report tests only when actually run.
