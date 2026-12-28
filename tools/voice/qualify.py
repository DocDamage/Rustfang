"""Qualify both local production models using an original synthetic reference."""
import os
import subprocess

from inventory import ROOT, WORK, sha, write_json
from jobs import read

FLAGS = {flag: "1" for flag in ("HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE",
                               "HF_HUB_DISABLE_TELEMETRY", "DO_NOT_TRACK")}


def check(config):
    receipts = WORK / "qualification"
    receipts.mkdir(exist_ok=True)
    reference = read("reference-candidates.json", {})["till"]
    digest = sha(reference["file"])
    previous = read("qualification/session.json", {})
    known = previous.get("lock") == config["lock_id"] and previous.get("reference") == digest
    for name in ("base", "base-small"):
        wav = receipts / (name + ".wav")
        evidence = receipts / (name + ".json")
        tested = read("qualification/" + name + ".json", {})
        digest_match = previous.get("variants", {}).get(name) == sha(wav) if wav.is_file() else False
        if known and digest_match and tested.get("audio_s"):
            continue
        if wav.is_file():
            wav.replace(receipts / (name + "-previous.wav"))
        env = {**os.environ, **FLAGS}
        subprocess.run([config["qwen_python"], "-u", str(ROOT / "tools/voice/gpu_smoke.py"),
                        "--model", str(WORK / "models" / name), "--reference", reference["file"],
                        "--ref-text", reference["text"], "--text", "Step right up!", "--out", str(wav),
                        "--receipt", str(evidence), "--dtype", config["qwen_dtype"],
                        "--budget-gib", str(config["gpu_budget_gib"])], check=True, cwd=ROOT, env=env)
    write_json(receipts / "session.json", {"lock": config["lock_id"], "reference": digest,
                                          "variants": {key: sha(receipts / (key + ".wav"))
                                                       for key in ("base", "base-small")}})


if __name__ == "__main__":
    check(read("engines.json"))
