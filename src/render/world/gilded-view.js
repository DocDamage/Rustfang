// Gilded Apocalypse uses one peripheral landscape batch per existing streaming chunk.
import { createMeshBuilder } from '../arena/mesh-builder.js';
import { drawBeam, framed } from '../arena/boxes.js';
import { drawPiece } from '../arena/draw-piece.js';
import { towerMesh, plazaBlock } from './gilded-towers.js';
import { clearance } from '../../stages/world/gilded-city.js';
import { distanceTo } from '../../stages/world/landscape.js';

const tau=2*Math.PI;
export function gildedPiece(part,detail=true){
  if(!part.tower&&(part.piece.k!=='block'||part.style==='fountain'))return drawPiece(part);
  const q=createMeshBuilder();
  if(part.tower)towerMesh(q,part,detail);
  else for(const b of part.blocks)plazaBlock(q,b,part.style,detail);
  return q.build();
}
function chart(q,land,x,z,rx,rz,spokes,levels,offset=0){
  const point=(i,r,lift)=>{
    const a=offset+tau*i/spokes,u=x+rx*r*Math.cos(a),v=z+rz*r*Math.sin(a);
    return [u,land.heightAt(u,v)+lift,v];
  };
  for(let i=0;i<spokes;i++){
    for(const [a,b,hex,other,lift] of levels){
      const d=lift??.05;
      const points=[point(i,a,d),point(i+1,a,d),point(i+1,b,d),point(i,b,d)];
      if(!a)points.push(...points.splice(0,2));
      q.quad(points,i%2&&other?other:hex);
    }
  }
}
function palmBed(q,land,t,detail){
  chart(q,land,t.x,t.z,2.25,2.25,detail?10:6,
    [[0,.85,0x435d46,0x586d4f,.108],[.85,1,0xb19c7b,0xe1c9a0,.117]],t.garden);
  if(!detail)return;
  for(let i=0;i<9;i++){
    const a=t.garden+tau*i/9,x=Math.cos(a),z=Math.sin(a);
    const at=(r,y,w)=>[t.x+x*r-z*w,t.y+y,t.z+z*r+x*w];
    q.quad([at(.3,.16,0),at(.94,.59,-.32),at(1.79,.51,0),at(.94,.59,.32)],
      i%2?0x61834f:0x7a9654);
    q.quad([at(.4,.16,0),at(.73,.78,-.27),at(1.4,1.04,0),at(.73,.78,.27)],0x53754a);
  }
}
function court(q,p,part,detail){
  const {x,z}=part.piece,{ring,lo}=part.tower.levels[0];
  if(lo>part.piece.y||part.tower.design==='plaza')return;
  const land=p.colliders.land,spire=part.tower.design==='spire';
  const R=Math.max(...ring.map(([u,v])=>Math.hypot(u-x,v-z)));
  const palette=part.tower.palette;
  for(let i=1;i<ring.length;i++){
    const a=ring[i-1],b=ring[i];
    const at=(t,r,lift)=>{
      const u=x+(a[0]+(b[0]-a[0])*t-x)*(1+r/R),v=z+(a[1]+(b[1]-a[1])*t-z)*(1+r/R);
      return [u,land.heightAt(u,v)+lift,v];
    };
    const count=detail?Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/4):1;
    for(let j=0;j<count;j++){
      const strip=(r,R,hex,lift)=>q.quad([at(j/count,r,lift),at((j+1)/count,r,lift),
        at((j+1)/count,R,lift),at(j/count,R,lift)],hex);
      const edge=spire?6:5;
      strip(-.1,edge-.52,(i+j+palette)%2?0xc3b194:0xd7c5a9,.047);
      strip(edge-.52,edge,spire?0x527874:0x968573,.052);
      if(detail&&spire)strip(3.1,3.75,0xb6935a,.069);
    }
  }
}
function lantern(q,l,detail){
  const {x,z,y,angle,sign}=l,post={x,z,yaw:angle},p=framed(post);
  const beam=(width,a,b,hex)=>drawBeam(q,{...post,hx:width,hz:width,y0:y+a,y1:y+b},hex,'plain',10);
  beam(.31,-.04,.43,0xb3985e);beam(.15,.43,7.4,0x464955);
  beam(.23,7.4,7.7,0xe1b565);beam(.11,7.7,7.99,0x60606a);
  // Curved bronze arms and a double-sided gold lozenge above each traffic separator.
  const offset=(d,h,w=0)=>p(-d*sign,y+h,w);
  for(let i=0;i<4;i++){
    const at=(n,d)=>offset(n*.78,6.1+Math.sin(n*.4)+d);
    q.quad([at(i,0),at(i+1,0),at(i+1,.18),at(i,.18)],0xcc9c58);
  }
  const [u,,v]=offset(3.1,7);
  drawBeam(q,{x:u,z:v,yaw:angle,hx:.48,hz:.24,y0:y+6.79,y1:y+7.1},0xffedb2,'plain',10);
  if(!detail)return;
  const at=(w,h,d=0)=>offset(-.12-w,h,d);
  const top=7.4;
  q.quad([at(0,top),at(1.46,top),at(1.46,4.35),at(0,3.76)],sign===1?0xa4513c:0x326365);
  for(const d of [-.02,.02])q.quad([at(.74,6.99,d),at(1.31,5.64,d),at(.74,4.34,d),at(.17,5.64,d)],0xf8d28b);
  q.quad([offset(-.14,top),offset(-1.78,top),offset(-1.78,top+.09),offset(-.14,top+.09)],0xddd1ae);
}
function promenade(q,land){
  // The eight-point stars repeat on the smaller roundels around the central fountain.
  const star=(x,z,r,spin)=>{
    const p=(i,t)=>{
      const a=spin+tau*i/16,u=x+r*t*Math.cos(a),v=z+r*t*Math.sin(a);
      return [u,land.heightAt(u,v)+.094,v];
    };
    for(let i=0;i<16;i+=2)for(const d of [-1,1]){
      const pts=[p(i,1),p(i+d,.47),p(i+d,.31),p(i,.28)];
      q.quad(d===1?pts:pts.reverse(),d===1?0x528985:0x437375);
    }
    chart(q,land,x,z,r,r,32,[[.25,.34,0xbb8748,0xe3bf74,.106]]);
  };
  chart(q,land,0,0,1,1,96,[
    [0,16,0xdcc8a3],[16,18,0x5b8179],[18,19,0xb98c54],[19,30,0xcdb99a,0xd4bea0],
    [30,34,0xb6a189,0xc5b39c],[34,45,0xd6c6aa,0xe4ceb0],[45,46,0x7a8f80],[46,47,0xb99554],
    [47,54,0x84976b,0x78895f],[54,55,0xe6cea2],[55,56,0xbb955f],
    [56,70,0xceb89d,0xd9c5a3],[70,83,0xd9c5a3,0xceb89d],[83,84,0x5b8179],[84,85,0xc48f55],
    [85,102,0xbaac92,0xcdb99a],[102,120,0xcbb797,0xd0bfa3],[120,122,0xe0bc77],[122,124,0x5b8179]
  ]);
  star(0,0,29,Math.PI/8);
  for(let i=0;i<8;i++){
    const a=(i+.5)*tau/8,x=70*Math.cos(a),z=70*Math.sin(a);
    chart(q,land,x,z,11,11,32,[[0,.87,0xeee0bc,null,.071],[.87,1,0xaa8651,0x997b53,.071]]);
    star(x,z,9,a);
  }
}
function fountain(q,land){
  promenade(q,land);
  const floor=land.heightAt(0,0),h=floor+3;
  // The inner bowl and outer rim are already arena blocks. Arcing water has no rigid collision.
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    const at=(t,w)=>{
      const r=1.7+t*5.3;
      return [Math.cos(a)*r-w*Math.sin(a),h+.05-2*t+13*t*(1-t),Math.sin(a)*r+w*Math.cos(a)];
    };
    for(let j=0;j<10;j++){
      const u=j/10,v=u+.1;
      q.quad([at(u,-.084),at(v,-.084),at(v,.084),at(u,.084)],j%2?0x9bdddf:0xc4f5ea);
    }
  }
}
function gardenSquare(q,plan,d){
  const {name,x,z}=d,land=plan.colliders.land;
  // Ivory and jade fan inlays around the main entrances leave clear lanes for the launch pads.
  if(name==='Opera Quarter'||name==='Grand Mall'){
    const mall=name==='Grand Mall',rx=mall?127:105,rz=mall?125:112;
    const green=mall?0x52837e:0x839558;
    const band=(a,b,c,h=c)=>[a,b,c,h,.03];
    chart(q,land,x,z,rx,rz,104,[
      band(0,.14,0xcdb89c,0xecd6ac),band(.14,.18,0xb07d48),band(.18,.24,0x587a6a),
      band(.24,.25,0xebd49e),band(.25,.36,0xd5c3aa,0xded0ba),band(.36,.46,0xc2aa91,0xd7bc98),
      band(.46,.47,0xbf8648),band(.47,.59,0xe6d2b4,0xe3ceb2),band(.59,.62,0xb8945c),
      band(.62,.64,0xe9dcbf),band(.64,.72,green),band(.72,.73,0x527459),band(.73,.76,0xd7b574),
      band(.76,.85,0xd6bda2,0xcbb296),band(.85,.96,0xdbc6a4,0xe1ccaa),
      band(.96,.97,0xaa8247),band(.97,1,0x668878)
    ]);
    for(let i=0;i<12;i++){
      const a=i*tau/12,at=(side,r,h=.07)=>{
        const u=x+rx*r*Math.sin(a)+side*Math.cos(a),v=z+rz*r*Math.cos(a)-side*Math.sin(a);
        return [u,land.heightAt(u,v)+h,v];
      };
      q.quad([at(5,.4),at(-5,.4),at(-5,.94),at(5,.94)],0xd2b994);
      for(const w of [-4.5,4.5]){
        q.quad([at(w,.4,.09),at(w-.5,.4,.09),at(w-.5,.94,.09),at(w,.94,.09)],0xb48854);
      }
    }
  }else if(name==='Central Skyline'){
    // Clip each crescent of the garden before it reaches the adjacent service road.
    for(let i=0;i<96;i++){
      const a=i*tau/96,b=(i+1)*tau/96;
      const at=(t,r)=>{
        const u=x+r*Math.cos(t),v=z+r*Math.sin(t);
        return [u,land.heightAt(u,v)+.031,v];
      };
      const [u,,v]=at((a+b)/2,68);
      if(clearance(plan,u,v)<5||u<x-33)continue;
      const slice=(r,R,hex)=>q.quad([at(a,r),at(b,r),at(b,R),at(a,R)],hex);
      slice(46.9,52,i%2?0xdfc5a4:0xe4d2b3);slice(52,53,0xb7915b);
      slice(53,61,i%12<3||i%12>8?0xd0b8a0:0x76915b);
      slice(61,62,0x38655c);slice(62,68,i%2?0xd9c2a2:0xd0bb9e);
    }
  }else if(name==='Souk Courtyard'){
    for(const sign of [-1,1])for(let i=0;i<37;i++)for(let j=0;j<13;j++){
      const at=(u,v)=>{
        const xx=x+sign*(16.5+u*3.5),zz=z+(v-6.5)*6;
        return [xx,land.heightAt(xx,zz)+.04,zz];
      };
      const edge=i===0||j===0||i===36||j===12;
      q.quad([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],edge?0xa57345:(i+j)%2?0xbd9e79:0xc7aa84);
    }
  }
}
function lakeEdge(q,plan,lake,group){
  const {x,z,rx,rz}=lake,land=plan.colliders.land;
  const point=(a,r,d)=>{
    const u=x+(rx+r)*Math.cos(a),v=z+(rz+r)*Math.sin(a);
    return [u,land.heightAt(u,v)+d,v];
  };
  for(let i=0;i<160;i++){
    const a=tau*i/160,b=tau*(i+1)/160,[u,,v]=point((a+b)*.5,5,0);
    if(u<group.x||u>=group.x+group.w||v<group.z||v>=group.z+group.l)continue;
    if(plan.roads.some(r=>r.path.slice(1).some((p,j)=>distanceTo(u,v,r.path[j],p)<r.width*.5+10)))continue;
    const strip=(r,R,hex,d=.055)=>q.quad([point(a,r,d),point(b,r,d),point(b,R,d),point(a,R,d)],hex);
    strip(.4,2.3,0xa6937d);strip(2.3,7.45,i%2?0xcdbb9a:0xdfcda8);strip(7.45,8,0x567c76);
    const A=point(a,.4,.055),B=point(b,.4,.055);
    q.quad([A,[A[0],-.3,A[2]],[B[0],-.3,B[2]],B],0x937b60);
  }
}
export function gildedDetail(group,plan,detail=true){
  const q=createMeshBuilder(),land=plan.colliders.land;
  for(const t of group.trees){
    if(t.garden!==undefined)palmBed(q,land,t,detail);
    if(t.lantern&&!t.lantern.ruin?.down)lantern(q,t.lantern,detail);
  }
  for(const part of group.parts){
    if(part.tower)court(q,plan,part,detail);
    if(part.style==='fountain'&&part.piece.w===6)fountain(q,land);
  }
  for(const d of plan.districts){
    if(d.x>=group.x&&d.x<group.x+group.w&&d.z>=group.z&&d.z<group.z+group.l)gardenSquare(q,plan,d);
  }
  for(const lake of land.lakes){
    if(group.x>lake.x+lake.rx+12||group.x+group.w<lake.x-lake.rx-12||
      group.z>lake.z+lake.rz+12||group.z+group.l<lake.z-lake.rz-12)continue;
    lakeEdge(q,plan,lake,group);
  }
  const geo=q.build();
  if(geo.attributes.position.count)return geo;
  geo.dispose();return null;
}
export function gildedTrees(trees,detail=true){
  const q=createMeshBuilder();
  for(const t of trees){
    const {x,y,z,h,w}=t,spin=x*.31+z*.41,dx=Math.cos(spin),dz=Math.sin(spin);
    const joint=(a,b,r)=>[x+Math.cos(a)*r+dx*b*b*.58,y+b*h,z+Math.sin(a)*r+dz*b*b*.58];
    const sides=detail?7:5,steps=detail?9:2;
    for(let i=0;i<sides;i++)for(let j=0;j<steps;j++){
      const a=i*tau/sides,b=(i+1)*tau/sides,u=j/steps,v=(j+1)/steps;
      const p=(a,t)=>joint(a,t,.4-.16*t+.11*Math.pow(t,7));
      q.quad([p(a,u),p(a,v),p(b,v),p(b,u)],j%2?0x8c6842:0x755438);
    }
    const n=detail?17:10,splits=detail?5:2;
    for(let i=0;i<n;i++){
      const a=spin+i*2.399,c=Math.cos(a),s=Math.sin(a),t=i/n;
      const len=w*(1.51-.9*t+.1*Math.sin(i)),drop=4.6-7.2*t;
      const tip=(f,side,ridge)=>{
        const r=len*f,b=(.05+.63*Math.sin(f*Math.PI))*side;
        return [x+dx*.58+c*r-s*b,y+h+4.4*f*(1-f)-f*drop+ridge,z+dz*.58+s*r+c*b];
      };
      for(let j=0;j<splits;j++){
        const r=j/splits,v=(j+1)/splits;
        const col=t<.22?0x687442:t>.63?0x84a457:0x4d8552;
        if(!detail)q.quad([tip(r,-1,0),tip(r,1,0),tip(v,1,0),tip(v,-1,0)],col);
        else for(const sign of [-1,1]){
          const pts=[tip(r,0,.16),tip(r+.05,sign,0),tip(v,sign,-.16),tip(v,0,.16)];
          q.quad(sign===1?pts:pts.reverse(),col,{shade:sign===1?1:.83});
        }
      }
    }
  }
  return q.build();
}
