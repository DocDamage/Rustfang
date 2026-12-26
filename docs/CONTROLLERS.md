# Modern controller support

Rustfang remains a browser-first single-player game. The simulation command object and 60 Hz
tick are unchanged: AI, keyboard/mouse and controller controls still share the same game rules.

## Connect and calibrate

1. Connect a wired or Bluetooth controller and press a button to expose it to the browser.
2. Start Practice (Enter on keyboard, bottom face button on a standard controller).
3. Pause, choose Controller calibration, then select the connected device.
4. Standard-mapped controllers work automatically. For a nonstandard device, use keyboard or
   mouse to inspect the live raw buttons/axes, configure logical positions and enable custom
   physical mapping. A button index of -1 disables it. Trigger axes can be configured separately
   with a resting value of -1, 0 or 1. Release all controls after changing devices.
5. Center sticks with both sticks resting. Adjust both deadzones, anti-deadzones, exponents and
   trigger thresholds individually. A curve of 1 is linear; greater than 1 gives finer low-stick
   control. Trigger hysteresis prevents noisy threshold crossings.
6. Select Device-specific gameplay buttons for an individual controller layout. The shared
   layout is kept. Choose Controller buttons to rebind or select a gameplay preset.
7. Settings contains aim friction, soft lock, aiming sensitivity, camera recentering, horizontal
   and vertical inversion, southpaw, Nintendo-style menu confirmation, vibration intensity and
   trigger vibration. Restore defaults removes calibration and layout overrides.

Presets preserve all existing actions; custom assignments swap conflicting bindings.
Garage and editor shortcuts have separate layouts and reserve their navigation controls.
The default transformation/combat controls remain as described in the README. Weapon selection
uses the three actual carried weapon slots. Tap next weapon to cycle, or hold for the wheel
and select with the right stick; release to confirm. Disable the wheel to restore immediate cycling.

## Compatibility

Standard browser input is the supported backend. Xbox, DualSense/DualShock, Nintendo Pro, third
party gamepads and handhelds can use this backend when the operating system/browser exposes a
standard mapping. Other devices need manual calibration. Controller families are detected by
ID and glyphs can be overridden. No hardware compatibility is certified without physical testing.
Steam Input emulation may expose a virtual Xbox controller instead of the physical device;
select the appropriate glyph override. Gyro configured by an external mapper as mouse motion
can coexist with gamepad movement; dedicated motion sensor input is not available here.

The controller reader selects a single active device; other connected devices can be selected
in calibration, not assigned to simultaneous local players. Device identities are stored by
ID/mapping/axis/button counts, not port, so identical devices share calibration.

The browser haptic mixer layers transient events and steady effects with independent user
intensity. Trigger rumble is attempted only when reported by the device; it falls back to
dual rumble on a rejected promise. Pausing, disconnecting, changing device or disabling
vibration stops feedback. Haptic availability depends on the browser, OS and hardware.

## Verification

Run `node tools/test-controller.mjs` for deterministic mock input regression tests.
Run the project-wide `node tools/check.mjs` and the existing gameplay suites in a full clone.
Physical test matrix: wired/Bluetooth Xbox, DualSense, DS4, Switch Pro, 8BitDo, Steam Deck,
generic USB, wheel/pedals, adaptive device; Chromium/Firefox and target desktop OSes.
For each: connect, remap, verify glyphs and axes, test transforming with held actions, disconnect
while accelerating, reconnect, navigate garage/editor, and confirm haptics stop on pause.

## Boundaries of this implementation

- Browser input, per-device mappings, gameplay presets, editor/garage remapping, weapon wheel,
  aiming options, haptic mixing and mocked regression tests are implemented.
- The repo has no live radio player/station API, photo-mode controller, full multiplayer
  simulation, or Steam/native desktop integration at the base revision. Radio and photo wheels
  cannot control nonexistent systems.
- Native adaptive triggers, controller speaker/light bar, raw gyro, Steam Input SDK action sets,
  independent rear-paddle input and force feedback require a native backend and hardware tests.
  Browser trigger vibration is not adaptive-trigger resistance.
- Wheel/pedal and HOTAS axes can be mapped manually if surfaced by the browser; specialized
  driving/flying mappings and force feedback are not certified or implemented.
- Aerial, climbing and swimming retain the existing car/robot actions; separate locomotion
  context layouts, split-screen player cameras, per-player simulation and dedicated UI
  are not implemented. The current simulation has one human command stream.
- The existing simulation bitmask has 26 actions; the wheel uses existing slot actions rather
  than changing that contract. Expanding to more than 32 actions requires migrating all consumers
  and automated fight tests together.

## Source references

- Browser mapping: https://developer.mozilla.org/en-US/docs/Web/API/Gamepad/mapping
- Browser haptics: https://developer.mozilla.org/en-US/docs/Web/API/GamepadHapticActuator
- Steam emulation: https://partner.steamgames.com/doc/features/steam_controller/steam_input_gamepad_emulation_bestpractices
