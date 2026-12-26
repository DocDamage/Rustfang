# RUSTFANG expansion playtest

Open the local game in OpenGame. For standalone play, serve the game directory over HTTP and open its index page.
The standalone import map uses the Three.js CDN. Local browser checks used the matching Three.js 0.170 files.

## Try the track

At the ticket booth, choose **Quick Match** with the arrows and Enter or the stick and bottom face button.
Choose a fighter. Tab or either bumper switches between the two pages of covers.

In **Match Setup**, use up and down to select a row and left and right to change its value. Set **Arena** to
**Wasteland Grand Prix**, pick the **Rules**, then select **Fight!**. You can also change the saved build,
difficulty and number of rivals here. Quick Match remembers the last setup.

For a solo drive, pause the race and choose **Practice**. The booth's **Practice** ticket opens city trials,
the introduction and the arena builder.

- Practice starts on the back of the straight, facing the gantry. Follow the arrows through the tunnel or
  take the ramp over the inner lane. The covered pits have a route across the roof.
- The oval measures 1,676 metres along its 128 checkpoints. Two 210-metre straights connect 200-metre
  radius turns. The dirt surface is 40 metres wide, with raised banks on the outside.
- Time trial runs to three laps or six minutes. Follow the green marker and the highlighted route on the radar.
  It is a combat race. The other drivers are still armed.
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

Press G or Y at the booth to open the garage. Pick any of the twelve fighters. With five rivals, six
machines enter a match with four lives each. The 24 regular parts can be shared. Each fighter has three signature
assemblies with one selected action per build. Crest starts open. Earn Relic at two finishers and Discipline
at six with that fighter.
See [Signature equipment](SIGNATURE-PARTS-GUIDE.md).

Space transforms. Use E with a direction for the five car moves on each of the six expansion fighters.
Use Z for signature equipment, F for a super and G for an ultimate during play. Hold Tab to see moves.

## Reproduce the checks

Run these commands from the game directory with Node.js.

```sh
node tools/check.mjs
node tools/test-booth.mjs
node tools/test-audio.mjs
node tools/test-soundtracks.mjs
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

The commands above sample the `tools/test-*.mjs` suites. Run every matching file for a complete regression check.
The two balance commands run separately. The first measures wins as a share of the matches each fighter entered.
The second rotates the novice slot across all twelve fighters and checks for at least five minutes of survival.

## Results after the booth update

The two Environmental chaos runs finished with one survivor each. MACHWRAITH won the Grand Prix in 16 minutes
52 seconds. WARBRINGER won the Colosseum in 17 minutes 49 seconds.

The bot-only simulation leaves the player slot empty so rivals get the same targeting rules. The novice simulation
assigns the first fighter both the slower reaction time and the wider aiming error. Earlier runs gave the first
rival player protection in bot matches and used Normal aim in novice matches.

All 180 Normal city matches finished. They averaged 18 minutes 29 seconds, with a range of 11 minutes
27 seconds to 22 minutes 56 seconds. No bot left the world or stayed stuck longer than two seconds.
All twelve fighters fell within the 10–25% win band for these seeds. The sample does not cover human play.

| Fighter | Wins / entries | Win rate |
| --- | ---: | ---: |
| HELLBLOCK | 18 / 93 | 19.4% |
| SAWTOOTH | 15 / 84 | 17.9% |
| PALLBEARER | 15 / 96 | 15.6% |
| GALLOWS | 15 / 88 | 17.0% |
| GUTTERMAW | 18 / 86 | 20.9% |
| GREASE TRAP | 19 / 86 | 22.1% |
| TOMBHAUL | 14 / 98 | 14.3% |
| SKIDRIFT | 16 / 88 | 18.2% |
| SKYREAVER | 10 / 81 | 12.3% |
| BLACKTOP | 11 / 97 | 11.3% |
| MACHWRAITH | 20 / 94 | 21.3% |
| WARBRINGER | 9 / 89 | 10.1% |

All twelve novice matches exceeded the five-minute survival target. The shortest survival was 444 seconds.
The eight-match evacuation test counted 86 bots on threatened blocks when the sirens sounded and seven
when the blocks dropped.

## Still to playtest

- Check control feel and readability with a human driver. Mesh overlap sampling covered selected poses only.
- The event actors use simplified encounters. Chariots can be disabled but cannot be hijacked. Some entrances
  spawn on clear sand or the outer lane instead of passing through a gate.
