# New York and Connecticut sports

## Team matches

Tap **J** or **D-pad Down** inside any of the 42 playable facilities in Practice or Free Roam. A team match opens in a dedicated 2.5D broadcast view. The open world pauses and resumes at your spot when you exit. Each venue offers its mapped sport. The gold marker follows your athlete. You control the blue home team, the computer runs the visitors and your teammates.

Use WASD or the left stick to move and aim. These are the default bindings. The broadcast shows the active controls for each phase of play.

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
- **Tennis** plays doubles, best of three sets. Two service attempts, deuce, advantage and a tiebreak at six games each apply. **Pickleball** uses doubles side-out scoring, two servers after the opening possession, the two-bounce rule and the non-volley zone. Win two games to eleven by two points. The gold ring shows the projected bounce.
- These are arcade rules. Play restarts automatically. Officiating, penalties, substitutions, baseball baserunning and football special teams are simplified. There is one local player against AI.

## Solo challenges

Choose a location in Practice or Free Roam. Drive or walk inside the court, field or stadium until its sport appears. Tap the horn button (H or D-pad Up by default). Tap again when the marker reaches the gold zone to set aim, then once more to set power. A short tap works alongside the existing hold for the radio wheel.

Each solo challenge lasts five attempts. The best score for each facility stays on the device. Tap the same button to replay or use Jump (R or Xbox A by default) to exit. Competitive bouts retain their normal controls.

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

## Map details

The venues use Rustfang’s existing coordinate systems and street data. The final drives are built for player access and do not add ambient traffic routes. Stadiums, court layouts and driveways are game adaptations. The Waterbury and Meriden houses are generated along existing streets and do not represent individual surveyed homes. The pictures above are in-engine overview captures.

## Verification

Run `node --max-old-space-size=5700 tools/test-park-sports.mjs` with the map assets and Three.js available. The test loads the connected world, checks both neighborhood additions, follows each new driveway with the vehicle solver, checks six starts per site, enters all 42 facilities and exercises scoring, misses, camera placement, replay and exit. Run `node tools/test-nyc.mjs` for the borough, transit and damage regression suite.

The same test drives team games from first possession to the final score, restarts and exits through ordinary input commands. For a browser run, serve the repository at http://127.0.0.1:8779 with Playwright, Chromium, Three.js 0.170.0 and the city assets installed. Run `node tools/test-team-browser.cjs`. Set `RECORD=1` for real-time canvas recordings with match effects. Set `TEAM_CAPTURE` to select the output folder. The browser suite uses the live game loop for recordings and accelerated fixed ticks for completion checks. The automated controller uses the same actions as a human player.
