# O. Unattended corpus processing — one command, all eligible voices

Supersedes the manual per-job command examples in parts G/K and any narrow sample-only batch.
The user supplies source assets/permission evidence and approves a voice/persona policy and release
review once per corpus or changed items; the software enumerates, prepares, renders, QA-checks,
assembles and stages all eligible voices. No manual copy/paste of per-line text, model commands,
station-by-station generation or one-at-a-time audio exports. No automatic fabrication of rights,
canon dialogue, transcript corrections, or reviewer approvals.

## O1. Single entry point and workflow

Following setup.ps1 (part N), implement tools/voice/run_all.ps1 as the single IDE workflow:

~~~powershell
param([ValidateSet('Prepare','Render','Publish')][string]$Phase = 'Render',
      [switch]$Install, [switch]$RetryFailed)
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '../..')
if ($Install) { & (Join-Path $PSScriptRoot 'setup.ps1') }
$env:HF_HUB_OFFLINE = '1'
$env:TRANSFORMERS_OFFLINE = '1'
$env:HF_HUB_DISABLE_TELEMETRY = '1'
$env:DO_NOT_TRACK = '1'
$env:CUDA_VISIBLE_DEVICES = '0'
$runArgs = @('tools/voice/run_all.py', '--phase', $Phase.ToLowerInvariant())
if ($RetryFailed) { $runArgs += '--retry-failed' }
& py -3.12 @runArgs
if ($LASTEXITCODE -ne 0) { throw 'Voice pipeline incomplete; inspect .voice-work/run-report.json' }
~~~

Normal commands (run all phases from IDE, not each voice):

~~~powershell
powershell -NoProfile -File tools/voice/run_all.ps1 -Install -Phase Prepare
# Review only consolidated provenance/persona/script exceptions; no per-voice rendering commands.
powershell -NoProfile -File tools/voice/run_all.ps1 -Phase Render
# Optional restart after fixing failed tasks; existing valid candidates are reused.
powershell -NoProfile -File tools/voice/run_all.ps1 -Phase Render -RetryFailed
# After consolidated auditions and passed runtime scenarios:
powershell -NoProfile -File tools/voice/run_all.ps1 -Phase Publish
~~~

Render must also run preparation idempotently and process valid groups even if other items are
blocked; report all blockers and exit nonzero for a partial corpus. Do not call a cloud model,
execute unreviewed scripts, or silently complete restricted inputs. Publish is separate from render
so the IDE never overwrites original media or ships unapproved output while operating unattended.

## O2. Automatic catalog ingestion and preparation

Implement tools/voice/prepare_catalog.py, a real import pipeline for the current checkout:
- Invoke inventory.py and export-recipes.mjs, extend discovery as mandatory in part L. Parse every
  found dialogue/subtitle/mission/cinematic/announcer/character/radio manifest and existing
  audio loader; use exact stable identifiers and original paths. Also scan approved ignored and
  externally staged folders/archives. Compare runtime trace and branch-specific mode coverage.
- For every discovered entry obtain authoritative text from existing script/subtitle/metadata
  where available. For isolated, rights-cleared dry synthetic speech without a script, run
  faster-whisper locally (part F asr.py supports transcript with no --expected). Cache transcript,
  timestamps and source hash; generate subtitle/ASR discrepancies in a consolidated review queue.
  Do not transcribe or use unapproved input as a conditioning reference. Never invent absent words.
- Derive persona key from explicit character, station-host, fictional-ad speaker or narrator ID
  in game metadata. Resolve shared aliases and all alt variants by stable persona identity.
  If ambiguous, group by known speaker metadata and mark unresolved (do not infer real identity).
- Generate references once per approved original fictional persona with design.py in the Qwen
  environment, using approved original voice descriptions, then reuse that reference for every
  line; record exact ref sample/text/hash. Use supplied approved references when present.
  Automated audition candidates may be generated in bulk; approve persona choices as a consolidated
  review, without individually running design commands. No celebrity or real-person cloning.
- Segment long multi-speaker assets by approved speaker/script timeline and existing dry stems;
  use part J assembly. One job per utterance, plus one parent final delivery mapped to its
  existing runtime slot. A timed asset cannot publish until all child segments are approved and
  final assembled audio passes timing/content QA. No guessed speaker attribution.
- Produce missing new fictional DJ links/ads using radio_jobs.py and the author's approved
  expanded script catalog (existing material is remastered too). Derive stations from installed
  manifest; generate all scripted variants in one run. Do not skip any category or silently
  invent station identifiers. Use the part J quotas per real station; report missing scripts.
- Apply approved corpus-level evidence rules to exact source digests, e.g. original user-authored
  scripts in a reviewed directory or a reviewed licensed voice pack. No blanket claim that all
  filenames are synthetic or commercially approved. The rule must bind to a concrete reviewed
  manifest of IDs and input hashes. Use source hashes and evidence SHA checks from batch.verify.
