# Stage 12 • Combat weight

## Try it

In **Match setup**, set **Forms** to **Robots only**. Pick Sawtooth, then try Greasetrap in the same matchup.
Tap **E** for light attacks and hold **E** for heavy attacks. On a controller use **X** and **Y**.
A heavier chassis commits earlier in the swing, carries more force through contact and takes longer to recover.
The fighter's own move book still determines the chains, launchers and special attacks.

Use **T** or **LT + X** at close range to drag a robot. Drive it into a wall, swing it with Light or send it
flying with Heavy. A thrown opponent can knock another rival away. A closer loose prop takes priority over
a robot. A held fighter can still break free with repeated Transform presses in a locked match.

## Finishers

Get within 4.8 metres of a fighter with 15% armor or less, or one in Last Gasp.
Press **X** on the keyboard or hold **Y** on a controller for 0.2 seconds with the default layout.
Vehicle attacks that use the brake and Y chord still work. A brief tap fires the selected weapon.

| Approach | Result |
| --- | --- |
| Robot facing the opponent | Signature finisher, or Final Toll with the badge equipped |
| Robot behind the opponent or holding left or right | Alternate finisher with an arm tear against a robot |
| Vehicle | Vehicle finisher with a wheel tear against a vehicle |

Each fighter has two new named sequences. The roster shares three robot and three vehicle choreographies.
Timing, reach, handedness and wreck outcomes vary by fighter. Other fighters can interrupt the attacker.
Story bosses keep their scripted phase endings. Preview the moves in **Showroom → Headliners** in each form.

## Damage and motion

Frame damage progresses below 65%, 38% and 19% armor. Watch for a lean, uneven steps and a sagging suspension.
Damage slows movement, steering and recovery. Passive armor regeneration leaves the damage in place.
Take a health pickup or fit a spare to straighten the frame. Missing parts still need a compatible replacement.
A new life starts with an intact machine.

Strikes use a layer of 15 interpolated keys for loading, contact and follow-through. Hit reactions use eight
keys, footfalls use nine and transformations use eleven. The simulation still runs at 60 ticks per second.
Ordinary hits keep the normal camera and game speed. Some multi-hit ultimates still synchronize the two fighters.

In **Settings → Comfort**, **Impact effects** defaults to 25%. Zero hides hit sparks, decorative chips, rings,
stars and comic words. Physical parts, damage marks, smoke and gameplay cues remain visible. **Comic words** and
**Finisher panels** are off by default. **Finisher shake** and **Finisher flash** are separate controls.
**Reduce motion** disables the cinematic camera, panels, slow motion and flashes and caps impact effects at 25%.

## Match rules

**Hybrid** allows both forms. **Robots only** and **Vehicles only** lock the whole field, including respawns.
A vehicle stranded in the water gets a tow after 2.5 seconds without a free repair.
**Racing only** appears for Time trial and Chariot competition. It keeps driving and checkpoints, removes
weapon pickups and disables combat. Story, Endless and Practice keep their existing hybrid rules.

## Checks

Run `node tools/test-stage12.mjs` for frame damage, collision responses, form restrictions, the effect controls,
controller input, race progress, interruptions and all 46 new execution sequences.
Run `node tools/test-showroom.mjs` for the move library and `node tools/check.mjs` for the source tree.
