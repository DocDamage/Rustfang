# Rustfang — Radio Expansion Volume 2

This is an additive expansion. The ZIP parts contain disjoint new recordings. They do **not** duplicate Volume 1 audio or overwrite its manifest automatically.

1. Extract each ZIP into the same Rustfang repository root. Allow directory merges. The identical merge utility and this guide can be overwritten by another part.
2. Run `python tools/merge-radio-expansion.py` from Rustfang's root. It verifies all receipt paths, sizes, and SHA-256 hashes, refuses conflicting IDs, and rebuilds `assets/radio/manifest.json`, playlists, credits, CSV, and statistics atomically. You can run it after any part; each part is independent.
3. Run the Volume 1 radio test: `node tools/test-radio.mjs`. The existing browser preview and radio module automatically recognize the updated manifest.
4. Open `http://localhost:8000/assets/radio/listen.html` using your local server to audition.
5. If you have not installed Volume 1, the merge utility still builds the catalog, and the audio is playable in any compatible player via the generated M3U8 playlists; use Volume 1 for the Rustfang radio JS player and integration guide.

## Source and permissions
- LibriVox public-domain recordings (US): https://librivox.org/pages/public-domain/ . Each recording has its own Archive item provenance and original media URL.
- Hacker Public Radio: https://hackerpublicradio.org/contribute.html . Included programs declare a commercial-use-compatible CC BY or CC BY-SA 4.0 license on the individual episode page. Publisher branding has been omitted using episode subtitle timing and stated program length; this keeps the discussion rather than the music-bearing intro/outro. See the per-recording metadata. Episodes whose boundaries could not be confidently verified were excluded. The source credits remain in the manifest. ShareAlike applies to the edited recording itself; do not apply incompatible terms/DRM to these files.
- HPR's published branding credits: https://hackerpublicradio.org/eps/hpr4538/index.html . Volume 1 contains full HPR source programmes including separately licensed branding; review its credits and third-party components before release.
- All audio is spoken-word archival media. Individual titles are complete source catalog tracks, not necessarily entire books. Historical science and nonfiction may be outdated, and some shows have explicit language.
- No guarantee of worldwide clearance: US public-domain status does not settle rights elsewhere, and licensed podcasts may have undocumented guest/third-party rights. The selected source files were machine-validated and source permissions screened, not listened to end-to-end. Review for commercial release.
- No game files have been pushed to GitHub.

The archive also supplies a backwards-compatible replacement for `tools/radio_catalog.py`, so the Volume 1 downloader can regenerate the expanded catalogue without failing on the three new stations. It does not touch the game audio mixer or player.
