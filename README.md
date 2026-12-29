# RUSTFANG

Car combat drawn like a living comic book, where every machine turns into its own fighting robot. The roster has
39 playable fighters, including two secret challengers, the Mister Till reward, two midway clowns and
[14 Nightmares](docs/NIGHTMARES-SPECS.md). Fight one to five rivals.
In a brawl, each machine gets four lives.

![Mister Till's garage](docs/images/garage.jpg)

## Drivers on foot

Open **Game Modes → Drivers on foot** to fight on foot as one of 39 drivers. Choose a machine or its unlocked ALT
in character select. Each alternate changes the driver, headgear and weapon models while keeping combat stats.
Use **Transform** to cycle three signature weapon pairs and three shared pairs while free to act.
Fire uses the gun. Light and heavy attacks use the melee kit.

- **Kill the Kaijus** pits one driver against six giant machines in succession. **Giant Killer** mixes robots and vehicles.
- **Alley Duel**, **Street Fight**, **Pit Fight** and **Mob Rule** cover duels, brawls, ring survival and waves.
- **Cash Run**, **Flag Job**, **Turf War** and **Rooftop Kings** reward extraction, theft and area control.
- **Street Free Roam** gives you room to practice traversal.

[Watch Nell Switch in Street Free Roam](docs/images/sculpts/skidrift-motion.mp4).
All 78 appearances share the same motion controls, with a weighted 32-bone rig per model.
Watch the eyes and jaw during combat and the hair and loose fabric as the driver turns or lands.

[See all 46 in-game appearances](docs/images/sculpts/README.md) or [edit the Blender models](tools/sculpt/README.md).
Open [the showroom](showroom.html#sawtooth/driver) on a local server. Choose **Driver**,
press **T** to cycle kits and use **Machine** to return to the vehicle and robot.

![Vivi Gnash in the showroom](docs/images/drivers/vivi.jpg)

| Roster | Original | Alternate |
| --- | --- | --- |
| 1–12 | [Full body](docs/images/drivers/first.jpg) · [Faces](docs/images/drivers/first-close.jpg) | [Full body](docs/images/drivers/first-alt.jpg) · [Faces](docs/images/drivers/first-alt-close.jpg) |
| 13–23 | [Full body](docs/images/drivers/second.jpg) · [Faces](docs/images/drivers/second-close.jpg) | [Full body](docs/images/drivers/second-alt.jpg) · [Faces](docs/images/drivers/second-alt-close.jpg) |

Compare the drivers without their weapons or paint. Each driver has a distinct resting stance and silhouette.
The same 3D heads appear in the selection portraits, matches and standalone showroom.

| Roster | Unarmed | Silhouettes |
| --- | --- | --- |
| 1–12 | [Originals](docs/images/drivers/first-unarmed.jpg) · [Alts](docs/images/drivers/first-alt-unarmed.jpg) | [Shapes](docs/images/drivers/first-ink.jpg) |
| 13–23 | [Originals](docs/images/drivers/second-unarmed.jpg) · [Alts](docs/images/drivers/second-alt-unarmed.jpg) | [Shapes](docs/images/drivers/second-ink.jpg) |

[Compare the six weapon pairs](docs/images/drivers/weapons.jpg) · [Character select](docs/images/alternates/character-select.jpg) · [Alternate robot](docs/images/alternates/showroom-robot.jpg) · [Alternate vehicle](docs/images/alternates/showroom-vehicle.jpg) · [Development preview gallery](docs/images/drivers/development-preview)

## Basketball, football and baseball

Open **Game Modes → Sports** to play three on three with the drivers, at nine real courts and fields on the maps.
Each driver has signature shots, dunks, jukes, swings and celebrations. See the [sports guide](docs/SPORTS.md).

## Matches and career

Choose a preset or build a **Custom Match**. Four championships track separate results and garage rewards.
**Patrol Dispatch** generates contracts until you bank a shift. **Sandbox** lets you change opponents and props.
Try Foundry Loop, Quarry Run and Slag Switchback for circuit races.

The 39 drivers use individual key poses for attacks and traversal, blended in real time with weapon timing,
movement speed and combat state. The first move in each driver’s showroom list previews their signature strike.

## Recorded voices and radio

The checkout includes 1,280 Ogg files for booth speech, cues and fictional broadcasts.
A clean checkout synthesizes 110 vehicle and environmental effects. A complete local [sound pack](docs/SOUNDS.md) takes precedence.
The **Game Modes** ticket uses local English speech when available. Its label has no prerecorded take.
See [voice production](docs/VOICE-PIPELINE.md) for the offline workflow.
Run `node tools/test-voice-browser.mjs --published` with Three.js 0.170.0, Playwright and Chromium
to check the installed recordings, including booth and station-ident playback.

## New Haven cinematic flyover

[![New Haven flyover](docs/world-tour/new-haven-trailer-poster.jpg)](docs/world-tour/Rustfang_New_Haven_Cinematic_Flyover.mp4)

[Watch the 59.5-second flyover](docs/world-tour/Rustfang_New_Haven_Cinematic_Flyover.mp4) · [World Tour gallery and soundtrack credits](docs/world-tour/README.md)

| West Haven Beach | West Shore hills |
| --- | --- |
| ![Beach](docs/images/haven/Beach.jpg) | ![Hills](docs/images/haven/Hills.jpg) |

## The fighters

The first six rigs are shown below in both forms. The second rack in the booth holds Tombhaul, Skidrift,
Skyreaver, Blacktop, Machwraith and Warbringer.

| | On wheels | On foot |
| --- | --- | --- |
| **HELLBLOCK**<br>Muscle car, boxer | ![Hellblock as a car](docs/images/hellblock-car.jpg) | ![Hellblock as a robot](docs/images/hellblock-robot.jpg) |
| **SAWTOOTH**<br>Motorcycle and sidecar, chainsaw duelist | ![Sawtooth as a motorcycle](docs/images/sawtooth-car.jpg) | ![Sawtooth as a robot](docs/images/sawtooth-robot.jpg) |
| **PALLBEARER**<br>Hearse, reaper with a scythe | ![Pallbearer as a hearse](docs/images/pallbearer-car.jpg) | ![Pallbearer as a robot](docs/images/pallbearer-robot.jpg) |
| **GALLOWS**<br>Tow truck, bruiser with a crane for an arm | ![Gallows as a tow truck](docs/images/gallows-car.jpg) | ![Gallows as a robot](docs/images/gallows-robot.jpg) |
| **GUTTERMAW**<br>Street sweeper, all grinders and jaw | ![Guttermaw as a street sweeper](docs/images/guttermaw-car.jpg) | ![Guttermaw as a robot](docs/images/guttermaw-robot.jpg) |
| **GREASE TRAP**<br>Food truck, gorilla with a furnace in its chest | ![Grease Trap as a food truck](docs/images/greasetrap-car.jpg) | ![Grease Trap as a robot](docs/images/greasetrap-robot.jpg) |

## What happens in there

- **Flip at any time.** Car to robot and back, in the middle of a drift, a fall or a punch.
- **Fight through the city.** Punch rivals through walls, climb buildings, bring down towers, and swing lampposts or
  enemy cars as weapons.
- **Pedestrians are ammunition.** Every machine picks them up and fires them in its own way.
- **Damage changes how you fight.** Lose an arm and your punches become headbutts and boots. Bolt on whatever is
  lying in the road to patch yourself up.
- **The city sinks.** After ten minutes the blocks start dropping into black water, one a minute. Swim for it.
- **Mister Till's garage.** 24 shared parts and 36 signature parts, plus paint, patterns, decals and five saved builds per
  fighter. Finish a rival to keep one of their parts.
- **Bots with personalities** who hold grudges, three difficulty levels, a stunt arena, an arena editor and practice.

Matches usually run 10 to 20 minutes. The gore can be full, reduced or confetti.

## Play it

There is nothing to build. The game needs a web server, a desktop browser with WebGL2, and an internet connection to
load Three.js.

```
git clone https://github.com/DocDamage/Rustfang.git
cd Rustfang
python -m http.server 8000
```

Then open <http://localhost:8000>.

Choose a soundtrack in **Settings → Audio**. The default changes tracks as the fight heats up.
You can also loop any of the 60 songs. See [music notes](docs/MUSIC.md) for credits and rights.
The [recorded sound effects](docs/SOUNDS.md) are separate local assets. The game can run without them.

Hold **M** to preview a station or hold **D-pad up** for the radio wheel. Release to tune. See the
[Stage 9 guide](docs/STAGE-9.md) for radio controls, media credits and the standalone build.

[Stage 10](docs/STAGE-10.md) covers fighter balance, bot tactics, animation, controller shortcuts and
the Reduce motion option. See the guide for campaign tests and 1080p results.

[Stage 11](docs/STAGE-11.md) adds **Profiles** at the ticket booth for separate saves and backups.
Open **Scrapbook** to track challenges and unlock six prize paints. The guide also covers impact
sounds, close combat framing and the **Hit feedback** setting.

[Stage 12](docs/STAGE-12.md) adds weight to strikes and vehicle impacts, persistent frame damage,
robot grapples, rear and vehicle finishers, and form restrictions in **Match setup**.
Adjust **Impact effects** under **Settings → Comfort**. Press **X** near a weakened rival to finish them.
Your form, approach and steering select the move.

Choose **Showroom** at the ticket booth or open [the showroom](showroom.html) directly.
You can also use the [standalone showroom](https://docdamage.github.io/Rustfang-Showroom/).
Every fighter and all 39 alternates (78 appearances) are available there, without unlock requirements.
Select an original or ALT portrait, press **T** to transform and pick a move to play it.

In the game, choose an ALT cover on the character select screen after earning its unlock.
Locked covers explain their challenge; browsing an unlocked model previews it without equipping it.
The original and alternate share the same chassis, moves, progression and garage builds.

![Unlocked alternate selected in Quick Match](docs/images/alternates/character-select.jpg)

![Locked alternate with its unlock condition](docs/images/alternates/locked-alternate.jpg)

![Showroom alternate robot](docs/images/alternates/showroom-robot.jpg)

![Showroom alternate vehicle transformation](docs/images/alternates/showroom-vehicle.jpg)

Select **Mara** or **Luz** to rehearse on foot. Switch between **With matching machine** and **Human only**
to see the same contestant with or without Hellblock or Skidrift.

Pick Hellblock or Skidrift in Practice or Quick Match to play the matching contestant. Use **U** to exit or
board and **I** to recall the machine. On a controller hold the brake or aim trigger and press your
Transform button to board or exit. Hold Aim and press D-pad up to recall while on foot.
On foot, cycle weapons with the wheel or D-pad left/right, then use Fire. Guns recover cells after a pause.
Open **Practice → Duel as Mara** or **Duel as Luz** to fight the other contestant under computer control.
Both contestants start on foot with their matching machines parked nearby.

## Controls

Best with a controller. Keyboard and mouse work too.

| | Controller | Keyboard and mouse |
| --- | --- | --- |
| Flip between car and robot | RB | Space |
| Drive, or move | RT and LT, or left stick | W A S D |
| Boost, or dash | B | Shift |
| Jump | A | R |
| Shield | LB | Q |
| Guns (car) | X | Left mouse |
| Selected weapon (car) | Y | Right mouse |
| Light and heavy attack (robot) | X and Y | E, hold for heavy |
| Grab (robot) | LT + X | T |
| Fire pedestrians (car) | LT + X | T |
| Finish a beaten enemy | Hold Y | X |
| Super | R3 | F |
| Ultimate | L3 + R3 | G |
| Garage, from the title | Y | G |
| Pause | Menu | Esc |

Practice mode lists every move. Hold the next-weapon button (D-pad right by default) to open the
weapon wheel. Move the right stick and release to select. Tap to cycle as before. Open the pause
menu for controller calibration, individual gameplay profiles, battle presets, garage/editor
bindings, aim settings and haptic intensity. See [controller support](docs/CONTROLLERS.md).

At the ticket booth, move with the stick or arrows and choose with the bottom face button or Enter.
Mouse users can click a ticket, cover or menu row. Three confirms start the last Quick Match.
The bumpers or Tab switch between the two pages of covers. Pick a saved build before the bell.

On first launch, set impact flashes before starting or skipping the seven-part introduction.
Choose Practice to replay it or try combo trials in the city. Hold View or Tab for the move list.
Press D-pad up or N to change trials. Settings save as you go. Each section has its own reset.

Open **Settings → Accessibility** to adjust text size, menu contrast, color palettes, impact flashes,
screen shake, motion blur, hold instead of mash, or manual story advance. Reduced motion can follow your operating system.
Use Tab or the arrow keys to move through the settings, Enter to activate, and left or right to adjust values.

In **Settings → Video**, enter fullscreen on the current display or allow monitor access and select a display
before entering fullscreen. If monitor access is unavailable, move the browser window to the desired monitor.
The browser controls VSync. The game's frame cap limits rendering frequency.

Win with a fighter to open the Blood Money paint and Final Toll finisher in Scrapbook.
The double horn rewards a hit with a rival's own arm. Drop a tower on three rivals for the crown.
Toggle rewards on the fighter's Scrapbook page without changing the original garage build.

## Arenas

Choose **Quick Match** or **Practice**, pick a fighter and open **Arena**. Explore Elm City Armageddon,
Timberfall and Gilded Apocalypse, or fight in The Unpaid Vault and The Margin. See the
[level guide](docs/STAGES-IMPLEMENTATION.md) for starting districts and arena details.

## Where it stands

[Stage 7](docs/STAGE-7.md) adds Mister Till's booth, the settings, training and the Scrapbook.
[Stage 8](docs/STAGE-8.md) covers Story, the final boss and the endings. The story plan contains spoilers.
Finishing Story will unlock Endless in the city. The arenas also have their own survival rules.

## For developers

Plain JavaScript modules and Three.js, with the models, textures and animation all made in code. The rules of the
fight run separately from the drawing, so they can be tested without a browser. With Node.js installed:

```
node tools/check.mjs         # file sizes and imports
node tools/test-booth.mjs    # controls, progression, setup and returning streets
node tools/test-parts.mjs    # one of the suites in tools/test-*.mjs
node tools/test-pedestrians.mjs # the people in the streets, their jobs and their fights
node tools/test-mob.mjs # the brave ones against the machines
node tools/test-controller.mjs # controller regression checks (no hardware required)
node tools/balance.mjs 72    # whole matches between bots, and who wins
```

The street roster includes 1,508 pedestrians across 380 roles and 36 musicians.
See [how they are built and moved](tools/pedestrians/README.md).

Open the [street cast showroom](pedestrians.html) to compare 192 procedural looks per pedestrian.
Both showrooms include **Colors** for part-by-part editing and randomization. The
[character showroom](showroom.html) keeps separate designs for each driver, robot and car.
The [review guide](docs/PEDESTRIAN-REMIX.md) covers model repairs, exclusions and catalog exports.

`node tools/test-audio.mjs` checks generated sounds and cue logic. It also checks the local effects pack when
`assets/sfx/` is installed. `node tools/test-soundtracks.mjs` verifies all 60 bundled Ogg tracks and playback.

## Modern controllers and optional desktop input

See [Controller setup](docs/CONTROLLERS.md) for calibration, remapping, steering
wheel/HOTAS controls, radio and ability wheels, photo mode, local two-player
battles and the optional native SDL/Steam Input bridge. Browser play needs no
native installation. For SDL, run `python desktop/launch.py`.

## Licence

The code is under the [MIT licence](LICENSE).
