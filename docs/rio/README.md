# Rio in Rustfang

Choose **Rio de Janeiro** in the world list for Copacabana. Each of the other 28 Rio entries sets the starting district on the same continuous map. Coordinates, provenance, data limitations and rebuild instructions are in the [geography notes](../../assets/stages/rio/README.md).

## In-engine captures

These are free-camera views from the game renderer with the vehicle and simulation running. Terrain and architecture stream near the active player. The map is an initial playable pass. Local scale follows the regional projection, and building detail, water edges and slopes are approximate.

| Location | View |
| --- | --- |
| Maracanã | ![roof](Stadium.jpg) |
| Pitch | ![pitch](Pitch.jpg) |
| Avenida Atlântica | ![avenue](Avenida.jpg) |
| Calçadão | ![promenade](Promenade.jpg) |
| Corcovado | ![summit](corcovado/Hero.jpg) |
| Arcos da Lapa | ![arches](Lapa.jpg) |
| Museu do Amanhã | ![waterfront](Museum.jpg) |
| Santa Cruz | ![western district](SantaCruz.jpg) |

© OpenStreetMap contributors. See [data license](https://www.openstreetmap.org/copyright).

## Orlando regression captures

[East-West Expressway](Expressway.jpg) · [Interchange](Ramps.jpg) · [Downtown](Skyline.jpg)

## Checks

Run these from the game root with the map assets installed. Captured output is in [tests](tests).

```sh
node tools/test-rio.mjs
node tools/test-rio-communities.mjs
node tools/test-corcovado.mjs
node --max-old-space-size=2150 tools/test-grift-town.mjs
node tools/test-grift-passengers.mjs
node --expose-gc --max-old-space-size=2150 tools/test-griftworld.mjs --damage
```

## Corcovado and hillside districts

Choose **Rio · Corcovado** to begin on the observation deck. The [summit gallery](corcovado/) includes the approach, chapel, figure, city panorama and destruction test. The railway cars are stationary.

Named starts in Santa Marta, Rocinha, Vidigal, Morro da Providência, Morro do Alemão, Jacarezinho, Babilônia and Cantagalo use six local starting positions. A named district now stays selected for a bout. Select **Rio de Janeiro** for the original random district rotation in matches.

[Community captures](communities/) show building, market and court details. The tests count 153,005 active building records across 883 mapped community codes after clearance filtering. These are building records, not household counts. The façades and street props use artistic variations. No block-by-block survey of appearances has been performed.

## Trains, cable cars and street interiors

Choose **Rio · Trem do Corcovado**, **Rio · Bondinho**, **Rio · Morro da Urca** or **Rio · Teleférico** to start near a boarding point. Press **H** or **D-pad up** while the vehicle is docked. Each route has one ride position on the roof for a combat vehicle. The HUD shows the time until service returns. Arrival releases you near the opposite platform. Jump or press H in motion to launch. The two Sugarloaf legs use separate stations on Morro da Urca.

The routes follow OpenStreetMap centre lines in the existing [Rio projection](../../assets/stages/rio/README.md). Run `python tools/rio/mobility.py` after generating roads with the same extract. It checks all 89,094 records before writing railway, aerialway and road metadata. See [test results](mobility/) for distances, samples and damage checks.

The 1,251 fitted ground floors counted within 180 m of the eight community starts are a sample of the streamed interiors. Layouts use building footprints, terrain, awnings and household or retail fittings. Shop stock is visual. Counters, walls, floors and larger furniture share the building's destruction state. Some steep doorways and closely spaced houses have limited vehicle access.

Horizontal coordinates use metres without distance compression. The terrain model, crossing levels, tunnel grades, train and cable heights, lane widths where untagged, planted verges and interior layouts are estimates. Tunnel joins are checked against the generated grades. The route tests sample the simulation clock during trips. Driving checks cover sections of six long bores and sixteen motorway, trunk and link segments. They do not certify every road or ramp end to end.
