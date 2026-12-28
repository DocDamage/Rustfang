// Compare unpainted silhouettes in a common orthographic frame, using actual rig endpoints.
// Usage: node tools/machines/test-outline.mjs <extract.mjs output> [report.json]
import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { MACHINE_MESHES } from '../../src/vehicles/blender-mesh/index.js';
import { ALL_IDS as EVERYONE, GUESTS } from '../../src/config/fighters.js';
// The midway clowns were only ever forged, so they have no meshes of this kind.
const ALL_IDS = EVERYONE.filter((id) => !GUESTS.includes(id));
const [dir,out]=process.argv.slice(2);
const N=512,pp=42;
function raster(mask,x0,y0,x1,y1,x2,y2) {
 const bot=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),top=Math.min(N,Math.ceil(Math.max(y0,y1,y2)));
 for(let y=bot;y<top;y++) {
  let a=Infinity,b=-Infinity;
  if((y0>y)!==(y1>y)){a=b=x0+(x1-x0)*(y-y0)/(y1-y0);}
  if((y1>y)!==(y2>y)){const x=x1+(x2-x1)*(y-y1)/(y2-y1);a=Math.min(a,x);b=Math.max(b,x);}
  if((y2>y)!==(y0>y)){const x=x2+(x0-x2)*(y-y2)/(y0-y2);a=Math.min(a,x);b=Math.max(b,x);}
  if(b>=0&&a<N)mask.fill(1,N*y+Math.max(0,Math.ceil(a)),N*y+Math.min(N,Math.ceil(b)));
 }
}
function project(key){
 const data=JSON.parse(readFileSync(join(dir,key+'.json'))),mesh=MACHINE_MESHES[key];
 const file=readFileSync(join(dir,key+'.bin'));
 const raw=new Float32Array(file.buffer,file.byteOffset,file.length/4);
 return [0,24].map(f=>{
  const masks=[new Uint8Array(N*N),new Uint8Array(N*N)];
  let floor=Infinity;
  for(const [i,p] of data.parts.entries()){
   const m=data.frames[f].mats[i],s=p.side<0?-1:1;
   if(Math.hypot(m[0],m[1],m[2])<.01)continue;
   const xy=new Float64Array(9);
   function draw(pts,idx,isNew){
    const n=idx?idx.length:pts.length/3;
    for(let j=0;j<n;j++){
     const u=3*(idx?idx[j]:j),x=s*pts[u],y=pts[u+1],z=pts[u+2],v=(j%3)*3;
     const h=m[1]*x+m[5]*y+m[9]*z+m[13];
     if(isNew)floor=Math.min(floor,h);
     xy[v]=N/2+pp*(m[0]*x+m[4]*y+m[8]*z+m[12]);
     xy[v+1]=N-32-pp*h;
     xy[v+2]=N/2+pp*(m[2]*x+m[6]*y+m[10]*z+m[14]);
     if(v===6)for(const q of [0,2])raster(masks[q/2],xy[q],xy[1],xy[q+3],xy[4],xy[q+6],xy[7]);
    }
   }
   for(const t of p.shapes)draw(raw.subarray(t.start/4,t.start/4+t.count*3),null,false);
   for(const t of mesh.parts[p.name]??[])draw(t.positions,t.indices,p.name.startsWith('folio'));
  }
  assert.ok(floor>=-.045,key+' frame '+(f+1)+' floor '+floor);
  return {masks,floor};
 });
}
const report=[];
for(const id of ALL_IDS){
 const base=project(id),alt=project(id+'-alt');
 for(const [i,form] of ['vehicle','robot'].entries()){
  const delta=base[i].masks.map((a,j)=>{
   const b=alt[i].masks[j];let union=0,diff=0;
   for(let k=0;k<a.length;k++){union+=a[k]|b[k];diff+=a[k]^b[k];}
   return +(100*diff/union).toFixed(2);
  });
  assert.ok(Math.max(...delta)>=5,id+' '+form);
  report.push({id,form,frontDifferencePct:delta[0],sideDifferencePct:delta[1],
    minNewPanelHeightMetres:+Math.min(base[i].floor,alt[i].floor).toFixed(4)});
  console.log(id,form,...delta);
 }
}
if(out)writeFileSync(out,JSON.stringify(report,null,2)+'\n');
