# PART 1: DESIGN

## Code rules
- Native ES modules, no build step. Three.js (WebGL2) through an import map from cdn.jsdelivr.net, one pinned version, addons from that same version.
- Keep authored code, HTML and CSS under 300 lines. Aim for 100–250. Markdown allows 450 lines and JSON allows 4,096.
- Never dodge the limit with minified code, stacked statements, or code lines over 120 characters. Split by responsibility.
- `index.html` holds markup, links, and one module script tag only.
- `node tools/check.mjs` checks those limits, JSON syntax, relative imports, cycles and unfinished work.
- Single-line Blender and GIS data exports must parse as JSON to exceed 120 columns. Keep executable logic separate.
- The two upstream libraries in `src/vendor` are checked against pinned hashes. Verify the source and license on upgrades.
- Folders under `src/`: core, config, physics, vehicles, robots, transform, combat, weapons, supers, ultimates, ai, city, render, effects, audio, ui, parts, story.
- One responsibility per file. One move, weapon, or part per file. No circular imports. No globals on window.
- All balance values live in `config/`. Numbers in this document are starting points to tune.
- Generate all geometry, textures, animation, and sound effects in code. Music is the only outside asset.
- No TODOs, stubs, or placeholders.

## Multiplayer-ready (do not build multiplayer)
- Players and bots drive fighters through the same input commands.
- The simulation never depends on rendering, UI, or audio. Those react to events.
- Fixed 60 Hz simulation with render interpolation and seeded randomness.
- Large destruction uses planned pieces and repeatable events, such as "tower 3 fell north".

## Performance
- 60 fps at 1080p on a mid-range laptop GPU with six fighters. Lower quality automatically if it stays under 50.
- Instance repeated props. Pool projectiles, particles, debris, decals, and lights. Use a spatial hash for collision queries.
- No per-frame allocations in hot paths. Dispose of resources between matches.
- Prevent tunnelling, falling out of the world, and NaN states.

## Driving: classic arcade
- Top speed in 1.5 seconds, equally hard braking, and reverse fast enough to fight in.
- 180-degree turn in 1 second, or 0.5 with the handbrake. Cars slide only on handbrake or when hit.
- Full air rotation control. Cars always land on their wheels.
- Weight is visual: the body leans, squats, and bounces while handling stays crisp.

## Transforming
- Free and unlimited, with no cooldown, timer, or meter. Players should flip constantly. Neither form is a power-up.
- Normal flips take about 0.3 seconds. Players can steer, shoot, and cancel during them.
- Car to robot turns speed into a hit: 8-30 damage, more at higher speed.
- Robot to car launches forward at 60% of top speed.
- A flip within 0.15 seconds of a hit or landing adds 50% damage to the next hit. A flip timed against an incoming shot halves that shot.
- Robots are built from the car's real parts, each travelling between a car pose and a robot pose. No model swaps, fades, or scaling from zero.
- A longer showcase version plays only in intros and menus.
- Staying in one form is always weaker than flowing between both.

## Robots and climbing
- Robots strafe, aim freely, and fight hand to hand.
- Running or jumping into a wall sticks automatically. No climb button, no stamina.
- Robots climb in any direction, shoot while hanging, and leap from wall to wall. Hitting a wall faster shoots them higher.
- Hold jump to crouch and charge a leap between buildings. No swinging on lines.
- Near misses slam into the side, slide down, then dig in.

## Turbo meter
- 100 points, shared by both forms. Refills 8 per second after a 1-second pause.
- Boost 25 per second (40% more speed). Dash 25. Jump 10.
- Shield 25: blocks everything for 0.5 seconds and reflects missiles in the first 0.15. Heavy attacks break it.

## Animation
- Nothing just happens. Every action has a very short wind-up, a big moment, and a follow-through.
- Include idles, ledge climbs, landings, stumbles, wall hits, and shaking off rubble.
- Every fighter moves in its own way. Animation never delays input.
- Use IK for feet and hands. No foot sliding.

## Look and tone
- Inked comic: thick wobbly outlines, flat bold shading, black shadows, hatching.
- Muted city of dirty greys, sickly greens, and bruised purples. One bright signature color per fighter. Pure red is reserved for blood and danger.
- Nasty, bloody, and cartoonish. Machines bleed oil, sparks, and thick red goo.

## Controller: the primary way to play
Design and tune the game around it. Listed as Xbox / PlayStation.

Both forms
- Left stick: steer or move. Right stick: camera or aim.
- RB / R1: transform, instant on press
- LB / L1: shield, instant on press
- A / Cross: jump, hold to charge a leap
- R3: super, on release
- L3 + R3: ultimate, cancels the super input
- D-pad left/right: change weapon. Up: horn or roar. Down: taunt.
- View / Create: scoreboard. Menu / Options: pause.

Car
- RT / R2: accelerate, analog. LT / L2: brake and reverse, analog.
- LT while holding RT and steering: handbrake drift
- X / Square: machine guns. Y / Triangle: selected weapon. B / Circle: boost.
- Hold L3: look and fire backward

Robot
- X / Square: light attack. Y / Triangle: heavy attack, hold to charge.
- Hold Y / Triangle when the finisher prompt shows: finisher
- B / Circle: dash in the stick direction
- LT / L2: aim and soft-lock. Flick the right stick to change target.
- RT / R2: machine guns. LT + RT: selected weapon.
- LT + X / Square: grab an object or enemy. While holding: light swings, heavy throws.
- L3: quick 180-degree turn

Support
- Gamepad API with standard mapping, hot-plugging, and automatic pause on disconnect.
- Detect Xbox, PlayStation, Nintendo, and generic pads. Show matching button icons everywhere, with a manual choice.
- Radial deadzones, response curves, and separate car and robot sensitivity.
- Full remapping, stick swap, southpaw, and hold/toggle options.
- 120 ms input buffer for attacks. Never delay transform or shield.
- Aim assist tuned for sticks: gentle slowdown near targets plus soft-lock.
- Distinct rumble for engines, impacts, climbing, transforming, clashes, and collapses. Use trigger rumble where the browser supports it. Feature-detect everything and fail silently.
- Every screen works fully by controller, with no virtual cursor. Prompts switch instantly with the input device.

## Keyboard and mouse
A separate layout. Never compromise the controller for it.
- WASD move, mouse aims robots, left mouse guns, right mouse selected weapon, wheel or 1-3 change weapon.
- Space transform, Shift boost or dash, R jump, Q shield, F super, G ultimate, T grab, X finisher, Esc pause.
- Car: V handbrake, hold C to look and fire backward. Robot: tap E light, hold E heavy.
