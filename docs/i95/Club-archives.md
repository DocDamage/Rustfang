# After hours

The shared club renderer covers 13 Connecticut venues, six New York venues and 11 Las Vegas clubs. Select a district start and enter through the marquee. The New York and Connecticut venues share one connected world. In Vegas, start in the Red Light District. Other Vegas businesses such as the diner and record shop retain their own interiors.

![Rustfang club detail views](Club-archives.jpg)

## What to look for

- Find three framed show bills in each club. The ticket stubs, first crew photograph and names on the bar menu belong to that room. The dates on the posters span 19 years. All events, house specials, old staff and memorabilia are fictional. They do not claim opening dates or actual histories for the real venues.
- Look under the later neon trim for rows of older footlights, mismatched bulbs, repairs to the stage deck, stitched seat patches, fluted bar fronts and brass foot rails. A worn woven runner leads in from the door. The finish on the boards changes along the busiest route.
- Look along the right wall for a second display. In the double-bar rooms at City Lights and Show Palace, turn back toward the entrance. The archive and keepsake face into the room from either side of the doorway.
- All three regions use the pedestrian cast and job animations. The staff and regulars stream near the viewer and leave when their room takes damage. The other Vegas shops keep their ambient cast.
- The extra decoration follows the existing room destruction system and leaves the navigation collision unchanged. Small bar props, patches and staff platforms are visual details. Seeds keep print placement and wear stable across revisits.

## Spend a night at the club

[Watch the in-game capture](Club-nights.mp4)

Play in practice, Cruise, foot free roam or robot free roam. Use the main floor for the complete evening. The upstairs bars serve drinks too. Floors without a stage leave show requests to the other floors. In Vegas, check in for the night tour in the middle of the doorway, then head to the bar or to the pair just inside the door.

| Action | Keyboard | Default pad |
| --- | --- | --- |
| Talk, choose or cheer | H | D-pad up |
| Next reply or menu item | J | D-pad down |
| End conversation, cancel order or leave show | R | A / Cross |

Tap the buttons. Holding the pad directions can open the game's quick wheels. Each prompt uses the active device labels.

- **Order a round.** The zero-proof house special costs $12 and adds up to 36 turbo. Ginger Fizz costs $7 for 22, Cherry Cola costs $4 for 14, and free ice water adds 5. Wait for the pour. Canceling before service costs nothing. The bartender remembers your last completed order.
- **Compare stories.** Ask about the room's history, then talk to both regulars near the door. Answer one of their questions to make an introduction. On another visit they can recall the driver, drink, conversation choice and a show result. Each room has its own fictional anecdotes, cast and stage bills.
- **Call a show.** Choose one of the three framed bills at the stage, through the bartender or after talking to a regular. Each arrangement runs for four eight-count phrases. Watch the meter and tap once when the prompt turns gold. An early tap spends that phrase's attempt. Earn $3 per successful cheer and another $3 for a perfect set. Leaving early forfeits the payout.

Vegas uses its existing neighborhood cash. Connecticut and New York share a separate $45 starting tab. Room memories and balances use local driver storage. Clearing site data erases them. Existing profile export files omit these keys. Changing maps, dying or damaging the venue ends the current interaction.

## Voices and live sound

[Watch Walt, Pip and Night Shift with sound](Club-faces.mp4) • 48.7 seconds of real-time gameplay. The [earlier recording](Club-sound.mp4) predates facial animation.

The mixer drives jaw opening, lip rounding and teeth from speech energy in three frequency bands. Each character has mouth and eye coordinates on their own head texture. Blinks, smiles, head movement and listening poses continue between lines. The dialogue reels use the longer story takes as references for pitch, tone and level. All 540 synthetic takes now have exclusive assignments. The 90 source sessions predate this mix. Greetings, stories and tips stay with the original role. Of the short generic replies, 92 were reassigned once to match the longer reads more closely. Some still change delivery or tone. The median across characters of the range in line pitch medians fell from 2.89 to 1.18 semitones. That measurement cannot establish a speaker’s identity.

