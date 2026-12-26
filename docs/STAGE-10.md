# Stage 10 · Combat, animation and controls

## What to try

- In **Controls**, turn on **Hold Super for Ultimate**. Tap Super for a regular super or hold it for half a
  second for an ultimate. Both stick clicks still work. An equipped signature part takes priority when you
  hold the brake or aim trigger before pressing Super. **Trigger pressure** sets the digital threshold for
  partial trigger pulls. Steering, throttle and brake travel remain analog.
- In **Comfort**, **Reduce motion** suppresses camera shake, speed zoom, slow-motion zoom, boost blur,
  impact flashes, beat pulses and speed lines. Turning it off restores the underlying preferences.
- In the [showroom](../showroom.html), switch forms, replay a heavy combo and compare the regular finisher
  with Final Toll at low playback speed. Panels ease away from the chassis and settle into their mounts.
  Robots load their weight into a strike and recover from the follow-through. Hit times stay on the original
  simulation ticks.
- In combat, try two successive heavy attacks, then bait a counter by raising a shield. Bots can react to
  fresh attacks from the same rival. They ignore allied threats, wait out parries, try to break shields
  and punish exposed opponents according to difficulty. Light cars can switch forms when a ram stalls.
  The last pair prioritizes combat after 90 seconds in finite bouts. Endless survival keeps its normal pacing.

## Balance check

Each seed set covers the 253 distinct pairs in both starting orders. Stock fighters use normal difficulty
on the existing test block, with no pickups and a 150-second limit. Each fighter plays 132 times across
the three sets. These are simulated first knockouts, not predictions of multiplayer win rates.

The table shows wins out of 132. Stage 9 used commit `b4fe143` and the same test harness. Two Stage 9
duels had no sole survivor at the end of the test. All 1,518 Stage 10 duels produced a winner.

| Fighter | Stage 9 | Stage 10 |
| --- | ---: | ---: |
| backdraft | 80 | 61 |
| blacktop | 58 | 51 |
| earthmover | 80 | 77 |
| frostbite | 70 | 69 |
| gallows | 88 | 76 |
| graveworm | 84 | 81 |
| greasetrap | 94 | 85 |
| guttermaw | 77 | 78 |
| hellblock | 86 | 90 |
| iron-tithe | 84 | 74 |
| lowblow | 29 | 52 |
| machwraith | 34 | 61 |
| pallbearer | 90 | 82 |
| prismwrit | 41 | 48 |
| railreaper | 52 | 49 |
| sawtooth | 53 | 62 |
| skidrift | 43 | 62 |
| skyhook | 69 | 60 |
| skyreaver | 42 | 42 |
| till | 32 | 50 |
| tombhaul | 83 | 83 |
| undertow | 57 | 58 |
| warbringer | 90 | 67 |

Stock tuning covers armor, mass, recharge, reach, bot strings and ordinary robot strikes. The strike modifier
leaves knockback and the combo damage cap alone. Machwraith starts mending after 3 seconds without damage
and Skidrift after 3.5 seconds. The rest retain the 7-second delay. Mister Till's reward kit and the scripted
boss have separate armor values. Skyreaver is still the weakest in this sample and Hellblock the strongest.

## Verification

Run from the game root with Node. Each balance run takes a seed offset.

```sh
node tools/check.mjs
node tools/test-stage10.mjs
node tools/test-campaign.mjs
node tools/test-story.mjs
node tools/roster-balance.mjs 1000
node tools/roster-balance.mjs 4000
node tools/roster-balance.mjs 9000
```

The campaign test plays regular inputs on Easy. Each of the 22 Story fighters must defeat five rivals
and all four Mister Till phases. The pilot can retry from checkpoints. It also fights Iron Tithe and
Prismwrit as secret bosses and wins a separate bout as the reward fighter, Mister Till. Story selection
excludes him. The story test separately checks progression and saves.

The controller tests use simulated button values, hot swaps and remaps. For a hardware check, try a light
trigger pull, the Super shortcut, the original two-stick chord, the signature part and unplugging mid-fight.

The frame-rate check used a 1920 × 1080 Chromium window on an RTX 3060 with Direct3D 11, six fighters in
Meltdown City, scripted movement, attacks and transformations. At High and 100% resolution, after 2.5 seconds
of warm-up, 1,199 frames over approximately 20 seconds averaged 59.9 FPS. The 95th percentile frame interval
was 16.8 ms. One interval exceeded 25 ms. This is one local measurement. To repeat, enable the HUD frame
counter, keep the tab focused, run a full six-fighter brawl and check the resolution and quality settings.

Automatic quality ignores one isolated loading hitch per sample and counts recurring stalls. It backs off
after two seconds below the target band and waits longer to retry a failed upgrade. A deliberate 30 FPS
cap is accounted for. Fixed quality settings remain fixed.
