# P. Production orchestration: exact entry point and acceptance contract

This section provides the Python controller called by run_all.ps1 in part O. It deliberately
requires the actual catalog/import, qualification, assembly, audition and staging modules:
the IDE implements those against the local checkout as specified in parts L–O. Missing modules
are a hard error, not placeholder success. The controller is a reference to install in
tools/voice/run_all.py, not already-installed game code.

Expected adapter entry points (all paths private, use real local records; no fake fixtures in
production):
- qualify.py --check: verify lock/model hashes and existing actual GPU/offline qualification.
  On first run perform the part M representative inference suite using original approved
  reference candidates, cache receipts keyed by hardware and model lock; report blockers.
- prepare_catalog.py: implement O2; call inventory, recipes, ASR and persona generation; save
  catalog.json, personas.json, discovery.json and unresolved intake report, even with partial
  eligibility. Exit nonzero for operational error, not just blocked rows.
- assemble_all.py: process every complete parent using child receipts and exact timing; run
  parent QA; list missing children/failed parents; maintain deterministic final receipts.
- audition_report.py: generate local HTML report (no remote dependencies) and retain selected
  digest approvals; report synthetic count by category, missing inputs, QA fails, and candidates.
- release_stage.py: construct staged manifest, validate exact approved digests and unchanged
  source assets; run actual runtime checks, L coverage gate, K/M release gates; then invoke
  existing publish.py with full validated manifest. This command alone may promote the release.
  No stage can publish before coverage, GPU and local in-game checks pass.

**tools/voice/run_all.py**:

~~~python
import argparse, json, os, subprocess, sys, time
from contextlib import contextmanager
from pathlib import Path
from inventory import ROOT, WORK, write_json

OFFLINE = {'HF_HUB_OFFLINE': '1', 'TRANSFORMERS_OFFLINE': '1',
           'HF_HUB_DISABLE_TELEMETRY': '1', 'DO_NOT_TRACK': '1',
           'CUDA_VISIBLE_DEVICES': '0'}

@contextmanager
def single_writer():
    WORK.mkdir(exist_ok=True)
    path = WORK / 'pipeline.lock'
    with path.open('a+b') as f:
        if path.stat().st_size == 0:
            f.write(b'0')
            f.flush()
        f.seek(0)
        if os.name == 'nt':
            import msvcrt
            msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        try:
            yield
        finally:
            f.seek(0)
            if os.name == 'nt':
                msvcrt.locking(f.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                fcntl.flock(f, fcntl.LOCK_UN)

def read(name, default=None):
    path = WORK / name
    if not path.exists() and default is not None:
        return default
    return json.loads(path.read_text(encoding='utf-8-sig'))

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--phase', choices=('prepare', 'render', 'publish'), default='render')
    p.add_argument('--retry-failed', action='store_true')
    a = p.parse_args()
    stages = []
    report = WORK / 'run-report.json'
    env = dict(os.environ, **OFFLINE)
    tool = ROOT / 'tools/voice'

    def step(name, *args, allow_partial=False):
        script = tool / name
        if not script.is_file():
            raise FileNotFoundError('required IDE module missing: ' + name)
        start = time.perf_counter()
        result = subprocess.run([sys.executable, str(script), *args], cwd=ROOT, env=env)
        stages.append({'stage': name, 'exit': result.returncode,
                       'seconds': time.perf_counter() - start})
        write_json(report, {'phase': a.phase, 'status': 'running', 'stages': stages})
        if result.returncode and not allow_partial:
            raise RuntimeError('stage failed: ' + name)
        return result.returncode

    with single_writer():
        try:
            if a.phase in {'prepare', 'render'}:
                # prepare_catalog must first build approved reference candidates and qualify routes.
                step('prepare_catalog.py')
                step('qualify.py', '--check')
                step('compile_jobs.py')
                blocked = read('blocked-jobs.json')
                if a.phase == 'prepare':
                    write_json(report, {'phase': a.phase, 'status': 'prepared',
                                        'blocked': blocked, 'stages': stages})
                    return 1 if blocked else 0
                rc = step('queue_all.py', *(['--retry-failed'] if a.retry_failed else []),
                          allow_partial=True)
                assembly = step('assemble_all.py', allow_partial=True)
                step('audition_report.py')
                status = 'partial' if blocked or rc or assembly else 'awaiting-review'
                write_json(report, {'phase': a.phase, 'status': status,
                                    'blocked': blocked, 'stages': stages})
                return 1 if status == 'partial' else 0
            step('qualify.py', '--check')
            if read('blocked-jobs.json'):
                raise RuntimeError('blocked discovery entries remain; rerun render')
            if read('queue-report.json')['incomplete']:
                raise RuntimeError('incomplete rendering; rerun render')
            step('release_stage.py')
            write_json(report, {'phase': a.phase, 'status': 'published', 'stages': stages})
            return 0
        except Exception as e:
            write_json(report, {'phase': a.phase, 'status': 'failed', 'error': str(e),
                                'stages': stages})
            raise

if __name__ == '__main__':
    raise SystemExit(main())
~~~

Qualification ordering: prepare_catalog verifies installation and preliminary GPU preflight before
any persona generation; qualify.py confirms the actual representative suite before corpus render.
Adapters must check that results correspond to current input digests and lock ID; publish stage
must refresh discovery and revalidate all evidence and real runtime tests, even if the last
queue report said complete. No automatic promotion based solely on a process exit code.

## Documentation validation

On this documentation update, extracted bootstrap, compiler, queue and orchestrator snippets
were syntax-checked. The compiler/queue were exercised with controlled mock dependencies:
deterministic candidate IDs, changed lock invalidation, blocked job exclusion, successful result
reuse, failure skip and explicit retry. This did not install packages on Doc's PC, download model
weights or execute GPU inference. The source IDs were fetched from GitHub. Actual Python package
resolution, Windows setup, hardware performance, complete catalog adapters and the live game
remain local implementation and acceptance tasks for the IDE.