- Emit discovery.json, catalog.json, persona references, permission report, coverage skeleton and
  blocked report. No manual job manifest construction. Changed inputs invalidate their old
  jobs and approvals; source identity/timing/locale stay intact. Split groups if rights differ.

### Normalized catalog format

catalog.json is an array; one row per final delivery or utterance, populated by the adapters above.
Use fields from part G plus `coverage_ids`, `persona`, `source_id`, `source_sha256` (logical source
identity, not necessarily source audio bytes), `locale`, `route`, `text`, `style`, `seconds`,
`permission`, `provenance`, `evidence`, `evidence_sha256`, `delivery`, `key`, and optional
source/source_sha256 for conversion (use separate discovery digest if different), original_sha256
for original standalone media. Radio rows additionally have real station and category; segment
rows carry parent ID and ordering/timestamps. Persist source metadata independently of output.
Catalog includes blocked rows, with explicit reasons. Only eligible jobs are submitted.

**tools/voice/compile_jobs.py** — automatic deterministic candidate IDs, eligibility and blocking.
The IDE must integrate long-form parent/child assembly and per-category durations with the same
ledger; the snippet handles normal standalone final deliveries and individual approved utterances.
Extend validation for segmented deliveries before publishing.

~~~python
import argparse, hashlib, json
from inventory import WORK, inside, sha, write_json
from batch import verify

def canonical(obj):
    return json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode()

def candidate(row, persona, lock_id, take):
    # Do not copy an existing ID/status from user metadata.
    j = {k: v for k, v in row.items() if k not in {'id', 'status', 'blocked_reason'}}
    if row['route'] in {'qwen', 'hvc', 'chatter'}:
        for k in ('reference', 'reference_sha256', 'ref_text'):
            j[k] = persona[k]
        if sha(inside(j['reference'])) != j['reference_sha256']:
            raise ValueError('stale persona reference')
    j['seed'] = int(row.get('seed', 1234)) + take
    identity = hashlib.sha256(canonical({'job': j, 'lock_id': lock_id})).hexdigest()
    j['id'] = 'v-' + identity
    verify(j)
    return j

def compile_jobs(catalog, personas, lock_id, takes=1):
    result, blocked, keys = [], [], set()
    for row in catalog:
        try:
            if row.get('status') == 'blocked':
                raise ValueError(row.get('blocked_reason', 'unresolved input'))
            if not row.get('coverage_ids') or not row.get('source_id'):
                raise ValueError('missing coverage mapping')
            key = (row['delivery'], row['key'])
            if key in keys:
                raise ValueError('logical delivery occurs twice')
            keys.add(key)
            persona = personas[row['persona']] if row['route'] != 'performance' else {}
            n = 1 if row['route'] == 'performance' else takes
            rendered = [candidate(row, persona, lock_id, i) for i in range(n)]
            result.extend(rendered)
        except (KeyError, ValueError, OSError, TypeError) as e:
            blocked.append({'source_id': row.get('source_id'), 'error': str(e)})
    ids = [j['id'] for j in result]
    if len(ids) != len(set(ids)):
        raise ValueError('duplicate candidate IDs')
    return result, blocked

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--takes', type=int, default=2, choices=(1, 2, 3, 4))
    a = p.parse_args()
    cfg = read(WORK / 'engines.json')
    jobs, blocked = compile_jobs(read(WORK / 'catalog.json'), read(WORK / 'personas.json'),
                                 cfg['lock_id'], a.takes)
    write_json(WORK / 'jobs.json', jobs)
    write_json(WORK / 'blocked-jobs.json', blocked)
    print(f'Compiled {len(jobs)} candidates, {len(blocked)} blocked deliveries')
~~~

Two takes per eligible speech line by default; one for performance. Use deterministic IDs based
on job + locked engine identity so repeated runs do not process already valid assets. Different
engine profile, seed or changed source/reference/text/rights produce a new ID. A material change
invalidates previous release mapping even when the existing OGG still plays.

## O3. Resumable worker queue (no per-voice commands)

**tools/voice/queue_all.py** — sequential GPU job dispatch, isolated processes through existing
batch.render, per-job recovery and durable report. Keep batch.py render implementation from part G
and modify it to use qualified model/dtype/budget, exception allowlists and segment support.

~~~python
import argparse, json, traceback
from inventory import WORK, inside, sha, write_json
from batch import render, verify

def read(path, default=None):
    if not path.exists() and default is not None:
        return default
    return json.loads(path.read_text(encoding='utf-8-sig'))

def reusable(j, lock_id):
    d = WORK / 'takes' / j['id']
    receipt, ogg = d / 'receipt.json', d / 'play.ogg'
    if not receipt.is_file() or not ogg.is_file():
        return False
    r = read(receipt)
    if r['job'] != j or r['lock_id'] != lock_id or r['sha256'] != sha(ogg):
        return False
    verify(j)
    return True

