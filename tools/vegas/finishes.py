"""Append OSM roof forms and wall paint to the sampled height array."""
import gzip
import json
import pathlib
import sys

import numpy as np

source = json.load(open(sys.argv[1]))[1]
tags = {osm:t for osm,t,_ in source}
file = pathlib.Path(sys.argv[2])/'roofs.bin.gz'
records = json.loads(gzip.decompress((file.parent/'buildings.json.gz').read_bytes()))
raw = np.frombuffer(gzip.decompress(file.read_bytes()),'<u2').reshape(len(records),3)
result=np.zeros((len(records),5),'<u2')
result[:,:3]=raw
colors={'white':'#fff9ee','black':'#181621','brown':'#80542b','grey':'#8d8f95','gold':'#d1a547','green':'#187357'}
forms=['','flat','dome','pyramidal','hipped','gabled','skillion','round','hipped-and-gabled','half-hipped','slanted']
for i,row in enumerate(records):
    tag=tags[row[0]]
    form=tag.get('roof:shape','')
    color=tag.get('building:colour','')
    color=colors.get(color,color)
    rgb=int(color[1:],16) if color.startswith('#') else 0
    result[i,3]=(forms.index(form) if form in forms else 0) + ((rgb>>16)<<8)
    result[i,4]=rgb&65535
file.write_bytes(gzip.compress(result.tobytes(),mtime=0))
