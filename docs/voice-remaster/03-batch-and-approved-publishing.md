## G. Job manifest, approval boundary and conversion batch

> **Mandatory update:** Apply [complete voice coverage (L)](07-complete-voice-coverage.md) and
> [RTX 3060 offline profile (M)](08-rtx3060-local-production.md). Those sections override
> narrower scope, blanket pack exclusions, hard-coded models and weaker release checks below.


Private .voice-work/jobs.json is an array. Every job requires id, kind (speech/nonverbal),
route (qwen/hvc/chatter/performance), provenance, permission ("commercial-approved"), evidence
(relative local permission/license record) and evidence_sha256, delivery ("recipe", "media", or "radio"), logical
key (original recipe ID, source relative media path, or new radio segment ID), style, text for
speech; optional seconds. For source and reference, supply relative path plus sha256. For
qwen, reference transcript required. For HVC, an existing approved synthetic DRY single-speaker
file and target reference required, plus exact script. Performance route copies an approved real
or original synthetic take for mastering (particularly nonverbal). No source for Qwen new original
script. Never put restricted voice output in approved inputs. For qwen regeneration of an existing
line, use script not restricted audio; catalog original asset identity separately and record legal
basis. Approve every job before rendering; approve candidate hash separately before publication.

Config .voice-work/engines.json contains local absolute executable paths for qwen_python,
hvc_python, chatter_python, qa_python (only those selected), lock_id (SHA256 of dependency/model
lock manifest created during setup). Real config built from actual workstations, no invented paths.
The following code enforces approved source/reference hashes and surfaces all errors; it is not a
license oracle: owner must actually review evidence.

**tools/voice/batch.py**
~~~python
import argparse, json, re, shutil, sys
from pathlib import Path
from inventory import ROOT, WORK, sha, inside, write_json
from media import master, run, ffmpeg, probe

RECIPE_KEYS = {"roar", "chuckle", "mutter", "ghost1", "ghost2", "scream1", "scream2",
               "scream3", "yelp1", "yelp2", "gulp", "burp"}
ID = re.compile(r"^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$")
HEX = re.compile(r"^[a-f0-9]{64}$")
def checked(job, key):
    p = inside(job[key])
    if sha(p) != job[key + "_sha256"]:
        raise ValueError(f"{key} changed")
    return p

def verify(j):
    if not ID.fullmatch(j["id"]) or j["permission"] != "commercial-approved":
        raise ValueError("invalid id or permission")
    if j["provenance"] not in {"original-script", "licensed-synthetic", "consented-performance"}:
        raise ValueError("source provenance not permitted")
    if not inside(j["evidence"]).is_file():
        raise ValueError("missing actual evidence")
    if sha(inside(j["evidence"])) != j["evidence_sha256"]:
        raise ValueError("permission evidence changed")
    if j["kind"] not in {"speech", "nonverbal"}:
        raise ValueError("unknown kind")
    if j["kind"] == "speech" and not j.get("text", "").strip():
        raise ValueError("missing transcript")
    if j["delivery"] == "recipe" and j["key"] not in RECIPE_KEYS:
        raise ValueError("not an approved vocal recipe")
    if j["delivery"] == "media":
        if j["key"].startswith(("assets/music/", "assets/sfx/")):
            raise ValueError("protected path")
        if not j.get("original_sha256") or sha(inside(j["key"])) != j["original_sha256"]:
            raise ValueError("original media missing/changed")
    if j["delivery"] not in {"recipe", "radio", "media"}:
        raise ValueError("unknown delivery")
    if j["delivery"] == "radio" and not ID.fullmatch(j["key"]):
        raise ValueError("invalid radio id")
    for key in ("source", "reference"):
        if key in j:
            if j[key].startswith(("assets/music/", "assets/sfx/")):
                raise ValueError("protected pack/music not a voice input")
            checked(j, key)
    if j["route"] in {"hvc", "performance"} and "source" not in j:
        raise ValueError("missing source")
    if j["route"] in {"qwen", "hvc", "chatter"} and "reference" not in j:
        raise ValueError("missing approved reference")
    if j["route"] == "qwen" and (j["kind"] != "speech" or not j.get("ref_text")):
        raise ValueError("Qwen requires text/reference transcript")
    if j["route"] not in {"qwen", "hvc", "chatter", "performance"}:
        raise ValueError("unsupported processing route")
    if j["route"] == "hvc" and j["kind"] != "speech":
        raise ValueError("HVC requires actual speech")

