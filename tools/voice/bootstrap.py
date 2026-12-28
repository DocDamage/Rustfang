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
