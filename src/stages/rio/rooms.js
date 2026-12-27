import {addBlock,addPrism,covers,removeShape} from '../../physics/colliders.js';

const cream=0xffe5b4,wood=0x994f32,steel=0x274452,white=0xf7f1de;
const colors=[0xe65637,0x1a968a,0xf7b523,0x4a91ce,0xd04b7c];
export function furnish(p,s,ring,low,high,area){
  if(area<34||area>390||high-low>4.5||s.roof-high<3.04)return;
  const edges=[];
  let winding=0;
  for(let i=1;i<ring.length;i++){
    const [x,z]=ring[i-1],[u,v]=ring[i],l=Math.hypot(u-x,v-z);
    winding+=x*v-z*u;
    if(l>.01)edges.push({x:(x+u)/2,z:(z+v)/2,l,yaw:Math.atan2(z-v,u-x)});
  }
  const shape=s.shapes[0],sign=Math.sign(winding);
  const face=edges.filter(a=>a.l>=6.15).sort((a,b)=>b.l-a.l).find(a=>{
    const c=Math.cos(a.yaw),t=Math.sin(a.yaw);
    return [-2.99,0,2.99].every(u=>[.31,3,4.95].every(v=>covers(shape,a.x+c*u+sign*t*v,a.z-t*u+sign*c*v,0)));
  });
  if(!face)return;
  const {x,z,yaw}=face,t=Math.sin(yaw),c=Math.cos(yaw);
  const y=high+.025,ceiling=y+Math.min(3.85,s.roof-y-.13),boxes=[];
  const kind=s.id%4,col=colors[s.id%5],wall=colors[(s.id>>>4)%5];
  const point=(u,v)=>[x+c*u+sign*t*v,z-t*u+sign*c*v];
  s.room={kind,boxes,ceiling,y,door:[x,z],inside:point(0,3),outside:point(0,-4)};
  const set=p.colliders;
  removeShape(set,shape);
  s.shapes[0]=addPrism(set,[ring],ceiling,s.roof,s.group);
  s.shapes.push(addPrism(set,[ring],s.base,y,s.group));
  function put(x,z,w,d,y0,y1,yaw,color,solid=true){
    const b={x,z,hx:w/2,hz:d/2,y0,y1,yaw,color,solid,group:s.group};
    boxes.push(b);
    if(solid)s.shapes.push(addBlock(set,b));
  }
  for(const e of edges){
    if(e!==face)put(e.x,e.z,e.l+.08,.16,y,ceiling,e.yaw,cream);
    else{
      const w=(e.l-4.9)/2;
      for(const k of [-1,1])put(...point(k*(2.45+w/2),0),w,.18,y,ceiling,yaw,wall);
    }
  }
  for(const e of edges)put(e.x,e.z,e.l+.06,.16,s.base,y,e.yaw,0xa37257,false);
  // A landing connects the level interior slab to the uphill or downhill lane.
  const foot=point(0,-5.8),bottom=s.terrain(...foot);
  if(y-bottom>.16&&y-bottom<2.4){
    const [x,z]=point(0,-2.9);
    const b={x,z,yaw:yaw+(sign<0?Math.PI:0),hx:2.32,hz:2.91,y0:bottom-.04,y1:y+.015,
      wedge:true,group:s.group,solid:true,color:0xa79885};
    boxes.push(b);
    const ramp=addBlock(set,b);ramp.merge=true;s.shapes.push(ramp);
  }
  const box=(u,v,w,d,h,l,color,solid=false)=>put(...point(u,v),w,d,y+h,y+h+l,yaw,color,solid);
  box(0,0,5,.23,2.65,ceiling-y-2.65,wall,true);
  for(let i=-5;i<=5;i++)box(i*.47,-.4,.47,.96,2.69,.13,i%2?col:white);
  for(const k of [-1,1]){
    box(k*2.48,0,.13,.27,0,2.68,steel);
    box(k*1.45,2.46,1.6,.33,ceiling-y-.085,.08,0xfffac7);
    box(k*2.71,2.65,.54,4.5,0,.76,kind===0?col:wood,true);
    box(k*2.71,2.65,.59,4.55,.76,.09,cream);
  }
  if(kind===0){
    // Living room with sofa, console, TV, speakers and woven runner.
    for(let j=0;j<4;j++)box(-2.48,1+j,1,.94,.48,.42,col,true);
    box(-2.92,2.5,.22,4,.86,.62,col);
    box(2.62,2.5,.18,2.3,.86,1.37,steel);
    box(2.52,2.5,.04,2.17,.95,1.18,0x689baf);
    for(const v of [1,4])box(2.6,v,.32,.4,.85,.65,steel);
    for(let j=0;j<15;j++)box(0,1+j*.2,3,.2,.008,.012,j%3?wall:cream);
  }else{
    for(const k of [-1,1]){
      if(k<0&&kind===1){
        for(let i=0;i<4;i++){
          box(-1.94,1+i,.39,.39,0,.63,steel,true);
          box(-1.94,1+i,.58,.58,.63,.11,col);
        }
        continue;
      }
      box(k*2.96,2.65,.1,4.52,.85,1.72,wood);
      for(let j=0;j<3;j++){
        box(k*2.71,2.65,.58,4.55,.89+j*.58,.07,wood);
        for(let i=0;i<9;i++){
          const h=.96+j*.58,v=.7+i*.48;
          box(k*2.68,v,.28,.33,h,kind===3?.19:.4,colors[(j+i+s.id)%5]);
          box(k*2.68,v,.3,.34,h+.1,.07,white);
        }
      }
    }
    box(2.48,.68,.32,.51,.88,.38,steel);
    box(2.3,.68,.05,.42,.98,.21,0x91e2bc);
    if(kind===3)for(const v of [1,3.8]){
      box(-1.95,v,.8,.96,0,1.52,steel,true);
      for(let i=0;i<3;i++)box(-1.53,v,.05,.8,.18+i*.43,.32,0xbd7841);
    }
  }
}
