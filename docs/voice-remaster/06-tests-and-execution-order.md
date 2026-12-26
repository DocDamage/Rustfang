## K. Tests, release gates, and execution order

> **Mandatory update:** Apply [complete voice coverage (L)](07-complete-voice-coverage.md) and
> [RTX 3060 offline profile (M)](08-rtx3060-local-production.md). Those sections override
> narrower scope, blanket pack exclusions, hard-coded models and weaker release checks below.


**tools/test-voice-runtime.mjs** — Node tests use dependency-injected mock data, not fake release audio.
~~~javascript
import assert from 'node:assert/strict';
import { createRadioLinks } from '../src/audio/radio-links.js';
import { createVoiceRemaster } from '../src/audio/voice-remaster.js';

const entries = [
  { id: 'id1', station: 's', category: 'id' },
  { id: 'l1', station: 's', category: 'link' },
  { id: 'l2', station: 's', category: 'link' },
  { id: 'a1', station: '*', category: 'ad' },
  { id: 'other', station: 'z', category: 'link' },
];
const r = { radioEntries: () => entries, radio: id => new URL('https://example.invalid/' + id) };
const links = createRadioLinks(r, () => 0);
links.tune('s');
let p = links.next('s');
assert.equal(p.id, 'id1');
links.commit(p);
assert.equal(links.next('s'), null);
links.completed('s');
assert.equal(links.next('s'), null);
links.completed('s');
assert.equal(links.next('s', { blocked: true }), null);
p = links.next('s');
assert.equal(p.id, 'l1');
links.commit(p);
assert.equal(links.next('s'), null);
links.completed('s'); links.completed('s');
p = links.next('s');
assert.equal(p.id, 'a1');
links.commit(p);
links.completed('s'); links.completed('s');
assert.equal(links.next('s').id, 'l2');
const empty = createVoiceRemaster(async () => ({ ok: false }));
assert.equal(await empty.load(), false);
assert.equal(empty.radio('missing'), null);
console.log('Radio cue cadence, no duplicate trigger, station isolation, missing manifest pass.');
~~~

**tools/voice/test_voice.py** — basic real file QA against FFmpeg. Test tone is strictly a diagnostic
fixture in temp dir, not music or a production voice. Test missing licenses and path traversal.
~~~python
import tempfile, unittest, wave, math, struct
from pathlib import Path
from inventory import inside, sha
from media import master, probe
from batch import verify

