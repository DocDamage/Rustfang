import { TILE } from '../arena/arena-atlas.js';
import { slab,rod } from './timber-kit.js';

const iron=0x434947,orange=0xce6a2f,yellow=0xffbd53;
function clip(points,value){
  const out=[];
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length],u=value(a),v=value(b);
    if(u>=0)out.push(a);
    if((u>=0)!==(v>=0))out.push(a.map((n,j)=>n+(b[j]-n)*u/(u-v)));
  }
  return out;
}
function yard(q,x,z,w,l,y){
  const cols=Math.round(w/7),rows=Math.round(l/8);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=x-w*.5+i*w/cols,b=a+w/cols,c=z-l*.5+j*l/rows,d=c+l/rows;
    const shade=.83+((i*457+j*23)%13)*.014;
    // Clip each concrete pour to the mill roads. Keep the crossing and its shoulders clear.
    const sx=a+b>0?1:-1;
    const side=c+d>0?1:-1;
    const poly=clip(clip([[a,y,c],[a,y,d],[b,y,d],[b,y,c]],
      ([u])=>sx*u-10.3),
      ([,,v])=>side*v-9.8);
    if(poly.length===4)q.quad(poly,0x858177,{shade,uv:TILE.panel});
    else for(let k=2;k<poly.length;k++)q.quad([poly[0],poly[k-1],poly[k],poly[k]],0x858177,{shade});
  }
}
export function timberLoading(q,{x,z,y},detail){
  // Aprons stop clear of forest slopes.
  yard(q,0,0,209,207,y+.021);
  yard(q,0,-111,142,15,y+.022);
  yard(q,0,111,142,15,y+.022);
  yard(q,-118,0,27,158,y+.023);
  yard(q,118,0,27,158,y+.023);
  for(const side of [-1,1]){
    const u=x+side*11;
    for(const dz of [-4,4]){
      const v=z+dz;
      slab(q,u,y,v,1.3,12,1.3,orange);
      slab(q,u,y,v,2.1,.48,2.2,iron);
      slab(q,u,y+1,v,1.39,1.1,1.39,yellow);
    }
    slab(q,u,y+11.7,z,2,1.2,10,orange);
    for(const d of [-1,1])rod(q,[u,y+2,z+d*4],[u,y+11.9,z-d*4],.27,orange);
    for(const v of [z-3.2,z+3.2]){
      rod(q,[u,y+9,v],[u-side*4,y+13,v],.27,yellow);
    }
  }
  for(const off of [-3.2,3.2]){
    const v=z+off;
    slab(q,x,y+12.8,v,28,.53,.76,orange);
    slab(q,x,y+14.75,v,28,.41,.76,yellow);
    for(let i=0;i<12;i++){
      const u=x-14+i*28/12;
      rod(q,[u,y+(i%2?13:15),v],[u+28/12,y+(i%2?15:13),v],.18,orange);
    }
  }
  slab(q,x-3,y+13,z,4,2.37,7,iron);
  slab(q,x-3,y+15.37,z,4.3,.32,7.3,yellow);
  for(const s of [-1,1])rod(q,[x-3+s*1.3,y+13,z],[x-3+s*.61,y+8.62,z],.063,iron);
  slab(q,x-3,y+8.25,z,1.5,.5,1.2,yellow);
  const U=-105;
  for(let j=-81;j<=67;j+=1.2)slab(q,U,y+.032,j,3.35,.085,.35,0x65513e);
  for(const s of [-1,1])slab(q,U+s*.92,y+.12,-6.75,.19,.12,149,iron,0xa9aaa4);
  for(const s of [-1,1]){
    for(const v of [-95,-52,49,95]){
      const u=s*54;
      slab(q,u,y,v,.18,8,.18,iron);
      slab(q,u,y+7.9,v,2.8,.18,.18,iron);
      for(const k of [-1,1])slab(q,u+k*1.31,y+7.59,v,.55,.37,.68,iron,0xf1cf83);
    }
  }
  if(detail)for(let i=-7;i<=7;i++)for(const side of [-1,1]){
    const u=side*44;
    if(Math.abs(i*5)>14)slab(q,u,y+.08,i*5,9,.015,.14,0xb7aa78);
  }
}

