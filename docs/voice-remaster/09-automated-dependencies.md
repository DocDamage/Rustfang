# N. Fully automated dependency bootstrap — Windows, RTX 3060

Mandatory: IDE implements this section before corpus processing. The owner must not have to
clone repositories, choose individual packages, download each voice model or run per-voice commands.
The normal production profile uses only local Qwen, CPU ASR and FFmpeg, plus original approved
performances when needed. Every recommended GitHub repository is registered and pin-locked below;
optional competing engines are not all loaded into VRAM or installed into one Python environment.
A source checkout does not mean an optional engine/model is licensed, installed or qualified.

## N1. Exact source catalog

Create tools/voice/dependencies.json from the following complete registry. GitHub commit IDs
were read from the respective default branch commit endpoints on December 26, 2026. This pins
source code, not a guarantee that a new GPU environment resolves. Include upstream notices.
The registry adds Perth (Chatterbox direct dependency) and MeloTTS (OpenVoice alternate).
Never use an unpinned git+ URL or an arbitrary mirror. All optional source checkouts are local.

~~~json
[
  ["QwenLM/Qwen3-TTS", "022e286b98fbec7e1e916cb940cdf532cd9f488e", "required"],
  ["LAION-AI/chatterbox-voice-conversion", "9043873c7501033991e9907af7ddf8c394d74522", "enhanced"],
  ["resemble-ai/chatterbox", "cc812d31d4a9b05452a1b906b086f5417a4cbd4a", "enhanced"],
  ["Plachtaa/seed-vc", "51383efd921027683c89e5348211d93ff12ac2a8", "alternate"],
  ["myshell-ai/OpenVoice", "74a1d147b17a8c3092dd5430504bd83ef6c7eb23", "alternate"],
  ["RVC-Project/Retrieval-based-Voice-Conversion-WebUI", "81eed5e8f68b6bed1789f682fe78cdd324495afc", "alternate"],
  ["resemble-ai/resemble-enhance", "8e978149bfe8abab3eb77d965d579a111afdb0ff", "alternate"],
  ["index-tts/index-tts", "d9e41aac89fd00b3d71497fddb287b7f24613712", "alternate"],
  ["SYSTRAN/faster-whisper", "619594221564e7928c830db85773aa407a047dcc", "required"],
  ["spotify/pedalboard", "ef2aa99cfd1f3e8fa7b253756036fdbcf229eec6", "alternate"],
  ["FFmpeg/FFmpeg", "e14354e603f0f34530b8d0445eba75e63dce7dfc", "binary-source"],
  ["resemble-ai/Perth", "ff1c8ac55a976971245cdd53c18d6131ca00d993", "enhanced"],
  ["myshell-ai/MeloTTS", "209145371cff8fc3bd60d7be902ea69cbdb7965a", "alternate"]
]
~~~

Required = Qwen and faster-whisper; binary-source = FFmpeg source reference, use packaged
Windows executable; enhanced = optional Humaneness/Chatterbox/Perth; alternate = optional
Seed-VC, OpenVoice/MeloTTS, RVC, Resemble Enhance, IndexTTS, Pedalboard. Fetch all by default.
Do not install incompatible optional training stacks on the default machine. For an optional
selected route, IDE implements a pinned, isolated installer, license gate, model cache, and
smoke test, as in N4. No optional dependency can become a hidden requirement for core rendering.

Official install references:
- https://pytorch.org/get-started/previous-versions/ (2.9.1 CUDA wheels)
- https://github.com/QwenLM/Qwen3-TTS/blob/main/pyproject.toml
- https://github.com/SYSTRAN/faster-whisper
- https://github.com/LAION-AI/chatterbox-voice-conversion/tree/main/humaneness_voice_converter
- https://github.com/resemble-ai/chatterbox/blob/main/pyproject.toml
- https://github.com/microsoft/winget-cli

## N2. One-command system prerequisite installer

**tools/voice/setup.ps1** (run from repository root; no broad system upgrades).
User review of installer/license agreements and normal Windows elevation may be necessary once,
not per file. An IDE should run on the user's authorized workstation and stop with an actionable
error if Winget, driver support, disk space or admin rights are missing. Do not auto-upgrade the
NVIDIA driver or reboot. PATH refresh is required after Winget installs.

