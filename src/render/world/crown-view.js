import { TILE } from '../arena/arena-atlas.js';
import { facade } from './facades.js';
export function crownMesh(q,s){
  const {bottom,top,spire,style}=s.crown;
  const hex=style==='federal'?0xd8d6c3:0x969183;
  const a=s.base,b=s.roof;
  for(let i=1;i<bottom.length;i++){
    const A=bottom[i-1],B=bottom[i],C=top[i],D=top[i-1];
    if(!spire&&Math.hypot(A[0]-D[0],A[1]-D[1])<.1)facade(q,A,B,a,b,s,true,1);
    else q.quad([[A[0],a,A[1]],[B[0],a,B[1]],[C[0],b,C[1]],[D[0],b,D[1]]],
      spire?0x727c75:hex,{uv:TILE.panel});
  }
  q.quad(top.slice(0,4).reverse().map(p=>[p[0],b,p[1]]),hex,{uv:TILE.panel});
}
