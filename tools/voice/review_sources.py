"""Record reproducible source decisions for known categories, leaving unproven assets pending."""
import argparse

from inventory import SOURCE, WORK, sha, write_json
from jobs import read


def record(evidence):
    work = WORK / "evidence"
    temporary = work / "record.tmp"
    write_json(temporary, evidence)
    digest = sha(temporary)
    final = work / (digest + ".json")
    if final.is_file():
        temporary.unlink()
    else:
        temporary.replace(final)
    return digest


def archive_tracks():
    import json

    path = SOURCE / "assets/radio/manifest.json"
    data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
    return {"assets/radio/" + track["file"]: track for station in data.get("stations", [])
            for track in station["tracks"]}


def classify(row, archives, albums):
    ident, kind, key = row["id"], row["kind"], row["key"]
    if row["delivery"] == "recipe" and kind == "nonvocal" and key in {"gulp", "burp"}:
        return "nonvocal", "preserve", "Intentional hybrid Grease Trap effect retained per the voice sound audit"
    if kind == "synthetic" and row["delivery"] in {"recipe", "speech", "radio"}:
        return "synthetic", "replace", "Original game voice slot or newly authored original Rustfang script"
    if ident.startswith("media:") and key in archives:
        track = archives[key]
        if track.get("sha256") == row["source_sha256"] and all(
                track.get(k) for k in ("creator", "rights_basis", "source_page", "license")):
            audio_kind = track["kind"]
            if audio_kind in {"complete spoken-word reading", "full podcast episode",
                              "podcast program (branding omitted)"}:
                evidence = {k: track[k] for k in ("creator", "kind", "source_page", "rights_basis", "license")}
                return "human", "preserve", evidence
    if ident.startswith("media:") and key in albums:
        return "music", "preserve", "Exact local file in the game's authored music album catalog"
    return None


def apply(authority):
    discovery = read("discovery.json")
    archives = archive_tracks()
    albums = set(read("music-paths.json", []))
    decisions = read("source-reviews.json", {})
    authored = 0
    for item in discovery["items"]:
        approved = classify(item, archives, albums)
        if not approved:
            continue
        kind, decision, basis = approved
        evidence = {"id": item["id"], "source_sha256": item["source_sha256"], "basis": basis,
                    "decision": decision, "kind": kind, "authority": authority}
        decisions[item["id"]] = {"source_sha256": item["source_sha256"],
                                  "evidence_sha256": record(evidence), "kind": kind,
                                  "decision": decision, "reviewer": "Codex, delegated audio production",
                                  "permission": "commercial-approved" if decision == "replace" else "preserve"}
        authored += 1
    write_json(WORK / "source-reviews.json", decisions)
    print(f"Recorded evidence-based source decisions for {authored} items")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--authority", required=True)
    apply(parser.parse_args().authority)
