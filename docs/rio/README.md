# Rio in Rustfang

Choose **Rio de Janeiro** in the world list for Copacabana. Each of the other 15 Rio entries sets the starting district on the same continuous map. Coordinates, provenance, data limitations and rebuild instructions are in the [geography notes](../../assets/stages/rio/README.md).

## In-engine captures

These are free-camera views from the game renderer with the vehicle and simulation running. Terrain and architecture stream near the active player. The map is an initial playable pass. Local scale follows the regional projection, and building detail, water edges and slopes are approximate.

| Location | View |
| --- | --- |
| Maracanã | ![roof](Stadium.jpg) |
| Pitch | ![pitch](Pitch.jpg) |
| Avenida Atlântica | ![avenue](Avenida.jpg) |
| Calçadão | ![promenade](Promenade.jpg) |
| Corcovado | ![summit](Cristo.jpg) |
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
node --max-old-space-size=2150 tools/test-grift-town.mjs
node tools/test-grift-passengers.mjs
node --expose-gc --max-old-space-size=2150 tools/test-griftworld.mjs --damage
```
