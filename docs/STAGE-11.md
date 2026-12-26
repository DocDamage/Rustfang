# Stage 11

## Bring a save with you

Open **Profiles** at the ticket booth. The name on the ticket tells you who is playing. Your existing
progress stays under **Player 1**. Select **Playing as** to rename the current profile. Select
**New profile** for a fresh start. Choosing another profile reloads the booth.

Each profile has its own Scrapbook, garage, Story checkpoints, match setup and controls, including
radio preferences. Custom arenas and the first-visit flag stay on the device. Arena files are separate
from profile backups. Use the arena editor to share them.

Under **Backups and imports**, choose one of these actions.

- **Make local backup** saves one snapshot per profile. Replacing it updates that snapshot.
- **Download backup** exports the current save as a JSON file. Keep a copy outside the browser
  before clearing site data. Local backups disappear with that data.
- **Import file** previews the name. Confirm **Import and switch** to open a new copy.
- **Restore as new profile** opens a copy of the local snapshot.

Imports and restores preserve the source and any newer progress. Duplicate names get a numbered suffix.
To remove a profile, switch away from it, select it, then confirm removal. This removes its local backup
too. The original profile is protected. If you change profiles in another tab, reload before managing
profiles here. The browser must allow site storage for profile management.

## Earn stamps

Open **Scrapbook** at the booth. Each achievement and each challenge is worth one stamp per profile.
Existing records count toward the ten achievements. They cover wins, matches, wrecks, fighters,
arenas, trials, Story endings and secret challengers.

All six challenges run together in Quick Match and Endless. Select one in **Challenges** to track it
in the fight feed. Select it again to stop tracking. Finish the match to bank your best counts and
collect new stamps. Switching fighters between matches keeps your best counts. Practice and Story
encounters do not advance single-match challenges.

| Challenge | Goal in one match |
| --- | --- |
| Double act | Damage a rival in both vehicle and robot form. |
| Knuckle sandwich | Land six hits in one combo. |
| Return to sender | Parry two attacks. |
| Closing time | Wreck a rival with a finisher. |
| Split second | Make three perfect transformations. |
| Demolition crew | Wreck four rivals. |

In **Prize paint**, choose a fighter and a paint job. Night Cab, Deep Bite, Live Wire, Hot Streak,
Ghost Train and Golden Ticket unlock at 1, 3, 5, 8, 12 and 16 stamps. Stamps are permanent.
**Use garage paint** removes the overlay. All five garage builds stay intact.

## Preview paint in the showroom

Select **Factory paint** in the showroom header to try any of the six prize paints on all 23 machines.
Your selection follows transformations, move replays and fighter changes. Copy the current URL to share
the fighter, form, move and paint. The showroom uses no game saves and previews do not grant unlocks.

## Read a fight

Damage appears at the point of contact. Short bursts against one target share a total. Blocks,
parries, guard breaks, perfect hits and counters have distinct labels. **Settings → HUD → Hit feedback**
controls those labels separately from combo callouts.

At close range the camera eases out and shifts toward the other fighter, including during launches.
It leaves steering to the player. Aiming and staged cameras take priority. **Reduce motion** disables
the framing adjustment and the rise of the damage numbers. Light strings climb in pitch. Heavy blows
have a delayed metal crunch. Guard breaks, counters and regular parries have separate sound cues.

## Verification

Run `node tools/test-profiles.mjs` to exercise migration, independent saves, malformed files, limited
storage, restores and removal. Run `node tools/test-stage11.mjs` for challenge scoring, reward unlocks,
overlays, hit feedback, camera limits and sound cues. Run `node tools/check.mjs` for source checks.
