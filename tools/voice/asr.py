import argparse, json, re

def words(s):
    return re.findall(r"[a-z0-9]+(?:'[a-z0-9]+)?", s.lower().replace("’", "'"))

def wer(expected, observed):
    a, b = words(expected), words(observed)
    if not a:
        raise ValueError("expected transcript is empty")
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        nxt = [i]
        for j, y in enumerate(b, 1):
            nxt.append(min(nxt[-1] + 1, row[j] + 1, row[j-1] + (x != y)))
        row = nxt
    return row[-1] / len(a)

if __name__ == "__main__":
    from faster_whisper import WhisperModel
    p = argparse.ArgumentParser()
    for k in ("model", "file", "out"):
        p.add_argument("--" + k, required=True)
    p.add_argument("--expected", default="")
    a = p.parse_args()
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    segs, _ = model.transcribe(a.file, language="en", beam_size=5, word_timestamps=True,
                               vad_filter=False, condition_on_previous_text=False)
    result = [{"start": s.start, "end": s.end, "text": s.text,
               "words": [{"start": w.start, "end": w.end, "word": w.word}
                         for w in (s.words or [])]} for s in segs]
    observed = " ".join(s["text"] for s in result)
    score = wer(a.expected, observed) if a.expected else None
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump({"text": observed, "wer": score, "segments": result}, f, indent=2)
    if score is not None and score > .08:
        raise SystemExit(2)
