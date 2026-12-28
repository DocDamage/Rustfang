# New York and Connecticut sports

## Team matches

Tap **J** or **D-pad Down** inside any of the 42 playable facilities in Practice or Free Roam. Players take the field in the current city scene. Your selected driver and appearance occupy the first home roster slot. Control moves with possession, fielding assignments and the batting order. Your vehicle and surrounding traffic stay parked until you leave. Each venue offers its mapped sport. The gold marker follows your athlete. You control the blue home team, the computer runs the visitors and your teammates.

Use WASD or the left stick to move and aim. These are the default bindings. The HUD shows the active controls for each phase of play.

| Sport | Space / RB | Q / LB | F / right stick click |
| --- | --- | --- | --- |
| Basketball | Shoot or steal | Pass or change defender | Hold to sprint |
| Soccer | Shoot or tackle | Pass or change defender | Hold to sprint |
| Football | Snap, throw or tackle | Hand off or switch defender | Kick before snap, sprint after |
| Baseball and softball | Fastball, swing or throw | Changeup, bunt or throw to lead runner | — |
| Tennis and pickleball | Serve or drive, hold to return | Lob | Switch partners |

Tap **R / A** to leave at any time. Tap **J / D-pad Down** after the final score for another game. Escape or Menu pauses the game.

- **Basketball** plays five per side over four 60-second quarters, with a 24-second shot clock, two and three point baskets, rebounds and 30-second overtime periods. Aim toward a teammate to pass.
- **Soccer** plays eleven per side over two 90-second halves. The keeper covers the goal automatically in open play. In a tied match, take five alternating penalties per team, then sudden death if needed. Move sideways to guard the goal or aim a kick.
- **Football** plays eleven per side over four 75-second live-ball quarters. Use the blue line of scrimmage and yellow line to gain. Choose between a run and a pass before crossing the line. Four downs, turnovers, sacks, safeties, punts, field goals, touchdowns with an automatic extra point and overtime determine the winner.
- **Baseball and softball** have nine-player lineups, three outs per side, nine and seven innings respectively, extra innings and walk-offs. The visitors bat first. Aim your pitch with movement and mix speeds. Time swings as the pitch reaches home. On defense the nearest fielder pursues the ball unless you steer. Use the throw button after gathering it. Running is assisted, with an option to push for another base.
- **Tennis** plays doubles, best of three sets. Two service attempts, deuce, advantage and a tiebreak at six games each apply. **Pickleball** uses doubles side-out scoring, two servers after the opening possession, the two-bounce rule and the non-volley zone. Win two games to eleven by two points. The white ring shows the projected bounce.
- These are arcade rules. Play restarts automatically. Officiating, penalties, substitutions, baseball baserunning and football special teams are simplified. There is one local player against AI.

## On the field

The team view uses Rustfang’s painted RF25 skinned driver meshes, their joint chains and facial morphs. Everything they do comes from the moves in [SPORTS.md](../SPORTS.md): dribbles, dunks, blocks, tackles, throws, pitches, swings, saves, their own signature moves, and what they feel about it between plays. The match decides what happens and the moves only show it. The ball stays in the hand, or on its way to the bat, until the move lets go of it, and still arrives exactly when the match says. A simplified mesh using the same atlas and bone weights is used at distance. The camera tracks play on hardware WebGL. Software WebGL uses fixed camera angles with the city color and depth buffers reused while the view is stationary. Exit and re-entry rebuild the shot.

Each facility defines a local field coordinate system. The match solver uses metres, terrain elevation, 60 Hz steps, gravity, ball radii and rebound velocities. Rules use contact distances and timing windows for hits, catches and tackles. This is an arcade simulation with assisted targeting and keyed animation. It does not resolve every finger, cloth or bat triangle against the ball.

## Grandstand passes

Yankee Stadium, Citi Field and Arthur Ashe Stadium have two street-facing windows. Approach the **TICKETS** counter on the left, tap **H** to see the price and tap **H** again to confirm. **R** cancels before payment. A $10 in-game pass covers repeat spectator visits to that stadium. The game uses the local economy when one exists and otherwise starts a profile with $40 for passes. Previously purchased passes are saved with the profile.

At **ENTRY** on the right, press **J** to watch a computer-controlled match. **H** cycles the two side views and an elevated end view. **R** leaves the stands. The normal field challenges and player-controlled team matches remain free. On a controller use the actions shown on the prompt.

Home and visiting supporters respond independently to scoring, turnovers, rallies and other plays. Sections stand, raise arms, sway or slump with staggered timing. Applause and crowd noise respond to the event and attendance. On software WebGL the audience is composited with scene depth at a lower cadence than the players. Stationary shots reuse a small set of camera views. The low setting limits simultaneous aerial image loads to two and reduces oversized terrain masks. During Connecticut matches on low, nearby courts retain their painted surfaces while the active venue gets the detailed crowd and signs. Leaving the match restores the surrounding detail.

## Solo challenges

Choose a location in Practice or Free Roam. Drive or walk inside the court, field or stadium until its sport appears. Tap the horn button (H or D-pad Up by default). Tap again when the marker reaches the gold zone to set aim, then once more to set power. A short tap works alongside the existing hold for the radio wheel.

Each solo challenge lasts five attempts. The best score for each facility stays on the device. Tap the same button to replay or use Jump (R or Xbox A by default) to exit. Competitive bouts retain their normal controls. Tapping during the pause after a shot starts the next one early.

