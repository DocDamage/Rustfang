# L. Complete synthetic voice coverage — mandatory scope and release gate

This section supersedes any narrower scope or blanket folder exclusion in parts 1–6.
The goal is **every synthetic vocal asset used or intended for use in the game**, not just the
12 audited procedural candidates or newly generated radio examples. Existing approved voices
must be replaced individually, with their original content, identity, timing and trigger intact.
Do not generate missing canon lines without approved scripts. Do not change real human recordings,
music, or intentionally non-vocal effects. No unknown items may disappear from the report.

## L1. Required coverage matrix

| Category | Exhaustive local discovery and playback checks |
|---|---|
| Character dialogue | All playable characters, alternate skins/voices, bosses, NPCs, rivals, quest givers, pedestrians, shopkeepers, passengers; every actual line and subtitle ID. |
| Combat vocals | Every fighter and robot/driver form, attack, taunt, gasp, exertion, damage, death, victory, defeat, transformation, contextual barks and crowd reactions. |
| Announcers | Match start/end, rules, rounds, countdowns, results, KO, rankings, race commentary, checkpoints, patrol and challenge announcements, menus/tutorial narration, PA systems. |
| Cinematics and narrative | Intro/outro, cutscenes, story branches, mission briefings, voiceover, scripted conversations, unlocks, credits if voiced, and alternate localized takes where installed. |
| DJ links | Every existing station, host/co-host, station ID, intro/outro, track segue, back announce, bumper, return, traffic/weather, fictional news, greetings and special links. |
| Fictional ads | Existing commercials, sponsor tags, voice-only jingles, call-ins, testimonial actors, multi-character skits, all variations and station assignments. |
| Other radio voices | Original fictional talk shows, synthetic interviews, podcasts, comedy, drama, broadcasts, promos, public messages and narrator segments. Preserve actual human presenters and archives. |
| Miscellaneous | Menu, arcade/career/sandbox/patrol/circuit modes, phone/dispatch, robotic speech, environmental voice, speech synthesis in scripts, development assets referenced at runtime. |

This list is a discovery checklist, not a claim that each feature exists at the audited HEAD.
For each category either enumerate every concrete ID or record reviewed evidence that the
current checkout has no such voice. Re-scan new branches/merges and roster changes.

## L2. Discover before generating anything

1. Run inventory.py against the actual working tree, including ignored local assets. Extend AUDIO
   to include .webm, .mp4, .mov, .wma, .m4b, .aif, .caf, .mp2, .mkv and other installed media
   with an audio stream confirmed by ffprobe. Inspect manifests, subtitle/caption files, JSON/CSV
   scripts, binary audio banks via their documented export, and every player or loader.
2. Inspect all local radio ZIPs/imported folders, external packs, mounted folders, archives and
   private content locations used by the game or its editors. Stage authorized copies into
   .voice-work/source (never fetch music externally); record archive/member IDs and SHA256.
   Do not auto-extract unsafe paths or follow symlinks. Record unavailable roots as blockers.
3. Search all actual JS/HTML/JSON and data for Audio, AudioBuffer, decodeAudioData, speechSynthesis,
   AudioWorklet, TTS, voice, speech, narrator, dialogue, announcer, DJ, ad, radio, cue, subtitle,
   cutscene and dynamically assembled media paths. Audit event registrations and runtime loaders;
   inspect procedural recipes beyond the existing 12. Review branch-specific features and mods.
4. Add development-only playback tracing at each real loader, radio segment selector, recipe
   playback and Web Speech call. Log source key, event, station, locale, mode, character, path
   and playback result. Exercise the complete roster/modes, all stations and narrative branches;
   reconcile trace with static inventory. Static enumeration remains mandatory for rare events.
5. Review source provenance individually. A filename or synthetic-sounding voice is not evidence.
   Record type (synthetic, human, music, nonvocal, unknown), evidence hash, exact input digest,
   release permissions, persona, transcript and source duration. Unknown and missing rights block
   release. Script-only lines and procedural voices have stable IDs and source/script hashes.
6. Mixed audio: obtain owner-supplied authorized dry speech stems and original timing/segment map.
   Leave mixed original audio untouched; route new speech at the existing synchronization hook.
   Do not reconstruct, generate or alter protected music. If stems or permissible scripts are
   unavailable, mark the voice blocked, not completed.
7. A voice in assets/sfx or assets/music is NOT exempt just by folder. Review each item; actual
   music and nonvocal effects remain excluded. For stand-alone rights-cleared speech, make an explicit
   hash-bound exception, never a folder-level exception. Update batch.verify and resolveMedia as below.
