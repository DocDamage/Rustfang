import {gunzipSync} from 'node:zlib';
import {readFileSync,readdirSync} from 'node:fs';
import {Mesh,BufferGeometry,BufferAttribute,Vector3} from 'three';
import {decodeMachine} from '../src/vehicles/forged.js';
import {clipFractures} from '../src/render/world/fracture-clip.js';
import {unmatched} from './posed-edges.mjs';

const dir=new URL('../assets/machines/',import.meta.url);
let assets=0, tested=0, unchanged=0, open=0;
for(const file of readdirSync(dir).filter(f=>f.endsWith('.rfm'))){
  const data=gunzipSync(readFileSync(new URL(file,dir)));
  const {parts}=decodeMachine(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength));
  assets++;
  for(const part of parts)for(const {positions,indices} of part.shape){
    if(!indices.length)continue;
    const g=new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(positions,3));
    g.setIndex(new BufferAttribute(indices,1));
    g.computeVertexNormals();
    g.computeBoundingBox();
    const m=new Mesh(g),p=m.getVertexPosition(indices[0],new Vector3());
    const size=g.boundingBox.getSize(new Vector3()).length()*.095;
    clipFractures(m,[{x:p.x,z:p.z,y0:p.y-size,y1:p.y+size,hx:size,hz:size,yaw:.31}]);
    tested++;
    if(m.geometry===g)unchanged++;
    const missing=unmatched(m);
    if(missing){open++;console.log(file,part.name,missing);}
    g.dispose();m.geometry.dispose();m.material.dispose();
  }
}
console.log({assets,tested,unchanged,open});
if(!tested||open||unchanged)process.exitCode=1;
