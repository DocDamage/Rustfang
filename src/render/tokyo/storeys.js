import {roofTriangles} from '../world/architecture.js';
function furniture(q,o){
  const {cx:x,cz:z,minY:y}=o.shapes[0];
  const box=(u,h,v,w,H,d,color,m=0)=>q.box(x+u,y+h,z+v,w,H,d,color,m);
  const wood=0xad6941,slate=0x28314a,cream=0xffedcd;
  switch(o.model){
    case 'plant':
      q.drum(x,z,y,y+.6,.26,.37,7,0xc96946);
      q.drum(x,z,y+.55,y+1.18,.09,.5,7,0x36735c);
      q.drum(x,z,y+1.18,y+1.84,.5,.09,7,0x628940);break;
    case 'sofa':
      box(0,.25,0,2,.44,1,0x273755);
      box(0,.67,.45,2,.75,.23,0x2a6684);
      for(const s of [-1,1]){
        box(.46*s,.53,0,.86,.18,.84,0x378db2);
        box(.92*s,.61,0,.17,.45,1,0x27546f);
      }break;
    case 'bed':
      box(0,.21,0,2,.42,1.86,wood);
      box(0,.56,0,2,.31,1.82,cream);
      box(0,.72,.28,2.01,.095,1.25,0x475fa2);
      for(const s of [-1,1])box(s*.5,.78,-.66,.73,.16,.36,cream);
      break;
    case 'rack':
      box(0,1.06,.33,2,2.12,.24,slate);
      for(let i=0;i<5;i++){
        box(0,i*.44+.14,0,2,.09,.74,wood);
        for(let j=0;j<6;j++)box(j*.31-.78,i*.44+.32,0,.26,.26+.05*(j%2),.35,
          [0xca6557,0xe7b555,0x53c1be,0xe6e1ca][(j+i)%4]);
      }break;
    case 'crate':
      box(0,.81,0,2,1.62,1.3,wood);
      for(const s of [-1,1])box(.62*s,.81,0,.086,1.64,1.34,slate);break;
    default:
      box(0,.78,0,2,.115,1.1,wood);
      for(const s of [-1,1])box(.84*s,.38,0,.09,.78,.91,slate);
      if(o.model==='desk'){
        box(0,1,.3,.12,.42,.08,slate);box(0,1.25,.32,.94,.55,.08,slate);
        box(0,1.25,.27,.87,.47,.04,0x38cce3,1);
        box(0,.85,-.12,.74,.04,.21,0x252838);
        box(0,.45,-.59,.58,.14,.52,slate);box(0,.69,-.8,.58,.56,.1,slate);
      }else{
        box(0,.94,0,.28,.24,.28,cream);
        for(const s of [-1,1])box(.56*s,.85,0,.36,.055,.36,cream);
      }
  }
}
export function storey(q,o,near,labels){
  const a=o.shapes[0],level=o.level;
  if(o.interior==='item'){if(near)furniture(q,o);return;}
  if(o.interior==='wall'){
    const at=(u,h)=>[a.cx+u*a.sin,h,a.cz+u*a.cos];
    const face=(lo,hi,col,m=0)=>q.face([at(-a.hz,lo),at(a.hz,lo),at(a.hz,hi),at(-a.hz,hi)],col,m);
    face(a.minY,a.maxY,o.ruin?.stage?0x5e5360:0x8590a3,2);
    if(near){
      q.beam(at(-a.hz,level.y+.17),at(a.hz,level.y+.17),.12,0x342e3c);
      q.beam(at(-a.hz,level.top-.12),at(a.hz,level.top-.12),.12,0xfac681,1);
    }
    return;
  }
  const {x,z}=o.host.storeys.lift;
  for(const tri of roofTriangles(o.host.rings,a.maxY))q.face(tri,level.n%2?0x957564:0x635565);
  if(!near)return;
  for(const tri of roofTriangles(o.host.rings,a.minY))q.face(tri,0x494656);
  for(const s of [-1,1]){
    q.box(x+s*1.65,a.maxY+.018,z,.08,.028,2.95,0x56f6db,1);
    q.box(x+s*1.5,level.top-.09,z,.26,.1,2.88,0xffdfa4,1);
  }
  const h=level.top-.15;
  labels.board([[x-.44,h-1,z+1.7],[x+.44,h-1,z+1.7],[x+.44,h,z+1.7],[x-.44,h,z+1.7]],1,String(level.n+1+(o.host.room?1:0))+'F');
}
