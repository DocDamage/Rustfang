"""Merge independently delivered Rustfang radio volumes into one playable catalogue."""
from pathlib import Path
import hashlib,json,csv,sys
ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'assets'/'radio'
NAMES={'comedy':'105.7 — Rustbelt Laughs','horror':'99.3 — Dead Frequency','science':'91.7 — Cortex','daily-life':'103.5 — Street Talk','food':'96.1 — Grease Trap Kitchen','travel':'92.5 — The Long Road','mystery':'96.6 — Strange Signals','history':'88.1 — Time Capsule','sports':'97.1 — The Pit','nature':'90.5 — Beyond the City','variety':'100.9 — Open Channel','hobbies':'94.3 — Backlot Radio','technology':'93.7 — Machine Talk','scifi':'89.5 — Future Shock','drama':'95.5 — Rustfang Radio Theatre','detective':'98.3 — The Case Files'}
ALLOWED={'Public domain (US)','CC BY 4.0','CC BY-SA 4.0'}
def digest(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def main():
 rows={}
 current=BASE/'manifest.json'
 if current.exists():
  m=json.loads(current.read_text(encoding='utf8'))
  for station in m['stations']:
   for r in station['tracks']: rows[r['id']]=r
 for p in sorted((BASE/'receipts').glob('*.json')):
  r=json.loads(p.read_text(encoding='utf8'))
  if r['id'] in rows and rows[r['id']]['sha256']!=r['sha256']:
   raise ValueError('Conflicting recording ID: '+r['id'])
  rows[r['id']]=r
 stations={};hashes=set()
 for r in sorted(rows.values(),key=lambda x:x['id']):
  p=(BASE/r['file']).resolve()
  if BASE.resolve() not in p.parents:raise ValueError('Path traversal '+r['id'])
  if not p.is_file():raise FileNotFoundError(f"Missing {p}; extract all intended parts")
  if p.stat().st_size!=r['bytes'] or digest(p)!=r['sha256']:raise ValueError('Checksum mismatch: '+r['id'])
  if r['license'] not in ALLOWED or r['duration_seconds']<=0:raise ValueError('Invalid license or duration: '+r['id'])
  if r['sha256'] in hashes:continue
  hashes.add(r['sha256'])
  stations.setdefault(r['category'],[]).append(r)
 out=[dict(id=k,name=NAMES.get(k,k.title()),tracks=sorted(v,key=lambda x:(not x['kind'].startswith(('full podcast','podcast program')),x['title']))) for k,v in sorted(stations.items())]
 manifest={'schema':1,'project':'Rustfang','stations':out}
 (BASE/'manifest.json.tmp').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
 (BASE/'manifest.json.tmp').replace(current)
 flat=[r for s in out for r in s['tracks']]
 credits=['# Rustfang radio credits','','Each recording retains its own license. See source and license links.','']
 for station in out:
  credits+=['## '+station['name'],'']
  for r in station['tracks']:
   credits.append(f"- **{r['title']}** — {r['creator']} ({r['series']}); [{r['license']}]({r['license_url']}); [source]({r['source_page']}); {r['changes']}")
  credits.append('')
  (BASE/(station['id']+'.m3u8')).write_text('#EXTM3U\n'+''.join(f"#EXTINF:{round(r['duration_seconds'])},{r['title']}\n{r['file']}\n" for r in station['tracks']),encoding='utf8')
 (BASE/'CREDITS.md').write_text('\n'.join(credits),encoding='utf8')
 fields=['id','title','creator','series','kind','category','duration_seconds','license','license_url','source_page','source_audio','file','sha256','bytes']
 with (BASE/'catalog.csv').open('w',encoding='utf-8-sig',newline='') as f:
  writer=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore');writer.writeheader();writer.writerows(flat)
 summary={'count':len(flat),'podcasts':sum(r['kind'].startswith(('full podcast','podcast program')) for r in flat),'readings':sum(r['kind']=='complete spoken-word reading' for r in flat),'hours':round(sum(r['duration_seconds'] for r in flat)/3600,2),'bytes':sum(r['bytes'] for r in flat),'stations':{s['id']:len(s['tracks']) for s in out}}
 (BASE/'SUMMARY.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
 print(json.dumps(summary,indent=2))
if __name__=='__main__':main()
