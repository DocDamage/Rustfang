## E. Character and station direction

> Apply the mandatory [complete coverage gate (L)](07-complete-voice-coverage.md) and
> [RTX 3060 offline production profile (M)](08-rtx3060-local-production.md) as well.


Current six voice personas (proposed, not an existing voice catalog): Hellblock grounded street
brawler; Sawtooth fast sharp wiry; Pallbearer low slow restrained; Gallows weathered sturdy and dry;
Guttermaw abrupt guttural but intelligible; Grease Trap big expressive furnace-gruff personality.
Keep one approved reference per persona, with separately auditioned acting state references.
Car form = radio/communications processing; robot form = parallel mechanical layer, dry voice still
dominant; transformative cue, critical damage, victory, defeat and boss lines retain identity.
Future fighters derive from actual FIGHTER_IDS and roster specs, not guessed events/IDs.

Proposed new fictional voices: neon-voss (warm late-night DJ), static-june (witty fast DJ),
rusty-ray (weathered garage host), ad-merchant (brisk), ad-deadpan (understated) and ad-duo
(conversational contrast). Assign only to actual station identifiers after local radio inventory.
No real public radio host impersonation. Use the same reference across episodes and ads.

**tools/voice/design.py** — genuine original synthetic persona reference; audition before approving.

~~~python
import argparse
from pathlib import Path
import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--description", required=True)
    p.add_argument("--text", default="The city's waking up. Stay sharp out there. "
                   "We have a long night ahead, and the road is ours.")
    p.add_argument("--seed", type=int, default=211)
    a = p.parse_args()
    torch.manual_seed(a.seed)
    model = Qwen3TTSModel.from_pretrained(a.model, device_map="cuda:0",
              dtype=torch.bfloat16, attn_implementation="sdpa")
    wavs, sr = model.generate_voice_design(text=a.text, language="English",
                                          instruct=a.description)
    out = Path(a.out)
    if out.exists():
        raise FileExistsError(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, wavs[0], sr, subtype="PCM_24")
    out.with_suffix(".txt").write_text(a.text, encoding="utf-8")
if __name__ == "__main__":
    main()
~~~

~~~powershell
& $Q tools/voice/design.py --model .voice-work/models/design --out .voice-work/references/neon-voss.wav --description "Original fictional adult radio host, warm low-mid voice, understated wit, natural pauses, close dry mic."
~~~

**tools/voice/qwen_take.py** — create a consistent new performance from authorized script/ref.
The reference transcript must match its recording. Clone model does not promise arbitrary instruction
following: use auditioned reference with desired style, keep one identity. Seed is for reproducibility,
not a claim all kernels are deterministic. Use local snapshot.

~~~python
import argparse
from pathlib import Path
import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel

def main():
    p = argparse.ArgumentParser()
    for key in ("model", "reference", "ref-text", "text", "out"):
        p.add_argument("--" + key, required=True)
    p.add_argument("--seed", type=int, default=1234)
    a = p.parse_args()
    torch.manual_seed(a.seed)
    m = Qwen3TTSModel.from_pretrained(a.model, device_map="cuda:0",
          dtype=torch.bfloat16, attn_implementation="sdpa")
    prompt = m.create_voice_clone_prompt(ref_audio=a.reference,
                                         ref_text=a.ref_text,
                                         x_vector_only_mode=False)
    wavs, sr = m.generate_voice_clone(text=a.text, language="English",
                                     voice_clone_prompt=prompt)
    sf.write(Path(a.out), wavs[0], sr, subtype="PCM_24")
if __name__ == "__main__":
    main()
~~~

**tools/voice/chatter_take.py** — optional expressive worker in isolated Chatterbox environment.
Use tags supported by model, e.g. [chuckle], not arbitrary tags. Listen and validate.

~~~python
import argparse
import torchaudio
from chatterbox.tts_turbo import ChatterboxTurboTTS

p = argparse.ArgumentParser()
p.add_argument("--reference", required=True)
p.add_argument("--text", required=True)
p.add_argument("--out", required=True)
a = p.parse_args()
model = ChatterboxTurboTTS.from_pretrained(device="cuda")
wav = model.generate(a.text, audio_prompt_path=a.reference)
torchaudio.save(a.out, wav.cpu(), model.sr)
~~~

**Humaneness**: actual tested upstream command (do not use legacy VoiceConverter assuming it
loads Humaneness; that API defaults to vanilla weights). Source dry speech + 5–10s consented reference:
~~~powershell
python .voice-work/hvc/humaneness_voice_converter/infer.py --model-dir .voice-work/models/hvc --source .voice-work/input.wav --target .voice-work/references/neon-voss.wav --output .voice-work/converted.wav
~~~
Paths above illustrate the CLI; batch.py below supplies actual approved inputs, not nonexistent
demo files. Legacy alternate API confirmed: from chatterbox_vc import VoiceConverter; vc =
VoiceConverter(device="cuda:0"); vc.convert(source, target, output). Label this Vanilla, not HVC.
Seed-VC docs show inference.py with --source, --target, --output; consult exact pinned help.
OpenVoice V2: use tone color converter with original authorized reference; verify base TTS style.
RVC trained only on authorized voice data. IndexTTS2 only after weights license review.
Resemble Enhance CLI supported: resemble-enhance input_dir output_dir; use as optional repair;
do not apply by default to clean speech. No untested adapter pretending those tools interchange.

