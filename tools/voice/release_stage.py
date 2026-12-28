"""Write a private candidate revision. Promote only a fully reconciled, tested release."""
import argparse
import json
from collections import Counter
import math
from pathlib import Path
import shutil
from subprocess import CalledProcessError

from inventory import SOURCE, WORK, sha, write_json
from jobs import read
from media import loudness, probe, run

TABLE = {"recipe": "recipes", "speech": "speech", "radio": "radio", "media": "media"}
GROUPS = {"character", "combat", "announcer", "cinematic", "dj", "ad", "other-radio", "misc"}


def evidence_exists(digest):
    if not isinstance(digest, str) or len(digest) != 64 or any(c not in "0123456789abcdef" for c in digest):
        return False
    proof = WORK / "evidence" / (digest + ".json")
    return proof.is_file() and sha(proof) == digest


def receipt(pick):
    folder = pick["folder"]
    location = (WORK / folder).resolve()
    if not location.is_relative_to(WORK) or location.parent.name not in {"auditions", "takes", "performances"}:
        raise ValueError("candidate path escaped voice production folder")
    r = read(str((location / "receipt.json").relative_to(WORK)))
    ogg = location / "play.ogg"
    return r, ogg


def select(item, approval, lock_id):
    selected, audio = receipt(approval)
    job = selected["job"]
    tracked_ref = job.get("reference")
    if tracked_ref and (not Path(tracked_ref).is_file() or sha(tracked_ref) != job.get("reference_sha256")):
        raise ValueError("voice reference changed")
    digest = selected["sha256"]
    if (approval["sha256"] != digest or sha(audio) != digest or not approval.get("reviewer")
            or not approval.get("content_ok") or job["config"] != lock_id
            or job["coverage_id"] != item["id"] or job["source_sha256"] != item["source_sha256"]
            or job["delivery"] != item["delivery"] or job["key"] != item["key"]):
        raise ValueError("stale, mismatched, or unapproved take")
    return selected, audio


def immutable_copy(source, root, digest):
    destination = root / (digest + ".ogg")
    if destination.is_file():
        if sha(destination) != digest:
            raise ValueError("immutable file digest differs")
    else:
        pending = destination.with_suffix(".tmp")
        shutil.copyfile(source, pending)
        if sha(pending) != digest:
            raise ValueError("copy did not match approved audio")
        pending.replace(destination)


def media_check(audio, stats, target_seconds):
    seconds, channels = probe(audio)
    details = run(["ffprobe", "-v", "error", "-select_streams", "a:0",
                   "-show_entries", "stream=codec_name,sample_rate", "-of", "json", audio])
    codec = json.loads(details.stdout)["streams"][0]
    if codec.get("codec_name") != "vorbis" or codec.get("sample_rate") != "48000":
        raise ValueError("release audio requires 48 kHz Ogg Vorbis")
    if (channels != 1 or abs(seconds - stats["seconds"]) > 0.025 or
            target_seconds is not None and abs(seconds - target_seconds) > 0.025):
        raise ValueError("encoded clip duration or channel count did not match")
    levels = loudness(audio)
    peak = float(levels["input_tp"])
    if not math.isfinite(peak) or peak > -1:
        raise ValueError("decoded audio failed true peak gate")
    run(["ffmpeg", "-nostdin", "-v", "error", "-i", audio, "-f", "null", "-"])
    return seconds


def stage():
    discovery = read("discovery.json")
    engine = read("engines.json")
    approvals = read("approvals.json", {})
    group_reviews = read("category-reviews.json", {})
    manifest = {"schema": 1, **{table: {} for table in TABLE.values()}}
    output = WORK / "stage"
    output.mkdir(exist_ok=True)
    previous_path = output / "manifest.json"
    previous_report = read("staged-report.json", {})
    previous = (read("stage/manifest.json", {}) if previous_path.is_file()
                and previous_report.get("manifest_sha256") == sha(previous_path) else {})
    coverage, blocked = {}, {}
    for item in discovery["items"]:
        ident = item["id"]
        try:
            reviewed = evidence_exists(item.get("evidence_sha256")) and bool(item.get("reviewer"))
            if reviewed and item["kind"] in {"music", "human", "nonvocal"} and item["decision"] == "preserve":
                coverage[ident] = {"decision": "preserve", "source_sha256": item["source_sha256"]}
                continue
            if item["kind"] != "synthetic" or not reviewed or item["decision"] != "replace":
                raise ValueError("source decision or provenance missing")
            if item.get("permission") != "commercial-approved" or ident not in approvals:
                raise ValueError("reviewed selection missing")
            r, audio = select(item, approvals[ident], engine["lock_id"])
            table_name = TABLE[item["delivery"]]
            table = manifest[table_name]
            key = item["key"]
            if key in table:
                raise ValueError("duplicate runtime slot")
            digest = r["sha256"]
            prior = previous.get(table_name, {}).get(key, {})
            seconds = prior.get("seconds")
            target = item.get("seconds")
            checked = (prior.get("file") == digest + ".ogg" and isinstance(seconds, (int, float))
                       and (target is None or abs(seconds - target) <= 0.025))
            if not checked:
                seconds = media_check(audio, r["stats"], target)
            immutable_copy(audio, output, digest)
            entry = {"file": digest + ".ogg", "seconds": seconds, "text": item.get("text", "")}
            if item["delivery"] == "radio":
                entry.update({"slot": item["slot"], "station": item["station"]})
            table[key] = entry
            coverage[ident] = {"decision": "replace", "source_sha256": item["source_sha256"],
                               "table": TABLE[item["delivery"]], "key": key, "sha256": digest}
        except (CalledProcessError, FileNotFoundError, KeyError, TypeError, ValueError) as exc:
            blocked[ident] = str(exc)
    counts = Counter(row["category"] for row in discovery["items"])
    for group in GROUPS:
        review = group_reviews.get(group, {})
        status = "present" if counts[group] else "absent-reviewed"
        if review.get("status") != status or not evidence_exists(review.get("evidence_sha256")):
            blocked["category:" + group] = "coverage group has no evidence-backed review"
    state = {"snapshot_sha256": discovery["snapshot_sha256"], "manifest_sha256": "",
             "coverage": coverage, "blocked": blocked, "counts": dict(counts)}
    write_json(output / "manifest.json", manifest)
    state["manifest_sha256"] = sha(output / "manifest.json")
    write_json(WORK / "staged-report.json", state)
    print(f"Staged {sum(len(manifest[name]) for name in TABLE.values())} clips. Outstanding: {len(blocked)}")
    return output, state


def promote(output, report):
    tests = read("passed-runtime-cases.json", {})
    if report["blocked"] or tests.get("manifest_sha256") != report["manifest_sha256"]:
        raise RuntimeError("The staged revision has outstanding reviews or no matching runtime test")
    for key, row in report["coverage"].items():
        if row["decision"] == "replace" and tests.get("clips", {}).get(key) != row["sha256"]:
            raise RuntimeError(f"Staged voice has no playback verification: {key}")
    destination = SOURCE / "assets" / "voice-remaster"
    destination.mkdir(parents=True, exist_ok=True)
    manifest = read("stage/manifest.json")
    for entries in (manifest[name] for name in TABLE.values()):
        for entry in entries.values():
            filename = entry["file"]
            immutable_copy(output / filename, destination, filename.removesuffix(".ogg"))
    write_json(destination / "manifest.json", manifest)
    write_json(WORK / "release-report.json", report)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--promote", action="store_true")
    args = parser.parse_args()
    output, report = stage()
    if args.promote:
        promote(output, report)
