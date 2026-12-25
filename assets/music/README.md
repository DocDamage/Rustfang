# Music

Put tracks here under these names. MP3 files, any length; each one loops.

| File | When it plays |
| --- | --- |
| `menu.mp3` | The title screen |
| `match-calm.mp3` | A match while little is going on, practice, and building an arena |
| `match-heavy.mp3` | A match while the fighting is fierce |
| `boss.mp3` | The last opponent left standing |
| `ending.mp3` | The results of a match |

- The game fades between calm and heavy by itself as fights heat up and cool down.
- With only one of the two match tracks, that one plays the whole time. Without `boss.mp3` the match tracks carry on.
- A missing file is simply silent.
- Aim for the same loudness in every track, around -14 LUFS.
- What counts as fierce, and how long a fade takes, is in `src/config/sound.js` under `MUSIC`.

These five are copies from the soundtrack pack the player supplied. `docs/MUSIC.md` says which is which. Confirm the
rights to use them before publishing.
