import json
import os
from pathlib import Path

from inventory import WORK, write_json

for key in ("HF_HUB_OFFLINE", "TRANSFORMERS_OFFLINE", "HF_HUB_DISABLE_TELEMETRY", "DO_NOT_TRACK"):
    os.environ[key] = "1"

PROFILES = {
    "till": ("A weathered, playful carnival ticket clerk with a warm low baritone, deliberate storytelling",
             "Step right up. Six tickets. One wish."),
    "host-0": ("An original late-night host, woman with a low alto, patient suspense and dark dry wit",
               "Good evening to the late shift. Leave the dial where it is. We've got company tonight."),
    "host-1": ("An original host, young adult woman, warm bright midrange, quick smiles and brisk timing",
               "You made it through the slow part. Roll down a window. This next one's worth the wait."),
    "host-2": ("An original older radio host, rich male bass with a little rasp and a thoughtful, easy pace",
               "I used to think the far side of town was a long way off. You can see it from here tonight."),
    "host-3": ("An original host, androgynous midrange, slightly nasal and wry, friendly editorial voice",
               "They put me on after midnight so I wouldn't cause trouble. We'll see how that works out."),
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
