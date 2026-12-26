# M. RTX 3060 12 GB local-only production profile

Target workstation: Windows 11 Pro, RTX 3060 desktop (12 GB dedicated VRAM), i5-14600K,
48 GB system RAM. These are engineering targets, not reported benchmarks. No cloud voice API,
hosted TTS, telemetry upload, internet inference or required runtime ML. Internet is allowed
only for initial installation, licensed model downloads and explicit dependency updates.
Once snapshots and environments are installed, the whole pipeline must run with networking
disabled. Never send game scripts, references, private recordings or generated voices away.

## M1. Model choices and hardware budgets

| Stage | Local engine | Strategy |
|---|---|---|
| Original persona creation | Qwen3-TTS 1.7B VoiceDesign | BF16, SDPA, one persona at a time; save approved dry references. |
| Production dialogue / narrator / DJ / ads | Qwen3-TTS 1.7B Base | Single utterance at a time; quality-first if measured within budget. |
| Reduced-memory speech | Qwen3-TTS 0.6B Base | Official smaller model; same approved reference+transcript; audition identity and quality. |
| Existing approved dry synthetic speech | Humaneness VC (optional) | One short clip, one consented/original voice reference, isolated worker. If too heavy or poor quality, regenerate from authorized script with Qwen. |
| Expressive alternatives | Chatterbox Turbo (optional) | Cache weights locally; test actual VRAM and offline load. No requirement to install all optional engines. |
| Speech verification | faster-whisper small, CPU INT8 | Local snapshot, no GPU contention. |
| Mastering / assembly / encoding | FFmpeg, soundfile, CPU | 48 kHz output, preserve exact cue/cinematic budgets; long shows streamed. |
| Runtime | Existing Three.js/Web Audio | Only rendered audio; GPU available for the game itself. |

Official upstream Qwen documents both 1.7B and 0.6B Base checkpoints and the voice-clone API:
https://github.com/QwenLM/Qwen3-TTS
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign
https://github.com/LAION-AI/chatterbox-voice-conversion/tree/main/humaneness_voice_converter
https://github.com/SYSTRAN/faster-whisper

No tested RTX 3060-specific peak is claimed. Model parameter size is not total memory usage:
codecs, attention/KV cache, temporary tensors, driver and Windows desktop also consume memory.
Use actual measurements to select engine and maximum chunk length.

### Hard operating profile

- One GPU worker at a time. Close game, editor GPU previews and unrelated CUDA programs during
  offline renders; do not attempt model inference while playtesting.
- Target peak process reserved VRAM at most 9.5 GiB; monitor system dedicated GPU memory and
  leave at least 1.5 GiB free. If the idle baseline leaves less than 9.5 GiB of usable space, lower
  the process budget. Do not allow Windows shared RAM paging to disguise a VRAM failure.
- Start BF16 with SDPA, fallback FP16 only after checking model output for NaNs and accuracy.
  No mandatory FlashAttention compile, no unverified quantization toolchains or mixed providers.
- Default batch size 1. Chunk dialogue and DJ/ad scripts at natural clause boundaries, starting
  around 3–8 seconds of speech; measure longer up to 15–20s only after passing stress tests.
  Long ads/shows/cinematics: split into speaker turns, preserve exact timing and assemble on CPU.
- Model lifetime: one subprocess per job initially. Optional persistent worker with a queue grouped
  by model/persona only after smoke tests; no simultaneous HVC, design and base models in VRAM.
  Release process after each group; CPU ASR and FFmpeg may run sequentially.
- Set a configurable temporary disk budget (start with 60 GB free, verify snapshots plus actual
  source/candidate sizes; long archives can require much more). Use SSD for models and work.
- Record real wall time, output audio seconds, peak allocated and reserved memory, minimum free
  system VRAM, model revision, torch/driver versions, precision, chunk length and RTF
  (render seconds / output seconds) for each tested route. No made-up throughput numbers.

## M2. Install and pin on the actual Windows machine

Follow part C for the isolated environments. Install CUDA-capable PyTorch using the official
selector https://pytorch.org/get-started/locally/ and a driver compatible with the selected wheel.
Verify `nvidia-smi` and `torch.cuda.is_available()` before production. Python and package versions
must come from the actual tested dependencies. Native Windows preferred; WSL2 Ubuntu is an
acceptable local-only fallback for an engine that cannot install natively. Do not pass raw Windows
paths to Linux subprocesses. Keep model directories on a local SSD.

