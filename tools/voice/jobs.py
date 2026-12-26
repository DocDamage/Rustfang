"""Compile immutable, resumable audition and production job definitions."""
import hashlib
import json
import re
from itertools import groupby
from pathlib import Path

from inventory import WORK, sha, write_json


def read(name, default=None):
    path = WORK / name
    return json.loads(path.read_text(encoding="utf-8-sig")) if path.is_file() else default


def canonical(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True,
                                     separators=(",", ":")).encode("utf-8")).hexdigest()


def reference_source(persona, audition):
    references = read("reference-candidates.json" if audition else "reference-approvals.json", {})
    ref = references.get(persona, {})
    path = Path(ref.get("file", "")).resolve()
    if not path.is_relative_to(WORK) or not path.is_file() or not ref.get("text"):
        return None
    digest = sha(path)
    if not audition and (digest != ref.get("sha256") or not ref.get("reviewer")):
        return None
    return {"reference": str(path), "reference_sha256": digest, "reference_text": ref["text"]}


DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
TENS = {8: "eighty", 9: "ninety"}


def station_spelling(line):
    if not line["key"].startswith("radio-id-"):
        return None
    match = re.match(r"^(\d{2,3})\.(\d) FM\. (.+)$", line["text"])
    if not match:
        return None
    high, low, script = match.groups()
    if len(high) == 3:
        whole = " ".join("oh" if digit == "0" else DIGITS[int(digit)] for digit in high)
    elif int(high[0]) in TENS:
        whole = TENS[int(high[0])]
        if high[1] != "0":
            whole += " " + DIGITS[int(high[1])]
    else:
        return None
    return f"{whole} point {DIGITS[int(low)]} F M. {script}"


def jobs_for(rows, config, audition, retry=False, takes=2):
    candidates, blocked = [], []
    base = "auditions" if audition else "takes"
    expanded = []
    for line in rows:
        if line.get("turns"):
            for index, turn in enumerate(line["turns"]):
                expanded.append({**line, **turn, "parent": line["key"], "turn": index,
                                 "key": line["key"] + "-turn-" + str(index)})
        else:
            expanded.append(line)
    for line in expanded:
        if line["kind"] != "synthetic":
            continue
        if audition and line["delivery"] not in {"speech", "radio"}:
            continue
        if not audition and (line.get("decision") != "replace" or line.get("permission") != "commercial-approved"):
            blocked.append(line["id"])
            continue
        if not line.get("text"):
            blocked.append(line["id"])
            continue
        ref = reference_source(line.get("persona"), audition)
        if not ref:
            blocked.append(line["id"])
            continue
        for take in range(takes):
            job = {**ref, "key": line["key"], "coverage_id": line["id"], "text": line["text"],
                   "source_sha256": line["source_sha256"], "evidence_sha256": None if audition else line.get("evidence_sha256"),
                   "seed": 184321 + take * 931, "style": "radio" if line["category"] in {"dj", "ad"} else "dry",
                   "category": line["category"], "station": line.get("station"), "delivery": line["delivery"],
                   "persona": line["persona"], "kind": "speech", "max_seconds": 12, "config": config["lock_id"],
                   "model": config["qwen_model_dir"], "dtype": config["qwen_dtype"], "take": take}
            if config.get("batch_size", 1) > 1:
                job["batch_size"] = config["batch_size"]
            if line.get("parent"):
                job["parent"] = line["parent"]
                job["turn"] = line["turn"]
                job["max_seconds"] = line["end"] - line["start"]
            spoken = line.get("spoken") or station_spelling(line)
            if spoken:
                job["spoken"] = spoken
            if line.get("slot"):
                job["slot"] = line["slot"]
            candidates.append(job)
    size = config.get("batch_size", 1)
    work = []
    if size == 1:
        for job in candidates:
            identify(job, base)
            if due(job, retry):
                work.append(job)
    else:
        by_voice = lambda job: job["reference"]
        for _, voice in groupby(sorted(candidates, key=by_voice), key=by_voice):
            rows = list(voice)
            for start in range(0, len(rows), size):
                pack = rows[start:start + size]
                membership = canonical(pack)
                for job in pack:
                    job["batch_membership"] = membership
                    identify(job, base)
                if any(due(job, retry) for job in pack):
                    work.extend(pack)
    return work, blocked


def identify(job, base):
    job["id"] = canonical(job)
    job["folder"] = str(WORK / base / job["id"])


def due(job, retry):
    folder = Path(job["folder"])
    return not load_receipt(job) and (retry or not (folder / "error.json").exists())


def load_receipt(job):
    p = Path(job["folder"])
    receipt = p / "receipt.json"
    clip = p / "play.ogg"
    if receipt.is_file() and clip.is_file():
        prior = json.loads(receipt.read_text(encoding="utf-8"))
        if prior.get("job") == job and prior.get("sha256") == sha(clip):
            return prior
    return None


def queue(jobs, config):
    path = WORK / "queue.json"
    write_json(path, {"config": config, "jobs": jobs})
    return path