Your driver plays every shot: a free throw, a run-up for a penalty or field goal, a toss and serve, or a swing at a ball from the pitching machine. The ball leaves at the exact moment of contact, so scoring follows the second tap by the length of that wind-up. Another driver keeps goal in penalties. The moves are listed in [SPORTS.md](../SPORTS.md), and which ones each challenge uses is in `src/stages/sports/acts.js`.

## New York

![Holcombe Rucker Park in the connected map](rucker.jpg)

| Start | Challenge | Approach |
| --- | --- | --- |
| Harlem · Holcombe Rucker Park | Free throws | Frederick Douglass Boulevard |
| Bronx · Yankee Stadium | Home run derby | East 161st Street |
| Bronx · Macombs Dam Park | Home run derby | River Avenue |
| Queens · Citi Field | Home run derby | Seaver Way |
| Queens · Arthur Ashe Stadium | Tennis serves | Meridian Road |
| Greenwich Village · West Fourth Street Courts | Free throws | 6th Avenue |
| Central Park · North Meadow | Softball derby | 102nd Street Crossing |

![Yankee Stadium from above the gate](yankee.jpg)

## Connecticut

| Start | Challenge | Approach |
| --- | --- | --- |
| New Haven · Scantlebury Park | Free throws | Ashmun Street |
| New Haven · Blake Field | Home run derby | Mechanic Street |
| New Haven · East Shore Park | Penalty kicks | Woodward Avenue |
| New Haven · De Gale Field | Softball derby | County Street |
| New Haven · Wilbur Cross Athletic Complex | Field goals | Mitchell Drive |
| West Haven · Quigley Memorial Stadium | Home run derby | Front Avenue |
| Waterbury · Fulton Park | Free throws | Lenox Street |
| Meriden · Hubbard Park | Tennis serves | Notch Road |
| Bridgeport · Seaside Park | Penalty kicks | Soundview Drive |

The same controls work at 26 existing facilities across Chapel Park, Edgewood Park, Yale Bowl, Kathy Zolad Stadium and the University of New Haven sports grounds. Edgewood also has pickleball serves.

## Park art

All 42 surfaces follow the city terrain. The park renderer groups repeated geometry by shape and generates the court markings, wear, field paint, and sign artwork from the facility profile. The same local frame places the athletes, bases, scoreboards, and sideline equipment. Live boards display the current score and reset when the match ends. The Edgewood soccer pitches use a narrower sideline on both the painted turf and the match boundary.

The 16 newer approaches have framed gates, with ticket windows at the three large New York stadiums. Pier and booth colliders leave the centre clear. Seats, foliage, banners and sideline equipment are decorative. The layouts are stylized game adaptations. The two overview images above show the earlier layout.

## Map details

The venues use Rustfang’s existing coordinate systems and street data. The final drives are built for player access and do not add ambient traffic routes. Stadiums, court layouts and driveways are game adaptations. The Waterbury and Meriden houses are generated along existing streets and do not represent individual surveyed homes.

## Verification

Run `node --max-old-space-size=5700 tools/test-park-sports.mjs` with the map assets and Three.js available. The test loads the connected world, checks both neighborhood additions, follows each new driveway with the vehicle solver, checks six starts per site, enters all 42 facilities and exercises scoring, misses, camera placement, replay and exit. Run `node tools/test-nyc.mjs` for the borough, transit and damage regression suite.

The same test drives team games from first possession to the final score, restarts and exits through ordinary input commands. For a browser run, serve the repository at http://127.0.0.1:8779 with Playwright, Chromium, Three.js 0.170.0 and the city assets installed. Run `node tools/test-team-browser.cjs`. Set `RECORD=1` for real-time canvas recordings with match effects. Set `TEAM_CAPTURE` to select the output folder. The browser suite uses the live game loop for recordings and accelerated fixed ticks for completion checks. The automated controller uses the same actions as a human player.

On memory-constrained systems set `CITY=ny` and `CITY=ct` in separate runs with different output directories. The regional runs load Rustfang’s native NYC and Elm City maps, covering 7 and 35 venues respectively. The default browser test loads the entire corridor. Each run saves venue frames and scores. The full-game loop checks both camera paths on software WebGL, with one rendered sample from each path per venue. Set `CHECK_ONLY=1` to skip the extra capture matches. Set `SMOKE=1` for just the capture and keyboard paths. Add `PARK_VIEWS=1` to save alternate in-engine views from the streets, stands and sidelines.

Run `node tools/test-park-audience.mjs` to verify ticket persistence, charge handling, damaged counters and both teams’ reactions. For a browser performance pass set `FPS=all RESOLUTION=1`. The browser measures actual draw calls over a short interval inside each match including a final GPU readback. It advances other portions using fixed ticks. The simulation rate is independent of rendered FPS. Add `BOX_OFFICE=1` on the NY run to exercise all three windows and camera changes. With `RECORD=1 FAN_CAM=1` the recorder also captures the Rucker bleachers and the stadium spectator view. The bleacher recording checks the reaction values on the active WebGL program. For a longer two-venue sample, use `CITY=ny SMOKE=1 CHECK_ONLY=1 FPS=Rucker,Yankee MEASURE_MS=20000 RESOLUTION=1` with the browser test.

Run `node tools/test-sports-3d.mjs` to check ball trajectories and the base and alternate driver meshes. The test exercises bone matrices, wrist movement and both mesh detail levels. See [the score log](match-checks.md) for the per-facility browser results.
