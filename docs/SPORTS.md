# Basketball, football and baseball

Open **Game Modes → Sports**. Pick a sport, pick a venue, and play three on three with the drivers on foot.
Every driver and every alternate can play. The computer runs your two teammates and the other side.

| Mode | Rules | Venues |
| --- | --- | --- |
| **Blacktop Threes** | One hoop, ones and twos, first to 11, shot clock | Hazell Athletics Center, Chapel Park, Edgewood Park, Quadra da Rocinha |
| **Friday Night Threes** | American football, four downs, three drives each, then overtime while level | DellaCamera Stadium, Yale Bowl |
| **Sandlot Threes** | Three innings, three outs, 1-1 counts, extra innings, 10-run mercy rule | Vieira Field, New Haven Softball Field, Chapel Park Diamond |

The venues are the courts and fields already on the maps, with their own lines, hoops and goalposts.

## Controls

The bottom of the screen always shows what each button does at that moment. Keyboard and mouse keys are below; a
controller uses the buttons it has for the same actions in the main game.

| Key | Basketball | Football | Baseball |
| --- | --- | --- | --- |
| W A S D | Move | Move | Aim the pitch, shape the swing, choose a base |
| Shift | Sprint | Sprint | Sprint |
| Left mouse | Shoot (hold, let go at the top); block or rebound | Snap, throw to a receiver (hold for a lob), kick, stiff arm, tackle | Swing, pitch (hold, let go at the mark), throw to a base |
| E | Pass, steal | Throw to the other receiver, truck, strip | Bunt, throw home |
| Space | Dribble move, switch player | Change play, pump fake, juke or spin, switch player | Change pitch, switch player |
| R | Pump fake | Hurdle, go up for the ball | Send the runners, dive |
| Q | Post up, stay in front | Slide, dive, backpedal | Hold the runners |
| T | Screen, take a charge | Throw it away, jam | |

## Moves

There are 472 shared moves across these three sports, and each driver has signature ones of their own on top: a jump
shot, dunk, dribble move, pass, juke, swing, pitch, batting stance and celebrations. No two signature moves are alike.
Some drivers are left-handed. Hands stay in front of a big belly.

Most common actions, from passes and tackles to catches and slides, can be done in several ways, and nobody does the
same one twice running. The way it is done never changes what happens. Between plays the drivers stretch, talk, sulk
and celebrate to suit what just happened: a block, a three, a sack, a dropped pass, a strikeout or the final whistle.

To watch any of them, open the [showroom](../showroom.html), choose **Driver** and pick one from the move list.

## Soccer, tennis, pickleball and softball

These are played as solo [park challenges](park-sports/README.md) and as
[team matches](park-sports/README.md#team-matches), and have 69 more moves, also in the showroom:

- **Soccer:** penalties, free kicks, volleys, headers, tricks, tackles, goalkeeping and goal celebrations.
- **Tennis:** serves, ground strokes, slices, lobs, volleys, smashes, and what follows a point.
- **Pickleball:** serves, dinks, drops, volleys, the erne and smashes.
- **Softball:** windmill pitches, slap hits and fielding. Batting uses the baseball swings.

`src/sports/meet.js` works out where a foot or racquet of each driver meets the ball, so contact fits every build.

## For developers

- `src/sports/` holds the poses, moves and signatures. `play/` holds the rules and computer players and never imports
  Three.js. `view/` holds the cameras and `venues.js` finds each field on its map.
- A move is a row of key poses in `moves/` or `signature/`. A new driver needs a row in `signature/`.
- The key poses are joined into 120 smooth frames a second by `frames.js`, and `animate.js` blends from one move into
  the next at the speed the body already has. The rules read the key poses directly, so drawing never affects them.
- `vary(move, name, note, changes)` in `pose.js` makes another way of doing a move. It keeps the length, the ball and the
  distance covered, and is picked by itself whenever the rules ask for the plain move.
- `play/feelings.js` lists which gestures suit which moment. Add a move's name to a list there to see it in games.
- The team matches in the parks have their own rules in `src/stages/sports/matches/`. `src/render/sports/acts/` picks the
  move for everything that happens there, `athlete.js` moves each player and `match-ball.js` shows the ball.
- A new venue needs an entry in `VENUES` with the map to load and a function that finds the field in it.

```sh
node tools/test-sports.mjs         # every move, and two whole games of each sport between computer teams
node tools/test-sports-venues.mjs  # all nine venues on the real maps
node tools/test-team-moves.mjs     # the seven team sports in the parks, drawn: smooth paths, the ball on time
```
