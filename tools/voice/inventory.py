from pathlib import Path
import hashlib, json, os, subprocess, tempfile

ROOT = Path(__file__).resolve().parents[2]
WORK = Path(os.environ.get("RUSTFANG_VOICE_WORK", ROOT / ".voice-work")).resolve()
AUDIO = {".wav", ".mp3", ".ogg", ".opus", ".flac", ".m4a", ".aac", ".aiff", ".mp4", ".webm", ".mkv"}
SOURCE = Path(os.environ.get("RUSTFANG_VOICE_SOURCE", ROOT)).resolve()
SKIP = {".git", ".voice-work", "node_modules", "vendor", "__pycache__", "voice-remaster"}

def sha(path):
    h = hashlib.sha256()
    with Path(path).open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            h.update(block)
    return h.hexdigest()

def inside(rel):
    p = (ROOT / rel).resolve()
    if not p.is_relative_to(ROOT.resolve()):
        raise ValueError(f"path escapes repo: {rel}")
    return p

def write_json(path, obj):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as stream:
        temporary = Path(stream.name)
        json.dump(obj, stream, indent=2, ensure_ascii=False)
        stream.write("\n")
    try:
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)

def classify(rel):
    if rel.startswith(("assets/sfx/", "assets/music/")):
        return "protected_pack_or_music"
    if rel.startswith("assets/radio/"):
        return "radio_review_required"
    return "unknown_review_required"

def inventory():
    rows = []
    for base, dirs, names in os.walk(SOURCE, followlinks=False):
        dirs[:] = [d for d in dirs if d not in SKIP and not d.startswith(".")]
        for name in sorted(names):
            p = Path(base) / name
            if p.is_symlink() or p.suffix.lower() not in AUDIO:
                continue
            rel = p.relative_to(SOURCE).as_posix()
            if rel.startswith("assets/voice-remaster/"):
                continue
            rows.append({"path": rel, "sha256": sha(p), "bytes": p.stat().st_size,
                         "classification": classify(rel), "approved": False})
    head = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=SOURCE, text=True).strip()
    state = {"head": head, "files": sorted(rows, key=lambda row: row["path"])}
    write_json(WORK / "inventory.json", state)
    print(f"Inventoried {len(rows)} audio files")
    return state

if __name__ == "__main__":
    inventory()