In `tools/i95/club-takes.json`, session hashes identify the original WAVs. Each cue records the zero-based source session, start and end in hundredths of a second, and SHA-256 of the mono 24 kHz float32 take before processing. The face test checks for overlapping source cuts, repeated hashes and duplicate decoded output. Raw recordings are separate from the game. Lip sync follows the audio envelope and spectrum without a phoneme transcript.

The single-player interaction camera reuses the room's color and depth while the shot holds. Actors, props and spotlights render live. On Chromium with SwiftShader at low quality (512 × 288 game canvas), the normal game loop after a one-second warmup averaged 59.3 FPS at the bar and 60.0 on stage. The 95th percentile frame times were 19.5 and 18.6 ms. The capture received 2,906 compositor frames over a 48.79-second game run. This measures an occupied club with scripted controls. City driving, split-screen and combat have separate rendering workloads.

Each club has a distinct cast of three. The bartender has eight voice cues, and each regular has five. The 540 short synthetic recordings cover greetings, orders, local stories, reunions and stage advice. Text adds live details such as your name, order, balance and past scores. Selecting the next reply interrupts the current line.

Each room's three shows use different selections from six original instrumental tracks. Playback follows the show tempo. The crowd applauds the entrance, responds to early and on-time cheers, and gives the loudest ovation for a perfect finish. The Speech, Music and Effects sliders control club voices, backing tracks and the crowd respectively. The game loads a single room's dialogue reel on entry and shares the music and crowd recordings between rooms.

## Street test with sound

[Watch the latest 90-second capture](Street-test.mp4). The three street runs use the normal game loop with scripted driving, guns, traffic and an injected impact through the game’s building damage handler. Each run registered a collapse. The player enters the footage at the bar around 0:42. The final set ends with four cheers.

| Start | Location | Average FPS | 95th percentile frame time | Peak cars within 350 m | Peak debris pieces |
| --- | --- | ---: | ---: | ---: | ---: |
| 0:00 | Downtown New Haven | 9.6 | 275 ms | 6 | 14 |
| 0:14 | Times Square | 6.0 | 781 ms | 26 | 32 |
| 0:28 | Vegas Red Light District | 11.6 | 183 ms | 14 | 14 |
| 0:42 | Bar | 59.3 | 17.8 ms | — | — |
| 1:10 | Stage | 59.5 | 17.8 ms | — | — |

Chromium used SwiftShader, low settings and a 512 × 288 game canvas. Each street measurement includes capture overhead over 14 seconds. Indoor measurements used separate runs after a one-second warmup. The video holds the last compositor image until the next timestamp. Slowdowns are visible, including simulation time lost when the catch-up limit is exceeded. The audio comes from the game mixer with synthesized road effects because the optional vehicle samples are absent. The street tests cover three starting districts. They do not establish sustained 60 FPS across the open world or performance on a hardware GPU.

Serve the repository and configure Playwright as below. Run `node tools/i95/road-live.cjs --film --software` for Vegas. Add `--east` for New Haven or `--nyc` for Times Square. Use a separate `TRIP_CAPTURE` directory per run. Omit `--software` to allow hardware acceleration and check the logged renderer name. Omit `--film` for timing alone. Use `--drive` without filming for a drive without the scripted attack. Run `python tools/i95/encode-club.py /tmp/road-live road.mp4` to encode one capture. Run `node tools/i95/test-road-render.mjs` for traffic, held particles, armor restoration and two-camera terrain coverage.

## Checks

