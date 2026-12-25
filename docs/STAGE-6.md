## STAGE 6: PARTS AND GARAGE

Battle damage
- Build "Damage that changes how you fight" from Part 2 for all six fighters.
- Use one shared set of headbutts, shoulder charges, and kicks, adapted to each fighter's body and style.
- Bots protect missing limbs, fight more desperately, and go looking for replacement parts.

Garage rules
- The chosen fighter sets the driver, supers, ultimates, and transformation. Everything else can be swapped.
- Every part appears in both forms and moves through the transformation without clipping.
- Every functional part has a benefit and an equal cost. No stat upgrades.

24 parts
- FRONT, also robot fists: Snowplow (knockback, slower turning), Saw Grille (bleed damage, less knockback), Ram Skull (ram damage, slower acceleration), Bear Trap (brief hold on heavy hits, slower attacks).
- ENGINE, also dash: Blown V8 (top speed, slower turbo refill), Diesel Brute (ram power, lower top speed), Jet Turbine (longer boost, slow start), Steam Boiler (fast turbo refill, weaker boost).
- WHEELS, also climbing: Slicks (grip, slow climbing), Spikes (fast climbing, poor drifting), Monster Tires (higher jumps, lower speed), Tank Treads (hard to knock back, shorter leaps).
- ARMOR: Boilerplate (+20 armor, slower), Stripped Frame (-15 armor, faster), Spiked Shell (hurts melee attackers, weaker to missiles), Junk Plating (absorbs one missile, then falls off; -5 armor).
- GUNS: Twin Machine Guns (balanced), Nail Gun (accurate, low damage), Scrap Shotgun (strong close, useless far), Flamethrower (short range, ignites, overheats fast).
- JUNK, cosmetic: Clown Horn, Hood Skull, Dancing Sausage, Disco Light.

Earning and losing
- Start with two parts per slot unlocked. After a finisher, keep one part from the victim.
- Heavy hits can also knock loose a garage part. Recover it, steal someone else's for that match, or grab one and swing it.
- Your own parts always return after the match. Bots use random builds.

Paint and saving
- Colors, ink patterns, decals, and grime level. The signature color always stays bright and visible.
- Five saved builds per fighter in localStorage, handling missing or corrupt data.
- A random button that makes something hideous.

The screen
- The garage is Mister Till's back lot. He watches from his booth and politely compliments bad ideas.
- Rotate the build, preview both forms, flip it, see stat changes, and test it in a small yard.

Done when
- All parts work on all six fighters in both forms without clipping. Verify every pairing.
- Fighters stay fun and capable with an arm and a wheel missing.
- No build wins more than 60% of a large batch of simulated one-on-one matches.

Changed from the numbers above, and why
- Armor is about three times what the plan was written for, so the armor parts are too: Boilerplate +60, Stripped Frame -45, Junk Plating -15.
- One-on-one batches showed that speed alone is a weak price for armor, so Boilerplate also slows every blow by 8%, and Stripped Frame quickens it by 8%.
- A part you have not earned can be tried on in the garage, but it is never saved and never leaves with you.
- Where the browser refuses localStorage, as on the Studio's play page, builds are kept in the page's address instead.
- One life, one against one, usually takes one to five minutes.

Checking it
- `node tools/test-parts.mjs` covers the parts, missing limbs, repairs, saves and winnings.
- `node tools/builds.mjs [duels] [seed]` pits random builds against each other and lists how often each part wins.
- `node tools/builds.mjs 600 1 sawgrille+boiler+treads+boilerplate+nailgun` tries one build against random ones.
