import json
import os
from pathlib import Path

from inventory import WORK, write_json

for key in ("HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE", "HF_HUB_DISABLE_TELEMETRY", "DO_NOT_TRACK"):
    os.environ[key] = "1"

PROFILES = {
    "till": (
        "Fictional older ticket clerk. Dry, lightly weathered, wry conversational baritone. Talk to one visitor.",
        "Step right up. Six tickets. One wish.",
    ),
    "host-0": (
        "Natural middle-aged woman with a low speaking register, quiet confidence and lightly rough edges. "
        "Talking across a desk to one friend, not performing for a crowd. Ordinary quick unstressed syllables. "
        "One brief beat where the thought changes. Direct, dry, close-recorded, with a little smile at the end.",
        "I left the window open. You can hear the traffic from here. Oh, hang on. That's our cue.",
    ),
    "host-1": (
        "A real-sounding young adult woman, relaxed clear midrange and easy conversational momentum. "
        "Underplay every phrase. Talk as if catching up with a coworker just off mic. "
        "Small spontaneous changes in pace and pitch. No DJ voice, pitch swoops, or sing-song phrasing.",
        "I took the long way in. Saw your car out front and figured you were already here.",
    ),
    "host-2": (
        "Fictional older man, warm low speaking tone with light grain. Plainspoken, unhurried but not slow. "
        "A little dry humor without a punchline voice. Small breaths and clear consonants. "
        "You're answering one person across a table. Close dry microphone, no announcer resonance.",
        "I thought I had another minute. Turns out I was looking at the clock in the hall.",
    ),
    "host-3": (
        "Fictional middle-aged speaker with a clear androgynous midrange, light nasal color and dry timing. "
        "Casual, engaged. Start immediately, put small pauses only where the thought changes. "
        "No presentational lift at the ends, no gravel affectation, dry close microphone.",
        "Someone left a note on the desk. It said try the other door. I didn't even know we had one.",
    ),
}


def create():
    import soundfile as sf
    import torch
    from qwen_tts import Qwen3TTSModel

    root = WORK / "references"
    root.mkdir(parents=True, exist_ok=True)
    config = json.loads((WORK / "engines.json").read_text(encoding="utf-8"))
    model_path = WORK / "models" / "design"
    free, total = torch.cuda.mem_get_info()
    budget = min(config["gpu_budget_gib"] * 1024**3, free - 1.5 * 1024**3)
    if budget < 3 * 1024**3:
        raise RuntimeError("Insufficient free CUDA memory")
    torch.cuda.set_per_process_memory_fraction(budget / total)
    model = Qwen3TTSModel.from_pretrained(str(model_path), device_map="cuda:0",
                                           dtype=torch.bfloat16, attn_implementation="sdpa")
    results = {}
    for index, (key, (description, text)) in enumerate(PROFILES.items()):
        path = root / (key + "-candidate.wav")
        if not path.is_file() or path.stat().st_size < 100:
            torch.manual_seed(3421 + index)
            audio, rate = model.generate_voice_design(text=text, language="English",
                                                       instruct=description + ", clean dry studio recording")
            temporary = path.with_suffix(".tmp.wav")
            sf.write(temporary, audio[0], rate, subtype="PCM_24")
            temporary.replace(path)
        results[key] = {"file": str(path), "text": text, "description": description}
        print("Reference candidate:", key, flush=True)
    write_json(WORK / "reference-candidates.json", results)


if __name__ == "__main__":
    create()
