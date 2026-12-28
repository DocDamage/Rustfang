"""Assemble complete scripted radio spots from reviewed, digest-matched voice turns."""
import argparse
from collections import defaultdict
import shutil

from asr import wer
from assemble_radio import combine
from inventory import WORK, sha, write_json
from jobs import canonical, read
from review_takes import normalize


def select_turns(base):
    groups = defaultdict(list)
    for path in sorted((WORK / base).glob("*/receipt.json")):
        rec = read(str(path.relative_to(WORK)))
        if "parent" not in rec["job"]:
            continue
        clip = path.with_name("play.ogg")
        asr = read(str(path.with_name("asr.json").relative_to(WORK)), {})
        if not clip.is_file() or sha(clip) != rec["sha256"] or asr.get("sha256") != rec["sha256"]:
            continue
        expected = normalize(rec["job"]["text"])
        if wer(expected, normalize(asr.get("text", ""))) > 0.08:
            continue
        key = (rec["job"]["parent"], rec["job"]["turn"])
        groups[key].append((rec, clip))
    return groups


def assemble(base):
    source = read("discovery.json")
    lock = read("engines.json")["lock_id"]
    groups = select_turns(base)
    count = 0
    for row in source["items"]:
        turns = row.get("turns")
        if not turns:
            continue
        selected = []
        for index, timing in enumerate(turns):
            for rec, clip in groups[(row["key"], index)]:
                if rec["job"]["source_sha256"] != row["source_sha256"]:
                    continue
                if rec["stats"]["seconds"] <= timing["end"] - timing["start"]:
                    selected.append({"file": str(clip.relative_to(WORK)), "sha256": rec["sha256"],
                                     "start": timing["start"], "end": timing["end"]})
                    break
        if len(selected) != len(turns):
            continue
        job = {"key": row["key"], "coverage_id": row["id"], "source_sha256": row["source_sha256"],
               "kind": "speech", "category": row["category"], "delivery": row["delivery"],
               "config": lock, "persona": "ensemble", "take": 0, "text": row["text"], "segments": selected}
        job["id"] = canonical(job)
        folder = WORK / base / job["id"]
        job["folder"] = str(folder)
        previous = read(str((folder / "receipt.json").relative_to(WORK)), {})
        target = folder / "play.ogg"
        if previous and target.is_file() and sha(target) == previous["sha256"]:
            continue
        plan = WORK / "assembly-plans" / (job["id"] + ".json")
        write_json(plan, {"id": job["id"], "seconds": row["seconds"], "segments": selected})
        combine(plan)
        assembly = WORK / "assembled" / job["id"]
        result = read(str((assembly / "assembly.json").relative_to(WORK)))
        folder.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(assembly / "play.ogg", target)
        write_json(folder / "receipt.json", {"job": job, "stats": result["stats"], "sha256": result["sha256"]})
        count += 1
    print(f"Assembled {count} new digest-checked radio skits")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("folder", choices=("auditions", "takes"))
    assemble(parser.parse_args().folder)
