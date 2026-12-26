# RUSTFANG — Voice Remaster & Fictional Radio Production
## Repository-audited IDE implementation plan


> **Mandatory update:** Apply [complete voice coverage (L)](07-complete-voice-coverage.md) and
> [RTX 3060 offline profile (M)](08-rtx3060-local-production.md). Those sections override
> narrower scope, blanket pack exclusions, hard-coded models and weaker release checks below.

**Repo:** https://github.com/DocDamage/Rustfang  
**Branch:** main • **Audited HEAD:** 1635653a2844f4ca3a3e9f01a78d479fef5f1046  
**Date:** December 25, 2026, US Eastern. Read-only audit. No repository modification performed.

## A. Verified architecture and scope

The recursive Git tree returned 1,217 entries, not truncated; zero tracked WAV, MP3, OGG, FLAC,
AAC, M4A or Opus files. This does NOT mean private local media is absent. README explicitly states
recordings and music cannot be shared or their rights are unknown. Plain JavaScript ESM + Three.js
0.170.0 + Web Audio; no package.json or engine build step in inspected tree. Run python -m http.server 8000.
The initial six implemented fighters differ from the planned expanded roster. Do not assume 22 are live.

| Exact current path | Actual implementation and impact |
|---|---|
| README.md, index.html, src/main.js, src/core/game.js | Browser startup, one audio system attached to match world. |
| src/audio/audio.js | Creates mixer, bank, cues, voices, engines, ambience, music; loads bank async; updates each frame. |
| src/audio/bank.js | Procedural generation at 48 kHz and external OGG reads in parallel. Overrides must load AFTER both. |
| src/audio/voices.js | 30 spatial + 10 flat Web Audio playback slots, NOT TTS; pitch reacts to slow motion. |
| src/audio/cues.js, src/config/cues.js, src/config/cues-roster.js | Named cue variants, delay, cooldown, attenuation, pitch. Preserve keys and logic. |
| src/config/sound.js | VOICES is engine/horn/weight/gear config, not a text voice model map. Do not repurpose. |
| src/audio/recipes/machine.js | roar, chuckle; strain is intentional mechanical load. |
| src/audio/recipes/roster.js | ghost1/2, scream1/2/3, yelp1/2 are oscillator voices; gulp/burp hybrid effects. |
| src/audio/recipes/cues.js | mutter is synthetic vowel buzz, not words. |
| src/audio/recipes/city.js | groan1/2 are building sounds, NOT people. |
| src/audio/hear/robots.js | Robot horn -> roar; taunt -> chuckle; delayed knuckles must remain. |
| src/audio/hear/blows.js | Gasp->roar; strain during wrestling; registers crowd and roster listeners. |
| src/audio/hear/bout.js | ultimate emits sting+roar and ducks music; go/win/lose are cues, not spoken lines. |
| src/audio/hear/crowd.js | panic, scoop, runOver, meatShot, meatBounce trigger scream/yelp. |
| src/audio/hear/roster/pallbearer.js | Ghost variants used throughout special abilities. |
| src/audio/music.js, src/audio/playlist.js | Five looping music slots, crossfade; not a radio scheduler. |
| src/audio/mixer.js | Existing master, effects, engines, ambience, menu, music buses; wake on user gesture. |
| src/core/input/options.js, src/ui/settings-rows.js | Existing settings; extend, do not replace. |
| src/config/fighters.js | hellblock, sawtooth, pallbearer, gallows, guttermaw, greasetrap. |
| docs/ROSTER-22-IMPLEMENTATION-PLAN.md, docs/ROSTER-22-FIGHTERS-A.md, docs/ROSTER-22-FIGHTERS-B.md, docs/ROSTER-22-SECRET-BOSSES.md | Expansion specs; extend voices as fighters land. |
| docs/SOUNDS.md, docs/MUSIC.md, assets/music/README.md, .gitignore | Private source packs; no wholesale redistribution. |
| docs/RADIO_EXPANSION.md, docs/RADIO_VOLUME_2.md | ZIP-based radio expansions; document assets/radio/manifest.json, src/audio/radio.js, tools/test-radio.mjs and merge-radio-expansion.py; these files are NOT tracked at HEAD. |
| tools/test-audio.mjs | Requires local SFX and music; checks recipes, cues, engine, full match sim. |
| tools/check.mjs | Max 299 lines per text file, 120 chars/code line, no circular/broken imports. |