- Run `node tools/i95/test-club-faces.mjs` with FFmpeg for all 540 clips, expression ranges, clean stops and interrupted lines.
- Run `node tools/i95/club-live.cjs --faces` and repeat with `--faces --vegas`. Both runs open conversations in the game, inspect speaker and listener animation and save one screenshot per role.
- Run `node tools/i95/test-stream-cells.mjs` to compare indexed terrain visibility with a full scan across 1,002 single and split-screen camera setups.
- Run `node tools/i95/club-live.cjs --sound` with the browser settings below. This decodes and checks all 540 cuts and exercises the 90 music selections, pause, resume, cue reactions and finale in the browser mixer. It then records a real-time Boiler Room visit with automated inputs and a direct move between the bar and the door. The test arena skips unrelated radio and combat assets. The recording uses the normal master volume, the game’s output after the limiter and the browser’s frame timestamps.
- Run `python tools/i95/encode-club.py /tmp/club-live Club-sound.mp4` with FFmpeg and ffprobe installed. Substitute your capture directory if you set `TRIP_CAPTURE`. The encoder checks for audio in all four sections and holds frames until the next compositor timestamp. The 60 fps output preserves elapsed time even on a slower renderer.


From the repository root with Three 0.170.0 available, run the following.

- Run `node --max-old-space-size=4600 tools/i95/test-clubs.mjs` and `node tools/i95/test-clubs.mjs --vegas` separately. These exercise the loaded game worlds, all three bills per room, both regulars, charging and cancellation, saved state and cue scoring. They advance long waits directly on the club clock.
- Run `node tools/i95/club-live.cjs --smoke` and then `node tools/i95/club-live.cjs --smoke --vegas` using the server and browser settings below. These place the player at each counter, regular and stage, run the simulation at fixed ticks, capture the live HUD, finish a set and check keyboard input. The browser smoke pass talks to the first regular in each venue.
- Run `node tools/i95/club-guide.mjs` after the two browser smoke passes. The same `TRIP_CAPTURE` directory must contain all 90 JPEGs. The offline gallery includes a venue selector and keyboard shortcuts.
- For a longer recording, use `SEEDS=20 node tools/i95/club-live.cjs --vegas --film`. This records the pour and complete stage set at intervals of eight simulation ticks. The video uses selected gameplay frames, held dialogue shots and cuts between interaction points. It is silent and does not measure rendering speed.
- `node tools/i95/club-history.mjs` builds all 34 floors twice, checks the 90 bill titles, checks the 148 East Coast cast placements and cuts a hole through the wall art at each of the 19 East Coast venues. The Node test stubs the canvas and verifies geometry. The browser test exercises the actual painting and shaders.
- `node tools/i95/check-survey.mjs` checks the existing drive records and venue descriptors. `node --max-old-space-size=4900 tools/i95/ny-walk.mjs` checks East Coast circulation with the robot solver. `node tools/test-vegas-night.mjs` checks Vegas entrances, activities, damage and re-streaming.
- Serve the game on port 8777. Run `node tools/i95/club-archive.cjs` and `node tools/i95/club-archive.cjs --vegas` with Playwright, Chromium and Three installed. Set `GAME_URL`, `CHROMIUM_PATH`, `THREE_DIR` and `TRIP_CAPTURE` for local paths. The two passes capture 124 directed in-game stills.

## House archive

