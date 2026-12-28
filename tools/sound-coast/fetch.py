from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import os,json,time,urllib.request as r,urllib.parse as u
towns=['Milford','Stratford','Bridgeport','Fairfield','Westport','Trumbull']
def get(host,**kwargs):
 return r.urlopen(host+'?'+u.urlencode(kwargs),timeout=100).read()
base='https://cteco.uconn.edu/ctraster/rest/services/'
def fetch(job):
 kind,i,j=job
 path=Path(f'{kind}_{i}_{j}')
 if path.exists():return
 for t in range(5):
  try:
   if kind=='build':
    data=get('https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services/2D_Building_Footprints/FeatureServer/0/query',f='json',outFields='OBJECTID',outSR=6433,where="Municipality='"+i+"'",resultOffset=j,resultRecordCount=2000,orderByFields='OBJECTID',geometryPrecision=1,maxAllowableOffset=.2)
    d=json.loads(data)
    assert 'features'in d,d.get('error')
   else:
    x,z=291000+5000*i,205200-5000*j
    step={'dem':4,'dsm':2,'im':0}[kind];h=step/2
    options=dict(bbox=f'{x-h},{z-5000-h},{x+5000+h},{z+h}',bboxSR=6433,imageSR=6433,f='image')
    if step:
     n=5000//step+1
     options.update(size=f'{n},{n}',format='tiff',pixelType='F32',compression='NONE')
    else:options.update(size='2500,2500',format='jpg')
    data=get(base+{'dem':'elevation/Statewide2023','dsm':'elevation/MaxSurfaceHeight_2023','im':'images/Ortho_2023'}[kind]+'/ImageServer/exportImage',**options)
    assert data[:2]in [b'II',b'MM',b'\xff\xd8'],data[:100]
   path.write_bytes(data);print(path,len(data),flush=True);return
  except Exception as e:
   if t==4:print('FAIL',path,e,flush=True)
   time.sleep(2+t)
def town(name):
 for j in range(0,60000,2000):
  fetch(('build',name,j))
  if not json.loads(Path(f'build_{name}_{j}').read_bytes()).get('exceededTransferLimit'):break
cells=[(-i,j) for i,js in [(2,[1,2]),(3,[0,1,2]),(4,[0,1,2,3]),(5,[0,1,2,3]),(6,[0,1,2,3,4]),(7,[1,2,3,4]),(8,[2,3,4]),(9,[3,4,5])]for j in js]
original_cells=set(cells)
west=os.getenv('SOUND_WEST')=='1'
if west:
 towns=['Norwalk','Darien','Stamford','Greenwich','New Canaan']
 cells=[(-i,j) for i,js in [(8,[3,4,5]),(9,[3,4,5]),(10,range(2,7)),(11,range(2,7)),(12,range(2,8)),(13,range(3,8)),(14,[4,5])] for j in js]
if __name__=='__main__':
 with ThreadPoolExecutor(7) as a, ThreadPoolExecutor(3) as b:
  t=b.map(town,towns)
  list(a.map(fetch,[(k,i,j)for k in ['dem','im','dsm']for i,j in cells]))
  list(t)
