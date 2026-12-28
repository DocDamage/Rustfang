"""Offline, single-GPU worker. A bad candidate does not destroy good takes."""
import argparse
import json
import os
import time
from pathlib import Path

from inventory import sha, write_json
from media import master

for flag in ("HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE", "HF_HUB_DISABLE_TELEMETRY", "DO_NOT_TRACK"):
    os.environ[flag] = "1"


def render(config, jobs):
    import numpy as np
    import soundfile as sf
    import torch
    from qwen_tts import Qwen3TTSModel

    if not torch.cuda.is_available():
        raise RuntimeError("CUDA unavailable")
    limit = 1024**3
    free, total = torch.cuda.mem_get_info()
    budget = min(config["gpu_budget_gib"] * limit, free - 1.5 * limit)
    if budget < 3 * limit:
        raise RuntimeError("Insufficient free CUDA memory")
    torch.cuda.set_per_process_memory_fraction(budget / total)
    dtype = {"bf16": torch.bfloat16, "fp16": torch.float16}[config["qwen_dtype"]]
    model = Qwen3TTSModel.from_pretrained(config["qwen_model_dir"], device_map="cuda:0",
                                           dtype=dtype, attn_implementation="sdpa")
    prompts = {}
    for job in jobs:
        folder = Path(job["folder"])
        folder.mkdir(parents=True, exist_ok=True)
        raw, wav, ogg = (folder / file for file in ("raw.wav", "master.wav", "play.ogg"))
        try:
            ref = job["reference"]
            if sha(ref) != job["reference_sha256"]:
                raise ValueError("Reference changed after compilation")
            if ref not in prompts:
                prompts[ref] = model.create_voice_clone_prompt(ref_audio=ref, ref_text=job["reference_text"])
            started = time.perf_counter()
            torch.manual_seed(job["seed"])
            torch.cuda.reset_peak_memory_stats()
            speech, rate = model.generate_voice_clone(text=job.get("spoken", job["text"]), language="English",
                                                       voice_clone_prompt=prompts[ref])
            audio = np.asarray(speech[0])
            torch.cuda.synchronize()
            seconds = len(audio) / rate
            if not np.all(np.isfinite(audio)) or seconds < 0.08 or seconds > job["max_seconds"]:
                raise ValueError("Invalid audio or utterance outside cue time")
            peak = torch.cuda.max_memory_reserved()
            if peak > budget:
                raise RuntimeError("GPU memory limit exceeded")
            sf.write(raw, audio, rate, subtype="PCM_24")
            stats = master(raw, wav, ogg, style=job["style"], seconds=job.get("seconds"), kind=job["kind"])
            write_json(folder / "receipt.json", {
                "job": job, "sha256": sha(ogg), "stats": stats, "gpu": torch.cuda.get_device_name(0),
                "peak_reserved_gib": peak / limit, "wall_seconds": time.perf_counter() - started,
            })
            print(f"{job['id']} {seconds:.2f}s {peak / limit:.2f} GiB", flush=True)
        except torch.cuda.OutOfMemoryError:
            write_json(folder / "error.json", {"error": "CUDA out of memory", "retry": "qualify a smaller model"})
            raise
        except (OSError, ValueError, RuntimeError) as exc:
            write_json(folder / "error.json", {"error": str(exc)})
            print(f"{job['id']} rejected: {exc}", flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("queue", type=Path)
    args = cli.parse_args()
    data = json.loads(args.queue.read_text(encoding="utf-8"))
    render(data["config"], data["jobs"])