| District | Show bills by year | House special | Keepsake |
| --- | --- | --- | --- |
| Berlin Turnpike • Centerfolds (historic) | 1983 Cruise Night · 1991 The Tailfins · 2002 Chrome & Roses | High Octane | Radio |
| Waterbury • Mr. Happy’s | 1988 Mirror Ball · 1996 Crystal Flash · 2007 Electric Heat | Brass Monkey | Mirrored mosaic |
| Bridgeport • Ruby’s II | 1986 Eight Ball · 1994 The Railbirds · 2005 Double Trouble | Corner Pocket | Cue rack |
| New Haven • Scores (historic) | 1979 Shift Change · 1987 Clock Out · 1998 Overtime | Timekeeper | Brass clock |
| Milford • Keepers | 1991 Night Watch · 1999 The Low Tide · 2010 Last Ferry | Sea Glass | Porthole |
| Bridgeport • Mystique | 1989 Black Magic · 1997 Smoke Show · 2008 The Illusion | Blue Velvet | Dressing mirror |
| Bridgeport • Zebra Club | 1982 Wild Stripes · 1990 Wild at Heart · 2001 Jungle Fever | Zig Zag | Mirrored mosaic |
| Bridgeport • Nikita’s | 1984 Red Satin · 1992 Winter Ball · 2003 Fire & Ice | Ruby Slipper | Framed record |
| Bridgeport • Bishops Corner | 1981 King Me · 1989 Queen of Clubs · 2000 Checkmate | Night Knight | Radio |
| Bridgeport • Pleasant Moments | 1987 Slow Dance · 1995 Two Hearts · 2006 Sweet Talk | First Kiss | Dressing mirror |
| Stratford • Rumours | 1990 Hush Hush · 1998 The Backbeat · 2009 Side B | Grapevine | Framed record |
| West Haven • Gin Dee’s | 1985 Boardwalk · 1993 Harbor Lights · 2004 Beach Party | West Shore | Porthole |
| Stamford • Gallery at Beamers (historic) | 1993 Opening Night · 2001 Polaroid · 2012 After Images | Silver Print | Tube television |
| Yonkers • City Lights | 1986 Night Train · 1994 Hudson Beat · 2005 Uptown Nights | Skyline | Tube television |
| Bronx • Diamond Club Cabaret | 1991 Cut Glass · 1999 Purple Rainfall · 2010 Ice House | Gem Cutter | Dressing mirror |
| Woodside • Starlets | 1994 Star Search · 2002 Queens Revue · 2013 Hot Plate | Rising Star | Radio |
| Long Island City • Show Palace | 1981 Curtain Call · 1989 Palace Lights · 2000 Encore | Red Carpet | Framed record |
| Manhattan • Sapphire Times Square | 1995 Blue Hour · 2003 Extra Innings · 2014 The Headliner | Sky High | Tube television |
| Manhattan • Rick’s Cabaret | 1988 Manhattan · 1996 Supper Club · 2007 Crystal Gala | Thirty Third | Brass clock |
| Las Vegas • Velvet Ace | 1984 Rack & Roll · 1992 The Hustlers · 2003 Double Down | High Roller | Cue rack |
| Las Vegas • Pink Cadillac | 1982 Tail Lights · 1990 The Cruisers · 2001 Desert Nights | Soft Top | Radio |
| Las Vegas • Rouge | 1978 Showtime · 1986 Scarlet Fever · 1997 Rose Parade | Red Silk | Dressing mirror |
| Las Vegas • The Blue Hour | 1989 Midnight · 1997 Flashbulb · 2008 Last Dance | Blue Moon | Mirrored mosaic |
| Las Vegas • Afterglow | 1992 Daybreak · 2000 Sunrise Set · 2011 Tomorrow | Day Trip | Tube television |
| Las Vegas • Electric Rose | 1987 High Voltage · 1995 Power Play · 2006 Neon Bloom | Third Rail | Framed record |
| Las Vegas • Boiler Room | 1983 Steam Heat · 1991 Pressure Drop · 2002 Night Shift | Boilermaker | Brass clock |
| Las Vegas • Spearmint Rhino | 1990 Mint Condition · 1998 Wild Card · 2009 Lucky Seven | South Strip | Mirrored mosaic |
| Las Vegas • Rhino Lounge | 1993 The Hideaway · 2001 Desert Wind · 2012 Neon Oasis | Cactus Cooler | Porthole |
| Las Vegas • Sapphire | 1994 Stardust · 2002 Desert Blue · 2013 Full House | Blue Chip | Tube television |
| Las Vegas • Sapphire Nights | 1996 Break Shot · 2004 Bank Night · 2015 Nine Lives | Lucky Break | Cue rack |
