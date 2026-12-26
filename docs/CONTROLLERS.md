# Modern controller support

## Browser setup
Connect a USB/Bluetooth gamepad and press a button. Xbox, PlayStation, Nintendo,
handhelds and generic devices work when exposed through the browser Gamepad API.
Open Settings → Controller → Controller calibration to inspect raw axes/buttons, choose a device,
configure raw mapping, center sticks, set trigger resting positions and curves,
dead zones, inversion and device-specific gameplay buttons. Unmapped devices need
manual mapping. Wheel mode uses steering only on the left stick; map separate
accelerator/brake axes. HOTAS mode lets you map stick, look, throttle and buttons.
These use the existing vehicle/robot gameplay, not a new flight simulator.

Controller buttons supports presets and rebinding; Settings includes separate
air, swim and climb layouts, aim assistance, sensitivity, gyro, vibration,
Nintendo confirmation, southpaw and adaptive trigger options. Motion layouts
reuse existing actions and movement mechanics.

- D-pad right: tap to cycle weapons, hold to select actual weapon slot with right stick.
- D-pad up: tap horn, hold for radio stations, select with right stick and release.
- D-pad down: tap taunt, hold for abilities (super, ultimate, grab, shield, transform, jump).
- Pause → Photo mode: frozen simulation, left stick moves camera, right stick
  adjusts view, triggers change height, bumpers change FOV, confirm saves PNG, cancel returns to pause.
- Settings → Controller → Local players: choose 2 before starting a battle with two connected
  controllers. Player 2 replaces one rival AI; the remaining rivals remain AI.
  Each human has independent input, view and status. Disconnecting either pauses.
  Menus remain P1-operated. Both players share radio audio.

### One monitor per player

Start a local two-player Quick Match, pause, and select **Open Player 2 display** with the mouse.
Allow pop-ups and window management if prompted. A supported browser can place the
window on a second monitor. You can also drag it to the desired monitor.

Select **Full screen · Player 1** in the pause menu and **Full screen · Player 2** in
the second window. Resume from Player 1's menu. Close the Player 2 window or use
**Return to split-screen** in the pause menu to play on one display again.
Open the standalone game in a browser if the embedded preview blocks pop-ups.

### Radio
- Keyboard N/M in matches: next radio station / on-off. Hold M for the full dial.
  In Practice, N or a tap on D-pad up changes trials. Tap M to change stations.

The radio wheel includes the soundtrack channels and the stations in
`assets/radio/manifest.json`. If a station is unavailable, the game keeps playing
the selected score. See [Stage 9](STAGE-9.md) for audio credits and distribution terms.

## Desktop mode
Install Python 3.10+, SDL2 (2.26+ recommended for sensor and extended gamepad
features) and Chrome/Chromium/Edge. From the repository root:

    python desktop/launch.py

If needed use `--sdl /path/to/SDL2.dll` (or shared library) and
`--browser /path/to/browser`. The launcher serves the existing game locally,
uses SDL joystick/gamepad APIs and provides a token-protected loopback bridge.
The default port is 8765 to preserve browser saves across launches; use the same port each time.
Native inputs include rumble, trigger rumble, gyro, additional buttons, controller
LED and opt-in bounded DualSense trigger resistance. Gyro aiming only works
on devices exposing a motion sensor; enable Gyro aim in Settings.
No drivers are bundled; calibrate raw joysticks and pedal axes manually.
Device firmware/OS support varies. Physical compatibility is not certified.

### Controller speakers

Use a USB controller with an OS-exposed playback endpoint. The game sends short
original cues for transformation, damage, clashes, parries, weapons and low
armor separately from the main sound mix; no soundtrack or microphone audio
is routed. List devices:

    python desktop/launch.py --list-audio

Then select the exact reported name:

    python desktop/launch.py --speaker "Wireless Controller"

For two controllers, use two distinct names with `--speaker` and `--speaker2`.
Enable Controller speaker cues in Settings and adjust Controller speaker volume.
The feature is off by default, capped to a quarter-scale PCM amplitude, rate
limited, and cleared on pause, disconnect or bridge timeout. The OS must expose
the correct controller speaker endpoint; some devices expose only a headset
jack or no audio endpoint (particularly Bluetooth). No proprietary speaker
transport is assumed. This mode is also available with native Steam Input.

