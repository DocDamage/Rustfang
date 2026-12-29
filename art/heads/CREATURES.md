# Creature and mask library

`creatures.blend` holds 19 meshes in a shelf facing Blender −Y. Each object is named for its source. Use the local coordinates to ignore shelf placement. These are facial reference surfaces for projection. The extracted neck edges can be open. The game uses the fitted drivers and does not load this file.

All the sources below are [CC0](https://creativecommons.org/publicdomain/zero/1.0/). To regenerate the shelf, put the files in the indicated subfolders of `tools/sculpted/review` and run `creatures.py` with Blender 5.3. The ordinary driver builds only need the saved shelf.

## Quaternius animals

Save the following under `animals/`.

| Local file | Author's listing | Downloaded GLB |
| --- | --- | --- |
| Rat.glb | [Rat](https://poly.pizza/m/iltq5bVNaV) | [Poly Pizza](https://static.poly.pizza/64cb7150-8031-44ab-a0c9-e1529a572b23.glb) |
| Panda.glb | [Panda](https://poly.pizza/m/q1uJ28Hs8T) | [Poly Pizza](https://static.poly.pizza/fb175c69-6c26-452a-87fe-16a1a9aa99a7.glb) |
| Pig.glb | [Pig](https://poly.pizza/m/u35l6uP5vj) | [Poly Pizza](https://static.poly.pizza/6277c120-ea5c-405d-9614-0d3d7e0b829d.glb) |
| Pigeon.glb | [Pigeon](https://poly.pizza/m/9NGlBTpDEr) | [Poly Pizza](https://static.poly.pizza/2ad33f9e-e0d5-4a11-821b-7aafe8d13dd3.glb) |
| Frog.glb | [Easy Enemy](https://quaternius.com/packs/easyenemy.html) | [GLB mirror](https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/easy_enemies_pack/Frog.glb) |
| Husky.glb | [Ultimate Animated Animal](https://quaternius.com/packs/ultimateanimatedanimals.html) | [GLB mirror](https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/animals_pack/Husky.glb) |
| Wolf.glb | [Ultimate Animated Animal](https://quaternius.com/packs/ultimateanimatedanimals.html) | [GLB mirror](https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/animals_pack/Wolf.glb) |
| Shark.glb | [Animated Fish](https://quaternius.com/packs/animatedfish.html) | [GLB mirror](https://raw.githubusercontent.com/trebeljahr/quaternius-showcase/e47a86cdc6a7c57ea8c8e515602953da2e24c50e/public/glb/fish_pack/Shark.glb) |

## Quaternius monsters

Use the [Ultimate Monsters pack](https://quaternius.com/packs/ultimatemonsters.html) from [this glTF mirror](https://github.com/series-ai/jam-ready-assets/tree/main/quaternius-ultimate-monsters/3D/monster). Keep each folder's Atlas_Monsters.png with the glTF files.

- `monsters/Big/` contains Orc and Demon.
- `monsters/Flying/` contains Ghost, Ghost_Skull, Goleling_Evolved, Armabee_Evolved, Dragon_Evolved and Squidle.

## Mint Modeler

Save the [human skull](https://mint.gg/free-3d-models/low-poly-human-skull) and [plague doctor mask](https://mint.gg/free-3d-models/plague-doctor-mask) as `masks/skull.glb` and `masks/plague-doctor-mask.glb`. Save the [European mole](https://mint.gg/free-3d-models/european-mole) as `animals/Mole.glb`.
