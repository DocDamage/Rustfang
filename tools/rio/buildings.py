from geo import *
import struct
area=city()
sh.prepare(area)
count=0
def save(rows):
 global count
 polys=sh.from_geojson([r[r.index(b'"geometry":')+11:-1].strip()[:-1] for r in rows],on_invalid='ignore')
 polys=sh.transform(polys,local,interleaved=False)
 valid=sh.contains(area,sh.centroid(polys)) & (sh.area(polys)>14) & sh.is_valid(polys)
 simple=sh.simplify(polys[valid],.42)
 heights=[float(r.split(b'"height":')[1].split(b',')[0]) for r,b in zip(rows,valid) if b]
 for geom,h in zip(simple,heights):
  if geom.geom_type!='Polygon':continue
  ring=np.rint(np.asarray(geom.exterior.coords)[:-1]*4).astype(int)
  if not 3<=len(ring)<=255:continue
  x,z=ring[0];i,j=x//2000,z//2000
  key=(i,j)
  out=tiles.setdefault(key,bytearray())
  out.extend(struct.pack('<HHBB',x%2000,z%2000,len(ring),max(0,min(255,round(h*2)))))
  out.extend((ring[1:]-ring[0]).astype('<i2').tobytes())
  count+=1
tiles={}
for k in ('211200003','211200012'):
 rows=[]
 for row in gzip.open(D/(k+'.gz')):
  if b'"Polygon"' not in row:continue
  rows.append(row)
  if len(rows)==16000:
   save(rows);rows=[]
 if rows:save(rows)
 print('processed',k,count,flush=True)
out=bytearray();n=0
for (i,j),v in sorted(tiles.items()):
 out.extend(struct.pack('<hhI',i,j,len(v)));out.extend(v)
 if len(out)>810000:
  dump('build'+str(n),bytes(out));out.clear();n+=1
if out:dump('build'+str(n),bytes(out))
print('count',count,'tiles',len(tiles))
dump('manifest',json.dumps(dict(build=n+bool(out),road=len(list(P.glob('road*.gz'))),terrain=len(list(P.glob('terrain*.gz'))),count=count),separators=(',',':')).encode())
