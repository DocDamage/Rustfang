# Stage 8 • The Last Ride

Open Story, choose a challenger and punch a ticket. Use Tab or the bumpers to change cover pages.
Enter, Space or the controller confirm button skips the current scene. A click on the art advances one panel.
Pause offers a phase retry or Save and quit. Each challenger has a separate main ticket.
The Scrapbook replays each completed ending. The first ending also opens Endless and the 40 km/h ticket booth.

## The last ride

Five city duels lead into the approved four-part finale. The large mechanisms attach to the encounter.
It runs on the existing Empty yard surface. Neither the city layout nor the other level files need editing.
The gold lamp and turquoise marker follow a real combat target. Each broken mechanism opens the next target.

1. **Admission**. Drive into the lit knee or fire at it. Dodge the red circle and jump the sweeping stripe.
2. **Enjoy the Ride**. Take the red ramp onto the rotating gondolas. Attack the three lights.
   In robot form, use Grab beside a spent cabin to throw it into the next light.
3. **The House Always Wins**. Catch the engine from behind to board or shoot the boilers.
   When the whistle sounds, move out of the charge.
4. **One Last Ticket**. Till remembers the player's preferred approach. Watch for the gold guard ring.
   Break the pattern or wait out the counter and punish his recovery.

## Secret bouts

- **Iron Tithe** requires one regular ending and full wins at three different arenas.
- **Prismwrit** requires Iron Tithe and two different regular endings.
- The two challenges have independent saves. Each win unlocks the regular fighter with all three fittings.
  Encounter armor and hazards belong to the challenge. Neither secret is rolled as a normal CPU rival.

## Ten playtest fixes

| Finding | Change |
| --- | --- |
| The opening screen waited on a growing cast. | Warm the first page and load the requested opponents on demand. |
| A cold start could reach Tombhaul's wreckage before his decals were loaded. | Prepare the opponent's mesh before the bout event. |
| The new vehicles inherited Hellblock's full volley. | Give each a single-shot launcher. |
| An oversized hit could skip a whole mechanism. | Stop damage at the next knee, light, boiler or phase. |
| Arena pickups could restore the boss above a checkpoint. | Reserve pickups for the challenger during encounters. |
| Smoke carried over from the engine and covered the duelist's face. | Give him an independent maximum for his remaining armor. |
| Control prompts covered attack warnings. | Replace the remaining-enemy display with a top-center phase meter. |
| A car falling behind the ramp could be trapped among cabins. | Return stranded vehicles to the approach after six seconds. |
| Reloading a phase forgot which attacks Till should counter. | Store the observed attack and form counts with the ticket. |
| The booth showed an undefined signature slot. | Give its permanent fittings a name and disable socket cycling. |

## Regression checks

- `node tools/test-stage8-run.mjs` plays Hellblock's five duels and four boss phases with simulated controls
  against the CPU on the first difficulty. It uses ordinary damage, charges and movement.
- `node tools/test-story.mjs` checks all 22 routes, saved access, ten phase entries, overkill boundaries,
  platform teardown, a stock car on the ramp and a thrown gondola. These targeted tests inject hits.
- `node tools/test-roster-22.mjs` opens all 231 unique duels and exercises specials in both forms.
- `node tools/check.mjs` checks module structure. Run the other `tools/test-*.mjs` scripts for the wider game.

Browser checks used a temporary profile, software WebGL and scripted wins and losses to exercise progression.
Difficulty tuning across the entire cast, physical gamepad feel and hardware frame rates still need human review.
