// University of New Haven, main drive at Pruden Street. Radii fitted to the 2023 CT orthophoto
// (EPSG:6433, easting 287025–287075, northing 203350–203390). Elevations in NAVD88 metres.
import { addBlock } from '../../physics/colliders.js';

export function mapUnhEntry(plan){
  const {colliders}=plan,{heightAt}=colliders.land;
  const gates=[
    {x:-3959.515,z:1832.395,r:4.886,a:-2.023,b:-.466},
    {x:-3937.355,z:1821.895,r:4.74,a:2.705,b:4.358},
  ];
  const origin=(x,z,yaw)=>({x,z,yaw,y:heightAt(x,z)});
  const rails=[],piers=[],walls=[];
  function block(s,hx,hz,top){
    addBlock(colliders,{x:s.x,z:s.z,yaw:s.yaw,hx,hz,y0:s.y-.6,y1:s.y+top});
  }
  function span(list,[x,z],[X,Z],r,h){
    const s=origin((x+X)/2,(z+Z)/2,-Math.atan2(Z-z,X-x));
    s.w=Math.hypot(Z-z,X-x);s.h=h;
    block(s,s.w/2,r,h);list.push(s);
  }
  function pier(x,z,yaw,ball=true){
    const s=origin(x,z,yaw);
    block(s,.318,.318,ball?2.138:2.491);
    piers.push({...s,ball});
  }
  for(const g of gates){
    const {x,z,r,a,b}=g,mid=(a+b)/2;
    g.y=heightAt(x+r*Math.cos(mid),z+r*Math.sin(mid));
    for(let i=0;i<14;i++){
      const angle=a+(b-a)*(i+.5)/14;
      const s=origin(x+r*Math.cos(angle),z+r*Math.sin(angle),-angle-Math.PI/2);
      s.y=g.y;block(s,r*Math.tan((b-a)/28)+.008,.239,2.435);
    }
    for(const angle of [a,b]){
      const dx=Math.cos(angle),dz=Math.sin(angle),sign=angle===a?-1:1;
      const u=x+r*dx,v=z+r*dz,t=-angle-Math.PI/2;
      pier(u,v,t,false);
      pier(u-sign*.705*dz,v+sign*.705*dx,t);
    }
  }
  // The western return stops at the gap in the walk. The other wall parallels Boston Post Road.
  span(walls,[-3966.73,1830.36],[-3971.28,1832.49],.22,1.761);
  span(walls,[-3937.65,1817.15],[-3927.1,1812.37],.22,1.761);
  pier(-3966.73,1830.36,.439);
  pier(-3971.28,1832.49,.439);
  for(const [a,b] of [[[-3954.87,1831],[-3954.47,1845.27]],[[-3941.36,1824.33],[-3940.8,1844.68]]]){
    span(rails,a,b,.051,1.12);
  }
  const crossing=origin(-3962.62,1826.26,2.031);
  block(origin(gates[0].x,gates[0].z,0),.198,.198,5.14);
  block(crossing,.096,.096,3.34);
  plan.unhEntry={x:-3949,z:1824,gates,piers,rails,walls,crossing,heightAt};
}