~~~powershell
param([switch]$CoreSourcesOnly, [switch]$Enhanced)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '../..')
function Refresh-Path {
  $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' +
              [Environment]::GetEnvironmentVariable('Path','User') + ';' + $env:Path
}
function Ensure-Package($Command, $Id) {
  if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) {
    if (-not (Get-Command winget -ErrorAction SilentlyContinue)) { throw "Winget unavailable: $Id" }
    & winget install --id $Id --exact --source winget --silent --disable-interactivity `
      --accept-package-agreements --accept-source-agreements
    if ($LASTEXITCODE -ne 0) { throw "Install failed: $Id ($LASTEXITCODE)" }
    Refresh-Path
    if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) { throw "Restart terminal: $Id" }
  }
}
Ensure-Package git Git.Git
Ensure-Package node OpenJS.NodeJS.LTS
Ensure-Package ffmpeg Gyan.FFmpeg
Ensure-Package py Python.Python.3.12
& py -3.12 -c "import sys; print(sys.version)"
if ($LASTEXITCODE -ne 0) {
  & winget install --id Python.Python.3.12 --exact --source winget --silent --disable-interactivity `
    --accept-package-agreements --accept-source-agreements
  if ($LASTEXITCODE -ne 0) { throw 'Python 3.12 install failed' }
  Refresh-Path
}
if (-not (Get-Command nvidia-smi -ErrorAction SilentlyContinue)) { throw 'NVIDIA driver not available' }
if (-not (Get-Command ffprobe -ErrorAction SilentlyContinue)) { throw 'ffprobe missing' }
& nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv
if ($LASTEXITCODE -ne 0) { throw 'GPU preflight failed' }
$args2 = @('tools/voice/bootstrap.py')
if ($CoreSourcesOnly) { $args2 += '--core-sources-only' }
if ($Enhanced) { $args2 += '--enhanced' }
& py -3.12 @args2
if ($LASTEXITCODE -ne 0) { throw 'Voice bootstrap failed; see console and receipts' }
~~~

## N3. Pinned source, model and environment installer

**tools/voice/bootstrap.py** — initial online installation only; repeatable source/model pins,
separate venvs, runtime checks, automatic engines.json. Do not run pip on the game runtime.
If an environment already passed smoke tests with matching lock, skip reinstallation; if the
lock changes, build in a fresh versioned directory rather than silently mutate a certified env.
This code is the native core bootstrap; enhance it with a package wheel/hash cache for offline
recovery. Install dependencies once, disconnect network, then run the batch pipeline.

~~~python
import argparse, hashlib, json, os, shutil, subprocess, sys
from pathlib import Path
from inventory import ROOT, WORK, sha, write_json

DEPS = ROOT / 'tools/voice/dependencies.json'
SOURCES, MODELS = WORK / 'sources', WORK / 'models'
CORE_MODELS = {
    'design': 'Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',
    'base': 'Qwen/Qwen3-TTS-12Hz-1.7B-Base',
    'base-small': 'Qwen/Qwen3-TTS-12Hz-0.6B-Base',
    'asr': 'Systran/faster-whisper-small',
}
EXTRA_MODELS = {'hvc': 'laion/Humaneness-Voice-Converter',
                'chatterbox': 'ResembleAI/chatterbox-turbo'}

def run(*args):
    subprocess.run([str(a) for a in args], cwd=ROOT, check=True)

def output(*args):
    return subprocess.check_output([str(a) for a in args], cwd=ROOT, text=True).strip()

def source(repo, rev):
    target = SOURCES / repo.replace('/', '--')
    if not target.exists():
        target.mkdir(parents=True)
        run('git', '-C', target, 'init', '--quiet')
        run('git', '-C', target, 'remote', 'add', 'origin', 'https://github.com/' + repo + '.git')
    if output('git', '-C', target, 'remote', 'get-url', 'origin') != 'https://github.com/' + repo + '.git':
        raise RuntimeError('source origin changed: ' + repo)
    if output('git', '-C', target, 'status', '--porcelain'):
        raise RuntimeError('local changes in dependency: ' + repo)
    try:
        current = output('git', '-C', target, 'rev-parse', '--verify', 'HEAD')
    except subprocess.CalledProcessError:
        current = ''
    if current != rev:
        run('git', '-C', target, 'fetch', '--depth', '1', 'origin', rev)
        run('git', '-C', target, 'checkout', '--detach', rev)
    if output('git', '-C', target, 'rev-parse', 'HEAD') != rev:
        raise RuntimeError('wrong source revision: ' + repo)
    return target

