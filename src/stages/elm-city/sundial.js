// South Edgewood. Four OSM play surfaces, equipment locations read against CT 2023 orthophotography.
// Horizontal coordinates retain the New Haven grid. Heights of manufactured components are estimates.
import { addBlock,addPrism } from '../../physics/colliders.js';
import { inRing } from '../../physics/prisms.js';

export function localPoint(s,u,v){
  const c=Math.cos(s.yaw),t=Math.sin(s.yaw);
  return [s.x+c*u+t*v,s.z-t*u+c*v];
}
export function mapSundial(plan){
  if(!plan.edgewood)return;
  const {byId,clear}=plan.edgewood,{colliders}=plan,{heightAt}=colliders.land;
  const [rim,small,big,sand]=[1058420693,1058420606,344394982,1058420708].map(byId);
  const surfaces=[rim,small,big,sand];
  plan.edgewood.clear=(x,z)=>clear(x,z)||(x< -3115&&x> -3180&&z< -575&&z> -701&&
    surfaces.some(ring=>inRing(ring,x,z)));
  const group=1058420693;
  const block=(s,u,v,w,d,b,t)=>{
    const [x,z]=localPoint(s,u,v);
    addBlock(colliders,{x,z,yaw:s.yaw,hx:w/2,hz:d/2,y0:s.y+b,y1:s.y+t,group});
  };
  const center=(axis)=>{
    const v=rim.map(p=>p[axis]);return (Math.min(...v)+Math.max(...v))/2;
  };
  const x=center(0),z=center(1),y=Math.max(...rim.map(pt=>heightAt(...pt)))+.035;
  const pad={x,z,y,yaw:Math.PI/2,ring:rim};
  addPrism(colliders,[rim],y-.72,y,group);
  // The low side of the gnomon points into the pool, the high side points north.
  for(let j=0;j<12;j++)block(pad,.25+.45*j,0,.45,.286,-.08,.54+.401*j);
  block(pad,6.13,0,1.55,.294,-.13,.48);
  for(let j=0;j<3;j++)block(pad,5.68+.356*j,0,.357,.286,4.06+.36*j,5.14+.325*j);
  const arcs=[];
  for(const [n,start,end,h,r,d] of [[3,-1.39,-.036,1.57,7.122,.235],[15,.058,3.102,.485,6.91,.578]]){
    for(let i=0;i<n;i++){
      const delta=(end-start)/n,a=start+(i+.5)*delta,span=2*r*Math.tan(delta/2);
      const piece={x:x+r*Math.cos(a),z:z+r*Math.sin(a),yaw:-Math.PI/2-a,h,y,span,d};
      block(piece,0,0,span,d,-.17,h);arcs.push(piece);
    }
  }
  const yard=(x,z,yaw)=>({x,z,yaw,y:heightAt(x,z)});
  const play=yard(-3135.05,-665.22,.498),toddler=yard(-3163.17,-659.21,.65);
  const towers=[[-4.38,2.17],[-2.28,1.71],[2.22,1.34],[6.14,1.34]];
  for(const [u,h] of towers)block(play,u,0,1.28,1.26,-.76,h);
  for(let i=0;i<3;i++){
    const [a,h]=towers[i],[b,H]=towers[i+1];
    block(play,(a+b)/2,0,b-a-1.28,.95,(h+H)/2-(i===2?.63:.225),(h+H)/2-(i===2?.48:0));
  }
  block(play,-5.88,.64,1.94,1.55,-.42,1.36);
  block(play,-6.56,2.25,.84,1.97,-.34,.55);
  block(play,-2.28,1.03,1.04,.69,-.42,1.36);
  block(toddler,0,0,1.73,1.68,-.41,.697);
  block(toddler,1.91,0,2.15,.64,-.4,.42);
  const swings=[{...yard(-3137.24,-689.75,-1.19),w:9.3,h:2.94},{...yard(-3167,-670.44,.54),w:5,h:2.38}];
  for(const s of swings){
    for(const u of [-s.w/2,s.w/2])block(s,u,0,.15,1.76,-.52,s.h);
    block(s,0,0,s.w,.133,s.h-.12,s.h);
  }
  const riders=[yard(-3166.31,-665.15,-.61),yard(-3163.88,-665.58,.43)];
  for(const s of riders)block(s,0,0,.915,.38,-.24,.84);
  plan.sundial={x,z:(z+play.z)/2,pad,arcs,play,toddler,towers,swings,riders,surfaces,heightAt};
}