Source links: https://github.com/DocDamage/Rustfang/tree/main/src/audio ,
https://github.com/DocDamage/Rustfang/tree/main/docs ,
https://github.com/DocDamage/Rustfang/blob/main/tools/test-audio.mjs ,
https://github.com/DocDamage/Rustfang/blob/main/tools/check.mjs .

### Completion rules

* Re-audit current local branch before implementation, respecting user modifications and AGENTS.md.
* Preserve original recordings, file names, engine logic, event timing, controls, character appearance,
  and all music. No runtime ML. Offline assets only. Do not replace SFX/music indiscriminately.
* Real LibriVox and Hacker Public Radio tracks from the private radio ZIPs are not synthetic.
  Do not convert these hosts, modify their manifest hashes, remove credits or relicense recordings.
* No automatic claim that a file is synthetic based on filename or classifier. Explicit provenance
  and owner approval required. Unknowns remain blocked and listed.
* ChatGPT conversational Voice Mode has noncommercial and standalone redistribution restrictions.
  Do not ship converted Voice Mode audio. Independently generate NEW speech from original authorized
  scripts, not restricted audio as source/reference. Different generators may have different terms.
  See https://openai.com/policies/service-terms/ (Voice Conversations).
* Only original fictional/synthetic personas or speaker recordings with documented conversion and
  commercial-use consent; no imitation of real actors, DJs or celebrities. Keep watermarks intact.
* Mixed programmes containing music require original authorized isolated speech stems. Do not
  reconstruct protected music. Maintain existing music playback, rights and credits separately.
* No fake recordings/silence. A bad take remains an explicit failed job; original fallback remains
  for development. Release requires approved voice output for every in-scope item.
* This external handoff exceeds 299 lines; split repo docs into smaller files, and keep code under
  299 lines and 120 columns when implementing. No changes pushed by this audit.

## B. Toolchain: all recommended repos

| Repository | Role | License/check |
|---|---|---|
| https://github.com/LAION-AI/chatterbox-voice-conversion | Humaneness speech-to-speech primary | Apache-2.0 repo; Humaneness weights CC BY 4.0, existing Chatterbox MIT notices. |
| https://github.com/QwenLM/Qwen3-TTS | Original voice design and consistent TTS | Apache-2.0; verify chosen model card. |
| https://github.com/resemble-ai/chatterbox | Expressive speech alternate, Turbo paralinguistic tags | MIT repo; retired research, isolate and pin. |
| https://github.com/Plachtaa/seed-vc | Alternate zero-shot VC | GPL-3.0, archived; verify weights. |
| https://github.com/myshell-ai/OpenVoice | Tone-color transfer alternate | MIT V1/V2; does not itself fix emotion/pacing. |
| https://github.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI | Optional custom model training | MIT code; authorized training data and checkpoints only. |
| https://github.com/resemble-ai/resemble-enhance | Optional restoration of damaged speech | Check code/weight license; not acting correction. |
| https://github.com/index-tts/index-tts | Optional exact timing/emotion model | Check model-use terms before commercial use. |
| https://github.com/SYSTRAN/faster-whisper | Transcribe and QA content/timing | MIT code; verify selected model. |
| https://github.com/spotify/pedalboard | Optional mechanical/radio effects | GPLv3; keep offline, do not link into MIT game. |
| https://github.com/FFmpeg/FFmpeg | Decode, time-fit, master, export, probe | LGPL default/GPL optional; verify build. |

Model and API references checked:
- https://github.com/LAION-AI/chatterbox-voice-conversion/tree/main/humaneness_voice_converter
- https://huggingface.co/laion/Humaneness-Voice-Converter
- https://github.com/QwenLM/Qwen3-TTS/blob/main/README.md
- https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign
- https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-Base
- https://huggingface.co/ResembleAI/chatterbox-turbo
- https://github.com/SYSTRAN/faster-whisper
- https://ffmpeg.org/ffmpeg-filters.html
- https://github.com/FFmpeg/FFmpeg/blob/master/LICENSE.md

