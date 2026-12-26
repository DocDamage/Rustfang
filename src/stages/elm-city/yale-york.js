// YNHH's 2023 walking map identifies entrances on this single CT building footprint.
// The extra outlines follow major changes of roof height on CT ECO MaxSurfaceHeight_2023,
// sampled at 0.5 m in EPSG:6433. Parapet lines and porte-cochere dimensions are estimates.
import { addPrism,addBlock } from '../../physics/colliders.js';

const closed=points=>[...points,points[0]];
function cedar(plan,s){
  // Cedar Street way 1092342494. The CT ring is continuous across the enclosed connector.
  const [r,...holes]=s.polygons[1],at=i=>r[i-60];
  function edge(i,k){
    const a=at(i),b=at(i+1),offset=([x,z])=>.9254*(x+1653.765)-.379*(z-543.428);
    const f=(k-offset(a))/(offset(b)-offset(a));
    return a.map((v,j)=>v+f*(b[j]-v));
  }
  const a=edge(77,-6.4),b=edge(79,6.4),c=edge(482,6.4),d=edge(484,-6.4);
  // The 780 Howard drive hugs a low projecting canopy instead of the wall of the next floor.
  const west=closed([...r.slice(0,18),a,d,...r.slice(425,450),[-1696.83,753.9],[-1708.1,724.5],
    ...r.slice(458,-1)]);
  const east=closed([b,...r.slice(20,423),c]);
  const walk=closed([a,at(78),at(79),b,c,at(483),at(484),d]);
  const y=plan.colliders.land.heightAt(-1650,553)+5.95;
  // Retain the existing broad-phase cell coverage on the west part. Both courtyards are west.
  s.polygons[1]=s.shapes[1].rings=[west,...holes];
  for(const [ring,lo,hi] of [[east,s.base,s.roof],[walk,y,29.6]]){
    s.polygons.push([ring]);
    s.shapes.push(addPrism(plan.colliders,[ring],lo,hi,s.group));
  }
  return {at,a,b,c,d,y};
}

export function mapYaleYork(plan){
  const s=plan.structures.find(t=>t.id===1215537&&!t.passage);
  if(!s||s.yaleYork)return;
  const r=s.polygons[0][0],at=i=>r[(i+40)%624];
  const wings=[],doors=[],set=plan.colliders,tunnel=cedar(plan,s);
  const deck=18.34;
  s.yaleYork={wings,doors,deck,tunnel};
  // The Park Street off-loading loop runs under the canopy included in the CT roof outline.
  s.polygons[0]=s.shapes[0].rings=[[...r.slice(0,46),...r.slice(50)]];
  s.shapes[0].maxY=deck;
  const span=(a,b)=>Array.from({length:b-a+1},(_,i)=>at(a+i));
  function wing(style,points,hi,lo=deck){
    const ring=closed(points);
    const shape=addPrism(set,[ring],lo,hi,s.group);
    wings.push({style,ring,lo,hi,shape});
  }
  wing('south',[...span(54,55),...span(584,589),at(597),at(601),[-1774,471],[-1755,473],
    [-1730,487],at(37),at(40)],41.4);
  wing('kids',[...span(589,603),[-1784,501],[-1794,526]],31.26);
  wing('kids',[...span(603,623),...span(0,4),[-1791,446],[-1770,458],[-1779,479],[-1795,493]],62.52);
  wing('roof',[[-1825,452],[-1807,446],[-1776,462],[-1784,479],[-1800,490],[-1823,480]],66.35,62.52);
  wing('north',[...span(11,26),[-1741,365],[-1760,396],[-1740,405],[-1755,431]],76.88);
  wing('roof',[[-1771,354],[-1749,366],[-1778,415],[-1796,404]],80.5,76.88);
  wing('atrium',[[-1739,365],[-1723,373],[-1740,403],[-1758,395]],43.78);
  wing('atrium',[[-1770,431],[-1754,431],[-1728,445],[-1734,470],[-1755,469],[-1773,458]],28.5);
  wing('east',[[-1754,426],[-1739,419],[-1723,429],[-1702,421],[-1693,419],
    [-1691,431],[-1695,435],at(29),at(30),at(33),at(36),[-1719,468],[-1739,508],[-1752,502],
    [-1728,446]],50.55);
  wing('east',[[-1705,428],[-1692,402],[-1678,402],[-1677,412],[-1693,440]],50.67);
  wing('roof',[[-1725,431],[-1719,424],[-1704,424],[-1697,430],[-1697,445],
    [-1705,452],[-1719,451],[-1725,444]],59.68,50.55);
  function entry(id,A,B,radius,depth,height,posts,offset=0){
    const dx=A[0]-B[0],dz=A[1]-B[1],yaw=Math.atan2(-dz,dx),l=Math.hypot(dx,dz);
    const pos=(u,d)=>[(A[0]+B[0])*.5-(u*dx-d*dz)/l,(A[1]+B[1])*.5-(u*dz+d*dx)/l];
    const y=set.land.heightAt(...pos(offset,2));
    doors.push({id,A,B,grade:set.land.heightAt,radius,depth,height,posts,y,offset});
    function block(u,d,hx,hz,y0,y1){
      const [x,z]=pos(u+offset,d);
      addBlock(set,{x,z,hx,hz,yaw,y0,y1,group:s.group});
    }
    block(0,depth/2,radius,depth/2,y+height-.24,y+height+.37);
    for(const [u,d,r] of posts)block(u,d,r,r,y-.8,y+height);
  }
  entry('main',at(36),at(37),10.02,10.4,4.82,[[-8.7,2,.29],[8.7,2,.29],[-5.7,9.7,.22],[4,9.7,.22]]);
  entry('adult',at(585),at(586),24.09,11.26,5.26,[-21,-14,-1.58,2.61,17.8,22.52].map(u=>[u,3.21,.23]));
  entry('children',at(618),at(619),7,5.4,5.97,[[-5.9,4.5,.52],[5.9,4.5,.52]]);
  entry('peds',at(609),at(618),12.67,6,4.07,[[-11,4.7,.17],[-.7,4.7,.17],[11.3,4.7,.17]]);
  entry('smilow',at(5),at(10),11.93,14.95,6.81,[[-10.5,13.4,.28],[10.5,13.4,.28]]);
  entry('dana',tunnel.at(523),tunnel.at(524),6.3,5.9,4.19,[[-5,5.3,.31],[5,5.3,.31]],6.9);
  entry('clinic',tunnel.at(517),tunnel.at(518),5.6,3.62,3.96,[[-5.1,3,.21],[5.1,3,.21]]);
}