Download the official 0.6B Base snapshot in addition to the part C snapshots; set revision to
the exact approved commit obtained from the model repository, not a fabricated value.

~~~powershell
# From Rustfang root; after creating Qwen environment from part C.
$Q = ".voice-work/qwen/Scripts/python.exe"
& $Q -c "import torch; print(torch.__version__,torch.version.cuda,torch.cuda.get_device_name(0))"
& $Q -m pip freeze | Set-Content .voice-work/qwen-lock.txt
# Use the actual resolved model commit in the production lock.
& ".voice-work/qwen/Scripts/hf.exe" download Qwen/Qwen3-TTS-12Hz-0.6B-Base --local-dir .voice-work/models/base-small
$env:HF_HUB_OFFLINE = "1"
$env:TRANSFORMERS_OFFLINE = "1"
$env:HF_HUB_DISABLE_TELEMETRY = "1"
$env:DO_NOT_TRACK = "1"
$env:CUDA_VISIBLE_DEVICES = "0"
nvidia-smi --query-gpu=name,memory.total,memory.used,memory.free,driver_version --format=csv
~~~

Repeat downloads with --revision and persist the resolved revision and actual file hashes in the
lock receipt for release. Download artifacts before disabling network. Chatterbox's from_pretrained
may normally fetch weights: pre-cache exact revisions or use the installed version's supported
local loader and verify offline. Never silently re-enable internet on missing weights.

## M3. Executable preflight and representative inference

**tools/voice/gpu_smoke.py** — actual local Qwen inference, not a simulated benchmark. Reuse
the approved reference and exact transcript from part E; for VoiceDesign use the separate
design worker and instrument it with the same checks. Use the same local model path in production.

~~~python
import argparse, json, os, time
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"
os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"

import torch
import soundfile as sf
import numpy as np
from qwen_tts import Qwen3TTSModel

GIB = 1024 ** 3

def main():
    p = argparse.ArgumentParser()
    for key in ("model", "reference", "ref-text", "text", "out", "receipt"):
        p.add_argument("--" + key, required=True)
    p.add_argument("--budget-gib", type=float, default=9.5)
    p.add_argument("--dtype", choices=("bf16", "fp16"), default="bf16")
    a = p.parse_args()
    if not Path(a.model).is_dir() or not Path(a.reference).is_file():
        raise ValueError("required local model or approved reference absent")
    if not torch.cuda.is_available():
        raise RuntimeError("CUDA not available; install compatible CUDA torch")
    if a.dtype == "bf16" and not torch.cuda.is_bf16_supported():
        raise RuntimeError("BF16 unavailable; test FP16 explicitly")
    dtype = torch.bfloat16 if a.dtype == "bf16" else torch.float16
    free, total = torch.cuda.mem_get_info()
    budget = min(a.budget_gib * GIB, free - 1.5 * GIB)
    if budget <= 0:
        raise RuntimeError("no memory budget; close other GPU workloads")
    torch.cuda.set_per_process_memory_fraction(budget / total, 0)
    torch.cuda.reset_peak_memory_stats()
    torch.manual_seed(1234)
    t = time.perf_counter()
    model = Qwen3TTSModel.from_pretrained(str(Path(a.model).resolve()),
                device_map="cuda:0", dtype=dtype, attn_implementation="sdpa")
    with torch.inference_mode():
        prompt = model.create_voice_clone_prompt(ref_audio=a.reference,
                                                   ref_text=a.ref_text,
                                                   x_vector_only_mode=False)
        wavs, sr = model.generate_voice_clone(text=a.text, language="English",
                                              voice_clone_prompt=prompt)
    torch.cuda.synchronize()
    elapsed = time.perf_counter() - t
    wave = np.asarray(wavs[0])
    if not wave.size or not np.all(np.isfinite(wave)) or np.max(np.abs(wave)) < 1e-5:
        raise RuntimeError("invalid or silent waveform")
    peak_reserved = torch.cuda.max_memory_reserved()
    if peak_reserved > budget:
        raise RuntimeError("VRAM budget exceeded")
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    if out.exists():
        raise FileExistsError(out)
    sf.write(out, wave, sr, subtype="PCM_24")
    report = {"gpu": torch.cuda.get_device_name(0), "torch": torch.__version__,
              "cuda": torch.version.cuda, "model": str(Path(a.model).resolve()),
              "dtype": a.dtype, "peak_reserved_gib": peak_reserved / GIB,
              "peak_allocated_gib": torch.cuda.max_memory_allocated() / GIB,
              "budget_gib": budget / GIB, "elapsed_s": elapsed,
              "audio_s": len(wave) / sr, "rtf": elapsed / (len(wave) / sr)}
    Path(a.receipt).write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report))