Core routes: authorized existing voice -> Humaneness or Qwen regeneration; actual procedural
nonverbal cue -> newly recorded or authorized expressive performance; radio -> new scripts/Qwen.
Do not stack all models. Optional engines are A/B alternatives, not dependencies of the game.
Humaneness benchmark is proxy-based and partly training-overlapping; it trades some speaker similarity
for expressiveness. Must independently audition Rustfang clips. None of these guarantee human realism.

## C. File architecture and offline setup

~~~text
tools/voice/
  inventory.py          # local scan and SHA256
  export-recipes.mjs    # exact old procedural sounds for A/B
  design.py             # original speaker references
  qwen_take.py          # new speech worker
  chatter_take.py       # optional expressive worker
  media.py              # DSP and QA
  asr.py                # speech verification
  batch.py              # approved jobs -> audition candidates
  publish.py            # explicit reviewed takes -> versioned runtime assets
  radio_jobs.py         # original fictional DJ links and ads, station catalog
  assemble_radio.py     # long-form / multi-speaker timed assembly
  test_voice.py
src/audio/voice-remaster.js
src/audio/radio-links.js
tools/test-voice-runtime.mjs
.voice-work/             # private sources, snapshots, references, receipts, approvals
assets/voice-remaster/   # private approved runtime files and manifest
~~~

Append .gitignore (existing assets/sfx and assets/music protections remain):
~~~gitignore
.voice-work/
assets/voice-remaster/
assets/radio/
__pycache__/
~~~

Windows PowerShell from Rustfang root:
~~~powershell
git status --short
git rev-parse HEAD
node tools/check.mjs
nvidia-smi
ffmpeg -version
ffprobe -version
New-Item -ItemType Directory -Force .voice-work | Out-Null
py -3.12 -m venv .voice-work/qwen
$Q = ".voice-work/qwen/Scripts/python.exe"
& $Q -m pip install --upgrade pip
& $Q -m pip install qwen-tts soundfile huggingface_hub
& $Q -c "import torch; print(torch.__version__,torch.cuda.is_available())"
& $Q -m pip freeze | Set-Content .voice-work/qwen-lock.txt
py -3.12 -m venv .voice-work/qa
$A = ".voice-work/qa/Scripts/python.exe"
& $A -m pip install faster-whisper soundfile
& $A -m pip freeze | Set-Content .voice-work/qa-lock.txt
git clone https://github.com/LAION-AI/chatterbox-voice-conversion.git .voice-work/hvc
git -C .voice-work/hvc rev-parse HEAD | Set-Content .voice-work/hvc-commit.txt
~~~

Install correct CUDA-enabled torch/torchaudio wheels following https://pytorch.org/get-started/locally/
in each environment; do not assume pip picked CUDA. Humaneness snapshot tested upstream on Python
3.13 / PyTorch 2.9.1; install its humaneness_voice_converter/requirements.txt and follow model card
for chatterbox-tts==0.1.7 --no-deps (isolated env). Native Windows may require WSL2. Keep Qwen,
HVC, Chatterbox and QA environments separate. For Chatterbox Turbo use Python 3.11/pip install
chatterbox-tts in separate env, record model and package version. Use verified FFmpeg binary
with libvorbis/loudnorm. Hugging Face CLI download:
~~~powershell
hf download Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign --local-dir .voice-work/models/design
hf download Qwen/Qwen3-TTS-12Hz-1.7B-Base --local-dir .voice-work/models/base
hf download laion/Humaneness-Voice-Converter --local-dir .voice-work/models/hvc
hf download Systran/faster-whisper-small --local-dir .voice-work/models/asr
~~~

For production resolve each actual snapshot commit SHA from provider and use --revision SHA.
Record revisions, hashes, notices, executable paths, env freeze, FFmpeg version and source licenses in
.voice-work/locks. No invented pins. Set HF_HUB_OFFLINE=1 after downloading. 12 GB RTX 3060: one
GPU model/process at a time, CPU int8 ASR, brief clips, SDPA first, no automatic multi-model load.
Budget 35 GB temporary disk initially; benchmark VRAM/time on actual workstation. WSL2 path
translation must be explicit if worker runs in Linux. Run all paths in repo root.

## D. Inventory and exact synthetic SFX audit

**tools/voice/inventory.py**
~~~python
from pathlib import Path
import hashlib, json, os, subprocess

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".voice-work"
AUDIO = {".wav", ".mp3", ".ogg", ".opus", ".flac", ".m4a", ".aac", ".aiff"}
SKIP = {".git", ".voice-work", "node_modules", "vendor", "__pycache__", "voice-remaster"}

