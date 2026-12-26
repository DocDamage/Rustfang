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