8. Build one complete discovery registry per checkout with `items` and `categories` arrays.
   Use unique stable discovery IDs, not only file paths; split multi-speaker and multi-line media
   into logical units; merge only with an explicit shared replacement mapping. No artificial
   minimum counts or invented IDs. New work from part J is added alongside existing assets.

For each voice unit map a single final runtime slot (recipes/media/radio) or a list of slots for
segmented material. Existing radio content should retain its original station and playback position
through replacement media or a segment override; do not silently turn it into extra DJ content.
For speech exposed as Web Speech or other live TTS, enumerate authored texts, pre-render all finite
variants, and replace the runtime call with stable asset selection. Any truly unbounded dynamic
text requires an explicit offline-only design decision and test; do not silently ship system TTS.

## L3. Required changes to parts G–I

- Add job field `coverage_ids` (array of discovery IDs); multiple approved jobs with the same
  logical key remain forbidden. All selected final receipts carry the coverage IDs.
- Existing media keys can be exact standalone speech paths inside protected pack folders ONLY
  if a reviewed `speech-exceptions.json` record matches its path, SHA256, evidence digest and
  permitted use. In batch.verify, replace blanket path rejection for that exact approved media
  key/source with a function that rechecks the current file hash and the reviewed exception.
  No exception to music or mixed-asset restrictions. Keep the original bytes unmodified.
- On the browser side, resolveMedia may accept approved exact keys from the validated manifest;
  remove the blanket folder guard only for those entries. Do not permit arbitrary URLs, folder
  overrides, or path traversal. Runtime recipe allowlist must be expanded only for real discovered
  vocal recipes; publish.py and batch.py must share the same data-driven reviewed allowlist.
- For a new scripted voice with no old audio file, use a stable runtime slot and add the actual
  source call-site integration. The media job route currently expects an existing file; implement
  a separate `dialogue` job delivery mapped to `media` with script SHA256 and exact approved slot,
  not a fake original file. Update publish/validation mapping and the runtime loader accordingly.
- All core procedural vocalizations must be replaced with approved natural performances.
  Hybrid gulp/burp and intentional robot effects may be preserved only when individually reviewed
  as non-vocal effects; any synthetic vocal component is still in scope.
- Keep runtime fallback for development and missing/corrupt media, but a fallback to any old
  synthetic voice is a failed release test. No silent fallbacks can satisfy the coverage ledger.

## L4. Enforce completion, not just successful batch jobs

Write private .voice-work/discovery.json and .voice-work/coverage.json. Discovery is the audited,
frozen complete scope (generate from actual inventory, runtime traces, scripts and recipe review).
Each item has id, category, source_sha256 (bytes or exact source/script snapshot), and kind
(synthetic/human/music/nonvocal/unknown). Its categories array includes every matrix group from
L1 with status `present` or `absent-reviewed` and evidence_sha256. An absent category with items
is invalid; a present category with no items is invalid. Missing sources and unresolved unknowns
block release. Coverage rows have id, source_sha256, evidence_sha256, reviewer, decision
(`replace` or `preserve`), job_ids, and runtime_cases (actual tested scenario IDs for replacement).
Evidence SHA values must resolve to real private review records: the IDE must validate those
against the evidence registry; manually review discovery completeness and require current source
hashes. Unknown is never eligible for preserve. Generate fresh discovery from the current checkout
and compare source digests before validating a release.

**tools/voice/coverage_gate.py** — run against the staged candidate manifest before switching
the live manifest; validate again after in-game tests. Uses the existing receipt+approval format.
The gate does not pretend to discover items itself; L2 supplies the complete registry.

~~~python
from collections import Counter
from pathlib import Path
import argparse, json, re

GROUPS = {"character", "combat", "announcer", "cinematic", "dj",
          "ad", "other-radio", "misc"}
HEX = re.compile(r"^[a-f0-9]{64}$")
DELIVERY = {"recipe": "recipes", "media": "media",
            "dialogue": "media", "radio": "radio"}

def digest(value):
    return isinstance(value, str) and bool(HEX.fullmatch(value))

def unique(rows, key):
    lookup = {r[key]: r for r in rows}
    if len(lookup) != len(rows):
        raise ValueError("duplicate " + key)
    return lookup