def sha(path):
    h = hashlib.sha256()
    with Path(path).open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()

def inside(rel):
    p = (ROOT / rel).resolve()
    if not p.is_relative_to(ROOT.resolve()):
        raise ValueError(f"path escapes repo: {rel}")
    return p

def write_json(path, obj):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(obj, indent=2, ensure_ascii=False), encoding="utf-8")
    tmp.replace(path)

def classify(rel):
    if rel.startswith(("assets/sfx/", "assets/music/")):
        return "protected_pack_or_music"
    if rel.startswith("assets/radio/"):
        return "radio_review_required"
    return "unknown_review_required"

def inventory():
    rows = []
    for base, dirs, names in os.walk(ROOT, followlinks=False):
        dirs[:] = [d for d in dirs if d not in SKIP and not d.startswith(".")]
        for name in sorted(names):
            p = Path(base) / name
            if p.is_symlink() or p.suffix.lower() not in AUDIO:
                continue
            rel = p.relative_to(ROOT).as_posix()
            rows.append({"path": rel, "sha256": sha(p), "bytes": p.stat().st_size,
                         "classification": classify(rel), "approved": False})
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    write_json(WORK / "inventory.json", {"head": head, "files": rows})
    print(f"Inventoried {len(rows)} files; all require approval")

if __name__ == "__main__":
    inventory()
~~~

**tools/voice/export-recipes.mjs** — identical bank.js RNG seed; these oscillator recordings are audition
references, not intelligible speech conditioning inputs.

~~~javascript
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { RECIPES } from '../../src/audio/recipes/recipes.js';
import { RATE } from '../../src/audio/synth/kit.js';
import { createRng } from '../../src/core/rng.js';

const root = fileURLToPath(new URL('../../.voice-work/recipes/', import.meta.url));
mkdirSync(root, { recursive: true });
const keys = ['roar', 'chuckle', 'mutter', 'ghost1', 'ghost2', 'scream1',
  'scream2', 'scream3', 'yelp1', 'yelp2', 'gulp', 'burp'];
const rows = [];
for (const name of keys) {
  if (typeof RECIPES[name] !== 'function') throw new Error('Recipe changed: ' + name);
  const v = RECIPES[name](createRng(name.length * 977 + name.charCodeAt(0)));
  const b = Buffer.alloc(44 + 2 * v.length);
  b.write('RIFF'); b.writeUInt32LE(b.length - 8, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36);
  b.writeUInt32LE(2 * v.length, 40);
  for (let i = 0; i < v.length; i++) {
    if (!Number.isFinite(v[i])) throw new Error(name + ' invalid sample');
    b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v[i])) * 32767), 44 + 2 * i);
  }
  writeFileSync(join(root, name + '.wav'), b);
  rows.push({ name, seconds: v.length / RATE });
}
writeFileSync(join(root, 'index.json'), JSON.stringify(rows, null, 2));
console.log('Exported', rows.length, 'exact procedural references');
~~~

| Key | Original seconds | Final direction |
|---|---:|---|
| roar | 1.50 | Forceful natural roar, subtle mechanical layer only after clean take. |
| chuckle | .95 | Four natural low chuckles; retain 1.24s knuckle cue delay. |
| mutter | 1.05 | Unintelligible authentic murmur; no invented story words. |
| ghost1, ghost2 | 1.00, 1.10 | Distinct breath-led spectral wails. |
| scream1/2/3 | .80, .95, 1.10 | Three different adult startled vocalizations. |
| yelp1/2 | .26, .24 | Short nonverbal reaction; timing critical. |
| gulp, burp | .50, 1.00 | Optional A/B hybrid, keep mechanical effect where intended. |

Do not convert strain/groan/orderUp/win/lose/go/countdown/engine/horn as speech. Core ten slots
must be reviewed; two hybrid optional with reason recorded. Capture authorized real nonverbal
performances using M-Audio AIR 192 6 / dry mic, or audition genuinely original synthetic takes.
TTS is unreliable for screams and grunts. No fake spoken descriptions of screams. If a model
fails, get a proper recorded take instead. For nonverbal QA use human audition, exact duration and
peak; no ASR test. Preserve fallback until approved.

