"""One CPU ASR instance verifies and indexes the completed Ogg takes for listening."""
import argparse
from html import escape
from pathlib import Path
import re
import os

from inventory import WORK, sha, write_json
from jobs import read


def href(path):
    relative = os.path.relpath(path, WORK).replace(os.sep, "/")
    return escape(relative, quote=True)


def make_report(folder):
    clips = []
    cards = []
    for path in sorted((WORK / folder).glob("*/receipt.json")):
        receipt = read(str(path.relative_to(WORK)))
        job = receipt["job"]
        ogg = path.with_name("play.ogg")
        if not ogg.is_file() or sha(ogg) != receipt["sha256"]:
            continue
        verified = read(str(path.with_name("asr.json").relative_to(WORK)), {})
        clips.append({"id": job["id"], "text": job["text"], "persona": job["persona"],
                      "key": job["key"], "sha256": receipt["sha256"], "asr": verified,
                      "file": str(ogg.relative_to(WORK))})
    for take in sorted(clips, key=lambda clip: (clip["persona"], clip["key"])):
        asr = take["asr"]
        if asr.get("nonverbal"):
            grade = "No lexical speech detected"
        else:
            grade = "Transcript matched" if asr.get("wer") == 0 else "Check against script"
        cards.append(f"<section><h2>{escape(take['persona'])} · {escape(take['key'])}</h2>"
                     f"<p>{escape(take['text'])}</p><audio controls preload='none' "
                     f"src='{href(WORK / take['file'])}'></audio>"
                     f"<p>{grade} · {escape(asr.get('text', 'Awaiting ASR'))}</p>"
                     f"<small>{take['sha256']}</small></section>")
    title = "Rustfang voice auditions"
    page = ("<!doctype html><html lang='en'><meta charset='utf-8'>"
            f"<title>{title}</title><style>body{{background:#18141d;color:#fff4de;font:16px system-ui;"
            "max-width:70rem;margin:2rem auto;padding:0 1rem}main{display:grid;grid-template-columns:"
            "repeat(auto-fit,minmax(21rem,1fr));gap:1rem}section{background:#28212f;padding:1rem}h2{font-size:1rem}"
            "small{word-break:break-all}audio{width:100%}</style>"
            f"<h1>{title}</h1><p>{len(clips)} verified Ogg files ready to listen to.</p>"
            "<main>" + "".join(cards) + "</main></html>")
    (WORK / (folder + ".html")).write_text(page, encoding="utf-8")
    write_json(WORK / (folder + "-review.json"), clips)
    return len(clips)


def verify(folder):
    from faster_whisper import WhisperModel
    from asr import wer

    model = WhisperModel(str(WORK / "models" / "asr"), device="cpu", compute_type="int8",
                         cpu_threads=min(8, os.cpu_count() or 4), local_files_only=True)
    for path in sorted((WORK / folder).glob("*/receipt.json")):
        receipt = read(str(path.relative_to(WORK)))
        ogg = path.with_name("play.ogg")
        output = path.with_name("asr.json")
        if not ogg.is_file() or sha(ogg) != receipt["sha256"]:
            continue
        prior = read(str(output.relative_to(WORK)), {})
        if prior.get("sha256") == receipt["sha256"]:
            continue
        script = receipt["job"]["text"]
        segments, _ = model.transcribe(str(ogg), language="en", beam_size=5, vad_filter=False)
        transcript = " ".join(segment.text for segment in segments).strip()
        data = {"sha256": receipt["sha256"], "text": transcript}
        if receipt["job"]["kind"] == "nonverbal":
            data["nonverbal"] = all(re.fullmatch(r"(?:[raouehmw]+|ugh|hng|nng|hrrm|yeah|wow|whoa)", token)
                                    for token in re.findall(r"[a-z']+", transcript.lower()))
        else:
            data["wer"] = wer(script, transcript)
        write_json(output, data)


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("folder", choices=("auditions", "takes", "performances"))
    args.add_argument("--verify", action="store_true")
    options = args.parse_args()
    if options.verify:
        verify(options.folder)
    print(f"{make_report(options.folder)} Ogg candidates in local review")
