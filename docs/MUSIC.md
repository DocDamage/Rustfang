# Music

RUSTFANG uses three supplied soundtrack packs. The music retains its separate rights and attribution.
Confirm redistribution rights before publishing. Original MP3 files and cover artwork stay outside Git.

| Pack | Folder | Tracks |
| --- | --- | ---: |
| Midnight Velocity — Disco Phonk Night Drive | [Midnight Velocity](../assets/music/midnight-velocity/) | 20 |
| Astral Horizons — Cosmic Space Fantasy | [Astral Horizons](../assets/music/astral-horizons/) | 20 |
| Draconic Dominion — Dragon Kingdom Fantasy | [Draconic Dominion](../assets/music/draconic-dominion/) | 20 |

All 60 files were encoded from their respective MP3 sources using FFmpeg with libvorbis at quality 2.5.
The audio channel counts, sample rates and track order are preserved. All 60 passed a full decode.
Names in [the catalog](../src/config/albums.js) follow the supplied filenames because embedded titles can differ.

## Automatic cues

Midnight Velocity remains the default. The other packs use the matching numbered cues.
Calm and heavy cues resume where they stopped. Turn the Track setting to a number to loop just that track.

| Game state | Number | Default track |
| --- | ---: | --- |
| Ticket booth and Garage | 2 | Velvet Neon |
| Calm, practice and building | 3 | Chrome Boulevard |
| Heavy combat | 11 | Turbo Pulse |
| Last opponent | 15 | King of the Night |
| Results | 18 | Lost Frequency |

The original five local MP3 slots remain a fallback for automatic Midnight Velocity playback.
The [sound settings](../src/config/sound.js) control the intensity thresholds and crossfade time.

The original Midnight Velocity tags credit sakte and identify Suno as the source.
The supplied Midnight Velocity tracks measure between -11.8 and -15.3 LUFS.
