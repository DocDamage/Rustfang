"""Higher throughput audition path, bounded to one GPU process and measured per batch."""
import argparse
from itertools import groupby
import json
import os
from pathlib import Path
from time import perf_counter

from inventory import sha, write_json
from jobs import load_receipt
from media import master

for key in ("HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE", "HF_HUB_DISABLE_TELEMETRY", "DO_NOT_TRACK"):
    os.environ[key] = "1"


def save(job, audio, rate, torch, sf, np, metrics):
    folder = Path(job["folder"])
    folder.mkdir(parents=True, exist_ok=True)
    raw = folder / "raw.wav"
    ogg = folder / "play.ogg"
    waveform = np.asarray(audio)
    seconds = len(waveform) / rate
    if not np.isfinite(waveform).all() or not 0.08 < seconds <= job["max_seconds"]:
        raise ValueError("invalid or out-of-budget utterance")
    sf.write(raw, waveform, rate, subtype="PCM_24")
    result = master(raw, folder / "master.wav", ogg, style=job["style"], kind=job["kind"])
    write_json(folder / "receipt.json", {"job": job, "sha256": sha(ogg), "stats": result, **metrics,
                                         "gpu": torch.cuda.get_device_name(0)})
    (folder / "error.json").unlink(missing_ok=True)
    print(f"{job['key']}: {seconds:.2f}s {metrics['peak_reserved_gib']:.2f} GiB", flush=True)


def synth(config, jobs):
    import numpy as np
    import soundfile as sf
    import torch
    from qwen_tts import Qwen3TTSModel

    gib = 1024**3
    free, total = torch.cuda.mem_get_info()
    budget = min(config["gpu_budget_gib"] * gib, free - 1.5 * gib)
    if budget < 3 * gib:
        raise RuntimeError("Insufficient free CUDA memory")
    torch.cuda.set_per_process_memory_fraction(budget / total)
    model = Qwen3TTSModel.from_pretrained(config["qwen_model_dir"], device_map="cuda:0",
                                           dtype=torch.bfloat16, attn_implementation="sdpa")
    size = config["batch_size"]
    if not 1 <= size <= 4:
        raise RuntimeError("Unqualified batch size")
    by_ref = lambda item: item["reference"]
    for path, group in groupby(sorted(jobs, key=by_ref), key=by_ref):
        rows = list(group)
        od = sha(path)
        if any(row["reference_sha256"] != od for row in rows):
            raise ValueError("reference hash changed")
        prompt = model.create_voice_clone_prompt(ref_audio=path, ref_text=rows[0]["reference_text"])
        for _, members in groupby(rows, key=lambda row: row["batch_membership"]):
            batch = list(members)
            if len(batch) > size:
                raise ValueError("batch exceeds qualified size")
            start = perf_counter()
            torch.manual_seed(batch[0]["seed"])
            torch.cuda.reset_peak_memory_stats()
            waveforms, rate = model.generate_voice_clone(
                text=[row.get("spoken", row["text"]) for row in batch], language=["English"] * len(batch),
                voice_clone_prompt=prompt * len(batch), max_new_tokens=231)
            torch.cuda.synchronize()
            peak = torch.cuda.max_memory_reserved()
            if peak > budget:
                raise RuntimeError(f"GPU peak was {peak / gib} GiB")
            metrics = {"peak_reserved_gib": peak / gib, "wall_seconds": perf_counter() - start,
                       "batch_members": [row["id"] for row in batch]}
            for row, audio in zip(batch, waveforms, strict=True):
                if load_receipt(row):
                    continue
                try:
                    save(row, audio, rate, torch, sf, np, metrics)
                except (ValueError, OSError) as exc:
                    write_json(Path(row["folder"]) / "error.json", {"error": str(exc)})
                    print(f"{row['key']} rejected: {exc}", flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("queue", type=Path)
    args = cli.parse_args()
    data = json.loads(args.queue.read_text(encoding="utf-8"))
    synth(data["config"], data["jobs"])