def render(j, cfg):
    verify(j)
    d = WORK / "takes" / j["id"]
    d.mkdir(parents=True, exist_ok=True)
    approval_file = WORK / "approvals.json"
    if approval_file.exists() and j["id"] in json.loads(approval_file.read_text(encoding="utf-8-sig")):
        raise ValueError("candidate already reviewed; create new job id")
    raw, wav, ogg = (d / n for n in ("raw.wav", "master.wav", "play.ogg"))
    # Remove stale outputs so model failure cannot masquerade as success.
    for p in (raw, wav, ogg, d / "receipt.json"):
        p.unlink(missing_ok=True)
    route = j["route"]
    tool = ROOT / "tools/voice"
    if route == "performance":
        src = checked(j, "source")
        if probe(src)[1] != 1:
            raise ValueError("source not isolated mono")
        ffmpeg(src, raw)
    elif route == "qwen":
        run([cfg["qwen_python"], tool / "qwen_take.py", "--model", WORK / "models/base",
             "--reference", checked(j, "reference"), "--ref-text", j["ref_text"],
             "--text", j["text"], "--seed", j.get("seed", 1234), "--out", raw])
    elif route == "chatter":
        run([cfg["chatter_python"], tool / "chatter_take.py",
             "--reference", checked(j, "reference"), "--text", j["text"], "--out", raw])
    elif route == "hvc":
        source = checked(j, "source")
        if probe(source)[1] != 1:
            raise ValueError("source not isolated mono")
        dry = d / "source.wav"
        ffmpeg(source, dry)
        run([cfg["hvc_python"], WORK / "hvc/humaneness_voice_converter/infer.py",
             "--model-dir", WORK / "models/hvc", "--source", dry,
             "--target", checked(j, "reference"), "--output", raw])
    stats = master(raw, wav, ogg, j.get("style", "dry"), j["kind"], j.get("seconds"))
    if j["kind"] == "speech":
        run([cfg["qa_python"], tool / "asr.py", "--model", WORK / "models/asr",
             "--file", ogg, "--expected", j["text"], "--out", d / "asr.json"])
    receipt = {"job": j, "lock_id": cfg["lock_id"], "sha256": sha(ogg), "stats": stats,
               "approved": False}
    write_json(d / "receipt.json", receipt)
    return receipt

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--jobs", default=str(WORK / "jobs.json"))
    p.add_argument("--only", action="append")
    a = p.parse_args()
    cfg = json.loads((WORK / "engines.json").read_text(encoding="utf-8-sig"))
    if not HEX.fullmatch(cfg["lock_id"]):
        raise ValueError("missing model/environment lock hash")
    jobs = json.loads(Path(a.jobs).read_text(encoding="utf-8-sig"))
    ids = [j["id"] for j in jobs]
    if len(ids) != len(set(ids)):
        raise ValueError("duplicate job ids")
    report = []
    for j in jobs:
        if a.only and j["id"] not in a.only:
            continue
        try:
            render(j, cfg)
            report.append({"id": j["id"], "status": "awaiting-listen"})
        except Exception as e:
            report.append({"id": j["id"], "status": "failed", "error": str(e)})
    write_json(WORK / "batch-report.json", report)
    if not report or any(r["status"] == "failed" for r in report):
        sys.exit(1)
if __name__ == "__main__":
    main()
~~~