if __name__ == "__main__":
    main()
~~~

Test a short character reaction, normal dialogue, announcer projection, long DJ paragraph (split),
and a multi-speaker fictional ad. Run the smoke command with each model, using genuine reviewed
local reference/transcript and scripts. Monitor dedicated memory externally in a second terminal
while each worker runs; PyTorch allocator statistics alone do not cover every allocation.

~~~powershell
nvidia-smi --query-gpu=timestamp,memory.used,memory.free,utilization.gpu --format=csv -lms 500
~~~

Record sampled minimum free memory alongside receipts. Close the monitor after rendering.
Instrument production workers with the same budget, waveform checks and timing. Apply
`torch.cuda.set_per_process_memory_fraction` where compatible and external memory monitoring for
all GPU routes; an unsupported allocator or upstream worker must still pass external stress tests.
Never claim peak memory from model parameter sizes.

## M4. Real fallback and resume policy

Extend engines.json with `qwen_model_dir`, `qwen_dtype`, `gpu_budget_gib`,
`max_chunk_seconds` and engine/revision identifiers. Use the tested snapshot from the profile
instead of hard-coded models/base in batch.py; preserve selected model and precision in receipt.
Add --dtype and --budget-gib to qwen_take.py using the same validation as gpu_smoke.py. Enforce
duration bounds in the preparation stage, not by truncating generated speech. A failed job
never publishes a partial or stale output.

If a CUDA out-of-memory error or external memory-budget violation occurs:
1. Stop and exit the GPU subprocess; verify VRAM is recovered. Persist diagnostic and failed ID.
2. Retry only after lowering chunk size at a natural text boundary and preserving alignment.
3. If 1.7B Base still fails, audition 0.6B Base on the same reference. Select an approved quality
   profile and create a new candidate ID with the changed model revision. Lock persona to the
   chosen model across the corpus unless explicitly auditioned. Never silently switch speakers.
4. If VoiceDesign 1.7B cannot fit, use another approved original synthetic reference or a
   consented locally recorded reference. 0.6B Base clones references; it is not VoiceDesign.
5. If HVC cannot fit, use the authorized script-based local Base regeneration route, or keep a
   blocked job until approved material exists. Optional engines are not required for completion.
6. For nonverbal reactions, use approved actual performances or expressive local model takes
   that pass human audition. No fake spoken labels, no cloud fallback, no claim of completion
   if a required vocal asset is still missing.

Maintain a durable per-job status ledger with input digests, model/config hash, candidate IDs,
errors and timestamps. On restart, skip only fully approved, hash-matching outputs; resume all
failed or pending items. Stop after repeated OOM to avoid thrashing. Do not overwrite approvals.

## M5. Acceptance on Doc's actual workstation

- First-run install and download may use the network; then disconnect network/deny outbound
  access and demonstrate the entire inventory-to-render-to-ASR-to-assembly-to-publish chain.
- Test all voice categories from part L offline; a successful one-line smoke test is insufficient.
  Run a representative 30+ item mixed corpus and repeated jobs across all required production
  routes, including the longest permitted chunks. Record peak VRAM, RTF, output durations,
  CPU/RAM/disk and failed jobs. No OOM, no hidden model downloads, no shared GPU memory reliance.
- Run the full discovered corpus using only qualified routes and approved recordings/scripts;
  preserve quality and exact identity. Verify 100% coverage via part L before release.
- Runtime: serve the game locally with network disabled except loopback; use local copies of
  existing runtime dependencies if the game currently loads Three.js/CDN resources remotely.
  Verify no speech/model/voice API requests, no GPU model process and no old-synthetic fallback.
- Target 60 FPS with all voice features enabled; compare matched scenes to the existing game.
  Test every station, all fighter forms, modes, cinematics, dialogue and announcements with
  actual new assets. Record measured results; do not assert a guaranteed frame rate.

The plan was edited without access to this physical GPU or the private local audio library.
Actual VRAM headroom, throughput, quality and complete asset coverage require the above local
acceptance evidence. No model inference or game execution is claimed by this documentation change.
