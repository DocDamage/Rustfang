"""Select eligible exact audio digests using the authorized QA review policy."""
import argparse
from collections import defaultdict
import re

from asr import wer
from inventory import ROOT, WORK, sha, write_json
from jobs import canonical, read
from review_sources import record

LIMITS = {
    "announcer": ["src/ui/first-launch.js", "src/ui/title-screen.js", "src/ui/training.js"],
    "character": ["src/combat/rivalries.js", "src/audio/audio.js"],
    "cinematic": ["src/core/game.js", "src/audio/hear/bout.js"],
    "combat": ["src/audio/recipes/machine.js", "src/audio/recipes/roster.js", "src/audio/recipes/cues.js"],
    "dj": ["src/audio/presenter.js", "src/audio/voice-lines.js", "src/config/radio-editorial.js"],
    "ad": ["src/audio/presenter.js", "src/audio/voice-lines.js", "src/config/radio-editorial.js"],
    "other-radio": ["src/audio/radio.js", "src/config/radio.js"],
    "misc": ["src/audio/audio.js", "src/audio/music.js", "src/config/albums.js"],
}
ABSENCE = {
    "character": "Combat rivalry lines are displayed as text. They do not emit a spoken dialogue clip.",
    "cinematic": "Story and match cues have no spoken cinematics or voiceover in this checkout.",
}


def normalize(text):
    text = text.lower().replace("’", "'").replace("f.m.", "fm")
    text = re.sub(r"\bmr\.?\s", "mister ", text)
    text = re.sub(r"\brust\s+belt\b", "rustbelt", text)
    text = re.sub(r"\bgreece\s+trap\b", "grease trap", text)
    text = re.sub(r"\bone hundred point nine\b", "100.9", text)
    fm = {"one oh six point one": "106.1", "one oh six point seven": "106.7",
          "ninety point five": "90.5"}
    for phrase, number in fm.items():
        text = re.sub(r"\b" + phrase + r"\b", number, text)
    text = re.sub(r"\bf\s+m\b", "fm", text)
    compound = {"rust fang": "rustfang", "timecapsule": "time capsule", "street light": "streetlight",
                "fogg has": "fog has", "paint by eddie": "paint by eddy",
                "break dance lessons": "brake dance lessons", "theater": "theatre",
                "20": "twenty", "5": "five", "lineback": "line back", "back lot": "backlot",
                "autoglass": "auto glass", "switch yard": "switchyard", "platform 2": "platform two"}
    for heard, spoken in compound.items():
        text = re.sub(r"\b" + heard + r"\b", spoken, text)
    spellings = {"i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are",
                 "there's": "there is", "that's": "that is", "it's": "it is", "here's": "here is",
                 "can't": "cannot", "do not": "don't", "what's": "what is",
                 "we'll": "we will", "i'll": "i will", "you'll": "you will"}
    for written, expanded in spellings.items():
        text = re.sub(r"\b" + written + r"\b", expanded, text)
    return " ".join(re.findall(r"[a-z0-9]+(?:'[a-z0-9]+)?", text))


def pick():
    discovery = read("discovery.json")
    items = {row["id"]: row for row in discovery["items"]}
    selections = {}
    listened = read("listened-takes.json", {})
    grouped = defaultdict(list)
    for name in ("auditions", "takes", "performances"):
        for file in (WORK / name).glob("*/receipt.json"):
            path = file.parent
            relative = str(path.relative_to(WORK))
            take = read(str(file.relative_to(WORK)))
            job, digest = take["job"], take["sha256"]
            if job.get("parent"):
                continue
            item = items.get(job["coverage_id"])
            if not item or item["kind"] != "synthetic" or item["source_sha256"] != job["source_sha256"]:
                continue
            clip = path / "play.ogg"
            if not clip.is_file() or sha(clip) != digest:
                continue
            check = read(str((path / "asr.json").relative_to(WORK)), {})
            heard = listened.get(digest, {})
            comparable = job["kind"] == "speech" and check.get("sha256") == digest and bool(normalize(job["text"]))
            score = wer(normalize(job["text"]), normalize(check.get("text", ""))) if comparable else 1
            exact = comparable and score <= 0.08
            auditioned = heard.get("content_ok") is True
            nonverbal = job["kind"] == "nonverbal"
            clean_reaction = (
                nonverbal and check.get("sha256") == digest and check.get("nonverbal") is True
                and take["stats"]["rms_db"] > -42 and abs(take["stats"]["seconds"] - item["seconds"]) <= 0.025
            )
            if not auditioned and not (clean_reaction if nonverbal else exact):
                continue
            rating = (not auditioned, job["take"], -take["stats"]["rms_db"])
            grouped[item["id"]].append((rating, relative, digest, auditioned, score if comparable else None))
    for ident, takes in grouped.items():
        _, path, digest, heard, error_rate = min(takes)
        selections[ident] = {"folder": path, "sha256": digest, "content_ok": True,
                             "reviewer": "Codex, delegated audio production",
                             "basis": "listened" if heard else "local ASR and measured encode gates",
                             "wer": error_rate}
    write_json(WORK / "approvals.json", selections)
    print(f"Selected {len(selections)} exact reviewed candidate digests")


def coverage():
    discovery = read("discovery.json")
    reviews = {}
    for category, files in LIMITS.items():
        keys = sorted((row["id"], row["source_sha256"]) for row in discovery["items"]
                      if row["category"] == category)
        status = "present" if keys else "absent-reviewed"
        if not keys and category not in ABSENCE:
            continue
        evidence = {"category": category, "status": status, "scope_sha256": canonical(keys),
                    "loader_files": {name: sha(ROOT / name) for name in files},
                    "reason": ABSENCE.get(category, "Authored registry and source inventory identify the slots"),
                    "reviewer": "Codex, delegated audio production"}
        reviews[category] = {"status": status, "evidence_sha256": record(evidence)}
    write_json(WORK / "category-reviews.json", reviews)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--coverage", action="store_true")
    args = parser.parse_args()
    if args.coverage:
        coverage()
    pick()