def build_copy(repo, checkout, tag):
    target = WORK / 'build' / (repo.replace('/', '--') + '-' + tag[:12])
    if not target.exists():
        shutil.copytree(checkout, target, ignore=shutil.ignore_patterns('.git'))
    return target

def environment(name, tag):
    base = WORK / 'envs' / (name + '-' + tag[:12])
    exe = base / ('Scripts/python.exe' if os.name == 'nt' else 'bin/python')
    if not exe.exists():
        run(sys.executable, '-m', 'venv', base)
    return exe

def pip(exe, *args):
    run(exe, '-m', 'pip', 'install', *args)

def download_models(exe, enhanced):
    # Resolve HF revisions once via the Hub API, save before downloading; subsequent runs reuse.
    wanted = CORE_MODELS | (EXTRA_MODELS if enhanced else {})
    lockfile = WORK / 'model-pins.json'
    lock = json.loads(lockfile.read_text()) if lockfile.exists() else {}
    for key, repo in wanted.items():
        if key not in lock:
            revision = output(exe, '-c', 'from huggingface_hub import HfApi; import sys; '
                              'print(HfApi().model_info(sys.argv[1]).sha)', repo)
            if len(revision) != 40 or any(c not in '0123456789abcdef' for c in revision):
                raise ValueError('invalid model revision')
            lock[key] = {'repo': repo, 'revision': revision}
            write_json(lockfile, lock)
        if lock[key]['repo'] != repo:
            raise RuntimeError('model identity changed: ' + key)
        run(exe, '-c', 'from huggingface_hub import snapshot_download; import sys; '
            'snapshot_download(repo_id=sys.argv[1],revision=sys.argv[2],local_dir=sys.argv[3])',
            repo, lock[key]['revision'], MODELS / key)
    return {key: lock[key] for key in wanted}

def freeze(exe):
    return output(exe, '-m', 'pip', 'freeze', '--all').splitlines()

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--core-sources-only', action='store_true')
    p.add_argument('--enhanced', action='store_true')
    a = p.parse_args()
    WORK.mkdir(exist_ok=True)
    for cmd in ('git', 'node', 'ffmpeg', 'ffprobe', 'nvidia-smi'):
        if not shutil.which(cmd):
            raise RuntimeError('missing program: ' + cmd)
    if shutil.disk_usage(WORK).free < 60 * 1024**3:
        raise RuntimeError('less than 60 GiB free for setup and candidates')
    # Do not clone mutable HEAD or install optional stacks into a common environment.
    registry = json.loads(DEPS.read_text())
    selected = [r for r in registry if not a.core_sources_only or r[2] == 'required']
    if a.enhanced:
        selected = [r for r in registry if r in selected or r[2] == 'enhanced']
    paths = {repo: source(repo, rev) for repo, rev, group in selected}
    tag = sha(DEPS)
    prior = WORK / 'install-lock.json'
    prior_cfg = WORK / 'engines.json'
    if prior.is_file() and prior_cfg.is_file():
        locked = json.loads(prior.read_text())
        cfg = json.loads(prior_cfg.read_text())
        if (locked['sources'] == selected and cfg['lock_id'] == sha(prior)
                and set(locked['models']) == set(CORE_MODELS | (EXTRA_MODELS if a.enhanced else {}))
                and all(Path(cfg[k]).is_file() for k in ('qa_python', 'qwen_python'))
                and all((MODELS / key / rel).is_file() and sha(MODELS / key / rel) == digest
                        for key, files in locked['model_files'].items() for rel, digest in files.items())
                and freeze(cfg['qwen_python']) == locked['qwen']
                and freeze(cfg['qa_python']) == locked['qa']):
            run(cfg['qwen_python'], '-c', 'import torch; assert torch.cuda.is_available()')
            print('Existing pinned core verified; reusing environments')
            return
        raise RuntimeError('Install lock changed; archive old env/config and explicitly requalify')
    q = environment('qwen', tag)
    qa = environment('qa', tag)
    constraints = WORK / 'torch-constraints.txt'
    constraints.write_text('torch==2.9.1\ntorchaudio==2.9.1\n', encoding='utf-8')
    pip(q, 'torch==2.9.1', 'torchaudio==2.9.1', '--index-url',
        'https://download.pytorch.org/whl/cu126')
    pip(q, '-c', constraints, build_copy('QwenLM/Qwen3-TTS', paths['QwenLM/Qwen3-TTS'], tag),
        'huggingface_hub')
    pip(qa, build_copy('SYSTRAN/faster-whisper', paths['SYSTRAN/faster-whisper'], tag),
        'soundfile', 'huggingface_hub')
    for exe in (q, qa):
        run(exe, '-m', 'pip', 'check')
    run(q, '-c', 'import torch; from qwen_tts import Qwen3TTSModel; '
        'assert torch.cuda.is_available(); print(torch.cuda.get_device_name(0))')
    run(qa, '-c', 'from faster_whisper import WhisperModel; import soundfile')
    pins = download_models(qa, a.enhanced)
    lock = {'sources': selected, 'models': pins, 'qwen': freeze(q), 'qa': freeze(qa),
            'model_files': {key: {str(f.relative_to(MODELS / key)): sha(f)
                            for f in sorted((MODELS / key).rglob('*'))
                            if f.is_file() and '.cache' not in f.parts} for key in pins},
            'ffmpeg': output('ffmpeg', '-version'), 'ffprobe': output('ffprobe', '-version'),
            'gpu': output('nvidia-smi', '--query-gpu=name,memory.total,driver_version', '--format=csv')}
    write_json(WORK / 'install-lock.json', lock)
    engines = {'qwen_python': str(q), 'qa_python': str(qa), 'qwen_model_dir': str(MODELS / 'base'),
               'qwen_dtype': 'bf16', 'gpu_budget_gib': 9.5, 'max_chunk_seconds': 8,
               'lock_id': sha(WORK / 'install-lock.json')}
    # Enhanced sources/weights fetched, not marked runnable until isolated installers qualify.
    write_json(WORK / 'engines.json', engines)
    print('Core installed; run local GPU smoke and offline batch acceptance before release')

