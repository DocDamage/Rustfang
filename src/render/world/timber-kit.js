// Flat-shaded lumber, round tanks and steel sections. All share the existing world batching material.
import { TILE } from '../arena/arena-atlas.js';

const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=v=>{const d=Math.hypot(...v)||1;return v.map(a=>a/d);};
export function rod(q,a,b,r,color,sides=4,end=r,cap=color){
  const d=unit(b.map((n,i)=>n-a[i]));
  const u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),v=cross(d,u);
  const radius=sides===4?r*Math.SQRT2:r;
  const top=sides===4?end*Math.SQRT2:end;
  let pa,pb;
  for(let i=0;i<=sides;i++){
    const t=2*Math.PI*(i+.5)/sides,co=Math.cos(t),sn=Math.sin(t);
    const off=u.map((n,j)=>n*co+v[j]*sn);
    const A=a.map((n,j)=>n+off[j]*radius),B=b.map((n,j)=>n+off[j]*top);
    if(i){
      q.quad([pa,A,B,pb],color,{shade:i%2?.95:1});
      if(cap!==null){
        q.quad([a,A,pa,pa],cap);
        q.quad([b,pb,B,B],cap);
      }
    }
    pa=A;pb=B;
  }
}
export function slab(q,x,y,z,w,h,l,color,top=color,tile=TILE.plain){
  const a=x-w/2,b=x+w/2,c=z-l/2,d=z+l/2,t=y+h;
  const ring=[[a,c],[b,c],[b,d],[a,d],[a,c]];
  for(let i=1;i<ring.length;i++){
    const [u,v]=ring[i-1],[U,V]=ring[i];
    q.quad([[u,y,v],[u,t,v],[U,t,V],[U,y,V]],color,{uv:tile});
  }
  q.quad([[a,t,c],[a,t,d],[b,t,d],[b,t,c]],top);
  q.quad([[a,y,c],[b,y,c],[b,y,d],[a,y,d]],color);
}
