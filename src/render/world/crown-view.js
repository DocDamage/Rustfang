import { TILE } from '../arena/arena-atlas.js';
import { facade } from './facades.js';
export function crownMesh(q,s){
  const {bottom,top,spire,style}=s.crown;
  const hex=style==='federal'?0xd8d6c3:0x969183;
  const a=s.base,b=s.roof;
  for(let i=1;i<bottom.length;i++){
    const A=bottom[i-1],B=bottom[i],C=top[i],D=top[i-1];
    if(!spire&&Math.hypot(A[0]-D[0],A[1]-D[1])<.1)facade(q,A,B,a,b,s,true,1);
    else{
      const at=(u,t)=>[(A[0]+(B[0]-A[0])*u)*(1-t)+(D[0]+(C[0]-D[0])*u)*t,
        a+(b-a)*t,(A[1]+(B[1]-A[1])*u)*(1-t)+(D[1]+(C[1]-D[1])*u)*t];
      const panel=(u,v,t,w,color,shade=1)=>q.quad([at(u,t),at(v,t),at(v,w),at(u,w)],color,{shade,uv:TILE.panel});
      if(spire)panel(0,1,0,1,0x727c75);
      else{
        // Recessed-looking belfry panels, cornices and corner pilasters articulated on tapering sides.
        panel(0,1,0,.12,0xdad3bd);panel(0,1,.88,1,0xe0d9c5);
        panel(0,.16,.12,.88,hex);panel(.84,1,.12,.88,hex);
        panel(.16,.84,.12,.88,0xc4bca8);
        panel(.26,.74,.22,.78,0x454a49);panel(.45,.55,.22,.78,0xa9a795);
        panel(.16,.84,.12,.22,0xe0d9c5);panel(.16,.84,.78,.88,0xe0d9c5);
      }
    }
  }
  q.quad(top.slice(0,4).reverse().map(p=>[p[0],b,p[1]]),hex,{uv:TILE.panel});
}
