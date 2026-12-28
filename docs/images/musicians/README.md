# Rustfang musician turnarounds

These 16 concept sheets cover 10 trios and six solo rappers. Each performer has front, three-quarter, profile and rear views with separate stage gear. The solo sheets also include a performance portrait.

Select an act to open the original PNG. To browse Volume 2 offline, open [Index.html](vol-2/Index.html) in a local checkout with the Groups and Solo folders alongside it. Use the arrow keys to change acts, click a detail to zoom in and press Escape to fit the sheet.

## Volume 1

| Group | Style | Members in sheet order |
| --- | --- | --- |
| [Gilt Signal](vol-1/01_Gilt_Signal_RnB_Hip_Hop.png) | R&B and hip-hop | Vesper, Knox, Relay |
| [Axle Choir](vol-1/02_Axle_Choir_Rock.png) | Hard rock | Kit, Grimm, Rook |
| [Prism Crush](vol-1/03_Prism_Crush_Pop.png) | Pop | Mio, Aza, Lux |
| [Briar County](vol-1/04_Briar_County_Country.png) | Country | June, Pike, Wren |
| [Sol de Cobre](vol-1/05_Sol_de_Cobre_Latin.png) | Cumbia | Alba, Teo, Nico |

## Volume 2

| Group | Style | Members in sheet order |
| --- | --- | --- |
| [Last Rites FM](vol-2/Groups/01_Last_Rites_FM.png) | Horrorcore | Dirge, Static, Séance |
| [Curb Voltage](vol-2/Groups/02_Curb_Voltage.png) | Rap rock | Rush, Jinx, Brick |
| [Iron Vesper](vol-2/Groups/03_Iron_Vesper.png) | Heavy metal | Morga, Cairn, Ash |
| [Sugar Circuit](vol-2/Groups/04_Sugar_Circuit.png) | ’80s hair metal | Kip, Rio, Tizzy |
| [Velvet Venom](vol-2/Groups/05_Velvet_Venom.png) | ’80s hair metal | Raven, Dove, Ruby |

| Solo artist | Style | Signature gear |
| --- | --- | --- |
| [Mile Marker](vol-2/Solo/06_Mile_Marker.png) | Boom bap | Route 91 mic, sampler and vinyl |
| [Cherry Toll](vol-2/Solo/07_Cherry_Toll.png) | Battle rap | Cherry red mic and stopwatch |
| [Fog Index](vol-2/Solo/08_Fog_Index.png) | Industrial rap | Steel mic and vocoder |
| [Indigo Quill](vol-2/Solo/09_Indigo_Quill.png) | Jazz rap | Brass mic and verse book |
| [Gravel Jack](vol-2/Solo/10_Gravel_Jack.png) | Southern rap | Piston mic and twin subwoofers |
| [Mothbyte](vol-2/Solo/11_Mothbyte.png) | Glitch rap | Iridescent mic and wearable loop pad |

## In the game

All 16 acts are in the game, 36 people in all. They play the [Connecticut venues](../../river/README.md#live-performances) and the clubs. Between shows two acts at a time are out in the city with their gear, where they practice, pose and get into fights like everybody else.

| To change | Edit |
| --- | --- |
| Who is in an act, where they stand and how long they stay in one place | `src/config/musicians/` |
| How they play, on stage and in the street | `src/render/crowd/stage/` |
| Their instruments | `src/render/crowd/prop-models-acts-1.js`, `-2.js` and `-3.js`, from the parts in `prop-parts-acts.js` |
| Their fighting moves | `src/render/crowd/fights/signatures-musicians-1.js` and `-2.js` |
| Which venue books them | `src/stages/river/playbill.js` |
| How a sheet is read | `tools/musicians/vol_1.py`, `vol_2.py`, `solo_1.py` and `solo_2.py` |

Build the models with Blender's own Python, from the root of the project. Name some to build only those:

```
"C:/Program Files/Blender Foundation/Blender 5.3/5.3/python/bin/python.exe" tools/musicians/make.py mu-gilt-vesper
```

With a web server running, `tools/pedestrian-moves.html?role=171&count=3&do=stage` shows Gilt Signal on stage. The musicians are roles 171 to 206, in the order of `src/config/musicians.js`.