class VoiceTests(unittest.TestCase):
    def test_path_escape(self):
        with self.assertRaises(ValueError):
            inside("../escape.wav")
    def test_no_approval(self):
        with self.assertRaises(ValueError):
            verify({"id": "test", "permission": "review-required"})
    def test_encoding(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            with wave.open(str(p / "src.wav"), "wb") as w:
                w.setparams((1, 2, 48000, 0, "NONE", "not compressed"))
                w.writeframes(b"".join(struct.pack("<h", int(8000 * math.sin(i * .04)))
                                       for i in range(48000)))
            result = master(p / "src.wav", p / "master.wav", p / "play.ogg",
                            kind="nonverbal", seconds=1)
            self.assertLessEqual(result["true_peak"], -1)
            self.assertAlmostEqual(probe(p / "play.ogg")[0], 1, delta=.025)
            self.assertEqual(len(sha(p / "play.ogg")), 64)

if __name__ == "__main__":
    unittest.main()
~~~

Run sequence (create real config and approval files, no sample fake permissions):
~~~powershell
python tools/voice/inventory.py
node tools/voice/export-recipes.mjs
python tools/voice/test_voice.py
node tools/test-voice-runtime.mjs
python tools/voice/radio_jobs.py
$Id = (Get-Content .voice-work/jobs.json -Raw | ConvertFrom-Json)[0].id
python tools/voice/batch.py --only $Id
python tools/voice/batch.py
# Human listen; save explicit digest approvals.json; THEN:
python tools/voice/publish.py
node tools/check.mjs
node tools/test-audio.mjs
# when installed private radio:
node tools/test-radio.mjs
python -m http.server 8000
~~~

A real release checklist:
1. Review every inventory row: approved synthetic processed; real/licensed intentionally preserved;
   unknown blocked. Report count by status. For 10 core procedural vocal names require all approved.
2. Listen to each new character and station voice blind at level matched. Compare old/new. Aim for
   pronunciation, intelligibility, natural interruptions/pauses, believable acting and character consistency.
   At least 2 reviewers for high-profile cinematic/DJ lines where feasible. Pass 4/5 each naturalness,
   acting, character identity; no severe syllable artifacts or missing words. Independently audit source rights.
3. Check timing <=25ms error existing cues; cinematic/word alignment check current subtitle and animation
   timing; retime only with explicit owner approval. Radio ads/links should fit planned budgets; re-record
   rather than force stretch. ASR score <=8%, manual short utterances exact. True peak <=-1 dBTP, silence
   reject, no clipping/NaNs. Encode-decode every final file and verify manifest duration.
4. Local runtime tests: all six live fighters, both forms, transformation, taunt/horn, ultimate,
   crowd and Pallbearer ghosts, gasp, gore variants, multiple rapid events, slow motion and pause,
   missing file fallback, old assets still play, browser autoplay. Re-run current test suites, including
   roster and world tour. Verify original sound bank and music behavior unchanged.
5. Radio: tune/retune every actual station, no overlap with programme/music, link after 2,
   ad after 4, ID at tune, no duplicate on repeated update/ended, ad opt-out, no ads during
   cinematic/critical cues, resume/pause/visibility, missing/404 decode fallback, long programmes
   streamed via HTMLAudioElement not AudioBuffer, media license receipts intact.
6. Performance target 60 FPS on user's RTX 3060 desktop; compare benchmark before/after.
   Legacy cue budget <=12 x 3 s x 48k x 4 bytes ~6.9 MB decoded, plus old bank only during load.
   No GPU ML at runtime, no loading full radio archive in memory. Existing 30+10 SFX budget unchanged.
   Measure first-load latency, JS heap, worst frame/p95, media buffering, output sample rate.
7. Review source and weights licenses with owner. Preserve CC notices and outputs attribution where
   required, model version receipts, consent records privately. Never remove user-provided audio pack
   ignore rules or publish assets without release rights. No soundtrack creation in scope.
8. Rollback: restore previous manifest from .voice-work/backups and reload; old source bytes never changed.
   Verify every file digest, include release inventory. No delete of previous takes until approved.

### Phases for IDE (each phase in one reviewable commit, no assets published automatically)

P0: local scan plus rights inventory, dump recipes, benchmark original. P1: independent model
environment smoke tests and audition candidate references. P2: core ten real voice replacements
plus optional hybrid A/B. P3: authorized existing synthetic dialogue (all local source folders,
including NPCs/cinematics/announcers/character voiceover, preserve timings). P4: full radio
catalog, DJ scripts, multi-speaker ads, original fiction only, private local integration.
P5: runtime remaster manifest and scheduler, settings, missing asset fallback and automated QA.
P6: user auditions, profiling and release manifest. All generated assets remain isolated until approval.

### Limitations of this delivery

GitHub main tree and exact relevant sources were read, not user's private local media files, ZIP
contents, or uncommitted changes. No tracked radio implementation or dialogue library was available,
so local integration must confirm interfaces and catalog fields. Existing synthetic SFX names and
audio hooks are verified. The code is an implementation reference, not a deployed product; local
model GPU inference, private radio files, live game and full release rights are not verified here.
New fictional station/persona/brand examples are proposals, not existing canon.

### Validation actually performed during preparation

- Extracted 16 named Python/JavaScript modules from this Markdown; all Python code passed compileall.
- Ran the three Python unit tests (permission gate, path escape, FFmpeg PCM/Vorbis encoding and
  true-peak/duration check) with FFmpeg installed: 3/3 passed.
- Ran Node radio scheduler tests for ID, 2-track links, 4-track ads, block flag, no duplicate,
  station isolation, and missing manifest: passed.
- Pulled audited recipe source modules + RNG/math dependencies into a temporary verification
  fixture and executed export-recipes.mjs: all 12 exact 48 kHz procedural references exported.
  Measured durations match the table (ghost2/scream3 are one sample over 1.10s due to rounding).
- No ML model weights downloaded or inference performed; no audio assets generated for release.
- No full local game run, no local private media inspection, no repository edits.
- Runtime integration still needs browser audio/transport tests and actual local radio manifest.
 Optional archives
have separate model-use restrictions and must be tested; no claim that one ML model fixes every voice.
