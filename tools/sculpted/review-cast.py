"""Review a finished model or batch. Run at repo root with NODE_PATH pointing at Playwright."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import argparse, hashlib, subprocess, os, json, re, sys, shutil, time
cli=argparse.ArgumentParser()
cli.add_argument('ids',nargs='+')
cli.add_argument('--jobs',type=int,default=3,choices=range(1,5))
cli.add_argument('--rebuild',action='store_true',help='Run the individual build.py and export.py after drafting the pattern')
cli.add_argument('--force',action='store_true',help='Recapture unchanged game tests too')
args=cli.parse_args()
tools=Path('tools/sculpted')
preferred=Path('C:/Program Files/Blender Foundation/Blender 5.3/blender.exe')
blender=os.environ.get('BLENDER') or (preferred if preferred.is_file() else shutil.which('blender'))
addon=Path(os.environ['APPDATA'])/'Blender Foundation/Blender/5.3/extensions/user_default/handy_weight_edit'
artists=json.loads((tools/'musicians.json').read_text())
ids=list(dict.fromkeys(q.lower() for q in args.ids))
for key in ids:
    if not re.fullmatch('rf[0-9]{3}[a-d]',key) and key not in artists:cli.error('Unknown ID '+key)
def digest(paths):
    h=hashlib.sha256()
    for path in paths:
        h.update(str(path).encode());h.update(hashlib.sha256(path.read_bytes()).digest())
    return h.hexdigest()
street=tools/'rf117/street.cjs'
def runtime():
    return digest([street,tools/'musicians.json',Path('index.html'),
                   *sorted(tools.glob('*/*-review.mjs')),
                   *sorted(Path('src').rglob('*.js'))])
def run(folder,label,*command):
    start=time.monotonic()
    log=folder/(label+'.log')
    with log.open('wb') as out:
        status=subprocess.run(command,stdout=out,stderr=subprocess.STDOUT,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
    if status.returncode:raise RuntimeError(str(log)+'\n'+log.read_text(errors='replace')[-1300:])
    print(folder.name,label,round(time.monotonic()-start,1),'s',flush=True)
def review(key):
    base=Path('art/pedestrians')/key.upper();game=base/'game';source=tools/key
    sewer=re.fullmatch('rf011[a-d]',key) is not None
    patrol=key=='rf001a'
    gas=key in {'rf012a','rf012b'}
    asset=Path('assets/sculpted')/(key+('-realism' if sewer or patrol or gas else '')+'.rfs')
    if args.rebuild:
        os.environ.setdefault('MPLCONFIGDIR',str(Path('vendor/mpl').resolve()))
        run(base,'pattern','vendor/garment-venv/Scripts/python.exe',source/'pattern.py')
        run(base,'build',blender,'-b','--factory-startup','--python-exit-code','1','-P',source/'build.py')
        run(base,'export',blender,'-b','--factory-startup',base/'realism'/(base.name+'.blend'),'--python-exit-code','1','-P',source/'export.py')
    version=runtime()
    data=asset.read_bytes()
    if data!=(game/(key+'.rfs')).read_bytes():raise ValueError('Export mismatch '+key)
    sha=hashlib.sha256(data).hexdigest()
    stamp=game/'review-inputs.json'
    cached=json.loads(stamp.read_text()) if stamp.exists() and not args.force else {}
    jobs={'still':('street',['front.png','right.png','left.png','back.png','portrait.png','work.png','walk.png','run.png','flail.png','street.png']),
          'loop':('walk-loop',['walk-loop.mp4']),'run':('run-capture',['run.mp4'])}
    work=('sewerHaul','haul.mp4',90,45) if sewer else ('patrolRadio','radio-call.mp4',270,270) if patrol else (
        ('gasValve','valve.mp4',114,57) if gas else None)
    if work:jobs['still'][1].append(work[1])
    if key in artists:jobs['performance']=('performance',['performance.mp4'])
    if key in {'mu-mile-marker','mu-cherry-toll','mu-fog-index','mu-indigo-quill','mu-gravel-jack','mu-mothbyte'}:
        jobs['performance'][1].extend(('stage-front.png','stage-oblique.png'))
    if key in {'mu-cherry-toll','mu-indigo-quill'}:jobs['performance'][1].append('solo-rear-quarter.png')
    if key=='mu-fog-index':
        jobs['loop'][1].append('walk-loop-rear-quarter.png')
        jobs['run'][1].append('run-rear-quarter.png')
    results={}
    def capture(mode):
        report,outputs=jobs[mode];paths=[game/(report+'.json')]+[game/x for x in outputs]
        if cached.get('source')==version and cached.get('asset')==sha and all(p.is_file() for p in paths) and digest(paths)==cached.get(mode):
            print(key,mode,'unchanged',flush=True)
        else:run(base,mode,'node',street,'--id='+key,'--'+mode)
        info=json.loads(paths[0].read_text())
        if not (info['hash']==sha and info['gl'] and info['phase']=='playing' and info['renderer']=='gear-redesign' and info['hdr']):raise ValueError(str(paths[0]))
        if mode!='still' and info['frames']!=info['uniqueFrames']:raise ValueError(mode)
        if work and mode=='still':
            name,_clip,count,video_count=work
            cycle=info.get(name,{})
            if (cycle.get('frames'),cycle.get('uniqueVideoFrames'))!=(count,video_count):
                raise ValueError('Incomplete work cycle '+key)
        results[mode]=digest(paths)
    with ThreadPoolExecutor(args.jobs) as pool:
        pending=[pool.submit(capture,mode) for mode in jobs]
        run(base,'weights',blender,'-b','--factory-startup','--python-exit-code','1','-P',tools/'tailor/audit_skin.py','--',addon,asset)
        run(base,'grip','node','--input-type=module','-e',"globalThis.location={search:'?sculpt="+key+"'};await import('./tools/test-pedestrian-grips.mjs')")
        for job in pending:job.result()
    if version!=runtime() or data!=asset.read_bytes():raise ValueError('Game or model changed during capture '+key)
    run(base,'actions','ffmpeg','-loglevel','error','-y',*[v for img in ('front','work','walk','run') for v in ('-i',game/(img+'.png'))],'-filter_complex','hstack=inputs=4,scale=1024:-1','-frames:v','1',base/'actions.png')
    run(base,'comparison','node',tools/'rf001b/compare.cjs',base.name)
    stamp.write_text(json.dumps(dict(source=version,asset=sha,**results),indent=2)+'\n')
    print(key,'ready for visual inspection',flush=True)
errors=[]
for key in ids:
    try:review(key)
    except Exception as err:errors.append(key);print(err,file=sys.stderr,flush=True)
if errors:sys.exit('Review failed '+', '.join(errors))

