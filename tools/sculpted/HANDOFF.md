# Sculpting the cars and robots: a guide for any AI tool

You are carrying on a job that is already set up. Every fighter in this game is one machine that is both a car and a
robot. Today's models are covered in pen lines and grime. The new ones, called sculpts, are the same machines with
rounder edges, clean paint and real metal. One command builds them. You do not design or model anything.

The game uses sculpted drivers and machines by default. Compare the original meshes with `?sculpt=0`.

## You need

- Node 22 or newer, Blender 5.3, and Chrome or Edge. Blender runs in the background; nobody opens it.
- An internet connection for the pictures: the page loads three.js from a public address.
- If Blender or the browser is somewhere unusual, set `BLENDER` or `CHROME` to the full path of the program.

Run everything from the top folder of the project.

## The job

1. See what is left: `node tools/sculpted/sculpt.mjs list`
2. Build the next five: `node tools/sculpted/sculpt.mjs next 5`
   Or name them: `node tools/sculpted/sculpt.mjs build skyreaver till-alt`. A name ending in `-alt` is the alternate
   look. Five take about a minute; allow three before you decide it is stuck. If your tool stops commands after a
   minute, build two at a time.
3. Open the two pictures it names for each machine, in `tools/sculpted/review/`:
   `NAME.jpg` has today's machine above and the sculpt below. `NAME-change.jpg` shows it turning from car into robot.
4. Check everything: `node tools/sculpted/sculpt.mjs check`
5. Report to the user, then stop and wait for their answer before the next five.

The command compares every part with the original and installs a machine only if it matches. `FAILED` means that it
did not install it, or that the game complained while showing it.

## What to look for in the pictures

- The sculpt has the same outline and the same parts as the machine above it.
- Nothing is missing, floating, full of holes, or black where it was coloured.
- The colours belong to the same machine: red stays red, brass stays brass. Cleaner and brighter is right.
- Eyes, lamps and tail lights still stand out.
- No emblem, stripe or flame has gone. Scratches, rust, dirt and pen lines are meant to go.

If you cannot open pictures, say so and ask the user to look at them. Never say that a machine looks right if you have
not seen it.

## What you may change

Only colours, in the `OWN` list in `src/sculpted/machine.js`, and only when a colour is clearly wrong. The names are
the ones the machine already uses. `shine` is how glossy it is and `wear` how metallic, both from 0 to 1; lamps have
neither.

    'NAME': { body: { hex: 0x2f74dc, shine: 0.9, wear: 0 }, lamp: { hex: 0xfff3d6 } },

Then take the pictures again with `node tools/sculpted/sculpt.mjs photo NAME`. No new build is needed.

Files the command writes by itself: `assets/sculpted/NAME.rfm`, `src/sculpted/ready.js`, `tools/sculpted/review/`.

## Rules

- Change nothing else. Other people and tools have unfinished work in this folder.
- Do not commit, push, stash, reset, restore or clean anything with git.
- Do not edit the limits, the checks or the tests to make something pass.
- Do not remove or rewrite anything in `assets/machines`, `assets/pedestrians`, `art` or `docs`.
- Keep `?sculpt` for testing crowd sculpts and `?sculpt=0` for the earlier vehicle and driver meshes.
- Do not install anything. If a program is missing, tell the user.
- If the same machine fails twice, leave it, go on with the others, and give the user the exact message.

## Your report

    Built: names
    Failed: names, each with the message the command printed
    Looked at the pictures: yes or no
    Seen in the pictures: anything odd, by machine, or "nothing odd"
    Colours changed: machine, colour name, old and new, or "none"
    Check: passed, or the lines that say FAILED
    Left: the number the command printed

## For a stronger model

These need judgement, so do them only if the user asks:

- A design that exists only in the drawing is lost, because `Plain` in `tools/sculpted/machine.py` takes nothing from
  the sheet. `Flames` in the same file shows how Hellblock's flames were redrawn, and `BURNING` lists who gets them.
- A part with the wrong shape comes from the machine's own description in `tools/turnaround/machines/NAME.py`. The normal
  game uses it too, so a change there changes both.
- Drivers and pedestrians are not covered here. `clay.py`, `hellblock.py`, `clerk.py` and `bake.py` made the first two by
  hand.
