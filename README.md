# RUSTFANG

Car combat drawn like a living comic book, where every machine turns into its own fighting robot. Six fighters, four
lives each, one rotting city. Last one standing wins.

![Mister Till's garage](docs/images/garage.jpg)

## The fighters

Photographed in Mister Till's back lot.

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
- **Mister Till's garage.** 24 parts that show in both forms, plus paint, patterns, decals and five saved builds per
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

**About the audio:** the recorded sound effects and the music are not in this repository, because they may not be
shared this way or their rights are not confirmed. The game runs without them, using only the sounds it makes in code.
[docs/SOUNDS.md](docs/SOUNDS.md) and [assets/music/README.md](assets/music/README.md) say which files go where.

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
weapon wheel; move the right stick and release to select. Tap to cycle as before. Open the pause
menu for controller calibration, individual gameplay profiles, battle presets, garage/editor
bindings, aim settings and haptic intensity. See [controller support](docs/CONTROLLERS.md).

## Where it stands

Six of eight planned stages are done. Still to come are the full menus and settings, then the story, the final boss
and the endings. The plan is in [docs](docs), and it gives the story away.

## For developers

Plain JavaScript modules and Three.js, with the models, textures and animation all made in code. The rules of the
fight run separately from the drawing, so they can be tested without a browser. With Node.js installed:

```
node tools/check.mjs         # file sizes and imports
node tools/test-parts.mjs    # one of the suites in tools/test-*.mjs
node tools/test-controller.mjs # controller regression checks (no hardware required)
node tools/balance.mjs 72    # whole matches between bots, and who wins
```

`tools/test-audio.mjs` needs the audio files.

## Licence

The code is under the [MIT licence](LICENSE).

### Modern controllers and optional desktop input

See [Controller setup](docs/CONTROLLERS.md) for calibration, remapping, steering
wheel/HOTAS controls, radio and ability wheels, photo mode, local two-player
battles and the optional native SDL/Steam Input bridge. Browser play needs no
native installation; to use SDL instead, run `python desktop/launch.py`.