Run 3–4 takes by creating unique job ids with same logical key and distinct seeds/references;
listen to raw and processed, shortlist, approve exact candidate digest. Do not run all engines
on same clip automatically. For long-form voice, first transcribe authorized isolated speech,
review script/timestamp per speaker, split 3–20s phrase chunks. Do not introduce words, change
delivery timing or remove jokes. For timed jobs measure original duration and enforce seconds.
A source file with mixed SFX/music is blocked unless original dry stems available.
Resume: retain approved receipts and never rerender their IDs; new takes use new IDs.
Production optimization: amortize Qwen/HVC initialization by grouping jobs per model in a
persistent subprocess after reference implementation works; do not have multiple GPU models resident.

## H. Publish approved candidates without changing originals

Manual reviewer saves private .voice-work/approvals.json, object mapping candidate job ID to a record
with sha256 (exact approved digest), reviewer (nonblank), decision "approved", and content_ok true.
The actual approval is a user review, not auto-generated by QA. Publish only explicitly approved
hashes. Store asset bytes under hash-derived immutable filenames; atomically replace manifest last.
If any failure occurs keep previous manifest active. Re-publish lists ALL approved currently selected
takes, not a delta; copy previous manifest to private backup for rollback. No deleting old files until
explicit retention decision.

**tools/voice/publish.py**
~~~python
import json, shutil, time
from inventory import ROOT, WORK, sha, write_json
from batch import verify, ID

def main():
    approvals = json.loads((WORK / "approvals.json").read_text(encoding="utf-8-sig"))
    if not approvals:
        raise ValueError("no approved takes")
    dst = ROOT / "assets/voice-remaster"
    dst.mkdir(parents=True, exist_ok=True)
    manifest = {"schema": 1, "recipes": {}, "media": {}, "radio": {}}
    audit = []
    for job_id, a in sorted(approvals.items()):
        if not ID.fullmatch(job_id):
            raise ValueError("invalid id")
        if a["decision"] != "approved" or not a["content_ok"] or not a["reviewer"].strip():
            raise ValueError("missing reviewer approval")
        d = WORK / "takes" / job_id
        r = json.loads((d / "receipt.json").read_text(encoding="utf-8"))
        j, source = r["job"], d / "play.ogg"
        verify(j)
        digest = sha(source)
        if digest != r["sha256"] or digest != a["sha256"]:
            raise ValueError("take changed after approval")
        group = {"recipe": "recipes", "media": "media", "radio": "radio"}[j["delivery"]]
        if j["key"] in manifest[group]:
            raise ValueError("multiple approved versions for logical key")
        name = digest + ".ogg"
        out = dst / name
        if out.exists():
            if sha(out) != digest:
                raise ValueError("immutable asset hash conflict")
        else:
            tmp = out.with_suffix(".tmp")
            shutil.copyfile(source, tmp)
            if sha(tmp) != digest:
                raise ValueError("copy corrupted")
            tmp.replace(out)
        entry = {"file": name, "seconds": r["stats"]["seconds"], "text": j.get("text", "")}
        if group == "radio":
            if j["category"] not in {"id", "link", "ad", "return", "weather", "traffic", "comedy"}:
                raise ValueError("invalid radio category")
            if j["station"] != "*" and not ID.fullmatch(j["station"]):
                raise ValueError("invalid station")
            entry.update(category=j["category"], station=j["station"], brand=j.get("brand"))
            for key in ("beforeTrack", "afterTrack"):
                if j.get(key):
                    entry[key] = j[key]
        manifest[group][j["key"]] = entry
        audit.append({"receipt": r, "approval": a})
    old = dst / "manifest.json"
    if old.exists():
        backup = WORK / "backups" / f"manifest-{time.time_ns()}.json"
        backup.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(old, backup)
    write_json(WORK / "release-receipts.json", audit)
    write_json(old, manifest)
    print("Published", len(audit), "approved assets; originals untouched")

if __name__ == "__main__":
    main()
~~~

