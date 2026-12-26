# RUSTFANG expansion playtest

Open the local game in OpenGame. For standalone play, serve the game directory over HTTP and open its index page.
The standalone import map uses the Three.js CDN. Local browser checks used the matching Three.js 0.170 files.

## Try the track

On the title screen, use A and D to select Wasteland Grand Prix. Use M to cycle rules, left and right to pick
a fighter, and up and down for difficulty or practice. Press Enter to begin. The controller uses the bumpers
for the arena and X for the rules.

- Practice starts on the back of the straight, facing the gantry. Follow the arrows through the tunnel or
  take the ramp over the inner lane. The covered pits have a route across the roof.
- The oval measures 1,676 metres along its 128 checkpoints. Two 210-metre straights connect 200-metre
  radius turns. The dirt surface is 40 metres wide, with raised banks on the outside.
- Time trial runs to three laps or six minutes. Follow the green marker and the highlighted route on the radar.
  It is a combat race. The other five drivers are still armed.
- Cut into the infield for the two hoop jumps, elevated crossings, figure-eight lanes and central loop.
  Follow the cyan boost strip into the loop. In Stunt competition, bank points by landing cleanly.
- Last machine standing turns off scheduled events. Environmental chaos shortens the break between events.
  In both new venues, armor recovery and repair pickups taper between minutes six and fifteen in long bouts.
  Endless survival and the original city retain full recovery.

## Try the Colosseum

Take a short ramp up to a broken column for cover, follow the oval on the lower level, or drop into the
passages under the sand. The two moving platforms return to the arena floor. Watch for warnings before the
gates open, the spikes rise or a section of the stands comes down. In Team battle, alternate grid slots
form crews. A knocked-out teammate shares the winning crew's rank.

## Try a build

G opens the garage from the title. The roster now has twelve fighters. Six enter a normal match, with four
lives each. The 24 regular parts can be shared. Each fighter has three signature assemblies, with one selected
action per build. Crest starts open. Earn Relic at two finishers and Discipline at six with that fighter.
See [Signature equipment](SIGNATURE-PARTS-GUIDE.md).

Space transforms. Use E with a direction for the five car moves on each of the six expansion fighters.
Use Z for signature equipment, F for a super and G for an ultimate during play. Hold Tab to see moves.

## Reproduce the checks

Run these commands from the game directory with Node.js.

```sh
node tools/check.mjs
node tools/test-grand-prix.mjs
node tools/test-colosseum.mjs
node tools/test-arena-events.mjs
node tools/test-arena-modes.mjs
node tools/test-signatures.mjs
node tools/test-transform-expansion.mjs
node tools/performance-bout.mjs 814 "Wasteland Grand Prix"
node tools/performance-bout.mjs 752 "The Colosseum"
node tools/balance.mjs 180 1 4321
node tools/balance.mjs 12 1 8071 novice
```

The 32 gameplay suites are separate from the balance diagnostics. The six environmental chaos simulations
used Colosseum seeds 752, 93 and 847 and Grand Prix seeds 814, 17 and 373. All finished in 874–1,088 seconds.
The city balance run averaged 1,051 seconds across 180 matches. All finished and stayed within the world.
Seven fighters missed the 10–25% win band. SKIDRIFT, SKYREAVER, BLACKTOP and MACHWRAITH were below it.
SAWTOOTH, PALLBEARER and GALLOWS were above it. Two matches had a bot stuck for longer than two seconds.
The separate 12-match novice sample had a minimum survival time of 290 seconds, ten seconds below target.

## Still to playtest

- Check control feel and readability with a human driver. Mesh overlap sampling covered selected poses only.
- The event actors use simplified encounters. Chariots can be disabled but cannot be hijacked. Some entrances
  spawn on clear sand or the outer lane instead of passing through a gate.
- Keep balance tuning and the remaining event work separate from Stage 7.
