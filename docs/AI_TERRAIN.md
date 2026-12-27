# Terrain decisions in Rustfang

The shared bot controller evaluates the next 17 metres of a pursuit or objective route. It caches the decision for 0.19 seconds and replans on changes to the destination or destruction revision. It issues standard controls. It cannot delete geometry, teleport, grant ammunition or change its own traction.

- On saturated dirt, a slow vehicle can switch to robot movement to regain momentum. On a flooded route the bot compares two nearby lines before choosing a vehicle crossing. A high exit or obstructed climb favours robot form.
- Rainwater, mud and fog reduce corner entry speed. The bot releases handbrake and boost when slip risk is high. Sinking blocks retain their evacuation and water-edge logic.
- A car can charge a weak obstruction when aligned. The controller recognises world objects, city sections, props and venue mechanisms. With a suitable missile it can target vulnerable footing under a rival off the route. It checks blast clearance and avoids supports occupied by itself or allies. Actual damage depends on collision speed, aim, ammunition and object health.
- Death Race and Wreck Rally default to hybrid forms for all participants. Explicit form locks, racing-only input filtering and destruction settings still apply. Human drivers on foot do not run machine tactics.

## Reproduce

Run these commands from a full checkout with the stage data installed.

```sh
node tools/test-ai-terrain.mjs
node --expose-gc --max-old-space-size=1650 tools/test-weather-levels.mjs --ai
node tools/test-rio.mjs
node tools/test-modes.mjs
node tools/test-arena-events.mjs
node tools/test-grand-prix.mjs
node tools/test-sinking.mjs
```

The sweep uses registered spawns and a fixed checkpoint 38 metres ahead. Each start gets 24 dry ticks and 24 rain ticks. Shared districts reuse their continuous map. This checks controller execution, weather and finite physics. It does not prove completion of every route. The race tests run four AI fighters for 720 ticks apiece with normal match rules.

For WebGL captures, install Playwright and Three 0.170.0, start a local web server on port 8777 and run `node tools/test-ai-browser.cjs` with `CHROMIUM_PATH` set to Chromium. The practice harness gives the player slot to the real bot controller and supplies an initial position, velocity, weather and goal. The HUD is hidden and the camera is positioned for inspection. No transform, brake, impact or damage is scripted.

## Captured decisions

| Scenario | Controller and simulation evidence | Frames |
| --- | --- | --- |
| Wasteland Grand Prix, saturated dirt | Started stationary in car form. The bot chose a detour, then transformed to a robot and advanced 19.2 m in 58 ticks. | [Robot](images/ai/Rustfang_AI_Mud.jpg) |
| Wasteland Grand Prix, heavy rain | The bot chose a detour and applied 85% braking. Speed fell from 47 to 42.1 m/s over 21 ticks with wet surface drag. | [Braking](images/ai/Rustfang_AI_Brake.jpg) |
| Rio de Janeiro | The car started 14 m from the tree. The bot chose a breach and the world recorded the tree falling. The car travelled 21.8 m in 34 ticks. | [Approach](images/ai/Rustfang_AI_Approach.jpg) · [Contact](images/ai/Rustfang_AI_Impact.jpg) · [Debris](images/ai/Rustfang_AI_Debris.jpg) · [Exit](images/ai/Rustfang_AI_Rio.jpg) |

The support test checks target selection and firing at a weakened platform with an enemy on it, and withholding fire with a teammate in the same position. It does not establish that an arbitrary bridge will collapse in one shot.