### Wheel and HOTAS force feedback

In SDL mode select the Wheel or HOTAS device profile under Controller calibration,
configure axes and pedals, and turn on Wheel / HOTAS force feedback in Settings.
Start low; adjust intensity and invert the force direction if required. The
physics-derived effect includes speed-sensitive centering, velocity damping,
slip vibration and crash impulses. On SDL haptic hardware that lacks constant
force but supports spring effects, it falls back to spring centering.
All forces are capped to 30% of SDL signed amplitude, with a 120 ms hardware
effect duration and a per-device watchdog. Pausing, disconnecting, losing focus
or switching away from a wheel vehicle stops torque. Hardware calibration and
direction must be verified physically. Steam Input itself does not provide
arbitrary steering-wheel torque; use the SDL backend for wheel force feedback.

## Native Steam Input (optional)

Obtain the official Steam API redistributable from your authorized Steamworks SDK
and configure your own Steam App ID. No SDK headers or compiler are necessary
for the direct flat-API runtime mode on supported 64-bit systems:

    python desktop/launch.py --steam-runtime "C:/Steamworks/sdk/redistributable_bin/win64/steam_api64.dll" --steam-app-id YOUR_APP_ID

On Linux use `libsteam_api.so`. Run Steam using your developer account and
configured title; during local development Steam may require a local
`steam_appid.txt` containing your own App ID per Valve's instructions.
Do not commit this file. The default is `desktop/steam/action_manifest.vdf` with
Drive, Robot and Menu action sets, using the official manifest header. The
separate `ingame_actions.vdf` is for Steamworks configuration upload.
Publish your action set and bind the actions in Steam Input's configuration
editor, then export your preferred layout(s) in Steam Input dev mode and add
them to the manifest's configurations section following Valve's documentation.
The empty configuration list is intentional until you have exported actual
controller layouts for your App ID. A custom exported manifest may be passed
with `--steam-manifest /absolute/path/to/action_manifest.vdf`.

The optional C++ bridge remains supported:

    cmake -S desktop/steam -B desktop/steam/build -DSTEAMWORKS_SDK=/path/to/sdk
    cmake --build desktop/steam/build --config Release
    python desktop/launch.py --steam-bridge /path/to/rustfang_steam.dll

Steam Input emulation also works through the browser/SDL backend for virtual
gamepads. The direct runtime mode is tested against an original compiled C
fixture implementing the flat API test contract, not a real Steam client.
No proprietary SDK files are bundled. The C++ build, published configuration,
actual Valve binary ABI, App ID and physical Steam device validation require
your authorized SDK/runtime and a configured Steam app.

Official Steam documentation:
- https://partner.steamgames.com/doc/features/steam_controller/action_manifest_file
- https://partner.steamgames.com/doc/api/isteaminput

## Verification
Run `node tools/test-controller.mjs`, `node tools/test-controller-expansion.mjs`,
`node tools/test-fight.mjs`, and `node tools/check.mjs` in a full checkout.
Run `python desktop/test_native.py` for native virtual-device checks,
`python desktop/test_hardware.py` for SDL dummy audio, haptic fixture and Steam
flat-API checks (requires a POSIX C compiler), and `node tools/test-native-effects.mjs`
for game-side force/speaker safety checks. The optional
`tools/test-native-browser.cjs` runs against a launcher using the compiled
`desktop/tests/mock_steam_api.c` fixture and dummy audio; it requires Playwright,
`NATIVE_URL` (the launcher URL) and `RF_TEST_INPUT` (a temporary fixture state file).
Never distribute the test fixture as Steamworks.
For the live browser test, install Playwright (and its Chromium browser), start a local HTTP server
with `python -m http.server 8765`, and run `node tools/test-controller-browser.cjs`.
Set `TEST_RADIO=1` if the optional radio content is installed.
Physical acceptance still requires wired/Bluetooth Xbox, DualSense, DS4, Switch
Pro, Steam Deck, wheel/pedals, HOTAS and adaptive devices. Verify disconnect,
reconnect, context mapping, pause/haptics, gyro orientation and calibration.
