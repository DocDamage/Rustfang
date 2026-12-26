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