## F. Mastering + measurable QA

**tools/voice/media.py** — dry mono source only. Output 48 kHz Vorbis q6 and 24-bit WAV.
-18 LUFS dialogue, -16 radio, <= -1 dBTP post-codec; measured for long lines. Short nonverbal
use RMS/peak instead. Time fit <=15% with modest stretch; never cut speech to meet a cue.
Use same original length for synchronized clips. New DJ links need not hit an exact time.
A/B listen at matched loudness. DSP profiles are restrained starting points, not promises.

~~~python
from pathlib import Path
import json, math, re, subprocess

def run(args):
    return subprocess.run([str(x) for x in args], check=True,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)

def probe(path):
    r = run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path])
    j = json.loads(r.stdout)
    streams = [s for s in j["streams"] if s["codec_type"] == "audio"]
    if len(streams) != 1:
        raise ValueError("expected one audio stream")
    return float(j["format"]["duration"]), int(streams[0]["channels"])

def ffmpeg(source, out, af=None, encode=None):
    args = ["ffmpeg", "-nostdin", "-hide_banner", "-v", "error", "-y",
            "-i", source, "-map", "0:a:0", "-vn"]
    if af:
        args += ["-af", af]
    args += ["-ac", "1", "-ar", "48000"] + (encode or ["-c:a", "pcm_s24le"])
    run(args + [out])

def loudness(path):
    r = run(["ffmpeg", "-nostdin", "-hide_banner", "-i", path, "-af",
             "loudnorm=I=-18:TP=-2:LRA=7:print_format=json", "-f", "null", "-"])
    start = r.stderr.rfind("{")
    if start < 0:
        raise ValueError("loudness analysis failed")
    return json.loads(r.stderr[start:r.stderr.rfind("}") + 1])

def peak_rms(path):
    r = run(["ffmpeg", "-nostdin", "-hide_banner", "-i", path, "-af",
             "volumedetect", "-f", "null", "-"])
    vals = {}
    for key in ("max_volume", "mean_volume"):
        m = re.search(key + r":\s*(-?\d+(?:\.\d+)?) dB", r.stderr)
        if not m:
            raise ValueError("no signal: " + key)
        vals[key] = float(m.group(1))
    return vals

STYLES = {
    "dry": "highpass=f=65,lowpass=f=14000",
    "car": "highpass=f=220,lowpass=f=5500,equalizer=f=2700:t=q:w=2:g=2",
    "robot": "highpass=f=75,lowpass=f=9000,equalizer=f=180:t=q:w=1:g=3",
    "ghost": "highpass=f=85,lowpass=f=10000",
    "radio": "highpass=f=85,lowpass=f=10500,equalizer=f=2800:t=q:w=1:g=1.5",
}
def master(source, wav, ogg, style="dry", kind="speech", seconds=None):
    duration, channels = probe(source)
    if channels != 1:
        raise ValueError("stereo/mixed material must be reviewed and isolated")
    if not math.isfinite(duration) or duration < .08:
        raise ValueError("invalid take duration")
    filters = [STYLES[style], "acompressor=threshold=0.125:ratio=2:attack=10:release=90"]
    if seconds:
        ratio = duration / seconds
        if not .85 <= ratio <= 1.15:
            raise ValueError(f"timing mismatch {duration:.3f}/{seconds:.3f}; select better take")
        filters += [f"atempo={ratio:.8f}", f"apad=whole_dur={seconds:.8f}",
                    f"atrim=duration={seconds:.8f}"]
    target = -16 if style == "radio" else -18
    if kind == "speech" and duration >= .5:
        filters += [f"loudnorm=I={target}:TP=-2:LRA=7"]
    filters += ["alimiter=limit=0.70:level=false", "aresample=48000"]
    ffmpeg(source, wav, ",".join(filters))
    ffmpeg(wav, ogg, encode=["-c:a", "libvorbis", "-q:a", "6"])
    actual, ch = probe(ogg)
    stats = peak_rms(ogg)
    l = loudness(ogg)
    tp, integrated = float(l["input_tp"]), float(l["input_i"])
    if ch != 1 or stats["mean_volume"] < -50 or not math.isfinite(tp) or tp > -1:
        raise ValueError(f"signal gate failed: {stats}, {l}")
    if seconds and abs(seconds - actual) > .025:
        raise ValueError("encoded timing failed")
    if kind == "speech" and duration >= 3 and (
        not math.isfinite(integrated) or abs(integrated - target) > 3
    ):
        raise ValueError("loudness outside target; adjust mix, re-render")
    return {"seconds": actual, "peak_db": stats["max_volume"],
            "rms_db": stats["mean_volume"], "true_peak": tp,
            "integrated_lufs": integrated if math.isfinite(integrated) else None}
~~~

**tools/voice/asr.py** — transcribe previously approved dry source and candidate; use CPU for QA.
WER gate 8% plus manual every line. Short lines require zero changed words; names, numbers and
negations always exact. For radio links use verified text not noisy ASR as authority.
~~~python
import argparse, json, re
from faster_whisper import WhisperModel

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
~~~