def process(jobs, cfg, retry_failed=False):
    statefile = WORK / 'queue-state.json'
    state = read(statefile, {})
    approvals = read(WORK / 'approvals.json', {})
    wanted = {j['id'] for j in jobs}
    if len(wanted) != len(jobs):
        raise ValueError('duplicate job id')
    # Group by route/persona; sequential render() starts only one GPU process at a time.
    for j in sorted(jobs, key=lambda x: (x['route'], x.get('persona', ''), x['id'])):
        ident = j['id']
        try:
            verify(j)
            if reusable(j, cfg['lock_id']):
                state[ident] = {'status': 'reused'}
            elif ident in approvals:
                raise ValueError('reviewed candidate is stale; generate a new candidate ID')
            elif state.get(ident, {}).get('status') == 'failed' and not retry_failed:
                continue
            else:
                state[ident] = {'status': 'running'}
                write_json(statefile, state)
                render(j, cfg)
                if not reusable(j, cfg['lock_id']):
                    raise RuntimeError('missing or corrupt result')
                state[ident] = {'status': 'awaiting-listen'}
        except Exception as e:
            state[ident] = {'status': 'failed', 'error': str(e),
                            'trace': traceback.format_exc(limit=3)}
        finally:
            write_json(statefile, state)
    current = {k: v for k, v in state.items() if k in wanted}
    pending = [k for k in wanted if current.get(k, {}).get('status') not in
               {'reused', 'awaiting-listen'}]
    write_json(WORK / 'queue-report.json', {'total': len(jobs), 'jobs': current,
                                           'incomplete': sorted(pending)})
    return 0 if jobs and not pending else 1

if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--retry-failed', action='store_true')
    a = p.parse_args()
    raise SystemExit(process(read(WORK / 'jobs.json'), read(WORK / 'engines.json'),
                             a.retry_failed))
~~~

Integrate bounded OOM retry from part M: exit worker, lower chunk size, then qualify smaller
model if needed; create new candidate ID and update jobs/coverage mapping in the next planning
pass. Never retry an already approved ID against a different model. The queue records failures
and continues other independent jobs. Detect repeated hardware-wide failures and pause with
report instead of spinning. Use a single-writer process lock around prepare/render/publish.

## O4. IDE orchestrator and approval workflow contracts

Implement tools/voice/run_all.py as phases with an atomic lock and report. The following is the
required dispatch sequence; each step has explicit inputs/outputs and must be wired to real code:

| Phase | Automatic pipeline |
|---|---|
| Prepare | Verify installed model/file hashes, local-only env and GPU qualification; refresh inventory and traces, discover all sources, transcribe, derive personas, generate reference candidates, build job catalog, report blocked groups. |
| Render | Prepare idempotently; compile jobs; queue all due approved inputs; run audio and ASR QA; assemble timed child segments; master parents; generate HTML local audition report grouped by character/station/category, with old/new A/B and bulk action. |
| Publish | Check reviewed digest selections for every final delivery; stage manifest; test actual game and radio with staged assets; run L coverage gate and K/M checks; publish atomically only if complete; write release report. |

Use a bulk approval UI or local report with one-click selection by reviewed persona/group,
plus reject/retake controls for exceptions. User selects an approved take per final logical key
(or explicitly approves a whole reviewed group of exact hashes). Automated objective QA can
rank candidates but cannot manufacture a human reviewer record; render all files without
waiting for audition of each one. Keep privacy: HTML report loads local files only.
For groups with no permission/evidence, no automatic inference. User fixes grouped exceptions,
then reruns Prepare/Render; successful results are reused. Run in-game tests on the actual local
installation, not merely on existence of files. A missing voice, failed QA, unreviewed item or
failed hardware check blocks release but does not block independent renders.

## O5. Acceptance tests for automation

- Fresh Windows setup with missing core tools installs them via Winget (subject to normal
  permission prompts), pins GitHub revisions, downloads model snapshots, creates isolated venvs,
  emits lock/model hashes and engines.json. Repeat setup must preserve validated versions.
- With network disconnected, compile all actual categories from one approved corpus, not
  handcrafted sample rows. Run the queue once with all eligible jobs. Kill/restart mid-run;
  verify successful candidates are reused, stale inputs invalidate IDs, failed jobs are reported,
  and --retry-failed processes only failed/remaining work. Confirm OOM handling on test route.
- Deliberately corrupt receipt/hash, remove a voice or simulate missing permission. Verify
  no false completion, no approval fabrication, no original asset overwritten.
- Batch all character dialogue, combat reactions, announcers, all DJ links, all fictional ads,
  cinematics and other radio/narration. Export coverage by category, persona, station and source.
- Preserve original authorized assets, music, real hosts and all runtime cue IDs.
- Actual user GPU and private corpus not available during plan authoring. The IDE must prove
  install, offline inference, full coverage, and release tests locally; no claim of new audio yet.
