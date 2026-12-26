"""Index the actual checkout and keep unknown source provenance visible in the work report."""
import hashlib
import json
import subprocess

from inventory import ROOT, WORK, inventory, sha, write_json

GROUPS = ("character", "combat", "announcer", "cinematic", "dj", "ad", "other-radio", "misc")
KINDS = {"human", "music", "nonvocal", "synthetic"}


def read(path, fallback):
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else fallback


def add_script(rows, line):
    key = line["key"]
    rows.append({
        "id": key, "category": line["category"], "source_sha256": line["source_sha256"],
        "kind": "synthetic", "text": line["text"], "persona": line["persona"],
        "locale": line["locale"], "delivery": line["delivery"], "key": key,
        "station": line.get("station"), "slot": line.get("slot"),
        "spoken": line.get("spoken"), "turns": line.get("turns"),
        "seconds": line.get("seconds"),
    })


def add_recipe(rows, recipe):
    path = WORK / "recipes" / (recipe["name"] + ".wav")
    hybrid = recipe["name"] in {"gulp", "burp"}
    rows.append({
        "id": "recipe:" + recipe["name"], "category": "combat",
        "source_sha256": sha(path), "kind": "nonvocal" if hybrid else "synthetic",
        "delivery": "recipe", "key": recipe["name"], "source": str(path),
        "route": "performance", "seconds": recipe["seconds"],
        "hybrid": recipe["name"] in {"gulp", "burp"},
    })


def add_media(rows, stream):
    path = stream["path"]
    category = "other-radio" if path.startswith("assets/radio/") else "misc"
    rows.append({
        "id": "media:" + path, "category": category, "source_sha256": stream["sha256"],
        "kind": "unknown", "key": path, "source": path, "delivery": "media",
    })


def review(row, decisions):
    evidence = decisions.get(row["id"], {})
    digest = evidence.get("evidence_sha256")
    record = WORK / "evidence" / (str(digest) + ".json")
    if (not isinstance(digest, str) or len(digest) != 64 or
            any(ch not in "0123456789abcdef" for ch in digest)):
        return False
    if evidence.get("source_sha256") != row["source_sha256"] or not record.is_file() or sha(record) != digest:
        return False
    if evidence.get("kind") not in KINDS or (row["kind"] != "unknown" and row["kind"] != evidence["kind"]):
        return False
    row["kind"] = evidence["kind"]
    row["evidence_sha256"] = digest
    row["reviewer"] = evidence.get("reviewer")
    row["decision"] = evidence.get("decision")
    row["permission"] = evidence.get("permission")
    return bool(row["reviewer"])


def prepare():
    for script in ("export-recipes.mjs", "export-lines.mjs"):
        subprocess.run(["node", str(ROOT / "tools" / "voice" / script)], cwd=ROOT, check=True)
    state = inventory()
    rows = []
    for line in read(WORK / "live-scripts.json", []):
        add_script(rows, line)
    for recipe in read(WORK / "recipes" / "index.json", []):
        add_recipe(rows, recipe)
    for source in state["files"]:
        add_media(rows, source)
    decisions = read(WORK / "source-reviews.json", {})
    blocked = []
    for row in rows:
        if not review(row, decisions):
            blocked.append({"id": row["id"], "why": "provenance and source digest require review"})
    counts = {group: len([row for row in rows if row["category"] == group]) for group in GROUPS}
    snapshot = hashlib.sha256(json.dumps(rows, sort_keys=True).encode("utf-8")).hexdigest()
    categories = [{"category": group, "status": "present" if count else "unreviewed", "count": count}
                  for group, count in counts.items()]
    write_json(WORK / "discovery.json", {"snapshot_sha256": snapshot, "categories": categories, "items": rows})
    write_json(WORK / "discovery-report.json", {"counts": counts, "blocked": blocked, "head": state["head"]})
    print(f"Discovered {len(rows)} distinct voice/media sources, {len(blocked)} without reviewed provenance")
    return rows


if __name__ == "__main__":
    prepare()
