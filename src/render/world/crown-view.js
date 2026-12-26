import { trinityTower } from './trinity.js';
import { unitedTower } from './united-tower.js';
import { TILE } from '../arena/arena-atlas.js';
export function crownMesh(q,s){
  if(s.crown.style==='gothic')return trinityTower(q,s);
  if(s.crown.style==='united')return unitedTower(q,s);
  const {bottom,top,kind}=s.crown,lo=s.base,hi=s.roof;
  const stone=0xdad5c5,trim=0xf0e9d8,dark=0x40494d;
  const hex=kind==='brick'?0x98604b:kind==='stone'||kind==='gothic-belfry'?0x999183:
    kind==='spire'?0x6d7975:kind==='dome'?0x8d9080:stone;
  for(let i=1;i<bottom.length;i++){
    const A=bottom[i-1],B=bottom[i],C=top[i],D=top[i-1];
    const dx=B[0]-A[0],dz=B[1]-A[1],length=Math.hypot(dx,dz),nx=dz/length,nz=-dx/length;
    const at=(u,t,d=0)=>[(A[0]+dx*u)*(1-t)+(D[0]+(C[0]-D[0])*u)*t+nx*d,
      lo+(hi-lo)*t,(A[1]+dz*u)*(1-t)+(D[1]+(C[1]-D[1])*u)*t+nz*d];
    const panel=(u,v,t,w,color,d=0)=>q.quad([at(u,t,d),at(v,t,d),at(v,w,d),at(u,w,d)],color,{uv:TILE.panel});
    panel(0,1,0,1,hex);
    if(kind==='spire'||kind==='dome'||kind==='cornice')continue;
    const arch=(u,v,y0,y1,color,d)=>{
      const mid=(u+v)/2,cap=.19;
      panel(u,v,y0,y1-cap,color,d);
      for(let k=0;k<12;k++){
        const a=k*Math.PI/12,b=(k+1)*Math.PI/12;
        const p=t=>at(mid+(v-u)*.5*Math.cos(t),y1-cap+cap*Math.sin(t),d);
        q.quad([at(mid,y1-cap,d),p(a),p(b),p(b)],color);
      }
    };
    if(kind==='clock'){
      const r=Math.min(length*.36,(hi-lo)*.39);
      const point=(x,y,d)=>at(.5+x/length,.5+y/(hi-lo),d);
      for(let j=0;j<48;j++){
        const a=j*Math.PI/24,b=(j+1)*Math.PI/24;
        const p=(t,R,d)=>point(Math.sin(t)*R,Math.cos(t)*R,d);
        q.quad([point(0,0,.025),p(a,r,.025),p(b,r,.025),p(b,r,.025)],0xe2ddca);
        q.quad([p(a,r,.04),p(b,r,.04),p(b,r*.88,.04),p(a,r*.88,.04)],dark);
        if(j%4===0)q.quad([p(a,r*.66,.05),p(a+.09,r*.66,.05),
          p(a+.09,r*.82,.05),p(a,r*.82,.05)],dark);
      }
      q.quad([point(-.04,0,.07),point(.04,0,.07),point(.04,r*.64,.07),point(-.04,r*.64,.07)],dark);
      q.quad([point(0,-.04,.07),point(0,.04,.07),point(r*.47,-.18,.07),point(r*.47,-.26,.07)],dark);
    }else if(kind==='belfry'||kind==='gothic-belfry'){
      panel(0,1,0,.1,trim,.06);panel(0,1,.9,1,trim,.06);
      if(kind==='gothic-belfry'){
        for(let j=0;j<3;j++){const a=.12+j*.27;arch(a,a+.17,.14,.88,dark,.035);}
      }else{
        arch(.22,.78,.14,.86,dark,.025);
        for(let j=1;j<=5;j++)panel(.25,.75,.12+j*.1,.15+j*.1,0x777a71,.06);
        panel(.06,.15,.1,.9,trim,.075);panel(.85,.94,.1,.9,trim,.075);
      }
    }else if(kind==='brick')arch(.26,.74,.13,.86,trim,.03);
  }
  const center=top.slice(0,-1).reduce(([x,z],p)=>[x+p[0]/(top.length-1),z+p[1]/(top.length-1)],[0,0]);
  for(let i=1;i<top.length;i++){
    const A=[top[i-1][0],hi,top[i-1][1]],B=[top[i][0],hi,top[i][1]],C=[center[0],hi,center[1]];
    q.quad([B,A,C,C],hex,{uv:TILE.panel});
  }
}
