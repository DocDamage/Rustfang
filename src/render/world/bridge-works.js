// Decks, steel through-trusses, guardrails and distinctive lift-bridge towers.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { bridgePoint } from '../../stages/elm-city/bridge-structures.js';
import { grandBridge } from './grand-bridge.js';
import { Vector3 } from 'three';

function beam(q,a,b,w,hex){
  const A=new Vector3(...a),B=new Vector3(...b),v=B.clone().sub(A).normalize();
  const axis=Math.abs(v.y)>.9?new Vector3(1,0,0):new Vector3(0,1,0);
  const u=v.clone().cross(axis).normalize().multiplyScalar(w/2);
  const t=v.clone().cross(u).normalize().multiplyScalar(w/2);
  const pts=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([x,y])=>
    p.clone().addScaledVector(u,x).addScaledVector(t,y).toArray());
  const x=pts(A),y=pts(B);
  for(let i=0;i<4;i++)q.quad([x[i],x[(i+1)%4],y[(i+1)%4],y[i]],hex,{shade:.8+i*.05});
  q.quad(x,hex);q.quad(y.reverse(),hex);
}
export function bridgeMesh(work){
  const q=createMeshBuilder(),{b,sections,towers}=work;
  if(b.name==='Grand Avenue Bridge')return grandBridge(q,work,beam);
  const steel=0x62716e,dark=0x455052,deck=0x55555a,rail=0xb6ae90;
  const point=(a,k,up=0)=>bridgePoint(b,a.s,a[k],a.y+up);
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],c=sections[i];
    q.quad([point(a,'left',.055),point(a,'right',.055),point(c,'right',.055),point(c,'left',.055)],deck);
    for(const k of ['left','right']){
      q.quad([point(a,k,.055),point(c,k,.055),point(c,k,-.8),point(a,k,-.8)],steel);
      beam(q,point(a,k,1.05),point(c,k,1.05),.18,rail);
      beam(q,point(a,k,.48),point(c,k,.48),.09,steel);
      beam(q,point(a,k),point(a,k,1.1),.14,steel);
      beam(q,point(a,k,-.9),point(c,k,-.9),.44,dark);
    }
    const mid=(a.s+c.s)/2/b.length;
    const truss=towers.length?mid>.29&&mid<.55:mid>.06&&mid<.94;
    if(truss){
      const h=towers.length?7:5.4;
      for(const k of ['left','right']){
        beam(q,point(a,k,h),point(c,k,h),.36,steel);
        beam(q,point(a,k,.9),point(c,k,h),.27,steel);
        if(i%2===0)beam(q,point(a,k,.9),point(a,k,h),.3,steel);
      }
      if(i%3===0)beam(q,point(a,'left',h),point(a,'right',h),.4,steel);
    }
  }
  for(const fraction of towers){
    const a=sections[Math.round(fraction*(sections.length-1))];
    for(const k of ['left','right']){
      for(const sign of [-1,1]){
        const p=bridgePoint(b,a.s+sign*1.1,a[k],a.y);
        const top=[p[0],p[1]+38,p[2]];
        beam(q,p,top,.95,steel);
        for(let h=1;h<36;h+=5){
          const other=bridgePoint(b,a.s-sign*1.1,a[k],a.y+h+5);
          beam(q,[p[0],p[1]+h,p[2]],other,.42,dark);
        }
      }
      beam(q,point(a,k,5),point(a,k,36),1.15,dark);
    }
    beam(q,point(a,'left',38),point(a,'right',38),1.1,steel);
    beam(q,point(a,'left',34),point(a,'right',34),.65,steel);
  }
  return q.build();
}
