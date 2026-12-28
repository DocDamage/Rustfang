# New York and Connecticut sports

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

## Map details

The venues use Rustfang’s existing coordinate systems and street data. The final drives are built for player access and do not add ambient traffic routes. Stadiums, court layouts and driveways are game adaptations. The Waterbury and Meriden houses are generated along existing streets and do not represent individual surveyed homes. The pictures above are in-engine overview captures.

## Verification

Run `node --max-old-space-size=5700 tools/test-park-sports.mjs` with the map assets and Three.js available. The test loads the connected world, checks both neighborhood additions, follows each new driveway with the vehicle solver, checks six starts per site, enters all 42 facilities and exercises scoring, misses, camera placement, replay and exit. Run `node tools/test-nyc.mjs` for the borough, transit and damage regression suite.
