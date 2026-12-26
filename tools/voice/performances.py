"""Render expressive original nonverbal auditions against the existing fixed cue lengths."""
import argparse
import os
import time

from inventory import WORK, sha, write_json
from jobs import canonical, read
from media import master

CUES = {
    "roar": ("Raaah!", "A forceful sustained adult roar that starts hard and releases with an exhale", "robot"),
    "chuckle": ("Ha ha ha ha.", "A warm, low, quiet four-beat chuckle, spontaneous and dry", "robot"),
    "mutter": ("Mm. Hm, mm.", "A quiet garbled murmur with breath and indistinct vowel sounds", "robot"),
    "ghost1": ("Ooooh.", "A soft ghostly falling vowel like air escaping, with no words spoken", "ghost"),
    "ghost2": ("Aaaaah.", "A rising breathy wail that settles slowly, with no spoken words", "ghost"),
    "scream1": ("Ah!", "A startled adult high reaction scream, brief and genuine, not a spoken description", "dry"),
    "scream2": ("Waaah!", "A sharp adult descending surprise scream, shocked rather than comic laughing", "dry"),
    "scream3": ("Aaaah!", "A sustained adult startled scream, a short sharp attack and breathy drop", "dry"),
    "yelp1": ("Ah!", "An extremely short startled adult vocal yelp, higher register, no words", "dry"),
    "yelp2": ("Uh!", "An extremely short low adult vocal startle, a yelp, immediately stop, no words", "dry"),
    "gulp": ("Gulp.", "A quiet exaggerated swallowing noise with no speaking, as short as you can", "robot"),
    "burp": ("Brrp.", "A short low guttural belching noise with no speaking", "robot"),
}


def crop(audio, rate, seconds, np):
    length = round(rate * seconds)
    padded = np.pad(np.asarray(audio, dtype="float32"), (0, length))
    peak = np.max(np.abs(padded))
    if peak < 0.002 or not np.all(np.isfinite(padded)):
        raise ValueError("silent or invalid performance")
    active = np.flatnonzero(np.abs(padded) > peak * 0.045)
    start = max(0, int(active[0]) - round(rate * 0.009))
    if active[-1] - start > length:
        # Keep the transient or vowel peak inside a short, edited performance window.
        power = np.cumsum(np.square(padded, dtype=np.float64))
        energy = power[length:] - power[:-length]
        start = max(start, int(np.argmax(energy)))
    clip = padded[start:start + length].copy()
    fade = min(len(clip) // 8, max(1, round(rate * 0.018)))
    clip[:fade] *= np.linspace(0, 1, fade)
    clip[-fade:] *= np.linspace(1, 0, fade)
    return clip


def render(takes=2):
    for key in ("HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE", "HF_HUB_DISABLE_TELEMETRY", "DO_NOT_TRACK"):
        os.environ[key] = "1"
    import numpy as np
    import soundfile as sf
    import torch
    from qwen_tts import Qwen3TTSModel

    config = read("engines.json")
    units = {row["key"]: row for row in read("discovery.json")["items"] if row["delivery"] == "recipe"}
    limit = 1024**3
    free, total = torch.cuda.mem_get_info()
    budget = min(config["gpu_budget_gib"] * limit, free - 1.5 * limit)
    if budget < 3 * limit:
        raise RuntimeError("Insufficient free CUDA memory")
    torch.cuda.set_per_process_memory_fraction(budget / total)
    model = Qwen3TTSModel.from_pretrained(str(WORK / "models" / "design"), device_map="cuda:0",
                                           dtype=torch.bfloat16, attn_implementation="sdpa")
    approvals = read("approvals.json", {}) if takes > 2 else {}
    for key, (syllables, description, style) in CUES.items():
        row = units[key]
        if row["kind"] != "synthetic" or row["id"] in approvals:
            continue
        for take in range(takes):
            job = {"key": key, "coverage_id": row["id"], "source_sha256": row["source_sha256"],
                   "kind": "nonverbal", "category": "combat", "delivery": "recipe", "style": style,
                   "config": config["lock_id"], "take": take, "seconds": row["seconds"],
                   "text": description, "persona": key, "syllables": syllables}
            job["id"] = canonical(job)
            folder = WORK / "performances" / job["id"]
            ogg = folder / "play.ogg"
            prior = read(str((folder / "receipt.json").relative_to(WORK)), {})
            if prior and ogg.is_file() and sha(ogg) == prior["sha256"]:
                continue
            folder.mkdir(parents=True, exist_ok=True)
            start = time.perf_counter()
            torch.manual_seed(99481 + take * 7231)
            torch.cuda.reset_peak_memory_stats()
            try:
                audio, rate = model.generate_voice_design(text=syllables, language="English",
                                                           instruct=description + ", dry close microphone")
                torch.cuda.synchronize()
                peak = torch.cuda.max_memory_reserved()
                if peak > budget:
                    raise RuntimeError("GPU memory limit exceeded")
                clip = crop(audio[0], rate, job["seconds"], np)
                raw = folder / "raw.wav"
                sf.write(raw, clip, rate, subtype="PCM_24")
                stats = master(raw, folder / "master.wav", ogg, style=style, kind="nonverbal", seconds=job["seconds"])
                write_json(folder / "receipt.json", {"job": job, "sha256": sha(ogg), "stats": stats,
                                                      "peak_reserved_gib": peak / limit,
                                                      "wall_seconds": time.perf_counter() - start})
                print(f"Nonverbal {key} take {take + 1}: {stats['seconds']:.2f}s", flush=True)
            except (ValueError, OSError) as exc:
                write_json(folder / "error.json", {"error": str(exc)})
                print(f"Nonverbal {key} take {take + 1} rejected: {exc}", flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--takes", type=int, choices=(2, 3, 4, 5, 6), default=2)
    render(cli.parse_args().takes)