def validate(discovery, coverage, receipts, manifest, passed_cases):
    items = unique(discovery["items"], "id")
    categories = unique(discovery["categories"], "category")
    rows = unique(coverage, "id")
    jobs = unique([r["receipt"]["job"] for r in receipts], "id")
    by_job = {r["receipt"]["job"]["id"]: r for r in receipts}
    if set(categories) != GROUPS or set(items) != set(rows):
        raise ValueError("missing/extra discovery groups or coverage rows")
    counts = Counter(i["category"] for i in items.values())
    if set(counts) - GROUPS:
        raise ValueError("unknown group")
    for group, c in categories.items():
        if not digest(c["evidence_sha256"]):
            raise ValueError("missing group evidence: " + group)
        expected = "present" if counts[group] else "absent-reviewed"
        if c["status"] != expected:
            raise ValueError("group not reviewed: " + group)
    errors = []
    used = set()
    for ident, item in items.items():
        row = rows[ident]
        try:
            if not digest(item["source_sha256"]):
                raise ValueError("unresolved source")
            if row["source_sha256"] != item["source_sha256"]:
                raise ValueError("stale review")
            if not digest(row["evidence_sha256"]) or not row["reviewer"].strip():
                raise ValueError("missing review")
            if item["kind"] == "synthetic":
                if row["decision"] != "replace" or not row["job_ids"]:
                    raise ValueError("missing synthetic replacement")
                if not row["runtime_cases"] or not set(row["runtime_cases"]) <= passed_cases:
                    raise ValueError("missing runtime verification")
                for job_id in row["job_ids"]:
                    job, bundle = jobs[job_id], by_job[job_id]
                    rec, approval = bundle["receipt"], bundle["approval"]
                    if ident not in job["coverage_ids"]:
                        raise ValueError("job not bound to discovery ID")
                    h = rec["sha256"]
                    if (not digest(h) or approval["sha256"] != h
                            or approval["decision"] != "approved"
                            or approval["content_ok"] is not True or not approval["reviewer"].strip()):
                        raise ValueError("unapproved replacement")
                    entry = manifest[DELIVERY[job["delivery"]]][job["key"]]
                    if entry["file"] != h + ".ogg":
                        raise ValueError("manifest replacement missing/stale")
                    used.add(job_id)
            elif item["kind"] in {"human", "music", "nonvocal"}:
                if row["decision"] != "preserve" or row["job_ids"]:
                    raise ValueError("protected/real/nonvocal asset altered")
            else:
                raise ValueError("unknown provenance")
        except (KeyError, TypeError, ValueError) as e:
            errors.append(f"{ident}: {e}")
    if used != set(jobs):
        errors.append("selected receipt has no verified discovery mapping")
    if errors:
        raise ValueError("\n".join(errors))
    return {"total": len(items), "synthetic": sum(i["kind"] == "synthetic"
            for i in items.values()), "preserved": len(items) - sum(
            i["kind"] == "synthetic" for i in items.values()), "by_category": dict(counts)}

def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--discovery", required=True)
    p.add_argument("--coverage", required=True)
    p.add_argument("--receipts", required=True)
    p.add_argument("--manifest", required=True)
    p.add_argument("--cases", required=True)
    a = p.parse_args()
    print(json.dumps(validate(read(a.discovery), read(a.coverage), read(a.receipts),
                              read(a.manifest), set(read(a.cases))), indent=2))
~~~

Stage the candidate files and manifest locally, audition and run in-game against the staging
manifest, then call this gate using actual passed runtime scenario IDs. Verify the on-disk OGG
digest and encode/decode independently using publish.py and the part K QA checks; the gate
checks mapping rather than audio bytes. Only promote staging atomically when all gates pass.

## L5. Definition of done

- 100% of discovered synthetic IDs have approved, validated, actually played replacements.
- Zero unknown, blocked, unavailable-source, unclassified or stale entries; no untested fallbacks.
- Every synthetic character/announcer line, station link and fictional commercial is enumerated.
- All real voice recordings, existing music, and intentional nonvocal sounds remain unchanged.
- Enumerate by branch, persona, category, station, locale, source count, replacement count and
  blocked count. A release cannot claim completeness from GitHub alone or from sample scripts.
- Test newly generated radio quotas and existing radio coverage independently; neither substitutes
  for the other. Re-run after adding any roster, station, cinematic, ads or DLC.

Documentation-update validation: extracted gate code compiled and passed nine synthetic fixture
checks (one success, eight failures: missing coverage, unknown provenance, stale hash, no runtime
pass, missing manifest entry, mismatched approval, missing category, preserved synthetic voice).
This is not a test against the user's real game catalog. The GPU smoke code was syntax-checked only.