if __name__ == '__main__':
    main()
~~~

For deployment: validate exact model hashes against install-lock before inference; include Python
version, wheel hashes, frozen transitive deps, FFmpeg binary digest, licenses and registry SHA.
Cache built wheels in a per-platform wheelhouse, use pip --no-index --find-links for recovery,
and preserve real first-install resolutions; no automatic upgrades or license overrides. Pin every
new transitive git URL discovered during install. Verify FFmpeg has libvorbis, loudnorm and probe.
Do not force any unsafe dependency conflict to resolve. If cu126 wheel/driver fails, select supported
wheel from official PyTorch selector, create fresh lock and repeat smoke tests. Do not pretend
that the upstream resolver or model weights have been tested by this documentation.

## N4. Optional profile installers (IDE implements before selecting a route)

- Humaneness: create separate Python 3.13 environment using upstream snapshot (exact pinned source
  above); use CUDA torch 2.9.1/torchaudio, install its research requirements, then Chatterbox 0.1.7
  --no-deps per upstream. Research snapshot is not resolver-tested; if native fails use WSL2
  local environment with mapped paths, or mark unavailable and use approved Qwen script route.
  Update batch.py HVC path to SOURCES/LAION-AI--chatterbox-voice-conversion; record exact executable.
- Chatterbox: separate Python 3.11 environment, CUDA matching torch/torchaudio 2.6.0; source tree
  declares Perth git@master. Build a temporary copy replacing that direct reference with the pinned
  Perth commit from dependencies.json; record patch hash. Cache Turbo weights and use local loader.
  Never mix the Chatterbox and Humaneness dependency snapshots. Only enable after offline test.
- Seed-VC: archived requirements contain competing Torch constraints; isolate and qualify exact
  pinned inference environment, not an installation of conflicting nightlies. OpenVoice V2 needs
  its compatible MeloTTS checkout and authorized local checkpoints. RVC requires its versioned
  inference environment and authorized weights; no training is necessary for this plan.
- Resemble Enhance, Pedalboard and IndexTTS: optional repair/DSP/timed-voice profiles; each has its
  own pinned setup and licensing review. IndexTTS code/weight terms must permit the actual use.
- The IDE must implement selected optional installer functions and execution receipts, and never
  advertise a source-only clone as a working engine. Default core provides script-based speech
  generation for the whole eligible corpus. Optional HVC/Turbo is enabled only after a passing
  real local smoke test; if unavailable use the core route with the same approved text/persona.

No need to install every competing model to generate all voices. All 13 GitHub source dependencies
are discoverable and pinned; the automation installs everything necessary for the production route.
Setup must not touch main game source or private source media. Offline mode is mandatory after setup.
