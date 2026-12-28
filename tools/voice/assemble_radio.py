"""Assemble already reviewed dry vocal segments without stretching or music backing."""
import argparse
import json
from pathlib import Path
import wave
import tempfile

from inventory import WORK, sha, write_json
from media import ffmpeg, master

RATE = 48000
WIDTH = 2


def combine(plan_path):
    plan = json.loads(plan_path.read_text(encoding="utf-8"))
    size = round(plan["seconds"] * RATE)
    if not 1 <= size <= 60 * 60 * RATE:
        raise ValueError("Invalid program duration")
    target = WORK / "assembled" / plan["id"]
    if not target.resolve().is_relative_to(WORK / "assembled") or target.name != plan["id"]:
        raise ValueError("Program key must be a single path component")
    target.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target) as folder:
        files = Path(folder)
        timeline = files / "timed.wav"
        with wave.open(str(timeline), "wb") as wav:
            wav.setparams((1, WIDTH, RATE, 0, "NONE", "not compressed"))
            cursor = 0
            for i, moment in enumerate(plan["segments"]):
                start = round(moment["start"] * RATE)
                end = round(moment["end"] * RATE)
                if not cursor <= start < end <= size:
                    raise ValueError("Segments overlap or lie outside the planned program")
                source = (WORK / moment["file"]).resolve()
                if not source.is_relative_to(WORK) or not source.is_file() or sha(source) != moment["sha256"]:
                    raise ValueError("Segment bytes differ from the reviewed local take")
                scratch = files / f"voice-{i}.wav"
                ffmpeg(source, scratch, encode=["-c:a", "pcm_s16le"])
                wav.writeframesraw(bytes((start - cursor) * WIDTH))
                with wave.open(str(scratch), "rb") as speech:
                    actual = speech.getnframes()
                    if actual > end - start:
                        raise ValueError("Segment overruns its approved timing budget")
                    while True:
                        block = speech.readframes(RATE)
                        if not block:
                            break
                        wav.writeframesraw(block)
                wav.writeframesraw(bytes((end - start - actual) * WIDTH))
                cursor = end
            while cursor < size:
                silence = min(RATE, size - cursor)
                wav.writeframesraw(bytes(silence * WIDTH))
                cursor += silence
        ogg = target / "play.ogg"
        stats = master(timeline, target / "master.wav", ogg, style="radio", seconds=plan["seconds"])
    write_json(target / "assembly.json", {
        "sha256": sha(ogg), "stats": stats, "source_plan_sha256": sha(plan_path),
        "segments": plan["segments"],
    })


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("plan", type=Path)
    combine(parser.parse_args().plan)
