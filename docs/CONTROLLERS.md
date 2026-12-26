# Modern controller support

## Browser setup
Connect a USB/Bluetooth gamepad and press a button. Xbox, PlayStation, Nintendo,
handhelds and generic devices work when exposed through the browser Gamepad API.
Open Pause → Controller calibration to inspect raw axes/buttons, choose a device,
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
- Settings → Local players: choose 2 before starting a battle with two connected
  controllers. Player 2 replaces one rival AI; the remaining rivals remain AI.
  Each human has independent input, view and status. Disconnecting either pauses.
  Menus remain P1-operated. Both players share radio audio.
- Keyboard N/M: next radio station / on-off.

Radio requires the optional Rustfang radio expansion at `assets/radio/manifest.json`
with its accompanying tracks in that directory. The game works without the pack;
the wheel displays its installation status. Only local same-origin tracks under
the radio directory are accepted. Include the pack's license/attribution files
when distributing; do not publish unverified recordings.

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
Device firmware/OS support varies. Controller speaker output and steering-wheel
force feedback are not implemented. Physical compatibility is not certified.

## Native Steam Input (optional)
An authorized Steamworks SDK and a configured Steam App ID are required.
Build the native bridge:

    cmake -S desktop/steam -B desktop/steam/build -DSTEAMWORKS_SDK=/path/to/sdk
    cmake --build desktop/steam/build --config Release

Place the Steam API runtime alongside the compiled bridge as required by the SDK.
Use the game's own App ID and publish/configure the included
`desktop/steam/ingame_actions.vdf` for the Drive, Robot and Menu action sets.
Then run:

    python desktop/launch.py --steam-bridge /path/to/rustfang_steam.dll --steam-manifest /absolute/path/to/ingame_actions.vdf

Use the platform shared library extension on Linux. Steam Input emulation
also works through the ordinary browser/SDL backend for virtual gamepads.
SDK source and manifest are provided, but compilation and Steam client/device
validation require access to the licensed SDK and configured app. No Steam or
SDL proprietary binaries are bundled.

## Verification
Run `node tools/test-controller.mjs`, `node tools/test-controller-expansion.mjs`,
`node tools/test-fight.mjs`, and `node tools/check.mjs` in a full checkout.
Run `python desktop/test_native.py` for native virtual-device checks.
For the live browser test, install Playwright (and its Chromium browser), start a local HTTP server
with `python -m http.server 8765`, and run `node tools/test-controller-browser.cjs`.
Set `TEST_RADIO=1` if the optional radio content is installed.
Physical acceptance still requires wired/Bluetooth Xbox, DualSense, DS4, Switch
Pro, Steam Deck, wheel/pedals, HOTAS and adaptive devices. Verify disconnect,
reconnect, context mapping, pause/haptics, gyro orientation and calibration.
