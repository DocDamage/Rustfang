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
