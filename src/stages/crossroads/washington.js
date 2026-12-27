import {addBlock,removeShape,reindexDeck} from '../../physics/colliders.js';

const west=99.72,east=145.74,mid=(west+east)/2;
const limit=t=>Math.max(0,Math.min(1,t));
export function splitLeaves(path,first){
 // Insert true hinge and tip stations into the common collision/render polyline.
 let m=0,j=first;
 for(const cut of [west,mid,east]){
  while(j+1<path.length){
   const a=path[j],b=path[j+1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(m+length>=cut){
    const t=(cut-m)/length;
    if(t>.005&&t<.995)path.splice(j+1,0,a.map((q,i)=>q+(b[i]-q)*t));
    break;
   }
   m+=length;j++;
  }
 }
}
export function installWashington(p){
 const segments=p.crossings.added.find(q=>q[0]==='00327')[4];
 const bridge=p.washington={clock:0,angle:0,leaves:[],bars:[],closed:false};
 const at=m=>segments.find(s=>s.meters+s.len-s.way.deckStart>m);
 const center=at(mid);
 bridge.x=center.a[0];bridge.z=center.a[1];
 for(const side of [-1,1]){
  const m=side<0?west:east;
  const pieces=segments.filter(s=>{
   const d=s.meters+s.len*.5-s.way.deckStart;
   return d>west&&d<east&&(d-mid)*side>0;
  });
  const hinge=side<0?pieces[0].a:pieces.at(-1).b;
  const tip=side<0?pieces.at(-1).b:pieces[0].a;
  const dist=Math.hypot(tip[0]-hinge[0],tip[1]-hinge[1]);
  const gate=at(m+side*9);
  const leaf={pieces,hinge,gate,angle:0,u:(tip[0]-hinge[0])/dist,v:(tip[1]-hinge[1])/dist};
  bridge.leaves.push(leaf);gate.signal=bridge;
  for(const s of pieces){
   s.leaf=leaf;
   // The weight-bearing masonry stays on the shore side of each hinge.
   if(s.supports.length){
    const anchor=side<0?pieces[0].prev:pieces.at(-1).next;
    anchor.supports.push(...s.supports);
    s.supports=[];
   }
  }
 }
}
function raised([x,z,h],leaf){
 const [a,b,y]=leaf.hinge,{u,v,angle}=leaf;
 const along=(x-a)*u+(z-b)*v,s=Math.sin(angle),c=Math.cos(angle);
 const shift=along*(c-1)-(h-y)*s;
 return [x+u*shift,z+v*shift,y+along*s+(h-y)*c];
}
export function tickWashington(w,dt){
 const p=w.place,b=p.washington;
 if(!b)return;
 const near=(a,r)=>Math.abs(a.x-b.x)<r&&Math.abs(a.z-b.z)<r;
 if(!b.closed&&!w.fighters.some(f=>near(f.body,460)))return;
 b.clock+=dt;
 if(b.clock<48)return;
 if(!b.closed){
  if(w.fighters.some(f=>near(f.body,36))||p.transit.cars.some(a=>near(a,39))){b.clock=48;return;}
  b.closed=true;
  for(const {gate:g} of b.leaves)b.bars.push(addBlock(p.colliders,{x:g.x,z:g.z,hx:g.width,hz:.24,
   yaw:g.yaw,y0:g.h-.18,y1:g.h+1.4}));
 }
 const f=limit(Math.min((b.clock-52)/9,(80-b.clock)/9)),angle=f*f*(3-2*f)*1.18;
 if(b.angle!==angle){
  b.angle=angle;
  for(const leaf of b.leaves){
   leaf.angle=angle;
   for(const s of leaf.pieces){
    const shape=s.collision[0];
    if(s.ruin?.down||p.colliders.list[shape.index]!==shape)continue;
    reindexDeck(p.colliders,shape,raised(s.a,leaf),raised(s.b,leaf));
   }
  }
 }
 if(b.clock>=82){
  for(const shape of b.bars)if(p.colliders.list[shape.index]===shape)removeShape(p.colliders,shape);
  b.bars.length=0;b.closed=false;b.clock=0;
 }
}
