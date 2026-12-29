import {addBlock,addPrism} from '../../physics/colliders.js';

// Use only near-rectangular footprints where two wide entrances and a
// continuous lane fit. The long axis runs through the building.
export function fitRoom(set,o,lo,hi){
  const ring=o.rings[0];
  if(o.survey?.tenants||o.okadaya)return false;
  if(o.survey?.use&&!['retail','industrial','station','restaurant'].includes(o.use))return false;
  if(o.rings.length!==1||ring.length!==5||hi-lo>1.1||o.roof-hi<5.1||o.style===4)return false;
  const [x,z]=ring[0],length=i=>Math.hypot(ring[i][0]-x,ring[i][1]-z);
  const a=length(1)>length(3)?1:3,b=4-a,d=length(a),w=length(b);
  if(w<10||d<13||w>45||d>76)return false;
  const sin=(ring[a][0]-x)/d,cos=(ring[a][1]-z)/d;
  const direction=Math.sign((ring[b][0]-x)*cos-(ring[b][1]-z)*sin);
  const cx=x+(sin*d+direction*cos*w)/2,cz=z+(cos*d-direction*sin*w)/2;
  if(Math.hypot(2*cx-x-ring[2][0],2*cz-z-ring[2][1])>.45||
    Math.abs((ring[b][0]-x)*sin+(ring[b][1]-z)*cos)>.35)return false;
  const y=hi+4.55,yaw=Math.atan2(sin,cos),group=o.group;
  const room=o.room={cx,cz,sin,cos,y,w,d,yaw,opening:Math.min(8,w*.58),walls:[],stock:[]};
  const at=(u,v)=>({x:cx+cos*u+sin*v,z:cz-sin*u+cos*v,yaw,group});
  o.shapes=[addPrism(set,o.rings,y,o.roof,group)];
  const wall=(u,v,hx,hz)=>{
    const shape=addBlock(set,{...at(u,v),hx,hz,y0:o.base,y1:y});
    const panel={id:o.id+':wall:'+room.walls.length,kind:'coast',fitting:true,host:o,shapes:[shape],panel:true};
    room.walls.push(panel);o.cell.objects.push(panel);
  };
  for(const sign of [-1,1]){
    wall(sign*(w/2-.14),0,.17,d/2);
    for(const s of [-1,1])wall(s*(w+room.opening)/4,sign*(d/2-.12),(w-room.opening)/4,.16);
    const u=sign*(w/2-.99),hz=Math.min(d*.29,6);
    const kind=o.style===3?'freight':sign===1?'counter':'shelves';
    const h=kind==='counter'?1.22:2.85;
    const shape=addBlock(set,{...at(u,0),hx:.69,hz,y0:o.base,y1:hi+h});
    const child={id:o.id+':'+sign,kind:'fixture',fitting:true,host:o,stock:true,
      material:'wood',shapes:[shape],u,hz,h,top:hi+h,style:kind};
    room.stock.push(child);o.cell.objects.push(child);
  }
  return true;
}
