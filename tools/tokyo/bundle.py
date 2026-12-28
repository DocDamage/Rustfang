"""Bundle nearby gzip members without changing TYO1 offsets or object IDs."""
from regions import regions,Path
from collections import Counter
import sys,json
root=Path(sys.argv[1])/'regions'
out=Path('assets/stages/tokyo/extension');out.mkdir(exist_ok=True)
catalog={}
total=Counter()
for r,(_,__,x,X,z,Z) in regions.items():
    source=root/r/'pages'
    if not (source/'manifest.json').exists():continue
    manifest=json.loads((source/'manifest.json').read_text())
    total.update(manifest['records'])
    pages={}
    catalog[r]=dict(bounds=manifest['bounds'],records=manifest['records'],pages=pages)
    index=0;chunk=bytearray()
    def write():
        (out/f'{r}-{index}.bin').write_bytes(chunk)
        chunk.clear()
    for i in range(x,X):
        for j in (range(z,Z) if i%2 else reversed(range(z,Z))):
            key=f'{i}_{j}'
            data=(source/f'{key}.bin.gz').read_bytes()
            if chunk and len(chunk)+len(data)>735000:
                write();index+=1
            pages[key]=[index,len(chunk),len(data)]
            chunk.extend(data)
    write()
    print(r,len(pages),index+1)
print(total)
(out/'index.json').write_text(json.dumps(catalog,separators=(',',':'))+'\n')
